import React from 'react';
import { AlertTriangle, Clock, Eye, ArrowRight } from 'lucide-react';
import { FarmProfile } from '../../types';

interface TodaysPlanSectionProps {
  profile: FarmProfile;
  onViewCrop: () => void;
  onReviewDecision: () => void;
  onViewMarket: () => void;
}

export const TodaysPlanSection: React.FC<TodaysPlanSectionProps> = ({
  profile,
  onViewCrop,
  onReviewDecision,
  onViewMarket,
}) => {
  const cropName = profile.crop.name || 'Tomato';

  return (
    <section className="space-y-6" aria-labelledby="todays-plan-title">
      
      {/* Section Header with AI Preview Tag */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-border-subtle pb-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono uppercase tracking-widest text-brand font-semibold">
              Daily Action Priorities
            </span>
            <span className="text-[10px] font-mono text-text-muted bg-surface-sunken px-2 py-0.5 rounded border border-border-subtle">
              Demo Intelligence
            </span>
          </div>
          <h2 id="todays-plan-title" className="font-editorial text-3xl sm:text-4xl md:text-5xl font-semibold text-text-primary tracking-tight">
            Today's Farm Plan
          </h2>
          <p className="text-sm text-text-secondary font-ui leading-relaxed">
            Here are your clear steps for today. Focus on what is most urgent first.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-text-muted">
          <span className="flex items-center gap-1.5 text-decision-doNow font-semibold">
            <span className="w-2 h-2 rounded-full bg-rose-500" /> High Priority
          </span>
          <span>&gt;</span>
          <span className="flex items-center gap-1.5 text-decision-consider font-semibold">
            <span className="w-2 h-2 rounded-full bg-amber-500" /> Medium
          </span>
          <span>&gt;</span>
          <span className="flex items-center gap-1.5 text-decision-monitor font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Low
          </span>
        </div>
      </div>

      {/* 3 Priority Sections (Do Now visually strongest, Consider Later medium, Monitor calm) */}
      <div className="space-y-4">
        
        {/* 1. DO NOW (STRONGEST) */}
        <article className="p-5 md:p-6 rounded-2xl border-2 border-decision-doNow/60 bg-decision-doNowBg/20 shadow-md relative overflow-hidden transition-all duration-200 hover:border-decision-doNow">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-decision-doNow text-white shadow-sm">
                  <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>DO NOW</span>
                </span>
                <span className="text-xs font-mono text-decision-doNow font-semibold">
                  Attention Needed
                </span>
              </div>

              <h3 className="font-ui text-lg sm:text-xl font-bold text-text-primary">
                Inspect affected {cropName.toLowerCase()} plants (Rows 4–6)
              </h3>

              <p className="text-xs sm:text-sm text-text-secondary max-w-2xl leading-relaxed font-ui">
                <strong className="text-text-primary">Reason: </strong>
                Crop stress risk appears moderate based on recent weather humidity and canopy stage. Check the lower stems before making today's watering decision.
              </p>
            </div>

            <button
              type="button"
              onClick={onViewCrop}
              className="shrink-0 px-5 py-3 rounded-full text-xs font-bold uppercase tracking-wider bg-decision-doNow text-white hover:opacity-90 active:scale-95 transition-all shadow-sm flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-decision-doNow"
            >
              <span>View Crop Health</span>
              <ArrowRight className="w-4 h-4" />
            </button>

          </div>
        </article>

        {/* 2. CONSIDER LATER (MEDIUM) */}
        <article className="p-5 md:p-6 rounded-2xl border border-decision-considerBorder bg-decision-considerBg/30 relative transition-all duration-200 hover:border-decision-consider">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-decision-consider text-white shadow-sm">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>CONSIDER LATER</span>
                </span>
                <span className="text-xs font-mono text-decision-consider font-semibold">
                  12h Decision Window
                </span>
              </div>

              <h3 className="font-ui text-base sm:text-lg font-bold text-text-primary">
                Delay drip irrigation until 6:00 PM
              </h3>

              <p className="text-xs sm:text-sm text-text-secondary max-w-2xl leading-relaxed font-ui">
                <strong className="text-text-primary">Reason: </strong>
                Soil moisture is currently adequate based on your {profile.farm.irrigationSource} setup and recent rainfall probability in {profile.farmer.district}.
              </p>
            </div>

            <button
              type="button"
              onClick={onReviewDecision}
              className="shrink-0 px-5 py-3 rounded-full text-xs font-semibold uppercase tracking-wider border border-border-strong bg-surface-1 text-text-primary hover:border-brand hover:text-brand transition-all flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <span>Review Decision</span>
              <ArrowRight className="w-4 h-4" />
            </button>

          </div>
        </article>

        {/* 3. MONITOR (CALM) */}
        <article className="p-5 md:p-6 rounded-2xl border border-border-subtle bg-surface-1 relative transition-all duration-200 hover:border-decision-monitor">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-semibold bg-decision-monitorBg text-decision-monitor border border-decision-monitorBorder">
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>MONITOR</span>
                </span>
                <span className="text-xs font-mono text-text-muted">
                  Daily Observation
                </span>
              </div>

              <h3 className="font-ui text-base sm:text-lg font-semibold text-text-primary">
                Check {cropName} Wholesale Market prices
              </h3>

              <p className="text-xs sm:text-sm text-text-secondary max-w-2xl leading-relaxed font-ui">
                <strong className="text-text-primary">Reason: </strong>
                Current wholesale market conditions in your district are favorable. Track pricing before finalizing harvest picking.
              </p>
            </div>

            <button
              type="button"
              onClick={onViewMarket}
              className="shrink-0 px-5 py-3 rounded-full text-xs font-semibold uppercase tracking-wider text-text-secondary hover:text-text-primary hover:bg-surface-2 border border-border-subtle transition-all flex items-center justify-center gap-2"
            >
              <span>View Market Trend</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

          </div>
        </article>

      </div>
    </section>
  );
};
