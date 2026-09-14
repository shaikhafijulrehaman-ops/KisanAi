import React from 'react';
import { OptionalConditions } from '../../types';

interface Screen6ConditionsProps {
  conditions: OptionalConditions;
  onChange: <K extends keyof OptionalConditions>(field: K, value: OptionalConditions[K]) => void;
}

const SOIL_TYPES = [
  { id: 'Loamy', label: 'Loamy / Garden Soil (మట్టి నేల)' },
  { id: 'Clay', label: 'Black / Clay (నల్ల రేగడి)' },
  { id: 'Sandy', label: 'Red / Sandy (ఎర్ర / ఇసుక నేల)' },
  { id: 'Mixed', label: 'Mixed Soil' },
  { id: 'Not sure', label: 'I don\'t know / Not sure' },
];

const SOIL_MOISTURE_LEVELS = [
  { id: 'Dry', label: 'Dry (ఎండిపోయింది)' },
  { id: 'Normal', label: 'Normal / Moist (తేమగా ఉంది)' },
  { id: 'Wet', label: 'Wet / Waterlogged (చాలా తడిగా ఉంది)' },
  { id: 'Not sure', label: 'Not sure' },
];

const LAST_IRRIGATION_TIMES = [
  { id: 'Today', label: 'Today (ఈరోజే)' },
  { id: 'Yesterday', label: 'Yesterday (నిన్న)' },
  { id: '2-3 days ago', label: '2–3 days ago' },
  { id: 'More than 3 days ago', label: 'Over 3 days ago' },
  { id: 'Not sure', label: 'Not sure' },
];

export const Screen6Conditions: React.FC<Screen6ConditionsProps> = ({
  conditions,
  onChange,
}) => {
  return (
    <div className="space-y-6" role="region" aria-labelledby="screen-conditions-title">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono uppercase tracking-widest text-brand font-semibold">
            Step 06 // Optional Field Conditions
          </span>
          <span className="text-[11px] font-mono text-text-muted bg-surface-sunken px-2.5 py-0.5 rounded-full border border-border-subtle">
            Optional
          </span>
        </div>
        <h2 id="screen-conditions-title" className="font-editorial text-3xl sm:text-4xl font-semibold text-text-primary">
          Add anything else you know.
        </h2>
        <p className="text-sm text-text-secondary leading-relaxed font-ui">
          Don't worry if you aren't sure. KisanAI uses satellite weather and local regional models to fill in missing details.
        </p>
      </div>

      {/* Soil Type */}
      <div className="space-y-2 pt-1">
        <label className="block text-xs font-semibold uppercase tracking-wider font-ui text-text-primary">
          Soil Type (మట్టి రకం)
        </label>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Soil type">
          {SOIL_TYPES.map((soil) => {
            const isSelected = conditions.soilType === soil.id;
            return (
              <button
                key={soil.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onChange('soilType', soil.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium font-ui border transition-all ${
                  isSelected
                    ? 'border-brand bg-brand text-text-inverse font-semibold shadow-sm'
                    : 'border-border-strong bg-surface-2 text-text-secondary hover:text-text-primary hover:border-brand/40'
                }`}
              >
                {soil.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Soil Moisture Today */}
      <div className="space-y-2 pt-2">
        <label className="block text-xs font-semibold uppercase tracking-wider font-ui text-text-primary">
          Current Soil Moisture Feeling (ప్రస్తుత తేమ)
        </label>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Current soil moisture">
          {SOIL_MOISTURE_LEVELS.map((moist) => {
            const isSelected = conditions.soilMoisture === moist.id;
            return (
              <button
                key={moist.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onChange('soilMoisture', moist.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium font-ui border transition-all ${
                  isSelected
                    ? 'border-brand bg-brand text-text-inverse font-semibold shadow-sm'
                    : 'border-border-strong bg-surface-2 text-text-secondary hover:text-text-primary hover:border-brand/40'
                }`}
              >
                {moist.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Last Irrigation */}
      <div className="space-y-2 pt-2">
        <label className="block text-xs font-semibold uppercase tracking-wider font-ui text-text-primary">
          When did you last irrigate? (చివరిగా ఎప్పుడు నీళ్లు పెట్టారు?)
        </label>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Last irrigation timing">
          {LAST_IRRIGATION_TIMES.map((time) => {
            const isSelected = conditions.lastIrrigation === time.id;
            return (
              <button
                key={time.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onChange('lastIrrigation', time.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium font-ui border transition-all ${
                  isSelected
                    ? 'border-brand bg-brand text-text-inverse font-semibold shadow-sm'
                    : 'border-border-strong bg-surface-2 text-text-secondary hover:text-text-primary hover:border-brand/40'
                }`}
              >
                {time.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
