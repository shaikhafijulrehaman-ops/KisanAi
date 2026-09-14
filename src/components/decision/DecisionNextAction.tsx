import React from 'react';
import { ArrowRight, Compass } from 'lucide-react';

interface DecisionNextActionProps {
  nextAction: string;
  actionLabel?: string;
  onExecuteAction?: () => void;
}

export const DecisionNextAction: React.FC<DecisionNextActionProps> = ({
  nextAction,
  actionLabel = 'Perform Action',
  onExecuteAction,
}) => {
  return (
    <div
      className="p-5 rounded-2xl bg-gradient-to-br from-brand/10 to-surface-1 border-2 border-brand/40 space-y-3 shadow-md"
      role="region"
      aria-label="Actionable Physical Next Step"
    >
      <div className="flex items-center gap-1.5 text-xs font-mono uppercase text-brand font-bold">
        <Compass className="w-4 h-4 text-brand" aria-hidden="true" />
        <span>Next Physical Action</span>
      </div>

      <p className="text-sm sm:text-base font-ui text-text-primary font-semibold leading-relaxed">
        {nextAction}
      </p>

      {onExecuteAction && (
        <div className="pt-1">
          <button
            type="button"
            onClick={onExecuteAction}
            className="w-full sm:w-auto py-3 px-6 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs font-ui font-bold uppercase tracking-wider shadow-lg shadow-brand/20 flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            <span>{actionLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};
