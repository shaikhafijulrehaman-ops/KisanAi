import React from 'react';
import { Info } from 'lucide-react';

interface DecisionUncertaintyProps {
  uncertainty: string;
}

export const DecisionUncertainty: React.FC<DecisionUncertaintyProps> = ({ uncertainty }) => {
  return (
    <div
      className="p-4 rounded-xl bg-surface-sunken border border-border-subtle space-y-1.5"
      role="region"
      aria-label="Known Limitations and Uncertainties"
    >
      <div className="flex items-center gap-1.5 text-xs font-mono uppercase text-text-muted font-bold">
        <Info className="w-3.5 h-3.5 text-sky-500" aria-hidden="true" />
        <span>What We Don't Know (Data Limitations)</span>
      </div>

      <p className="text-xs font-ui text-text-secondary leading-relaxed">
        {uncertainty}
      </p>

      <div className="text-[10px] font-mono text-text-muted pt-0.5">
        Trustworthy AI disclosure · No fabricated sensor telemetry
      </div>
    </div>
  );
};
