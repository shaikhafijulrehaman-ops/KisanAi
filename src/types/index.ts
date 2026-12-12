import { FarmerListing, CustomerOrder } from './marketplace';
import { FertilizerSuggestion } from './fertilizer';

export type Language = 'te' | 'hi' | 'en' | 'ta' | 'kn' | 'mr';

export interface LanguageOption {
  code: Language;
  label: string;
  nativeName: string;
}

export type Theme = 'dark' | 'light';

export interface FarmPlanItem {
  id: string;
  category: 'do-now' | 'consider-later' | 'monitor';
  title: string;
  reason: string;
  iconType: string;
  actionText?: string;
  badge: string;
}

export interface SimulationOption {
  id: string;
  name: string;
  waterUsage: string;
  cost: string;
  rainOpportunity: string;
  risk: 'Low' | 'Medium' | 'High';
  isRecommended?: boolean;
  estimatedEffect?: string;
  mainTradeOff?: string;
  score?: number;
}

/* Phase 2 Onboarding & Profile Models */
export interface FarmerInfo {
  name: string;
  village: string;
  mandal?: string;
  district: string;
  state: string;
  pincode?: string;
  gramPanchayat?: string;
  farmLocation?: string;
  coordinates?: { lat: number; lng: number };
  locationLabel?: string;
  language: Language;
}

export interface FarmBasics {
  area: string;
  areaUnit: 'Acre' | 'Hectare';
  irrigationSource: string;
  landType: string;
}

export interface CropInfo {
  name: string;
  variety: string;
  sowingDate: string;
  stage: string;
  irrigationFrequency: string;
}

export interface OptionalConditions {
  soilType: string;
  soilMoisture: string;
  lastIrrigation: string;
}

export interface FarmProfile {
  farmer: FarmerInfo;
  farm: FarmBasics;
  crop: CropInfo;
  conditions: OptionalConditions;
}

export type OnboardingStep =
  | 'language'
  | 'farmer'
  | 'farm'
  | 'crop'
  | 'irrigation'
  | 'conditions'
  | 'review'
  | 'created';

/* Phase 4 Voice-First Copilot Models */
export type VoiceState =
  | 'IDLE'
  | 'REQUESTING_PERMISSION'
  | 'LISTENING'
  | 'PROCESSING'
  | 'ANSWERING'
  | 'RESPONDING'
  | 'SPEAKING'
  | 'ERROR'
  | 'PERMISSION_DENIED'
  | 'NO_MIC'
  | 'UNSUPPORTED'
  | 'TIMEOUT'
  | 'NETWORK_ERROR'
  | 'API_ERROR';

export type AppIntent =
  | 'WHAT_TO_DO_NOW'
  | 'CHECK_WATER'
  | 'CROP_HEALTH'
  | 'CROP_PROBLEM'
  | 'WHY_RECOMMENDATION'
  | 'WEATHER'
  | 'MARKET'
  | 'SELL_PRODUCE'
  | 'MY_STOCK'
  | 'MY_SALES'
  | 'STORE'
  | 'ORDER'
  | 'FARM_MEMORY'
  | 'CROP_GROWTH'
  | 'CROP_DURATION'
  | 'DAYS_TO_HARVEST'
  | 'HARVEST_TIMING'
  | 'WHAT_DID_YOU_OBSERVE'
  | 'SHOW_LATEST_OBSERVATION'
  | 'EXPLAIN_MY_PHOTO'
  | 'FOLLOW_UP_ON_PREVIOUS_ANSWER'
  | 'CLARIFY_PREVIOUS_RESULT'
  | 'WHAT_DID_I_DO'
  | 'WHAT_DID_I_WATER'
  | 'LAST_ACTION'
  | 'LAST_OBSERVATION'
  | 'GENERAL_CONVERSATION'
  | 'GENERAL_FARM_QUESTION'
  | 'UNKNOWN';

export type VoiceIntent =
  | 'watering'
  | 'crop_health'
  | 'market'
  | 'weather'
  | 'general'
  | 'unknown'
  | AppIntent;

export type SoilMoistureSource = 'SENSOR' | 'FARMER_INPUT' | 'FARM_MEMORY' | 'VISUAL_INFERENCE' | 'UNKNOWN';
export type SoilMoistureLevel = 'ADEQUATE' | 'MODERATE' | 'DRY' | 'WET' | 'UNKNOWN';
export type WaterDecisionState = 'WATER_NOW' | 'WAIT' | 'MONITOR' | 'UNKNOWN';

export interface AuthoritativeCitation {
  institution: string;
  title: string;
  urlOrReference: string;
  summary?: string;
}

export interface WaterDecision {
  waterStatus?: SoilMoistureLevel;
  waterStatusSource?: SoilMoistureSource;
  nextWater?: WaterDecisionState;
  waterReason?: string;
  weatherContext?: string;
  isRainExpected?: boolean;
  weatherVerified?: boolean;
  state?: WaterDecisionState;
  urgency?: WaterDecisionState;
  soilMoistureStatus?: string;
  soilMoistureSource?: SoilMoistureSource;
  rainfallSignal?: string;
  reason?: string;
  action?: string;
}

