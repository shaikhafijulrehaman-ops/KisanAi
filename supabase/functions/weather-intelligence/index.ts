import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { verifySupabaseUser, checkRateLimit } from '../_shared/auth.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405);

  const auth = await verifySupabaseUser(req);
  if (!auth.authenticated || !auth.userId) {
    return jsonResponse({ error: auth.error || 'Unauthorized' }, 401);
  }
  if (!checkRateLimit(`weather:${auth.userId}`, 60, 60_000)) {
    return jsonResponse({ error: 'Weather rate limit exceeded.' }, 429);
  }

  const owKey = Deno.env.get('OPENWEATHER_API_KEY') || '';
  if (!owKey) {
    return jsonResponse({ error: 'OPENWEATHER_API_KEY secret is not configured on server.' }, 503);
  }

  try {
    const body = await req.json();
    const action = String(body?.action || 'weather');

    if (action === 'geocode') {
      const q = String(body?.query || '').trim();
      const pincode = String(body?.pincode || '').trim();
      if (!q && !pincode) return jsonResponse({ error: 'Missing location query or pincode.' }, 400);

      const tasks: Promise<any>[] = [];
      if (pincode && /^\d{6}$/.test(pincode)) {
        tasks.push(
          fetch(`https://api.openweathermap.org/geo/1.0/zip?zip=${encodeURIComponent(pincode)},IN&appid=${encodeURIComponent(owKey)}`, {
            signal: AbortSignal.timeout(8000),
          }).then(async (r) => (r.ok ? { type: 'ow_zip', data: await r.json() } : null)).catch(() => null)
        );
      }
      if (q) {
        tasks.push(
          fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(q)}&limit=6&appid=${encodeURIComponent(owKey)}`, {
            signal: AbortSignal.timeout(8000),
          }).then(async (r) => (r.ok ? { type: 'ow_direct', data: await r.json() } : null)).catch(() => null)
        );
        tasks.push(
          fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&countrycodes=in&format=json&addressdetails=1&limit=6`, {
            headers: { 'User-Agent': 'KisanAI-AgriCopilot/1.0' },
            signal: AbortSignal.timeout(8000),
          }).then(async (r) => (r.ok ? { type: 'nominatim', data: await r.json() } : null)).catch(() => null)
        );
      }
      const results = await Promise.all(tasks);
      return jsonResponse({ ok: true, results: results.filter(Boolean) });
    }

    const lat = Number(body?.lat);
    const lon = Number(body?.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return jsonResponse({ error: 'Valid numeric lat and lon are required.' }, 400);
    }

    const [curRes, fcRes] = await Promise.all([
      fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${encodeURIComponent(owKey)}`, {
        signal: AbortSignal.timeout(10_000),
      }),
      fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${encodeURIComponent(owKey)}`, {
        signal: AbortSignal.timeout(10_000),
      }),
    ]);

    if (!curRes.ok) {
      const errBody = await curRes.text();
      return jsonResponse({ ok: false, status: curRes.status, error: `OpenWeather current error (${curRes.status}): ${errBody}` }, curRes.status);
    }
    if (!fcRes.ok) {
      const errBody = await fcRes.text();
      return jsonResponse({ ok: false, status: fcRes.status, error: `OpenWeather forecast error (${fcRes.status}): ${errBody}` }, fcRes.status);
    }

    const [current, forecast] = await Promise.all([curRes.json(), fcRes.json()]);
    return jsonResponse({
      ok: true,
      provider: 'OpenWeather',
      subscriptionNote: 'Uses Standard Current Weather + 5-day/3-hour Forecast (One Call 3.0 requires separate subscription).',
      current,
      forecast,
    });
  } catch (err: any) {
    return jsonResponse({ ok: false, error: err?.message || 'Weather gateway failure' }, 500);
  }
});
