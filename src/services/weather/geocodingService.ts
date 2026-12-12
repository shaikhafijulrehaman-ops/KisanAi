import { invokeSecureApi } from '../api/apiGateway';

export interface GeocodedLocationCandidate {
  name: string;
  mandal?: string;
  district?: string;
  state?: string;
  pincode?: string;
  country: string;
  lat: number;
  lon: number;
  source: string;
  displayName: string;
}

const geoClientCache = new Map<string, { ts: number; candidates: GeocodedLocationCandidate[] }>();

export async function searchVillageLocations(params: {
  village?: string;
  mandal?: string;
  district?: string;
  state?: string;
  pincode?: string;
  gramPanchayat?: string;
  signal?: AbortSignal;
}): Promise<{
  ok: boolean;
  candidates: GeocodedLocationCandidate[];
  error?: string;
}> {
  const parts = [
    params.village,
    params.gramPanchayat,
    params.mandal,
    params.district,
    params.state,
    'India',
  ]
    .map((s) => (s || '').trim())
    .filter(Boolean);

  const query = parts.join(', ');
  const pincode = (params.pincode || '').trim();
  const cacheKey = `${query}|${pincode}`;

  const hit = geoClientCache.get(cacheKey);
  if (hit && Date.now() - hit.ts < 60 * 60_000) {
    return { ok: true, candidates: hit.candidates };
  }

  const res = await invokeSecureApi<{ ok: boolean; candidates?: GeocodedLocationCandidate[] }>(
    'weather-intelligence',
    '/api/geocode',
    {
      action: 'geocode',
      query: parts.length > 1 ? query : '',
      pincode,
    },
    { signal: params.signal, timeoutMs: 12_000 }
  );

  if (!res.ok || !res.data) {
    return {
      ok: false,
      candidates: [],
      error: res.error || 'Could not resolve village coordinates.',
    };
  }

  const candidates = res.data.candidates || [];
  geoClientCache.set(cacheKey, { ts: Date.now(), candidates });
  return { ok: true, candidates };
}

export async function reverseGeocodeCoordinates(
  lat: number,
  lon: number,
  signal?: AbortSignal
): Promise<GeocodedLocationCandidate | null> {
  const res = await invokeSecureApi<{ ok: boolean; candidates?: GeocodedLocationCandidate[] }>(
    'weather-intelligence',
    '/api/geocode',
    { action: 'geocode', lat, lon },
    { signal, timeoutMs: 10_000 }
  );
  if (!res.ok || !res.data?.candidates?.length) return null;
  return res.data.candidates[0];
}
