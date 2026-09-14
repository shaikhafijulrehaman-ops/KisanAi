import { FarmProfile, DecisionRecommendation } from '../types';

export interface MarketDemoScenarioConfig {
  cropName: string;
  currentPrice: number;       // ₹24 / kg
  futurePrice: number;        // dynamic ₹23 - ₹29, default ₹27
  quantityTodayKg: number;    // 480 kg
  quantityWaitKg: number;     // 470 kg (10 kg shrinkage)
  handlingCostToday: number;  // ₹250
  storageCostWait: number;    // ₹420
  qualityLossRiskToday: 'Low' | 'Moderate' | 'High';
  qualityLossRiskWait: 'Low' | 'Moderate' | 'High';
  cashTimingToday: 'Immediate (Cash-in-hand)';
  cashTimingWait: 'Delayed (3-Day Settlement)';
}

export const DEFAULT_MARKET_CONFIG: MarketDemoScenarioConfig = {
  cropName: 'Tomato',
  currentPrice: 24,
  futurePrice: 27,
  quantityTodayKg: 480,
  quantityWaitKg: 470,
  handlingCostToday: 250,
  storageCostWait: 420,
  qualityLossRiskToday: 'Low',
  qualityLossRiskWait: 'Moderate',
  cashTimingToday: 'Immediate (Cash-in-hand)',
  cashTimingWait: 'Delayed (3-Day Settlement)',
};

export interface MarketEconomicsCalculation {
  config: MarketDemoScenarioConfig;
  grossToday: number;
  netToday: number;
  grossWait: number;
  netWait: number;
  netDifference: number; // netWait - netToday
  isWaitAdvantageous: boolean;
  isRecommendationWait: boolean;
  recommendationHeadline: string;
  recommendationBadge: 'WAIT' | 'DO_NOW' | 'MONITOR';
  decisionFitScore: number;
  why: string;
  whyNot: string;
  thresholdMessage: string;
  explanationOfChange: string;
}

/**
 * Computes deterministic front-end economics for "Sell Today vs Wait 3 Days".
 * Clearly labeled as demo/simulation estimates, avoiding guaranteed price predictions.
 */
export function calculateMarketEconomics(
  assumedFuturePrice: number = 27,
  profile?: FarmProfile | null
): MarketEconomicsCalculation {
  const crop = profile?.crop.name || 'Crop';
  const cfg: MarketDemoScenarioConfig = {
    ...DEFAULT_MARKET_CONFIG,
    cropName: crop,
    futurePrice: assumedFuturePrice,
  };

  const grossToday = cfg.quantityTodayKg * cfg.currentPrice; // 480 * 24 = 11,520
  const netToday = grossToday - cfg.handlingCostToday;       // 11,520 - 250 = 11,270

  const grossWait = cfg.quantityWaitKg * cfg.futurePrice;    // 470 * futurePrice
  const netWait = grossWait - cfg.storageCostWait;           // grossWait - 420

  const netDifference = netWait - netToday;

  // Threshold logic:
  // If assumed future price is >= 26, net gain covers storage and modest shrinkage risk -> Recommend WAIT 3 DAYS
  // If assumed future price is <= 24, net gain is negative or negligible -> Recommend SELL TODAY
  // If assumed future price is 25, options are nearly breakeven (₹11,330 vs ₹11,270: +₹60) -> Safer to SELL TODAY due to quality risk
  const isWaitAdvantageous = netDifference > 400; // Require meaningful margin above storage & quality risk
  const isRecommendationWait = isWaitAdvantageous;

  let recommendationHeadline = '';
  let recommendationBadge: 'WAIT' | 'DO_NOW' | 'MONITOR' = 'WAIT';
  let decisionFitScore = 75;
  let why = '';
  let whyNot = '';
  let thresholdMessage = '';
  let explanationOfChange = '';

  if (cfg.futurePrice >= 26) {
    recommendationHeadline = 'WAIT 3 DAYS (TARGET WEEKEND DEMAND)';
    recommendationBadge = 'WAIT';
    decisionFitScore = cfg.futurePrice >= 28 ? 88 : 84;
    why = `At an assumed future price of ₹${cfg.futurePrice}/kg, the estimated net return of ₹${netWait.toLocaleString()} offers a potential upside of +₹${netDifference.toLocaleString()} above selling today, compensating for the ₹420 storage expense.`;
    whyNot = `Selling today locks in ₹${netToday.toLocaleString()} immediately, but leaves an estimated +₹${netDifference.toLocaleString()} potential upside on the table if weekend arrivals remain stable.`;
    thresholdMessage = `At this demo price (₹${cfg.futurePrice}/kg): Waiting has a higher estimated economic value.`;
    explanationOfChange = `Expected future price advantage (+₹${cfg.futurePrice - cfg.currentPrice}/kg) comfortably covers storage fees and 10kg natural moisture shrinkage.`;
  } else if (cfg.futurePrice === 25) {
    recommendationHeadline = 'SELL TODAY (ELIMINATE QUALITY RISK)';
    recommendationBadge = 'DO_NOW';
    decisionFitScore = 78;
    why = `At ₹25/kg, the narrow potential upside (+₹${netDifference.toLocaleString()}) does not adequately compensate for the risk of crate soft-rot, summer ambient heat, and delayed cash availability.`;
    whyNot = `Waiting 3 days yields only ~₹${netDifference.toLocaleString()} extra gross revenue while keeping 470kg of perishable tomato crates exposed to temperature drops and market volatility.`;
    thresholdMessage = 'The two options are close. Selling today is the safer choice due to immediate liquidity and zero storage exposure.';
    explanationOfChange = 'The price advantage narrowed to just ₹1/kg, erasing the economic buffer required to justify quality-loss risks.';
  } else {
    // futurePrice <= 24
    recommendationHeadline = 'SELL TODAY (LOCK IN VALUE IMMEDIATELY)';
    recommendationBadge = 'DO_NOW';
    decisionFitScore = 90;
    why = `At an assumed price of ₹${cfg.futurePrice}/kg, waiting results in an estimated net loss of -₹${Math.abs(netDifference).toLocaleString()} compared to selling today, once storage expenses and natural weight shrinkage are factored in.`;
    whyNot = `Waiting 3 days delivers lower net returns (₹${netWait.toLocaleString()} vs ₹${netToday.toLocaleString()}) while deferring payment liquidity by 72 hours.`;
    thresholdMessage = `At this demo price (₹${cfg.futurePrice}/kg): Selling today is clearly the safer and higher-value option.`;
    explanationOfChange = 'Expected future price is equal to or lower than today’s mandi price, turning waiting into a guaranteed net economic loss.';
  }

  return {
    config: cfg,
    grossToday,
    netToday,
    grossWait,
    netWait,
    netDifference,
    isWaitAdvantageous,
    isRecommendationWait,
    recommendationHeadline,
    recommendationBadge,
    decisionFitScore,
    why,
    whyNot,
    thresholdMessage,
    explanationOfChange,
  };
}

