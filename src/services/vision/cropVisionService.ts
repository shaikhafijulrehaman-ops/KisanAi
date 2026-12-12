import { ActiveFarmContext, Language } from '../../types';
import { evaluateImageQuality, ImageQualityAssessment } from './imageQuality';
import {
  CROP_DISPLAY_NAMES,
  CONFIDENCE_BAND_LABELS,
  QUALITY_ERROR_MESSAGES,
  getLocalizedVisionEntry,
} from './visionTranslations';
import {
  ModelPrediction,
  runMobileNetV3Inference,
  scopeModelPrediction,
  warmUpMobileNetSession,
} from './onnxModelService';
import {
  executeGeminiLeafVisualInspection,
  executeGeminiVisionReasoning,
} from '../ai/geminiVisionService';
import { storeUploadedCropPhoto } from './cropPhotoStore';
import { FertilizerSuggestion } from '../../types/fertilizer';
import { evaluateFertilizerSuggestion } from '../fertilizer/fertilizerService';
import { identifyPlantFromImage } from './plantIdentificationService';
import {
  PlantIdentificationSummary,
  resolveCropRegistryEntry,
} from './cropIdentityRegistry';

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
  modelBadge: string;
  inferenceMode?: string;
  analysisDurationMs?: number;
  reasoningSource?: 'GEMINI_AI' | 'EXPERT_RULES_FALLBACK';
  fertilizerSuggestion?: FertilizerSuggestion;
  plantIdentification?: PlantIdentificationSummary;
  requiresPlantConfirmation?: boolean;
}

// Strictly unsupported priority crops for MobileNetV3-Small disease classification
export const UNSUPPORTED_CROPS = ['Cotton', 'Groundnut', 'Chilli'];

/**
 * Normalizes user/profile crop names to canonical vision taxonomy crop names.
 */
export function normalizeCropName(rawCropName: string): string {
  const entry = resolveCropRegistryEntry(rawCropName);
  if (entry) return entry.canonicalCrop;
  const c = (rawCropName || '').toLowerCase().trim();
  if (c.includes('tomato') || c.includes('తమ') || c.includes('टमाटर')) return 'Tomato';
  if (c.includes('rice') || c.includes('paddy') || c.includes('వరి') || c.includes('धान') || c.includes('நெல்')) return 'Rice/Paddy';
  if (c.includes('maize') || c.includes('corn') || c.includes('మొక్కజొన్న') || c.includes('मक्का')) return 'Maize';
  if (c.includes('cotton') || c.includes('ప్రత్తి') || c.includes('కపాస్') || c.includes('कपास')) return 'Cotton';
  if (c.includes('groundnut') || c.includes('peanut') || c.includes('వేరుశనగ') || c.includes('मूंगफली')) return 'Groundnut';
  if (c.includes('chilli') || c.includes('pepper') || c.includes('మిర్చి') || c.includes('मिर्च')) return 'Chilli';
  return rawCropName || 'Tomato';
}

export interface AnalyzeCropOptions {
  skipPlantNetVerification?: boolean;
  bypassMismatchLock?: boolean;
  forceReanalyze?: boolean;
  signal?: AbortSignal;
  geminiAwaitMs?: number;
  onGeminiEnhanced?: (enhancedResult: CropVisionAnalysisResult) => void;
}

