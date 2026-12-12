import { invokeSecureApi } from '../api/apiGateway';

export interface SoilMoistureProfile {
  available: boolean;
  source: string;
  spatialResolution: string;
  retrievedAt: string;
  status: 'ESTIMATED_REGIONAL_MODEL' | 'UNAVAILABLE';
  surfaceMoisture0to1cm: number;
  moisture1to3cm: number;
  rootZoneMoistureM3: number;
  deepMoisture9to27cm: number;
  surfaceTempC: number;
  moistureBand: 'Dry' | 'Moderate' | 'Adequate' | 'Wet' | 'Unknown';
  limitations: string;
}

export interface SoilGridTextureAndFertility {
  available: boolean;
  source: string;
  spatialResolution: string;
  retrievedAt: string;
  status: 'ESTIMATED_REGIONAL_GRID' | 'UNAVAILABLE';
  unavailableReason?: string;
  sandPct?: number;
  siltPct?: number;
  clayPct?: number;
  soilTextureClass?: string;
  soilPh?: number;
  organicCarbonGKg?: number;
  bulkDensityKgDm3?: number;
  confidence: string;
  limitations: string;
}

export interface SoilHealthCardLabReport {
  id: string;
  labName: string;
  sampleDate: string;
  fileName?: string;
  soilType?: string;
  soilTexture?: string;
  soilPh?: number;
  ecDsM?: number;
  organicCarbonPct?: number;
  nitrogenKgHa?: number;
  phosphorusKgHa?: number;
  potassiumKgHa?: number;
  zincPpm?: number;
  notes?: string;
  savedAt: string;
}

export interface SoilIntelligenceReport {
  retrievedAt: string;
  latitude: number;
  longitude: number;
  moisture: SoilMoistureProfile;
  regionalGrid: SoilGridTextureAndFertility;
  labReport: SoilHealthCardLabReport | null;
}

const LAB_STORAGE_KEY = 'kisanai_soil_health_card';
let LAST_SOIL_REPORT: SoilIntelligenceReport | null = null;

export function getLocalSoilMoistureProfile(): SoilMoistureProfile | null {
  return LAST_SOIL_REPORT?.moisture || null;
}

export function loadSavedSoilHealthCard(): SoilHealthCardLabReport | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = localStorage.getItem(LAB_STORAGE_KEY);
      if (raw) return JSON.parse(raw) as SoilHealthCardLabReport;
    }
  } catch {}
  return null;
}

export function saveSoilHealthCard(report: SoilHealthCardLabReport): SoilHealthCardLabReport {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(LAB_STORAGE_KEY, JSON.stringify(report));
    }
  } catch {}
  return report;
}

export function clearSoilHealthCard(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem(LAB_STORAGE_KEY);
    }
  } catch {}
}

function classifyTexture(sand?: number, silt?: number, clay?: number): string | undefined {
  if (sand === undefined || silt === undefined || clay === undefined) return undefined;
  if (clay >= 40) return 'Clay';
  if (sand >= 70 && clay < 15) return 'Sandy Loam';
  if (clay >= 27 && clay < 40 && sand <= 45) return 'Clay Loam';
  if (silt >= 50) return 'Silt Loam';
  return 'Loam';
}

