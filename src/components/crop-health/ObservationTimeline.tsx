import React from 'react';
import { Calendar, CheckCircle2, ChevronRight } from 'lucide-react';
import { CropObservation } from '../../types';

interface ObservationTimelineProps {
  observations: CropObservation[];
  activeObservationId: string;
  onSelectObservation: (obs: CropObservation) => void;
  onCompare: () => void;
}

export const ObservationTimeline: React.FC<ObservationTimelineProps> = ({
  observations,
  activeObservationId,
  onSelectObservation,
  onCompare,
}) => {
  if (observations.length <= 1) return null;

  return (
    <div className="p-4 rounded-2xl bg-surface-1 border border-border-subtle space-y-3" role="region" aria-label="Foliar Observation Timeline">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-mono text-text-muted">
          <Calendar className="w-3.5 h-3.5 text-brand" />
          <span>Foliar Observation Memory ({observations.length} logs)</span>
        </div>

        <button
          type="button"
          onClick={onCompare}
          className="text-xs font-mono font-semibold text-brand hover:underline flex items-center gap-1"
        >
          <span>Compare All</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {observations.map((obs) => {
          const isActive = obs.id === activeObservationId;
          return (
            <button
              key={obs.id}
              type="button"
              onClick={() => onSelectObservation(obs)}
              className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all ${
                isActive
                  ? 'border-brand bg-brand/10 shadow-sm'
                  : 'border-border-subtle bg-surface-2/40 hover:bg-surface-2'
              }`}
            >
              <img
                src={obs.imageUrl}
                alt={obs.condition}
                className="w-12 h-12 rounded-lg object-cover border border-border-subtle shrink-0"
              />

              <div className="flex-1 min-w-0 space-y-0.5">
                <div className="flex items-center justify-between text-[11px] font-mono text-text-muted">
                  <span>{obs.timeLabel}</span>
                  <span className="font-semibold text-brand">{obs.confidence}%</span>
                </div>
                <div className="text-xs font-semibold font-ui text-text-primary truncate">
                  {obs.condition}
                </div>
                <div className="text-[10px] font-mono text-text-muted flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-brand" />
                  <span>Severity: {obs.severity}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
