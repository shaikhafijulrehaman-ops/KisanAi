import React from 'react';
import { HelpCircle } from 'lucide-react';

interface DecisionWhyNotProps {
  whyNot: string;
}

export const DecisionWhyNot: React.FC<DecisionWhyNotProps> = ({ whyNot }) => {
  return (
    <div
      className="p-4 sm:p-5 rounded-2xl bg-amber-500/[0.04] border border-amber-500/20 space-y-2"
      role="region"
      aria-label="Why Not The Alternative"
    >
      <div className="flex items-center gap-1.5 text-xs font-mono uppercase text-amber-600 dark:text-amber-400 font-bold">
        <HelpCircle className="w-4 h-4" aria-hidden="true" />
        <span>Why Not The Alternative?</span>
      </div>

      <p className="text-xs sm:text-sm font-ui text-text-secondary leading-relaxed">
        {whyNot}
      </p>
    </div>
  );
};
