import React from 'react';
import { Sprout, Mic, ArrowRight } from 'lucide-react';

interface FinalCTAProps {
  onStartFarm?: () => void;
  onTalkClick?: () => void;
}

export const FinalCTA: React.FC<FinalCTAProps> = ({
  onStartFarm,
  onTalkClick
}) => {
  return (
    <footer className="border-t border-border-subtle bg-surface-sunken/80 relative overflow-hidden" aria-label="Footer and Call to Action">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-brand/5 to-transparent pointer-events-none" />

      {/* Main CTA Container */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 text-center space-y-8 relative z-10">
        
        <div className="w-12 h-12 mx-auto rounded-full bg-brand/10 border border-brand/30 flex items-center justify-center text-brand mb-4">
          <Sprout className="w-6 h-6" />
        </div>

        <div className="space-y-3">
          <div className="text-xs font-mono uppercase tracking-widest text-brand font-semibold">
            THE KISANAI PROMISE
          </div>
          <h2 className="font-editorial text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-normal text-text-primary tracking-tight max-w-3xl mx-auto">
            “KisanAI doesn’t make the farm decision for you. It helps you make the decision with better context.”
          </h2>
        </div>

        <p className="font-ui text-base sm:text-lg text-text-secondary max-w-2xl mx-auto leading-relaxed">
          From soil moisture and leaf health to electricity timings and harvest economics, KisanAI turns complex field variables into one clear, explainable next step.
        </p>

        {/* Visual Product Loop Flow */}
        <div className="py-4">
          <div className="inline-flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-4 py-2.5 rounded-2xl bg-surface-1 border border-border-subtle shadow-sm max-w-full">
            {[
              { num: '01', label: 'OBSERVE' },
              { num: '02', label: 'UNDERSTAND' },
              { num: '03', label: 'SIMULATE' },
              { num: '04', label: 'DECIDE' },
              { num: '05', label: 'ACT' },
              { num: '06', label: 'LEARN' },
              { num: '07', label: 'HARVEST & SELL' },
            ].map((step, idx, arr) => (
              <React.Fragment key={step.label}>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-2 text-[11px] font-mono font-semibold text-text-primary tracking-wide">
                  <span className="text-[10px] text-brand font-bold">{step.num}</span>
                  <span>{step.label}</span>
                </span>
                {idx < arr.length - 1 && (
                  <span className="text-xs font-mono text-text-muted select-none">→</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <button
            type="button"
            onClick={onStartFarm}
            className="w-full sm:w-auto px-8 py-4 rounded-full font-ui text-sm font-bold uppercase tracking-wider bg-brand text-text-inverse hover:bg-brand-hover active:scale-[0.98] transition-all duration-150 shadow-elevated flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <span>Start My Farm</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onTalkClick}
            className="w-full sm:w-auto px-7 py-4 rounded-full font-ui text-sm font-semibold uppercase tracking-wider border border-border-strong bg-surface-1 text-text-primary hover:border-brand hover:bg-surface-2 active:scale-[0.98] transition-all duration-150 flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand shadow-sm"
          >
            <Mic className="w-4 h-4 text-brand" />
            <span>Talk to KisanAI</span>
          </button>
        </div>

        <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs font-mono text-text-muted">
          <span>Telugu · Hindi · English · Tamil · Kannada · Marathi</span>
          <span>•</span>
          <span>Voice-First AI Architecture</span>
          <span>•</span>
          <span>Explainable Decision Engine</span>
          <span>•</span>
          <span>Decision Economics</span>
        </div>
      </div>

      {/* Bottom Legal & Colophon */}
      <div className="border-t border-border-subtle py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-text-muted">
        <div className="flex items-center gap-2">
          <span className="font-editorial text-lg text-text-primary font-semibold">KisanAI</span>
          <span>// The Explainable AI Farm Copilot</span>
        </div>

        <div className="flex items-center gap-4 text-[11px]">
          <span>Built for Small & Medium Farmers</span>
          <span>•</span>
          <span>WCAG 2.2 AAA Compliant</span>
          <span>•</span>
          <span>© 2026 KisanAI Systems</span>
        </div>
      </div>
    </footer>
  );
};
