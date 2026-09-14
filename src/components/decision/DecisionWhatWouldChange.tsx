import React from 'react';
import { RefreshCw, AlertCircle } from 'lucide-react';

interface DecisionWhatWouldChangeProps {
  conditions: string[];
}

export const DecisionWhatWouldChange: React.FC<DecisionWhatWouldChangeProps> = ({
  conditions,
}) => {
  return (
    <div
      className="p-4 sm:p-5 rounded-2xl bg-surface-1 border border-border-subtle space-y-3"
      role="region"
      aria-label="Conditions That Would Change Decision"
    >
      <div className="flex items-center gap-1.5 text-xs font-mono uppercase text-brand font-bold">
        <RefreshCw className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
        <span>What Would Change This Decision?</span>
      </div>

      <p className="text-xs font-ui text-text-secondary">
        KisanAI would actively reconsider and update this recommendation if:
      </p>

      <div className="space-y-2">
        {conditions.map((condition, idx) => (
          <div
            key={idx}
            className="p-2.5 rounded-xl bg-surface-2/60 border border-border-subtle flex items-start gap-2.5 text-xs font-ui text-text-primary"
          >
            <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{condition}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
