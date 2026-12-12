export interface InsurancePlan {
  id: string;
  name: string;
  badge?: string; // e.g. "Demo Plan" | "Illustrative Plan"
  suitableCrops: string[];
  baseCoveragePerAcre: number;
  ratePercent: number;
  durationMonths: number;
  seasonRecommendation?: string[]; // e.g. ['Rabi', 'Kharif', 'Annual']
  priorityForCrop?: string[]; // crop IDs where this is prioritized
  mainCoveredRisks: string[];
  details: {
    description: string;
    payoutTrigger: string;
    weatherParameters: string;
    inspectionType: string;
    settlementTimeline: string;
    deductible: string;
  };
}

export interface ComputedPlanView {
  id: string;
  name: string;
  isRecommended: boolean;
  suitableCrops: string[];
  monthlyPremium: number;
  formattedMonthly: string;
  planDuration: string;
  durationMonths: number;
  totalContribution: number;
  formattedTotal: string;
  coverageAmount: number;
  formattedCoverage: string;
  mainCoveredRisks: string[];
  details: InsurancePlan['details'];
  badge: string;
}