export interface VoiceDecision {
  shortAnswer: string;
  decisionType: 'wait' | 'act' | 'monitor' | 'info';
  why: string;
  whyNot?: string;
  nextStep: string;
  confidence: string;
  uncertainty?: string;
  whatWouldChange?: string[];
  suggestedIntents?: AppIntent[];
  waterDecision?: WaterDecision;
  authoritativeGuidance?: AuthoritativeCitation;
  answerTrace?: AnswerTrace;
}

export interface AnswerTrace {
  query?: string;
  resolvedTopic?: string;
  resolvedSubtopic?: string;
  questionType?: string;
  contextUsed?: string[];
  knowledgeEntryUsed?: string;
  previousTurnUsed: boolean;
  reasonForReuse?: string;
  pipelineStage?: string;
  conceptMatched?: string | null;
  cropDetected?: string;
  sourceConfidence?: string;
}

export interface VoiceInteraction {
  id: string;
  question: string;
  intent: VoiceIntent;
  spokenResponse: string;
  decision: VoiceDecision;
  timestamp: string;
  trace?: AnswerTrace;
}

export type MessageAnalysisStatus =
  | 'UPLOADED'
  | 'ANALYZING'
  | 'ANALYZED'
  | 'LOW_CONFIDENCE'
  | 'UNSUPPORTED'
  | 'FAILED';

export interface ConversationMessage {
  id: string;
  type: 'TEXT' | 'IMAGE';
  sender: 'FARMER' | 'COPILOT';
  text?: string;
  imageUrl?: string;
  timestamp: string;
  cropContext?: string;
  analysisStatus?: MessageAnalysisStatus;
  observation?: CropObservation;
}

/* Phase 5 Crop Health & Follow-up Models */
export type CropSeverity = 'Low' | 'Moderate' | 'High';

export interface CropObservation {
  id: string;
  timestamp: string;
  timeLabel: string;
  imageUrl: string;
  crop: string;
  condition: string;
  confidence: number;
  severity: CropSeverity;
  symptoms: string[];
  nextStep: string;
  whyMatters: string;
  confidenceBand?: 'HIGH' | 'MEDIUM' | 'LOW';
  visualStatusLabel?: string;
  whatItMayIndicate?: string;
  whatToCheck?: string;
  differentialCandidates?: { candidateClass: string; localizedName: string; confidenceScore: number }[];
  uncertaintyPrompt?: string;
  requiresAdditionalAngle?: boolean;
  waterDecision?: WaterDecision;
  authoritativeGuidance?: AuthoritativeCitation;
  modelBadge?: string;
  inferenceMode?: string;
  reasoningSource?: string;
  fertilizerSuggestion?: FertilizerSuggestion;
  plantIdentification?: {
    status: string;
    scientificName: string | null;
    commonName: string | null;
    family: string | null;
    score: number;
    predictedOrgan: string | null;
    apiVersion: string | null;
    remainingRequests: number | null;
    headline: string;
    message: string;
  };
  annotationBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
    label: string;
  };
}

export type ComparisonStatus = 'improving' | 'stable' | 'worsening';

export interface SymptomMetric {
  name: string;
  previousLevel: 'Low' | 'Moderate' | 'High';
  todayLevel: 'Low' | 'Moderate' | 'High';
}

export interface CropComparisonResult {
  status: ComparisonStatus;
  headline: string;
  summary: string;
  metrics: SymptomMetric[];
  nextStep: string;
}

/* Phase 6 Explainable Decision Engine Models */
export type DecisionState =
  | 'WAIT'
  | 'DO_NOW'
  | 'CONSIDER'
  | 'MONITOR'
  | 'CHECK'
  | 'NO_ACTION';

export interface DecisionOption {
  name: string;
  waterUsage?: string;
  cost?: string;
  risk: 'Low' | 'Moderate' | 'High';
  isSelected: boolean;
  impact: string;
}

export interface DecisionContextItem {
  label: string;
  value: string;
  icon?: string;
}

export interface DecisionRecommendation {
  id: string;
  question: string;
  recommendation: string;
  recommendationType: DecisionState;
  why: string;
  whyNot: string;
  confidence: number;
  confidenceNote: string;
  uncertainty: string;
  whatWouldChange: string[];
  nextAction: string;
  nextActionLabel: string;
  nextActionType?: 'check_crop' | 'review_irrigation' | 'view_market' | 'update_context';
  context: DecisionContextItem[];
  options?: DecisionOption[];
  decisionFit?: number;
  source: 'profile' | 'voice' | 'crop_scan' | 'manual';
  isPreview: boolean;
  hasEnoughContext: boolean;
}

