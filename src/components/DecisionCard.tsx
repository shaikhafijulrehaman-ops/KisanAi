import React from 'react';
import { AlertCircle, HelpCircle, CheckCircle2, ArrowRight } from 'lucide-react';

export interface DecisionProps {
  recommendation: string;
  why: string;
  whyNot: string;
  confidence: number;
  whatWouldChange: string;
  contextTag?: string;
  timeframe?: string;
  actionCta?: string;
  onAction?: () => void;
  className?: string;
}

export const DecisionCard: React.FC<DecisionProps> = ({
  recommendation = "WAIT 12 HOURS",
  why = "Soil moisture is currently at 38% (healthy baseline). Local weather models indicate an 82% probability of rain within the next 8 to 14 hours.",
  whyNot = "Irrigating immediately would consume 1,800L of water and ~₹140 in electricity with high risk of root-zone leaching if rain arrives.",
  confidence = 78,
  whatWouldChange = "If rain clouds disperse by 4:00 PM and soil moisture drops below 30%, KisanAI will trigger an immediate drip irrigation advisory.",
  contextTag = "Sector 2 · Tomato Plot",
  timeframe = "Valid until 6:00 PM Today",
  actionCta = "Set 12-Hour Moisture Reminder",
  onAction,
  className = ""
}) => {
  return (
    <article
      className={`rounded-2xl border border-border-medium bg-surface-1 p-6 md:p-8 shadow-card space-y-6 transition-all duration-200 hover:border-brand/40 ${className}`}
      aria-labelledby="decision-recommendation-title"
    >
      {/* Header Meta: Context & Confidence */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border-subtle">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-brand animate-pulse" aria-hidden="true" />
          <span className="text-xs font-mono text-text-muted uppercase tracking-wider">
            {contextTag}
          </span>
          <span className="text-xs text-border-strong font-mono">•</span>
          <span className="text-xs text-text-secondary font-ui">{timeframe}</span>
        </div>

        {/* Confidence Gauge */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-surface-2 border border-border-subtle">
          <span className="text-[11px] font-ui text-text-muted uppercase tracking-wider">Confidence</span>
          <span className="text-xs font-mono font-semibold text-brand">{confidence}%</span>
        </div>
      </div>

      {/* Primary Recommendation Block */}
      <div className="space-y-1">
        <div className="text-xs font-mono uppercase tracking-widest text-brand font-medium">
          KisanAI Recommendation
        </div>
        <h3
          id="decision-recommendation-title"
          className="font-editorial text-3xl md:text-4xl font-semibold italic text-text-primary tracking-tight"
        >
          {recommendation}
        </h3>
      </div>

      {/* Dual Why & Why NOT Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        {/* Why */}
        <div className="p-4 rounded-xl bg-brand/5 border border-brand/20 space-y-2">
          <div className="flex items-center gap-2 text-brand">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <h4 className="text-xs font-semibold uppercase tracking-wider font-ui">
              Why this action?
            </h4>
          </div>
          <p className="text-xs md:text-sm text-text-primary leading-relaxed">
            {why}
          </p>
        </div>

        {/* Why NOT the alternative */}
        <div className="p-4 rounded-xl bg-surface-2 border border-border-medium space-y-2">
          <div className="flex items-center gap-2 text-text-muted">
            <HelpCircle className="w-4 h-4 text-decision-consider" aria-hidden="true" />
            <h4 className="text-xs font-semibold uppercase tracking-wider font-ui text-text-secondary">
              Why NOT irrigate now?
            </h4>
          </div>
          <p className="text-xs md:text-sm text-text-secondary leading-relaxed">
            {whyNot}
          </p>
        </div>
      </div>

      {/* Uncertainty & Conditionality */}
      <div className="p-4 rounded-xl bg-surface-sunken border border-border-subtle space-y-2">
        <div className="flex items-center gap-2 text-decision-consider">
          <AlertCircle className="w-4 h-4" aria-hidden="true" />
          <h4 className="text-xs font-semibold uppercase tracking-wider font-ui">
            What would change this decision?
          </h4>
        </div>
        <p className="text-xs text-text-muted leading-relaxed font-ui">
          {whatWouldChange}
        </p>
      </div>

      {/* Action CTA */}
      {actionCta && (
        <div className="pt-2 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onAction}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider bg-brand text-text-inverse hover:bg-brand-hover active:scale-[0.98] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <span>{actionCta}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <span className="text-[11px] font-mono text-text-muted hidden sm:inline-block">
            Explainable AI · Zero Guesswork
          </span>
        </div>
      )}
    </article>
  );
};
