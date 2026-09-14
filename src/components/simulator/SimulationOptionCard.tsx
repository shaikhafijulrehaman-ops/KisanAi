import React from 'react';
import { SimulationOptionDetail } from '../../types';

interface SimulationOptionCardProps {
  option: SimulationOptionDetail;
  isSelected: boolean;
  isRecommended: boolean;
  onSelect: () => void;
}

export const SimulationOptionCard: React.FC<SimulationOptionCardProps> = ({
  option,
  isSelected,
  isRecommended,
  onSelect,
}) => {
  return (
    <div
      onClick={onSelect}
      className="relative flex flex-col justify-between p-4 rounded-xl cursor-pointer transition-all duration-200 border"
      style={{
        backgroundColor: isSelected
          ? 'var(--surface-elevated)'
          : 'var(--surface-subtle)',
        borderColor: isSelected
          ? 'var(--primary)'
          : 'var(--border-subtle)',
        boxShadow: isSelected
          ? '0 4px 16px rgba(0, 0, 0, 0.08)'
          : 'none',
        transform: isSelected ? 'scale(1.01)' : 'scale(1.0)',
      }}
    >
      <div>
        {/* Top Badges */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span
              className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold font-mono"
              style={{
                backgroundColor: isSelected ? 'var(--primary)' : 'var(--surface-muted)',
                color: isSelected ? '#ffffff' : 'var(--text-secondary)',
              }}
            >
              {option.id}
            </span>
            <span className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {option.name}
            </span>
          </div>

          {isRecommended && (
            <span
              className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
              style={{
                backgroundColor: 'rgba(34, 197, 94, 0.15)',
                color: 'var(--color-leaf-green, #16a34a)',
                border: '1px solid rgba(34, 197, 94, 0.3)',
              }}
            >
              Recommended
            </span>
          )}
        </div>

        {/* Tagline */}
        <p className="text-xs mb-3 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          {option.tagline}
        </p>

        {/* Metric Quick Stats */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div
            className="p-2 rounded-lg"
            style={{ backgroundColor: 'var(--surface-muted)', border: '1px solid var(--border-subtle)' }}
          >
            <div className="text-[10px] uppercase font-medium" style={{ color: 'var(--text-muted)' }}>
              Estimated Cost
            </div>
            <div className="text-xs font-mono font-semibold" style={{ color: 'var(--text-primary)' }}>
              {option.cost}
            </div>
          </div>

          <div
            className="p-2 rounded-lg"
            style={{ backgroundColor: 'var(--surface-muted)', border: '1px solid var(--border-subtle)' }}
          >
            <div className="text-[10px] uppercase font-medium" style={{ color: 'var(--text-muted)' }}>
              Water / Footprint
            </div>
            <div className="text-xs font-mono font-semibold" style={{ color: 'var(--text-primary)' }}>
              {option.waterImpact}
            </div>
          </div>
        </div>

        {/* Outcome Description */}
        <div className="mb-2">
          <div className="text-[10px] font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-secondary)' }}>
            Expected Outcome
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {option.expectedOutcome}
          </p>
        </div>
      </div>

      {/* Main Trade-off */}
      <div
        className="mt-3 pt-2.5 border-t text-[11px] leading-relaxed"
        style={{
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-muted)',
        }}
      >
        <span className="font-semibold" style={{ color: 'var(--warning, #d97706)' }}>Trade-off: </span>
        {option.mainTradeOff}
      </div>
    </div>
  );
};
