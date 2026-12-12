import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type { IncomingMessage, ServerResponse } from 'http';

export interface ServerSecrets {
  plantnetApiKey: string;
  openweatherApiKey: string;
  geminiApiKey: string;
  geminiModel: string;
}

const cache = new Map<string, { expiresAt: number; payload: any }>();
const rateLimits = new Map<string, { count: number; resetAt: number }>();

export function loadServerSecrets(rootDir = process.cwd()): ServerSecrets {
  const envFile = path.join(rootDir, '.env');
  const fileVars: Record<string, string> = {};
  if (fs.existsSync(envFile)) {
    const raw = fs.readFileSync(envFile, 'utf-8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue;
      const idx = trimmed.indexOf('=');
      const k = trimmed.slice(0, idx).trim();
      const v = trimmed.slice(idx + 1).trim();
      fileVars[k] = v;
    }
  }
  return {
    plantnetApiKey: process.env.PLANTNET_API_KEY || fileVars.PLANTNET_API_KEY || '',
    openweatherApiKey: process.env.OPENWEATHER_API_KEY || fileVars.OPENWEATHER_API_KEY || '',
    geminiApiKey: process.env.GEMINI_API_KEY || fileVars.GEMINI_API_KEY || '',
    geminiModel: process.env.GEMINI_MODEL || fileVars.GEMINI_MODEL || 'gemini-2.5-flash',
  };
}

function getCached<T>(key: string): T | null {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    cache.delete(key);
    return null;
  }
  return hit.payload as T;
}

function setCached(key: string, payload: any, ttlMs: number) {
  cache.set(key, { expiresAt: Date.now() + ttlMs, payload });
}

function checkRate(bucket: string, maxReq: number, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = rateLimits.get(bucket);
  if (!entry || now > entry.resetAt) {
    rateLimits.set(bucket, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxReq) return false;
  entry.count += 1;
  return true;
}

async function fetchWithRetry(
  url: string,
  init: RequestInit & { timeoutMs?: number },
  retries = 1
): Promise<Response> {
  const timeoutMs = init.timeoutMs ?? 12_000;
  let lastErr: any;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, { ...init, signal: ctrl.signal });
      clearTimeout(timer);
      if (res.status >= 500 && attempt < retries) {
        await new Promise((r) => setTimeout(r, 350 * (attempt + 1)));
        continue;
      }
      return res;
    } catch (err) {
      clearTimeout(timer);
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 350 * (attempt + 1)));
        continue;
      }
    }
  }
  throw lastErr;
}

