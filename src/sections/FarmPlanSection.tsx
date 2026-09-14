import React from 'react';
import { FarmPlanPreview } from '../components/FarmPlanPreview';

export const FarmPlanSection: React.FC = () => {
  return (
    <section id="farm-plan" className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-xl">
          <div className="text-xs font-mono uppercase tracking-widest text-brand font-semibold">
            Feature Spotlight 01
          </div>
          <h2 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-semibold text-text-primary">
            Every Morning Begins With One Clear Plan
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-text-secondary max-w-md">
          Organized by clear priority: Do Now (urgent), Consider Later (within 12 hours), and Monitor (watch field conditions). Simple and clear in direct sunlight.
        </p>
      </div>

      <FarmPlanPreview />
    </section>
  );
};
