import React from 'react';
import { AlertTriangle, RotateCcw, Keyboard } from 'lucide-react';

interface VoiceErrorStateProps {
  errorCode: string | null;
  errorMessage?: string;
  onRetry: () => void;
  onUseText?: () => void;
}

export const VoiceErrorState: React.FC<VoiceErrorStateProps> = ({
  errorCode,
  errorMessage,
  onRetry,
  onUseText,
}) => {
  let title = 'Could not understand voice';
  let message = errorMessage || "I couldn't hear you clearly. Please try again.";

  const code = (errorCode || '').toUpperCase();

  if (code.includes('PERMISSION') || code.includes('NOT-ALLOWED')) {
    title = 'Microphone Permission Needed';
    message = 'Microphone permission is needed to talk to KisanAI.';
  } else if (code.includes('NO_MIC') || code.includes('AUDIO-CAPTURE')) {
    title = 'No Microphone Detected';
    message = 'Microphone not available on this device.';
  } else if (code.includes('NETWORK')) {
    title = 'Connection Issue';
    message = 'Connection problem. Please try again.';
  } else if (code.includes('TIMEOUT') || code.includes('NO-SPEECH')) {
    title = 'Speech Not Heard';
    message = "I couldn't hear you clearly. Please try again.";
  } else if (code.includes('UNSUPPORTED')) {
    title = 'Voice Input Unavailable';
    message = 'Voice feature is not supported on this browser.';
  } else if (code.includes('API') || code.includes('ERROR')) {
    title = 'Service Issue';
    message = 'Something went wrong. Please try again.';
  }

  return (
    <div
      className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 space-y-3 animate-fade-in"
      role="alert"
    >
      <div className="flex items-center gap-2 text-red-600 font-ui text-xs font-bold uppercase tracking-wider">
        <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{title}</span>
      </div>

      <p className="text-xs text-text-secondary font-ui leading-relaxed">
        {message}
      </p>

      <div className="flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={onRetry}
          className="text-xs font-ui font-semibold bg-surface-1 hover:bg-surface-2 text-text-primary px-3.5 py-1.5 rounded-lg border border-border-medium flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
          <span>Try Again</span>
        </button>

        {onUseText && (
          <button
            type="button"
            onClick={onUseText}
            className="text-xs font-ui font-semibold bg-brand hover:bg-brand-hover text-white px-3.5 py-1.5 rounded-lg shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Keyboard className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Type Question Instead</span>
          </button>
        )}
      </div>
    </div>
  );
};
