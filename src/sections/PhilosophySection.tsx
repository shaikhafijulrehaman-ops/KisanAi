import React from 'react';

export const PhilosophySection: React.FC = () => {
  return (
    <section
      className="py-20 md:py-28 px-4 sm:px-6 lg:px-8 border-y border-border-subtle bg-surface-2/30 relative"
      aria-label="Core Philosophy"
    >
      <div className="max-w-4xl mx-auto text-center space-y-8">
        
        {/* Eyebrow */}
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-brand font-semibold">
          <span>The Heart of KisanAI</span>
        </div>

        {/* The Core Question Moment */}
        <div className="space-y-4">
          <h2 className="font-editorial text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-text-primary uppercase leading-tight">
            WHAT SHOULD I DO NOW?
          </h2>
          <p className="font-editorial text-xl sm:text-2xl md:text-3xl text-brand italic max-w-2xl mx-auto">
            "We turn uncertain farm situations into explainable decisions."
          </p>
        </div>

        {/* Narrative Comparison */}
        <div className="pt-4 text-sm sm:text-base text-text-secondary font-ui leading-relaxed max-w-2xl mx-auto space-y-4">
          <p>
            Farmers do not need a wall of telemetry charts, satellite wavelength graphs, or nitrogen flux numbers when standing in the sun.
          </p>
          <p className="text-text-primary font-medium">
            You need to know: <span className="underline decoration-brand decoration-2 underline-offset-4">Should I irrigate today?</span> <span className="underline decoration-brand decoration-2 underline-offset-4">Is this leaf spot dangerous?</span> <span className="underline decoration-brand decoration-2 underline-offset-4">Should I sell tomatoes now or wait three days?</span>
          </p>
        </div>

        {/* 3 Core Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 text-left">
          <div className="p-5 rounded-xl border border-border-subtle bg-surface-1 space-y-2 shadow-sm">
            <div className="text-xs font-mono text-brand font-bold">01 / CLARITY</div>
            <h4 className="text-sm font-semibold text-text-primary font-ui">No Jargon Dashboard</h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              Every insight is phrased in natural local language. No confusing acronyms or sensor units.
            </p>
          </div>

          <div className="p-5 rounded-xl border border-border-subtle bg-surface-1 space-y-2 shadow-sm">
            <div className="text-xs font-mono text-brand font-bold">02 / EXPLAINABILITY</div>
            <h4 className="text-sm font-semibold text-text-primary font-ui">Why & Why Not</h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              We never say "just trust the AI". We clearly state why we advise an action and why the alternative is wasteful.
            </p>
          </div>

          <div className="p-5 rounded-xl border border-border-subtle bg-surface-1 space-y-2 shadow-sm">
            <div className="text-xs font-mono text-brand font-bold">03 / SIMULATION</div>
            <h4 className="text-sm font-semibold text-text-primary font-ui">Simulate Before Spending</h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              Test "what-if" options for water, fertilizer, and harvest timing to preserve farm profit.
            </p>
          </div>
        </div>

      </div>
    </section>
  );
};
