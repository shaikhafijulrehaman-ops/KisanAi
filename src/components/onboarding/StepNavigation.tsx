import React from 'react';
import { ArrowRight, ArrowLeft } from 'lucide-react';

interface StepNavigationProps {
  onContinue: () => void;
  onBack?: () => void;
  continueLabel?: string;
  canContinue?: boolean;
  continueDisabledMessage?: string;
  showBack?: boolean;
  isSubmitting?: boolean;
}

export const StepNavigation: React.FC<StepNavigationProps> = ({
  onContinue,
  onBack,
  continueLabel = 'Continue',
  canContinue = true,
  continueDisabledMessage,
  showBack = true,
  isSubmitting = false
}) => {
  return (
    <div className="pt-6 border-t border-border-subtle flex flex-col sm:flex-row items-center justify-between gap-3">
      {/* Back Button */}
      {showBack && onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="w-full sm:w-auto px-5 py-3 rounded-full text-xs font-semibold uppercase tracking-wider text-text-secondary hover:text-text-primary hover:bg-surface-2 border border-border-medium transition-all flex items-center justify-center gap-2 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
      ) : (
        <div className="hidden sm:block" />
      )}

      {/* Primary Continue Button */}
      <div className="w-full sm:w-auto flex flex-col items-end gap-1">
        <button
          type="button"
          onClick={onContinue}
          disabled={!canContinue || isSubmitting}
          className={`w-full sm:w-auto px-8 py-3.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 min-h-[48px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand shadow-sm ${
            canContinue && !isSubmitting
              ? 'bg-brand text-text-inverse hover:bg-brand-hover active:scale-[0.98]'
              : 'bg-surface-2 text-text-muted border border-border-subtle cursor-not-allowed opacity-50'
          }`}
        >
          {isSubmitting ? (
            <>
              <div className="w-4 h-4 border-2 border-text-inverse border-t-transparent rounded-full animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <span>{continueLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>

        {/* Validation hint if disabled */}
        {!canContinue && continueDisabledMessage && (
          <span className="text-[11px] font-ui text-decision-doNow mt-1 text-center sm:text-right">
            {continueDisabledMessage}
          </span>
        )}
      </div>
    </div>
  );
};
