import React from 'react';
import { Check, Loader2, Volume2, ShieldAlert } from 'lucide-react';
import { VoiceState } from '../../types';

interface VoiceStateIndicatorProps {
  state: VoiceState;
  languageName: string;
}

export const VoiceStateIndicator: React.FC<VoiceStateIndicatorProps> = ({
  state,
  languageName,
}) => {
  const isError =
    state === 'ERROR' ||
    state === 'PERMISSION_DENIED' ||
    state === 'NO_MIC' ||
    state === 'TIMEOUT' ||
    state === 'NETWORK_ERROR' ||
    state === 'API_ERROR';

  return (
    <div
      className="text-center space-y-2"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      {/* State Headline */}
      <div className="text-base sm:text-lg font-semibold font-ui text-text-primary flex items-center justify-center gap-2">
        {state === 'IDLE' && <span>Talk to KisanAI</span>}
        {state === 'REQUESTING_PERMISSION' && (
          <span className="text-brand flex items-center gap-1.5">
            <Loader2 className="w-4 h-4 animate-spin text-brand" />
            <span>Connecting microphone...</span>
          </span>
        )}
        {state === 'LISTENING' && (
          <span className="text-brand flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-brand animate-ping" />
            <span>Listening in {languageName}...</span>
          </span>
        )}
        {state === 'PROCESSING' && (
          <span className="text-text-primary flex items-center gap-1.5">
            <Loader2 className="w-4 h-4 animate-spin text-brand" />
            <span>Understanding your question...</span>
          </span>
        )}
        {(state === 'RESPONDING' || state === 'ANSWERING') && (
          <span className="text-brand font-bold">KisanAI has an answer</span>
        )}
        {state === 'SPEAKING' && (
          <span className="text-brand flex items-center gap-1.5">
            <Volume2 className="w-4 h-4 animate-pulse" />
            <span>KisanAI is speaking...</span>
          </span>
        )}
        {isError && (
          <span className="text-red-500 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4" />
            <span>
              {state === 'PERMISSION_DENIED'
                ? 'Permission Needed'
                : state === 'NO_MIC'
                ? 'No Microphone'
                : state === 'TIMEOUT'
                ? 'Could not hear speech'
                : state === 'NETWORK_ERROR'
                ? 'Connection Issue'
                : 'Voice Error'}
            </span>
          </span>
        )}
        {state === 'UNSUPPORTED' && (
          <span className="text-amber-500">Voice input unavailable</span>
        )}
      </div>

      {/* Subtitle / Helper Guidance */}
      <div className="text-xs font-mono text-text-muted">
        {state === 'IDLE' && 'Ask about irrigation, pest spots, or crop care in your mother tongue.'}
        {state === 'REQUESTING_PERMISSION' && 'Allow microphone access when prompted by your browser.'}
        {state === 'LISTENING' && 'Speak clearly into your microphone · Tap microphone again to stop.'}
        {state === 'SPEAKING' && 'Audio playing · Listen carefully or read the recommendation below.'}
        {state === 'PERMISSION_DENIED' && 'Microphone permission is needed to talk to KisanAI.'}
        {state === 'NO_MIC' && 'Microphone not available on this device.'}
        {state === 'TIMEOUT' && "I couldn't hear you clearly. Please tap Try Again."}
        {state === 'NETWORK_ERROR' && 'Connection problem. Please try again.'}
        {state === 'API_ERROR' && 'Something went wrong. Please try again.'}
        {state === 'ERROR' && 'No speech was detected or an error occurred.'}
        {state === 'UNSUPPORTED' && 'Your browser does not expose Web Speech API. Use text typing below.'}
      </div>

      {/* Processing Steps Checklist (When PROCESSING) */}
      {state === 'PROCESSING' && (
        <div className="pt-2 max-w-xs mx-auto space-y-1 text-xs font-mono text-left bg-surface-2/60 p-3 rounded-xl border border-border-subtle animate-fade-in">
          <div className="flex items-center gap-2 text-brand font-semibold">
            <Check className="w-3.5 h-3.5" />
            <span>Analyzing query intent</span>
          </div>
          <div className="flex items-center gap-2 text-brand font-semibold">
            <Check className="w-3.5 h-3.5" />
            <span>Calibrating with farm profile</span>
          </div>
          <div className="flex items-center gap-2 text-text-muted animate-pulse">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-brand" />
            <span>Synthesizing decision & why</span>
          </div>
        </div>
      )}
    </div>
  );
};