/**
 * Creates a complete Phase 6 DecisionRecommendation for the Market Economics domain.
 */
export function getMarketDecisionRecommendation(
  assumedFuturePrice: number = 27,
  profile?: FarmProfile | null
): DecisionRecommendation {
  const calc = calculateMarketEconomics(assumedFuturePrice, profile);
  const crop = calc.config.cropName;

  return {
    id: 'decision-market-economics',
    question: `Should I sell my ${crop} lot today or wait 3 days?`,
    recommendation: calc.recommendationHeadline,
    recommendationType: calc.recommendationBadge,
    why: calc.why,
    whyNot: calc.whyNot,
    confidence: 72,
    confidenceNote: 'Demo scenario estimate. Assumes typical local wholesale market arrivals and standard crate storage conditions.',
    uncertainty: 'Price movement and quality loss are uncertain. This is a scenario comparison, not a price prediction or market warranty.',
    whatWouldChange: [
      `If expected price falls below ₹26/kg (at which point selling today becomes safer)`,
      'If daytime temperature exceeds 35°C, accelerating perishable soft-rot risk',
      'If you have urgent cash requirements for farm labor or family expenses today',
      'If a local aggregator or farmgate buyer offers a premium cash deal today'
    ],
    nextAction: 'Check today’s local commission agent buyer rate and inspect crate firmness before locking your choice.',
    nextActionLabel: 'Review Local Buyer Rate',
    nextActionType: 'view_market',
    decisionFit: calc.decisionFitScore,
    source: 'manual',
    isPreview: true,
    hasEnoughContext: true,
    context: [
      { label: 'Crop Lot', value: `${crop} (480 kg)` },
      { label: 'Today Gate Price', value: `₹${calc.config.currentPrice}/kg` },
      { label: 'Assumed Future', value: `₹${calc.config.futurePrice}/kg (3 days)` },
      { label: 'Storage Expense', value: `₹${calc.config.storageCostWait}` },
      { label: 'Cash Availability', value: calc.isRecommendationWait ? '3-Day Deferral' : 'Immediate Cash' }
    ],
    options: [
      {
        name: 'Sell Today',
        waterUsage: '0L',
        cost: `₹${calc.config.handlingCostToday} handling`,
        risk: 'Low',
        isSelected: !calc.isRecommendationWait,
        impact: `Net return: ₹${calc.netToday.toLocaleString()} • Immediate cash • Zero spoilage risk`
      },
      {
        name: 'Wait 3 Days',
        waterUsage: '0L',
        cost: `₹${calc.config.storageCostWait} storage`,
        risk: calc.config.qualityLossRiskWait,
        isSelected: calc.isRecommendationWait,
        impact: `Net return: ₹${calc.netWait.toLocaleString()} • ${calc.netDifference >= 0 ? '+' : ''}₹${calc.netDifference.toLocaleString()} • Delayed liquidity`
      }
    ]
  };
}
