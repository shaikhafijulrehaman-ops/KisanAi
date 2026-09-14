import { useState, useEffect, useRef, useCallback } from 'react';

export interface UseSpeechSynthesisReturn {
  isSupported: boolean;
  isSpeaking: boolean;
  isPaused: boolean;
  hasVoiceForLanguage: boolean;
  speak: (text: string, langCode?: string) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
}

export const useSpeechSynthesis = (onEnd?: () => void): UseSpeechSynthesisReturn => {
  const [isSupported, setIsSupported] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [hasVoiceForLanguage, setHasVoiceForLanguage] = useState<boolean>(true);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const onEndCallbackRef = useRef(onEnd);
  onEndCallbackRef.current = onEnd;

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setIsSupported(true);
    } else {
      setIsSupported(false);
    }

    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stop = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setIsPaused(false);
    }
  }, []);

  const pause = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  }, []);

  const resume = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  }, []);

  const speak = useCallback((text: string, langCode = 'te-IN') => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setIsSupported(false);
      return;
    }

    // Cancel any ongoing speech first
    window.speechSynthesis.cancel();
    setIsPaused(false);

    if (!text || text.trim().length === 0) return;

    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utteranceRef.current = utterance;

      utterance.lang = langCode;
      utterance.rate = 0.95; // Slightly slower, clear tone for agricultural advisory
      utterance.pitch = 1.0;

      // Try to find matching voice
      const voices = window.speechSynthesis.getVoices();
      const primaryLang = langCode.split('-')[0].toLowerCase();
      
      const matchedVoice = voices.find(
        (v) =>
          v.lang.toLowerCase() === langCode.toLowerCase() ||
          v.lang.toLowerCase().startsWith(primaryLang)
      );

      if (matchedVoice) {
        utterance.voice = matchedVoice;
        setHasVoiceForLanguage(true);
      } else {
        // Voice not installed in OS for this specific locale; browser may fall back
        setHasVoiceForLanguage(voices.length > 0);
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
        setIsPaused(false);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        setIsPaused(false);
        if (onEndCallbackRef.current) {
          onEndCallbackRef.current();
        }
      };

      utterance.onerror = (e) => {
        console.warn('Speech synthesis playback error:', e);
        setIsSpeaking(false);
        setIsPaused(false);
      };

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn('SpeechSynthesis exception:', err);
      setIsSpeaking(false);
      setIsPaused(false);
    }
  }, []);

  return {
    isSupported,
    isSpeaking,
    isPaused,
    hasVoiceForLanguage,
    speak,
    pause,
    resume,
    stop,
  };
};
