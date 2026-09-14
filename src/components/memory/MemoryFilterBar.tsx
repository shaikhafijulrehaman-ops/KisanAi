import React from 'react';
import { MemoryEventType } from '../../types';
import { BookOpen, Camera, Brain, Scale, CheckCircle2, Sprout } from 'lucide-react';

interface MemoryFilterBarProps {
  activeFilter: MemoryEventType | 'ALL';
  onFilterChange: (filter: MemoryEventType | 'ALL') => void;
  counts: Record<string, number>;
}

export const MemoryFilterBar: React.FC<MemoryFilterBarProps> = ({
  activeFilter,
  onFilterChange,
  counts,
}) => {
  const filters: { id: MemoryEventType | 'ALL'; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'ALL', label: 'All Events', icon: BookOpen },
    { id: 'OBSERVATION', label: 'Field Checks', icon: Camera },
    { id: 'DECISION', label: 'Decisions', icon: Brain },
    { id: 'SIMULATION', label: 'Comparisons', icon: Scale },
    { id: 'ACTION', label: 'Actions', icon: CheckCircle2 },
    { id: 'OUTCOME', label: 'Outcomes', icon: Sprout },
  ];

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-2 select-none">
      {filters.map((f) => {
        const isActive = activeFilter === f.id;
        const count = f.id === 'ALL' ? counts['ALL'] : counts[f.id] || 0;
        const IconComponent = f.icon;
        return (
          <button
            key={f.id}
            onClick={() => onFilterChange(f.id)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-150 border"
            style={{
              backgroundColor: isActive ? 'var(--primary-subtle, rgba(46, 125, 50, 0.1))' : 'var(--surface-muted)',
              color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
              borderColor: isActive ? 'var(--primary-border, rgba(46, 125, 50, 0.3))' : 'var(--border-subtle)',
            }}
          >
            <IconComponent className="w-3.5 h-3.5 shrink-0" />
            <span>{f.label}</span>
            <span
              className="text-[10px] px-1.5 py-0.2 rounded-full font-mono"
              style={{
                backgroundColor: isActive ? 'rgba(34, 197, 94, 0.2)' : 'var(--surface-subtle)',
                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
              }}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
};
