import React from 'react';
import { FarmProfile } from '../../types';
import { Sprout, MapPin, ArrowLeft, Sparkles, CheckCircle2 } from 'lucide-react';

interface WorkspacePlaceholderProps {
  profile: FarmProfile;
  onBackToLanding: () => void;
  onEditProfile: () => void;
}

export const WorkspacePlaceholder: React.FC<WorkspacePlaceholderProps> = ({
  profile,
  onBackToLanding,
  onEditProfile,
}) => {
  return (
    <div className="min-h-[85vh] flex flex-col justify-center max-w-4xl mx-auto py-12 px-4 sm:px-6 space-y-8 animate-fade-rise">
      
      {/* Top Banner indicating Farm Profile completion */}
      <div className="p-4 rounded-xl bg-brand/10 border border-brand/30 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-2.5 h-2.5 rounded-full bg-brand animate-ping" />
          <span className="text-xs font-mono uppercase tracking-wider text-brand font-bold">
            Farm Profile Configured
          </span>
        </div>
        <span className="text-xs font-mono text-text-muted">
          Ready for Live Daily Copilot & Today's Farm Plan
        </span>
      </div>

      {/* Main Workspace Card */}
      <div className="rounded-2xl border border-border-medium bg-surface-1 p-6 sm:p-10 shadow-card space-y-8">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border-subtle">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-brand font-semibold">
              <Sprout className="w-4 h-4" />
              <span>{profile.farm.area} {profile.farm.areaUnit}s · {profile.crop.name || 'Tomato'} Plot</span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-text-primary">
              Welcome, {profile.farmer.name || 'Farmer'}!
            </h1>
            <div className="text-xs text-text-secondary flex items-center gap-1.5 font-ui">
              <MapPin className="w-3.5 h-3.5 text-text-muted" />
              <span>{profile.farmer.village}, {profile.farmer.district}, {profile.farmer.state}</span>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-2 border border-border-strong text-xs font-mono text-text-primary">
            <CheckCircle2 className="w-4 h-4 text-brand" />
            <span>Profile Initialized</span>
          </div>
        </div>

        {/* Profile Details at a Glance */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-surface-2/50 border border-border-subtle space-y-1">
            <div className="text-[11px] font-mono uppercase text-text-muted">Primary Crop</div>
            <div className="text-base font-bold text-text-primary font-ui">{profile.crop.name}</div>
            <div className="text-xs text-brand font-medium">Stage: {profile.crop.stage}</div>
          </div>

          <div className="p-4 rounded-xl bg-surface-2/50 border border-border-subtle space-y-1">
            <div className="text-[11px] font-mono uppercase text-text-muted">Water Setup</div>
            <div className="text-base font-bold text-text-primary font-ui">{profile.farm.irrigationSource}</div>
            <div className="text-xs text-text-secondary font-medium">{profile.crop.irrigationFrequency}</div>
          </div>

          <div className="p-4 rounded-xl bg-surface-2/50 border border-border-subtle space-y-1">
            <div className="text-[11px] font-mono uppercase text-text-muted">Soil Profile</div>
            <div className="text-base font-bold text-text-primary font-ui">{profile.conditions.soilType || 'Loamy'}</div>
            <div className="text-xs text-text-secondary font-medium">Moisture: {profile.conditions.soilMoisture || 'Normal'}</div>
          </div>
        </div>

        {/* Live Workspace Ready Box */}
        <div className="p-6 rounded-xl bg-surface-sunken border border-border-strong space-y-3">
          <div className="flex items-center gap-2 text-brand">
            <Sparkles className="w-4 h-4" />
            <h3 className="text-xs font-mono uppercase tracking-widest font-bold">
              Your farm workspace is ready.
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-text-secondary leading-relaxed font-ui">
            Your workspace serves as your live daily copilot hub featuring the real-time <strong className="text-text-primary">Today's Farm Plan</strong> (DO NOW, CONSIDER LATER, MONITOR) and the instant action engine <strong className="text-text-primary">"WHAT SHOULD I DO NOW?"</strong>.
          </p>
        </div>

        {/* Navigation Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onBackToLanding}
            className="px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider border border-border-medium bg-surface-2 text-text-primary hover:border-brand transition-all inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Landing Page</span>
          </button>

          <button
            type="button"
            onClick={onEditProfile}
            className="px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider text-brand hover:underline font-ui"
          >
            Edit Farm Details
          </button>
        </div>

      </div>
    </div>
  );
};