/* Phase 7 What-If Decision Simulator Models */
export type SimulationScenarioId = 'irrigation' | 'crop_monitoring' | 'market';

export interface SimulationMetricComparison {
  label: string;
  unit?: string;
  optionAValue: string | number;
  optionBValue: string | number;
  displayDifference: string;
  favoredOptionId: 'A' | 'B' | 'EQUAL';
  direction: 'lower_is_better' | 'higher_is_better' | 'neutral';
}

export interface SimulationOptionDetail {
  id: 'A' | 'B';
  name: string;
  tagline: string;
  cost: string;
  costNumeric: number;
  waterImpact: string;
  waterImpactNumeric: number; // liters or arbitrary units
  riskLevel: 'Low' | 'Moderate' | 'High';
  riskScore: number; // 1-10
  benefitScore: number; // 1-10
  expectedOutcome: string;
  mainTradeOff: string;
  calculatedScore: number; // Composite score
}

export interface SimulationScenario {
  id: SimulationScenarioId;
  title: string;
  shortTitle: string;
  question: string;
  category: 'water' | 'health' | 'market';
  icon: string;
  contextSummary: string;
  optionA: SimulationOptionDetail;
  optionB: SimulationOptionDetail;
  metrics: SimulationMetricComparison[];
  recommendedOptionId: 'A' | 'B';
  recommendationTitle: string;
  recommendationBadge: 'WAIT' | 'DO_NOW' | 'MONITOR';
  whyRecommend: string;
  whyNotAlternative: string;
  confidence: number;
  confidenceNote: string;
  uncertainty: string;
  whatWouldChange: string[];
  counterfactual: {
    ignoredConsequences: string[];
    followedBenefits: string[];
  };
}

export interface SimulationHistoryItem {
  id: string;
  timestamp: string;
  scenarioId: SimulationScenarioId;
  scenarioTitle: string;
  selectedOptionId: 'A' | 'B';
  selectedOptionName: string;
  recommendedOptionId: 'A' | 'B';
  recommendedOptionName: string;
  alignedWithAI: boolean;
}

/* Phase 8 & 9 & Marketplace Farm Memory & Decision Timeline Models */
export type MemoryEventType =
  | 'OBSERVATION'
  | 'DECISION'
  | 'SIMULATION'
  | 'ACTION'
  | 'FOLLOW_UP'
  | 'OUTCOME'
  | 'HARVEST_OPPORTUNITY'
  | 'LISTING_PERMISSION'
  | 'LISTING_PUBLISHED'
  | 'SALE';

export * from './marketplace';

export interface FarmerAction {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'completed';
  completedAt?: string;
  targetDecisionId?: string;
}

export interface FarmMemoryEvent {
  id: string;
  timestamp: string; // ISO or human-readable
  dateGroup: 'TODAY' | 'YESTERDAY' | 'THIS_WEEK';
  timeLabel: string;
  type: MemoryEventType;
  title: string;
  summary: string;
  crop: string;
  source: 'camera' | 'copilot' | 'simulator' | 'farmer' | 'system';
  relatedObservationId?: string;
  relatedDecisionId?: string;
  relatedSimulationId?: string;
  farmerAction?: FarmerAction;
  outcome?: {
    status: 'improving' | 'stable' | 'worsening';
    headline: string;
    details: string;
    cautiousNote: string;
  };
  confidence?: number;
  severity?: 'Low' | 'Moderate' | 'High';
  badge?: string;
  metadata?: Record<string, string | number | boolean>;
}

export interface MemorySummary {
  periodLabel: string;
  observationCount: number;
  decisionCount: number;
  actionCompletedCount: number;
  followUpCount: number;
  currentTrend: 'improving' | 'stable' | 'monitoring';
  farmStoryHeadline: string;
  farmStorySummary: string;
}

export interface ActiveFarmContext {
  farmerName: string;
  village: string;
  district: string;
  state: string;
  cropName: string;
  variety: string;
  stage: string;
  sowingDate?: string;
  area: string;
  areaUnit: string;
  irrigationSource: string;
  soilType: string;
  soilMoisture: string;
  soilMoistureSource?: SoilMoistureSource;
  lastIrrigation: string;
  weatherForecast?: {
    isLiveVerified: boolean;
    condition: string;
    rainExpected: boolean;
    rainProbability?: number;
    temperatureC?: number;
  };
  latestObservation?: CropObservation;
  latestImageMessage?: ConversationMessage;
  recentImageObservations?: CropObservation[];
  latestUserQuestion?: string;
  latestIntent?: AppIntent;
  latestDecision?: DecisionRecommendation | VoiceDecision;
  latestAction?: string;
  conversationHistory?: ConversationMessage[];
  currentDecision?: DecisionRecommendation;
  currentListing?: FarmerListing;
  availableStockKg: number;
  soldStockKg: number;
  recentOrders: CustomerOrder[];
  language: Language;
}

