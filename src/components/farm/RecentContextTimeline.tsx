import React from 'react';
import { Calendar, CheckCircle2, Clock, ArrowRight } from 'lucide-react';
import { FarmProfile } from '../../types';

interface RecentContextTimelineProps {
  profile: FarmProfile;
  onOpenMemory?: () => void;
}

export const RecentContextTimeline: React.FC<RecentContextTimelineProps> = ({ profile, onOpenMemory }) => {
  const cropName = profile.crop.name || 'Crop';
  const lastIrrigated = profile.conditions.lastIrrigation || '2 days ago';

  const timelineEvents = [
    {
      timeLabel: 'Yesterday',
      title: 'Irrigation & Moisture Recorded',
      detail: `Watered via ${profile.farm.irrigationSource || 'Borewell'}. Soil moisture noted as ${profile.conditions.soilMoisture || 'Adequate'}.`,
      status: 'completed',
      icon: CheckCircle2,
      badge: lastIrrigated,
    },
    {
      timeLabel: 'Today · Active',
      title: `${cropName} Daily Farm Plan Calibrated`,
      detail: `Generated 1 immediate action (Fungicide spray review) and 2 monitoring items tailored to ${profile.crop.stage || 'Flowering'} stage.`,
      status: 'active',
      icon: Clock,
      badge: 'Current Focus',
    },
    {
      timeLabel: 'Next 48 Hours',
      title: 'Weather Watch & Post-Spray Assessment',
      detail: 'Monitoring humidity trend. Expect prompt to confirm leaf spots remission after scheduled treatment.',
      status: 'upcoming',
      icon: ArrowRight,
      badge: 'Upcoming',
    },
  ];

  return (
    <div className="p-6 rounded-2xl border border-border-subtle bg-surface-1 shadow-sm space-y-4" role="region" aria-label="Farm Activity Timeline">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-brand" aria-hidden="true" />
          <h3 className="font-editorial text-xl font-semibold text-text-primary">
            Recent Farm Activity & Context
          </h3>
        </div>
        <div className="flex items-center gap-2">
          {onOpenMemory && (
            <button
              onClick={onOpenMemory}
              className="text-xs font-semibold font-ui text-brand hover:underline flex items-center gap-1"
            >
              <span>View Farm Memory Story</span>
              <span>→</span>
            </button>
          )}
          <span className="text-xs font-mono text-text-muted bg-surface-sunken px-2.5 py-1 rounded-full border border-border-subtle">
            Auto-Synced
          </span>
        </div>
      </div>

      <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-border-subtle">
        {timelineEvents.map((evt, idx) => {
          const Icon = evt.icon;
          const isActive = evt.status === 'active';
          return (
            <div key={idx} className="relative space-y-1">
              {/* Dot on line */}
              <div
                className={`absolute -left-[27px] top-1 w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                  isActive
                    ? 'bg-brand border-surface-0 shadow-[0_0_8px_rgba(16,185,129,0.5)]'
                    : evt.status === 'completed'
                    ? 'bg-surface-2 border-brand text-brand'
                    : 'bg-surface-2 border-border-subtle text-text-muted'
                }`}
                aria-hidden="true"
              >
                {isActive && <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`text-xs font-mono font-medium ${isActive ? 'text-brand' : 'text-text-muted'}`}>
                  {evt.timeLabel}
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-surface-sunken border border-border-subtle text-text-secondary">
                  {evt.badge}
                </span>
              </div>

              <div className="text-sm font-semibold font-ui text-text-primary flex items-center gap-1.5">
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-brand' : 'text-text-muted'}`} aria-hidden="true" />
                {evt.title}
              </div>

              <p className="text-xs text-text-secondary font-ui leading-relaxed">
                {evt.detail}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
