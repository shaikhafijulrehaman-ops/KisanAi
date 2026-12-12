import { Language } from '../../types';
import {
  VerifiedFertilizerPoP,
  FertilizerSuggestion,
} from '../../types/fertilizer';

/**
 * Verified ICAR / KVK Package of Practices (PoP) Fertilizer Knowledge Base.
 * Every recommendation is backed by documented ICAR, ANGRAU, or KVK guidelines.
 * Zero invented fertilizer names, zero invented dosages.
 */
export const VERIFIED_FERTILIZER_POP_DATABASE: VerifiedFertilizerPoP[] = [
  // --- Groundnut PoP ---
  {
    id: 'pop-gn-gypsum',
    crop: 'Groundnut',
    nutrientType: 'Calcium-Sulphur',
    nutrientConcern: 'Pegging & Pod Filling Calcium-Sulphur Need',
    allowedGrowthStages: ['Pod Development', 'Pegging', 'Flowering'],
    fertilizerName: 'Agricultural Gypsum (CaSO4·2H2O - 22% Ca, 18% S)',
    dosagePerAcreKg: 200,
    dosagePerAcreText: '200 kg/acre',
    applicationMethod: 'Broadcast around the root zone at pegging stage (40–45 days after sowing) followed by light hoeing.',
    soilSafetyCondition: 'Soil must have adequate moisture. Avoid broadcasting on dry crust.',
    weatherSafetyCondition: 'Delay broadcasting if heavy rain (>40% chance) is forecast within 24 hours to prevent surface washing.',
    sourceAuthority: 'ANGRAU Package of Practices & ICAR-Directorate of Groundnut Research (DGR)',
    citationUrl: 'https://angrau.ac.in',
    whyText: 'Calcium is essential for pod shell development and prevents empty pods (pops). Sulphur boosts oil synthesis and protein content.',
  },
  {
    id: 'pop-gn-nitrogen',
    crop: 'Groundnut',
    nutrientType: 'Nitrogen',
    nutrientConcern: 'Possible Nitrogen deficiency',
    allowedGrowthStages: ['Vegetative', 'Early Vegetative', 'Flowering'],
    fertilizerName: 'Neem Coated Urea (46% N)',
    dosagePerAcreKg: 18,
    dosagePerAcreText: '18 kg/acre',
    applicationMethod: 'Side dressing along rows at 5 cm away from plant base, followed by light covering with soil.',
    soilSafetyCondition: 'Do not apply to dry soil. Moist root zone required to prevent seedling root scorch.',
    weatherSafetyCondition: 'Do not apply during rainfall or when rain > 40% is forecast to avoid nitrogen leaching.',
    sourceAuthority: 'ICAR-Directorate of Groundnut Research (DGR) PoP',
    citationUrl: 'https://dgr.icar.gov.in',
    whyText: 'Provides starter nitrogen in lighter sandy soils before root nodule Rhizobium nitrogen fixation becomes fully active.',
  },
  {
    id: 'pop-gn-zinc',
    crop: 'Groundnut',
    nutrientType: 'Zinc',
    nutrientConcern: 'Possible Zinc deficiency',
    allowedGrowthStages: ['Vegetative', 'Flowering', 'Pod Development'],
    fertilizerName: 'Zinc Sulphate Heptahydrate (21% Zn)',
    dosagePerAcreKg: 10,
    dosagePerAcreText: '10 kg/acre soil application (or 2g/L foliar spray)',
    applicationMethod: 'Soil application mixed with farmyard manure or sand, broadcast before flowering.',
    soilSafetyCondition: 'Requires moderate soil moisture.',
    weatherSafetyCondition: 'Avoid application before immediate showers.',
    sourceAuthority: 'ANGRAU & ICAR-DGR Guidelines',
    citationUrl: 'https://angrau.ac.in',
    whyText: 'Corrects interveinal chlorosis on young leaves and restores chlorophyll synthesis and auxin hormone balance.',
  },

  // --- Rice / Paddy PoP ---
  {
    id: 'pop-rice-urea-tillering',
    crop: 'Rice/Paddy',
    nutrientType: 'Nitrogen',
    nutrientConcern: 'Possible Nitrogen deficiency',
    allowedGrowthStages: ['Tillering', 'Active Tillering', 'Panicle Initiation'],
    fertilizerName: 'Neem Coated Urea (46% N)',
    dosagePerAcreKg: 35,
    dosagePerAcreText: '35 kg/acre',
    applicationMethod: 'Top dressing broadcast in standing water (thin film of 2–3 cm) after weeding.',
    soilSafetyCondition: 'Maintain 2–3 cm standing water; do not apply in completely drained, dry field.',
    weatherSafetyCondition: 'Do not apply before heavy rain or during strong wind to prevent fertilizer runoff across bunds.',
    sourceAuthority: 'ICAR-National Rice Research Institute (NRRI) Cuttack PoP',
    citationUrl: 'https://icar-nrri.gov.in',
    whyText: 'Nitrogen at active tillering promotes vigorous productive tiller emergence and panicle development.',
  },
  {
    id: 'pop-rice-zinc',
    crop: 'Rice/Paddy',
    nutrientType: 'Zinc',
    nutrientConcern: 'Possible Zinc deficiency',
    allowedGrowthStages: ['Tillering', 'Vegetative', 'Active Tillering'],
    fertilizerName: 'Zinc Sulphate (21% Zn)',
    dosagePerAcreKg: 10,
    dosagePerAcreText: '10 kg/acre',
    applicationMethod: 'Soil application broadcast mixed with dry soil or foliar spray at 0.5% (5g/L) with 0.25% slaked lime.',
    soilSafetyCondition: 'Maintain thin standing water in field.',
    weatherSafetyCondition: 'For foliar spray, ensure minimum 4 hours dry weather after application.',
    sourceAuthority: 'ICAR-NRRI Cuttack & ANGRAU Rice Guidelines',
    citationUrl: 'https://icar-nrri.gov.in',
    whyText: 'Treats Khaira disease symptoms, corrects rusty bronze leaf pigmentation, and restores root oxidation capacity.',
  },
  {
    id: 'pop-rice-potash',
    crop: 'Rice/Paddy',
    nutrientType: 'Potassium',
    nutrientConcern: 'Possible Potassium deficiency',
    allowedGrowthStages: ['Tillering', 'Panicle Initiation', 'Flowering'],
    fertilizerName: 'Muriate of Potash (MOP - 60% K2O)',
    dosagePerAcreKg: 15,
    dosagePerAcreText: '15 kg/acre',
    applicationMethod: 'Top dressing at panicle initiation along with split nitrogen.',
    soilSafetyCondition: 'Shallow standing water required.',
    weatherSafetyCondition: 'Do not apply if field bunds are overflowing due to rainfall.',
    sourceAuthority: 'ANGRAU Package of Practices for Rice',
    citationUrl: 'https://angrau.ac.in',
    whyText: 'Enhances stem stiffness, reduces lodging, and improves grain filling and disease resistance.',
  },

  // --- Tomato PoP ---
  {
    id: 'pop-tomato-nitrogen',
    crop: 'Tomato',
    nutrientType: 'Nitrogen',
    nutrientConcern: 'Possible Nitrogen deficiency',
    allowedGrowthStages: ['Vegetative', 'Flowering', 'Fruiting'],
    fertilizerName: 'Calcium Ammonium Nitrate (CAN - 25% N) or Urea (46% N)',
    dosagePerAcreKg: 25,
    dosagePerAcreText: '25 kg/acre',
    applicationMethod: 'Side dress along the irrigation ridge at 10 cm from stem base, followed by light irrigation.',
    soilSafetyCondition: 'Soil must be moist. Never apply on dry root zone.',
    weatherSafetyCondition: 'Delay application if rain is imminent.',
    sourceAuthority: 'ICAR-Indian Institute of Horticultural Research (IIHR) PoP',
    citationUrl: 'https://iihr.res.in',
    whyText: 'Corrects lower foliage yellowing and supports vigorous branch canopy architecture.',
  },
  {
    id: 'pop-tomato-calcium',
    crop: 'Tomato',
    nutrientType: 'Calcium-Sulphur',
    nutrientConcern: 'Possible Calcium deficiency',
    allowedGrowthStages: ['Flowering', 'Fruit Development', 'Fruiting'],
    fertilizerName: 'Calcium Nitrate (15.5% N + 18.8% Ca)',
    dosagePerAcreKg: 5,
    dosagePerAcreText: '5 kg/acre (Foliar spray at 5g per litre water)',
    applicationMethod: 'Foliar spray directed towards developing flower clusters and young fruit trusses in early morning.',
    soilSafetyCondition: 'Maintain regular soil moisture to aid root calcium transpirational flow.',
    weatherSafetyCondition: 'Foliar application requires dry leaf surface for at least 3 hours.',
    sourceAuthority: 'ICAR-IIHR Bangalore Tomato Guidelines',
    citationUrl: 'https://iihr.res.in',
    whyText: 'Prevents blossom end rot (BER) and fruit cracking by strengthening fruit cell walls.',
  },

  // --- Maize PoP ---
  {
    id: 'pop-maize-nitrogen',
    crop: 'Maize',
    nutrientType: 'Nitrogen',
    nutrientConcern: 'Possible Nitrogen deficiency',
    allowedGrowthStages: ['Vegetative', 'Knee-high Stage', 'Tasseling'],
    fertilizerName: 'Neem Coated Urea (46% N)',
    dosagePerAcreKg: 40,
    dosagePerAcreText: '40 kg/acre',
    applicationMethod: 'Band placement 5–7 cm to the side and 5 cm deep from the crop row at knee-high stage.',
    soilSafetyCondition: 'Requires field capacity moisture; do not broadcast on dry soil surface.',
    weatherSafetyCondition: 'Do not apply if heavy downpour (>40% rain) is expected.',
    sourceAuthority: 'ICAR-Indian Institute of Maize Research (IIMR) PoP',
    citationUrl: 'https://iimr.icar.gov.in',
    whyText: 'Corrects V-shaped leaf chlorosis along midrib and powers rapid stem elongation at knee-high stage.',
  },
  {
    id: 'pop-maize-zinc',
    crop: 'Maize',
    nutrientType: 'Zinc',
    nutrientConcern: 'Possible Zinc deficiency',
    allowedGrowthStages: ['Vegetative', 'Knee-high Stage'],
    fertilizerName: 'Zinc Sulphate (21% Zn)',
    dosagePerAcreKg: 10,
    dosagePerAcreText: '10 kg/acre',
    applicationMethod: 'Soil application mixed with dry farmyard manure along planting ridges.',
    soilSafetyCondition: 'Moist topsoil required.',
    weatherSafetyCondition: 'Avoid immediate pre-rain broadcasting.',
    sourceAuthority: 'ICAR-IIMR Guidelines',
    citationUrl: 'https://iimr.icar.gov.in',
    whyText: 'Prevents "White bud" syndrome in maize, ensuring proper leaf unfurling and photosynthetic area.',
  },
];

