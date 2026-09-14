import React from 'react';
import { Volume2, Pause, Play, Square, RotateCcw, VolumeX, Sparkles } from 'lucide-react';

interface VoiceResponseProps {
  spokenText: string;
  isSpeaking: boolean;
  isPaused: boolean;
  hasVoiceForLanguage: boolean;
  onSpeak: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
}

export const VoiceResponse: React.FC<VoiceResponseProps> = ({
  spokenText,
  isSpeaking,
  isPaused,
  hasVoiceForLanguage,
  onSpeak,
  onPause,
  onResume,
  onStop,
}) => {
  return (
    <div
      className="p-4 sm:p-5 rounded-2xl bg-surface-1 border border-border-medium space-y-4 shadow-sm animate-fade-in"
      role="region"
      aria-label="KisanAI Spoken Answer"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-brand/10 text-brand flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          </div>
          <span className="font-ui text-xs font-semibold text-text-primary uppercase tracking-wider">
            Conversational Copilot
          </span>
        </div>

        {/* Status indicator */}
        {isSpeaking && !isPaused && (
          <span className="text-[11px] font-mono text-brand flex items-center gap-1 animate-pulse">
            <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Speaking now...</span>
          </span>
        )}
      </div>

      {/* Main Spoken Text */}
      <p className="text-sm sm:text-base font-ui text-text-primary leading-relaxed">
        "{spokenText}"
      </p>

      {/* Audio Playback Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-subtle">
        <div className="flex items-center gap-2">
          {!isSpeaking ? (
            <button
              type="button"
              onClick={onSpeak}
              className="text-xs font-ui font-semibold text-text-primary bg-surface-2 hover:bg-surface-3 px-3 py-1.5 rounded-lg border border-border-subtle flex items-center gap-1.5 transition-colors"
              aria-label="Listen to answer"
            >
              <Volume2 className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
              <span>Listen</span>
            </button>
          ) : isPaused ? (
            <button
              type="button"
              onClick={onResume}
              className="text-xs font-ui font-semibold text-text-primary bg-surface-2 hover:bg-surface-3 px-3 py-1.5 rounded-lg border border-border-subtle flex items-center gap-1.5 transition-colors"
              aria-label="Resume speech"
            >
              <Play className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
              <span>Resume</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onPause}
              className="text-xs font-ui font-semibold text-text-primary bg-surface-2 hover:bg-surface-3 px-3 py-1.5 rounded-lg border border-border-subtle flex items-center gap-1.5 transition-colors"
              aria-label="Pause speech"
            >
              <Pause className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
              <span>Pause</span>
            </button>
          )}

          {isSpeaking && (
            <button
              type="button"
              onClick={onStop}
              className="text-xs font-ui text-text-secondary hover:text-text-primary bg-surface-2 px-2.5 py-1.5 rounded-lg border border-border-subtle flex items-center gap-1 transition-colors"
              aria-label="Stop speech"
            >
              <Square className="w-3 h-3" aria-hidden="true" />
              <span>Stop</span>
            </button>
          )}

          <button
            type="button"
            onClick={onSpeak}
            className="text-xs font-ui text-text-secondary hover:text-text-primary bg-surface-2 px-2.5 py-1.5 rounded-lg border border-border-subtle flex items-center gap-1 transition-colors"
            aria-label="Replay answer"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>Replay</span>
          </button>
        </div>

        {/* TTS support note */}
        {!hasVoiceForLanguage && (
          <div className="flex items-center gap-1 text-[11px] font-mono text-text-muted">
            <VolumeX className="w-3 h-3 text-amber-500" aria-hidden="true" />
            <span>Voice synthesis limited on device</span>
          </div>
        )}
      </div>
    </div>
  );
};
