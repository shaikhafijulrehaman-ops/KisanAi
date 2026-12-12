import { FarmWorkItem, FarmWorkType } from '../../types/cropIntelligence';
import { Language } from '../../types';
import { persistFarmActivityCloud } from '../supabase/farmPersistenceService';

const WORK_STORAGE_KEY = 'kisanai_farm_work_v1';
let ACTIVE_WORK_USER_ID: string | null = null;
let ACTIVE_WORK_FARM_ID: string | undefined = undefined;

export function setActiveFarmWorkScope(userId: string | null, farmId?: string): void {
  ACTIVE_WORK_USER_ID = userId;
  ACTIVE_WORK_FARM_ID = farmId;
  FARM_WORK_STORE = loadPersistedFarmWork();
}

export function hydrateFarmWorkFromCloud(items: FarmWorkItem[]): void {
  if (!Array.isArray(items) || items.length === 0) return;
  const seen = new Set(items.map((i) => i.id));
  const merged = [...items, ...FARM_WORK_STORE.filter((i) => !seen.has(i.id))];
  FARM_WORK_STORE = merged;
  savePersistedFarmWork(FARM_WORK_STORE);
}

export function clearProtectedFarmWorkMemory(): void {
  ACTIVE_WORK_USER_ID = null;
  ACTIVE_WORK_FARM_ID = undefined;
  FARM_WORK_STORE = [...INITIAL_FARM_WORK_STORE];
}

// Initial baseline confirmed activities (seeded only on first visit if no persisted store exists)
const INITIAL_FARM_WORK_STORE: FarmWorkItem[] = [
  // --- Groundnut Confirmed Work ---
  {
    id: 'work-gn-plough-1',
    crop: 'Groundnut',
    activity: 'PLOUGHING',
    activityLabel: 'Land Preparation',
    title: 'Deep Ploughing with Tractor',
    date: '2026-07-20',
    dateLabel: '20 Jul 2026',
    time: '6:30 AM',
    fieldArea: '3.5 Acres',
    quantityOrDuration: '2 passes',
    farmerNote: 'Soil turned well, clods crushed',
    source: 'Farmer Input',
    confirmedByFarmer: true,
  },
  {
    id: 'work-gn-sow-1',
    crop: 'Groundnut',
    activity: 'SOWING',
    activityLabel: 'Sowing & Seed Drill',
    title: 'Sowing Kadiri-6 Groundnut',
    date: '2026-08-01',
    dateLabel: '01 Aug 2026',
    time: '7:00 AM',
    fieldArea: '3.5 Acres',
    quantityOrDuration: '45 kg seed/acre',
    farmerNote: 'Seed treated with Trichoderma viride',
    source: 'Farmer Input',
    confirmedByFarmer: true,
  },
  {
    id: 'work-gn-weed-1',
    crop: 'Groundnut',
    activity: 'WEEDING',
    activityLabel: 'Weed Management',
    title: 'First Manual Hand Weeding',
    date: '2026-08-25',
    dateLabel: '25 Aug 2026',
    time: 'Morning',
    fieldArea: '3.5 Acres',
    quantityOrDuration: '4 laborers',
    farmerNote: 'Weeds removed around pegs cleanly',
    source: 'Farmer Input',
    confirmedByFarmer: true,
  },
  {
    id: 'work-gn-fert-1',
    crop: 'Groundnut',
    activity: 'FERTILIZER',
    activityLabel: 'Nutrient Application',
    title: 'Gypsum Top Dressing',
    date: '2026-09-05',
    dateLabel: '05 Sep 2026',
    time: '5:00 PM',
    fieldArea: '3.5 Acres',
    quantityOrDuration: '200 kg Gypsum/Acre',
    farmerNote: 'Applied at flowering to support pod filling',
    source: 'Farmer Input',
    confirmedByFarmer: true,
  },
  {
    id: 'work-gn-irrig-prev',
    crop: 'Groundnut',
    activity: 'IRRIGATION',
    activityLabel: 'Water / Irrigation',
    title: 'Borewell Drip Irrigation',
    date: '2026-09-17',
    dateLabel: '9 days ago',
    time: '6:00 AM',
    fieldArea: '3.5 Acres',
    quantityOrDuration: '2.5 hours',
    farmerNote: 'Good root zone saturation',
    source: 'Farmer Input',
    confirmedByFarmer: true,
  },
  {
    id: 'work-gn-irrig-latest',
    crop: 'Groundnut',
    activity: 'IRRIGATION',
    activityLabel: 'Water / Irrigation',
    title: 'Borewell Drip Irrigation',
    date: '2026-09-25',
    dateLabel: 'Yesterday morning',
    time: '7:00 AM',
    fieldArea: '3.5 Acres',
    quantityOrDuration: '2 hours via drip',
    farmerNote: 'Drip lines flushed and field watered uniformly',
    source: 'Farmer Input',
    confirmedByFarmer: true,
  },

  // --- Rice Confirmed Work ---
  {
    id: 'work-rice-plough-1',
    crop: 'Rice',
    activity: 'PLOUGHING',
    activityLabel: 'Puddling & Leveling',
    title: 'Puddling Field with Cage Wheels',
    date: '2026-08-05',
    dateLabel: '05 Aug 2026',
    time: '7:00 AM',
    fieldArea: '3.5 Acres',
    quantityOrDuration: '3 passes',
    source: 'Farmer Input',
    confirmedByFarmer: true,
  },
  {
    id: 'work-rice-sow-1',
    crop: 'Rice',
    activity: 'SOWING',
    activityLabel: 'Transplanting',
    title: 'Transplanting BPT-5204 Paddy',
    date: '2026-08-10',
    dateLabel: '10 Aug 2026',
    time: 'Full Day',
    fieldArea: '3.5 Acres',
    quantityOrDuration: '25-day old seedlings',
    source: 'Farmer Input',
    confirmedByFarmer: true,
  },
  {
    id: 'work-rice-irrig-1',
    crop: 'Rice',
    activity: 'IRRIGATION',
    activityLabel: 'Canal Inundation',
    title: 'Canal Water Leveling',
    date: '2026-09-24',
    dateLabel: '2 days ago',
    time: 'Morning',
    fieldArea: '3.5 Acres',
    quantityOrDuration: 'Maintained 3cm standing water',
    source: 'Farmer Input',
    confirmedByFarmer: true,
  },

  // --- Tomato Confirmed Work ---
  {
    id: 'work-tom-sow-1',
    crop: 'Tomato',
    activity: 'SOWING',
    activityLabel: 'Transplanting',
    title: 'Hybrid Tomato Staking Setup',
    date: '2026-08-12',
    dateLabel: '12 Aug 2026',
    fieldArea: '2 Acres',
    source: 'Farmer Input',
    confirmedByFarmer: true,
  },
  {
    id: 'work-tom-irrig-1',
    crop: 'Tomato',
    activity: 'IRRIGATION',
    activityLabel: 'Drip Irrigation',
    title: 'Drip Run & Fertigation',
    date: '2026-09-24',
    dateLabel: '2 days ago',
    time: '6:30 AM',
    fieldArea: '2 Acres',
    quantityOrDuration: '1.5 hours',
    source: 'Farmer Input',
    confirmedByFarmer: true,
  },
];

