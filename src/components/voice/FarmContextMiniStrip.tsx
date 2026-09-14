import React from 'react';
import { FarmProfile } from '../../types';
import { LANGUAGE_NATIVE_NAMES } from './voiceData';

interface FarmContextMiniStripProps {
  profile: FarmProfile;
}

export const FarmContextMiniStrip: React.FC<FarmContextMiniStripProps> = ({ profile }) => {
  const crop = profile.crop.name || 'Crop';
  const area = profile.farm.area ? `${profile.farm.area} ${profile.farm.areaUnit}` : 'Not provided';
  const stage = profile.crop.stage || 'Not provided';
  const water = profile.farm.irrigationSource || 'Not provided';
  const langName = LANGUAGE_NATIVE_NAMES[profile.farmer.language] || profile.farmer.language;

  const items = [
    { label: 'Crop', value: crop },
    { label: 'Area', value: area },
    { label: 'Stage', value: stage },
    { label: 'Water', value: water },
    { label: 'Language', value: langName },
  ];

  return (
    <div
      className="p-2.5 rounded-xl bg-surface-sunken border border-border-subtle flex items-center justify-between gap-2 overflow-x-auto text-[11px] font-mono"
      role="region"
      aria-label="Active Farm Context"
    >
      <div className="flex items-center gap-1.5 text-text-muted shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-brand" />
        <span className="uppercase text-[10px] tracking-wider">Context:</span>
      </div>

      <div className="flex items-center gap-3 overflow-x-auto">
        {items.map((it, idx) => (
          <div key={idx} className="flex items-center gap-1 shrink-0">
            <span className="text-text-muted">{it.label}:</span>
            <span className="text-text-primary font-semibold truncate max-w-[120px]">
              {it.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
