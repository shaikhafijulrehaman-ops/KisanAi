import React from 'react';
import { AlertTriangle, RotateCcw, Keyboard } from 'lucide-react';

interface VoiceErrorStateProps {
  errorCode: string | null;
  onRetry: () => void;
  onUseText: () => void;
}

export const VoiceErrorState: React.FC<VoiceErrorStateProps> = ({
  errorCode,
  onRetry,
  onUseText,
}) => {
  let title = 'Could not understand voice';
  let message = 'No voice input was detected. Tap the microphone and speak clearly.';

  if (errorCode === 'permission-denied' || errorCode === 'not-allowed') {
    title = 'Microphone Access Blocked';
    message = 'Your browser blocked microphone access. Please allow permissions in your address bar or type your question below.';
  } else if (errorCode === 'unsupported') {
    title = 'Voice Input Unavailable';
    message = 'Web Speech Recognition is not supported by this browser. Type your questions directly below.';
  } else if (errorCode === 'network-error') {
    title = 'Network Connection Needed';
    message = 'Speech recognition requires a stable connection. You can use text typing instead.';
  }

  return (
    <div
      className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 space-y-3 animate-fade-in"
      role="alert"
    >
      <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-ui text-xs font-bold uppercase tracking-wider">
        <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{title}</span>
      </div>

      <p className="text-xs text-text-secondary font-ui leading-relaxed">
        {message}
      </p>

      <div className="flex items-center gap-2 pt-1">
        {errorCode !== 'unsupported' && (
          <button
            type="button"
            onClick={onRetry}
            className="text-xs font-ui font-semibold bg-surface-1 hover:bg-surface-2 text-text-primary px-3 py-1.5 rounded-lg border border-border-medium flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
            <span>Try Again</span>
          </button>
        )}

        <button
          type="button"
          onClick={onUseText}
          className="text-xs font-ui font-semibold bg-brand hover:bg-brand-hover text-white px-3 py-1.5 rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
        >
          <Keyboard className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Type Question Instead</span>
        </button>
      </div>
    </div>
  );
};
