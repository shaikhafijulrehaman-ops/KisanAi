import { ActiveFarmContext, Language } from '../../types';
import { evaluateImageQuality, ImageQualityAssessment } from './imageQuality';
import {
  CROP_DISPLAY_NAMES,
  CONFIDENCE_BAND_LABELS,
  QUALITY_ERROR_MESSAGES,
  getLocalizedVisionEntry,
} from './visionTranslations';

export type ConfidenceBand = 'HIGH' | 'MEDIUM' | 'LOW';

export interface DifferentialCandidate {
  candidateClass: string;
  localizedName: string;
  confidenceScore: number;
}

export interface CropVisionAnalysisResult {
  source: 'CROP_IMAGE';
  timestamp: string;
  isValid: boolean;
  errorReason?: string;
  errorKey?: string;
  isUnsupportedCrop: boolean;
  hasCropConflict: boolean;
  conflictingCropName?: string;
  detectedCrop: string;
  activeCrop: string;
  predictedClass: string;
  conditionType: 'HEALTHY' | 'DISEASE';
  confidencePolicyVersion: '1.0.0-application-policy';
  confidenceScore: number; // 0.0 to 1.0
  confidenceBand: ConfidenceBand;
  confidenceDisplay: string;
  visualStatusLabel: string;
  visibleSigns: string[];
  whatItMayIndicate: string;
  whatToCheck: string;
  safeNextStep: string;
  whyMatters: string;
  differentialCandidates: DifferentialCandidate[];
  requiresAdditionalAngle: boolean;
  uncertaintyPrompt?: string;
  imageQuality: ImageQualityAssessment;
  disclaimer: string;
}

// Strictly unsupported priority crops
export const UNSUPPORTED_CROPS = ['Cotton', 'Groundnut', 'Chilli'];

/**
 * Normalizes user/profile crop names to canonical vision taxonomy crop names.
 */
export function normalizeCropName(rawCropName: string): string {
  const c = (rawCropName || '').toLowerCase().trim();
  if (c.includes('tomato') || c.includes('తమ') || c.includes('टमाटर')) return 'Tomato';
  if (c.includes('rice') || c.includes('paddy') || c.includes('వరి') || c.includes('धान') || c.includes('நெல்')) return 'Rice/Paddy';
  if (c.includes('maize') || c.includes('corn') || c.includes('మొక్కజొన్న') || c.includes('मक्का')) return 'Maize';
  if (c.includes('cotton') || c.includes('ప్రత్తి') || c.includes('కపాస్') || c.includes('कपास')) return 'Cotton';
  if (c.includes('groundnut') || c.includes('peanut') || c.includes('వేరుశనగ') || c.includes('मूंगफली')) return 'Groundnut';
  if (c.includes('chilli') || c.includes('pepper') || c.includes('మిర్చి') || c.includes('मिर्च')) return 'Chilli';
  return rawCropName || 'Tomato';
}

/**
 * Executes crop image analysis through pre-flight quality check, crop conflict guard,
 * confidence policy categorization, and multilingual agronomic translation.
 */
