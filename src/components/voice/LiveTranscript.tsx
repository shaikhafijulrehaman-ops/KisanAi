import React from 'react';
import { Edit2, RotateCcw, Send, MessageSquare } from 'lucide-react';

interface LiveTranscriptProps {
  transcript: string;
  interimTranscript: string;
  onEdit: () => void;
  onRetry: () => void;
  onSubmit: (text: string) => void;
  isListening: boolean;
}

export const LiveTranscript: React.FC<LiveTranscriptProps> = ({
  transcript,
  interimTranscript,
  onEdit,
  onRetry,
  onSubmit,
  isListening,
}) => {
  const fullText = (transcript + ' ' + interimTranscript).trim();

  if (!fullText && !isListening) {
    return null;
  }

  return (
    <div
      className="p-4 rounded-2xl bg-surface-2/60 border border-border-medium space-y-3 animate-fade-in"
      role="region"
      aria-label="Spoken Query Transcript"
    >
      <div className="flex items-center justify-between text-xs font-mono text-text-muted">
        <span className="flex items-center gap-1.5 font-semibold text-text-primary">
          <MessageSquare className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
          <span>You said:</span>
        </span>
        {isListening && (
          <span className="inline-flex items-center gap-1 text-brand animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-brand" />
            Listening...
          </span>
        )}
      </div>

      {/* Transcript text box */}
      <div className="text-base sm:text-lg font-ui text-text-primary leading-relaxed min-h-[44px] flex items-center">
        {transcript ? (
          <span>
            {transcript}
            {interimTranscript && (
              <span className="text-text-muted italic ml-1.5">
                {interimTranscript}...
              </span>
            )}
          </span>
        ) : interimTranscript ? (
          <span className="text-text-muted italic">{interimTranscript}...</span>
        ) : (
          <span className="text-text-muted text-sm italic">Listening for your voice...</span>
        )}
      </div>

      {/* Actions: Edit, Retry, or Confirm */}
      {transcript && !isListening && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-subtle">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onEdit}
              className="text-xs font-mono text-text-secondary hover:text-text-primary px-2.5 py-1 rounded-lg hover:bg-surface-1 border border-border-subtle flex items-center gap-1 transition-colors"
            >
              <Edit2 className="w-3 h-3" />
              <span>Edit Text</span>
            </button>

            <button
              type="button"
              onClick={onRetry}
              className="text-xs font-mono text-text-secondary hover:text-text-primary px-2.5 py-1 rounded-lg hover:bg-surface-1 border border-border-subtle flex items-center gap-1 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Retry Voice</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onSubmit(transcript)}
            className="text-xs font-ui font-bold uppercase tracking-wider bg-brand hover:bg-brand-hover text-white px-4 py-1.5 rounded-lg shadow-sm flex items-center gap-1.5 transition-all active:scale-95"
          >
            <span>Ask KisanAI</span>
            <Send className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
};