/**
 * Checks whether the detected crop observation is strictly a pathological disease,
 * insect pest, or physical damage — in which case fertilizer MUST NOT be recommended.
 */
function isNonNutrientCondition(condition: string, symptoms: string[]): boolean {
  const c = condition.toLowerCase();
  const allText = `${c} ${symptoms.join(' ')}`.toLowerCase();

  // Fungal diseases
  const fungalKeywords = [
    'blast',
    'blight',
    'early blight',
    'late blight',
    'tikka',
    'leaf spot',
    'brown spot',
    'rust',
    'common rust',
    'leaf mold',
    'mildew',
    'downy mildew',
    'stem rot',
    'sheath blight',
    'target spot',
    'septoria',
  ];

  // Bacterial diseases
  const bacterialKeywords = [
    'bacterial spot',
    'bacterial leaf blight',
    'bacterial leaf streak',
    'panicle blight',
    'wilt',
    'canker',
  ];

  // Viral diseases
  const viralKeywords = [
    'mosaic virus',
    'yellow leaf curl',
    'tungro',
  ];

  // Insect pests
  const pestKeywords = [
    'hispa',
    'stem borer',
    'dead heart',
    'spider mites',
    'thrips',
    'aphid',
    'caterpillar',
    'bollworm',
    'pod borer',
    'whitefly',
  ];

  // Physical & environmental stress
  const physicalKeywords = [
    'sunburn',
    'heat scorch',
    'hail damage',
    'mechanical tear',
    'waterlogged',
  ];

  const hasPathogenOrPest =
    fungalKeywords.some((k) => allText.includes(k)) ||
    bacterialKeywords.some((k) => allText.includes(k)) ||
    viralKeywords.some((k) => allText.includes(k)) ||
    pestKeywords.some((k) => allText.includes(k)) ||
    physicalKeywords.some((k) => allText.includes(k));

  return hasPathogenOrPest;
}

