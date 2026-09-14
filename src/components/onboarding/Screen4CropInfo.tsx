import React, { useState } from 'react';
import { CropInfo } from '../../types';
import { Sprout } from 'lucide-react';

interface Screen4CropInfoProps {
  crop: CropInfo;
  onChange: <K extends keyof CropInfo>(field: K, value: CropInfo[K]) => void;
}

const COMMON_CROPS = [
  { id: 'Tomato', name: 'Tomato (టమోటా)', tag: 'Horticulture', season: 'Rabi / Summer' },
  { id: 'Rice', name: 'Paddy / Rice (వరి)', tag: 'Cereal', season: 'Kharif / Rabi' },
  { id: 'Chilli', name: 'Chilli (మిర్చి)', tag: 'Spice', season: 'Kharif / Annual' },
  { id: 'Maize', name: 'Maize (మొక్కజొన్న)', tag: 'Grain', season: 'Year-round' },
  { id: 'Groundnut', name: 'Groundnut (వేరుశనగ)', tag: 'Oilseed', season: 'Rabi' },
  { id: 'Cotton', name: 'Cotton (పత్తి)', tag: 'Commercial', season: 'Kharif' },
  { id: 'Other', name: 'Other Crop', tag: 'Field Crop', season: 'Custom' },
];

export const Screen4CropInfo: React.FC<Screen4CropInfoProps> = ({
  crop,
  onChange,
}) => {
  const isPresetCrop = COMMON_CROPS.some(c => c.id === crop.name && c.id !== 'Other');
  const [showOtherInput, setShowOtherInput] = useState<boolean>(!isPresetCrop && crop.name !== '');

  const handleSelectCrop = (cropId: string) => {
    if (cropId === 'Other') {
      setShowOtherInput(true);
      onChange('name', '');
    } else {
      setShowOtherInput(false);
      onChange('name', cropId);
    }
  };

  return (
    <div className="space-y-6" role="region" aria-labelledby="screen-crop-title">
      <div className="space-y-2">
        <div className="text-xs font-mono uppercase tracking-widest text-brand font-semibold">
          Step 04 // Crop Selection
        </div>
        <h2 id="screen-crop-title" className="font-editorial text-3xl sm:text-4xl font-semibold text-text-primary">
          What are you growing?
        </h2>
        <p className="text-sm text-text-secondary leading-relaxed font-ui">
          Select your main crop for this season. You can add more plots and secondary crops later.
        </p>
      </div>

      {/* Selectable Crop Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2" role="radiogroup" aria-label="Crop selection">
        {COMMON_CROPS.map((c) => {
          const isSelected = (c.id === 'Other' && showOtherInput) || (!showOtherInput && crop.name === c.id);
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => handleSelectCrop(c.id)}
              className={`p-3.5 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between min-h-[96px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                isSelected
                  ? 'border-2 border-brand bg-brand/5 shadow-sm scale-[1.02]'
                  : 'border-border-medium bg-surface-1 hover:border-brand/40 hover:bg-surface-2/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-lg bg-brand/10 text-brand flex items-center justify-center">
                  <Sprout className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-surface-2 text-text-muted">
                  {c.tag}
                </span>
              </div>
              <div className="mt-2">
                <div className={`text-xs sm:text-sm font-semibold font-ui leading-tight ${isSelected ? 'text-brand' : 'text-text-primary'}`}>
                  {c.name}
                </div>
                <div className="text-[10px] text-text-muted mt-0.5 font-mono">
                  {c.season}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* If "Other" crop is chosen */}
      {showOtherInput && (
        <div className="space-y-1.5 pt-1 animate-scale-in">
          <label htmlFor="other-crop-name" className="block text-xs font-semibold uppercase tracking-wider font-ui text-text-primary">
            Specify Crop Name <span className="text-decision-doNow">*</span>
          </label>
          <input
            id="other-crop-name"
            type="text"
            required
            value={crop.name}
            onChange={(e) => onChange('name', e.target.value)}
            placeholder="e.g. Brinjal, Sugarcane, Onion"
            className="w-full px-4 py-3 rounded-xl border border-border-strong bg-surface-sunken text-text-primary text-sm font-ui focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          />
        </div>
      )}

      {/* Sowing Date & Variety Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
        <div className="space-y-1.5">
          <label htmlFor="sowing-date" className="block text-xs font-semibold uppercase tracking-wider font-ui text-text-primary">
            Sowing Date / విత్తిన తేదీ <span className="text-decision-doNow">*</span>
          </label>
          <div className="relative">
            <input
              id="sowing-date"
              type="date"
              required
              value={crop.sowingDate}
              onChange={(e) => onChange('sowingDate', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border-strong bg-surface-sunken text-text-primary text-sm font-ui focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="crop-variety" className="block text-xs font-semibold uppercase tracking-wider font-ui text-text-primary">
            Seed Variety / విత్తన రకం <span className="text-text-muted font-normal">(Optional)</span>
          </label>
          <input
            id="crop-variety"
            type="text"
            value={crop.variety}
            onChange={(e) => onChange('variety', e.target.value)}
            placeholder="e.g. US-440 / Hybrid"
            className="w-full px-4 py-3 rounded-xl border border-border-strong bg-surface-sunken text-text-primary text-sm font-ui placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          />
        </div>
      </div>
    </div>
  );
};
