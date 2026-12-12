import { useState, useEffect, useRef, useCallback } from 'react';

export type MicState =
  | 'IDLE'
  | 'STARTING'
  | 'LISTENING'
  | 'PROCESSING'
  | 'ANSWERING'
  | 'SPEAKING'
  | 'PERMISSION_ERROR'
  | 'PERMISSION_DENIED'
  | 'NO_MIC'
  | 'UNSUPPORTED'
  | 'TIMEOUT'
  | 'NETWORK_ERROR'
  | 'API_ERROR'
  | 'CANCELLED'
  | 'REQUESTING_PERMISSION';

export interface FarmerFriendlyError {
  state: MicState;
  title: string;
  message: string;
}

export const FARMER_ERROR_MESSAGES: Record<string, { title: string; message: string }> = {
  PERMISSION_ERROR: {
    title: 'Microphone Permission Needed',
    message: 'Microphone permission is needed.',
  },
  PERMISSION_DENIED: {
    title: 'Microphone Permission Needed',
    message: 'Microphone permission is needed.',
  },
  NO_MIC: {
    title: 'No Microphone Detected',
    message: 'Microphone not available on this device.',
  },
  NETWORK_ERROR: {
    title: 'Connection Issue',
    message: 'Please check your connection and try again.',
  },
  TIMEOUT: {
    title: 'Speech Not Heard',
    message: "I couldn't hear you clearly. Please try again.",
  },
  UNSUPPORTED: {
    title: 'Voice Not Supported',
    message: 'Voice feature is not supported in this browser.',
  },
  API_ERROR: {
    title: 'Service Error',
    message: 'Please try again.',
  },
  CANCELLED: {
    title: 'Cancelled',
    message: 'Voice session cancelled.',
  },
};

export interface UseSpeechRecognitionReturn {
  isSupported: boolean;
  isListening: boolean;
  micState: MicState;
  transcript: string;
  interimTranscript: string;
  error: FarmerFriendlyError | null;
  startListening: (langCode?: string) => void;
  stopListening: () => void;
  resetTranscript: () => void;
  setProcessingState: () => void;
  setAnsweringState: () => void;
  resetToIdle: () => void;
  retry: (langCode?: string) => void;
}

