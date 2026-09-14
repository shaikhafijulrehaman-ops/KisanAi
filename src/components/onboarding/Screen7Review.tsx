import React from 'react';
import { FarmProfile, OnboardingStep } from '../../types';
import { Edit2, Sprout, MapPin, Droplet, User, Calendar, CheckCircle2 } from 'lucide-react';

interface Screen7ReviewProps {
  profile: FarmProfile;
  onEditStep: (step: OnboardingStep) => void;
}

const LANGUAGE_LABELS: Record<string, string> = {
  te: 'తెలుగు (Telugu)',
  hi: 'हिन्दी (Hindi)',
  en: 'English',
  ta: 'தமிழ் (Tamil)',
  kn: 'ಕನ್ನಡ (Kannada)',
  mr: 'मराठी (Marathi)',
};

export const Screen7Review: React.FC<Screen7ReviewProps> = ({
  profile,
  onEditStep,
}) => {
  return (
    <div className="space-y-6" role="region" aria-labelledby="screen-review-title">
      <div className="space-y-2">
        <div className="text-xs font-mono uppercase tracking-widest text-brand font-semibold">
          Step 07 // Final Review
        </div>
        <h2 id="screen-review-title" className="font-editorial text-3xl sm:text-4xl font-semibold text-text-primary">
          Here's what I know about your farm.
        </h2>
        <p className="text-sm text-text-secondary leading-relaxed font-ui">
          Check your details before we initialize your personalized AI decision copilot. You can edit any section.
        </p>
      </div>

      {/* Review Card Grid */}
      <div className="space-y-3.5 pt-2">
        
        {/* Farmer & Location Section */}
        <div className="p-4 rounded-xl border border-border-medium bg-surface-2/40 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-brand/10 text-brand shrink-0 mt-0.5">
              <User className="w-4 h-4" />
            </div>
            <div className="space-y-0.5">
              <div className="text-[11px] font-mono text-text-muted uppercase">Farmer & Location</div>
              <div className="text-sm font-semibold text-text-primary font-ui">{profile.farmer.name || 'Unnamed Farmer'}</div>
              <div className="text-xs text-text-secondary font-ui flex items-center gap-1">
                <MapPin className="w-3 h-3 text-text-muted" />
                <span>{profile.farmer.village}, {profile.farmer.district}, {profile.farmer.state}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onEditStep('farmer')}
            className="text-xs font-semibold text-brand hover:underline inline-flex items-center gap-1 p-1"
          >
            <Edit2 className="w-3 h-3" />
            <span>Edit</span>
          </button>
        </div>

        {/* Farm & Water Section */}
        <div className="p-4 rounded-xl border border-border-medium bg-surface-2/40 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-brand/10 text-brand shrink-0 mt-0.5">
              <Droplet className="w-4 h-4" />
            </div>
            <div className="space-y-0.5">
              <div className="text-[11px] font-mono text-text-muted uppercase">Land & Water Access</div>
              <div className="text-sm font-semibold text-text-primary font-ui">
                {profile.farm.area} {profile.farm.areaUnit}s
              </div>
              <div className="text-xs text-text-secondary font-ui">
                Primary Source: <strong className="text-text-primary">{profile.farm.irrigationSource}</strong>
                {profile.conditions.lastIrrigation && ` · Last watered: ${profile.conditions.lastIrrigation}`}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onEditStep('farm')}
            className="text-xs font-semibold text-brand hover:underline inline-flex items-center gap-1 p-1"
          >
            <Edit2 className="w-3 h-3" />
            <span>Edit</span>
          </button>
        </div>

        {/* Crop & Growth Stage Section */}
        <div className="p-4 rounded-xl border border-border-medium bg-surface-2/40 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-brand/10 text-brand shrink-0 mt-0.5">
              <Sprout className="w-4 h-4" />
            </div>
            <div className="space-y-0.5">
              <div className="text-[11px] font-mono text-text-muted uppercase">Crop & Growth Cycle</div>
              <div className="text-sm font-semibold text-text-primary font-ui">
                {profile.crop.name || 'Tomato'} {profile.crop.variety && `(${profile.crop.variety})`}
              </div>
              <div className="text-xs text-text-secondary font-ui">
                Stage: <strong className="text-brand">{profile.crop.stage}</strong> · Watering: {profile.crop.irrigationFrequency}
              </div>
              {profile.crop.sowingDate && (
                <div className="text-[11px] text-text-muted font-mono flex items-center gap-1 pt-0.5">
                  <Calendar className="w-3 h-3" />
                  <span>Sown on: {profile.crop.sowingDate}</span>
                </div>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onEditStep('crop')}
            className="text-xs font-semibold text-brand hover:underline inline-flex items-center gap-1 p-1"
          >
            <Edit2 className="w-3 h-3" />
            <span>Edit</span>
          </button>
        </div>

        {/* Preferred Language Section */}
        <div className="p-4 rounded-xl border border-border-medium bg-surface-2/40 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-brand/10 text-brand shrink-0 mt-0.5">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div className="space-y-0.5">
              <div className="text-[11px] font-mono text-text-muted uppercase">Interaction Language</div>
              <div className="text-sm font-semibold text-text-primary font-ui">
                {LANGUAGE_LABELS[profile.farmer.language] || 'Telugu'}
              </div>
              <div className="text-xs text-text-secondary font-ui">
                Voice & Visual Advice will be synthesized in this language.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onEditStep('language')}
            className="text-xs font-semibold text-brand hover:underline inline-flex items-center gap-1 p-1"
          >
            <Edit2 className="w-3 h-3" />
            <span>Edit</span>
          </button>
        </div>

      </div>
    </div>
  );
};
