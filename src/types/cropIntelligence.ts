import { CropObservation } from './index';

export type FarmWorkType =
  | 'IRRIGATION'
  | 'PLOUGHING'
  | 'SOWING'
  | 'FERTILIZER'
  | 'SPRAY'
  | 'WEEDING'
  | 'INSPECTION'
  | 'HARVEST'
  | 'OTHER';

export interface FarmWorkItem {
  id: string;
  crop: string;
  activity: FarmWorkType;
  activityLabel: string;
  title: string;
  date: string; // ISO format: YYYY-MM-DD
  dateLabel: string; // e.g., "Yesterday morning", "24 Sep 2026"
  time?: string; // e.g. "7:30 AM"
  fieldArea?: string; // e.g. "Plot A (2 Acres)"
  quantityOrDuration?: string; // e.g. "2 hours via drip", "50 kg DAP"
  farmerNote?: string;
  source: 'Farmer Input' | 'Voice' | 'Image' | 'System';
  confirmedByFarmer: boolean;
}

export type ActionCategoryType =
  | 'HEALTH'
  | 'WATER'
  | 'PESTS'
  | 'WEATHER'
  | 'HARVEST';

export interface CropSpecificAction {
  id: string;
  crop: string;
  category: ActionCategoryType;
  categoryLabel: string;
  iconName: 'Sprout' | 'Droplets' | 'Bug' | 'CloudRain' | 'TrendingUp';
  statusBadge: string; // e.g. "WAIT", "CHECK", "MONITOR", "DO NOW"
  badgeVariant: 'urgent' | 'warning' | 'safe' | 'info';
  what: string;
  why: string;
  next: string;
  fullExplanation: {
    whatIsThis: string;
    whyShown: string;
    whatItMeans: string;
    whyItMatters: string;
    whatFarmerShouldDo: string;
  };
  metrics?: {
    label: string;
    value: string;
    trend?: string;
  }[];
  isDoNowPriority?: boolean;
}

export interface StoredCropPhoto {
  id: string;
  farmerId: string;
  crop: string;
  timestamp: string; // ISO
  dateLabel: string;
  imageUrl: string;
  qualityStatus: 'Good' | 'Fair' | 'Poor';
  status: 'Analysis Ready' | 'Processing';
  isHealthy: boolean;
  condition: string;
  confidence: number;
  confidenceBand: 'High' | 'Medium' | 'Low';
  uncertainty: string;
  detectedIssue?: string;
  whatISee: string;
  whatItMayIndicate: string;
  whatToCheck: string;
  recommendedNextAction: string;
  sourceContext: string;
  rawObservation?: CropObservation;
}

export interface ConsolidatedCropAnalysis {
  crop: string;
  totalPhotosCount: number;
  latestPhotoDate: string;
  currentCondition: string;
  observedChanges: string;
  mainConcern: string;
  whatToCheck: string;
  whatToDoNext: string;
  confidence: 'High' | 'Medium' | 'Low';
  uncertainty: string;
  isHealthy: boolean;
}

export interface PhotoComparison24h {
  crop: string;
  beforePhoto: StoredCropPhoto;
  nowPhoto: StoredCropPhoto;
  beforeDateLabel: string;
  nowDateLabel: string;
  changeStatus: 'Improved' | 'Similar' | 'More concern' | 'Change unclear';
  changeDetails: string;
  nextAction: string;
}