export async function identifyPlantWithPlantNet(params: {
  imageBuffer: Buffer;
  filename: string;
  mimeType: string;
  organ?: string;
  project?: string;
  lang?: string;
  apiKeyOverride?: string;
  forceRefresh?: boolean;
  timeoutMs?: number;
}) {
  const secrets = loadServerSecrets();
  const apiKey = params.apiKeyOverride !== undefined ? params.apiKeyOverride : secrets.plantnetApiKey;
  if (!apiKey) {
    return { status: 503, body: { ok: false, errorCode: 'MISSING_KEY', error: 'PlantNet API key is not configured on server.' } };
  }
  if (!params.imageBuffer || params.imageBuffer.length === 0) {
    return { status: 400, body: { ok: false, errorCode: 'EMPTY_IMAGE', error: 'Uploaded image is empty.' } };
  }
  if (params.imageBuffer.length > 6 * 1024 * 1024) {
    return { status: 400, body: { ok: false, errorCode: 'IMAGE_TOO_LARGE', error: 'Image exceeds 6 MB limit.' } };
  }

  const project = (params.project || 'all').replace(/[^a-z0-9_-]/gi, '') || 'all';
  const organ = params.organ || 'leaf';
  const lang = (params.lang || 'en').slice(0, 5);
  const hash = crypto.createHash('sha256').update(params.imageBuffer).digest('hex');
  const cacheKey = `pn:${project}:${organ}:${lang}:${hash}`;

  if (!params.forceRefresh) {
    const cached = getCached<any>(cacheKey);
    if (cached) {
      return { status: 200, body: { ...cached, cached: true, imageHash: hash } };
    }
  }

  const form = new FormData();
  form.append('organs', organ);
  form.append('images', new Blob([new Uint8Array(params.imageBuffer)], { type: params.mimeType || 'image/jpeg' }), params.filename || 'leaf.jpg');

  const url = `https://my-api.plantnet.org/v2/identify/${project}?api-key=${encodeURIComponent(apiKey)}&include-related-images=false&lang=${encodeURIComponent(lang)}`;

  try {
    const res = await fetchWithRetry(url, { method: 'POST', body: form, timeoutMs: params.timeoutMs ?? 9_500 }, 1);
    const text = await res.text();
    let json: any = {};
    try { json = JSON.parse(text); } catch { json = { message: text }; }

    if (res.status === 401 || res.status === 403) {
      return { status: res.status, body: { ok: false, errorCode: 'INVALID_API_KEY', error: json?.message || 'PlantNet API key rejected.' } };
    }
    if (res.status === 429) {
      return { status: 429, body: { ok: false, errorCode: 'QUOTA_EXHAUSTED', error: json?.message || 'PlantNet daily quota exhausted.' } };
    }
    if (res.status === 404) {
      // PlantNet returns 404 "Species not found" when image is non-plant or unrecognized
      return {
        status: 200,
        body: {
          ok: true,
          imageHash: hash,
          speciesFound: false,
          predictedOrgans: json?.predictedOrgans || [],
          results: [],
          version: json?.version,
          remainingIdentificationRequests: json?.remainingIdentificationRequests,
        },
      };
    }
    if (!res.ok) {
      return { status: res.status, body: { ok: false, errorCode: 'UPSTREAM_ERROR', error: json?.message || `PlantNet HTTP ${res.status}` } };
    }

    const payload = {
      ok: true,
      imageHash: hash,
      speciesFound: Array.isArray(json?.results) && json.results.length > 0,
      version: json?.version || 'PlantNet v2',
      remainingIdentificationRequests: json?.remainingIdentificationRequests ?? null,
      predictedOrgans: json?.predictedOrgans || [],
      results: (json?.results || []).slice(0, 5),
      bestMatch: json?.bestMatch || json?.results?.[0]?.species?.scientificNameWithoutAuthor || null,
    };
    setCached(cacheKey, payload, 10 * 60_000);
    return { status: 200, body: payload };
  } catch (err: any) {
    const isTimeout = err?.name === 'AbortError';
    return {
      status: isTimeout ? 504 : 503,
      body: {
        ok: false,
        errorCode: isTimeout ? 'TIMEOUT' : 'API_UNAVAILABLE',
        error: isTimeout ? 'PlantNet request timed out.' : 'PlantNet service is currently unreachable.',
      },
    };
  }
}

