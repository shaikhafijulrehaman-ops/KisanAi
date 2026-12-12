import React, { useState, useEffect, useRef } from 'react';
import { X, Camera, History } from 'lucide-react';
import { FarmProfile, CropObservation, CropComparisonResult } from '../../types';
import {
  createInitialDemoObservation,
  DEMO_SCENARIOS,
  DemoScenario,
  SAMPLE_CROP_IMAGES,
} from './cropHealthData';
import { CropUpload } from './CropUpload';
import { CropImagePreview } from './CropImagePreview';
import { CropAnalysisProgress } from './CropAnalysisProgress';
import { CropAnalysisResult } from './CropAnalysisResult';
import { CropComparison } from './CropComparison';
import { ObservationTimeline } from './ObservationTimeline';
import { CropHealthErrorState } from './CropHealthErrorState';
import { analyzeCropImage, CropVisionAnalysisResult } from '../../services/vision/cropVisionService';
import { warmUpMobileNetSession } from '../../services/vision/onnxModelService';
import { buildActiveFarmContext } from '../../services/context/activeFarmContext';
import { useAuth } from '../../context/AuthContext';
import {
  uploadCropImageToStorage,
  persistPlantIdentificationCloud,
  persistCropObservationCloud,
} from '../../services/supabase/farmPersistenceService';

interface CropHealthModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: FarmProfile;
  onOpenVoiceWithPrompt?: (promptText: string) => void;
  onSaveObservation?: (obs: CropObservation, comparison?: CropComparisonResult | null) => void;
}

type ViewState = 'upload' | 'preview' | 'analyzing' | 'result' | 'comparison';

