import React from 'react';
import { AlertTriangle, X, CheckCircle2 } from 'lucide-react';

interface CounterfactualCardProps {
  ignoredConsequences: string[];
  followedBenefits: string[];
}

export const CounterfactualCard: React.FC<CounterfactualCardProps> = ({
  ignoredConsequences,
  followedBenefits,
}) => {
  return (
    <div
      className="p-4 rounded-xl border mt-4"
      style={{
        backgroundColor: 'var(--surface-subtle)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex items-center gap-2 mb-3">
        <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
        <h4
          className="text-xs font-bold uppercase tracking-wider"
          style={{ color: 'var(--text-primary)' }}
        >
          What If You Skip This Advice?
        </h4>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        {/* If Ignored */}
        <div
          className="p-3 rounded-lg border"
          style={{
            backgroundColor: 'rgba(239, 68, 68, 0.04)',
            borderColor: 'rgba(239, 68, 68, 0.2)',
          }}
        >
          <div className="font-semibold mb-1.5 flex items-center gap-1.5" style={{ color: '#ef4444' }}>
            <X className="w-3.5 h-3.5" />
            <span>If skipped:</span>
          </div>
          <ul className="space-y-1 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            {ignoredConsequences.map((item, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                <span className="text-red-500">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* If Followed */}
        <div
          className="p-3 rounded-lg border"
          style={{
            backgroundColor: 'rgba(34, 197, 94, 0.04)',
            borderColor: 'rgba(34, 197, 94, 0.2)',
          }}
        >
          <div className="font-semibold mb-1.5 flex items-center gap-1.5" style={{ color: '#16a34a' }}>
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>If followed:</span>
          </div>
          <ul className="space-y-1 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            {followedBenefits.map((item, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                <span className="text-emerald-500">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