export const useSpeechRecognition = (
  onFinalResult?: (finalText: string) => void
): UseSpeechRecognitionReturn => {
  const [isSupported, setIsSupported] = useState<boolean>(true);
  const [micState, setMicState] = useState<MicState>('IDLE');
  const [transcript, setTranscript] = useState<string>('');
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [error, setError] = useState<FarmerFriendlyError | null>(null);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const lockRef = useRef<boolean>(false);
  const micStateRef = useRef<MicState>('IDLE');
  micStateRef.current = micState;
  const startupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timeoutTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const accumulatedTranscriptRef = useRef<string>('');
  const finalResultCallbackRef = useRef(onFinalResult);
  finalResultCallbackRef.current = onFinalResult;

  // Cleanup helper
  const cleanupResources = useCallback(() => {
    if (startupTimerRef.current) {
      clearTimeout(startupTimerRef.current);
      startupTimerRef.current = null;
    }
    if (timeoutTimerRef.current) {
      clearTimeout(timeoutTimerRef.current);
      timeoutTimerRef.current = null;
    }
    if (autoResetTimerRef.current) {
      clearTimeout(autoResetTimerRef.current);
      autoResetTimerRef.current = null;
    }

    if (mediaStreamRef.current) {
      try {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      } catch {
        // Ignore track stop errors
      }
      mediaStreamRef.current = null;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.onstart = null;
        recognitionRef.current.onspeechstart = null;
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch {
        // Ignore recognition abort errors
      }
      recognitionRef.current = null;
    }

    lockRef.current = false;
  }, []);

  // Check support on mount
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition && !navigator.mediaDevices?.getUserMedia) {
      setIsSupported(false);
    }

    return () => {
      cleanupResources();
    };
  }, [cleanupResources]);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
    accumulatedTranscriptRef.current = '';
    setError(null);
  }, []);

  const resetToIdle = useCallback(() => {
    cleanupResources();
    resetTranscript();
    setMicState('IDLE');
  }, [cleanupResources, resetTranscript]);

  const setProcessingState = useCallback(() => {
    cleanupResources();
    setMicState('PROCESSING');
  }, [cleanupResources]);

  const setAnsweringState = useCallback(() => {
    setMicState('ANSWERING');
  }, []);

  const stopListening = useCallback(() => {
    if (timeoutTimerRef.current) {
      clearTimeout(timeoutTimerRef.current);
      timeoutTimerRef.current = null;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop error
      }
    }

    const captured = accumulatedTranscriptRef.current.trim();
    if (captured.length > 0) {
      setMicState('PROCESSING');
      if (finalResultCallbackRef.current) {
        finalResultCallbackRef.current(captured);
      }
    } else {
      cleanupResources();
      setMicState('IDLE');
    }
  }, [cleanupResources]);

  const startListening = useCallback(
    (langCode = 'te-IN') => {
      // PREVENT DUPLICATE SESSIONS (Requirements 1 & 3)
      if (lockRef.current) {
        if (micStateRef.current === 'LISTENING' || micStateRef.current === 'STARTING') {
          stopListening();
        } else {
          cleanupResources();
          setMicState('IDLE');
        }
        return;
      }

      lockRef.current = true;
      resetTranscript();
      setError(null);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (!SpeechRecognition) {
        cleanupResources();
        setMicState('UNSUPPORTED');
        setError({
          state: 'UNSUPPORTED',
          ...FARMER_ERROR_MESSAGES.UNSUPPORTED,
        });
        return;
      }

      // Immediate UI response + watchdog if SpeechRecognition engine fails to fire onstart
      setMicState('LISTENING');
      startupTimerRef.current = setTimeout(() => {
        if (!recognitionRef.current) return;
        cleanupResources();
        setMicState('API_ERROR');
        setError({
          state: 'API_ERROR',
          ...FARMER_ERROR_MESSAGES.API_ERROR,
        });
      }, 3000);

      try {
        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;

        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;
        recognition.lang = langCode;

        // onstart handler
        recognition.onstart = () => {
          if (startupTimerRef.current) {
            clearTimeout(startupTimerRef.current);
            startupTimerRef.current = null;
          }
          setMicState('LISTENING');
          setError(null);

          // TIMEOUT PROTECTION (Requirement 6)
          if (timeoutTimerRef.current) clearTimeout(timeoutTimerRef.current);
          timeoutTimerRef.current = setTimeout(() => {
            if (accumulatedTranscriptRef.current.trim().length === 0) {
              cleanupResources();
              setMicState('TIMEOUT');
              setError({
                state: 'TIMEOUT',
                ...FARMER_ERROR_MESSAGES.TIMEOUT,
              });
              // Auto-recover back to IDLE after timeout
              if (autoResetTimerRef.current) clearTimeout(autoResetTimerRef.current);
              autoResetTimerRef.current = setTimeout(() => {
                resetToIdle();
              }, 3500);
            }
          }, 8000);
        };

        // Reset timeout when speech detected
        recognition.onspeechstart = () => {
          if (timeoutTimerRef.current) {
            clearTimeout(timeoutTimerRef.current);
            timeoutTimerRef.current = setTimeout(() => {
              stopListening();
            }, 14000);
          }
        };

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        recognition.onresult = (event: any) => {
          let currentInterim = '';
          let currentFinal = '';

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const item = event.results[i];
            if (item.isFinal) {
              currentFinal += item[0].transcript;
            } else {
              currentInterim += item[0].transcript;
            }
          }

          if (currentInterim) {
            setInterimTranscript(currentInterim);
          }

          if (currentFinal) {
            const cleaned = currentFinal.trim();
            accumulatedTranscriptRef.current = cleaned;
            setTranscript(cleaned);
            setInterimTranscript('');
          }
        };

        // Error handling (Requirements 1 & 7)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        recognition.onerror = (event: any) => {
          const errCode = event.error || '';
          cleanupResources();

          if (errCode === 'aborted') {
            setMicState('IDLE');
            return;
          }

          let mappedState: MicState = 'API_ERROR';
          if (errCode === 'not-allowed' || errCode === 'permission-denied') {
            mappedState = 'PERMISSION_ERROR';
          } else if (errCode === 'audio-capture') {
            mappedState = 'NO_MIC';
          } else if (errCode === 'no-speech') {
            mappedState = 'TIMEOUT';
          } else if (errCode === 'network') {
            mappedState = 'NETWORK_ERROR';
          }

          setMicState(mappedState);
          setError({
            state: mappedState,
            ...(FARMER_ERROR_MESSAGES[mappedState] || FARMER_ERROR_MESSAGES.API_ERROR),
          });

          // Always guarantee clean recovery back to IDLE
          if (autoResetTimerRef.current) clearTimeout(autoResetTimerRef.current);
          autoResetTimerRef.current = setTimeout(() => {
            resetToIdle();
          }, 3500);
        };

        // onend handler
        recognition.onend = () => {
          if (timeoutTimerRef.current) {
            clearTimeout(timeoutTimerRef.current);
            timeoutTimerRef.current = null;
          }

          lockRef.current = false;
          const captured = accumulatedTranscriptRef.current.trim();

          if (captured.length > 0) {
            setMicState('PROCESSING');
            if (finalResultCallbackRef.current) {
              finalResultCallbackRef.current(captured);
            }
          } else {
            setMicState((prev) => {
              if (
                prev === 'PERMISSION_ERROR' ||
                prev === 'PERMISSION_DENIED' ||
                prev === 'NO_MIC' ||
                prev === 'TIMEOUT' ||
                prev === 'NETWORK_ERROR' ||
                prev === 'API_ERROR' ||
                prev === 'UNSUPPORTED'
              ) {
                return prev;
              }
              return 'IDLE';
            });
          }
        };

        recognition.start();
      } catch (err: any) {
        cleanupResources();
        setMicState('API_ERROR');
        setError({
          state: 'API_ERROR',
          ...FARMER_ERROR_MESSAGES.API_ERROR,
        });
        if (autoResetTimerRef.current) clearTimeout(autoResetTimerRef.current);
        autoResetTimerRef.current = setTimeout(() => {
          resetToIdle();
        }, 3500);
      }
    },
    [cleanupResources, resetTranscript, stopListening, resetToIdle]
  );

  const retry = useCallback(
    (langCode = 'te-IN') => {
      cleanupResources();
      resetTranscript();
      setMicState('IDLE');
      setTimeout(() => {
        startListening(langCode);
      }, 50);
    },
    [cleanupResources, resetTranscript, startListening]
  );

  return {
    isSupported,
    isListening: micState === 'LISTENING',
    micState,
    transcript,
    interimTranscript,
    error,
    startListening,
    stopListening,
    resetTranscript,
    setProcessingState,
    setAnsweringState,
    resetToIdle,
    retry,
  };
};
