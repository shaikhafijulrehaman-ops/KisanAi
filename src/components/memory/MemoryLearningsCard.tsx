import React from 'react';
import { Sprout, Scale } from 'lucide-react';

export const MemoryLearningsCard: React.FC = () => {
  return (
    <div
      className="p-5 md:p-6 rounded-2xl border"
      style={{
        backgroundColor: 'var(--surface-elevated)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex items-center gap-2 mb-2">
        <Sprout className="w-5 h-5 text-brand" />
        <h4 className="text-sm md:text-base font-serif font-bold text-text-primary">
          What KisanAI Learned From This Season
        </h4>
      </div>

      <p className="text-xs leading-relaxed text-text-secondary mb-3">
        Based on your leaf photos and recorded actions, your tomato crop improved after pausing watering before rain. KisanAI remembers this pattern to provide better advice in future seasons.
      </p>

      <div
        className="p-3.5 rounded-xl border text-[11px] leading-relaxed space-y-1.5"
        style={{
          backgroundColor: 'var(--surface-muted)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-muted)',
        }}
      >
        <div className="font-semibold text-text-primary flex items-center gap-1.5">
          <Scale className="w-3.5 h-3.5 text-brand" />
          <span>Farm Safety Note:</span>
        </div>
        <p>
          Crop health depends on many field factors like soil moisture, night temperatures, and weather shifts. KisanAI offers helpful patterns to assist your daily decisions.
        </p>
      </div>
    </div>
  );
};
