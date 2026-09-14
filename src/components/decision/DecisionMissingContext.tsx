import React from 'react';
import { AlertCircle, PlusCircle, ArrowRight } from 'lucide-react';

interface DecisionMissingContextProps {
  onAddContext: () => void;
}

export const DecisionMissingContext: React.FC<DecisionMissingContextProps> = ({
  onAddContext,
}) => {
  const missingItems = [
    'Primary crop type & current growth stage',
    'Total acreage / land size',
    'Irrigation water access & recent watering log',
    'Foliar crop image observation',
  ];

  return (
    <div
      className="p-6 rounded-2xl bg-amber-500/[0.06] border-2 border-amber-500/30 space-y-5 text-left max-w-lg mx-auto animate-fade-in"
      role="alert"
    >
      <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-ui text-sm font-bold uppercase tracking-wider">
        <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span>Context Required For Accurate Decision</span>
      </div>

      <div className="space-y-1">
        <h3 className="font-editorial text-2xl font-bold text-text-primary">
          Not Enough Information To Recommend Safely
        </h3>
        <p className="text-xs text-text-secondary font-ui leading-relaxed">
          KisanAI does not guess. Trustworthy recommendations require understanding your specific crop cycle and watering setup.
        </p>
      </div>

      {/* What Would Help checklist */}
      <div className="p-4 rounded-xl bg-surface-1 border border-border-subtle space-y-2 text-xs">
        <div className="font-mono uppercase text-text-muted font-bold text-[11px]">
          What Would Help Synthesize A Decision?
        </div>
        <div className="space-y-1.5">
          {missingItems.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2 font-ui text-text-secondary">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onAddContext}
        className="w-full py-3 px-5 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs font-ui font-bold uppercase tracking-wider shadow-md shadow-brand/20 flex items-center justify-center gap-2 transition-all active:scale-95"
      >
        <PlusCircle className="w-4 h-4" />
        <span>Add Farm Context</span>
        <ArrowRight className="w-4 h-4 ml-auto" />
      </button>
    </div>
  );
};
