import React from 'react';
import { FarmMemoryEvent } from '../../types';
import {
  Camera,
  Brain,
  Scale,
  CheckCircle2,
  RefreshCw,
  Sprout,
  ShoppingBag,
  IndianRupee,
  Pin,
  Check,
} from 'lucide-react';

interface MemoryEventCardProps {
  event: FarmMemoryEvent;
  isSelected?: boolean;
  onSelect?: () => void;
  onActionComplete?: (eventId: string) => void;
  onOpenDetail?: (event: FarmMemoryEvent) => void;
}

export const MemoryEventCard: React.FC<MemoryEventCardProps> = ({
  event,
  isSelected,
  onSelect,
  onActionComplete,
  onOpenDetail,
}) => {
  const renderIcon = () => {
    switch (event.type) {
      case 'OBSERVATION':
        return <Camera className="w-4 h-4 text-brand" />;
      case 'DECISION':
        return <Brain className="w-4 h-4 text-brand" />;
      case 'SIMULATION':
        return <Scale className="w-4 h-4 text-brand" />;
      case 'ACTION':
        return <CheckCircle2 className="w-4 h-4 text-blue-500" />;
      case 'FOLLOW_UP':
        return <RefreshCw className="w-4 h-4 text-brand" />;
      case 'OUTCOME':
        return <Sprout className="w-4 h-4 text-emerald-600" />;
      case 'HARVEST_OPPORTUNITY':
        return <Sprout className="w-4 h-4 text-amber-500" />;
      case 'LISTING_PERMISSION':
      case 'LISTING_PUBLISHED':
        return <ShoppingBag className="w-4 h-4 text-emerald-600" />;
      case 'SALE':
        return <IndianRupee className="w-4 h-4 text-emerald-600" />;
      default:
        return <Pin className="w-4 h-4 text-brand" />;
    }
  };

  const getBadgeColor = () => {
    if (event.severity === 'High') return '#ef4444';
    if (event.severity === 'Moderate') return '#f59e0b';
    if (event.type === 'ACTION') return '#3b82f6';
    if (event.type === 'OUTCOME') return 'var(--primary, #16a34a)';
    if (event.type === 'LISTING_PUBLISHED' || event.type === 'SALE') return '#059669';
    return 'var(--text-secondary)';
  };

  return (
    <div
      onClick={onSelect}
      className="p-4 md:p-5 rounded-xl border transition-all duration-200 cursor-pointer relative"
      style={{
        backgroundColor: isSelected ? 'var(--surface-elevated)' : 'var(--surface-subtle)',
        borderColor: isSelected ? 'var(--primary)' : 'var(--border-subtle)',
        boxShadow: isSelected ? '0 4px 14px rgba(0,0,0,0.06)' : 'none',
      }}
    >
      {/* Top Meta Line */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <span className="flex items-center">{renderIcon()}</span>
          <span className="text-[10px] font-mono uppercase tracking-wider font-semibold" style={{ color: 'var(--text-muted)' }}>
            {event.type}
          </span>
          <span className="text-xs text-text-muted">•</span>
          <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
            {event.timeLabel}
          </span>
        </div>

        {event.badge && (
          <span
            className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full uppercase tracking-wider"
            style={{
              backgroundColor: 'var(--surface-muted)',
              color: getBadgeColor(),
              border: '1px solid var(--border-subtle)',
            }}
          >
            {event.badge}
          </span>
        )}
      </div>

      {/* Main Title */}
      <h4 className="text-sm md:text-base font-semibold tracking-tight mb-1.5" style={{ color: 'var(--text-primary)' }}>
        {event.title}
      </h4>

      {/* Narrative Summary */}
      <p className="text-xs leading-relaxed mb-3" style={{ color: 'var(--text-secondary)' }}>
        {event.summary}
      </p>

      {/* Dynamic Action / Interaction Area */}
      {event.type === 'ACTION' && event.farmerAction && (
        <div
          className="p-3 rounded-lg border mt-2 flex items-center justify-between gap-3 text-xs"
          style={{
            backgroundColor: 'var(--surface-muted)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div>
            <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              {event.farmerAction.title}
            </div>
            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Status: {event.farmerAction.status === 'completed' ? `Completed (${event.farmerAction.completedAt})` : 'Pending action'}
            </div>
          </div>

          {event.farmerAction.status !== 'completed' ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (onActionComplete) onActionComplete(event.id);
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white shadow-sm transition-transform active:scale-95 inline-flex items-center gap-1"
              style={{ backgroundColor: 'var(--primary)' }}
            >
              <Check className="w-3.5 h-3.5" />
              <span>Mark Done</span>
            </button>
          ) : (
            <span className="text-xs font-mono font-medium text-emerald-600 inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Done</span>
            </span>
          )}
        </div>
      )}

      {/* Outcome Cautious Language Callout */}
      {event.outcome && (
        <div
          className="p-3 rounded-lg border mt-2 text-xs"
          style={{
            backgroundColor: 'rgba(34, 197, 94, 0.05)',
            borderColor: 'rgba(34, 197, 94, 0.2)',
          }}
        >
          <div className="font-semibold mb-0.5 text-emerald-700 flex items-center gap-1.5">
            <Sprout className="w-3.5 h-3.5" />
            <span>{event.outcome.headline}</span>
          </div>
          <p className="leading-relaxed text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            {event.outcome.details}
          </p>
          <p className="italic text-[10px] mt-1 text-text-muted">
            Note: {event.outcome.cautiousNote}
          </p>
        </div>
      )}

      {/* Bottom CTA to view original Phase 5 / 6 / 7 components */}
      <div className="mt-3 pt-2.5 border-t flex items-center justify-between text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
        <span className="text-[11px] font-mono text-text-muted">
          {event.crop} • Linked to Farm Memory
        </span>

        {onOpenDetail && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetail(event);
            }}
            className="text-[11px] font-semibold text-brand hover:underline flex items-center gap-1"
          >
            <span>View Full Detail</span>
            <span>→</span>
          </button>
        )}
      </div>
    </div>
  );
};
