import React from 'react';
import { FarmProfile } from '../../types';
import { Sprout } from 'lucide-react';

interface FarmContextStripProps {
  profile: FarmProfile;
  onEditContext?: () => void;
}

const LANGUAGE_NAMES: Record<string, string> = {
  te: 'తెలుగు',
  hi: 'हिन्दी',
  en: 'English',
  ta: 'தமிழ்',
  kn: 'ಕನ್ನಡ',
  mr: 'मराठी',
};

export const FarmContextStrip: React.FC<FarmContextStripProps> = ({ profile, onEditContext }) => {
  const cropText = profile.crop.name || 'Not provided';
  const stageText = profile.crop.stage || 'Not provided';
  const areaText = profile.farm.area ? `${profile.farm.area} ${profile.farm.areaUnit}s` : 'Not provided';
  const waterSourceText = profile.farm.irrigationSource || 'Not provided';
  const lastIrrigationText = profile.conditions.lastIrrigation || 'Not provided';
  const languageText = LANGUAGE_NAMES[profile.farmer.language] || profile.farmer.language;

  const contextItems = [
    { label: 'Crop', value: cropText, highlight: true, isCrop: true },
    { label: 'Growth Stage', value: stageText, highlight: false },
    { label: 'Total Land', value: areaText, highlight: false },
    { label: 'Water Access', value: waterSourceText, highlight: false },
    { label: 'Last Irrigated', value: lastIrrigationText, highlight: false },
    { label: 'Voice Language', value: languageText, highlight: false },
  ];

  return (
    <div
      className="p-4 rounded-xl border border-border-medium bg-surface-1 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 overflow-x-auto"
      role="region"
      aria-label="Farm Context Strip"
    >
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 w-full">
        {contextItems.map((item) => (
          <div key={item.label} className="space-y-0.5 min-w-[110px]">
            <div className="text-[10px] font-mono uppercase text-text-muted tracking-wider">
              {item.label}
            </div>
            <div className={`text-xs font-semibold font-ui truncate flex items-center gap-1.5 ${item.highlight ? 'text-brand' : 'text-text-primary'}`}>
              {item.isCrop && <Sprout className="w-3.5 h-3.5 text-brand shrink-0" />}
              <span>{item.value}</span>
            </div>
          </div>
        ))}
      </div>

      {onEditContext && (
        <button
          type="button"
          onClick={onEditContext}
          className="shrink-0 self-end md:self-center text-xs font-mono font-semibold text-brand hover:underline px-2.5 py-1 rounded-lg border border-brand/20 bg-brand/5 hover:bg-brand/10 transition-colors"
        >
          Edit Details
        </button>
      )}
    </div>
  );
};
