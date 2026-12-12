import { Language, FarmProfile } from '../../types';
import { invokeSecureApi } from '../api/apiGateway';
import { getLatestWorkForCrop } from '../memory/farmWorkService';
import { getLocalSoilMoistureProfile } from '../soil/soilService';

export interface WeatherHourlyItem {
  dtIso: string;
  timeLabel: string;
  tempC: number;
  humidity: number;
  rainProbability: number;
  rainMm: number;
  windSpeedKmh: number;
  conditionText: string;
}

export interface WeatherDailyItem {
  date: string;
  dayName: string;
  minTempC: number;
  maxTempC: number;
  rainProbability: number;
  rainSumMm: number;
  conditionText: string;
}

export interface WeatherData {
  isAvailable: boolean;
  error?: string;
  errorCode?: string;
  source: string;
  subscriptionNote?: string;
  resolutionDisclaimer: string;
  timestamp: string;
  locationName: string;
  apiLocationName?: string;
  latitude: number;
  longitude: number;
  current: {
    tempC: number;
    minTempC: number;
    maxTempC: number;
    humidity: number;
    windSpeedKmh: number;
    windDeg: number;
    windDirectionLabel: string;
    cloudCoverPct: number;
    precipitationMm: number;
    conditionText: string;
    weatherCode: number;
    isRaining: boolean;
  };
  today: {
    maxTempC: number;
    minTempC: number;
    rainStatus: string;
    rainProbability: number;
  };
  tomorrow: {
    maxTempC: number;
    minTempC: number;
    rainProbability: number;
    rainSumMm: number;
    conditionText: string;
  };
  hourlyForecast: WeatherHourlyItem[];
  nextFewDays: WeatherDailyItem[];
  warnings: string[];
  trendSummary: string;
}

export type WeatherActionBadge =
  | 'WAIT'
  | 'PREPARE'
  | 'MONITOR'
  | 'ACTION MAY BE REQUIRED'
  | 'UNKNOWN';

export interface CropWeatherAction {
  badge: WeatherActionBadge;
  headline: string;
  reason: string;
  voiceExplanation: string;
  soilMoistureAdvice: string;
  factorsUsed: string[];
}

const weatherClientCache = new Map<string, { ts: number; data: WeatherData }>();
let LAST_FETCHED_WEATHER: WeatherData | null = null;

export function getLatestCachedWeather(): WeatherData | null {
  return LAST_FETCHED_WEATHER;
}

function degToCompass(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round(((deg % 360) / 45)) % 8;
  return dirs[idx];
}

export function buildUnavailableWeather(
  locationName: string,
  lat: number,
  lon: number,
  error = 'Weather data is currently unavailable.',
  errorCode = 'UNAVAILABLE'
): WeatherData {
  return {
    isAvailable: false,
    error,
    errorCode,
    source: 'OpenWeather (Server Gateway)',
    resolutionDisclaimer: 'Coordinate-based regional station/grid forecast; not an in-field plot sensor.',
    timestamp: new Date().toISOString(),
    locationName,
    latitude: lat,
    longitude: lon,
    current: {
      tempC: 0,
      minTempC: 0,
      maxTempC: 0,
      humidity: 0,
      windSpeedKmh: 0,
      windDeg: 0,
      windDirectionLabel: '--',
      cloudCoverPct: 0,
      precipitationMm: 0,
      conditionText: 'Unavailable',
      weatherCode: -1,
      isRaining: false,
    },
    today: { maxTempC: 0, minTempC: 0, rainStatus: 'Unavailable', rainProbability: 0 },
    tomorrow: { maxTempC: 0, minTempC: 0, rainProbability: 0, rainSumMm: 0, conditionText: 'Unavailable' },
    hourlyForecast: [],
    nextFewDays: [],
    warnings: [],
    trendSummary: 'Weather data is currently unavailable.',
  };
}

/**
 * Fetches live OpenWeather Current + 5-day/3-hour Forecast via secure server gateway.
 * Never fabricates fallback weather numbers when OpenWeather is unreachable or unauthorized.
 */
