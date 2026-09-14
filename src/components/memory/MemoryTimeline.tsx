import React from 'react';
import { FarmMemoryEvent } from '../../types';
import { MemoryEventCard } from './MemoryEventCard';

interface MemoryTimelineProps {
  events: FarmMemoryEvent[];
  selectedEventId?: string;
  onSelectEvent: (event: FarmMemoryEvent) => void;
  onActionComplete: (eventId: string) => void;
  onOpenDetail: (event: FarmMemoryEvent) => void;
}

export const MemoryTimeline: React.FC<MemoryTimelineProps> = ({
  events,
  selectedEventId,
  onSelectEvent,
  onActionComplete,
  onOpenDetail,
}) => {
  // Group events by dateGroup
  const groups: { label: string; key: 'TODAY' | 'YESTERDAY' | 'THIS_WEEK' }[] = [
    { label: 'TODAY', key: 'TODAY' },
    { label: 'YESTERDAY', key: 'YESTERDAY' },
    { label: 'THIS WEEK', key: 'THIS_WEEK' },
  ];

  return (
    <div className="space-y-6">
      {groups.map((group) => {
        const groupEvents = events.filter((e) => e.dateGroup === group.key);
        if (groupEvents.length === 0) return null;

        return (
          <div key={group.key} className="space-y-3">
            {/* Date Group Label */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-text-muted">
                {group.label}
              </span>
              <div className="flex-1 h-px bg-border-subtle" />
            </div>

            {/* Vertical Connected Timeline Container */}
            <div className="relative pl-6 md:pl-8 space-y-4 border-l-2 border-border-subtle ml-3">
              {groupEvents.map((ev, idx) => (
                <div key={ev.id} className="relative group">
                  {/* Timeline Dot on the Rail */}
                  <div
                    className="absolute -left-[31px] md:-left-[39px] top-4 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors duration-200"
                    style={{
                      backgroundColor: ev.id === selectedEventId ? 'var(--primary)' : 'var(--surface-base)',
                      borderColor: ev.id === selectedEventId ? 'var(--primary)' : 'var(--border-medium)',
                    }}
                  >
                    <div
                      className="w-1.5 h-1.5 rounded-full"
                      style={{
                        backgroundColor: ev.id === selectedEventId ? '#ffffff' : 'var(--text-muted)',
                      }}
                    />
                  </div>

                  {/* Connecting Down Arrow between sequential events */}
                  {idx < groupEvents.length - 1 && (
                    <div className="absolute -left-[27px] md:-left-[35px] bottom-[-14px] text-[10px] text-text-muted select-none">
                      ↓
                    </div>
                  )}

                  {/* Event Card */}
                  <MemoryEventCard
                    event={ev}
                    isSelected={ev.id === selectedEventId}
                    onSelect={() => onSelectEvent(ev)}
                    onActionComplete={onActionComplete}
                    onOpenDetail={onOpenDetail}
                  />
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
