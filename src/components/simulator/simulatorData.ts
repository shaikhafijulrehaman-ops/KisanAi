import { FarmProfile, CropObservation, SimulationScenario } from '../../types';
import { calculateMarketEconomics } from '../../data/marketScenarioData';

/**
 * Calculates dynamic simulation scenarios based on farmer context, observations, and interactive price assumptions.
 * All computations are transparent, explainable, and uncertainty-aware.
 */
export function getSimulationScenarios(
  profile?: FarmProfile | null,
  latestObservation?: CropObservation | null,
  marketFuturePrice: number = 27
): SimulationScenario[] {
  const cropName = profile?.crop.name || 'Crop';
  const soilMoisture = profile?.conditions?.soilMoisture || 'Medium (Adequate)';
  const rainForecast = '60% chance of evening showers (4 PM)';
  const cropStage = profile?.crop.stage || 'Flowering & Early Fruit';
  const parsedAcres = profile?.farm.area ? parseFloat(profile.farm.area) : 3.5;
  const acreCount = isNaN(parsedAcres) ? 3.5 : parsedAcres;

  const isRainLikely = true;
  const isSoilWet = soilMoisture.toLowerCase().includes('wet') || soilMoisture.toLowerCase().includes('high');

  // Scenario 1: Irrigation (Irrigate Now vs Wait 12 Hours)
  const irrigationScenario: SimulationScenario = {
    id: 'irrigation',
    title: 'Irrigation Timing',
    shortTitle: 'Irrigation',
    question: `Should I irrigate ${cropName} now or wait 12 hours?`,
    category: 'water',
    icon: '',
    contextSummary: `${cropName} (${cropStage}) • ${soilMoisture} soil • ${rainForecast}`,
    optionA: {
      id: 'A',
      name: 'Irrigate Now',
      tagline: 'Run pump immediately for morning cycle',
      cost: `₹${Math.round(acreCount * 140)} (Electricity & labour)`,
      costNumeric: Math.round(acreCount * 140),
      waterImpact: `${Math.round(acreCount * 1200)}L Groundwater drawn`,
      waterImpactNumeric: Math.round(acreCount * 1200),
      riskLevel: isRainLikely ? 'Moderate' : 'Low',
      riskScore: isRainLikely ? 6 : 2,
      benefitScore: 5,
      expectedOutcome: isRainLikely
        ? 'Soil saturated immediately; evening rain could cause nutrient leaching or fungal pressure'
        : 'Crops receive immediate hydration; moisture levels maintained',
      mainTradeOff: 'Spends energy and groundwater right before potential free rainfall',
      calculatedScore: isRainLikely ? 4.8 : 7.2
    },
    optionB: {
      id: 'B',
      name: 'Wait 12 Hours',
      tagline: 'Hold irrigation until evening rain window passes',
      cost: '₹0 immediate spend',
      costNumeric: 0,
      waterImpact: '0L Groundwater drawn (Saves ~4,200L)',
      waterImpactNumeric: 0,
      riskLevel: isSoilWet || isRainLikely ? 'Low' : 'Moderate',
      riskScore: isSoilWet || isRainLikely ? 2 : 5,
      benefitScore: 8,
      expectedOutcome: 'Soil retains adequate morning moisture; lets natural rainfall provide water if it arrives',
      mainTradeOff: 'If rainfall fails, soil moisture will drop slightly until evening check at 6 PM',
      calculatedScore: 8.4
    },
    metrics: [
      {
        label: 'Immediate Cost',
        optionAValue: `₹${Math.round(acreCount * 140)}`,
        optionBValue: '₹0',
        displayDifference: `Save ₹${Math.round(acreCount * 140)}`,
        favoredOptionId: 'B',
        direction: 'lower_is_better'
      },
      {
        label: 'Groundwater Drawn',
        optionAValue: `${Math.round(acreCount * 1200)}L`,
        optionBValue: '0L',
        displayDifference: `Save ${Math.round(acreCount * 1200)}L`,
        favoredOptionId: 'B',
        direction: 'lower_is_better'
      },
      {
        label: 'Waterlogging Risk',
        optionAValue: '28% (Moderate)',
        optionBValue: '4% (Low)',
        displayDifference: '-24% lower risk',
        favoredOptionId: 'B',
        direction: 'lower_is_better'
      },
      {
        label: 'Rain Opportunity Fit',
        optionAValue: '18% fit',
        optionBValue: '86% fit',
        displayDifference: '+68% alignment',
        favoredOptionId: 'B',
        direction: 'higher_is_better'
      }
    ],
    recommendedOptionId: 'B',
    recommendationTitle: 'WAIT 12 HOURS (HOLD IRRIGATION)',
    recommendationBadge: 'WAIT',
    whyRecommend: `Root zone moisture is already adequate (${soilMoisture}) and evening showers (${rainForecast}) have high likelihood. Waiting saves pump costs and prevents nutrient leaching.`,
    whyNotAlternative: `Running irrigation now wastes ~${Math.round(acreCount * 1200)}L of groundwater and ₹${Math.round(acreCount * 140)} in pump electricity, while compounding root saturation if evening rain occurs.`,
    confidence: 78,
    confidenceNote: 'High confidence based on verified rain probability and current soil moisture levels.',
    uncertainty: 'Rainfall timing is probabilistic; evening cloud cover could dissipate without precipitating.',
    whatWouldChange: [
      'If temperature exceeds 36°C with drying winds by 1:00 PM',
      'If rain probability drops below 25% on mid-day radar refresh',
      'If top 5cm soil shows visible cracking or canopy shows slight wilting'
    ],
    counterfactual: {
      ignoredConsequences: [
        `Extra ₹${Math.round(acreCount * 140)} spent on power/diesel`,
        `4,200L unnecessary water drawn from borewell`,
        'Increased susceptibility to early blight / root damping if showers arrive'
      ],
      followedBenefits: [
        'Zero expenditure today',
        'Natural nitrogen uptake from rainwater',
        'Optimal soil aeration preserved for flowering stage'
      ]
    }
  };

  // Scenario 2: Crop Health Monitoring (Check Today vs Wait until Tomorrow)
  const isSymptomHigh = latestObservation?.severity === 'High';
  const observationCondition = latestObservation?.condition || 'Early Leaf Blight signs';

  const cropMonitoringScenario: SimulationScenario = {
    id: 'crop_monitoring',
    title: 'Health Inspection',
    shortTitle: 'Crop Check',
    question: `Check ${cropName} canopy symptoms again at 4 PM or wait until tomorrow morning?`,
    category: 'health',
    icon: '',
    contextSummary: `Latest scan: ${observationCondition} • Severity: ${latestObservation?.severity || 'Moderate'}`,
    optionA: {
      id: 'A',
      name: 'Re-inspect Today (4:00 PM)',
      tagline: 'Take a quick 10-minute walk through Plot B before dusk',
      cost: '₹0 (10 mins farmer time)',
      costNumeric: 0,
      waterImpact: '0L',
      waterImpactNumeric: 0,
      riskLevel: 'Low',
      riskScore: 1,
      benefitScore: 9,
      expectedOutcome: 'Confirms whether yellow spots are expanding or if fungicide/neem spray is urgently required before tomorrow',
      mainTradeOff: 'Requires 10–15 minutes of field time in late afternoon',
      calculatedScore: 8.9
    },
    optionB: {
      id: 'B',
      name: 'Wait Until Tomorrow Morning',
      tagline: 'Skip afternoon inspection and check during regular morning walk',
      cost: '₹0',
      costNumeric: 0,
      waterImpact: '0L',
      waterImpactNumeric: 0,
      riskLevel: isSymptomHigh ? 'High' : 'Moderate',
      riskScore: isSymptomHigh ? 8 : 5,
      benefitScore: 4,
      expectedOutcome: 'Saves immediate walking effort, but leaves overnight window where spore germination could accelerate if humidity rises',
      mainTradeOff: 'Risk of 12-hour delayed intervention if fungal lesions expand in evening moisture',
      calculatedScore: 5.1
    },
    metrics: [
      {
        label: 'Early Detection Advantage',
        optionAValue: 'High (+16h lead time)',
        optionBValue: 'Delayed',
        displayDifference: '+16 hours earlier',
        favoredOptionId: 'A',
        direction: 'higher_is_better'
      },
      {
        label: 'Spore Spread Risk',
        optionAValue: '8% (Controlled)',
        optionBValue: '32% (Unmonitored)',
        displayDifference: '-24% spread risk',
        favoredOptionId: 'A',
        direction: 'lower_is_better'
      },
      {
        label: 'Farmer Time Effort',
        optionAValue: '12 minutes',
        optionBValue: '0 minutes',
        displayDifference: '+12 mins',
        favoredOptionId: 'B',
        direction: 'lower_is_better'
      },
      {
        label: 'Intervention Certainty',
        optionAValue: '92%',
        optionBValue: '48%',
        displayDifference: '+44% confidence',
        favoredOptionId: 'A',
        direction: 'higher_is_better'
      }
    ],
    recommendedOptionId: 'A',
    recommendationTitle: 'RE-INSPECT TODAY AT 4:00 PM',
    recommendationBadge: 'DO_NOW',
    whyRecommend: `Given the existing observation of ${observationCondition}, spending 10 minutes at 4 PM provides actionable confirmation before high overnight relative humidity triggers secondary sporulation.`,
    whyNotAlternative: 'Waiting until tomorrow gives fungal spores 14 overnight hours in humid air without observation, potentially forcing costlier chemical interventions later.',
    confidence: 82,
    confidenceNote: 'High confidence based on symptom progression speed under typical sub-tropical humidity.',
    uncertainty: 'Visual checks by leaf underside may vary depending on sunlight angles in the late afternoon.',
    whatWouldChange: [
      'If midday inspection already showed crisp, dried lesions with no active borders',
      'If strong dry wind (>20 km/h) drops relative humidity below 35%'
    ],
    counterfactual: {
      ignoredConsequences: [
        'Potential overnight spore spread to adjacent healthy beds',
        'Higher likelihood of requiring chemical synthetic sprays instead of mild preventative wash'
      ],
      followedBenefits: [
        'Immediate peace of mind before sundown',
        'Clear photographic baseline to compare in KisanAI camera tomorrow'
      ]
    }
  };

  // Scenario 3: Harvest / Market Timing (Sell Today vs Wait 3 Days) — Powered by Market Decision Economics
  const mktCalc = calculateMarketEconomics(marketFuturePrice, profile);

  const marketScenario: SimulationScenario = {
    id: 'market',
    title: 'Market Timing',
    shortTitle: 'Sell or Wait?',
    question: `Should I sell my ${cropName} crate lot today or wait 3 days?`,
    category: 'market',
    icon: '',
    contextSummary: `Demo Estimate • Mandi Today: ₹${mktCalc.config.currentPrice}/kg (480kg) • Assumed APMC: ₹${mktCalc.config.futurePrice}/kg (470kg)`,
    optionA: {
      id: 'A',
      name: 'Sell Today',
      tagline: `Immediate cash settlement at gate price (₹${mktCalc.config.currentPrice}/kg)`,
      cost: `₹${mktCalc.config.handlingCostToday} handling`,
      costNumeric: mktCalc.config.handlingCostToday,
      waterImpact: 'N/A',
      waterImpactNumeric: 0,
      riskLevel: 'Low',
      riskScore: 2,
      benefitScore: mktCalc.isRecommendationWait ? 6 : 9,
      expectedOutcome: `Immediate net return of ₹${mktCalc.netToday.toLocaleString()} with guaranteed liquidity and zero spoilage risk.`,
      mainTradeOff: mktCalc.isRecommendationWait
        ? `Leaves ~+₹${mktCalc.netDifference.toLocaleString()} potential upside on table if weekend APMC holds.`
        : 'Sells before weekend wholesale arrivals at lower volatility.',
      calculatedScore: mktCalc.isRecommendationWait ? 7.1 : 8.8
    },
    optionB: {
      id: 'B',
      name: 'Wait 3 Days',
      tagline: `Hold for weekend wholesale market (₹${mktCalc.config.futurePrice}/kg assumed)`,
      cost: `₹${mktCalc.config.storageCostWait} crate storage + 10kg shrinkage`,
      costNumeric: mktCalc.config.storageCostWait,
      waterImpact: 'N/A',
      waterImpactNumeric: 0,
      riskLevel: mktCalc.config.qualityLossRiskWait,
      riskScore: 5,
      benefitScore: mktCalc.isRecommendationWait ? 9 : 5,
      expectedOutcome: `Potential net return of ₹${mktCalc.netWait.toLocaleString()} (${mktCalc.netDifference >= 0 ? '+' : ''}₹${mktCalc.netDifference.toLocaleString()}) after 3-day storage.`,
      mainTradeOff: 'Soft-rot spoilage risk, delayed payment liquidity, and vulnerability to sudden weekend arrivals.',
      calculatedScore: mktCalc.isRecommendationWait ? 8.6 : 6.2
    },
    metrics: [
      {
        label: 'Price per kg',
        optionAValue: `₹${mktCalc.config.currentPrice} / kg`,
        optionBValue: `₹${mktCalc.config.futurePrice} / kg (assumed)`,
        displayDifference: `${mktCalc.config.futurePrice >= mktCalc.config.currentPrice ? '+' : ''}₹${mktCalc.config.futurePrice - mktCalc.config.currentPrice}/kg`,
        favoredOptionId: mktCalc.config.futurePrice >= mktCalc.config.currentPrice ? 'B' : 'A',
        direction: 'higher_is_better'
      },
      {
        label: 'Estimated Net Return',
        optionAValue: `₹${mktCalc.netToday.toLocaleString()}`,
        optionBValue: `₹${mktCalc.netWait.toLocaleString()}`,
        displayDifference: `${mktCalc.netDifference >= 0 ? '+' : ''}₹${mktCalc.netDifference.toLocaleString()}`,
        favoredOptionId: mktCalc.isWaitAdvantageous ? 'B' : 'A',
        direction: 'higher_is_better'
      },
      {
        label: 'Spoilage & Shrinkage Risk',
        optionAValue: '0% (Zero loss)',
        optionBValue: 'Moderate (10kg loss)',
        displayDifference: 'Low vs Moderate',
        favoredOptionId: 'A',
        direction: 'lower_is_better'
      },
      {
        label: 'Payment Liquidity',
        optionAValue: 'Immediate Cash',
        optionBValue: '3-Day Deferral',
        displayDifference: 'Cash-now vs Delayed',
        favoredOptionId: 'A',
        direction: 'higher_is_better'
      }
    ],
    recommendedOptionId: mktCalc.isRecommendationWait ? 'B' : 'A',
    recommendationTitle: mktCalc.recommendationHeadline,
    recommendationBadge: mktCalc.recommendationBadge,
    whyRecommend: mktCalc.why,
    whyNotAlternative: mktCalc.whyNot,
    confidence: 72,
    confidenceNote: 'Demo scenario estimate. Assumes typical local mandi arrivals and standard crate storage conditions.',
    uncertainty: 'Price movement and quality loss are uncertain. This is a scenario comparison, not a price prediction or market warranty.',
    whatWouldChange: [
      'If expected future price drops below ₹26/kg (at which point selling today becomes safer)',
      'If ambient daytime temperature increases crate soft-rot risk',
      'If you have urgent cash obligations today for family or farm inputs',
      'If a local buyer offers a strong cash deal at the farmgate today'
    ],
    counterfactual: {
      ignoredConsequences: [
        mktCalc.isRecommendationWait
          ? `Missing out on ~₹${mktCalc.netDifference.toLocaleString()} in potential net value if wholesale demand materializes.`
          : `Bearing ₹420 in storage costs and 10kg shrinkage with negligible or negative net return.`,
        'Inventory vulnerability during high daytime ambient temperatures.'
      ],
      followedBenefits: [
        mktCalc.isRecommendationWait
          ? 'Capturing the premium spread on weekend wholesale demand.'
          : 'Securing immediate liquidity today with zero inventory decay anxiety.',
        'Clear economic transparency on costs, weight shrinkage, and risk.'
      ]
    }
  };

  return [irrigationScenario, cropMonitoringScenario, marketScenario];
}