export async function fetchOpenWeatherData(params: {
  lat: number;
  lon: number;
  apiKeyOverride?: string;
  timeoutMs?: number;
  forceRefresh?: boolean;
}) {
  const secrets = loadServerSecrets();
  const apiKey = params.apiKeyOverride !== undefined ? params.apiKeyOverride : secrets.openweatherApiKey;
  if (!apiKey) {
    return { status: 503, body: { ok: false, errorCode: 'MISSING_KEY', error: 'OpenWeather API key is not configured.' } };
  }
  if (!Number.isFinite(params.lat) || !Number.isFinite(params.lon)) {
    return { status: 400, body: { ok: false, errorCode: 'INVALID_COORDS', error: 'Valid numeric lat and lon required.' } };
  }

  const cacheKey = `ow:${params.lat.toFixed(3)},${params.lon.toFixed(3)}`;
  if (!params.forceRefresh) {
    const cached = getCached<any>(cacheKey);
    if (cached) return { status: 200, body: { ...cached, cached: true } };
  }

  const timeoutMs = params.timeoutMs ?? 10_000;
  try {
    const [curRes, fcRes] = await Promise.all([
      fetchWithRetry(
        `https://api.openweathermap.org/data/2.5/weather?lat=${params.lat}&lon=${params.lon}&units=metric&appid=${encodeURIComponent(apiKey)}`,
        { timeoutMs },
        1
      ),
      fetchWithRetry(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${params.lat}&lon=${params.lon}&units=metric&appid=${encodeURIComponent(apiKey)}`,
        { timeoutMs },
        1
      ),
    ]);

    if (curRes.status === 401 || fcRes.status === 401) {
      return { status: 401, body: { ok: false, errorCode: 'INVALID_API_KEY', error: 'OpenWeather API key invalid or unauthorized.' } };
    }
    if (curRes.status === 429 || fcRes.status === 429) {
      return { status: 429, body: { ok: false, errorCode: 'RATE_LIMITED', error: 'OpenWeather API rate limit exceeded.' } };
    }
    if (!curRes.ok || !fcRes.ok) {
      return { status: 502, body: { ok: false, errorCode: 'UPSTREAM_ERROR', error: `OpenWeather HTTP ${curRes.status}/${fcRes.status}` } };
    }

    const [current, forecast] = await Promise.all([curRes.json(), fcRes.json()]);
    const payload = {
      ok: true,
      provider: 'OpenWeather',
      endpointsUsed: ['/data/2.5/weather', '/data/2.5/forecast'],
      subscriptionNote: 'One Call 3.0 is not included in current subscription; using Standard Current + 5-day/3-hour Forecast.',
      retrievedAt: new Date().toISOString(),
      current,
      forecast,
    };
    setCached(cacheKey, payload, 10 * 60_000);
    return { status: 200, body: payload };
  } catch (err: any) {
    const isTimeout = err?.name === 'AbortError';
    return {
      status: isTimeout ? 504 : 503,
      body: {
        ok: false,
        errorCode: isTimeout ? 'TIMEOUT' : 'API_UNAVAILABLE',
        error: isTimeout ? 'Weather request timed out.' : 'Weather service is currently unreachable.',
      },
    };
  }
}

export async function geocodeLocationCandidates(params: {
  query?: string;
  pincode?: string;
  lat?: number;
  lon?: number;
  apiKeyOverride?: string;
}) {
  const secrets = loadServerSecrets();
  const apiKey = params.apiKeyOverride !== undefined ? params.apiKeyOverride : secrets.openweatherApiKey;
  if (!apiKey) {
    return { status: 503, body: { ok: false, errorCode: 'MISSING_KEY', error: 'OpenWeather API key is not configured.' } };
  }

  const cacheKey = `geo:${params.query || ''}:${params.pincode || ''}:${params.lat ?? ''},${params.lon ?? ''}`;
  const cached = getCached<any>(cacheKey);
  if (cached) return { status: 200, body: { ...cached, cached: true } };

  const candidates: any[] = [];
  const seen = new Set<string>();
  const pushCandidate = (c: any) => {
    const key = `${Number(c.lat).toFixed(3)},${Number(c.lon).toFixed(3)}:${String(c.name).toLowerCase()}`;
    if (!seen.has(key) && Number.isFinite(c.lat) && Number.isFinite(c.lon)) {
      seen.add(key);
      candidates.push(c);
    }
  };

  try {
    if (Number.isFinite(params.lat) && Number.isFinite(params.lon)) {
      const r = await fetchWithRetry(
        `https://api.openweathermap.org/geo/1.0/reverse?lat=${params.lat}&lon=${params.lon}&limit=3&appid=${encodeURIComponent(apiKey)}`,
        { timeoutMs: 8000 }
      );
      if (r.ok) {
        const arr = await r.json();
        for (const item of arr || []) {
          pushCandidate({
            name: item.name,
            state: item.state || '',
            district: item.state || '',
            country: item.country || 'IN',
            lat: item.lat,
            lon: item.lon,
            source: 'OpenWeather Reverse Geo',
            displayName: [item.name, item.state, item.country].filter(Boolean).join(', '),
          });
        }
      }
    }

    if (params.pincode && /^\d{6}$/.test(params.pincode.trim())) {
      const r = await fetchWithRetry(
        `https://api.openweathermap.org/geo/1.0/zip?zip=${encodeURIComponent(params.pincode.trim())},IN&appid=${encodeURIComponent(apiKey)}`,
        { timeoutMs: 8000 }
      );
      if (r.ok) {
        const item = await r.json();
        pushCandidate({
          name: item.name || params.pincode,
          pincode: item.zip,
          country: item.country || 'IN',
          lat: item.lat,
          lon: item.lon,
          source: 'OpenWeather Pincode Geo',
          displayName: `${item.name || 'Location'} (${item.zip}), India`,
        });
      }
    }

    const q = (params.query || '').trim();
    if (q) {
      const [owRes, nomRes] = await Promise.all([
        fetchWithRetry(
          `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(q)}&limit=6&appid=${encodeURIComponent(apiKey)}`,
          { timeoutMs: 8000 }
        ).catch(() => null),
        fetchWithRetry(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&countrycodes=in&format=json&addressdetails=1&limit=6`,
          { headers: { 'User-Agent': 'KisanAI-AgriCopilot/1.0' }, timeoutMs: 8000 }
        ).catch(() => null),
      ]);

      if (nomRes && nomRes.ok) {
        const arr = await nomRes.json();
        for (const item of arr || []) {
          const addr = item.address || {};
          pushCandidate({
            name: addr.village || addr.town || addr.city || addr.suburb || item.name || q,
            mandal: addr.county || addr.state_district || '',
            district: addr.state_district || addr.district || '',
            state: addr.state || '',
            pincode: addr.postcode || '',
            country: 'IN',
            lat: parseFloat(item.lat),
            lon: parseFloat(item.lon),
            source: 'OpenStreetMap Nominatim (India)',
            displayName: item.display_name,
          });
        }
      }

      if (owRes && owRes.ok) {
        const arr = await owRes.json();
        for (const item of arr || []) {
          pushCandidate({
            name: item.name,
            state: item.state || '',
            country: item.country || 'IN',
            lat: item.lat,
            lon: item.lon,
            source: 'OpenWeather Direct Geo',
            displayName: [item.name, item.state, item.country].filter(Boolean).join(', '),
          });
        }
      }
    }

    const payload = { ok: true, candidates };
    setCached(cacheKey, payload, 24 * 60 * 60_000);
    return { status: 200, body: payload };
  } catch (err: any) {
    return { status: 503, body: { ok: false, errorCode: 'GEO_UNAVAILABLE', error: err?.message || 'Geocoding unavailable.' } };
  }
}

export async function fetchSoilIntelligenceData(lat: number, lon: number) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return { status: 400, body: { ok: false, error: 'Valid lat/lon required.' } };
  }
  const cacheKey = `soil:${lat.toFixed(3)},${lon.toFixed(3)}`;
  const cached = getCached<any>(cacheKey);
  if (cached) return { status: 200, body: { ...cached, cached: true } };

  const [omResult, sgResult] = await Promise.all([
    fetchWithRetry(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=soil_temperature_0cm,soil_moisture_0_to_1cm,soil_moisture_1_to_3cm,soil_moisture_3_to_9cm,soil_moisture_9_to_27cm&forecast_days=1`,
      { timeoutMs: 10_000 }
    )
      .then(async (r) => (r.ok ? { available: true, data: await r.json() } : { available: false, error: `HTTP ${r.status}` }))
      .catch((e: any) => ({ available: false, error: e?.message || 'Open-Meteo soil unavailable' })),
    fetchWithRetry(
      `https://rest.isric.org/soilgrids/v2.0/properties/query?lon=${lon}&lat=${lat}&property=phh2o&property=clay&property=sand&property=silt&property=soc&property=bdod&depth=0-5cm&value=mean`,
      { timeoutMs: 8_000 },
      0
    )
      .then(async (r) => (r.ok ? { available: true, data: await r.json() } : { available: false, error: `ISRIC SoilGrids HTTP ${r.status}` }))
      .catch((e: any) => ({
        available: false,
        error: e?.name === 'AbortError' ? 'ISRIC SoilGrids request timed out (regional lab/grid API currently slow or unreachable).' : (e?.message || 'ISRIC SoilGrids unavailable'),
      })),
  ]);

  const payload = {
    ok: true,
    retrievedAt: new Date().toISOString(),
    openMeteoSoil: omResult,
    soilGrids: sgResult,
  };
  setCached(cacheKey, payload, 30 * 60_000);
  return { status: 200, body: payload };
}

export async function fetchSatelliteIntelligenceData(lat: number, lon: number) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return { status: 400, body: { ok: false, error: 'Valid lat/lon required.' } };
  }
  const cacheKey = `sat:${lat.toFixed(3)},${lon.toFixed(3)}`;
  const cached = getCached<any>(cacheKey);
  if (cached) return { status: 200, body: { ...cached, cached: true } };

  const delta = 0.02;
  const bbox = [lon - delta, lat - delta, lon + delta, lat + delta];
  const end = new Date(Date.now() - 2 * 86400_000);
  const start = new Date(end.getTime() - 7 * 86400_000);
  const fmt = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, '');

  const [sentinelStac, nasaPower] = await Promise.all([
    fetchWithRetry(
      'https://earth-search.aws.element84.com/v1/search',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ collections: ['sentinel-2-l2a'], bbox, limit: 5 }),
        timeoutMs: 12_000,
      },
      1
    )
      .then(async (r) => (r.ok ? { available: true, data: await r.json() } : { available: false, error: `STAC HTTP ${r.status}` }))
      .catch((e: any) => ({ available: false, error: e?.message || 'Sentinel-2 STAC unreachable' })),
    fetchWithRetry(
      `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M,PRECTOTCORR,ALLSKY_SFC_SW_DWN,RH2M&community=AG&longitude=${lon}&latitude=${lat}&start=${fmt(start)}&end=${fmt(end)}&format=JSON`,
      { timeoutMs: 12_000 },
      1
    )
      .then(async (r) => (r.ok ? { available: true, data: await r.json() } : { available: false, error: `NASA POWER HTTP ${r.status}` }))
      .catch((e: any) => ({ available: false, error: e?.message || 'NASA POWER unreachable' })),
  ]);

  const payload = {
    ok: true,
    retrievedAt: new Date().toISOString(),
    sentinelStac,
    nasaPower,
  };
  setCached(cacheKey, payload, 60 * 60_000);
  return { status: 200, body: payload };
}

