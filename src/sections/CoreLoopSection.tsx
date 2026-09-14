import React from 'react';
import { CoreLoop } from '../components/CoreLoop';

export const CoreLoopSection: React.FC = () => {
  return (
    <section id="how-it-works" className="py-20 md:py-28 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-12">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="text-xs font-mono uppercase tracking-widest text-brand font-semibold">
          The Agronomic Intelligence Cycle
        </div>
        <h2 className="font-editorial text-3xl sm:text-5xl font-semibold text-text-primary">
          From Field Observation to Lasting Farm Memory
        </h2>
        <p className="text-sm text-text-secondary font-ui leading-relaxed">
          KisanAI is not a one-off question box. It is a continuous decision loop that learns from your farm's unique soil and past outcomes.
        </p>
      </div>

      <CoreLoop />
    </section>
  );
};