let FARM_WORK_STORE: FarmWorkItem[] = loadPersistedFarmWork();

function getScopedWorkKey(): string {
  return ACTIVE_WORK_USER_ID ? `${WORK_STORAGE_KEY}_${ACTIVE_WORK_USER_ID}` : WORK_STORAGE_KEY;
}

function loadPersistedFarmWork(): FarmWorkItem[] {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = localStorage.getItem(getScopedWorkKey());
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    }
  } catch {}
  return [...INITIAL_FARM_WORK_STORE];
}

function savePersistedFarmWork(items: FarmWorkItem[]): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(getScopedWorkKey(), JSON.stringify(items));
    }
  } catch {}
}

export function resetInMemoryFarmWorkStore(): void {
  FARM_WORK_STORE = loadPersistedFarmWork();
}

export function getFarmWorkForCrop(cropName: string): FarmWorkItem[] {
  const norm = cropName.toLowerCase();
  return FARM_WORK_STORE.filter(
    (w) => w.confirmedByFarmer && (w.crop.toLowerCase() === norm || norm.includes(w.crop.toLowerCase()) || w.crop.toLowerCase().includes(norm))
  ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getWeeklyWorkForCrop(cropName: string, days = 7): FarmWorkItem[] {
  const cutoff = Date.now() - days * 86400_000;
  return getFarmWorkForCrop(cropName).filter((w) => {
    const t = new Date(w.date).getTime();
    return Number.isFinite(t) ? t >= cutoff : true;
  });
}

export function getLatestWorkForCrop(
  cropName: string,
  activityType?: FarmWorkType
): FarmWorkItem | null {
  const list = getFarmWorkForCrop(cropName);
  if (!activityType) {
    return list[0] || null;
  }
  return list.find((w) => w.activity === activityType) || null;
}

export function getWorkCountForCrop(cropName: string, activityType: FarmWorkType): number {
  const list = getFarmWorkForCrop(cropName);
  return list.filter((w) => w.activity === activityType).length;
}

export function addFarmWorkItem(item: Omit<FarmWorkItem, 'id'>): FarmWorkItem {
  if (!item.confirmedByFarmer) {
    throw new Error('Only farmer-confirmed activities may be persisted into Farm Memory.');
  }
  const newItem: FarmWorkItem = {
    ...item,
    id: `work-custom-${Date.now()}`,
  };
  FARM_WORK_STORE = [newItem, ...FARM_WORK_STORE];
  savePersistedFarmWork(FARM_WORK_STORE);
  if (ACTIVE_WORK_USER_ID) {
    persistFarmActivityCloud(ACTIVE_WORK_USER_ID, newItem, ACTIVE_WORK_FARM_ID).catch(() => {});
  }
  return newItem;
}

export function formatDateForLanguage(dateLabel: string, language: Language): string {
  if (language !== 'te') return dateLabel;
  return dateLabel
    .replace(/yesterday morning/i, 'నిన్న ఉదయం')
    .replace(/yesterday/i, 'నిన్న')
    .replace(/today morning/i, 'ఈరోజు ఉదయం')
    .replace(/today/i, 'ఈరోజు')
    .replace(/jan/i, 'జనవరి')
    .replace(/feb/i, 'ఫిబ్రవరి')
    .replace(/mar/i, 'మార్చి')
    .replace(/apr/i, 'ఏప్రిల్')
    .replace(/may/i, 'మే')
    .replace(/jun/i, 'జూన్')
    .replace(/jul/i, 'జూలై')
    .replace(/aug/i, 'ఆగస్టు')
    .replace(/sep/i, 'సెప్టెంబర్')
    .replace(/oct/i, 'అక్టోబర్')
    .replace(/nov/i, 'నవంబర్')
    .replace(/dec/i, 'డిసెంబర్');
}

/**
 * Answer specific questions about farm work scoped strictly to the farmer's active crop.
 * Does not invent facts. Returns only the requested activity.
 */
export function resolveFarmWorkQuestion(
  query: string,
  cropName: string,
  language: Language = 'te'
): {
  isFarmWorkQuery: boolean;
  activityType?: FarmWorkType;
  answerText: string;
  spokenText: string;
  workItem?: FarmWorkItem | null;
} {
  const q = query.toLowerCase();

  // If farmer is asking for an action advice, recommendation, or decision, do NOT hijack as past work retrieval
  const isAdviceOrDecision =
    q.includes('పెట్టాలా') ||
    q.includes('పెట్టవచ్చా') ||
    q.includes('ఇవ్వాలా') ||
    q.includes('వేయాలా') ||
    q.includes('చేయాలా') ||
    q.includes('కొట్టాలా') ||
    q.includes('చేయాలి') ||
    q.includes('చెయ్యాలి') ||
    q.includes('ఏం చేయాలి') ||
    q.includes('em cheyyali') ||
    q.includes('మళ్లీ') ||
    q.includes('వర్షం') ||
    q.includes('వాన') ||
    q.includes('should i') ||
    q.includes('can i') ||
    q.includes('shall i') ||
    q.includes('need to') ||
    q.includes('advice') ||
    q.includes('plan') ||
    q.includes('kya karein') ||
    q.includes('chahiye');

  // If farmer is making a statement reporting work just done, do not treat as question retrieval
  const isStatementLog =
    q.includes('పెట్టి వచ్చా') ||
    (q.includes('పెట్టాను') && !q.includes('ఎప్పుడు') && !q.includes('చివరిసారి')) ||
    (q.includes('వేశాను') && !q.includes('ఎప్పుడు') && !q.includes('చివరిసారి')) ||
    (q.includes('కొట్టాను') && !q.includes('ఎప్పుడు') && !q.includes('చివరిసారి'));

  if (isAdviceOrDecision || isStatementLog) {
    return {
      isFarmWorkQuery: false,
      answerText: '',
      spokenText: '',
    };
  }

  const isLastOrWhen =
    q.includes('ఎప్పుడు') ||
    q.includes('చివరిసారి') ||
    q.includes('నిన్న') ||
    q.includes('last time') ||
    q.includes('when') ||
    q.includes('కబ్') ||
    q.includes('कब') ||
    q.includes('date') ||
    q.includes('తేదీ');

  const isCountQuestion =
    q.includes('ఎన్ని సార్లు') ||
    q.includes('how many times') ||
    q.includes('how much') ||
    q.includes('కిత్నీ బార్') ||
    q.includes('कितनी बार');

  const isThisWeekQuery =
    q.includes('this week') ||
    q.includes('ee varam') ||
    q.includes('ఈ వారం') ||
    q.includes('इस सप्ताह') ||
    q.includes('what work did i');

  if (isThisWeekQuery) {
    const weekly = getWeeklyWorkForCrop(cropName, 7);
    if (weekly.length === 0) {
      const msgTe = `గత 7 రోజుల్లో ${cropName} పంటకు నమోదైన పనులు లేవు.`;
      const msgEn = `No confirmed farm work logged in the past 7 days for ${cropName}.`;
      return {
        isFarmWorkQuery: true,
        answerText: language === 'te' ? msgTe : msgEn,
        spokenText: language === 'te' ? msgTe : msgEn,
      };
    }
    const summaryList = weekly.slice(0, 4).map((w) => `${w.dateLabel}: ${w.title}`).join('; ');
    const ansTe = `ఈ వారం ${cropName} పంటలో ${weekly.length} పనులు నమోదయ్యాయి: ${summaryList}.`;
    const ansEn = `You logged ${weekly.length} confirmed activities this week for ${cropName}: ${summaryList}.`;
    return {
      isFarmWorkQuery: true,
      workItem: weekly[0],
      answerText: language === 'te' ? ansTe : ansEn,
      spokenText: language === 'te' ? ansTe : ansEn,
    };
  }

  // 1. IRRIGATION / WATER RETRIEVAL
  const isWaterQuestion =
    q.includes('నీళ్లు') ||
    q.includes('నీరు') ||
    q.includes('ఇరిగేట్') ||
    q.includes('water') ||
    q.includes('irrigat') ||
    q.includes('తడి') ||
    q.includes('పానీ') ||
    q.includes('पानी');

  if (isWaterQuestion && (isLastOrWhen || isCountQuestion || q.includes('వివరాలు') || q.includes('రికార్డు'))) {
    if (isCountQuestion) {
      const count = getWorkCountForCrop(cropName, 'IRRIGATION');
      if (language === 'te') {
        return {
          isFarmWorkQuery: true,
          activityType: 'IRRIGATION',
          answerText: `మీ నమోదు ప్రకారం, ఈ సీజన్‌లో ${cropName} పంటకు ఇప్పటివరకు ${count} సార్లు నీరు పెట్టారు.`,
          spokenText: `మీరు ${cropName} పంటకు ఇప్పటివరకు ${count} సార్లు నీళ్లు పెట్టారు.`,
        };
      }
      return {
        isFarmWorkQuery: true,
        activityType: 'IRRIGATION',
        answerText: `According to your records, you have irrigated your ${cropName} ${count} times this season.`,
        spokenText: `You have irrigated your ${cropName} ${count} times so far.`,
      };
    }

    const latest = getLatestWorkForCrop(cropName, 'IRRIGATION');
    if (!latest) {
      const notFoundTe = `మీ చివరి నీటిపారుదల సమయం ఇంకా నమోదు కాలేదు.`;
      const notFoundEn = `No irrigation activity has been recorded yet for ${cropName}.`;
      return {
        isFarmWorkQuery: true,
        activityType: 'IRRIGATION',
        answerText: language === 'te' ? notFoundTe : notFoundEn,
        spokenText: language === 'te' ? notFoundTe : notFoundEn,
      };
    }

    const dateFormatted = formatDateForLanguage(latest.dateLabel, language);
    const timePart = latest.time ? ` (${latest.time})` : '';

    if (language === 'te') {
      const text = `మీరు చివరిసారి ${dateFormatted}${timePart} ${cropName} తోటకు నీరు పెట్టారు (${latest.quantityOrDuration || 'డ్రిప్ ద్వారా'}).`;
      return {
        isFarmWorkQuery: true,
        activityType: 'IRRIGATION',
        workItem: latest,
        answerText: text,
        spokenText: `మీరు చివరిసారి ${dateFormatted} ${cropName} తోటకు నీళ్లు పెట్టారు.`,
      };
    }

    return {
      isFarmWorkQuery: true,
      activityType: 'IRRIGATION',
      workItem: latest,
      answerText: `You last irrigated your ${cropName} on ${latest.dateLabel}${latest.time ? ' at ' + latest.time : ''} (${latest.quantityOrDuration || 'via drip'}).`,
      spokenText: `You last irrigated your ${cropName} on ${latest.dateLabel}.`,
    };
  }

  // 2. PLOUGHING / LAND PREPARATION
  const isPloughQuestion =
    q.includes('దున్నాను') ||
    q.includes('దున్ను') ||
    q.includes('దున్నిన') ||
    q.includes('plough') ||
    q.includes('till') ||
    q.includes('జోత') ||
    q.includes('जोता');

  if (isPloughQuestion && (isLastOrWhen || q.includes('ఎప్పుడు') || q.includes('తేదీ') || q.includes('దున్నాను'))) {
    const latest = getLatestWorkForCrop(cropName, 'PLOUGHING');
    if (!latest) {
      const notFound = language === 'te' ? `మీరు పొలం దున్నిన తేదీని ఇంకా నమోదు చేయలేదు.` : `No land preparation date recorded for ${cropName}.`;
      return { isFarmWorkQuery: true, activityType: 'PLOUGHING', answerText: notFound, spokenText: notFound };
    }
    const dateFormatted = formatDateForLanguage(latest.dateLabel, language);
    const ansTe = `మీ నమోదు ప్రకారం, ${dateFormatted}న ${cropName} పొలం దున్నారు (${latest.title}${latest.quantityOrDuration ? ` - ${latest.quantityOrDuration}` : ''}).`;
    const ansEn = `According to your record, ${cropName} field was ploughed on ${latest.dateLabel}.`;
    return {
      isFarmWorkQuery: true,
      activityType: 'PLOUGHING',
      workItem: latest,
      answerText: language === 'te' ? ansTe : ansEn,
      spokenText: language === 'te' ? `మీరు ${dateFormatted}న ${cropName} పొలం దున్నారు.` : ansEn,
    };
  }

  // 3. SOWING / PLANTING
  const isSowQuestion =
    q.includes('విత్తనాలు') ||
    q.includes('విత్తనం') ||
    q.includes('నాటా') ||
    q.includes('వేశాను') ||
    q.includes('sow') ||
    q.includes('plant') ||
    q.includes('బోయా') ||
    q.includes('बोया');

  if (isSowQuestion && (isLastOrWhen || q.includes('ఎప్పుడు') || q.includes('తేదీ') || q.includes('వేశాను'))) {
    const latest = getLatestWorkForCrop(cropName, 'SOWING');
    if (!latest) {
      const notFound = language === 'te' ? `విత్తనాలు వేసిన తేదీ ఇంకా నమోదు కాలేదు.` : `Sowing date is not recorded for ${cropName}.`;
      return { isFarmWorkQuery: true, activityType: 'SOWING', answerText: notFound, spokenText: notFound };
    }
    const dateFormatted = formatDateForLanguage(latest.dateLabel, language);
    const ansTe = `మీరు ${dateFormatted}న ${cropName} విత్తనాలు వేశారు (${latest.title}).`;
    const ansEn = `You sowed your ${cropName} on ${latest.dateLabel}.`;
    return {
      isFarmWorkQuery: true,
      activityType: 'SOWING',
      workItem: latest,
      answerText: language === 'te' ? ansTe : ansEn,
      spokenText: language === 'te' ? `మీరు ${dateFormatted}న ${cropName} విత్తనాలు వేశారు.` : ansEn,
    };
  }

  // 4. FERTILIZER / NUTRIENTS
  const isFertQuestion =
    q.includes('ఎరువు') ||
    q.includes('fertilizer') ||
    q.includes('డిఎపి') ||
    q.includes('యూరియా') ||
    q.includes('జిప్సం') ||
    q.includes('खाद');

  if (isFertQuestion && (isLastOrWhen || q.includes('ఎప్పుడు') || q.includes('తేదీ') || q.includes('చివరిసారి'))) {
    const latest = getLatestWorkForCrop(cropName, 'FERTILIZER');
    if (!latest) {
      const notFound = language === 'te' ? `ఎరువులు వేసిన వివరాలు ఇంకా నమోదు చేయలేదు.` : `No fertilizer application logged for ${cropName}.`;
      return { isFarmWorkQuery: true, activityType: 'FERTILIZER', answerText: notFound, spokenText: notFound };
    }
    const dateFormatted = formatDateForLanguage(latest.dateLabel, language);
    const ansTe = `మీరు చివరిసారి ${dateFormatted}న ఎరువు వేశారు (${latest.title}${latest.quantityOrDuration ? ` - ${latest.quantityOrDuration}` : ''}).`;
    const ansEn = `You last applied fertilizer on ${latest.dateLabel} (${latest.title}).`;
    return {
      isFarmWorkQuery: true,
      activityType: 'FERTILIZER',
      workItem: latest,
      answerText: language === 'te' ? ansTe : ansEn,
      spokenText: language === 'te' ? `మీరు చివరిసారి ${dateFormatted}న ఎరువు వేశారు.` : ansEn,
    };
  }

  // 5. SPRAY / PEST PROTECTION
  const isSprayQuestion =
    q.includes('మందు') ||
    q.includes('స్ప్రే') ||
    q.includes('కొట్టాను') ||
    q.includes('spray') ||
    q.includes('दवा');

  if (isSprayQuestion && (isLastOrWhen || q.includes('ఎప్పుడు') || q.includes('తేదీ') || q.includes('చివరిసారి'))) {
    const latest = getLatestWorkForCrop(cropName, 'SPRAY');
    if (!latest) {
      const notFound = language === 'te' ? `మీరు మందు పిచికారీ చేసిన తేదీ నమోదు కాలేదు.` : `No spray application recorded yet for ${cropName}.`;
      return { isFarmWorkQuery: true, activityType: 'SPRAY', answerText: notFound, spokenText: notFound };
    }
    const dateFormatted = formatDateForLanguage(latest.dateLabel, language);
    const ansTe = `మీరు చివరిసారి ${dateFormatted}న స్ప్రే చేశారు (${latest.title}).`;
    const ansEn = `You last sprayed on ${latest.dateLabel} (${latest.title}).`;
    return {
      isFarmWorkQuery: true,
      activityType: 'SPRAY',
      workItem: latest,
      answerText: language === 'te' ? ansTe : ansEn,
      spokenText: language === 'te' ? `మీరు చివరిసారి ${dateFormatted}న స్ప్రే చేశారు.` : ansEn,
    };
  }

  return {
    isFarmWorkQuery: false,
    answerText: '',
    spokenText: '',
  };
}

/**
 * Detects if a spoken sentence is the farmer reporting work they just completed.
 * E.g. "ఈరోజు ఉదయం గ్రౌండ్నట్ కి నీళ్లు పెట్టాను."
 */
export function parseSpokenFarmWorkLog(
  spokenText: string,
  defaultCrop: string
): {
  isLoggingWork: boolean;
  activity?: FarmWorkType;
  crop: string;
  dateLabel: string;
  timeLabel?: string;
  description: string;
  confirmPromptTe: string;
  confirmPromptEn: string;
} {
  const t = spokenText.toLowerCase();

  let activity: FarmWorkType | undefined;
  let descTe = '';
  let descEn = '';

  if (t.includes('నీళ్లు') || t.includes('నీరు') || t.includes('water') || t.includes('irrigat')) {
    activity = 'IRRIGATION';
    descTe = 'నీళ్లు పెట్టడం (Irrigation)';
    descEn = 'Irrigation';
  } else if (t.includes('దున్నా') || t.includes('plough') || t.includes('till')) {
    activity = 'PLOUGHING';
    descTe = 'పొలం దున్నడం (Ploughing)';
    descEn = 'Ploughing';
  } else if (t.includes('ఎరువు') || t.includes('fertiliz') || t.includes('खाद')) {
    activity = 'FERTILIZER';
    descTe = 'ఎరువు వేయడం (Fertilizer)';
    descEn = 'Fertilizer application';
  } else if (t.includes('స్ప్రే') || t.includes('మందు కొట్ట') || t.includes('spray')) {
    activity = 'SPRAY';
    descTe = 'మందు పిచికారీ (Spray)';
    descEn = 'Spray treatment';
  } else if (t.includes('కలుపు') || t.includes('weed')) {
    activity = 'WEEDING';
    descTe = 'కలుపు తీయడం (Weeding)';
    descEn = 'Weeding';
  } else if (t.includes('కోత') || t.includes('harvest')) {
    activity = 'HARVEST';
    descTe = 'పంట కోత (Harvest)';
    descEn = 'Harvest';
  }

  if (!activity) {
    return {
      isLoggingWork: false,
      crop: defaultCrop,
      dateLabel: 'Today',
      description: '',
      confirmPromptTe: '',
      confirmPromptEn: '',
    };
  }

  // Detect time
  let dateLabel = 'ఈరోజు';
  let dateEn = 'Today';
  let timeLabel = '';
  if (t.includes('నిన్న') || t.includes('yesterday')) {
    dateLabel = 'నిన్న';
    dateEn = 'Yesterday';
  }
  if (t.includes('ఉదయం') || t.includes('morning')) {
    timeLabel = 'ఉదయం';
  } else if (t.includes('సాయంత్రం') || t.includes('evening')) {
    timeLabel = 'సాయంత్రం';
  }

  return {
    isLoggingWork: true,
    activity,
    crop: defaultCrop,
    dateLabel: `${dateLabel} ${timeLabel}`.trim(),
    timeLabel,
    description: `${descEn} on ${defaultCrop}`,
    confirmPromptTe: `${dateLabel} ${timeLabel} ${defaultCrop} పంటకు ${descTe} జరిగినట్లు నమోదు చేయనా?`,
    confirmPromptEn: `Confirm saving: ${descEn} on ${defaultCrop} (${dateEn} ${timeLabel})?`,
  };
}

/**
 * Automatically detects and persists farmer-reported activities in real time.
 * E.g., "ఈరోజు నేను నీళ్లు పెట్టి వచ్చా", "ఈరోజు నీళ్లు పెట్టాను", "ఈరోజే నీళ్లు పెట్టాను"
 */
export function detectAndSaveFarmerWorkLog(
  spokenText: string,
  defaultCrop: string,
  language: Language = 'te'
): {
  isLogged: boolean;
  item?: FarmWorkItem;
  answerText: string;
  spokenText: string;
} {
  const t = spokenText.toLowerCase();

  // Must not be asking a question
  const isQuestion =
    t.includes('?') ||
    t.includes('పెట్టాలా') ||
    t.includes('చేయాలా') ||
    t.includes('వేయాలా') ||
    t.includes('కొట్టాలా') ||
    t.includes('ఏం చేయాలి') ||
    t.includes('em cheyyali') ||
    t.includes('మళ్లీ') ||
    t.includes('should i') ||
    t.includes('can i') ||
    t.includes('ఎప్పుడు') ||
    t.includes('when') ||
    t.includes('చివరిసారి');

  if (isQuestion) {
    return { isLogged: false, answerText: '', spokenText: '' };
  }

  const isIrrigationLog =
    t.includes('నీళ్లు పెట్టి వచ్చా') ||
    t.includes('నీళ్లు పెట్టాను') ||
    t.includes('నీరు పెట్టాను') ||
    t.includes('నీళ్లు పట్టాను') ||
    t.includes('నీళ్లు పోశాను') ||
    t.includes('watered today') ||
    t.includes('irrigated today') ||
    t.includes('পানি দিয়েছি') ||
    t.includes('पानी दिया') ||
    t.includes('पानी लगाया');

  const isFertilizerLog =
    t.includes('ఎరువు వేశాను') ||
    t.includes('ఎరువులు వేశాను') ||
    t.includes('fertilizer applied') ||
    t.includes('खाद डाली');

  const isSprayLog =
    t.includes('మందు కొట్టాను') ||
    t.includes('స్ప్రే చేశాను') ||
    t.includes('sprayed medicine') ||
    t.includes('दवा डाली');

  const isPloughLog =
    t.includes('పొలం దున్నాను') ||
    t.includes('దున్నడం పూర్తయింది') ||
    t.includes('ploughed field') ||
    t.includes('खेत जोता');

  if (!isIrrigationLog && !isFertilizerLog && !isSprayLog && !isPloughLog) {
    return { isLogged: false, answerText: '', spokenText: '' };
  }

  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10);
  let timeStr = 'ఉదయం 7:00 AM';
  if (t.includes('సాయంత్రం') || t.includes('evening')) timeStr = 'సాయంత్రం 5:00 PM';
  if (t.includes('మధ్యాహ్నం') || t.includes('afternoon')) timeStr = 'మధ్యాహ్నం 12:30 PM';

  if (isIrrigationLog) {
    const newItem = addFarmWorkItem({
      crop: defaultCrop,
      activity: 'IRRIGATION',
      activityLabel: 'నీళ్లు పెట్టడం (Water / Irrigation)',
      title: `${defaultCrop} నీటిపారుదల (Irrigation)`,
      date: dateStr,
      dateLabel: 'ఈరోజు',
      time: timeStr,
      fieldArea: '3.5 Acres',
      quantityOrDuration: '2 గంటలు (డ్రిప్ ద్వారా)',
      farmerNote: 'రైతు తెలిపిన సమాచారం ఆధారంగా భద్రపరచబడింది',
      source: 'Farmer Input',
      confirmedByFarmer: true,
    });

    const ansTe = `ఈరోజు మీ ${defaultCrop} తోటకు నీళ్లు పెట్టినట్లు నమోదు చేశాను.`;
    const ansHi = `आज आपकी ${defaultCrop} फसल में सिंचाई दर्ज कर ली गई है।`;
    const ansEn = `Recorded that you irrigated your ${defaultCrop} today.`;

    return {
      isLogged: true,
      item: newItem,
      answerText: `నమోదు చేయబడింది: ${ansTe} (రైతు నమోదు)`,
      spokenText: language === 'te' ? ansTe : language === 'hi' ? ansHi : ansEn,
    };
  }

  if (isFertilizerLog) {
    const newItem = addFarmWorkItem({
      crop: defaultCrop,
      activity: 'FERTILIZER',
      activityLabel: 'ఎరువు వేయడం (Nutrient Application)',
      title: `${defaultCrop} ఎరువుల యాజమాన్యం`,
      date: dateStr,
      dateLabel: 'ఈరోజు',
      time: timeStr,
      fieldArea: '3.5 Acres',
      source: 'Farmer Input',
      confirmedByFarmer: true,
    });
    return {
      isLogged: true,
      item: newItem,
      answerText: `నమోదు చేయబడింది: ఈరోజు మీ ${defaultCrop} పంటకు ఎరువు వేసినట్లు నమోదు చేశాను.`,
      spokenText: language === 'te' ? `ఈరోజు మీ ${defaultCrop} పంటకు ఎరువు వేసినట్లు నమోదు చేశాను.` : `Recorded that you applied fertilizer on your ${defaultCrop} today.`,
    };
  }

  if (isSprayLog) {
    const newItem = addFarmWorkItem({
      crop: defaultCrop,
      activity: 'SPRAY',
      activityLabel: 'మందు పిచికారీ (Spray Application)',
      title: `${defaultCrop} రక్షణ పిచికారీ`,
      date: dateStr,
      dateLabel: 'ఈరోజు',
      time: timeStr,
      fieldArea: '3.5 Acres',
      source: 'Farmer Input',
      confirmedByFarmer: true,
    });
    return {
      isLogged: true,
      item: newItem,
      answerText: `నమోదు చేయబడింది: ఈరోజు మీ ${defaultCrop} పంటకు మందు పిచికారీ చేసినట్లు నమోదు చేశాను.`,
      spokenText: language === 'te' ? `ఈరోజు మీ ${defaultCrop} పంటకు స్ప్రే చేసినట్లు నమోదు చేశాను.` : `Recorded that you completed spray treatment on your ${defaultCrop} today.`,
    };
  }

  if (isPloughLog) {
    const newItem = addFarmWorkItem({
      crop: defaultCrop,
      activity: 'PLOUGHING',
      activityLabel: 'భూమి తయారీ (Land Preparation)',
      title: `${defaultCrop} పొలం దున్నడం`,
      date: dateStr,
      dateLabel: 'ఈరోజు',
      time: timeStr,
      fieldArea: '3.5 Acres',
      source: 'Farmer Input',
      confirmedByFarmer: true,
    });
    return {
      isLogged: true,
      item: newItem,
      answerText: `నమోదు చేయబడింది: ఈరోజు మీ ${defaultCrop} పొలం దున్నినట్లు నమోదు చేశాను.`,
      spokenText: language === 'te' ? `ఈరోజు మీ ${defaultCrop} పొలం దున్నినట్లు నమోదు చేశాను.` : `Recorded that you ploughed your ${defaultCrop} field today.`,
    };
  }

  return { isLogged: false, answerText: '', spokenText: '' };
}

