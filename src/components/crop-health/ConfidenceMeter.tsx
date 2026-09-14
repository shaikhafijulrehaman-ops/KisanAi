import React from 'react';
import { Sparkles } from 'lucide-react';

interface ConfidenceMeterProps {
  confidence: number;
}

export const ConfidenceMeter: React.FC<ConfidenceMeterProps> = ({ confidence }) => {
  return (
    <div className="p-4 rounded-xl bg-surface-2/60 border border-border-subtle space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono uppercase text-text-muted tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
          <span>Pattern Confidence</span>
        </span>
        <span className="text-lg font-mono font-bold text-brand">
          {confidence}%
        </span>
      </div>

      <div className="w-full h-2 rounded-full bg-surface-sunken overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-brand/70 to-brand rounded-full transition-all duration-700 ease-out"
          style={{ width: `${confidence}%` }}
          role="progressbar"
          aria-valuenow={confidence}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>

      <p className="text-[11px] font-mono text-text-muted leading-tight">
        Preview confidence based on the visible image pattern. Needs confirmation.
      </p>
    </div>
  );
};
