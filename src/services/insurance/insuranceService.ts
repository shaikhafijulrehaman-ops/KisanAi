import { InsurancePlan, ComputedPlanView } from '../../types/insurance';
import { FarmProfile } from '../../types';

export const DEMO_INSURANCE_CATALOG: InsurancePlan[] = [
  // --- GROUNDNUT PLANS ---
  {
    id: 'groundnut-yield-shield',
    name: 'Groundnut Moisture & Yield Protection Plan',
    badge: 'Illustrative Plan',
    suitableCrops: ['Groundnut'],
    baseCoveragePerAcre: 35000,
    ratePercent: 2.5,
    durationMonths: 6,
    seasonRecommendation: ['Rabi', 'Kharif'],
    priorityForCrop: ['Groundnut'],
    mainCoveredRisks: [
      'Prolonged dry spells during critical pegging stage',
      'Terminal drought leading to poor pod filling',
      'Unseasonal torrential rainfall during harvest lifting',
    ],
    details: {
      description:
        'Demo illustrative parametric coverage calibrated for rainfed and semi-arid groundnut cultivation. Integrates automated weather-station rainfall triggers and soil moisture index.',
      payoutTrigger:
        'Rainfall deficit > 45% during pegging (day 35–65) or excess rain > 70mm within 24h of harvest.',
      weatherParameters: 'Local IMD / Skymet Automatic Weather Station (AWS) within 15 km radius.',
      inspectionType: 'Satellite Normalized Difference Moisture Index (NDMI) + Fast photo validation.',
      settlementTimeline: 'Direct bank transfer within 7 days of threshold breach verification.',
      deductible: 'Zero deductible on weather-index threshold breach.',
    },
  },
  {
    id: 'groundnut-weather-index',
    name: 'Groundnut Weather-Index Rain Deficit Cover',
    badge: 'Demo Plan',
    suitableCrops: ['Groundnut'],
    baseCoveragePerAcre: 28000,
    ratePercent: 2.1,
    durationMonths: 4,
    seasonRecommendation: ['Rabi'],
    priorityForCrop: [],
    mainCoveredRisks: [
      '21 consecutive dry days between sowing and pod development',
      'High temperature heat stress (>38°C for 5 consecutive days) during flowering',
    ],
    details: {
      description:
        'Parametric drought insurance tailored for oilseed growers in drought-prone taluks. Triggers payouts purely on certified weather data without paperwork.',
      payoutTrigger: 'Dry spell exceeding consecutive 21 rainless days during active vegetative growth.',
      weatherParameters: 'Certified block-level meteorological telemetry.',
      inspectionType: 'Fully automated algorithmic index validation.',
      settlementTimeline: 'Disbursed directly into farmer linked account in 5 business days.',
      deductible: '5% of sum insured.',
    },
  },
  {
    id: 'oilseed-security-cover',
    name: 'Kharif & Rabi Oilseed Security Cover',
    badge: 'Illustrative Plan',
    suitableCrops: ['Groundnut', 'Sunflower', 'Soybean', 'Mustard'],
    baseCoveragePerAcre: 26000,
    ratePercent: 2.2,
    durationMonths: 5,
    seasonRecommendation: ['Rabi', 'Kharif'],
    priorityForCrop: [],
    mainCoveredRisks: [
      'Early germination failure due to soil moisture deficit',
      'Root grubs, collar rot, and stem necrosis disease outbreak',
      'Hailstorm damage during pod maturity',
    ],
    details: {
      description:
        'Broad-spectrum regional oilseed protection for legume farmers, covering both biological pests and sudden climate abnormalities.',
      payoutTrigger: 'Crop loss exceeding 33% certified by visual diagnosis or local agronomy report.',
      weatherParameters: 'Combined ground truth and AWS precipitation feeds.',
      inspectionType: 'KisanAI AI Vision leaf check + local KVK surveyor verification.',
      settlementTimeline: '10 to 14 working days.',
      deductible: '₹1,000 per acre.',
    },
  },

  // --- RICE / PADDY PLANS ---
  {
    id: 'rice-flood-resilience',
    name: 'Rice Inundation & Flood Resilience Cover',
    badge: 'Illustrative Plan',
    suitableCrops: ['Rice', 'Paddy'],
    baseCoveragePerAcre: 42000,
    ratePercent: 2.3,
    durationMonths: 5,
    seasonRecommendation: ['Kharif', 'Rabi'],
    priorityForCrop: ['Rice', 'Paddy'],
    mainCoveredRisks: [
      'Field submergence lasting more than 6 consecutive days',
      'Cyclonic unseasonal rain at panicle initiation & flowering stage',
      'Widespread bacterial leaf blight & blast epidemic',
    ],
    details: {
      description:
        'Tailored protection for lowland and irrigated paddy farmers against excessive unseasonal inundation, flood-prone canal breaks, and humidity-driven fungal blight.',
      payoutTrigger: 'Continuous field submergence > 120 hours documented by radar altimetry and AWS.',
      weatherParameters: 'Synthetic Aperture Radar (SAR) flood mapping + IMD rain gauges.',
      inspectionType: 'Remote sensing optical/radar multi-temporal imagery.',
      settlementTimeline: 'Direct account transfer within 7 business days of flood retreat.',
      deductible: 'Zero deductible for inundation > 7 days.',
    },
  },
  {
    id: 'rice-yield-guarantee',
    name: 'Paddy Assured Yield & Harvest Guarantee',
    badge: 'Demo Plan',
    suitableCrops: ['Rice', 'Paddy'],
    baseCoveragePerAcre: 38000,
    ratePercent: 2.0,
    durationMonths: 6,
    seasonRecommendation: ['Kharif', 'Rabi'],
    priorityForCrop: [],
    mainCoveredRisks: [
      'Block-level yield deficit vs 5-year average threshold',
      'Severe Yellow Stem Borer & Brown Planthopper devastation',
      'Pre-harvest shattering due to localized gales',
    ],
    details: {
      description:
        'Comprehensive yield guarantee plan designed to cushion paddy producers from cumulative weather and biological shocks.',
      payoutTrigger: 'Harvest yield falling below 80% of guaranteed threshold yield.',
      weatherParameters: 'Crop Cutting Experiments (CCE) and block-level telemetry.',
      inspectionType: 'Joint mobile CCE verification.',
      settlementTimeline: 'Within 15 days of harvest notification.',
      deductible: '10% yield threshold margin.',
    },
  },
  {
    id: 'cereal-weather-safeguard',
    name: 'Cereal Grain Weather-Index Safeguard',
    badge: 'Illustrative Plan',
    suitableCrops: ['Rice', 'Paddy', 'Maize', 'Wheat'],
    baseCoveragePerAcre: 30000,
    ratePercent: 1.9,
    durationMonths: 4,
    seasonRecommendation: ['Kharif', 'Rabi'],
    priorityForCrop: [],
    mainCoveredRisks: [
      'Late-monsoon dry spell preventing proper grain filling',
      'Excess rainfall during physiological maturity',
      'High wind velocity causing heavy crop lodging',
    ],
    details: {
      description:
        'Fast-settling parametric index for staple grains, protecting grain weight and harvest moisture content from extreme deviations.',
      payoutTrigger: 'Rainfall departure below -50% during grain filling phase.',
      weatherParameters: 'Local AWS grid station telemetry.',
      inspectionType: 'Fully automated sensor validation.',
      settlementTimeline: 'Within 7 business days.',
      deductible: '₹500 per acre.',
    },
  },

  // --- CHILLI PLANS ---
  {
    id: 'chilli-flower-protection',
    name: 'Chilli Flower & Pod Protection Plan',
    badge: 'Illustrative Plan',
    suitableCrops: ['Chilli'],
    baseCoveragePerAcre: 60000,
    ratePercent: 3.2,
    durationMonths: 6,
    seasonRecommendation: ['Kharif', 'Annual'],
    priorityForCrop: ['Chilli'],
    mainCoveredRisks: [
      'Black Thrips and invasive pest viral outbreaks',
      'Severe flower drop caused by sudden thermal shock (>39°C)',
      'Unseasonal rain during outdoor sun drying and harvest',
    ],
    details: {
      description:
        'High-value cash spice cover engineered for hybrid chilli cultivars. Focuses on pest spikes, flower drop anomalies, and post-harvest drying rains.',
      payoutTrigger: 'Pest incidence severity > Grade 4 verified by KisanAI leaf diagnostic or unseasonal rain > 40mm during drying.',
      weatherParameters: 'Gridded temperature and precipitation sensors.',
      inspectionType: 'KisanAI AI Vision crop diagnosis verification + surveyor audit.',
      settlementTimeline: 'Within 10 working days.',
      deductible: '₹2,000 per acre.',
    },
  },
  {
    id: 'spices-weather-fluctuation',
    name: 'Spices Climate & Temperature Shield',
    badge: 'Demo Plan',
    suitableCrops: ['Chilli'],
    baseCoveragePerAcre: 48000,
    ratePercent: 2.7,
    durationMonths: 5,
    seasonRecommendation: ['Kharif', 'Rabi'],
    priorityForCrop: [],
    mainCoveredRisks: [
      'Severe dry spell exceeding 18 days in rainfed spice tracts',
      'Sudden excessive humidity accelerating dieback and powdery mildew',
      'Hail damage to developing green pods',
    ],
    details: {
      description:
        'Weather derivative insurance shielding chilli farmers against micro-climate variations that disrupt blooming and capsaicin development.',
      payoutTrigger: 'Continuous relative humidity > 90% accompanied by rainless heat.',
      weatherParameters: 'Telemetry from nearest block agricultural station.',
      inspectionType: 'Automated data feed.',
      settlementTimeline: 'Within 7 business days.',
      deductible: 'Zero deductible.',
    },
  },

  // --- TOMATO PLANS ---
  {
    id: 'tomato-blight-cover',
    name: 'Tomato High-Density Yield & Blight Cover',
    badge: 'Illustrative Plan',
    suitableCrops: ['Tomato'],
    baseCoveragePerAcre: 52000,
    ratePercent: 3.0,
    durationMonths: 4,
    seasonRecommendation: ['Rabi', 'Summer', 'Kharif'],
    priorityForCrop: ['Tomato'],
    mainCoveredRisks: [
      'Early blight and late blight fungal epidemics',
      'Hailstorm perforation of developing fruit',
      'Extreme thermal stress causing blossom-end rot',
    ],
    details: {
      description:
        'Intensive vegetable horticulture protection specifically covering high-input hybrid tomato plots against fungal epidemics and hail.',
      payoutTrigger: 'Blight defoliation > 40% certified via KisanAI camera analysis.',
      weatherParameters: 'Hail radar sensors and micro-climate humidity stations.',
      inspectionType: 'Smartphone leaf photo AI verification.',
      settlementTimeline: 'Direct UPI/NEFT within 7 days.',
      deductible: '₹1,500 per acre.',
    },
  },
  {
    id: 'horticulture-short-cycle',
    name: 'Horticulture Short-Cycle Weather Shield',
    badge: 'Demo Plan',
    suitableCrops: ['Tomato'],
    baseCoveragePerAcre: 40000,
    ratePercent: 2.4,
    durationMonths: 3,
    seasonRecommendation: ['Summer', 'Rabi'],
    priorityForCrop: [],
    mainCoveredRisks: [
      'Torrential flash rains rupturing ripening fruit',
      'Sudden heatwave (>40°C) aborting flowers during peak season',
    ],
    details: {
      description:
        'Short-duration safety net for high-turnover horticulture crops during peak market harvesting windows.',
      payoutTrigger: 'Precipitation exceeding 60mm in 12 hours during fruit ripening.',
      weatherParameters: 'Local gridded IMD precipitation radar.',
      inspectionType: 'Parametric index.',
      settlementTimeline: 'Within 5 business days.',
      deductible: 'Zero deductible.',
    },
  },

  // --- MAIZE PLANS ---
  {
    id: 'maize-armyworm-drought',
    name: 'Maize Drought & Fall Armyworm Cover',
    badge: 'Illustrative Plan',
    suitableCrops: ['Maize'],
    baseCoveragePerAcre: 30000,
    ratePercent: 2.0,
    durationMonths: 4,
    seasonRecommendation: ['Kharif', 'Rabi'],
    priorityForCrop: ['Maize'],
    mainCoveredRisks: [
      'Fall Armyworm (Spodoptera frugiperda) catastrophic infestation',
      'Moisture stress during critical tasseling and silking window',
      'Windstorm and lodging damage before cob maturity',
    ],
    details: {
      description:
        'Tailored protection for coarse grain and poultry-feed corn growers against biological armyworm attacks and mid-season drought.',
      payoutTrigger: 'Defoliation > 50% from fall armyworm or rainfall deficit > 40% at silking.',
      weatherParameters: 'Automatic rain gauge & pest trap sensor telemetry.',
      inspectionType: 'Rapid field photo verification.',
      settlementTimeline: 'Within 7 business days.',
      deductible: '₹800 per acre.',
    },
  },

  // --- COTTON PLANS ---
  {
    id: 'cotton-bollworm-dryspell',
    name: 'Cotton Bollworm & Dry Spell Security Plan',
    badge: 'Illustrative Plan',
    suitableCrops: ['Cotton'],
    baseCoveragePerAcre: 48000,
    ratePercent: 2.8,
    durationMonths: 6,
    seasonRecommendation: ['Kharif'],
    priorityForCrop: ['Cotton'],
    mainCoveredRisks: [
      'Pink Bollworm flare-up resistant to conventional pest control',
      'Extended dry spell exceeding 24 days during square/boll formation',
      'Waterlogging and root asphyxiation during heavy cloudbursts',
    ],
    details: {
      description:
        'Comprehensive security for commercial cotton farmers against resistant pest pressure and seasonal rainfall interruptions.',
      payoutTrigger: 'Boll damage > 30% or moisture deficit > 50% for 3 continuous weeks.',
      weatherParameters: 'Regional AWS grid and pheromone trap monitoring networks.',
      inspectionType: 'Agronomist inspection aided by KisanAI leaf symptoms.',
      settlementTimeline: 'Within 10 to 12 days.',
      deductible: '₹1,500 per acre.',
    },
  },
  {
    id: 'cotton-cash-crop-guard',
    name: 'Commercial Cash-Crop Weather Guard',
    badge: 'Demo Plan',
    suitableCrops: ['Cotton'],
    baseCoveragePerAcre: 38000,
    ratePercent: 2.2,
    durationMonths: 5,
    seasonRecommendation: ['Kharif'],
    priorityForCrop: [],
    mainCoveredRisks: [
      'Consecutive 20 dry days during vegetative branching',
      'Unseasonal rain during open-boll picking phase staining lint',
    ],
    details: {
      description:
        'Parametric weather hedge protecting lint quality and yield from untimely rains during the critical harvest window.',
      payoutTrigger: 'Unseasonal rain > 25mm recorded while bolls are open.',
      weatherParameters: 'Certified block AWS precipitation gauge.',
      inspectionType: 'Algorithmic index validation.',
      settlementTimeline: 'Within 5 business days.',
      deductible: 'Zero deductible.',
    },
  },

  // --- MULTI-CROP EXTREME WEATHER SHIELD (APPLICABLE TO ALL CROPS) ---
  {
    id: 'multi-crop-extreme-shield',
    name: 'Multi-Crop Extreme Weather & Natural Calamity Shield',
    badge: 'Demo Plan',
    suitableCrops: ['Groundnut', 'Rice', 'Paddy', 'Chilli', 'Tomato', 'Maize', 'Cotton', 'Other'],
    baseCoveragePerAcre: 25000,
    ratePercent: 1.8,
    durationMonths: 6,
    seasonRecommendation: ['All'],
    priorityForCrop: [],
    mainCoveredRisks: [
      'Localized cyclonic gales, hailstorms, and cloudburst events',
      'Complete inundation lasting more than 72 hours',
      'Severe natural disasters and unexpected catastrophic damage',
    ],
    details: {
      description:
        'Universal baseline catastrophic cover providing essential financial protection across any farm plot against declared local disasters.',
      payoutTrigger: 'Government or AWS declared localized extreme climate event causing > 50% crop loss.',
      weatherParameters: 'State Disaster Management Authority & IMD real-time bulletins.',
      inspectionType: 'Satellite imagery damage assessment.',
      settlementTimeline: 'Within 7 business days of catastrophe declaration.',
      deductible: '5% of sum insured.',
    },
  },
];

