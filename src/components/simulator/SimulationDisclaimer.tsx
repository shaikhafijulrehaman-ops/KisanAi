import React from 'react';
import { AlertTriangle } from 'lucide-react';

export const SimulationDisclaimer: React.FC = () => {
  return (
    <div
      className="p-3 rounded-lg border text-center text-[11px] leading-relaxed flex items-center justify-center gap-1.5"
      style={{
        backgroundColor: 'var(--surface-muted)',
        borderColor: 'var(--border-subtle)',
        color: 'var(--text-muted)',
      }}
    >
      <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
      <span>
        <strong className="text-text-secondary">Important Note: </strong>
        These numbers are estimated guides based on weather forecasts and your crop details. Always check your actual field before spending money or spraying chemicals.
      </span>
    </div>
  );
};