/**
 * Normalizes crop names for database lookup.
 */
function normalizeCrop(crop: string): string {
  const norm = (crop || '').toLowerCase();
  if (norm.includes('groundnut') || norm.includes('peanut')) return 'Groundnut';
  if (norm.includes('rice') || norm.includes('paddy')) return 'Rice/Paddy';
  if (norm.includes('tomato')) return 'Tomato';
  if (norm.includes('maize') || norm.includes('corn')) return 'Maize';
  return crop;
}

export interface EvaluateFertilizerParams {
  cropName: string;
  stage: string;
  condition: string;
  symptoms: string[];
  farmAcreage: number;
  soilMoisture?: string;
  weather?: {
    isRaining?: boolean;
    tomorrowRainProb?: number;
    rainSumMm?: number;
  };
  language?: Language;
}

/**
 * Context-based fertilizer evaluation engine.
 * Implements strict gating:
 * - Rejects non-nutrient conditions (pests, fungal/bacterial diseases, physical damage).
 * - Matches verified ICAR/KVK PoP based on crop, stage, and nutrient evidence.
 * - Computes deterministic dosage (dosagePerAcre * acreage).
 * - Implements soil and weather safety gates (WAIT vs APPLY NOW).
 * - Returns localized, farmer-friendly suggestion and voice text.
 */
