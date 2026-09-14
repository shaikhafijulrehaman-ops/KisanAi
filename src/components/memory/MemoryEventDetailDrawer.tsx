import React from 'react';
import { FarmMemoryEvent } from '../../types';
import { BookOpen, X } from 'lucide-react';

interface MemoryEventDetailDrawerProps {
  event: FarmMemoryEvent | null;
  onOpenOriginalModule: (event: FarmMemoryEvent) => void;
  onClose: () => void;
}

export const MemoryEventDetailDrawer: React.FC<MemoryEventDetailDrawerProps> = ({
  event,
  onOpenOriginalModule,
  onClose,
}) => {
  if (!event) {
    return (
      <div
        className="p-6 rounded-2xl border text-center text-xs text-text-muted flex flex-col items-center justify-center min-h-[300px]"
        style={{
          backgroundColor: 'var(--surface-subtle)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <BookOpen className="w-8 h-8 text-brand mb-2 opacity-80" />
        <div className="font-semibold text-text-secondary text-sm">Select an Event</div>
        <p className="max-w-xs mt-1 leading-relaxed">
          Click any event on the timeline to inspect its evidence, original AI logic, and outcome trajectory.
        </p>
      </div>
    );
  }

  return (
    <div
      className="p-6 rounded-2xl border flex flex-col justify-between space-y-4"
      style={{
        backgroundColor: 'var(--surface-elevated)',
        borderColor: 'var(--border-subtle)',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-brand font-semibold">
              Archived Record • {event.type}
            </span>
            <h3 className="text-base font-serif font-bold text-text-primary mt-0.5">
              {event.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-xs text-text-muted hover:text-text-primary p-1 rounded-lg"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Timestamp & Source */}
        <div className="flex items-center gap-2 text-xs font-mono text-text-muted">
          <span>{event.timeLabel}</span>
          <span>•</span>
          <span className="capitalize">Source: {event.source}</span>
        </div>

        {/* Narrative Description */}
        <div className="space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
            Detailed Narrative:
          </div>
          <p className="text-xs leading-relaxed text-text-secondary">
            {event.summary}
          </p>
        </div>

        {/* Dynamic Metadata Breakdown */}
        {event.metadata && (
          <div
            className="p-3.5 rounded-xl border text-xs space-y-2"
            style={{
              backgroundColor: 'var(--surface-muted)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="text-[11px] font-bold uppercase tracking-wider text-text-primary">
              Archived Parameters:
            </div>
            {Object.entries(event.metadata).map(([key, val]) => (
              <div key={key} className="flex justify-between gap-2 border-b border-border-subtle/50 pb-1">
                <span className="capitalize text-text-muted">{key.replace(/([A-Z])/g, ' $1')}:</span>
                <span className="font-medium text-text-primary text-right">{String(val)}</span>
              </div>
            ))}
          </div>
        )}

        {/* Outcome note if available */}
        {event.outcome && (
          <div
            className="p-3 rounded-xl border text-xs space-y-1"
            style={{
              backgroundColor: 'rgba(34, 197, 94, 0.08)',
              borderColor: 'rgba(34, 197, 94, 0.25)',
            }}
          >
            <div className="font-bold text-emerald-700">{event.outcome.headline}</div>
            <p className="text-text-secondary text-[11px]">{event.outcome.details}</p>
            <div className="text-[10px] italic text-text-muted pt-1">
              Safety note: {event.outcome.cautiousNote}
            </div>
          </div>
        )}
      </div>

      {/* Action to launch full modal */}
      <div className="pt-3 border-t flex flex-col gap-2" style={{ borderColor: 'var(--border-subtle)' }}>
        <button
          onClick={() => onOpenOriginalModule(event)}
          className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white shadow-sm flex items-center justify-center gap-2"
          style={{ backgroundColor: 'var(--primary)' }}
        >
          <span>Open Full Tool ({event.type === 'DECISION' ? 'Decision Engine' : event.type === 'SIMULATION' ? 'What-If Simulator' : 'Crop Camera'})</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
};