/**
 * Normalizes crop names for robust matching (e.g. "Paddy / Rice (వరి)" -> "Rice", "Groundnut (వేరుశనగ)" -> "Groundnut")
 */
export function normalizeCropName(cropInput: string): string {
  if (!cropInput) return 'Groundnut';
  const lower = cropInput.toLowerCase();
  if (lower.includes('groundnut') || lower.includes('peanut') || lower.includes('వేరుశనగ') || lower.includes('పల్లీ') || lower.includes('मूंगफली')) {
    return 'Groundnut';
  }
  if (lower.includes('rice') || lower.includes('paddy') || lower.includes('వరి') || lower.includes('चावल')) {
    return 'Rice';
  }
  if (lower.includes('chilli') || lower.includes('mirchi') || lower.includes('మిర్చి') || lower.includes('मिर्च')) {
    return 'Chilli';
  }
  if (lower.includes('tomato') || lower.includes('టమోటా') || lower.includes('टमाटर')) {
    return 'Tomato';
  }
  if (lower.includes('maize') || lower.includes('corn') || lower.includes('మొక్కజొన్న') || lower.includes('मक्का')) {
    return 'Maize';
  }
  if (lower.includes('cotton') || lower.includes('పత్తి') || lower.includes('कपास')) {
    return 'Cotton';
  }
  return cropInput.trim();
}

