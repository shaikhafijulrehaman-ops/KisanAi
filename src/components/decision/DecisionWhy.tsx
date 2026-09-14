import React from 'react';
import { CheckCircle2 } from 'lucide-react';

interface DecisionWhyProps {
  why: string;
}

export const DecisionWhy: React.FC<DecisionWhyProps> = ({ why }) => {
  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-surface-1 border border-border-subtle space-y-2 shadow-sm" role="region" aria-label="Why This Decision">
      <div className="flex items-center gap-1.5 text-xs font-mono uppercase text-brand font-bold">
        <CheckCircle2 className="w-4 h-4 text-brand" aria-hidden="true" />
        <span>Why This Recommendation?</span>
      </div>

      <p className="text-sm sm:text-base font-ui text-text-primary leading-relaxed">
        {why}
      </p>
    </div>
  );
};
