import React from 'react';
import { FarmBasics } from '../../types';
import { SelectionCard } from './SelectionCard';

interface Screen3FarmBasicsProps {
  farm: FarmBasics;
  onChange: <K extends keyof FarmBasics>(field: K, value: FarmBasics[K]) => void;
}

const IRRIGATION_SOURCES = [
  { id: 'Borewell', title: 'Borewell', subtitle: 'Groundwater tube well' },
  { id: 'Canal', title: 'Canal', subtitle: 'Government / reservoir water' },
  { id: 'Rain-fed', title: 'Rain-fed (వర్షాధార)', subtitle: 'Dependent on rainfall only' },
  { id: 'Open Well', title: 'Open Well (బావి)', subtitle: 'Traditional masonry well' },
  { id: 'Drip System', title: 'Drip Irrigation', subtitle: 'Pressurized micro-irrigation' },
  { id: 'Other', title: 'Other Source', subtitle: 'Tank / River lift' },
];

export const Screen3FarmBasics: React.FC<Screen3FarmBasicsProps> = ({
  farm,
  onChange,
}) => {
  return (
    <div className="space-y-6" role="region" aria-labelledby="screen-farm-title">
      <div className="space-y-2">
        <div className="text-xs font-mono uppercase tracking-widest text-brand font-semibold">
          Step 03 // Farm Basics
        </div>
        <h2 id="screen-farm-title" className="font-editorial text-3xl sm:text-4xl font-semibold text-text-primary">
          Tell us about your farm.
        </h2>
        <p className="text-sm text-text-secondary leading-relaxed font-ui">
          Farm size and water access help KisanAI calculate exact liters of water needed and pump running times.
        </p>
      </div>

      {/* Farm Area with Unit Segmented Switcher */}
      <div className="space-y-2 pt-2">
        <label htmlFor="farm-area" className="block text-xs font-semibold uppercase tracking-wider font-ui text-text-primary">
          Total Farm Size / విస్తీర్ణం <span className="text-decision-doNow">*</span>
        </label>
        
        <div className="flex items-center gap-3">
          <input
            id="farm-area"
            type="number"
            step="0.25"
            min="0.25"
            max="1000"
            required
            value={farm.area}
            onChange={(e) => onChange('area', e.target.value)}
            placeholder="e.g. 2.5"
            className="flex-1 px-4 py-3.5 rounded-xl border border-border-strong bg-surface-sunken text-text-primary text-base font-mono placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand transition-all"
          />

          {/* Unit Toggle */}
          <div className="flex rounded-xl p-1 bg-surface-2 border border-border-strong" role="radiogroup" aria-label="Area unit">
            <button
              type="button"
              role="radio"
              aria-checked={farm.areaUnit === 'Acre'}
              onClick={() => onChange('areaUnit', 'Acre')}
              className={`px-4 py-2.5 rounded-lg text-xs font-semibold font-ui transition-all ${
                farm.areaUnit === 'Acre'
                  ? 'bg-brand text-text-inverse shadow-sm'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Acres (ఎకరాలు)
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={farm.areaUnit === 'Hectare'}
              onClick={() => onChange('areaUnit', 'Hectare')}
              className={`px-4 py-2.5 rounded-lg text-xs font-semibold font-ui transition-all ${
                farm.areaUnit === 'Hectare'
                  ? 'bg-brand text-text-inverse shadow-sm'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Hectares
            </button>
          </div>
        </div>
      </div>

      {/* Primary Water Source Tiles */}
      <div className="space-y-2 pt-2">
        <label className="block text-xs font-semibold uppercase tracking-wider font-ui text-text-primary">
          Primary Water Source / నీటి వనరు <span className="text-decision-doNow">*</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1" role="radiogroup" aria-label="Irrigation source">
          {IRRIGATION_SOURCES.map((source) => (
            <SelectionCard
              key={source.id}
              id={source.id}
              title={source.title}
              subtitle={source.subtitle}
              isSelected={farm.irrigationSource === source.id}
              onSelect={(id) => onChange('irrigationSource', id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
