import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { verifySupabaseUser, checkRateLimit } from '../_shared/auth.ts';

function decodeBase64(b64: string): Uint8Array {
  const clean = b64.replace(/^data:[^;]+;base64,/, '');
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405);

  const auth = await verifySupabaseUser(req);
  if (!auth.authenticated || !auth.userId) {
    return jsonResponse({ ok: false, errorCode: 'UNAUTHORIZED', error: auth.error || 'Unauthorized' }, 401);
  }
  if (!checkRateLimit(`plant:${auth.userId}`, 20, 60_000)) {
    return jsonResponse({ ok: false, errorCode: 'RATE_LIMITED', error: 'Plant identification rate limit exceeded. Wait a minute.' }, 429);
  }

  const apiKey = Deno.env.get('PLANTNET_API_KEY') || '';
  if (!apiKey) {
    return jsonResponse({ ok: false, errorCode: 'MISSING_KEY', error: 'PLANTNET_API_KEY secret is not configured on server.' }, 503);
  }

  try {
    const contentType = req.headers.get('content-type') || '';
    let imageBlob: Blob | null = null;
    let filename = 'leaf.jpg';
    let organ = 'leaf';
    let project = 'all';
    let lang = 'en';

    if (contentType.includes('application/json')) {
      const body = await req.json();
      const b64 = String(body?.imageBase64 || '');
      if (!b64) {
        return jsonResponse({ ok: false, errorCode: 'EMPTY_IMAGE', error: 'Missing imageBase64 payload.' }, 400);
      }
      const bytes = decodeBase64(b64);
      if (bytes.byteLength > 6 * 1024 * 1024) {
        return jsonResponse({ ok: false, errorCode: 'IMAGE_TOO_LARGE', error: 'Image exceeds 6 MB maximum size limit.' }, 400);
      }
      const mime = String(body?.mimeType || 'image/jpeg');
      imageBlob = new Blob([bytes], { type: mime });
      filename = String(body?.filename || 'leaf.jpg');
      organ = String(body?.organ || 'leaf');
      project = String(body?.project || 'all').replace(/[^a-z0-9_-]/gi, '') || 'all';
      lang = String(body?.lang || 'en').slice(0, 5);
    } else {
      const formData = await req.formData();
      const imageFile = formData.get('image');
      if (!(imageFile instanceof File)) {
        return jsonResponse({ ok: false, errorCode: 'EMPTY_IMAGE', error: 'Missing image file in multipart form data.' }, 400);
      }
      if (imageFile.size > 6 * 1024 * 1024) {
        return jsonResponse({ ok: false, errorCode: 'IMAGE_TOO_LARGE', error: 'Image exceeds 6 MB maximum size limit.' }, 400);
      }
      imageBlob = imageFile;
      filename = imageFile.name || 'leaf.jpg';
      organ = String(formData.get('organ') || 'leaf');
      project = String(formData.get('project') || 'all').replace(/[^a-z0-9_-]/gi, '') || 'all';
      lang = String(formData.get('lang') || 'en').slice(0, 5);
    }

    const forward = new FormData();
    forward.append('organs', organ);
    forward.append('images', imageBlob, filename);

    const url = `https://my-api.plantnet.org/v2/identify/${project}?api-key=${encodeURIComponent(apiKey)}&include-related-images=false&lang=${encodeURIComponent(lang)}`;
    const upstream = await fetch(url, {
      method: 'POST',
      body: forward,
      signal: AbortSignal.timeout(20_000),
    });

    const text = await upstream.text();
    let payload: any = {};
    try { payload = JSON.parse(text); } catch { payload = { message: text }; }

    if (upstream.status === 404) {
      return jsonResponse({
        ok: true,
        speciesFound: false,
        predictedOrgans: payload?.predictedOrgans || [],
        results: [],
        version: payload?.version || 'PlantNet v2',
        remainingIdentificationRequests: payload?.remainingIdentificationRequests ?? null,
      });
    }

    if (!upstream.ok) {
      return jsonResponse({
        ok: false,
        status: upstream.status,
        errorCode: upstream.status === 401 || upstream.status === 403 ? 'INVALID_API_KEY' : upstream.status === 429 ? 'QUOTA_EXHAUSTED' : 'UPSTREAM_ERROR',
        error: payload?.message || `PlantNet upstream error (${upstream.status})`,
      }, upstream.status);
    }

    return jsonResponse({
      ok: true,
      speciesFound: Array.isArray(payload?.results) && payload.results.length > 0,
      version: payload?.version || 'PlantNet v2',
      remainingIdentificationRequests: payload?.remainingIdentificationRequests ?? null,
      predictedOrgans: payload?.predictedOrgans || [],
      results: (payload?.results || []).slice(0, 5),
      bestMatch: payload?.bestMatch || payload?.results?.[0]?.species?.scientificNameWithoutAuthor || null,
    });
  } catch (err: any) {
    return jsonResponse({ ok: false, errorCode: 'GATEWAY_ERROR', error: err?.message || 'PlantNet gateway failure' }, 500);
  }
});
