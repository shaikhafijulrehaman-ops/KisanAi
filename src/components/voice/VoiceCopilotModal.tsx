import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { X, Sparkles, Keyboard, RotateCcw, Clock, MessageSquare, Camera, Loader2, CheckCircle2, AlertTriangle, Droplets } from 'lucide-react';
import { FarmProfile, VoiceState, VoiceInteraction, VoiceDecision, VoiceIntent, AppIntent, CropObservation } from '../../types';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis';
import { useMarketplace } from '../../context/MarketplaceContext';
import { buildActiveFarmContext } from '../../services/context/activeFarmContext';
import { classifyAppIntent } from '../../services/ai/intentClassifier';
import { generateFarmResponseAsync } from '../../services/ai/aiService';
import { logVoiceInteractionToSupabase, fetchRecentVoiceHistory } from '../../services/supabase/voiceHistoryService';
import { INTENT_TITLES } from '../../services/i18n/translations';
import { analyzeCropImage } from '../../services/vision/cropVisionService';
import {
  LANGUAGE_LOCALE_MAP,
  LANGUAGE_NATIVE_NAMES,
} from './voiceData';
import { VoiceOrb } from './VoiceOrb';
import { VoiceWaveform } from './VoiceWaveform';
import { VoiceStateIndicator } from './VoiceStateIndicator';
import { LiveTranscript } from './LiveTranscript';
import { IntentBadge } from './IntentBadge';
import { FarmContextMiniStrip } from './FarmContextMiniStrip';
import { DecisionPreview } from './DecisionPreview';
import { VoiceResponse } from './VoiceResponse';
import { QuickPromptList } from './QuickPromptList';
import { VoiceErrorState } from './VoiceErrorState';
import { TextFallbackInput } from './TextFallbackInput';

interface InChatImageState {
  status: 'IDLE' | 'UPLOADED' | 'RECEIVED' | 'ANALYZING' | 'OBSERVATION_READY' | 'UNSUPPORTED' | 'CONFLICT' | 'ERROR';
  imageUrl?: string;
  errorTitle?: string;
  errorReason?: string;
  analysisStep?: string;
  resultObservation?: CropObservation;
}

interface VoiceCopilotModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: FarmProfile;
  initialPrompt?: string;
  activeObservation?: CropObservation | null;
  onObservationGenerated?: (obs: CropObservation) => void;
}

