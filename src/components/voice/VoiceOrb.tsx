import React from 'react';
import { Mic, MicOff, RefreshCw, Volume2 } from 'lucide-react';
import { VoiceState } from '../../types';

interface VoiceOrbProps {
  state: VoiceState;
  onClick: () => void;
  disabled?: boolean;
}

export const VoiceOrb: React.FC<VoiceOrbProps> = ({ state, onClick, disabled = false }) => {
  const isListening = state === 'LISTENING';
  const isProcessing = state === 'PROCESSING';
  const isSpeaking = state === 'SPEAKING';
  const isError = state === 'ERROR' || state === 'UNSUPPORTED';

  let ariaLabel = 'Start listening';
  if (isListening) ariaLabel = 'Stop listening';
  if (isProcessing) ariaLabel = 'Processing voice query';
  if (isSpeaking) ariaLabel = 'KisanAI is speaking';
  if (isError) ariaLabel = 'Voice error, click to retry';

  return (
    <div className="relative flex items-center justify-center py-4">
      {/* Outer Pulse Rings for LISTENING state */}
      {isListening && (
        <>
          <span
            className="absolute w-32 h-32 rounded-full bg-brand/20 animate-ping opacity-60 pointer-events-none"
            aria-hidden="true"
          />
          <span
            className="absolute w-24 h-24 rounded-full bg-brand/30 animate-pulse pointer-events-none"
            aria-hidden="true"
          />
        </>
      )}

      {/* Rotating Breathing Ring for PROCESSING state */}
      {isProcessing && (
        <span
          className="absolute w-24 h-24 rounded-full border-2 border-brand/40 border-t-brand animate-spin pointer-events-none"
          aria-hidden="true"
        />
      )}

      {/* Waveform Pulse Ring for SPEAKING state */}
      {isSpeaking && (
        <span
          className="absolute w-24 h-24 rounded-full bg-brand/20 ring-4 ring-brand/40 animate-pulse pointer-events-none"
          aria-hidden="true"
        />
      )}

      {/* Error Ring */}
      {isError && (
        <span
          className="absolute w-20 h-20 rounded-full border-2 border-red-500/40 bg-red-500/10 pointer-events-none"
          aria-hidden="true"
        />
      )}

      {/* Main Orb Button */}
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || isProcessing}
        aria-label={ariaLabel}
        className={`relative z-10 w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center transition-all duration-300 transform active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand shadow-lg ${
          isListening
            ? 'bg-red-500 text-white shadow-red-500/30 ring-4 ring-red-400/40 scale-105'
            : isSpeaking
            ? 'bg-brand text-white shadow-brand/40 ring-4 ring-brand/30'
            : isProcessing
            ? 'bg-surface-2 text-brand border-2 border-brand/50 cursor-wait'
            : isError
            ? 'bg-surface-2 text-red-500 border border-red-500/40 hover:bg-red-500/10'
            : 'bg-brand text-white hover:bg-brand-hover shadow-brand/30 hover:scale-105'
        }`}
      >
        {isListening ? (
          <Mic className="w-8 h-8 sm:w-9 sm:h-9 animate-pulse" aria-hidden="true" />
        ) : isProcessing ? (
          <RefreshCw className="w-8 h-8 sm:w-9 sm:h-9 animate-spin text-brand" aria-hidden="true" />
        ) : isSpeaking ? (
          <Volume2 className="w-8 h-8 sm:w-9 sm:h-9 animate-bounce text-white" aria-hidden="true" />
        ) : isError ? (
          <MicOff className="w-8 h-8 sm:w-9 sm:h-9 text-red-500" aria-hidden="true" />
        ) : (
          <Mic className="w-8 h-8 sm:w-9 sm:h-9" aria-hidden="true" />
        )}
      </button>
    </div>
  );
};
