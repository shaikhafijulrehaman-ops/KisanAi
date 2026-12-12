import { invokeSecureApi } from '../api/apiGateway';

export interface SatelliteSceneMetadata {
  id: string;
  provider: string;
  satellite: string;
  product: string;
  acquisitionDate: string;
  processingDate: string;
  spatialResolutionMeters: number;
  cloudCoverPct: number;
  imageQuality: string;
  ageDays: number;
  isStaleWarning: boolean;
}

export interface AgroMetObservationPoint {
  date: string;
  tempC: number | null;
  rainfallMm: number | null;
  solarIrradianceMJ: number | null;
  humidityPct: number | null;
}

export interface SatelliteIntelligenceReport {
  retrievedAt: string;
  latitude: number;
  longitude: number;
  awaitingReferenceUiScreenshot: boolean;
  satelliteLayerStatus: 'METADATA_ACTIVE_LAYERS_PENDING_SCREENSHOT' | 'UNAVAILABLE';
  scenes: SatelliteSceneMetadata[];
  latestClearScene: SatelliteSceneMetadata | null;
  nasaPower: {
    available: boolean;
    provider: string;
    product: string;
    spatialResolution: string;
    recentDays: AgroMetObservationPoint[];
    error?: string;
  };
  confidenceAndUncertainty: string;
  limitations: string[];
  error?: string;
}

export async function fetchSatelliteIntelligence(
  lat: number,
  lon: number,
  signal?: AbortSignal
): Promise<SatelliteIntelligenceReport> {
  const retrievedAt = new Date().toISOString();

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return {
      retrievedAt,
      latitude: 0,
      longitude: 0,
      awaitingReferenceUiScreenshot: true,
      satelliteLayerStatus: 'UNAVAILABLE',
      scenes: [],
      latestClearScene: null,
      nasaPower: {
        available: false,
        provider: 'NASA POWER',
        product: 'Agroclimatology Daily Point',
        spatialResolution: '0.5° × 0.625° grid',
        recentDays: [],
        error: 'Farm coordinates required.',
      },
      confidenceAndUncertainty: 'Unavailable until verified farm coordinates are saved.',
      limitations: [
        'Satellite observations never provide future rainfall predictions.',
        'Specific NDVI/map layers will be finalized after inspecting your reference screenshot.',
      ],
      error: 'Farm coordinates not configured.',
    };
  }

  const res = await invokeSecureApi<any>(
    'satellite-intelligence',
    '/api/satellite',
    { lat, lon },
    { signal, timeoutMs: 16_000 }
  );

  const stac = res.data?.sentinelStac;
  const scenes: SatelliteSceneMetadata[] = [];
  if (stac?.available && Array.isArray(stac.data?.features)) {
    for (const feat of stac.data.features) {
      const props = feat.properties || {};
      const acq = props.datetime || '';
      const proc = props.updated || props.created || acq;
      const cc = Number(props['eo:cloud_cover'] ?? 100);
      const ageDays = acq ? Math.max(0, Math.round((Date.now() - new Date(acq).getTime()) / 86400_000)) : 999;

      let quality = 'Clear / Usable';
      if (cc > 60) quality = 'Heavy Cloud Obstruction';
      else if (cc > 25) quality = 'Moderate Cloud Cover';

      scenes.push({
        id: String(feat.id),
        provider: 'Copernicus Sentinel-2 via Element84 Earth Search STAC',
        satellite: String(props.platform || 'Sentinel-2'),
        product: 'Sentinel-2 Level-2A (Surface Reflectance)',
        acquisitionDate: acq,
        processingDate: proc,
        spatialResolutionMeters: 10,
        cloudCoverPct: Number(cc.toFixed(1)),
        imageQuality: quality,
        ageDays,
        isStaleWarning: ageDays > 10,
      });
    }
  }

  const latestClearScene =
    scenes.find((s) => s.cloudCoverPct <= 25) || scenes[0] || null;

  const np = res.data?.nasaPower;
  const recentDays: AgroMetObservationPoint[] = [];
  if (np?.available && np.data?.properties?.parameter) {
    const p = np.data.properties.parameter;
    const dates = Object.keys(p.T2M || {}).sort();
    for (const d of dates.slice(-5)) {
      const val = (mapObj: any) => {
        const v = mapObj?.[d];
        return typeof v === 'number' && v > -900 ? Number(v.toFixed(2)) : null;
      };
      recentDays.push({
        date: `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`,
        tempC: val(p.T2M),
        rainfallMm: val(p.PRECTOTCORR),
        solarIrradianceMJ: val(p.ALLSKY_SFC_SW_DWN),
        humidityPct: val(p.RH2M),
      });
    }
  }

  return {
    retrievedAt: res.data?.retrievedAt || retrievedAt,
    latitude: lat,
    longitude: lon,
    awaitingReferenceUiScreenshot: true,
    satelliteLayerStatus:
      scenes.length > 0 || recentDays.length > 0
        ? 'METADATA_ACTIVE_LAYERS_PENDING_SCREENSHOT'
        : 'UNAVAILABLE',
    scenes,
    latestClearScene,
    nasaPower: {
      available: recentDays.length > 0,
      provider: 'NASA Langley POWER Agroclimatology',
      product: 'Daily Surface Meteorology & Solar Radiation',
      spatialResolution: '~55 km regional grid',
      recentDays,
      error: np?.available ? undefined : np?.error,
    },
    confidenceAndUncertainty: latestClearScene
      ? `Latest Sentinel-2 L2A pass acquired ${latestClearScene.ageDays} day(s) ago with ${latestClearScene.cloudCoverPct}% cloud cover at 10 m nominal spatial resolution.`
      : 'No recent Sentinel-2 L2A scene metadata returned for this bounding box.',
    limitations: [
      'Optical Sentinel-2 imagery is obstructed by cloud cover during monsoon overcast periods.',
      'Satellite observations reflect past canopy/surface conditions and never predict future rainfall.',
      'Live pixel-level NDVI map layers and UI visualization are structured and awaiting your reference screenshot.',
    ],
  };
}