export async function fetchLiveWeather(
  village?: string,
  district?: string,
  _mandal?: string,
  _state?: string,
  overrideCoords?: { lat: number; lng: number },
  options?: { signal?: AbortSignal; forceRefresh?: boolean }
): Promise<WeatherData> {
  const locationName = [village, district].filter(Boolean).join(', ') || 'Selected Farm Location';

  if (!overrideCoords || !Number.isFinite(overrideCoords.lat) || !Number.isFinite(overrideCoords.lng)) {
    return buildUnavailableWeather(
      locationName,
      0,
      0,
      'Farm coordinates are not set yet. Search and confirm your village location to load live weather.',
      'MISSING_COORDS'
    );
  }

  const lat = overrideCoords.lat;
  const lon = overrideCoords.lng;
  const cacheKey = `${lat.toFixed(3)},${lon.toFixed(3)}`;

  if (!options?.forceRefresh) {
    const cached = weatherClientCache.get(cacheKey);
    if (cached && Date.now() - cached.ts < 5 * 60_000) {
      LAST_FETCHED_WEATHER = cached.data;
      return cached.data;
    }
  }

  const res = await invokeSecureApi<any>(
    'weather-intelligence',
    '/api/weather',
    { action: 'weather', lat, lon, forceRefresh: Boolean(options?.forceRefresh) },
    { signal: options?.signal, timeoutMs: 12_000 }
  );

  if (!res.ok || !res.data?.current || !res.data?.forecast?.list) {
    return buildUnavailableWeather(
      locationName,
      lat,
      lon,
      res.error || 'Weather data is currently unavailable.',
      res.errorCode || 'API_UNAVAILABLE'
    );
  }

  const cur = res.data.current;
  const list: any[] = res.data.forecast.list || [];

  if (typeof cur?.main?.temp !== 'number' || list.length === 0) {
    return buildUnavailableWeather(
      locationName,
      lat,
      lon,
      'Weather payload missing required temperature or forecast fields.',
      'INCOMPLETE_PAYLOAD'
    );
  }

  const curRainMm = Number((cur.rain?.['1h'] ?? cur.rain?.['3h'] ?? 0).toFixed(1));
  const curCondText = cur.weather?.[0]?.description
    ? String(cur.weather[0].description).replace(/\b\w/g, (c) => c.toUpperCase())
    : 'Clear';
  const curWeatherId = Number(cur.weather?.[0]?.id ?? 800);
  const isRaining = curRainMm > 0 || (curWeatherId >= 200 && curWeatherId < 700);
  const windSpeedKmh = Math.round((Number(cur.wind?.speed || 0)) * 3.6);
  const windDeg = Number(cur.wind?.deg || 0);

  const hourlyForecast: WeatherHourlyItem[] = list.slice(0, 8).map((slot) => {
    const dtIso = slot.dt_txt ? slot.dt_txt.replace(' ', 'T') + 'Z' : new Date((slot.dt || 0) * 1000).toISOString();
    const d = new Date((slot.dt || 0) * 1000);
    return {
      dtIso,
      timeLabel: d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      tempC: Math.round(slot.main?.temp ?? cur.main.temp),
      humidity: Math.round(slot.main?.humidity ?? cur.main.humidity),
      rainProbability: Math.round((slot.pop ?? 0) * 100),
      rainMm: Number((slot.rain?.['3h'] ?? 0).toFixed(1)),
      windSpeedKmh: Math.round((slot.wind?.speed ?? 0) * 3.6),
      conditionText: slot.weather?.[0]?.main || 'Clear',
    };
  });

  // Group 3-hour forecast slots by calendar day
  const byDay = new Map<string, any[]>();
  for (const slot of list) {
    const dayStr = String(slot.dt_txt || '').slice(0, 10) || new Date((slot.dt || 0) * 1000).toISOString().slice(0, 10);
    const arr = byDay.get(dayStr) || [];
    arr.push(slot);
    byDay.set(dayStr, arr);
  }

  const dailyList: WeatherDailyItem[] = Array.from(byDay.entries()).map(([dateStr, slots]) => {
    const temps = slots.map((s) => Number(s.main?.temp ?? cur.main.temp));
    const pops = slots.map((s) => Math.round((s.pop ?? 0) * 100));
    const rains = slots.map((s) => Number(s.rain?.['3h'] ?? 0));
    const midSlot = slots[Math.floor(slots.length / 2)] || slots[0];
    const d = new Date(`${dateStr}T00:00:00Z`);
    return {
      date: dateStr,
      dayName: d.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
      minTempC: Math.round(Math.min(...temps)),
      maxTempC: Math.round(Math.max(...temps)),
      rainProbability: Math.max(...pops, 0),
      rainSumMm: Number(rains.reduce((a, b) => a + b, 0).toFixed(1)),
      conditionText: midSlot?.weather?.[0]?.main || 'Clear',
    };
  });

  const todaySummary = dailyList[0] || {
    minTempC: Math.round(cur.main.temp_min ?? cur.main.temp),
    maxTempC: Math.round(cur.main.temp_max ?? cur.main.temp),
    rainProbability: hourlyForecast[0]?.rainProbability ?? 0,
    rainSumMm: curRainMm,
    conditionText: curCondText,
  };
  const tomorrowSummary = dailyList[1] || todaySummary;
  const nextFewDays = dailyList.slice(1, 5);

  const warnings: string[] = [];
  if (windSpeedKmh > 15) {
    warnings.push(`High wind (${windSpeedKmh} km/h ${degToCompass(windDeg)}): avoid foliar spraying due to drift risk.`);
  }
  if (tomorrowSummary.rainProbability >= 50 || tomorrowSummary.rainSumMm >= 5) {
    warnings.push(`Rain likely tomorrow (${tomorrowSummary.rainProbability}% chance, ~${tomorrowSummary.rainSumMm} mm).`);
  }
  if (cur.main.temp >= 36) {
    warnings.push(`High heat (${Math.round(cur.main.temp)}°C): avoid midday spraying or fertilization.`);
  }

  let trendSummary = 'Mostly dry over the next 72 hours';
  if (isRaining) {
    trendSummary = `Currently experiencing ${curCondText.toLowerCase()} (${curRainMm} mm)`;
  } else if (tomorrowSummary.rainProbability >= 50) {
    trendSummary = `Rain expected tomorrow (${tomorrowSummary.rainProbability}% probability, ~${tomorrowSummary.rainSumMm} mm)`;
  } else if (nextFewDays.some((d) => d.rainProbability >= 40)) {
    trendSummary = 'Scattered rainfall possible in the next 48–72 hours';
  } else if (cur.main.temp > 34) {
    trendSummary = 'Warm, dry spell; higher crop evapotranspiration';
  }

  const apiLoc = [cur.name, cur.sys?.country].filter(Boolean).join(', ');
  const weatherResult: WeatherData = {
    isAvailable: true,
    source: 'OpenWeather Live API',
    subscriptionNote: res.data.subscriptionNote,
    resolutionDisclaimer: `Coordinate-based forecast (~${lat.toFixed(2)}, ${lon.toFixed(2)}, station: ${apiLoc || 'nearby grid'}). Use 2-inch root-zone soil check before pump operations.`,
    timestamp: res.data.retrievedAt || new Date().toISOString(),
    locationName,
    apiLocationName: apiLoc || locationName,
    latitude: lat,
    longitude: lon,
    current: {
      tempC: Math.round(cur.main.temp),
      minTempC: Math.round(cur.main.temp_min ?? todaySummary.minTempC),
      maxTempC: Math.round(cur.main.temp_max ?? todaySummary.maxTempC),
      humidity: Math.round(cur.main.humidity),
      windSpeedKmh,
      windDeg,
      windDirectionLabel: degToCompass(windDeg),
      cloudCoverPct: Math.round(cur.clouds?.all ?? 0),
      precipitationMm: curRainMm,
      conditionText: curCondText,
      weatherCode: curWeatherId,
      isRaining,
    },
    today: {
      maxTempC: todaySummary.maxTempC,
      minTempC: todaySummary.minTempC,
      rainStatus: isRaining
        ? `Raining (${curRainMm} mm)`
        : todaySummary.rainProbability > 30
        ? `${todaySummary.rainProbability}% rain chance`
        : 'Dry / Clear',
      rainProbability: todaySummary.rainProbability,
    },
    tomorrow: {
      maxTempC: tomorrowSummary.maxTempC,
      minTempC: tomorrowSummary.minTempC,
      rainProbability: tomorrowSummary.rainProbability,
      rainSumMm: tomorrowSummary.rainSumMm,
      conditionText: tomorrowSummary.conditionText,
    },
    hourlyForecast,
    nextFewDays,
    warnings,
    trendSummary,
  };

  weatherClientCache.set(cacheKey, { ts: Date.now(), data: weatherResult });
  LAST_FETCHED_WEATHER = weatherResult;
  return weatherResult;
}

