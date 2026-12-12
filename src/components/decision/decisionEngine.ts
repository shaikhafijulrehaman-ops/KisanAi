import {
  FarmProfile,
  CropObservation,
  CropComparisonResult,
  DecisionRecommendation,
} from '../../types';
import { getLatestWorkForCrop } from '../../services/memory/farmWorkService';
import { getLatestCropPhoto } from '../../services/vision/cropPhotoStore';

export interface DecisionEngineInput {
  profile: FarmProfile;
  latestObservation?: CropObservation | null;
  comparisonResult?: CropComparisonResult | null;
  question?: string;
  topic?: 'irrigation' | 'crop_health' | 'market' | 'general';
}

export function evaluateDecision({
  profile,
  latestObservation,
  comparisonResult,
  question,
  topic = 'irrigation',
}: DecisionEngineInput): DecisionRecommendation {
  const crop = profile.crop.name || 'Groundnut';
  const stage = profile.crop.stage || 'Flowering & Fruit Setting';
  const area = `${profile.farm.area || '3.5'} ${profile.farm.areaUnit || 'Acre'}s`;
  const waterSource = profile.farm.irrigationSource || 'Borewell';

  // Read confirmed farm work memory
  const latestIrrigWork = getLatestWorkForCrop(crop, 'IRRIGATION');
  const lastIrrigation = latestIrrigWork ? latestIrrigWork.dateLabel : profile.conditions.lastIrrigation || 'Yesterday morning';
  const soilMoisture = profile.conditions.soilMoisture || 'Adequate';

  // Read stored photo memory
  const storedPhoto = getLatestCropPhoto(crop);
  const activeObs = latestObservation || (storedPhoto ? storedPhoto.rawObservation : null);
  const hasPhotoStress = Boolean(storedPhoto && !storedPhoto.isHealthy) || Boolean(activeObs);

  // Check if critical context is missing
  const hasEnoughContext = Boolean(profile.crop.name && profile.farm.area);

  // Common context rail items
  const contextItems = [
    { label: 'Crop', value: crop },
    { label: 'Growth Stage', value: stage },
    { label: 'Plot Area', value: area },
    { label: 'Water Access', value: waterSource },
    { label: 'Last Irrigated', value: lastIrrigation },
    { label: 'Micro-Weather', value: 'Rain in 48h (Preview)' },
  ];

  if (!hasEnoughContext) {
    return {
      id: `dec-missing-${Date.now()}`,
      question: question || 'What should I do on my farm today?',
      recommendation: 'ADD FARM CONTEXT FIRST',
      recommendationType: 'CHECK',
      why: 'Key farm parameters (such as primary crop or land area) have not been established yet.',
      whyNot: 'Generating a decision without basic crop information could suggest inaccurate watering or care schedules.',
      confidence: 35,
      confidenceNote: 'Insufficient context for a safe recommendation.',
      uncertainty: 'Crop type, growth phase, and soil water availability are unknown.',
      whatWouldChange: [
        'Complete farm onboarding setup',
        'Record primary crop and current growth stage',
        'Log recent watering frequency',
      ],
      nextAction: 'Tap "Add Farm Context" below to provide your farm basics.',
      nextActionLabel: 'Add Farm Context',
      nextActionType: 'update_context',
      context: contextItems,
      source: 'manual',
      isPreview: true,
      hasEnoughContext: false,
    };
  }

  // 1. CROP HEALTH DRIVEN DECISION (If latest foliar observation exists)
  if (topic === 'crop_health' || latestObservation) {
    // If follow-up comparison exists and shows IMPROVING
    if (comparisonResult?.status === 'improving') {
      return {
        id: `dec-crop-imp-${Date.now()}`,
        question: question || 'Should I spray again after the foliar inspection?',
        recommendation: 'MONITOR FOLIAR RECOVERY',
        recommendationType: 'MONITOR',
        why: `Your latest leaf scan shows yellowing receding from High to Low and spot margins have dried. The crop is stabilizing in ${stage} stage.`,
        whyNot:
          'Applying another chemical fungicide now would cause unnecessary input expenditure (₹420) and subject sensitive flowering clusters to excess chemical stress.',
        confidence: 84,
        confidenceNote: 'Decision confidence based on 2 sequential leaf observations and current growth stage.',
        uncertainty: 'Sub-surface fungal spore dormancy cannot be verified without laboratory leaf culture.',
        whatWouldChange: [
          'New dark concentric rings appear on upper foliage',
          'Continuous atmospheric humidity exceeds 85% for 24+ hours',
          'Rainfall causes persistent canopy wetness for more than 6 hours',
        ],
        nextAction: 'Continue regular morning inspection without chemical intervention. Log another leaf check in 3 days.',
        nextActionLabel: 'Log Follow-Up Leaf Check',
        nextActionType: 'check_crop',
        context: contextItems,
        decisionFit: 91,
        options: [
          {
            name: 'Monitor Only (Selected)',
            cost: '₹0',
            risk: 'Low',
            isSelected: true,
            impact: 'Avoids chemical stress on flowers while observing recovery',
          },
          {
            name: 'Re-spray Fungicide',
            cost: '₹420',
            risk: 'Moderate',
            isSelected: false,
            impact: 'Redundant chemical cost with potential flower drop risk',
          },
        ],
        source: 'crop_scan',
        isPreview: true,
        hasEnoughContext: true,
      };
    }

    // If follow-up shows WORSENING
    if (comparisonResult?.status === 'worsening') {
      return {
        id: `dec-crop-worse-${Date.now()}`,
        question: question || 'What should I do about the spreading leaf spots?',
        recommendation: 'APPLY PROTECTIVE SPRAY TODAY',
        recommendationType: 'DO_NOW',
        why: `Foliar stress has spread upward toward mid-tier foliage. With rain expected in 48 hours, applying a protective spray early today allows at least 6 hours of drying time.`,
        whyNot:
          'Delaying action until after the rain will allow humidity to accelerate fungal spore dispersal, increasing cluster loss risk by an estimated 25–30%.',
        confidence: 86,
        confidenceNote: 'Decision confidence based on accelerated symptom expansion before rain window.',
        uncertainty: 'Precise fungal strain requires on-site confirmation by a qualified agriculture extension officer.',
        whatWouldChange: [
          'Rain begins immediately within 2 hours (spray would wash off)',
          'Wind speeds exceed 15 km/h (causes chemical drift)',
          'High midday heat above 35°C (causes leaf scorch)',
        ],
        nextAction: 'Apply Copper Oxychloride 50% WP (3g/L) during early morning calm before temperatures rise.',
        nextActionLabel: 'Review Spray Details',
        nextActionType: 'check_crop',
        context: contextItems,
        decisionFit: 88,
        options: [
          {
            name: 'Apply Spray Today (Selected)',
            cost: '₹420',
            risk: 'Low',
            isSelected: true,
            impact: 'Halts upward fungal spread before rain window',
          },
          {
            name: 'Wait Until Rain Passes',
            cost: '₹0 now (₹14,000 potential loss)',
            risk: 'High',
            isSelected: false,
            impact: 'Severe foliar loss and blossom blight under prolonged wetness',
          },
        ],
        source: 'crop_scan',
        isPreview: true,
        hasEnoughContext: true,
      };
    }

    // Baseline single observation
    return {
      id: `dec-crop-base-${Date.now()}`,
      question: question || 'What should I do right now?',
      recommendation: 'INSPECT AFFECTED PLANTS FIRST',
      recommendationType: 'CHECK',
      why: latestIrrigWork
        ? `Your ${crop} was irrigated ${lastIrrigation.toLowerCase()} and the latest photo shows leaf stress. Check the affected leaves first before watering again.`
        : `Visible foliar stress was logged on lower ${crop} foliage. Because symptoms are currently localized, confirming whether adjacent rows share the same pattern is the most prudent first step.`,
      whyNot:
        'Watering again or spraying the entire plot without verifying leaf spread wastes pump electricity and chemicals on localized symptoms.',
      confidence: 85,
      confidenceNote: 'Decision synthesized from recent confirmed irrigation work + latest foliar photo evidence.',
      uncertainty: 'Single leaf photo does not reveal whether stress is isolated to 1 plant or systemic across the plot.',
      whatWouldChange: [
        'More than 5 adjacent plants display identical spots',
        'Humidity spikes due to unseasonal overcast weather',
        'Top 2-inch soil moisture dries out completely',
      ],
      nextAction: 'Inspect 5–10 plants along rows 4–6 and verify soil moisture at 2-inch depth before another irrigation decision.',
      nextActionLabel: 'Inspect Nearby Plants',
      nextActionType: 'check_crop',
      context: contextItems,
      decisionFit: 89,
      source: 'crop_scan',
      isPreview: true,
      hasEnoughContext: true,
    };
  }

  // 2. COMBINED WORK + STAGE DECISION (If recent irrigation exists)
  if (hasPhotoStress && latestIrrigWork) {
    return {
      id: `dec-comb-${Date.now()}`,
      question: question || 'What should I do right now?',
      recommendation: 'INSPECT AFFECTED PLANTS BEFORE WATERING',
      recommendationType: 'CHECK',
      why: `Your ${crop} was irrigated ${lastIrrigation.toLowerCase()} and the latest photo shows leaf stress. Check the affected leaves first before watering again.`,
      whyNot:
        'Immediate watering would saturate root zones, elevate canopy humidity, and risk fungal proliferation without addressing leaf spotting.',
      confidence: 86,
      confidenceNote: 'Cross-referenced confirmed farm work memory with latest photo analysis.',
      uncertainty: 'Sub-surface root health requires gentle soil scratch inspection.',
      whatWouldChange: [
        'Top 2 inches of soil become powdery dry',
        'Leaf spots spread to upper tender canopy',
      ],
      nextAction: 'Inspect 5–10 affected plants in rows 4–6. Keep pump off until leaf condition is verified.',
      nextActionLabel: 'Inspect Plants',
      nextActionType: 'check_crop',
      context: contextItems,
      decisionFit: 92,
      source: 'profile',
      isPreview: true,
      hasEnoughContext: true,
    };
  }
  return {
    id: `dec-irrig-${Date.now()}`,
    question: question || 'Should I irrigate my field now?',
    recommendation: 'WAIT 12 HOURS',
    recommendationType: 'WAIT',
    why: `Recent irrigation was logged as "${lastIrrigation}" via ${waterSource}, and soil moisture was noted as "${soilMoisture}". During ${stage}, ${crop} roots require oxygenated soil; excess watering now increases fungal humidity and risks blossom drop.`,
    whyNot:
      'Immediate irrigation would expend pump electricity and borehole reserves without measurable yield benefit, while increasing lower canopy humidity prior to upcoming showers.',
    confidence: 78,
    confidenceNote: 'Decision confidence based on crop stage, recorded irrigation frequency & micro-weather outlook.',
    uncertainty: 'Direct root-zone soil tension and sub-surface moisture percentage have not been measured with physical in-ground sensors.',
    whatWouldChange: [
      'Top 2 inches of root-zone soil become completely dry and powdery',
      'Daytime temperature exceeds 36°C with dry desiccant winds',
      'Rainfall probability in 48h forecast drops to 0%',
    ],
    nextAction: 'Check root-zone soil moisture with your finger at 2-inch depth. If moist, keep the pump off until tomorrow morning.',
    nextActionLabel: 'Check Soil Moisture',
    nextActionType: 'review_irrigation',
    context: contextItems,
    decisionFit: 82,
    options: [
      {
        name: 'Wait 12 Hours (Recommended)',
        waterUsage: '0 Litres saved',
        cost: '₹0',
        risk: 'Low',
        isSelected: true,
        impact: 'Maintains optimal soil aeration and avoids root suffocation',
      },
      {
        name: 'Irrigate Immediately',
        waterUsage: '4,200 Litres used',
        cost: '₹140 (Electricity / Diesel)',
        risk: 'Moderate',
        isSelected: false,
        impact: 'Elevates fungal moisture and wastes water before rain',
      },
    ],
    source: 'profile',
    isPreview: true,
    hasEnoughContext: true,
  };
}
