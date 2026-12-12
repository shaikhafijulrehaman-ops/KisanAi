import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { verifySupabaseUser, checkRateLimit } from '../_shared/auth.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405);

  const auth = await verifySupabaseUser(req);
  if (!auth.authenticated || !auth.userId) {
    return jsonResponse({ error: auth.error || 'Unauthorized' }, 401);
  }
  if (!checkRateLimit(`soil:${auth.userId}`, 30, 60_000)) {
    return jsonResponse({ error: 'Soil intelligence rate limit exceeded.' }, 429);
  }

  try {
    const body = await req.json();
    const lat = Number(body?.lat);
    const lon = Number(body?.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return jsonResponse({ error: 'Valid numeric lat and lon are required.' }, 400);
    }

    const omPromise = fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=soil_temperature_0cm,soil_moisture_0_to_1cm,soil_moisture_1_to_3cm,soil_moisture_3_to_9cm,soil_moisture_9_to_27cm&forecast_days=1`,
      { signal: AbortSignal.timeout(10_000) }
    ).then(async (r) => (r.ok ? { available: true, data: await r.json() } : { available: false, error: `HTTP ${r.status}` }))
     .catch((e: any) => ({ available: false, error: e?.message || 'Open-Meteo soil unavailable' }));

    const sgPromise = fetch(
      `https://rest.isric.org/soilgrids/v2.0/properties/query?lon=${lon}&lat=${lat}&property=phh2o&property=clay&property=sand&property=silt&property=soc&property=bdod&depth=0-5cm&value=mean`,
      { signal: AbortSignal.timeout(12_000) }
    ).then(async (r) => (r.ok ? { available: true, data: await r.json() } : { available: false, error: `SoilGrids HTTP ${r.status}` }))
     .catch((e: any) => ({ available: false, error: e?.name === 'TimeoutError' ? 'ISRIC SoilGrids request timed out' : (e?.message || 'ISRIC SoilGrids unavailable') }));

    const [openMeteoSoil, soilGrids] = await Promise.all([omPromise, sgPromise]);
    return jsonResponse({
      ok: true,
      retrievedAt: new Date().toISOString(),
      openMeteoSoil,
      soilGrids,
    });
  } catch (err: any) {
    return jsonResponse({ ok: false, error: err?.message || 'Soil gateway failure' }, 500);
  }
});