/**
 * Executes complete production crop image analysis pipeline:
 * 1. Image quality validation
 * 2. PlantNet species identification
 * 3. Selected crop vs detected plant comparison
 * 4. Supported-model verification (never fake Cotton/Groundnut/Indian Chilli disease classes)
 * 5. MobileNetV3-Small ONNX disease classification
 * 6. Confidence & uncertainty gating
 * 7. Second-stage agronomic reasoning + Fertilizer PoP safety check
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
  },
  options: AnalyzeCropOptions = {}
): Promise<CropVisionAnalysisResult> {
  const tStart = Date.now();
  const language: Language = languageOverride || context.language || 'te';
  const rawActiveCrop = context.cropName || 'Tomato';
  const activeCrop = normalizeCropName(rawActiveCrop);
  const timestamp = new Date().toISOString();
  const MODEL_BADGE = 'PlantNet Species Guard + MobileNetV3-Small (PlantVillage + Paddy Doctor)';

  // 1. Image Quality Pre-flight Check + Pre-warm ONNX session concurrently
  const [quality] = await Promise.all([
    evaluateImageQuality(source),
    forcedPrediction ? Promise.resolve(false) : warmUpMobileNetSession(),
  ]);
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
      confidenceDisplay: CONFIDENCE_BAND_LABELS[language]?.low || 'Low Confidence',
      visualStatusLabel: 'Quality Check Failed',
      visibleSigns: [],
      whatItMayIndicate: '',
      whatToCheck: '',
      safeNextStep: errorMsg || 'Please retake photo in good daylight.',
      whyMatters: '',
      differentialCandidates: [],
      requiresAdditionalAngle: true,
      imageQuality: quality,
      disclaimer: CONFIDENCE_BAND_LABELS[language]?.disclaimer || 'Visual observation only',
      modelBadge: MODEL_BADGE,
    };
  }

  // 2 & 3. Run PlantNet species verification + raw MobileNetV3-Small ONNX IN PARALLEL
  let plantIdentification: PlantIdentificationSummary | undefined;
  let targetCropForModel = activeCrop;
  let rawMlPromise: Promise<ModelPrediction> | null = null;

  if (!forcedPrediction) {
    rawMlPromise = runMobileNetV3Inference(source);
  }

  if (!forcedPrediction && !options.skipPlantNetVerification) {
    plantIdentification = await identifyPlantFromImage({
      source,
      selectedCrop: activeCrop,
      organ: 'leaf',
      lang: 'en',
      forceReanalyze: options.forceReanalyze,
      signal: options.signal,
    });

    // High-confidence mismatch -> HALT disease model immediately!
    if (plantIdentification.status === 'HIGH_CONFIDENCE_MISMATCH' && !options.bypassMismatchLock) {
      return {
        source: 'CROP_IMAGE',
        timestamp,
        isValid: true,
        isUnsupportedCrop: false,
        hasCropConflict: true,
        conflictingCropName: plantIdentification.detectedCrop || plantIdentification.bestMatchCommonName || 'Other plant',
        detectedCrop: plantIdentification.detectedCrop || plantIdentification.bestMatchCommonName || 'Other plant',
        activeCrop,
        predictedClass: 'crop_mismatch',
        conditionType: 'HEALTHY',
        confidencePolicyVersion: '1.0.0-application-policy',
        confidenceScore: plantIdentification.confidenceScore,
        confidenceBand: 'HIGH',
        confidenceDisplay: `${Math.round(plantIdentification.confidenceScore * 100)}% PlantNet Match`,
        visualStatusLabel: plantIdentification.headline,
        visibleSigns: [
          `PlantNet identified: ${plantIdentification.bestMatchCommonName || plantIdentification.bestMatchScientificName} (${plantIdentification.bestMatchScientificName || 'Unknown species'})`,
        ],
        whatItMayIndicate: plantIdentification.message,
        whatToCheck: `Verify that the uploaded photograph actually belongs to your ${activeCrop} plot.`,
        safeNextStep: plantIdentification.message,
        whyMatters: 'Running disease analysis for the wrong crop produces misleading recommendations.',
        differentialCandidates: [],
        requiresAdditionalAngle: false,
        imageQuality: quality,
        disclaimer: 'Species mismatch prevented false disease diagnosis.',
        modelBadge: MODEL_BADGE,
        plantIdentification,
      };
    }

    // Non-plant, multiple-plant, unknown, or low-confidence plant -> ask farmer before disease analysis
    if (
      (plantIdentification.status === 'NON_PLANT_IMAGE' ||
        plantIdentification.status === 'UNKNOWN_PLANT' ||
        plantIdentification.status === 'MULTIPLE_PLANTS' ||
        plantIdentification.status === 'LOW_CONFIDENCE') &&
      !options.bypassMismatchLock
    ) {
      return {
        source: 'CROP_IMAGE',
        timestamp,
        isValid: false,
        errorKey: plantIdentification.status === 'NON_PLANT_IMAGE' ? 'non-plant' : 'low-plant-confidence',
        errorReason: plantIdentification.message,
        isUnsupportedCrop: false,
        hasCropConflict: false,
        detectedCrop: plantIdentification.detectedCrop || activeCrop,
        activeCrop,
        predictedClass: 'plant_unconfirmed',
        conditionType: 'HEALTHY',
        confidencePolicyVersion: '1.0.0-application-policy',
        confidenceScore: plantIdentification.confidenceScore,
        confidenceBand: 'LOW',
        confidenceDisplay: CONFIDENCE_BAND_LABELS[language]?.low || 'Low Confidence',
        visualStatusLabel: plantIdentification.headline,
        visibleSigns: plantIdentification.bestMatchScientificName
          ? [`Top candidate: ${plantIdentification.bestMatchScientificName} (${Math.round(plantIdentification.confidenceScore * 100)}%)`]
          : [],
        whatItMayIndicate: plantIdentification.message,
        whatToCheck: 'Capture a focused photograph of a single healthy or symptomatic leaf.',
        safeNextStep: plantIdentification.message,
        whyMatters: 'Confirming the plant species first ensures crop-accurate health analysis.',
        differentialCandidates: [],
        requiresAdditionalAngle: true,
        imageQuality: quality,
        disclaimer: 'Visual observation paused pending clearer plant identification.',
        modelBadge: MODEL_BADGE,
        plantIdentification,
        requiresPlantConfirmation: true,
      };
    }

    // If farmer explicitly clicked "Analyze as detected crop", use detected crop
    if (options.bypassMismatchLock && plantIdentification.detectedCrop) {
      targetCropForModel = plantIdentification.detectedCrop;
    } else if (plantIdentification.status === 'CONFIRMED_MATCH' && plantIdentification.detectedCrop) {
      targetCropForModel = plantIdentification.detectedCrop;
    } else if (plantIdentification.status === 'UNSUPPORTED_CROP' && plantIdentification.detectedCrop) {
      targetCropForModel = plantIdentification.detectedCrop;
    }
  }

  // 3. Supported-Model Verification (Cotton, Groundnut, Indian Chilli -> never run disease model or use Bell Pepper proxy)
  const registryEntry = resolveCropRegistryEntry(targetCropForModel);
  const isTargetUnsupported =
    UNSUPPORTED_CROPS.includes(targetCropForModel) ||
    (registryEntry ? !registryEntry.diseaseModelSupported : false);

  if (isTargetUnsupported) {
    const cropDisplay = CROP_DISPLAY_NAMES[language]?.[targetCropForModel] || targetCropForModel;

    // When PlantNet positively verified this Groundnut/Cotton/Chilli plant in the browser,
    // use live Gemini 3.5 Flash multimodal vision for honest foliar inspection instead of blocking the farmer.
    if (
      !forcedPrediction &&
      typeof window !== 'undefined' &&
      (plantIdentification?.ok || options.bypassMismatchLock)
    ) {
      const visualAI = await executeGeminiLeafVisualInspection(
        targetCropForModel,
        source,
        language,
        {
          stage: context.stage,
          soilMoisture: context.soilMoisture,
          village: context.village,
          district: context.district,
          plantScientificName: plantIdentification?.bestMatchScientificName || null,
          plantNetScore: plantIdentification?.confidenceScore ?? null,
        }
      );

      if (visualAI) {
        const band: ConfidenceBand = visualAI.confidenceScore >= 0.8 ? 'HIGH' : visualAI.confidenceScore >= 0.6 ? 'MEDIUM' : 'LOW';
        const condType = visualAI.isHealthy ? 'HEALTHY' : 'DISEASE';
        const fertilizerSuggestion = evaluateFertilizerSuggestion({
          cropName: targetCropForModel,
          stage: context.stage || 'Active Growth',
          condition: visualAI.condition,
          symptoms: visualAI.visibleSigns,
          farmAcreage: parseFloat(context.area) || 2.5,
          soilMoisture: context.soilMoisture || 'Adequate',
          weather: {
            isRaining: context.weatherForecast?.condition?.toLowerCase().includes('rain') || false,
            tomorrowRainProb: context.weatherForecast?.rainProbability ?? 0,
            rainSumMm: 0,
          },
          language,
        });

        return {
          source: 'CROP_IMAGE',
          timestamp,
          isValid: true,
          isUnsupportedCrop: false,
          hasCropConflict: false,
          detectedCrop: targetCropForModel,
          activeCrop,
          predictedClass: visualAI.isHealthy ? 'gemini_visual_healthy' : 'gemini_visual_observation',
          conditionType: condType,
          confidencePolicyVersion: '1.0.0-application-policy',
          confidenceScore: visualAI.confidenceScore,
          confidenceBand: band,
          confidenceDisplay:
            CONFIDENCE_BAND_LABELS[language]?.[band.toLowerCase() as 'high' | 'medium' | 'low'] ||
            `${band} Visual Confidence`,
          visualStatusLabel: visualAI.condition,
          visibleSigns: visualAI.visibleSigns,
          whatItMayIndicate: visualAI.possibleMeaning,
          whatToCheck: visualAI.whatToCheck,
          safeNextStep: visualAI.nextAction,
          whyMatters: visualAI.why,
          differentialCandidates: [],
          requiresAdditionalAngle: band !== 'HIGH',
          uncertaintyPrompt: visualAI.uncertainty,
          imageQuality: quality,
          disclaimer: `PlantNet verified species + Gemini Vision observation (local MobileNetV3 classifier currently covers Tomato, Rice/Paddy & Maize; consult local KVK for lab confirmation).`,
          modelBadge: 'PlantNet Species Guard + Gemini 3.5 Flash Visual Observation',
          inferenceMode: 'GEMINI_VISION_OBSERVATION',
          analysisDurationMs: Date.now() - tStart,
          reasoningSource: 'GEMINI_AI',
          fertilizerSuggestion,
          plantIdentification,
        };
      }
    }

    const recognizedPrefix =
      plantIdentification?.ok && plantIdentification?.bestMatchScientificName
        ? `Plant recognized (${plantIdentification.bestMatchCommonName || cropDisplay} — ${plantIdentification.bestMatchScientificName}). `
        : '';
    const warningText = `${recognizedPrefix}Detailed disease classification for ${cropDisplay} is not yet supported. Please use KisanAI Voice or Text Copilot for verified agronomic guidance.`;

    return {
      source: 'CROP_IMAGE',
      timestamp,
      isValid: true,
      isUnsupportedCrop: true,
      hasCropConflict: false,
      detectedCrop: targetCropForModel,
      activeCrop,
      predictedClass: 'unsupported_crop',
      conditionType: 'HEALTHY',
      confidencePolicyVersion: '1.0.0-application-policy',
      confidenceScore: plantIdentification?.ok ? plantIdentification.confidenceScore || 0 : 0,
      confidenceBand: 'LOW',
      confidenceDisplay: CONFIDENCE_BAND_LABELS[language]?.low || 'Unsupported Disease Model',
      visualStatusLabel:
        plantIdentification?.ok && plantIdentification?.headline
          ? plantIdentification.headline
          : `Limited Model Support: ${cropDisplay}`,
      visibleSigns: [
        plantIdentification?.bestMatchScientificName
          ? `Species identified: ${plantIdentification.bestMatchScientificName} (${Math.round((plantIdentification.confidenceScore || 0) * 100)}%)`
          : `Visual disease model is not trained for ${cropDisplay}.`,
      ],
      whatItMayIndicate: 'MobileNetV3-Small disease classification currently covers only Tomato, Rice/Paddy, and Maize.',
      whatToCheck: 'Inspect field symptoms and ask KisanAI Voice Copilot for ICAR/KVK crop-specific advice.',
      safeNextStep: warningText,
      whyMatters: 'Refusing to guess on unsupported crops prevents false treatment advice.',
      differentialCandidates: [],
      requiresAdditionalAngle: false,
      imageQuality: quality,
      disclaimer: 'Plant recognition only; disease model not trained for this crop.',
      modelBadge: MODEL_BADGE,
      plantIdentification,
    };
  }

  // 4. MobileNetV3-Small Disease Classification (strictly for confirmed Tomato, Rice/Paddy, or Maize)
  let predictedClass = 'tomato_early_blight';
  let detectedCrop = targetCropForModel;
  let confidenceScore = 0.88;
  let rawDifferentials: { candidateClass: string; confidence: number }[] = [];
  let inferenceMode = 'DEMO_SCENARIO';

  if (forcedPrediction) {
    detectedCrop = normalizeCropName(forcedPrediction.crop);
    predictedClass = forcedPrediction.predictedClass;
    confidenceScore = forcedPrediction.confidence;
    rawDifferentials = forcedPrediction.differentials || [];
  } else {
    const rawPrediction = rawMlPromise
      ? await rawMlPromise
      : await runMobileNetV3Inference(source, targetCropForModel);
    const mlPrediction = scopeModelPrediction(rawPrediction, targetCropForModel);
    predictedClass = mlPrediction.predictedClass;
    detectedCrop = mlPrediction.detectedCrop;
    confidenceScore = mlPrediction.confidenceScore;
    rawDifferentials = mlPrediction.differentials;
    inferenceMode = mlPrediction.inferenceMode;
  }

  // 5. Crop Conflict Verification (if PlantNet unavailable & ML predicted another crop)
  const hasCropConflict =
    !options.bypassMismatchLock &&
    activeCrop !== detectedCrop &&
    !UNSUPPORTED_CROPS.includes(detectedCrop);

  // 6. Application Confidence-Policy Layer
  let confidenceBand: ConfidenceBand = 'HIGH';
  let requiresAdditionalAngle = false;
  let uncertaintyPrompt: string | undefined = undefined;

  if (confidenceScore >= 0.80) {
    confidenceBand = 'HIGH';
  } else if (confidenceScore >= 0.60) {
    confidenceBand = 'MEDIUM';
    requiresAdditionalAngle = true;
    uncertaintyPrompt =
      'Visible signs are subtle or at an early stage. Consider checking the underside of leaves for confirming symptoms.';
  } else {
    confidenceBand = 'LOW';
    requiresAdditionalAngle = true;
    uncertaintyPrompt =
      'Confidence is low. Please take a clearer photo, steady the camera, or capture the underside of the affected leaf.';
  }

  const confidenceDisplay =
    CONFIDENCE_BAND_LABELS[language]?.[confidenceBand.toLowerCase() as 'high' | 'medium' | 'low'] ||
    `${confidenceBand} Confidence`;
  const conditionType = predictedClass.includes('healthy') ? 'HEALTHY' : 'DISEASE';

  const localizedFallback = getLocalizedVisionEntry(predictedClass, detectedCrop, language);

  const differentialCandidates: DifferentialCandidate[] = rawDifferentials.map((d) => {
    const loc = getLocalizedVisionEntry(d.candidateClass, detectedCrop, language);
    return {
      candidateClass: d.candidateClass,
      localizedName: loc.displayName,
      confidenceScore: Math.round(d.confidence * 100) / 100,
    };
  });

  // 7. Kick off Gemini Second-Stage Reasoning non-blocking (never stall primary ML result!)
  const geminiPromise = executeGeminiVisionReasoning(
    predictedClass,
    detectedCrop,
    confidenceScore,
    rawDifferentials,
    language,
    {
      stage: context.stage,
      soilMoisture: context.soilMoisture,
      village: context.village,
      district: context.district,
      plantScientificName: plantIdentification?.bestMatchScientificName || null,
      plantNetScore: plantIdentification?.confidenceScore ?? null,
    },
    forcedPrediction ? undefined : source
  );

  // Build complete primary result immediately from MobileNetV3 + PlantNet + ICAR/KVK Knowledge Engine
  const buildFinalResult = (
    reasoning: Awaited<ReturnType<typeof executeGeminiVisionReasoning>> | null
  ): CropVisionAnalysisResult => {
    const condLabel = reasoning?.source === 'GEMINI_AI' ? reasoning.condition : localizedFallback.displayName;
    const signs =
      reasoning?.source === 'GEMINI_AI' && reasoning.observation
        ? [reasoning.observation]
        : localizedFallback.visibleSigns;
    const meaning =
      reasoning?.source === 'GEMINI_AI' && reasoning.possible_meaning
        ? reasoning.possible_meaning
        : localizedFallback.whatItMayIndicate;
    const check =
      reasoning?.source === 'GEMINI_AI' && reasoning.what_to_check
        ? reasoning.what_to_check
        : localizedFallback.whatToCheck;
    const nextStep =
      reasoning?.source === 'GEMINI_AI' && reasoning.next_action
        ? reasoning.next_action
        : localizedFallback.safeNextStep;
    const why =
      reasoning?.source === 'GEMINI_AI' && reasoning.why
        ? reasoning.why
        : localizedFallback.whyMatters;

    const fertilizerSuggestion = evaluateFertilizerSuggestion({
      cropName: detectedCrop,
      stage: context.stage || 'Active Growth',
      condition: condLabel,
      symptoms: signs,
      farmAcreage: parseFloat(context.area) || 2.5,
      soilMoisture: context.soilMoisture || 'Adequate',
      weather: {
        isRaining: context.weatherForecast?.condition?.toLowerCase().includes('rain') || false,
        tomorrowRainProb: context.weatherForecast?.rainProbability ?? 0,
        rainSumMm: 0,
      },
      language,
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
      visualStatusLabel: condLabel,
      visibleSigns: signs,
      whatItMayIndicate: meaning,
      whatToCheck: check,
      safeNextStep: nextStep,
      whyMatters: why,
      differentialCandidates,
      requiresAdditionalAngle,
      uncertaintyPrompt: reasoning?.uncertainty || uncertaintyPrompt,
      imageQuality: quality,
      disclaimer: CONFIDENCE_BAND_LABELS[language]?.disclaimer || 'Visual AI observation only',
      modelBadge: MODEL_BADGE,
      inferenceMode,
      analysisDurationMs: Date.now() - tStart,
      reasoningSource: reasoning?.source || 'EXPERT_RULES_FALLBACK',
      fertilizerSuggestion,
      plantIdentification,
    };
  };

  let primaryResult: CropVisionAnalysisResult;
  if (options.onGeminiEnhanced) {
    // Immediate return for UI; stream Gemini enhancement asynchronously in background
    primaryResult = buildFinalResult(null);
    geminiPromise
      .then((gem) => {
        if (gem.source === 'GEMINI_AI' && !options.signal?.aborted) {
          options.onGeminiEnhanced?.(buildFinalResult(gem));
        }
      })
      .catch(() => {});
  } else {
    const budgetMs = options.geminiAwaitMs ?? 2000;
    const settled =
      budgetMs > 0
        ? await Promise.race([
            geminiPromise,
            new Promise<null>((resolve) => setTimeout(() => resolve(null), budgetMs)),
          ])
        : null;
    primaryResult = buildFinalResult(settled);
  }

  // 8. Store Photo to Farmer Photo Store once primary result is ready
  try {
    storeUploadedCropPhoto({
      farmerId: 'farmer-active',
      crop: detectedCrop,
      imageUrl: typeof source === 'string' ? source : URL.createObjectURL(source),
      qualityStatus: 'Good',
      status: 'Analysis Ready',
      isHealthy: conditionType === 'HEALTHY',
      condition: primaryResult.visualStatusLabel,
      confidence: Math.round(confidenceScore * 100),
      confidenceBand: confidenceBand === 'HIGH' ? 'High' : confidenceBand === 'MEDIUM' ? 'Medium' : 'Low',
      uncertainty: primaryResult.uncertaintyPrompt || '',
      whatISee: primaryResult.visibleSigns.join('. '),
      whatItMayIndicate: primaryResult.whatItMayIndicate,
      whatToCheck: primaryResult.whatToCheck,
      recommendedNextAction: primaryResult.safeNextStep,
      sourceContext: plantIdentification?.bestMatchScientificName
        ? `PlantNet (${plantIdentification.bestMatchScientificName}) + MobileNetV3`
        : 'MobileNetV3 ONNX scan',
    });
  } catch (storeErr) {
    console.warn('Failed to persist photo in store:', storeErr);
  }

  return primaryResult;
}
