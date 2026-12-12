import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { verifySupabaseUser, checkRateLimit } from '../_shared/auth.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405);

  const auth = await verifySupabaseUser(req);
  if (!auth.authenticated || !auth.userId) {
    return jsonResponse({ error: auth.error || 'Unauthorized' }, 401);
  }
  if (!checkRateLimit(`sat:${auth.userId}`, 20, 60_000)) {
    return jsonResponse({ error: 'Satellite query rate limit exceeded.' }, 429);
  }

  try {
    const body = await req.json();
    const lat = Number(body?.lat);
    const lon = Number(body?.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return jsonResponse({ error: 'Valid numeric lat and lon are required.' }, 400);
    }

    const delta = 0.02;
    const bbox = [lon - delta, lat - delta, lon + delta, lat + delta];

    const stacPromise = fetch('https://earth-search.aws.element84.com/v1/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ collections: ['sentinel-2-l2a'], bbox, limit: 5 }),
      signal: AbortSignal.timeout(12_000),
    }).then(async (r) => (r.ok ? { available: true, data: await r.json() } : { available: false, error: `STAC HTTP ${r.status}` }))
      .catch((e: any) => ({ available: false, error: e?.message || 'Sentinel-2 STAC unavailable' }));

    const end = new Date(Date.now() - 2 * 86400_000);
    const start = new Date(end.getTime() - 7 * 86400_000);
    const fmt = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, '');
    const powerUrl = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M,PRECTOTCORR,ALLSKY_SFC_SW_DWN,RH2M&community=AG&longitude=${lon}&latitude=${lat}&start=${fmt(start)}&end=${fmt(end)}&format=JSON`;

    const powerPromise = fetch(powerUrl, { signal: AbortSignal.timeout(12_000) })
      .then(async (r) => (r.ok ? { available: true, data: await r.json() } : { available: false, error: `NASA POWER HTTP ${r.status}` }))
      .catch((e: any) => ({ available: false, error: e?.message || 'NASA POWER unavailable' }));

    const [sentinelStac, nasaPower] = await Promise.all([stacPromise, powerPromise]);
    return jsonResponse({ ok: true, retrievedAt: new Date().toISOString(), sentinelStac, nasaPower });
  } catch (err: any) {
    return jsonResponse({ ok: false, error: err?.message || 'Satellite gateway failure' }, 500);
  }
});