export const VoiceCopilotModal: React.FC<VoiceCopilotModalProps> = ({
  isOpen,
  onClose,
  profile,
  initialPrompt,
  activeObservation,
  onObservationGenerated,
}) => {
  const { farmerListing, recentOrders } = useMarketplace();

  const [voiceState, setVoiceState] = useState<VoiceState>('IDLE');
  const [inputMode, setInputMode] = useState<'voice' | 'text'>('voice');
  const [currentQuery, setCurrentQuery] = useState<string>('');
  const [currentIntent, setCurrentIntent] = useState<VoiceIntent | null>(null);
  const [currentDecision, setCurrentDecision] = useState<VoiceDecision | null>(null);
  const [currentSpokenResponse, setCurrentSpokenResponse] = useState<string>('');
  const [history, setHistory] = useState<VoiceInteraction[]>([]);

  // Shared session observation (persists and enriches active context during conversation)
  const [sessionObservation, setSessionObservation] = useState<CropObservation | null>(
    activeObservation || null
  );
  const [inChatImage, setInChatImage] = useState<InChatImageState>({ status: 'IDLE' });

  const activeFarmContext = useMemo(
    () =>
      buildActiveFarmContext(profile, {
        currentListing: farmerListing,
        availableStockKg: farmerListing.availableStockKg,
        soldStockKg: farmerListing.soldStockKg,
        recentOrders,
        latestObservation: sessionObservation,
        language: profile.farmer.language,
      }),
    [profile, farmerListing, recentOrders, sessionObservation]
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastAutoPromptRef = useRef<string | null>(null);
  const wasOpenRef = useRef<boolean>(false);

  const langCode = LANGUAGE_LOCALE_MAP[profile.farmer.language] || 'en-IN';
  const langName = LANGUAGE_NATIVE_NAMES[profile.farmer.language] || 'English';

  const modalRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Text-To-Speech hook
  const {
    isSupported: isTtsSupported,
    isSpeaking,
    isPaused: isTtsPaused,
    hasVoiceForLanguage,
    speak,
    pause: pauseSpeech,
    resume: resumeSpeech,
    stop: stopSpeech,
  } = useSpeechSynthesis(() => {
    // When speech finishes
    if (voiceState === 'SPEAKING') {
      setVoiceState('RESPONDING');
    }
  });

  // Handle final query submission
  const handleProcessQuery = useCallback(
    async (queryText: string, forcedIntent?: AppIntent) => {
      const text = queryText.trim();
      if (!text && !forcedIntent) return;

      const intent = forcedIntent || classifyAppIntent(text);
      const displayQuery = text || INTENT_TITLES[profile.farmer.language]?.[intent] || intent;
      setCurrentQuery(displayQuery);
      setVoiceState('PROCESSING');

      // Scroll to show processing
      setTimeout(() => {
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollTo({
            top: scrollContainerRef.current.scrollHeight,
            behavior: 'smooth',
          });
        }
      }, 50);

      try {
        // Asynchronous AI reasoning (combines fast deterministic intent + Concept Matcher + Supabase RAG)
        const { intent: resolvedIntent, decision, spokenResponse } = await generateFarmResponseAsync(
          displayQuery,
          forcedIntent ? intent : undefined,
          activeFarmContext,
          profile.farmer.language
        );

        const finalIntent = resolvedIntent || intent;
        setCurrentIntent(finalIntent);
        setCurrentDecision(decision);
        setCurrentSpokenResponse(spokenResponse);

        // Add to local session history
        const newInteraction: VoiceInteraction = {
          id: String(Date.now()),
          question: displayQuery,
          intent: finalIntent,
          decision,
          spokenResponse,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setHistory((prev) => [newInteraction, ...prev.slice(0, 4)]);

        // Persist interaction to Supabase PostgreSQL table in background
        logVoiceInteractionToSupabase({
          query_text: displayQuery,
          detected_intent: intent,
          decision_payload: decision,
          spoken_response: spokenResponse,
          language: profile.farmer.language,
          confidence: decision.confidence,
        });

        // Try reading aloud via speech synthesis if available
        if (isTtsSupported) {
          setVoiceState('SPEAKING');
          speak(spokenResponse, langCode);
        } else {
          setVoiceState('RESPONDING');
        }

        // Scroll down to display the new decision
        setTimeout(() => {
          if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTo({
              top: scrollContainerRef.current.scrollHeight,
              behavior: 'smooth',
            });
          }
        }, 100);
      } catch (err) {
        console.error('Error during voice processing:', err);
        setVoiceState('ERROR');
      }
    },
    [activeFarmContext, profile, isTtsSupported, speak, langCode]
  );

  // Speech Recognition hook (Requirement 8 & 9)
  const {
    isSupported: isSttSupported,
    isListening,
    micState,
    transcript,
    interimTranscript,
    error: sttError,
    startListening,
    stopListening,
    resetTranscript,
    resetToIdle,
    retry,
  } = useSpeechRecognition((finalText) => {
    // Automatically process when speech finishes recognition
    if (finalText && finalText.trim().length > 1) {
      handleProcessQuery(finalText);
    }
  });

  // Synchronize internal voiceState with explicit state machine changes (no feedback loop on voiceState)
  useEffect(() => {
    if (micState === 'LISTENING') {
      setVoiceState('LISTENING');
    } else if (micState === 'REQUESTING_PERMISSION') {
      setVoiceState('REQUESTING_PERMISSION');
    } else if (micState === 'PROCESSING') {
      setVoiceState('PROCESSING');
    } else if (micState === 'PERMISSION_DENIED' || micState === 'PERMISSION_ERROR') {
      setVoiceState('PERMISSION_DENIED');
    } else if (micState === 'NO_MIC') {
      setVoiceState('NO_MIC');
    } else if (micState === 'TIMEOUT') {
      setVoiceState('TIMEOUT');
    } else if (micState === 'NETWORK_ERROR') {
      setVoiceState('NETWORK_ERROR');
    } else if (micState === 'API_ERROR') {
      setVoiceState('API_ERROR');
    } else if (micState === 'UNSUPPORTED') {
      setVoiceState('UNSUPPORTED');
    } else if (micState === 'IDLE') {
      setVoiceState((prev) =>
        prev === 'LISTENING' || prev === 'REQUESTING_PERMISSION' ? 'IDLE' : prev
      );
    }
  }, [micState]);

  // Synchronize speaking state
  useEffect(() => {
    if (isSpeaking) {
      setVoiceState('SPEAKING');
    } else {
      setVoiceState((prev) => (prev === 'SPEAKING' ? 'RESPONDING' : prev));
    }
  }, [isSpeaking]);

  // Load recent voice interactions from Supabase on modal open
  useEffect(() => {
    if (isOpen) {
      fetchRecentVoiceHistory(5).then((savedList) => {
        if (savedList && savedList.length > 0) {
          const mapped: VoiceInteraction[] = savedList.map((item) => ({
            id: item.id || String(Date.now()),
            question: item.query_text,
            intent: item.detected_intent,
            spokenResponse: item.spoken_response,
            decision: item.decision_payload,
            timestamp: item.created_at
              ? new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : 'Earlier',
          }));
          setHistory((prev) => (prev.length === 0 ? mapped : prev));
        }
      });
    }
  }, [isOpen]);

  const handleProcessQueryRef = useRef(handleProcessQuery);
  handleProcessQueryRef.current = handleProcessQuery;

  // Auto-process initial prompt ONCE per open session (prevents infinite useEffect re-runs)
  useEffect(() => {
    if (isOpen && initialPrompt && lastAutoPromptRef.current !== initialPrompt) {
      lastAutoPromptRef.current = initialPrompt;
      handleProcessQueryRef.current(initialPrompt);
    }
    if (!isOpen) {
      lastAutoPromptRef.current = null;
    }
  }, [isOpen, initialPrompt]);

  // Cleanup ONLY when transitioning from open -> closed
  useEffect(() => {
    if (wasOpenRef.current && !isOpen) {
      stopListening();
      stopSpeech();
      setVoiceState('IDLE');
      resetTranscript();
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, stopListening, stopSpeech, resetTranscript]);

  // Keyboard navigation: ESC to close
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

  // Toggle Voice Recording (Requirements 8, 9, 10)
  const handleOrbClick = () => {
    if (voiceState === 'LISTENING' || voiceState === 'REQUESTING_PERMISSION') {
      stopListening();
      if (transcript.trim()) {
        handleProcessQuery(transcript);
      } else {
        resetToIdle();
        setVoiceState('IDLE');
      }
    } else if (voiceState === 'SPEAKING') {
      stopSpeech();
      setVoiceState('RESPONDING');
    } else if (voiceState === 'PROCESSING') {
      // Double-click protection: ignore press during AI reasoning
      return;
    } else {
      stopSpeech();
      resetTranscript();
      setCurrentDecision(null);
      startListening(langCode);
    }
  };

  const handleResetToNewQuestion = () => {
    stopListening();
    stopSpeech();
    resetToIdle();
    setCurrentQuery('');
    setCurrentIntent(null);
    setCurrentDecision(null);
    setCurrentSpokenResponse('');
    setVoiceState('IDLE');
    setInputMode('voice');
  };

  const handleImageSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const imgUrl = URL.createObjectURL(file);
    // 1. Farmer -> Image
    setInChatImage({
      status: 'UPLOADED',
      imageUrl: imgUrl,
    });

    // 2. KisanAI -> Photo Received
    setTimeout(() => {
      setInChatImage((prev) => ({ ...prev, status: 'RECEIVED' }));
    }, 250);

    // 3. KisanAI -> Analyzing
    setTimeout(() => {
      setInChatImage((prev) => ({
        ...prev,
        status: 'ANALYZING',
        analysisStep:
          profile.farmer.language === 'te'
            ? 'ఆకుల నాణ్యత మరియు తెగులు లక్షణాలను విశ్లేషిస్తున్నాము...'
            : 'Analyzing foliar patterns and image quality...',
      }));
    }, 550);

    try {
      const res = await analyzeCropImage(file, activeFarmContext, profile.farmer.language, undefined, {
        geminiAwaitMs: 1200,
      });

      if (!res.isValid || res.isUnsupportedCrop || res.hasCropConflict) {
        setInChatImage((prev) => ({
          ...prev,
          status: res.hasCropConflict ? 'CONFLICT' : res.isUnsupportedCrop ? 'UNSUPPORTED' : 'ERROR',
          errorTitle: res.hasCropConflict
            ? `Crop Mismatch Detected (${res.conflictingCropName || res.detectedCrop})`
            : res.isUnsupportedCrop
            ? `Plant Recognized — Disease Model Not Trained (${res.detectedCrop})`
            : undefined,
          errorReason: res.hasCropConflict
            ? res.safeNextStep || res.whatItMayIndicate
            : res.errorReason || res.safeNextStep,
        }));
        if (isTtsSupported) {
          speak(res.safeNextStep, langCode);
        }
        return;
      }

      // 4. KisanAI -> Observation Ready
      const newObs: CropObservation = {
        id: `obs_${Date.now()}`,
        timestamp: new Date().toISOString(),
        timeLabel: 'Just now',
        imageUrl: imgUrl,
        crop: res.detectedCrop || profile.crop.name || 'Tomato',
        condition: res.visualStatusLabel || res.predictedClass,
        confidence: Math.round(res.confidenceScore * 100) || 85,
        severity: res.conditionType === 'HEALTHY' ? 'Low' : 'Moderate',
        symptoms: res.visibleSigns,
        visualStatusLabel: res.visualStatusLabel,
        whatItMayIndicate: res.whatItMayIndicate,
        whatToCheck: res.whatToCheck,
        nextStep: res.safeNextStep,
        whyMatters: res.whyMatters,
        confidenceBand: res.confidenceBand,
        differentialCandidates: res.differentialCandidates,
        requiresAdditionalAngle: res.requiresAdditionalAngle,
        uncertaintyPrompt: res.uncertaintyPrompt,
        modelBadge: res.modelBadge,
        inferenceMode: res.inferenceMode,
        reasoningSource: res.reasoningSource,
        fertilizerSuggestion: res.fertilizerSuggestion,
        plantIdentification: res.plantIdentification
          ? {
              status: res.plantIdentification.status,
              scientificName: res.plantIdentification.bestMatchScientificName,
              commonName: res.plantIdentification.bestMatchCommonName,
              family: res.plantIdentification.plantFamily,
              score: res.plantIdentification.confidenceScore,
              predictedOrgan: res.plantIdentification.predictedOrgan,
              apiVersion: res.plantIdentification.apiVersion,
              remainingRequests: res.plantIdentification.remainingRequests,
              headline: res.plantIdentification.headline,
              message: res.plantIdentification.message,
            }
          : undefined,
        waterDecision: {
          state: 'MONITOR',
          urgency: 'MONITOR',
          soilMoistureStatus: activeFarmContext.soilMoisture || 'Adequate',
          soilMoistureSource: activeFarmContext.soilMoistureSource || 'FARM_MEMORY',
          rainfallSignal: activeFarmContext.weatherForecast
            ? activeFarmContext.weatherForecast.condition
            : 'UNKNOWN',
          reason: 'ఆకుల ఆరోగ్యంతో పాటు నేల తేమను సమతుల్యంగా ఉంచాలి.',
          action: 'పై 2 అంగుళాల మట్టి ఆరినప్పుడు మాత్రమే నీరు పెట్టండి.',
        },
        authoritativeGuidance: {
          institution: 'ANGRAU & ICAR',
          title: 'పంట సంరక్షణ మరియు దృశ్య పరిశీలన నివేదిక',
          urlOrReference: 'https://angrau.ac.in / ICAR',
        },
      };

      setSessionObservation(newObs);
      setInChatImage({
        status: 'OBSERVATION_READY',
        imageUrl: imgUrl,
        resultObservation: newObs,
      });

      if (onObservationGenerated) {
        onObservationGenerated(newObs);
      }

      const spokenSummary =
        profile.farmer.language === 'te'
          ? `${profile.farmer.name} గారూ, ఫోటో పరిశీలన పూర్తయింది. ${res.visualStatusLabel}. పూర్తి వివరాలు క్రింద చూడండి.`
          : `${profile.farmer.name}, photo analysis is ready. ${res.visualStatusLabel}.`;

      if (isTtsSupported) {
        speak(spokenSummary, langCode);
      }
    } catch (err) {
      console.error('Error analyzing image in voice copilot:', err);
      setInChatImage((prev) => ({
        ...prev,
        status: 'ERROR',
        errorReason: 'Unable to analyze image. Please try again.',
      }));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/80 backdrop-blur-md p-0 md:p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-copilot-title"
    >
      <div
        ref={modalRef}
        className="relative w-full max-w-2xl md:max-w-3xl bg-surface-1 border-t md:border border-border-medium rounded-t-3xl md:rounded-3xl shadow-2xl flex flex-col max-h-[92vh] md:max-h-[88vh] overflow-hidden"
      >
        {/* Top Header Bar */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-border-subtle bg-surface-1/90 backdrop-blur-sm shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-brand/10 border border-brand/25 text-brand flex items-center justify-center">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2
                  id="voice-copilot-title"
                  className="font-editorial text-lg sm:text-xl font-bold text-text-primary"
                >
                  Talk to KisanAI
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-brand/10 text-brand border border-brand/20 font-semibold">
                  {langName}
                </span>
              </div>
              <div className="text-[11px] font-mono text-text-muted flex items-center gap-1">
                <span>Voice input is real</span>
                <span className="text-border-strong">•</span>
                <span>AI reasoning is a preview</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {currentDecision && (
              <button
                type="button"
                onClick={handleResetToNewQuestion}
                className="p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-2 transition-colors text-xs font-mono flex items-center gap-1"
                aria-label="Ask new question"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">New Question</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full text-text-muted hover:text-text-primary hover:bg-surface-2 transition-colors"
              aria-label="Close voice dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Center Body */}
        <div
          ref={scrollContainerRef}
          className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1"
        >
          {/* Farm Context Mini Strip */}
          <FarmContextMiniStrip profile={profile} />

          {/* Center Voice Interaction Area */}
          <div className="flex flex-col items-center justify-center space-y-3 py-2">
            <VoiceOrb
              state={voiceState}
              onClick={handleOrbClick}
              disabled={inputMode === 'text'}
            />

            <VoiceWaveform
              active={voiceState === 'LISTENING' || voiceState === 'SPEAKING'}
            />

            <VoiceStateIndicator
              state={voiceState}
              languageName={langName}
            />
          </div>

          {/* In-Chat Image Analysis Flow (FARMER -> IMAGE, KISANAI -> PHOTO RECEIVED -> ANALYZING -> OBSERVATION READY) */}
          {inChatImage.status !== 'IDLE' && (
            <div className="p-4 rounded-2xl bg-surface-2/60 border border-border-medium space-y-3 animate-fade-in" role="region" aria-label="Photo Analysis Status">
              {/* 1. FARMER -> IMAGE */}
              <div className="flex items-start justify-end gap-2">
                <div className="bg-brand/15 border border-brand/30 p-2 rounded-2xl max-w-[220px] text-right space-y-1">
                  <span className="text-[10px] font-mono text-brand font-bold uppercase block">Farmer · Photo Uploaded</span>
                  {inChatImage.imageUrl && (
                    <img
                      src={inChatImage.imageUrl}
                      alt="Uploaded crop leaf"
                      className="w-full h-28 object-cover rounded-xl border border-border-subtle"
                    />
                  )}
                </div>
              </div>

              {/* 2. KISANAI -> PHOTO RECEIVED */}
              {inChatImage.status === 'RECEIVED' && (
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-surface-1 border border-border-subtle text-xs font-mono text-text-muted">
                  <CheckCircle2 className="w-4 h-4 text-brand shrink-0" />
                  <span>KisanAI: Photo received. Initializing vision model...</span>
                </div>
              )}

              {/* 3. KISANAI -> ANALYZING */}
              {inChatImage.status === 'ANALYZING' && (
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface-1 border border-brand/30 text-xs font-ui text-text-primary shadow-sm">
                  <Loader2 className="w-4 h-4 text-brand animate-spin shrink-0" />
                  <span>{inChatImage.analysisStep || 'Analyzing foliar patterns and image quality...'}</span>
                </div>
              )}

              {/* KISANAI -> UNSUPPORTED / CONFLICT / ERROR */}
              {(inChatImage.status === 'UNSUPPORTED' || inChatImage.status === 'CONFLICT' || inChatImage.status === 'ERROR') && (
                <div className={`p-3 rounded-xl border text-xs font-ui space-y-1 ${
                  inChatImage.status === 'CONFLICT'
                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-400'
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400'
                }`}>
                  <div className="flex items-center gap-1.5 font-bold">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                      {inChatImage.errorTitle ||
                        (inChatImage.status === 'UNSUPPORTED' ? 'Limited Crop Model Support' : 'Analysis Error')}
                    </span>
                  </div>
                  <p className="text-[11px] leading-relaxed">{inChatImage.errorReason}</p>
                </div>
              )}

              {/* 4. KISANAI -> OBSERVATION READY */}
              {inChatImage.status === 'OBSERVATION_READY' && inChatImage.resultObservation && (
                <div className="p-3.5 rounded-xl bg-surface-1 border border-emerald-500/30 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold uppercase">
                      Observation Ready · {inChatImage.resultObservation.confidenceBand} Confidence
                    </span>
                    <span className="text-[11px] font-mono text-text-muted">
                      {inChatImage.resultObservation.confidence}% Match
                    </span>
                  </div>

                  <h4 className="font-editorial text-base font-bold text-text-primary">
                    {inChatImage.resultObservation.visualStatusLabel || inChatImage.resultObservation.condition}
                  </h4>

                  {inChatImage.resultObservation.waterDecision && (
                    <div className="flex items-center justify-between text-[11px] font-ui bg-surface-2 px-2.5 py-1.5 rounded-lg border border-border-subtle">
                      <span className="flex items-center gap-1 text-text-secondary">
                        <Droplets className="w-3.5 h-3.5 text-brand" />
                        <span>Water: <strong>{inChatImage.resultObservation.waterDecision.state}</strong></span>
                      </span>
                      <span className="text-text-muted">
                        Source: {inChatImage.resultObservation.waterDecision.soilMoistureSource}
                      </span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      handleProcessQuery(
                        profile.farmer.language === 'te'
                          ? 'నా పంటను అసలు అబ్జర్వ్ చేశావా చేస్తే ఏం చేశావో చెప్పు.'
                          : 'What did you observe in my crop photo?'
                      )
                    }
                    className="w-full py-2 px-3 rounded-lg bg-brand/10 hover:bg-brand/20 border border-brand/30 text-brand text-xs font-ui font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {profile.farmer.language === 'te'
                        ? 'ఈ ఫోటో ఫలితం గురించి వివరంగా అడగండి'
                        : 'Ask KisanAI about this photo'}
                    </span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Error / Unsupported Notifications (Requirements 8, 9, 11) */}
          {(voiceState === 'ERROR' ||
            voiceState === 'PERMISSION_DENIED' ||
            voiceState === 'NO_MIC' ||
            voiceState === 'TIMEOUT' ||
            voiceState === 'NETWORK_ERROR' ||
            voiceState === 'API_ERROR' ||
            voiceState === 'UNSUPPORTED' ||
            Boolean(sttError)) && (
            <VoiceErrorState
              errorCode={sttError?.state || voiceState}
              errorMessage={sttError?.message}
              onRetry={() => {
                resetToIdle();
                retry(langCode);
              }}
              onUseText={() => setInputMode('text')}
            />
          )}

          {/* Spoken Transcript Area (While listening or after) */}
          {(isListening || transcript || interimTranscript) && inputMode === 'voice' && (
            <LiveTranscript
              transcript={transcript}
              interimTranscript={interimTranscript}
              onEdit={() => setInputMode('text')}
              onRetry={() => {
                resetTranscript();
                startListening(langCode);
              }}
              onSubmit={handleProcessQuery}
              isListening={isListening}
            />
          )}

          {/* Text Typing Fallback Interface */}
          {inputMode === 'text' && (
            <TextFallbackInput
              onSubmit={handleProcessQuery}
              onSwitchToVoice={() => setInputMode('voice')}
              isVoiceSupported={isSttSupported}
              isProcessing={voiceState === 'PROCESSING'}
            />
          )}

          {/* VISUAL DECISION + RESPONSE DISPLAY */}
          {currentDecision && (
            <div className="space-y-4 pt-2 border-t border-border-subtle animate-fade-in">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono uppercase text-text-muted tracking-wider">
                  Query Analysis
                </span>
                {currentIntent && <IntentBadge intent={currentIntent} />}
              </div>

              {currentQuery && (
                <div className="p-3 rounded-xl bg-surface-2/60 border border-border-subtle flex items-start gap-2.5">
                  <MessageSquare className="w-3.5 h-3.5 text-brand shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-sm font-ui text-text-primary italic">
                    "{currentQuery}"
                  </span>
                </div>
              )}

              {/* The Visual Decision Story (VOICE → UNDERSTAND → DECISION) */}
              <DecisionPreview decision={currentDecision} />

              {/* If Unknown / Clarification needed: Interactive Clickable Topic Chips */}
              {currentDecision.suggestedIntents && currentDecision.suggestedIntents.length > 0 && (
                <div className="p-4 rounded-2xl bg-surface-2/60 border border-border-subtle space-y-2.5">
                  <div className="text-xs font-semibold text-text-secondary font-ui">
                    Tap a topic to explore immediate verified guidance:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {currentDecision.suggestedIntents.map((chipIntent) => (
                      <button
                        key={chipIntent}
                        type="button"
                        onClick={() => handleProcessQuery('', chipIntent)}
                        className="px-3 py-1.5 rounded-xl text-xs font-ui font-semibold bg-brand/10 hover:bg-brand/20 text-brand border border-brand/25 active:scale-95 transition-all"
                      >
                        {INTENT_TITLES[profile.farmer.language]?.[chipIntent] || chipIntent}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Conversational Voice Response with Audio Playback Controls */}
              {currentSpokenResponse && (
                <VoiceResponse
                  spokenText={currentSpokenResponse}
                  isSpeaking={isSpeaking}
                  isPaused={isTtsPaused}
                  hasVoiceForLanguage={hasVoiceForLanguage}
                  onSpeak={() => speak(currentSpokenResponse, langCode)}
                  onPause={pauseSpeech}
                  onResume={resumeSpeech}
                  onStop={stopSpeech}
                />
              )}
            </div>
          )}

          {/* Suggested Quick Prompts (Visible when IDLE and no active decision) */}
          {voiceState === 'IDLE' && !currentDecision && (
            <div className="pt-2 border-t border-border-subtle">
              <QuickPromptList
                language={profile.farmer.language}
                onSelectPrompt={(text) => {
                  if (inputMode === 'text') {
                    handleProcessQuery(text);
                  } else {
                    handleProcessQuery(text);
                  }
                }}
              />
            </div>
          )}

          {/* Recent Session History (Compact, last 2 queries) */}
          {history.length > 1 && (
            <div className="pt-4 border-t border-border-subtle space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-mono text-text-muted">
                <Clock className="w-3.5 h-3.5 text-brand" />
                <span>Recent conversation in this session:</span>
              </div>
              <div className="space-y-2">
                {history.slice(1, 3).map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl bg-surface-2/40 border border-border-subtle text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between font-mono text-[11px] text-text-muted">
                      <span>Farmer: "{item.question}"</span>
                      <span>{item.timestamp}</span>
                    </div>
                    <div className="font-ui text-text-secondary flex items-baseline gap-2">
                      <strong className="text-brand text-[11px] font-mono uppercase">
                        {item.decision.shortAnswer}
                      </strong>
                      <span className="truncate">{item.decision.why}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Toolbar: Quick Text/Voice Toggle & Stop Button on Mobile */}
        <div className="p-3 sm:p-4 border-t border-border-subtle bg-surface-1/95 backdrop-blur-sm flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            {inputMode === 'voice' ? (
              <button
                type="button"
                onClick={() => setInputMode('text')}
                className="px-3 py-2 rounded-xl bg-surface-2 hover:bg-surface-3 text-xs font-ui text-text-secondary hover:text-text-primary flex items-center gap-1.5 transition-colors"
              >
                <Keyboard className="w-3.5 h-3.5 text-brand" />
                <span>Type Instead</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setInputMode('voice')}
                className="px-3 py-2 rounded-xl bg-surface-2 hover:bg-surface-3 text-xs font-ui text-text-secondary hover:text-text-primary flex items-center gap-1.5 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-brand" />
                <span>Switch to Voice</span>
              </button>
            )}

            {/* In-Chat Photo Upload Trigger */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-2 rounded-xl bg-surface-2 hover:bg-surface-3 text-xs font-ui text-text-secondary hover:text-text-primary flex items-center gap-1.5 transition-colors border border-border-subtle"
              title="Upload leaf photo for vision analysis"
            >
              <Camera className="w-3.5 h-3.5 text-brand" />
              <span>{profile.farmer.language === 'te' ? 'ఫోటో పంపండి' : 'Send Photo'}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageSelected}
            />
          </div>

          <div className="flex items-center gap-2">
            {voiceState === 'LISTENING' && (
              <button
                type="button"
                onClick={() => {
                  stopListening();
                  if (transcript.trim()) {
                    handleProcessQuery(transcript);
                  } else {
                    setVoiceState('IDLE');
                  }
                }}
                className="px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-xs font-ui font-bold shadow-md transition-all active:scale-95"
              >
                Stop Listening
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-border-medium hover:border-brand/40 text-xs font-ui text-text-secondary hover:text-text-primary transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
