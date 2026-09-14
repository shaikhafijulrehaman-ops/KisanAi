import React from 'react';
import { SimulationHistoryItem } from '../../types';

interface SimulationHistoryProps {
  history: SimulationHistoryItem[];
  onSelectHistoryItem: (item: SimulationHistoryItem) => void;
}

export const SimulationHistory: React.FC<SimulationHistoryProps> = ({
  history,
  onSelectHistoryItem,
}) => {
  if (history.length === 0) {
    return (
      <div
        className="p-4 rounded-xl border text-center text-xs"
        style={{
          backgroundColor: 'var(--surface-subtle)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-muted)',
        }}
      >
        <span>No previous simulations in this session yet. Explore options above to build history.</span>
      </div>
    );
  }

  return (
    <div
      className="p-4 rounded-xl border"
      style={{
        backgroundColor: 'var(--surface-subtle)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex items-center justify-between mb-2.5">
        <h4
          className="text-xs font-bold uppercase tracking-wider"
          style={{ color: 'var(--text-primary)' }}
        >
          Session Simulation History ({history.length})
        </h4>
        <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
          Active Session Memory
        </span>
      </div>

      <div className="space-y-2">
        {history.slice(-4).reverse().map((item) => (
          <div
            key={item.id}
            onClick={() => onSelectHistoryItem(item)}
            className="flex items-center justify-between p-2.5 rounded-lg border text-xs cursor-pointer transition-all duration-150 hover:opacity-90"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div>
              <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                {item.scenarioTitle}
              </div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                Simulated: <span className="font-medium text-text-secondary">{item.selectedOptionName}</span>
              </div>
            </div>

            <div className="text-right">
              <span
                className="text-[10px] px-2 py-0.5 rounded font-mono font-medium"
                style={{
                  backgroundColor: item.alignedWithAI
                    ? 'rgba(34, 197, 94, 0.1)'
                    : 'rgba(234, 179, 8, 0.12)',
                  color: item.alignedWithAI
                    ? 'var(--primary)'
                    : 'var(--warning, #d97706)',
                }}
              >
                {item.alignedWithAI ? 'AI Matched' : 'Alternative'}
              </span>
              <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {item.timestamp}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
