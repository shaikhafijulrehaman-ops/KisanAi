import React from 'react';
import { Check, Loader2, Sparkles } from 'lucide-react';

interface CropAnalysisProgressProps {
  currentStepIndex: number; // 0 to 3
}

const STEPS = [
  'Reading crop image...',
  'Checking visible symptoms...',
  'Comparing with crop context...',
  'Preparing crop health summary...',
];

export const CropAnalysisProgress: React.FC<CropAnalysisProgressProps> = ({
  currentStepIndex,
}) => {
  return (
    <div
      className="p-6 rounded-2xl bg-surface-1 border border-border-medium space-y-5 text-center max-w-md mx-auto animate-fade-in shadow-card"
      role="status"
      aria-live="polite"
    >
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand/10 border border-brand/25 text-brand text-xs font-mono font-semibold">
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          <span>AI Preview • Crop Health Analysis</span>
        </div>
        <h3 className="font-editorial text-2xl font-bold text-text-primary">
          Analyzing Crop Foliage
        </h3>
        <p className="text-xs font-mono text-text-muted">
          Evaluating leaf discoloration, lesion borders & crop stage
        </p>
      </div>

      {/* Center Spinner */}
      <div className="flex justify-center py-2">
        <div className="relative flex items-center justify-center">
          <span className="w-16 h-16 rounded-full border-2 border-brand/20 border-t-brand animate-spin" />
          <Loader2 className="w-8 h-8 text-brand animate-pulse absolute" />
        </div>
      </div>

      {/* 4 Step Progress Checklist */}
      <div className="space-y-2 text-left bg-surface-2/60 p-4 rounded-xl border border-border-subtle text-xs font-mono">
        {STEPS.map((step, idx) => {
          const isDone = idx < currentStepIndex;
          const isCurrent = idx === currentStepIndex;
          return (
            <div
              key={idx}
              className={`flex items-center gap-2.5 transition-colors duration-200 ${
                isDone
                  ? 'text-brand font-semibold'
                  : isCurrent
                  ? 'text-text-primary font-bold'
                  : 'text-text-muted'
              }`}
            >
              {isDone ? (
                <Check className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
              ) : isCurrent ? (
                <Loader2 className="w-4 h-4 text-brand animate-spin shrink-0" aria-hidden="true" />
              ) : (
                <span className="w-4 h-4 rounded-full border border-border-strong flex items-center justify-center text-[10px] text-text-muted shrink-0">
                  {idx + 1}
                </span>
              )}
              <span>{step}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