export const CropHealthModal: React.FC<CropHealthModalProps> = ({
  isOpen,
  onClose,
  profile,
  onOpenVoiceWithPrompt,
  onSaveObservation,
}) => {
  const { user } = useAuth();
  const cropName = profile.crop.name || 'Tomato';

  // Session observation memory (initialized with 1 earlier baseline observation)
  const [observations, setObservations] = useState<CropObservation[]>([
    createInitialDemoObservation(cropName),
  ]);

  const [viewState, setViewState] = useState<ViewState>('upload');
  const [selectedImageUrl, setSelectedImageUrl] = useState<string>('');
  const [selectedScenario, setSelectedScenario] = useState<DemoScenario | null>(null);
  const [analysisStep, setAnalysisStep] = useState<number>(0);
  const [currentObservation, setCurrentObservation] = useState<CropObservation | null>(null);
  const [comparisonResult, setComparisonResult] = useState<CropComparisonResult | null>(null);
  const [errorType, setErrorType] = useState<string | null>(null);
  const [customErrorTitle, setCustomErrorTitle] = useState<string | undefined>(undefined);
  const [customErrorMessage, setCustomErrorMessage] = useState<string | undefined>(undefined);
  const [pendingConflictResult, setPendingConflictResult] = useState<CropVisionAnalysisResult | null>(null);

  const modalRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const activeAbortRef = useRef<AbortController | null>(null);

  // Pre-warm MobileNetV3 ONNX session when modal opens so analysis runs with minimal latency
  useEffect(() => {
    if (isOpen) {
      warmUpMobileNetSession().catch(() => {});
    } else if (activeAbortRef.current) {
      activeAbortRef.current.abort();
      activeAbortRef.current = null;
    }
  }, [isOpen]);

  // Keyboard navigation: Escape to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Handle when user chooses a photo or demo scenario
  const handleImageSelected = (url: string, scenario?: DemoScenario) => {
    setSelectedImageUrl(url);
    setSelectedScenario(scenario || null);
    setErrorType(null);
    setCustomErrorTitle(undefined);
    setCustomErrorMessage(undefined);
    setPendingConflictResult(null);
    setViewState('preview');
  };

  const applyVisionResult = (visionResult: CropVisionAnalysisResult) => {
    const newObs: CropObservation = {
      id: `obs-today-${Date.now()}`,
      timestamp: visionResult.timestamp,
      timeLabel: 'Today',
      imageUrl: selectedImageUrl || SAMPLE_CROP_IMAGES.leafInitial,
      crop: visionResult.detectedCrop,
      condition: visionResult.visualStatusLabel,
      confidence: Math.round(visionResult.confidenceScore * 100),
      severity: visionResult.conditionType === 'HEALTHY' ? 'Low' : (visionResult.confidenceBand === 'HIGH' ? 'Moderate' : 'Low'),
      symptoms: visionResult.visibleSigns,
      nextStep: visionResult.safeNextStep,
      whyMatters: visionResult.whyMatters,
      confidenceBand: visionResult.confidenceBand,
      visualStatusLabel: visionResult.visualStatusLabel,
      whatItMayIndicate: visionResult.whatItMayIndicate,
      whatToCheck: visionResult.whatToCheck,
      differentialCandidates: visionResult.differentialCandidates,
      uncertaintyPrompt: visionResult.uncertaintyPrompt,
      requiresAdditionalAngle: visionResult.requiresAdditionalAngle,
      modelBadge: visionResult.modelBadge,
      inferenceMode: visionResult.inferenceMode,
      reasoningSource: visionResult.reasoningSource,
      fertilizerSuggestion: visionResult.fertilizerSuggestion,
      plantIdentification: visionResult.plantIdentification
        ? {
            status: visionResult.plantIdentification.status,
            scientificName: visionResult.plantIdentification.bestMatchScientificName,
            commonName: visionResult.plantIdentification.bestMatchCommonName,
            family: visionResult.plantIdentification.plantFamily,
            score: visionResult.plantIdentification.confidenceScore,
            predictedOrgan: visionResult.plantIdentification.predictedOrgan,
            apiVersion: visionResult.plantIdentification.apiVersion,
            remainingRequests: visionResult.plantIdentification.remainingRequests,
            headline: visionResult.plantIdentification.headline,
            message: visionResult.plantIdentification.message,
          }
        : undefined,
      annotationBox: {
        x: 24,
        y: 28,
        width: 48,
        height: 42,
        label: `${visionResult.confidenceDisplay} · ${visionResult.visualStatusLabel}`,
      },
    };

    setCurrentObservation(newObs);
    const comparison = selectedScenario?.comparison || null;
    setComparisonResult(comparison);
    setObservations((prev) => [newObs, ...prev.filter((o) => o.id !== newObs.id)]);
    setErrorType(null);
    setPendingConflictResult(null);
    setViewState('result');

    // Persist crop image to private Supabase Storage & DB records when authenticated
    if (user?.id && selectedImageUrl && !selectedScenario) {
      (async () => {
        const storagePath = await uploadCropImageToStorage(user.id, selectedImageUrl, `${visionResult.detectedCrop}.jpg`);
        const plantId = visionResult.plantIdentification
          ? await persistPlantIdentificationCloud({
              userId: user.id,
              selectedCrop: visionResult.activeCrop,
              identifiedSpecies: visionResult.plantIdentification.bestMatchScientificName,
              commonName: visionResult.plantIdentification.bestMatchCommonName,
              family: visionResult.plantIdentification.plantFamily,
              confidenceScore: visionResult.plantIdentification.confidenceScore,
              organ: visionResult.plantIdentification.predictedOrgan,
              matchStatus: visionResult.plantIdentification.status,
              apiVersion: visionResult.plantIdentification.apiVersion,
              storagePath,
              rawSummary: visionResult.plantIdentification,
            })
          : null;
        await persistCropObservationCloud({
          userId: user.id,
          plantIdentificationId: plantId,
          cropName: visionResult.detectedCrop,
          predictedClass: visionResult.predictedClass,
          conditionLabel: visionResult.visualStatusLabel,
          confidenceScore: visionResult.confidenceScore,
          confidenceBand: visionResult.confidenceBand,
          reasoningSource: visionResult.reasoningSource,
          storagePath,
          payload: newObs as unknown as Record<string, any>,
        });
      })().catch(() => {});
    }

    // Scroll to top of results
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Run fast parallel analysis pipeline without artificial stalls
  const handleStartAnalysis = async () => {
    if (activeAbortRef.current) {
      activeAbortRef.current.abort();
    }
    const controller = new AbortController();
    activeAbortRef.current = controller;

    setViewState('analyzing');
    setAnalysisStep(0);
    setErrorType(null);
    setPendingConflictResult(null);

    const t1 = window.setTimeout(() => setAnalysisStep(1), 160);
    const t2 = window.setTimeout(() => setAnalysisStep(2), 450);

    try {
      const activeFarmCtx = buildActiveFarmContext(profile, { language: profile.farmer.language });

      let forcedPred = undefined;
      if (selectedScenario) {
        if (selectedScenario.id === 'improving') {
          forcedPred = {
            crop: cropName,
            predictedClass: `${cropName.toLowerCase().includes('rice') ? 'rice' : cropName.toLowerCase().includes('maize') ? 'maize' : 'tomato'}_healthy`,
            confidence: 0.88,
          };
        } else if (selectedScenario.id === 'stable') {
          forcedPred = {
            crop: cropName,
            predictedClass: cropName.toLowerCase().includes('rice') ? 'rice_blast' : cropName.toLowerCase().includes('maize') ? 'maize_common_rust' : 'tomato_early_blight',
            confidence: 0.74,
            differentials: [
              { candidateClass: cropName.toLowerCase().includes('rice') ? 'rice_brown_spot' : 'tomato_late_blight', confidence: 0.18 },
            ],
          };
        } else if (selectedScenario.id === 'worsening') {
          forcedPred = {
            crop: cropName,
            predictedClass: cropName.toLowerCase().includes('rice') ? 'rice_blast' : cropName.toLowerCase().includes('maize') ? 'maize_common_rust' : 'tomato_late_blight',
            confidence: 0.93,
          };
        }
      }

      const visionResult = await analyzeCropImage(
        selectedImageUrl,
        activeFarmCtx,
        profile.farmer.language,
        forcedPred,
        {
          signal: controller.signal,
          onGeminiEnhanced: (enhanced) => {
            if (controller.signal.aborted) return;
            setCurrentObservation((prev) =>
              prev && prev.crop === enhanced.detectedCrop
                ? {
                    ...prev,
                    condition: enhanced.visualStatusLabel,
                    visualStatusLabel: enhanced.visualStatusLabel,
                    symptoms: enhanced.visibleSigns,
                    whatItMayIndicate: enhanced.whatItMayIndicate,
                    whatToCheck: enhanced.whatToCheck,
                    nextStep: enhanced.safeNextStep,
                    whyMatters: enhanced.whyMatters,
                    uncertaintyPrompt: enhanced.uncertaintyPrompt,
                    reasoningSource: enhanced.reasoningSource,
                  }
                : prev
            );
          },
        }
      );

      window.clearTimeout(t1);
      window.clearTimeout(t2);
      setAnalysisStep(3);

      if (controller.signal.aborted) return;

      if (!visionResult.isValid) {
        if (visionResult.requiresPlantConfirmation) {
          setPendingConflictResult({
            ...visionResult,
            detectedCrop: activeFarmCtx.cropName || cropName,
          });
        }
        setErrorType(visionResult.errorKey || 'invalid-file');
        setCustomErrorTitle(
          visionResult.requiresPlantConfirmation ? 'Confirm Crop Photo' : 'Photo Quality Notice'
        );
        setCustomErrorMessage(
          visionResult.errorReason || 'Please retake with clearer focus and illumination.'
        );
        setViewState('upload');
        return;
      }

      if (visionResult.isUnsupportedCrop) {
        setErrorType('unsupported-crop');
        setCustomErrorTitle(visionResult.visualStatusLabel);
        setCustomErrorMessage(visionResult.safeNextStep);
        setViewState('upload');
        return;
      }

      if (visionResult.hasCropConflict) {
        setPendingConflictResult(visionResult);
        setErrorType('crop-conflict');
        setCustomErrorTitle(visionResult.plantIdentification?.headline || 'Crop Mismatch Detected');
        setCustomErrorMessage(
          visionResult.plantIdentification?.message ||
            `You selected ${visionResult.activeCrop}, but this photograph appears to show ${visionResult.detectedCrop}. Please upload a ${visionResult.activeCrop} photograph or analyze it as ${visionResult.detectedCrop}.`
        );
        setViewState('upload');
        return;
      }

      applyVisionResult(visionResult);
    } catch (err) {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      console.error('Vision analysis error:', err);
      setErrorType('analysis-failed');
      setViewState('upload');
    }
  };

  const handleProceedWithConflict = async () => {
    if (!pendingConflictResult) return;
    setViewState('analyzing');
    setErrorType(null);
    try {
      const activeFarmCtx = buildActiveFarmContext(profile, { language: profile.farmer.language });
      const reanalyzed = await analyzeCropImage(
        selectedImageUrl,
        { ...activeFarmCtx, cropName: pendingConflictResult.detectedCrop },
        profile.farmer.language,
        undefined,
        { bypassMismatchLock: true }
      );
      if (reanalyzed.isUnsupportedCrop) {
        setErrorType('unsupported-crop');
        setCustomErrorTitle(reanalyzed.visualStatusLabel);
        setCustomErrorMessage(reanalyzed.safeNextStep);
        setViewState('upload');
        return;
      }
      applyVisionResult(reanalyzed);
    } catch {
      applyVisionResult(pendingConflictResult);
    }
  };

  // Farmer explicitly saves observation to memory
  const handleUpdateTodaysPlan = () => {
    if (currentObservation && onSaveObservation) {
      onSaveObservation(currentObservation, comparisonResult);
    }
  };

  // Trigger Follow-up / Compare mode
  const handleCheckAgainLater = () => {
    if (observations.length >= 2 && currentObservation) {
      setViewState('comparison');
    } else {
      setSelectedImageUrl(SAMPLE_CROP_IMAGES.leafImproving);
      setSelectedScenario(DEMO_SCENARIOS.improving);
      setViewState('preview');
    }
  };

  // Connect to Voice Copilot with pre-filled context
  const handleAskVoice = (promptOverride?: string) => {
    onClose();
    if (onOpenVoiceWithPrompt) {
      if (promptOverride) {
        onOpenVoiceWithPrompt(promptOverride);
        return;
      }
      const activeCropForQuery = currentObservation?.crop || cropName;
      let prompt = `Tell me what this ${activeCropForQuery} crop photo analysis shows and what I should check next.`;
      if (profile.farmer.language === 'te') {
        prompt = `నా ${activeCropForQuery} పంట ఫోటో విశ్లేషణ మరియు ఆకుల పరిస్థితి గురించి వివరించండి.`;
      } else if (profile.farmer.language === 'hi') {
        prompt = `मेरी ${activeCropForQuery} फसल के फोटो विश्लेषण और पत्तों की स्थिति के बारे में बताइए।`;
      }
      onOpenVoiceWithPrompt(prompt);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/80 backdrop-blur-md p-0 md:p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="crop-health-title"
    >
      <div
        ref={modalRef}
        className="relative w-full max-w-2xl md:max-w-4xl bg-surface-1 border-t md:border border-border-medium rounded-t-3xl md:rounded-3xl shadow-2xl flex flex-col max-h-[94vh] md:max-h-[90vh] overflow-hidden"
      >
        {/* Top Header Bar */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-border-subtle bg-surface-1/90 backdrop-blur-sm shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-brand/10 border border-brand/25 text-brand flex items-center justify-center">
              <Camera className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2
                  id="crop-health-title"
                  className="font-editorial text-lg sm:text-xl font-bold text-text-primary"
                >
                  Crop Health Analysis
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-surface-sunken border border-border-subtle text-text-muted">
                  {cropName} Plot
                </span>
              </div>
              <div className="text-[11px] font-mono text-text-muted flex items-center gap-1">
                <span>KisanAI Vision v1.0</span>
                <span className="text-border-strong">•</span>
                <span>PlantVillage + Paddy Doctor</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {viewState !== 'upload' && (
              <button
                type="button"
                onClick={() => setViewState('upload')}
                className="p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-2 transition-colors text-xs font-mono flex items-center gap-1"
                aria-label="New crop scan"
              >
                <Camera className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">New Scan</span>
              </button>
            )}

            {observations.length > 1 && viewState !== 'comparison' && (
              <button
                type="button"
                onClick={() => setViewState('comparison')}
                className="px-3 py-1.5 rounded-lg bg-surface-2 hover:bg-surface-3 text-xs font-mono font-semibold text-brand flex items-center gap-1.5 transition-colors"
                aria-label="View previous vs today comparison"
              >
                <History className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Compare</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full text-text-muted hover:text-text-primary hover:bg-surface-2 transition-colors"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Center Canvas */}
        <div
          ref={scrollRef}
          className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1"
        >
          {/* State 1: Upload / Camera Options */}
          {viewState === 'upload' && (
            <CropUpload
              onImageSelected={handleImageSelected}
              cropName={cropName}
            />
          )}

          {/* State 2: Preview Selected Image Before Analysis */}
          {viewState === 'preview' && (
            <div className="max-w-lg mx-auto space-y-4">
              <div className="text-center space-y-1">
                <h3 className="font-editorial text-xl font-bold text-text-primary">
                  Review Selected Leaf Photo
                </h3>
                <p className="text-xs font-mono text-text-muted">
                  Ensure the affected spots or discoloration are centered and sharp.
                </p>
              </div>

              <CropImagePreview
                imageUrl={selectedImageUrl}
                onAnalyze={handleStartAnalysis}
                onRetake={() => setViewState('upload')}
                isAnalyzing={false}
              />
            </div>
          )}

          {/* State 3: Analysis in Progress (4 Step Sequence) */}
          {viewState === 'analyzing' && (
            <div className="py-6">
              <CropAnalysisProgress currentStepIndex={analysisStep} />
            </div>
          )}

          {/* State 4: Single Observation Result */}
          {viewState === 'result' && currentObservation && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              {/* Left Column: Image Canvas with soft bounding box */}
              <div className="space-y-4">
                <CropImagePreview
                  imageUrl={currentObservation.imageUrl}
                  observation={currentObservation}
                  onRetake={() => setViewState('upload')}
                />

                {/* Observation timeline memory list */}
                <ObservationTimeline
                  observations={observations}
                  activeObservationId={currentObservation.id}
                  onSelectObservation={(obs) => setCurrentObservation(obs)}
                  onCompare={() => setViewState('comparison')}
                />
              </div>

              {/* Right Column: Result Hierarchy */}
              <CropAnalysisResult
                observation={currentObservation}
                onCheckAgainLater={handleCheckAgainLater}
                onUpdateTodaysPlan={handleUpdateTodaysPlan}
                onAskVoice={handleAskVoice}
                onDone={onClose}
              />
            </div>
          )}

          {/* State 5: Before / Today Comparison View */}
          {viewState === 'comparison' && observations.length >= 2 && (
            <CropComparison
              previous={observations[observations.length - 1]}
              today={observations[0]}
              comparison={comparisonResult || DEMO_SCENARIOS.improving.comparison}
              onUpdateTodaysPlan={handleUpdateTodaysPlan}
              onAskVoice={handleAskVoice}
            />
          )}

          {/* Error Notice if any */}
          {errorType && (
            <CropHealthErrorState
              errorType={errorType}
              customTitle={customErrorTitle}
              customMessage={customErrorMessage}
              proceedLabel={
                pendingConflictResult
                  ? errorType === 'crop-conflict'
                    ? `Analyze as ${pendingConflictResult.detectedCrop}`
                    : `Confirm & Analyze as ${cropName}`
                  : 'Continue Anyway'
              }
              onProceedAnyway={
                pendingConflictResult && (errorType === 'crop-conflict' || errorType === 'low-plant-confidence')
                  ? handleProceedWithConflict
                  : undefined
              }
              onRetry={() => {
                setErrorType(null);
                if (selectedImageUrl) {
                  handleStartAnalysis();
                } else {
                  setViewState('upload');
                }
              }}
              onChooseAnother={() => {
                setErrorType(null);
                setViewState('upload');
              }}
            />
          )}
        </div>

        {/* Bottom Bar: Mode Switcher & Quick Navigation */}
        <div className="p-3 sm:p-4 border-t border-border-subtle bg-surface-1/95 backdrop-blur-sm flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 text-xs font-mono text-text-muted">
            <span className="w-1.5 h-1.5 rounded-full bg-brand" />
            <span>Visual Crop Health: Observe · Understand · Learn</span>
          </div>

          <div className="flex items-center gap-2">
            {viewState !== 'upload' && (
              <button
                type="button"
                onClick={() => setViewState('upload')}
                className="px-3 py-1.5 rounded-xl border border-border-medium hover:border-brand/40 text-xs font-ui text-text-secondary hover:text-text-primary transition-colors"
              >
                Scan Another
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl bg-surface-2 hover:bg-surface-3 text-xs font-ui text-text-primary font-semibold transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