export async function fetchSoilIntelligence(
  lat: number,
  lon: number,
  signal?: AbortSignal
): Promise<SoilIntelligenceReport> {
  const labReport = loadSavedSoilHealthCard();
  const retrievedAt = new Date().toISOString();

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return {
      retrievedAt,
      latitude: 0,
      longitude: 0,
      moisture: {
        available: false,
        source: 'Open-Meteo Soil Model',
        spatialResolution: '~9 km grid',
        retrievedAt,
        status: 'UNAVAILABLE',
        surfaceMoisture0to1cm: 0,
        moisture1to3cm: 0,
        rootZoneMoistureM3: 0,
        deepMoisture9to27cm: 0,
        surfaceTempC: 0,
        moistureBand: 'Unknown',
        limitations: 'Coordinates required to retrieve location-based soil moisture.',
      },
      regionalGrid: {
        available: false,
        source: 'ISRIC SoilGrids v2.0',
        spatialResolution: '250 m regional grid',
        retrievedAt,
        status: 'UNAVAILABLE',
        unavailableReason: 'Farm coordinates are not configured yet.',
        confidence: 'Unavailable',
        limitations: 'Not a field laboratory measurement.',
      },
      labReport,
    };
  }

  const res = await invokeSecureApi<any>(
    'soil-intelligence',
    '/api/soil',
    { lat, lon },
    { signal, timeoutMs: 15_000 }
  );

  // 1. Parse Open-Meteo volumetric soil moisture & temperature
  const om = res.data?.openMeteoSoil;
  let moisture: SoilMoistureProfile = {
    available: false,
    source: 'Open-Meteo Land-Surface Model',
    spatialResolution: '~9–11 km atmospheric-land grid',
    retrievedAt,
    status: 'UNAVAILABLE',
    surfaceMoisture0to1cm: 0,
    moisture1to3cm: 0,
    rootZoneMoistureM3: 0,
    deepMoisture9to27cm: 0,
    surfaceTempC: 0,
    moistureBand: 'Unknown',
    limitations: om?.error || 'Live modeled soil moisture currently unavailable.',
  };

  if (om?.available && om.data?.hourly) {
    const h = om.data.hourly;
    const idx = Math.min(12, (h.time?.length || 1) - 1);
    const m0 = Number(h.soil_moisture_0_to_1cm?.[idx] ?? 0);
    const m1 = Number(h.soil_moisture_1_to_3cm?.[idx] ?? 0);
    const m3 = Number(h.soil_moisture_3_to_9cm?.[idx] ?? 0);
    const m9 = Number(h.soil_moisture_9_to_27cm?.[idx] ?? 0);
    const temp0 = Number(h.soil_temperature_0cm?.[idx] ?? 0);

    let band: SoilMoistureProfile['moistureBand'] = 'Moderate';
    if (m3 < 0.14) band = 'Dry';
    else if (m3 < 0.24) band = 'Moderate';
    else if (m3 <= 0.36) band = 'Adequate';
    else band = 'Wet';

    moisture = {
      available: true,
      source: 'Open-Meteo Soil Model (IFS / ERA5-Land)',
      spatialResolution: '~9 km grid estimate (not plot probe)',
      retrievedAt: res.data.retrievedAt || retrievedAt,
      status: 'ESTIMATED_REGIONAL_MODEL',
      surfaceMoisture0to1cm: Number(m0.toFixed(3)),
      moisture1to3cm: Number(m1.toFixed(3)),
      rootZoneMoistureM3: Number(m3.toFixed(3)),
      deepMoisture9to27cm: Number(m9.toFixed(3)),
      surfaceTempC: Number(temp0.toFixed(1)),
      moistureBand: band,
      limitations:
        'Regional gridded volumetric moisture estimate (m³/m³); does not capture local drip irrigation lines or micro-bunding.',
    };
  }

  // 2. Parse ISRIC SoilGrids (honest UNAVAILABLE if timed out/unreachable)
  const sg = res.data?.soilGrids;
  let regionalGrid: SoilGridTextureAndFertility = {
    available: false,
    source: 'ISRIC SoilGrids v2.0',
    spatialResolution: '250 m global soil grid',
    retrievedAt,
    status: 'UNAVAILABLE',
    unavailableReason:
      sg?.error || 'Regional SoilGrids service did not respond in time; no synthetic soil texture invented.',
    confidence: 'Unavailable',
    limitations:
      'Regional grid estimates require external ISRIC SoilGrids availability; upload a Soil Health Card for true field lab fertility.',
  };

  if (sg?.available && Array.isArray(sg.data?.properties?.layers)) {
    const layers: any[] = sg.data.properties.layers;
    const getMean = (name: string): number | undefined => {
      const layer = layers.find((l) => l.name === name);
      const val = layer?.depths?.[0]?.values?.mean;
      return typeof val === 'number' ? val : undefined;
    };

    const sandRaw = getMean('sand'); // g/kg -> % divide by 10
    const siltRaw = getMean('silt');
    const clayRaw = getMean('clay');
    const phRaw = getMean('phh2o'); // pH*10
    const socRaw = getMean('soc'); // dg/kg -> g/kg divide by 10
    const bdRaw = getMean('bdod'); // cg/cm3 -> kg/dm3 divide by 100

    const sandPct = sandRaw !== undefined ? Number((sandRaw / 10).toFixed(1)) : undefined;
    const siltPct = siltRaw !== undefined ? Number((siltRaw / 10).toFixed(1)) : undefined;
    const clayPct = clayRaw !== undefined ? Number((clayRaw / 10).toFixed(1)) : undefined;

    regionalGrid = {
      available: true,
      source: 'ISRIC SoilGrids v2.0 (0–5 cm topsoil)',
      spatialResolution: '250 m regional estimate (NOT a plot lab test)',
      retrievedAt: res.data.retrievedAt || retrievedAt,
      status: 'ESTIMATED_REGIONAL_GRID',
      sandPct,
      siltPct,
      clayPct,
      soilTextureClass: classifyTexture(sandPct, siltPct, clayPct),
      soilPh: phRaw !== undefined ? Number((phRaw / 10).toFixed(2)) : undefined,
      organicCarbonGKg: socRaw !== undefined ? Number((socRaw / 10).toFixed(2)) : undefined,
      bulkDensityKgDm3: bdRaw !== undefined ? Number((bdRaw / 100).toFixed(2)) : undefined,
      confidence: 'Regional 250m Model Estimate',
      limitations:
        'Interpolated 250 m topsoil estimate; cannot replace a Soil Health Card laboratory analysis for NPK recommendations.',
    };
  }

  const report: SoilIntelligenceReport = {
    retrievedAt: res.data?.retrievedAt || retrievedAt,
    latitude: lat,
    longitude: lon,
    moisture,
    regionalGrid,
    labReport,
  };
  LAST_SOIL_REPORT = report;
  return report;
}
