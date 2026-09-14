import React from 'react';
import { ArrowRight, Compass } from 'lucide-react';

interface NextStepCardProps {
  nextStep: string;
}

export const NextStepCard: React.FC<NextStepCardProps> = ({ nextStep }) => {
  return (
    <div className="p-4 rounded-xl bg-surface-1 border-2 border-brand/30 space-y-1.5 shadow-sm" role="region" aria-label="Recommended Next Action">
      <div className="flex items-center gap-1.5 text-xs font-mono uppercase text-brand font-bold">
        <Compass className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Recommended Next Step</span>
      </div>

      <p className="text-xs sm:text-sm font-ui text-text-primary leading-relaxed font-semibold">
        {nextStep}
      </p>

      <div className="flex items-center gap-1 text-[11px] font-mono text-text-muted pt-0.5">
        <ArrowRight className="w-3 h-3 text-brand" aria-hidden="true" />
        <span>Focus on containment before considering chemical intervention</span>
      </div>
    </div>
  );
};
