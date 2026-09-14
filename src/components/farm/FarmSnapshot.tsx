import React from 'react';
import { FarmProfile } from '../../types';
import { CheckCircle2, AlertCircle, Droplets, Leaf } from 'lucide-react';

interface FarmSnapshotProps {
  profile: FarmProfile;
}

export const FarmSnapshot: React.FC<FarmSnapshotProps> = ({ profile }) => {
  return (
    <div className="p-5 md:p-6 rounded-2xl border border-border-medium bg-surface-1 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-border-subtle pb-3">
        <h3 className="font-ui text-sm font-bold uppercase tracking-wider text-text-primary">
          Farm Health Snapshot
        </h3>
        <span className="text-[11px] font-mono text-text-muted">Context Indicators</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Crop Status */}
        <div className="p-3.5 rounded-xl bg-surface-2/60 border border-border-subtle space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-brand font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Crop Status</span>
          </div>
          <div className="text-sm font-bold text-text-primary font-ui">Healthy</div>
          <div className="text-[10px] text-text-muted font-mono">{profile.crop.name}</div>
        </div>

        {/* Water Status */}
        <div className="p-3.5 rounded-xl bg-surface-2/60 border border-border-subtle space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-decision-consider font-medium">
            <Droplets className="w-3.5 h-3.5" />
            <span>Water Status</span>
          </div>
          <div className="text-sm font-bold text-text-primary font-ui">Needs Review</div>
          <div className="text-[10px] text-text-muted font-mono">12h delay window</div>
        </div>

        {/* Crop Stage */}
        <div className="p-3.5 rounded-xl bg-surface-2/60 border border-border-subtle space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-text-muted font-medium">
            <Leaf className="w-3.5 h-3.5 text-brand" />
            <span>Crop Stage</span>
          </div>
          <div className="text-sm font-bold text-text-primary font-ui">{profile.crop.stage || 'Flowering'}</div>
          <div className="text-[10px] text-text-muted font-mono">Sensitive window</div>
        </div>

        {/* Attention Items */}
        <div className="p-3.5 rounded-xl bg-decision-doNowBg/30 border border-decision-doNowBorder/40 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-decision-doNow font-medium">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Attention</span>
          </div>
          <div className="text-sm font-bold text-decision-doNow font-ui">1 Action Item</div>
          <div className="text-[10px] text-decision-doNow font-mono">Leaf check needed</div>
        </div>
      </div>
    </div>
  );
};