/**
 * Synthesizes crop-specific weather-aware guidance combining:
 * Crop + Stage + Soil Profile/Moisture + Confirmed Farm Memory + Current & Forecast Weather.
 * Returns WAIT | PREPARE | MONITOR | ACTION MAY BE REQUIRED | UNKNOWN.
 */
export function synthesizeCropWeatherAction(
  profile: FarmProfile,
  weather: WeatherData,
  language: Language = 'te'
): CropWeatherAction {
  const crop = (profile.crop.name || '').trim();
  const cropLower = crop.toLowerCase();
  const stage = (profile.crop.stage || 'Active Growth').toLowerCase();
  const latestWork = getLatestWorkForCrop(crop, 'IRRIGATION');
  const lastIrrigation = (latestWork?.dateLabel || profile.conditions.lastIrrigation || '').toLowerCase();
  const soilType = (profile.conditions.soilType || 'Unknown').toLowerCase();
  const soilMoisture = (profile.conditions.soilMoisture || 'Unknown').toLowerCase();
  const modeledSoil = getLocalSoilMoistureProfile();

  const factorsUsed = [
    `Crop: ${crop || 'Unspecified'} (${profile.crop.stage || 'Stage unspecified'})`,
    `Soil: ${profile.conditions.soilType || 'Unknown'} / Moisture: ${profile.conditions.soilMoisture || 'Unknown'}`,
    `Last Irrigation (Memory): ${latestWork?.dateLabel || profile.conditions.lastIrrigation || 'Not logged'}`,
    weather.isAvailable
      ? `OpenWeather: ${weather.current.tempC}°C, ${weather.current.humidity}% RH, Tomorrow rain ${weather.tomorrow.rainProbability}%`
      : 'OpenWeather: Unavailable',
  ];

  if (!weather.isAvailable) {
    return {
      badge: 'UNKNOWN',
      headline: language === 'te' ? 'వాతావరణ సమాచారం అందుబాటులో లేదు' : language === 'hi' ? 'मौसम डेटा उपलब्ध नहीं है' : 'Weather data is currently unavailable',
      reason:
        language === 'te'
          ? 'లైవ్ వాతావరణం లోడ్ కాలేదు. పొలంలో 2 అంగుళాల లోతు నేల తేమను చేత్తో చూసి నిర్ణయం తీసుకోండి.'
          : language === 'hi'
          ? 'लाइव मौसम उपलब्ध नहीं है। खेत में 2 इंच मिट्टी की नमी देखकर ही सिंचाई का निर्णय लें।'
          : 'Weather data is currently unavailable. Verify 2-inch root-zone soil moisture physically before irrigating or spraying.',
      voiceExplanation:
        language === 'te'
          ? 'ప్రస్తుతం వాతావరణ వివరాలు అందుబాటులో లేవు. పొలంలో నేల తేమను తనిఖీ చేసి తదుపరి పని చేయండి.'
          : language === 'hi'
          ? 'मौसम डेटा अभी उपलब्ध नहीं है। खेत की मिट्टी जांचकर ही आगे बढ़ें।'
          : 'Weather data is currently unavailable. Please inspect topsoil moisture directly in the field.',
      soilMoistureAdvice: 'Manual 2-inch soil check required.',
      factorsUsed,
    };
  }

  const rainTomorrow = weather.tomorrow.rainProbability >= 45 || weather.tomorrow.rainSumMm >= 4;
  const rainToday = weather.current.isRaining || weather.today.rainProbability >= 55;
  const irrigatedRecently =
    lastIrrigation.includes('yesterday') ||
    lastIrrigation.includes('today') ||
    lastIrrigation.includes('1 day') ||
    lastIrrigation.includes('నిన్న') ||
    lastIrrigation.includes('ఈరోజు');
  const soilDry = soilMoisture.includes('dry') || (modeledSoil !== null && modeledSoil.rootZoneMoistureM3 < 0.16);
  const highHeat = weather.current.tempC >= 35;
  const highWind = weather.current.windSpeedKmh > 15;

  // 1. Recent irrigation + incoming rain -> WAIT
  if (rainTomorrow && (irrigatedRecently || soilMoisture.includes('normal') || soilMoisture.includes('adequate') || soilMoisture.includes('wet'))) {
    return {
      badge: 'WAIT',
      headline: language === 'te' ? 'నీటిపారుదల ఆపండి — వర్షం సూచన' : language === 'hi' ? 'सिंचाई रोकें — बारिश संभव' : 'WAIT — Hold irrigation ahead of rain',
      reason:
        language === 'te'
          ? `${crop} (${profile.crop.stage}) పంటకు ఇటీవలే నీరు అందించారు మరియు రేపు ${weather.tomorrow.rainProbability}% వర్షం (~${weather.tomorrow.rainSumMm} మి.మీ) సూచన ఉంది. అదనపు నీరు వేరుకుళ్లుకు దారితీస్తుంది.`
          : language === 'hi'
          ? `हाल ही में सिंचाई हुई है और कल ${weather.tomorrow.rainProbability}% बारिश (~${weather.tomorrow.rainSumMm} मिमी) की संभावना है। अभी पानी देने से जड़ सड़न हो सकती है।`
          : `Recent irrigation is logged (${latestWork?.dateLabel || profile.conditions.lastIrrigation}) and OpenWeather forecasts ${weather.tomorrow.rainProbability}% rain (~${weather.tomorrow.rainSumMm} mm) tomorrow. Holding irrigation prevents waterlogging and saves pump power.`,
      voiceExplanation:
        language === 'te'
          ? `మీ ${crop} పొలానికి ఇటీవలే నీరు పెట్టారు, రేపు ${weather.tomorrow.rainProbability} శాతం వర్షం అవకాశం ఉంది కాబట్టి ఇప్పుడే నీరు పెట్టవద్దు.`
          : language === 'hi'
          ? `कल ${weather.tomorrow.rainProbability} प्रतिशत बारिश संभव है और खेत में नमी है, इसलिए अभी सिंचाई न करें।`
          : `Rain is expected tomorrow with ${weather.tomorrow.rainProbability} percent probability and your soil already has moisture. Wait before irrigating.`,
      soilMoistureAdvice: `Soil (${soilType}) holds moisture; verify root zone after forecasted showers.`,
      factorsUsed,
    };
  }

  // 2. High wind or rain -> WAIT on foliar spray
  if ((rainToday || rainTomorrow || highWind) && (cropLower.includes('tomato') || cropLower.includes('chilli') || cropLower.includes('maize') || cropLower.includes('cotton') || cropLower.includes('groundnut'))) {
    const whyWindOrRain = highWind
      ? `Wind speed is ${weather.current.windSpeedKmh} km/h (${weather.current.windDirectionLabel}), exceeding safe 15 km/h foliar spray drift limits.`
      : `Rain probability is ${Math.max(weather.today.rainProbability, weather.tomorrow.rainProbability)}%, risking spray wash-off.`;
    return {
      badge: 'WAIT',
      headline: language === 'te' ? 'పిచికారీని వాయిదా వేయండి' : language === 'hi' ? 'छिड़काव टालें' : 'WAIT — Delay foliar spraying',
      reason:
        language === 'te'
          ? `${highWind ? `గాలి వేగం ${weather.current.windSpeedKmh} కి.మీ/గం ఉంది` : `వర్షం పడే అవకాశం ఉంది`}. ఈ సమయంలో స్ప్రే చేస్తే మందు కొట్టుకుపోతుంది లేదా పక్క పొలాలకు వెళుతుంది.`
          : language === 'hi'
          ? `${highWind ? `हवा की गति ${weather.current.windSpeedKmh} किमी/घंटा है` : `बारिश की संभावना है`}। अभी छिड़काव करने से दवा का असर कम होगा।`
          : whyWindOrRain,
      voiceExplanation:
        language === 'te'
          ? `గాలి లేదా వర్ష సూచన ఉన్నందున ఈ రోజు ఆకులపై పిచికారీ చేయవద్దు.`
          : language === 'hi'
          ? `तेज हवा या बारिश की संभावना के कारण आज छिड़काव रोक दें।`
          : `Delay any foliar spray due to ${highWind ? 'high wind drift risk' : 'incoming rain wash-off risk'}.`,
      soilMoistureAdvice: 'Wait for calm wind (<15 km/h) and a dry 4–6 hour canopy window.',
      factorsUsed,
    };
  }

  // 3. Rice / Paddy + heavy rain -> PREPARE drainage
  if ((cropLower.includes('rice') || cropLower.includes('paddy')) && (rainToday || rainTomorrow)) {
    return {
      badge: 'PREPARE',
      headline: language === 'te' ? 'మురుగు కాలువలు సిద్ధం చేయండి' : language === 'hi' ? 'जल निकासी नाली तैयार रखें' : 'PREPARE — Clear paddy bund drainage outlets',
      reason: `Rain is likely (${weather.tomorrow.rainProbability}% tomorrow). Ensuring bund outlets are clear avoids prolonged seedling or tillering submergence.`,
      voiceExplanation:
        language === 'te'
          ? `వర్ష సూచన ఉంది కాబట్టి వరి మడిలో అదనపు నీరు బయటకు పోయేలా కాలువలను సిద్ధం చేయండి.`
          : `Clear paddy drainage channels before rain arrives to protect tillers from deep submergence.`,
      soilMoistureAdvice: 'Avoid deep ponding (>5 cm) during rainy spells.',
      factorsUsed,
    };
  }

  // 4. Dry soil + dry hot forecast -> ACTION MAY BE REQUIRED
  if (soilDry && !rainToday && !rainTomorrow && !irrigatedRecently) {
    return {
      badge: 'ACTION MAY BE REQUIRED',
      headline: language === 'te' ? 'తేమ తగ్గింది — ఉదయాన్నే నీటి తడి పరిశీలించండి' : language === 'hi' ? 'नमी कम है — सुबह सिंचाई की जांच करें' : 'ACTION MAY BE REQUIRED — Topsoil dry in dry forecast',
      reason: `Reported soil condition is dry, no rain is forecast (${weather.tomorrow.rainProbability}%), and current temperature is ${weather.current.tempC}°C. Check 2-inch root depth and schedule early morning/evening irrigation if dry at root zone.`,
      voiceExplanation:
        language === 'te'
          ? `నేల పొడిగా ఉంది మరియు రాబోయే రోజుల్లో వర్షం లేదు. 2 అంగుళాల లోతులో తేమ చూసి అవసరమైతే ఉదయాన్నే నీరు పెట్టండి.`
          : `Soil appears dry with no rain expected. Check 2-inch root depth and plan morning irrigation if dry.`,
      soilMoistureAdvice: 'Verify 2-inch root moisture; prefer cool morning/evening irrigation.',
      factorsUsed,
    };
  }

  // 5. High heat warning -> PREPARE
  if (highHeat && !rainToday) {
    return {
      badge: 'PREPARE',
      headline: language === 'te' ? 'ఎండ వేడిమి — ఉదయాన్నే పనులు పూర్తి చేయండి' : language === 'hi' ? 'तेज गर्मी — सुबह काम पूरा करें' : 'PREPARE — Schedule field work in cool morning hours',
      reason: `Current temperature is ${weather.current.tempC}°C (${weather.current.humidity}% humidity) in ${stage} stage. Complete irrigation or field checks before 9:30 AM to minimize evaporation stress.`,
      voiceExplanation: `Temperatures are high (${weather.current.tempC}°C). Complete sensitive crop operations in early morning or late evening.`,
      soilMoistureAdvice: 'Monitor sandy/red soils closely for afternoon wilting.',
      factorsUsed,
    };
  }

  return {
    badge: 'MONITOR',
    headline: language === 'te' ? 'సాధారణ వాతావరణం — నేల తేమను గమనించండి' : language === 'hi' ? 'सामान्य मौसम — नियमित निगरानी करें' : 'MONITOR — Favorable weather; verify root-zone moisture',
    reason: `Weather at ${weather.apiLocationName || weather.locationName} is ${weather.current.tempC}°C (${weather.current.humidity}% humidity, ${weather.current.conditionText}). Continue routine field inspection for ${crop || 'your crop'}.`,
    voiceExplanation:
      language === 'te'
        ? `ప్రస్తుత వాతావరణం అనుకూలంగా ఉంది. మీ ${crop} పొలంలో సాధారణ పర్యవేక్షణ కొనసాగించండి.`
        : `Weather conditions are stable at ${weather.current.tempC} degrees. Continue routine field monitoring.`,
    soilMoistureAdvice: 'Check 2-inch topsoil firmness before scheduling the next irrigation.',
    factorsUsed,
  };
}
