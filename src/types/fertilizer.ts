export type FertilizerNutrientType =
  | 'Nitrogen'
  | 'Phosphorus'
  | 'Potassium'
  | 'Zinc'
  | 'Boron'
  | 'Calcium-Sulphur'
  | 'Balanced NPK';

export type FertilizerApplicationStatus = 'APPLY NOW' | 'WAIT';

export interface VerifiedFertilizerPoP {
  id: string;
  crop: string;
  nutrientType: FertilizerNutrientType;
  nutrientConcern: string;
  allowedGrowthStages: string[];
  fertilizerName: string;
  dosagePerAcreKg: number;
  dosagePerAcreText: string;
  applicationMethod: string;
  soilSafetyCondition: string;
  weatherSafetyCondition: string;
  sourceAuthority: string;
  citationUrl?: string;
  whyText: string;
}

export interface FertilizerSuggestion {
  isRelevant: boolean;
  message?: string;
  problem: string;
  suggestedFertilizer: string;
  why: string;
  dosagePerAcreKg: number;
  farmAcreage: number;
  totalFarmAmountKg: number;
  applicationStatus: FertilizerApplicationStatus;
  reason: string;
  sourceAuthority: string;
  citationUrl?: string;
  voiceExplanation: string;
  details: {
    method: string;
    stage: string;
    soilCondition: string;
    weatherCondition: string;
  };
}
