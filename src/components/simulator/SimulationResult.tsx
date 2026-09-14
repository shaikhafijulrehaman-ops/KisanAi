import React from 'react';
import { SimulationScenario } from '../../types';
import { CheckCircle2, Scale } from 'lucide-react';

interface SimulationResultProps {
  scenario: SimulationScenario;
  selectedOptionId: 'A' | 'B';
}

export const SimulationResult: React.FC<SimulationResultProps> = ({
  scenario,
  selectedOptionId,
}) => {
  const isAlignedWithRecommendation = selectedOptionId === scenario.recommendedOptionId;

  return (
    <div
      className="p-5 rounded-xl border transition-all duration-200"
      style={{
        backgroundColor: 'var(--surface-elevated)',
        borderColor: isAlignedWithRecommendation
          ? 'var(--primary-border, rgba(46, 125, 50, 0.4))'
          : 'var(--border-subtle)',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      {/* Simulation Result Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full"
            style={{
              backgroundColor: isAlignedWithRecommendation
                ? 'var(--primary)'
                : 'var(--warning, #d97706)',
            }}
          />
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Simulated Outcome
          </span>
        </div>

        <span
          className="text-xs font-medium px-2 py-0.5 rounded inline-flex items-center gap-1"
          style={{
            backgroundColor: isAlignedWithRecommendation
              ? 'rgba(34, 197, 94, 0.1)'
              : 'rgba(234, 179, 8, 0.12)',
            color: isAlignedWithRecommendation
              ? 'var(--primary)'
              : 'var(--warning, #d97706)',
          }}
        >
          {isAlignedWithRecommendation ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Viewing Recommended Path</span>
            </>
          ) : (
            'Viewing Alternative Simulation'
          )}
        </span>
      </div>

      {/* Main Editorial Decision Headline */}
      <h3
        className="text-lg md:text-xl font-serif font-bold mb-3 tracking-tight"
        style={{ color: 'var(--text-primary)' }}
      >
        {scenario.recommendationTitle}
      </h3>

      {/* Why Recommend */}
      <div className="mb-3.5">
        <h4
          className="text-xs font-semibold uppercase tracking-wider mb-1"
          style={{ color: 'var(--primary)' }}
        >
          Why This Is the Best Balance:
        </h4>
        <p className="text-xs md:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {scenario.whyRecommend}
        </p>
      </div>

      {/* Why Not Alternative */}
      <div className="mb-3.5 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
        <h4
          className="text-xs font-semibold uppercase tracking-wider mb-1"
          style={{ color: 'var(--text-muted)' }}
        >
          Why Not The Alternative:
        </h4>
        <p className="text-xs md:text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          {scenario.whyNotAlternative}
        </p>
      </div>

      {/* Uncertainty & What Would Change */}
      <div
        className="p-3 rounded-lg text-xs"
        style={{
          backgroundColor: 'var(--surface-muted)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-1.5 font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
          <Scale className="w-3.5 h-3.5 text-brand" />
          <span>What Could Change This Advice</span>
        </div>
        <p className="leading-relaxed mb-2" style={{ color: 'var(--text-secondary)' }}>
          <span className="font-medium">Primary Uncertainty: </span>
          {scenario.uncertainty}
        </p>
        <div className="font-medium text-[11px] mb-1" style={{ color: 'var(--text-muted)' }}>
          This recommendation flips if:
        </div>
        <ul className="list-disc list-inside space-y-0.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
          {scenario.whatWouldChange.map((condition, idx) => (
            <li key={idx}>{condition}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};