export async function runGeminiReasoningServer(
  prompt: string,
  modelOverride?: string,
  image?: { base64: string; mimeType?: string }
) {
  const secrets = loadServerSecrets();
  if (!secrets.geminiApiKey) {
    return { status: 503, body: { ok: false, error: 'GEMINI_API_KEY not configured on server.' } };
  }
  const configuredModel = !secrets.geminiModel || secrets.geminiModel === 'gemini-2.5-flash'
    ? 'gemini-3.5-flash'
    : secrets.geminiModel;
  const model = modelOverride || configuredModel;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(secrets.geminiApiKey)}`;
  try {
    const parts: any[] = [{ text: prompt }];
    if (image?.base64 && image.base64.length > 32 && image.base64.length < 4_500_000) {
      parts.push({
        inline_data: {
          mime_type: image.mimeType || 'image/jpeg',
          data: image.base64.replace(/^data:[^;]+;base64,/, ''),
        },
      });
    }

    const res = await fetchWithRetry(
      url,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: { temperature: 0.2, responseMimeType: 'application/json' },
        }),
        timeoutMs: 7_500,
      },
      0
    );
    if (!res.ok) {
      return { status: res.status, body: { ok: false, error: `Gemini HTTP ${res.status}` } };
    }
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return { status: 200, body: { ok: true, text, model } };
  } catch (err: any) {
    return { status: 503, body: { ok: false, error: err?.message || 'Gemini unavailable' } };
  }
}

async function readRequestBody(req: IncomingMessage): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

export function attachKisanAIServerMiddleware(middlewares: any) {
  middlewares.use(async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const url = req.url || '';
    if (!url.startsWith('/api/')) return next();

    if (req.method !== 'POST') {
      return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    }

    const clientIp = req.socket.remoteAddress || 'local';

    try {
      if (url === '/api/plant-identify') {
        if (!checkRate(`pn:${clientIp}`, 25)) {
          return sendJson(res, 429, { ok: false, errorCode: 'RATE_LIMITED', error: 'Too many plant identification requests.' });
        }
        const raw = await readRequestBody(req);
        const body = JSON.parse(raw.toString('utf-8'));
        const b64 = String(body.imageBase64 || '').replace(/^data:[^;]+;base64,/, '');
        const buf = Buffer.from(b64, 'base64');
        const result = await identifyPlantWithPlantNet({
          imageBuffer: buf,
          filename: String(body.filename || 'leaf.jpg'),
          mimeType: String(body.mimeType || 'image/jpeg'),
          organ: String(body.organ || 'leaf'),
          project: String(body.project || 'all'),
          lang: String(body.lang || 'en'),
          forceRefresh: Boolean(body.forceRefresh),
        });
        return sendJson(res, result.status, result.body);
      }

      if (url === '/api/weather') {
        if (!checkRate(`ow:${clientIp}`, 60)) {
          return sendJson(res, 429, { ok: false, errorCode: 'RATE_LIMITED', error: 'Weather rate limit exceeded.' });
        }
        const raw = await readRequestBody(req);
        const body = JSON.parse(raw.toString('utf-8'));
        const result = await fetchOpenWeatherData({
          lat: Number(body.lat),
          lon: Number(body.lon),
          forceRefresh: Boolean(body.forceRefresh),
        });
        return sendJson(res, result.status, result.body);
      }

      if (url === '/api/geocode') {
        if (!checkRate(`geo:${clientIp}`, 40)) {
          return sendJson(res, 429, { ok: false, errorCode: 'RATE_LIMITED', error: 'Geocoding rate limit exceeded.' });
        }
        const raw = await readRequestBody(req);
        const body = JSON.parse(raw.toString('utf-8'));
        const result = await geocodeLocationCandidates({
          query: body.query,
          pincode: body.pincode,
          lat: body.lat !== undefined ? Number(body.lat) : undefined,
          lon: body.lon !== undefined ? Number(body.lon) : undefined,
        });
        return sendJson(res, result.status, result.body);
      }

      if (url === '/api/soil') {
        if (!checkRate(`soil:${clientIp}`, 30)) {
          return sendJson(res, 429, { ok: false, error: 'Soil rate limit exceeded.' });
        }
        const raw = await readRequestBody(req);
        const body = JSON.parse(raw.toString('utf-8'));
        const result = await fetchSoilIntelligenceData(Number(body.lat), Number(body.lon));
        return sendJson(res, result.status, result.body);
      }

      if (url === '/api/satellite') {
        if (!checkRate(`sat:${clientIp}`, 20)) {
          return sendJson(res, 429, { ok: false, error: 'Satellite rate limit exceeded.' });
        }
        const raw = await readRequestBody(req);
        const body = JSON.parse(raw.toString('utf-8'));
        const result = await fetchSatelliteIntelligenceData(Number(body.lat), Number(body.lon));
        return sendJson(res, result.status, result.body);
      }

      if (url === '/api/ai-reasoning') {
        if (!checkRate(`ai:${clientIp}`, 30)) {
          return sendJson(res, 429, { ok: false, error: 'AI reasoning rate limit exceeded.' });
        }
        const raw = await readRequestBody(req);
        const body = JSON.parse(raw.toString('utf-8'));
        const imagePayload =
          body.imageBase64 && typeof body.imageBase64 === 'string'
            ? { base64: body.imageBase64, mimeType: typeof body.imageMimeType === 'string' ? body.imageMimeType : 'image/jpeg' }
            : undefined;
        const result = await runGeminiReasoningServer(String(body.prompt || ''), body.model, imagePayload);
        return sendJson(res, result.status, result.body);
      }

      return sendJson(res, 404, { ok: false, error: 'Unknown API route' });
    } catch (err: any) {
      return sendJson(res, 500, { ok: false, error: err?.message || 'Server middleware error' });
    }
  });
}
