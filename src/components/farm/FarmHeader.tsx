import React from 'react';
import { FarmProfile } from '../../types';
import { MapPin, Sprout } from 'lucide-react';

interface FarmHeaderProps {
  profile: FarmProfile;
}

export const FarmHeader: React.FC<FarmHeaderProps> = ({ profile }) => {
  const farmerFirstName = profile.farmer.name.trim().split(' ')[0] || 'Farmer';
  const cropName = profile.crop.name || 'Your Crop';
  const areaText = `${profile.farm.area} ${profile.farm.areaUnit}${parseFloat(profile.farm.area) > 1 ? 's' : ''}`;
  const farmLocationLabel = profile.farmer.village && profile.farmer.district
    ? `Farm: ${profile.farmer.village}, ${profile.farmer.district}`
    : `Farm: ${profile.farmer.district || profile.farmer.village || 'Local Farm'}`;

  return (
    <div className="space-y-4" role="region" aria-label="Farm Overview Header">
      {/* Status Eyebrow */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand/10 border border-brand/25 text-brand text-xs font-mono font-semibold">
          <span className="w-2 h-2 rounded-full bg-brand animate-pulse" aria-hidden="true" />
          <span>Active Farm Copilot</span>
          <span className="text-border-strong">•</span>
          <span className="text-text-muted font-normal">Demo Farm</span>
        </div>

        <div className="text-xs font-mono text-text-muted">
          Today · {new Date().toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}
        </div>
      </div>

      {/* Main Greeting & Farm Identity */}
      <div className="space-y-1.5">
        <h1 className="font-editorial text-3xl sm:text-5xl md:text-6xl font-normal text-text-primary tracking-tight">
          Good morning, <span className="font-medium italic text-brand">{farmerFirstName}</span>.
        </h1>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm sm:text-base text-text-secondary font-ui">
          <span className="font-semibold text-text-primary flex items-center gap-1.5">
            <Sprout className="w-4 h-4 text-brand" aria-hidden="true" />
            {cropName} Farm
          </span>
          <span className="text-border-strong">•</span>
          <span className="font-mono text-text-primary text-xs sm:text-sm">{areaText}</span>
          {farmLocationLabel && (
            <>
              <span className="text-border-strong">•</span>
              <span className="flex items-center gap-1 text-xs sm:text-sm text-text-muted">
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                {farmLocationLabel}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
