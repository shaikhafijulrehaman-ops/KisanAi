import React from 'react';
import { MemorySummary } from '../../types';

interface MemorySummaryBarProps {
  summary: MemorySummary;
  onViewTimelineClick?: () => void;
}

export const MemorySummaryBar: React.FC<MemorySummaryBarProps> = ({
  summary,
  onViewTimelineClick,
}) => {
  return (
    <div
      className="p-5 md:p-6 rounded-2xl border transition-all duration-200"
      style={{
        backgroundColor: 'var(--surface-elevated)',
        borderColor: 'var(--border-subtle)',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--primary)' }}>
            Farm Story Summary • {summary.periodLabel}
          </span>
          <h3 className="text-lg md:text-xl font-serif font-bold tracking-tight mt-0.5" style={{ color: 'var(--text-primary)' }}>
            {summary.farmStoryHeadline}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
            style={{
              backgroundColor: 'rgba(34, 197, 94, 0.12)',
              color: 'var(--primary)',
              border: '1px solid rgba(34, 197, 94, 0.25)',
            }}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Trend: Improving</span>
          </span>
        </div>
      </div>

      {/* Editorial Narrative */}
      <p className="text-xs md:text-sm leading-relaxed mb-5" style={{ color: 'var(--text-secondary)' }}>
        {summary.farmStorySummary}
      </p>

      {/* Simple 4-Metric Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="p-2.5 rounded-xl" style={{ backgroundColor: 'var(--surface-muted)' }}>
          <div className="text-[10px] uppercase font-medium" style={{ color: 'var(--text-muted)' }}>
            Observations
          </div>
          <div className="text-lg font-mono font-bold mt-0.5" style={{ color: 'var(--text-primary)' }}>
            {summary.observationCount}
          </div>
        </div>

        <div className="p-2.5 rounded-xl" style={{ backgroundColor: 'var(--surface-muted)' }}>
          <div className="text-[10px] uppercase font-medium" style={{ color: 'var(--text-muted)' }}>
            AI Decisions
          </div>
          <div className="text-lg font-mono font-bold mt-0.5" style={{ color: 'var(--text-primary)' }}>
            {summary.decisionCount}
          </div>
        </div>

        <div className="p-2.5 rounded-xl" style={{ backgroundColor: 'var(--surface-muted)' }}>
          <div className="text-[10px] uppercase font-medium" style={{ color: 'var(--text-muted)' }}>
            Actions Completed
          </div>
          <div className="text-lg font-mono font-bold mt-0.5" style={{ color: 'var(--primary)' }}>
            {summary.actionCompletedCount}
          </div>
        </div>

        <div className="p-2.5 rounded-xl" style={{ backgroundColor: 'var(--surface-muted)' }}>
          <div className="text-[10px] uppercase font-medium" style={{ color: 'var(--text-muted)' }}>
            Follow-ups
          </div>
          <div className="text-lg font-mono font-bold mt-0.5" style={{ color: 'var(--text-primary)' }}>
            {summary.followUpCount}
          </div>
        </div>
      </div>

      {onViewTimelineClick && (
        <div className="mt-4 pt-3 flex justify-end">
          <button
            onClick={onViewTimelineClick}
            className="text-xs font-semibold px-4 py-2 rounded-xl text-white transition-all shadow-md"
            style={{ backgroundColor: 'var(--primary)' }}
          >
            Explore Full Timeline ↓
          </button>
        </div>
      )}
    </div>
  );
};