export function evaluateFertilizerSuggestion(
  params: EvaluateFertilizerParams
): FertilizerSuggestion {
  const {
    cropName,
    stage,
    condition,
    symptoms,
    farmAcreage = 1.0,
    soilMoisture = 'Adequate',
    weather = { isRaining: false, tomorrowRainProb: 15, rainSumMm: 0 },
    language = 'te',
  } = params;

  const normalizedCrop = normalizeCrop(cropName);
  const conditionLower = condition.toLowerCase();
  const symptomsJoined = symptoms.join(' ').toLowerCase();
  const fullText = `${conditionLower} ${symptomsJoined}`;

  // =========================================================================
  // GATE 1: NON-NUTRIENT PROBLEM CHECK
  // =========================================================================
  const isPathogenOrPest = isNonNutrientCondition(condition, symptoms);
  const explicitNutrientMention =
    fullText.includes('chlorosis') ||
    fullText.includes('nutrient') ||
    fullText.includes('nitrogen') ||
    fullText.includes('zinc') ||
    fullText.includes('potash') ||
    fullText.includes('gypsum') ||
    fullText.includes('calcium') ||
    fullText.includes('yellowing');

  // If detected problem is strictly disease/pest without nutrient symptom, reject!
  if (isPathogenOrPest && !explicitNutrientMention) {
    return {
      isRelevant: false,
      message: 'No verified fertilizer recommendation available from current evidence. The detected foliar issue is caused by a pathogen or pest; prioritize targeted plant protection over fertilizer application.',
      problem: condition,
      suggestedFertilizer: '',
      why: 'Fertilizers do not cure fungal, bacterial, or insect damage and may aggravate disease severity if misapplied.',
      dosagePerAcreKg: 0,
      farmAcreage,
      totalFarmAmountKg: 0,
      applicationStatus: 'WAIT',
      reason: 'Prioritize crop health protection and field sanitation over fertilizer.',
      sourceAuthority: 'ICAR / KVK Plant Protection Guidelines',
      voiceExplanation: language === 'te'
        ? 'ఈ సమస్య తెగులు లేదా పురుగుల వల్ల వచ్చింది. దీనికి ఎరువులు వేయకూడదు. సకాలంలో సరైన మందుల పిచికారీ మాత్రమే చేయాలి.'
        : language === 'hi'
        ? 'यह समस्या बीमारी या कीट के कारण है। इस समय खाद न डालें, पहले उचित कीट या रोग नियंत्रण करें।'
        : 'This issue is caused by a pest or pathogen. Fertilizer is not recommended at this time.',
      details: {
        method: 'None',
        stage,
        soilCondition: soilMoisture,
        weatherCondition: 'N/A',
      },
    };
  }

  // =========================================================================
  // GATE 2: NUTRIENT CONCERN & STAGE REQUIREMENT MATCHING
  // =========================================================================
  let matchedPoP: VerifiedFertilizerPoP | undefined;

  // 1. Check for specific nutrient symptom triggers (Specific element prioritized)
  if (fullText.includes('zinc') || fullText.includes('khaira') || fullText.includes('white bud')) {
    matchedPoP = VERIFIED_FERTILIZER_POP_DATABASE.find(
      (p) => p.crop === normalizedCrop && p.nutrientType === 'Zinc'
    );
  } else if (fullText.includes('calcium') || fullText.includes('blossom end') || fullText.includes('gypsum')) {
    matchedPoP = VERIFIED_FERTILIZER_POP_DATABASE.find(
      (p) => p.crop === normalizedCrop && p.nutrientType === 'Calcium-Sulphur'
    );
  } else if (fullText.includes('potassium') || fullText.includes('potash')) {
    matchedPoP = VERIFIED_FERTILIZER_POP_DATABASE.find(
      (p) => p.crop === normalizedCrop && p.nutrientType === 'Potassium'
    );
  } else if (fullText.includes('nitrogen') || fullText.includes('chlorosis') || fullText.includes('pale yellow')) {
    matchedPoP = VERIFIED_FERTILIZER_POP_DATABASE.find(
      (p) => p.crop === normalizedCrop && p.nutrientType === 'Nitrogen'
    );
  }

  // 2. Check for verified stage-based nutrient requirement if no visual deficiency trigger
  if (!matchedPoP) {
    if (normalizedCrop === 'Groundnut' && (stage.includes('Pod') || stage.includes('Pegging') || stage.includes('Flowering'))) {
      matchedPoP = VERIFIED_FERTILIZER_POP_DATABASE.find((p) => p.id === 'pop-gn-gypsum');
    } else if (normalizedCrop === 'Rice/Paddy' && (stage.includes('Tillering') || stage.includes('Active'))) {
      matchedPoP = VERIFIED_FERTILIZER_POP_DATABASE.find((p) => p.id === 'pop-rice-urea-tillering');
    } else if (normalizedCrop === 'Tomato' && (stage.includes('Fruit') || stage.includes('Flowering'))) {
      matchedPoP = VERIFIED_FERTILIZER_POP_DATABASE.find((p) => p.id === 'pop-tomato-calcium');
    } else if (normalizedCrop === 'Maize' && (stage.includes('Knee') || stage.includes('Vegetative'))) {
      matchedPoP = VERIFIED_FERTILIZER_POP_DATABASE.find((p) => p.id === 'pop-maize-nitrogen');
    }
  }

  // If still no verified PoP match, return insufficient evidence response
  if (!matchedPoP) {
    return {
      isRelevant: false,
      message: 'No verified fertilizer recommendation available from current evidence.',
      problem: condition || 'No nutrient concern identified',
      suggestedFertilizer: '',
      why: 'Visual observation and current growth stage do not present verified evidence of an urgent nutrient deficiency.',
      dosagePerAcreKg: 0,
      farmAcreage,
      totalFarmAmountKg: 0,
      applicationStatus: 'WAIT',
      reason: 'No immediate nutrient application required.',
      sourceAuthority: 'ICAR / KVK PoP Agronomy Guidelines',
      voiceExplanation: language === 'te'
        ? 'ప్రస్తుత పంట పరిశీలనలో ఎలాంటి పోషక లోపం కనిపించలేదు. అందువల్ల ఎరువులు వేయవలసిన అవసరం లేదు.'
        : language === 'hi'
        ? 'फसल में कोई पोषक तत्व की कमी नहीं पाई गई है। अभी कोई खाद डालने की जरूरत नहीं है।'
        : 'No verified nutrient deficiency or stage fertilizer requirement detected.',
      details: {
        method: 'None',
        stage,
        soilCondition: soilMoisture,
        weatherCondition: 'Normal',
      },
    };
  }

  // =========================================================================
  // GATE 3: DETERMINISTIC DOSAGE CALCULATION
  // =========================================================================
  // Strictly: verifiedDosagePerAcre * farmAcreage (Never let LLM calculate)
  const acreage = Math.max(0.1, Number(farmAcreage) || 1.0);
  const dosagePerAcreKg = matchedPoP.dosagePerAcreKg;
  const totalFarmAmountKg = Math.round(dosagePerAcreKg * acreage * 10) / 10;

  // =========================================================================
  // GATE 4: SOIL & WEATHER SAFETY GATES
  // =========================================================================
  let applicationStatus: 'APPLY NOW' | 'WAIT' = 'APPLY NOW';
  let safetyReason = 'Soil moisture is adequate and weather is favorable for root uptake.';
  const soilLower = soilMoisture.toLowerCase();

  // Safety Gate A: Dry soil
  const isSoilDry = soilLower.includes('critically dry') || soilLower.includes('dry') || soilLower.includes('dryland');
  // Safety Gate B: Significant rain expected
  const isRainImminent =
    Boolean(weather.isRaining) ||
    (weather.tomorrowRainProb ?? 0) >= 40 ||
    (weather.rainSumMm ?? 0) >= 4;

  if (isSoilDry) {
    applicationStatus = 'WAIT';
    safetyReason = language === 'te'
      ? 'నేల చాలా పొడిగా ఉంది. ఎండిన నేలపై ఎరువులు వేస్తే వేర్లు కాలే ప్రమాదం ఉంది. ముందుగా తేలికపాటి తడి ఇచ్చి, ఆపై ఎరువు వేయండి.'
      : language === 'hi'
      ? 'मिट्टी बहुत सूखी है। सूखी जमीन पर खाद डालने से जड़ों को नुकसान हो सकता है। पहले हल्की सिंचाई करें, फिर खाद डालें।'
      : 'Soil is dry. Applying dry fertilizer directly to dry topsoil risks root burn. Apply light irrigation first, then fertilize once soil is moist.';
  } else if (isRainImminent) {
    applicationStatus = 'WAIT';
    safetyReason = language === 'te'
      ? `రేపు వర్షం పడే అవకాశం (${weather.tomorrowRainProb || 40}%) ఉంది. వర్షానికి ఎరువు కొట్టుకుపోకుండా ఉండటానికి ప్రస్తుతానికి వేయడం ఆపండి.`
      : language === 'hi'
      ? `कल बारिश की संभावना (${weather.tomorrowRainProb || 40}%) है। खाद बहने से बचाने के लिए अभी छिड़काव रोकें।`
      : `Significant rain is forecast (${weather.tomorrowRainProb || 40}% chance). Delay broadcasting to prevent nutrient leaching and surface runoff loss.`;
  } else {
    applicationStatus = 'APPLY NOW';
    safetyReason = language === 'te'
      ? 'నేలలో తగినంత తేమ ఉంది మరియు అనుకూల వాతావరణం ఉంది. ఎరువు వేసుకోవచ్చు.'
      : language === 'hi'
      ? 'खेत में पर्याप्त नमी है और मौसम अनुकूल है। खाद डाल सकते हैं।'
      : 'Soil moisture is adequate and dry/mild weather is forecast. Favorable conditions for nutrient uptake.';
  }

  // =========================================================================
  // GATE 5: LOCALIZED VOICE EXPLANATION (EXPLAINS ONLY THIS SUGGESTION)
  // =========================================================================
  let voiceExplanation = '';
  if (language === 'te') {
    voiceExplanation = `మీ పంటలో పోషక లోపం ఉండే అవకాశం కనిపించింది. అందుకే ఈ పంట దశకు సరిపడే నమోదైన ఎరువు సూచిస్తున్నాం. మీ భూమి విస్తీర్ణం ఆధారంగా మొత్తం పరిమాణం లెక్కించాం. కానీ వర్షం లేదా నేల పరిస్థితి అనుకూలంగా లేకపోతే ఇప్పుడే వేయకుండా ఆగాలి.`;
  } else if (language === 'hi') {
    voiceExplanation = `आपकी फसल में पोषक तत्व की कमी के संकेत मिले हैं। इस अवस्था के लिए प्रमाणित खाद की सिफारिश की गई है। आपके खेत के क्षेत्रफल के अनुसार मात्रा तय की गई है। लेकिन बारिश या सूखी मिट्टी की स्थिति में अभी छिड़काव रोकें।`;
  } else {
    voiceExplanation = `A potential nutrient concern was detected in your crop. We recommend a verified fertilizer suited for this growth stage. Total quantity is calculated based on your farm acreage. If rain or dry soil conditions are unfavorable, hold off before applying.`;
  }

  return {
    isRelevant: true,
    problem: matchedPoP.nutrientConcern,
    suggestedFertilizer: matchedPoP.fertilizerName,
    why: matchedPoP.whyText,
    dosagePerAcreKg,
    farmAcreage: acreage,
    totalFarmAmountKg,
    applicationStatus,
    reason: safetyReason,
    sourceAuthority: matchedPoP.sourceAuthority,
    citationUrl: matchedPoP.citationUrl,
    voiceExplanation,
    details: {
      method: matchedPoP.applicationMethod,
      stage,
      soilCondition: matchedPoP.soilSafetyCondition,
      weatherCondition: matchedPoP.weatherSafetyCondition,
    },
  };
}