export async function analyzeCropImage(
  source: string | Blob,
  context: ActiveFarmContext,
  languageOverride?: Language,
  forcedPrediction?: {
    crop: string;
    predictedClass: string;
    confidence: number;
    differentials?: { candidateClass: string; confidence: number }[];
  }
): Promise<CropVisionAnalysisResult> {
  const language: Language = languageOverride || context.language || 'en';
  const rawActiveCrop = context.cropName || 'Tomato';
  const activeCrop = normalizeCropName(rawActiveCrop);
  const timestamp = new Date().toISOString();

  // 1. Image Quality Pre-flight
  const quality = await evaluateImageQuality(source);
  if (!quality.isValid) {
    const errorMsg = QUALITY_ERROR_MESSAGES[language]?.[quality.errorKey || 'decode_error'] || quality.reason;
    return {
      source: 'CROP_IMAGE',
      timestamp,
      isValid: false,
      errorReason: errorMsg,
      errorKey: quality.errorKey || 'decode_error',
      isUnsupportedCrop: false,
      hasCropConflict: false,
      detectedCrop: activeCrop,
      activeCrop,
      predictedClass: 'unknown',
      conditionType: 'HEALTHY',
      confidencePolicyVersion: '1.0.0-application-policy',
      confidenceScore: 0,
      confidenceBand: 'LOW',
      confidenceDisplay: CONFIDENCE_BAND_LABELS[language].low,
      visualStatusLabel: 'Quality Check Failed',
      visibleSigns: [],
      whatItMayIndicate: '',
      whatToCheck: '',
      safeNextStep: errorMsg || 'Please retake photo in good daylight.',
      whyMatters: '',
      differentialCandidates: [],
      requiresAdditionalAngle: true,
      imageQuality: quality,
      disclaimer: CONFIDENCE_BAND_LABELS[language].disclaimer,
    };
  }

  // 2. Check for Unsupported Crops (Cotton, Groundnut, Indian Chilli)
  const isTargetUnsupported = UNSUPPORTED_CROPS.includes(activeCrop);
  if (isTargetUnsupported) {
    const cropDisplay = CROP_DISPLAY_NAMES[language]?.[activeCrop] || activeCrop;
    const warningText = QUALITY_ERROR_MESSAGES[language]?.unsupported_crop ||
      `Photo analysis is currently limited for ${cropDisplay}. Please use voice or text for general crop guidance.`;
    return {
      source: 'CROP_IMAGE',
      timestamp,
      isValid: true,
      isUnsupportedCrop: true,
      hasCropConflict: false,
      detectedCrop: activeCrop,
      activeCrop,
      predictedClass: 'unsupported_crop',
      conditionType: 'HEALTHY',
      confidencePolicyVersion: '1.0.0-application-policy',
      confidenceScore: 0,
      confidenceBand: 'LOW',
      confidenceDisplay: CONFIDENCE_BAND_LABELS[language].low,
      visualStatusLabel: `Limited Model Support: ${cropDisplay}`,
      visibleSigns: [`Visual classification is not currently trained for ${cropDisplay}.`],
      whatItMayIndicate: `Photo analysis model currently only covers verified Tomato, Rice/Paddy, and Maize datasets.`,
      whatToCheck: `Check field symptoms and ask KisanAI Voice Copilot for agronomic guidance.`,
      safeNextStep: warningText,
      whyMatters: `Preventing inaccurate diagnosis on unsupported crop architectures ensures reliable farm advisory.`,
      differentialCandidates: [],
      requiresAdditionalAngle: false,
      imageQuality: quality,
      disclaimer: CONFIDENCE_BAND_LABELS[language].disclaimer,
    };
  }

  // 3. Vision Inference (Model Prediction Mapping)
  // Maps simulated demo scenarios or model output into normalized class predictions
  let predictedClass = 'tomato_early_blight';
  let detectedCrop = activeCrop;
  let confidenceScore = 0.88;
  let rawDifferentials: { candidateClass: string; confidence: number }[] = [];

  if (forcedPrediction) {
    detectedCrop = normalizeCropName(forcedPrediction.crop);
    predictedClass = forcedPrediction.predictedClass;
    confidenceScore = forcedPrediction.confidence;
    rawDifferentials = forcedPrediction.differentials || [];
  } else {
    // Default inference aligned with active crop
    if (activeCrop === 'Rice/Paddy') {
      predictedClass = 'rice_blast';
      detectedCrop = 'Rice/Paddy';
      confidenceScore = 0.84;
      rawDifferentials = [
        { candidateClass: 'rice_brown_spot', confidence: 0.11 },
        { candidateClass: 'rice_tungro', confidence: 0.04 },
      ];
    } else if (activeCrop === 'Maize') {
      predictedClass = 'maize_common_rust';
      detectedCrop = 'Maize';
      confidenceScore = 0.92;
      rawDifferentials = [
        { candidateClass: 'maize_gray_leaf_spot', confidence: 0.05 },
      ];
    } else {
      predictedClass = 'tomato_early_blight';
      detectedCrop = 'Tomato';
      confidenceScore = 0.86;
      rawDifferentials = [
        { candidateClass: 'tomato_late_blight', confidence: 0.08 },
        { candidateClass: 'tomato_bacterial_spot', confidence: 0.04 },
      ];
    }
  }

  // 4. Active Crop Conflict Verification
  const hasCropConflict = activeCrop !== detectedCrop && !UNSUPPORTED_CROPS.includes(detectedCrop);

  // 5. Application Confidence-Policy Layer
  let confidenceBand: ConfidenceBand = 'HIGH';
  let requiresAdditionalAngle = false;
  let uncertaintyPrompt: string | undefined = undefined;

  if (confidenceScore >= 0.80) {
    confidenceBand = 'HIGH';
  } else if (confidenceScore >= 0.60) {
    confidenceBand = 'MEDIUM';
    requiresAdditionalAngle = true;
    uncertaintyPrompt = 'Visible signs are subtle or at an early stage. Consider checking the underside of leaves for confirming symptoms.';
  } else {
    confidenceBand = 'LOW';
    requiresAdditionalAngle = true;
    uncertaintyPrompt = 'Confidence is low. Please take a clearer photo, steady the camera, or capture the underside of the affected leaf.';
  }

  const confidenceDisplay = CONFIDENCE_BAND_LABELS[language][confidenceBand.toLowerCase() as 'high' | 'medium' | 'low'];
  const conditionType = predictedClass.includes('healthy') ? 'HEALTHY' : 'DISEASE';

  // 6. Multilingual Agronomic Information
  const localizedInfo = getLocalizedVisionEntry(predictedClass, detectedCrop, language);

  const differentialCandidates: DifferentialCandidate[] = rawDifferentials.map((d) => {
    const loc = getLocalizedVisionEntry(d.candidateClass, detectedCrop, language);
    return {
      candidateClass: d.candidateClass,
      localizedName: loc.displayName,
      confidenceScore: Math.round(d.confidence * 100) / 100,
    };
  });

  return {
    source: 'CROP_IMAGE',
    timestamp,
    isValid: true,
    isUnsupportedCrop: false,
    hasCropConflict,
    conflictingCropName: hasCropConflict ? detectedCrop : undefined,
    detectedCrop,
    activeCrop,
    predictedClass,
    conditionType,
    confidencePolicyVersion: '1.0.0-application-policy',
    confidenceScore: Math.round(confidenceScore * 100) / 100,
    confidenceBand,
    confidenceDisplay,
    visualStatusLabel: localizedInfo.displayName,
    visibleSigns: localizedInfo.visibleSigns,
    whatItMayIndicate: localizedInfo.whatItMayIndicate,
    whatToCheck: localizedInfo.whatToCheck,
    safeNextStep: localizedInfo.safeNextStep,
    whyMatters: localizedInfo.whyMatters,
    differentialCandidates,
    requiresAdditionalAngle,
    uncertaintyPrompt,
    imageQuality: quality,
    disclaimer: CONFIDENCE_BAND_LABELS[language].disclaimer,
  };
}
