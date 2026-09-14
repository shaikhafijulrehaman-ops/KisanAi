import {
  FarmProfile,
  ActiveFarmContext,
  CropObservation,
  DecisionRecommendation,
  VoiceDecision,
  FarmerListing,
  CustomerOrder,
  Language,
  SoilMoistureSource,
  ConversationMessage,
  AppIntent,
} from '../../types';

export interface BuildContextOptions {
  latestObservation?: CropObservation | null;
  latestImageMessage?: ConversationMessage | null;
  recentImageObservations?: CropObservation[];
  latestUserQuestion?: string;
  latestIntent?: AppIntent;
  latestDecision?: DecisionRecommendation | VoiceDecision | null;
  latestAction?: string;
  conversationHistory?: ConversationMessage[];
  currentDecision?: DecisionRecommendation | null;
  currentListing?: FarmerListing | null;
  availableStockKg?: number;
  soldStockKg?: number;
  recentOrders?: CustomerOrder[];
  language?: Language;
  sowingDate?: string;
  soilMoistureSource?: SoilMoistureSource;
  weatherForecast?: {
    isLiveVerified: boolean;
    condition: string;
    rainExpected: boolean;
    rainProbability?: number;
    temperatureC?: number;
  };
}

export function buildActiveFarmContext(
  profile: FarmProfile,
  options: BuildContextOptions = {}
): ActiveFarmContext {
  const farmerName = profile?.farmer?.name?.trim() || 'Farmer';
  const cropName = profile?.crop?.name?.trim() || 'Crop';
  const variety = profile?.crop?.variety?.trim() || 'Desi / Improved';
  const stage = profile?.crop?.stage?.trim() || 'Active Growth';
  const sowingDate = options.sowingDate || profile?.crop?.sowingDate || undefined;
  const area = profile?.farm?.area?.trim() || '1';
  const areaUnit = profile?.farm?.areaUnit || 'Acre';
  const village = profile?.farmer?.village?.trim() || 'Farm';
  const district = profile?.farmer?.district?.trim() || 'Local District';
  const state = profile?.farmer?.state?.trim() || 'Andhra Pradesh';
  const irrigationSource = profile?.farm?.irrigationSource || 'Borewell';
  const soilType = profile?.conditions?.soilType || 'Loamy';
  const soilMoisture = profile?.conditions?.soilMoisture || 'Adequate';
  const soilMoistureSource: SoilMoistureSource = options.soilMoistureSource ||
    (profile?.conditions?.soilMoisture ? 'FARMER_INPUT' : 'UNKNOWN');
  const lastIrrigation = profile?.conditions?.lastIrrigation || 'Recently';

  const listing = options.currentListing;
  const availableStockKg = options.availableStockKg ?? (listing?.availableStockKg ?? 0);
  const soldStockKg = options.soldStockKg ?? (listing?.soldStockKg ?? 0);
  const recentOrders = options.recentOrders ?? [];
  const language = options.language || profile?.farmer?.language || 'te';

  const latestObservation = options.latestObservation || undefined;
  const recentImageObservations = options.recentImageObservations ||
    (latestObservation ? [latestObservation] : []);

  return {
    farmerName,
    village,
    district,
    state,
    cropName,
    variety,
    stage,
    sowingDate,
    area,
    areaUnit,
    irrigationSource,
    soilType,
    soilMoisture,
    soilMoistureSource,
    lastIrrigation,
    weatherForecast: options.weatherForecast,
    latestObservation,
    latestImageMessage: options.latestImageMessage || undefined,
    recentImageObservations,
    latestUserQuestion: options.latestUserQuestion,
    latestIntent: options.latestIntent,
    latestDecision: options.latestDecision || undefined,
    latestAction: options.latestAction,
    conversationHistory: options.conversationHistory || [],
    currentDecision: options.currentDecision || undefined,
    currentListing: listing || undefined,
    availableStockKg,
    soldStockKg,
    recentOrders,
    language,
  };
}
