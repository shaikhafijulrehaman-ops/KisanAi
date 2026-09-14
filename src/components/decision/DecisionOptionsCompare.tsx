import React from 'react';
import { DecisionOption } from '../../types';
import { CheckCircle2, Brain } from 'lucide-react';

interface DecisionOptionsCompareProps {
  options: DecisionOption[];
  onSimulate?: () => void;
}

export const DecisionOptionsCompare: React.FC<DecisionOptionsCompareProps> = ({
  options,
  onSimulate,
}) => {
  if (!options || options.length === 0) return null;

  return (
    <div className="space-y-2.5" role="region" aria-label="Action Options Comparison">
      <div className="flex items-center justify-between">
        <div className="text-xs font-mono uppercase text-text-muted tracking-wider">
          Compare Your Options
        </div>
        {onSimulate && (
          <button
            onClick={onSimulate}
            className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg border border-brand/40 bg-brand/10 text-brand hover:bg-brand/20 transition-all"
          >
            <Brain className="w-3.5 h-3.5" />
            <span>Compare Choices</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {options.map((opt, idx) => (
          <div
            key={idx}
            className={`p-4 rounded-xl border space-y-2 text-xs transition-all ${
              opt.isSelected
                ? 'border-brand bg-brand/[0.04] shadow-sm'
                : 'border-border-subtle bg-surface-2/40 opacity-75 hover:opacity-100'
            }`}
          >
            <div className="flex items-center justify-between font-ui font-bold">
              <span className={opt.isSelected ? 'text-brand' : 'text-text-primary'}>
                {opt.name}
              </span>
              {opt.isSelected && (
                <span className="flex items-center gap-1 text-[10px] font-mono text-brand bg-brand/10 px-2 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Recommended</span>
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-text-muted pt-1 border-t border-border-subtle">
              {opt.waterUsage && (
                <div>
                  <span>Water: </span>
                  <strong className="text-text-primary">{opt.waterUsage}</strong>
                </div>
              )}
              {opt.cost && (
                <div>
                  <span>Cost: </span>
                  <strong className="text-text-primary">{opt.cost}</strong>
                </div>
              )}
              <div>
                <span>Risk: </span>
                <strong
                  className={
                    opt.risk === 'Low'
                      ? 'text-emerald-500'
                      : opt.risk === 'Moderate'
                      ? 'text-amber-500'
                      : 'text-red-500'
                  }
                >
                  {opt.risk}
                </strong>
              </div>
            </div>

            <p className="text-xs font-ui text-text-secondary pt-0.5">
              {opt.impact}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
