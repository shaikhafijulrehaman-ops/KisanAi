import React from 'react';
import { CropInfo } from '../../types';
import { SelectionCard } from './SelectionCard';
import { Info } from 'lucide-react';

interface Screen5IrrigationStageProps {
  crop: CropInfo;
  onChange: <K extends keyof CropInfo>(field: K, value: CropInfo[K]) => void;
}

const CROP_STAGES = [
  { id: 'Newly planted', title: 'Newly Planted / Sprouting', subtitle: 'Germination & seedling' },
  { id: 'Growing', title: 'Growing (Vegetative)', subtitle: 'Canopy expansion & green growth' },
  { id: 'Flowering', title: 'Flowering (పూత దశ)', subtitle: 'Critical water sensitivity' },
  { id: 'Fruiting', title: 'Fruiting / Grain Fill (కాత దశ)', subtitle: 'Bulking & weight gain' },
  { id: 'Near harvest', title: 'Near Harvest (కోతకు సిద్ధం)', subtitle: 'Maturation & drying' },
];

const IRRIGATION_FREQUENCIES = [
  { id: 'Daily', title: 'Daily (రోజూ)' },
  { id: 'Every 2-3 days', title: 'Every 2–3 Days' },
  { id: 'Weekly', title: 'Weekly (వారానికి ఒకసారి)' },
  { id: 'Only when needed', title: 'Only When Needed' },
  { id: 'Rain-fed', title: 'Rain-fed (No pumping)' },
];

export const Screen5IrrigationStage: React.FC<Screen5IrrigationStageProps> = ({
  crop,
  onChange,
}) => {
  return (
    <div className="space-y-6" role="region" aria-labelledby="screen-stage-title">
      <div className="space-y-2">
        <div className="text-xs font-mono uppercase tracking-widest text-brand font-semibold">
          Step 05 // Crop Stage & Watering
        </div>
        <h2 id="screen-stage-title" className="font-editorial text-3xl sm:text-4xl font-semibold text-text-primary">
          Where is your crop right now?
        </h2>
        <p className="text-sm text-text-secondary leading-relaxed font-ui">
          Plant water needs change dramatically during flowering or fruiting compared to early growth.
        </p>
      </div>

      {/* Why We Ask Callout */}
      <div className="p-3.5 rounded-xl bg-brand/5 border border-brand/20 flex items-start gap-3">
        <Info className="w-4 h-4 text-brand shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs text-text-secondary leading-relaxed font-ui">
          <strong className="text-text-primary">Why we ask: </strong>
          Overwatering during flowering can cause flowers to drop. KisanAI tracks the physiological stage to safeguard your final harvest yield.
        </p>
      </div>

      {/* Crop Stage Selection Tiles */}
      <div className="space-y-2 pt-1">
        <label className="block text-xs font-semibold uppercase tracking-wider font-ui text-text-primary">
          Current Crop Stage <span className="text-decision-doNow">*</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="radiogroup" aria-label="Crop growth stage">
          {CROP_STAGES.map((s) => (
            <SelectionCard
              key={s.id}
              id={s.id}
              title={s.title}
              subtitle={s.subtitle}
              isSelected={crop.stage === s.id}
              onSelect={(id) => onChange('stage', id)}
            />
          ))}
        </div>
      </div>

      {/* Irrigation Frequency */}
      <div className="space-y-2 pt-2">
        <label className="block text-xs font-semibold uppercase tracking-wider font-ui text-text-primary">
          Usual Watering Schedule <span className="text-decision-doNow">*</span>
        </label>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Irrigation frequency">
          {IRRIGATION_FREQUENCIES.map((freq) => {
            const isSelected = crop.irrigationFrequency === freq.id;
            return (
              <button
                key={freq.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onChange('irrigationFrequency', freq.id)}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold font-ui border transition-all ${
                  isSelected
                    ? 'border-brand bg-brand text-text-inverse shadow-sm'
                    : 'border-border-strong bg-surface-2 text-text-secondary hover:text-text-primary hover:border-brand/40'
                }`}
              >
                {freq.title}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
