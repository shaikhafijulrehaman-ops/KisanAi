import React from 'react';
import { SimulationMetricComparison } from '../../types';

interface SimulationMetricRowProps {
  metric: SimulationMetricComparison;
  activeOptionId: 'A' | 'B';
}

export const SimulationMetricRow: React.FC<SimulationMetricRowProps> = ({
  metric,
  activeOptionId,
}) => {
  const isOptionAFavored = metric.favoredOptionId === 'A';
  const isOptionBFavored = metric.favoredOptionId === 'B';

  return (
    <div
      className="grid grid-cols-12 items-center py-2.5 px-3 rounded-lg text-xs transition-colors duration-200"
      style={{
        backgroundColor: 'var(--surface-subtle)',
        border: '1px solid var(--border-subtle)',
      }}
    >
      <div className="col-span-5 font-medium" style={{ color: 'var(--text-secondary)' }}>
        {metric.label}
      </div>

      {/* Option A Value */}
      <div
        className="col-span-3 text-right font-mono transition-all duration-200"
        style={{
          color: activeOptionId === 'A' ? 'var(--text-primary)' : 'var(--text-muted)',
          fontWeight: activeOptionId === 'A' ? 600 : 400,
          backgroundColor:
            isOptionAFavored && activeOptionId === 'A'
              ? 'rgba(34, 197, 94, 0.12)'
              : 'transparent',
          padding: '2px 6px',
          borderRadius: '4px',
        }}
      >
        {metric.optionAValue}
      </div>

      {/* Option B Value */}
      <div
        className="col-span-4 text-right font-mono transition-all duration-200"
        style={{
          color: activeOptionId === 'B' ? 'var(--text-primary)' : 'var(--text-muted)',
          fontWeight: activeOptionId === 'B' ? 600 : 400,
          backgroundColor:
            isOptionBFavored && activeOptionId === 'B'
              ? 'rgba(34, 197, 94, 0.12)'
              : 'transparent',
          padding: '2px 6px',
          borderRadius: '4px',
        }}
      >
        <span className="flex items-center justify-end gap-1.5">
          <span>{metric.optionBValue}</span>
          {metric.displayDifference && (
            <span
              className="text-[10px] px-1.5 py-0.5 rounded font-sans"
              style={{
                backgroundColor: 'var(--surface-muted)',
                color: 'var(--text-muted)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {metric.displayDifference}
            </span>
          )}
        </span>
      </div>
    </div>
  );
};