/**
 * Filter plans strictly applicable to the active crop.
 * Groundnut plans NEVER show for Rice, and Rice plans NEVER show for Groundnut!
 */
export function getPlansForCrop(
  activeCrop: string,
  profile: FarmProfile
): {
  recommendedPlan: ComputedPlanView;
  otherPlans: ComputedPlanView[];
  detectedCrop: string;
} {
  const normalizedCrop = normalizeCropName(activeCrop || profile.crop.name);
  const acreage = Math.max(0.5, parseFloat(profile.farm.area) || 1.0);

  // Filter plans where suitableCrops strictly matches the normalizedCrop (or 'Other' if custom)
  let applicablePlans = DEMO_INSURANCE_CATALOG.filter((plan) =>
    plan.suitableCrops.some(
      (c) => c.toLowerCase() === normalizedCrop.toLowerCase() || (normalizedCrop === 'Rice' && c.toLowerCase() === 'paddy')
    )
  );

  // Fallback for custom/other crops: if none matched, use plans that support 'Other'
  if (applicablePlans.length === 0) {
    applicablePlans = DEMO_INSURANCE_CATALOG.filter((plan) =>
      plan.suitableCrops.includes('Other')
    );
  }

  // Determine which plan is RECOMMENDED:
  // Recommendation is based on:
  // - selected crop matching priorityForCrop
  // - location / season / insured area compatibility
  // - Do NOT call it "Best", mark as "Recommended for your crop"
  let recommendedIndex = applicablePlans.findIndex((p) =>
    p.priorityForCrop?.some(
      (c) => c.toLowerCase() === normalizedCrop.toLowerCase() || (normalizedCrop === 'Rice' && c.toLowerCase() === 'paddy')
    )
  );

  if (recommendedIndex === -1) {
    recommendedIndex = 0;
  }

  // Compute realistic, configurable values based on acreage & rate (Rule 7)
  const computedList: ComputedPlanView[] = applicablePlans.map((plan, index) => {
    // Configurable calculation:
    // Base coverage is per acre multiplied by farm area
    const coverageAmount = Math.round(plan.baseCoveragePerAcre * acreage);
    // Total contribution is a configurable percentage rate of the sum insured
    const totalContribution = Math.round(coverageAmount * (plan.ratePercent / 100));
    // Monthly premium is total divided by duration in months
    const monthlyPremium = Math.round(totalContribution / plan.durationMonths);

    return {
      id: plan.id,
      name: plan.name,
      badge: plan.badge || 'Illustrative Plan',
      isRecommended: index === recommendedIndex,
      suitableCrops: plan.suitableCrops,
      monthlyPremium,
      formattedMonthly: `₹${monthlyPremium.toLocaleString('en-IN')}`,
      planDuration: `${plan.durationMonths} Months`,
      durationMonths: plan.durationMonths,
      totalContribution,
      formattedTotal: `₹${totalContribution.toLocaleString('en-IN')}`,
      coverageAmount,
      formattedCoverage: `₹${coverageAmount.toLocaleString('en-IN')}`,
      mainCoveredRisks: plan.mainCoveredRisks,
      details: plan.details,
    };
  });

  const recommendedPlan = computedList[recommendedIndex];
  const otherPlans = computedList.filter((_, idx) => idx !== recommendedIndex);

  return {
    recommendedPlan,
    otherPlans,
    detectedCrop: normalizedCrop,
  };
}
