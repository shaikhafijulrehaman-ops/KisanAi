import React from 'react';
import { FarmProfile, CropObservation } from '../../types';

interface SimulationContextProps {
  profile?: FarmProfile | null;
  latestObservation?: CropObservation | null;
}

export const SimulationContext: React.FC<SimulationContextProps> = ({
  profile,
  latestObservation,
}) => {
  const crop = profile?.crop.name || 'Tomato';
  const stage = profile?.crop.stage || 'Flowering & Early Fruit';
  const soil = profile?.conditions?.soilMoisture || 'Medium (Adequate)';
  const forecast = '60% chance of evening showers (4 PM)';
  const obs = latestObservation ? latestObservation.condition : 'No active alerts';

  return (
    <div
      className="flex flex-wrap items-center gap-3 p-3 rounded-xl border text-xs mb-4"
      style={{
        backgroundColor: 'var(--surface-subtle)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex items-center gap-1.5">
        <span className="font-semibold uppercase tracking-wider text-[10px]" style={{ color: 'var(--text-muted)' }}>
          Active Farm Context:
        </span>
      </div>

      <div className="flex items-center gap-1">
        <span style={{ color: 'var(--text-muted)' }}>Crop:</span>
        <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
          {crop} ({stage})
        </span>
      </div>

      <div className="w-1 h-1 rounded-full bg-border-subtle" />

      <div className="flex items-center gap-1">
        <span style={{ color: 'var(--text-muted)' }}>Soil Moisture:</span>
        <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
          {soil}
        </span>
      </div>

      <div className="w-1 h-1 rounded-full bg-border-subtle" />

      <div className="flex items-center gap-1">
        <span style={{ color: 'var(--text-muted)' }}>Forecast:</span>
        <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
          {forecast}
        </span>
      </div>

      <div className="w-1 h-1 rounded-full bg-border-subtle" />

      <div className="flex items-center gap-1">
        <span style={{ color: 'var(--text-muted)' }}>Latest Scan:</span>
        <span
          className="font-medium px-1.5 py-0.5 rounded text-[11px]"
          style={{
            backgroundColor: latestObservation ? 'rgba(234, 179, 8, 0.15)' : 'var(--surface-muted)',
            color: latestObservation ? 'var(--warning, #d97706)' : 'var(--text-secondary)',
          }}
        >
          {obs}
        </span>
      </div>
    </div>
  );
};
