import React from 'react';
import { OnboardingStep } from '../../types';

interface ProgressIndicatorProps {
  currentStep: OnboardingStep;
}

const STEPS: { key: OnboardingStep; label: string; number: number }[] = [
  { key: 'language', label: 'Language', number: 1 },
  { key: 'farmer', label: 'Farmer', number: 2 },
  { key: 'farm', label: 'Farm', number: 3 },
  { key: 'crop', label: 'Crop', number: 4 },
  { key: 'irrigation', label: 'Irrigation', number: 5 },
  { key: 'conditions', label: 'Conditions', number: 6 },
  { key: 'review', label: 'Review', number: 7 },
];

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({ currentStep }) => {
  const currentIndex = STEPS.findIndex(s => s.key === currentStep);
  const currentStepObj = STEPS[currentIndex] || STEPS[0];
  const totalSteps = STEPS.length;
  const progressPercent = Math.round(((currentIndex + 1) / totalSteps) * 100);

  return (
    <div className="w-full space-y-2" aria-label="Onboarding Progress">
      {/* Mobile Compact Progress */}
      <div className="flex items-center justify-between text-xs font-mono text-text-muted">
        <span className="uppercase tracking-wider font-semibold text-brand">
          Step {currentStepObj.number} of {totalSteps}: <span className="text-text-primary">{currentStepObj.label}</span>
        </span>
        <span className="font-semibold">{progressPercent}%</span>
      </div>

      {/* Progress Track Bar */}
      <div className="w-full h-1.5 rounded-full bg-surface-2 overflow-hidden border border-border-subtle">
        <div
          className="h-full bg-brand transition-all duration-300 ease-out rounded-full"
          style={{ width: `${progressPercent}%` }}
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>

      {/* Desktop Step Dots */}
      <div className="hidden sm:flex items-center justify-between pt-1">
        {STEPS.map((s, idx) => {
          const isDone = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          return (
            <div key={s.key} className="flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full transition-colors ${
                  isCurrent
                    ? 'bg-brand ring-4 ring-brand/20'
                    : isDone
                    ? 'bg-brand'
                    : 'bg-border-strong'
                }`}
              />
              <span className={`text-[11px] font-ui ${isCurrent ? 'font-semibold text-text-primary' : 'text-text-muted'}`}>
                {s.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
