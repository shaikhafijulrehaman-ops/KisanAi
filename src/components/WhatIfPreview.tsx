import React from 'react';
import { Droplet, IndianRupee, CloudRain, ShieldAlert, Sparkles, Check, Zap } from 'lucide-react';

interface WhatIfPreviewProps {
  onOpenSimulator?: () => void;
}

export const WhatIfPreview: React.FC<WhatIfPreviewProps> = ({ onOpenSimulator }) => {
  return (
    <div className="rounded-2xl border border-border-medium bg-surface-1 shadow-card overflow-hidden">
      {/* Header Badge */}
      <div className="px-5 py-4 border-b border-border-subtle bg-surface-2/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-brand" />
          <span className="text-xs font-mono uppercase tracking-wider text-text-primary font-semibold">
            Compare Choices Simulator
          </span>
        </div>
        <div className="flex items-center gap-2">
          {onOpenSimulator && (
            <button
              onClick={onOpenSimulator}
              className="text-xs font-semibold font-ui text-brand hover:underline flex items-center gap-1"
            >
              <span>Launch Interactive Simulator</span>
              <span>→</span>
            </button>
          )}
          <span className="text-[11px] font-mono text-text-muted bg-surface-sunken px-2.5 py-1 rounded-full border border-border-subtle">
            Interactive Simulation
          </span>
        </div>
      </div>

      <div className="p-6 md:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-2">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-brand">
              Simulate Before You Spend
            </div>
            <h3 className="font-editorial text-2xl md:text-3xl font-semibold text-text-primary mt-1">
              "What If I Irrigate Now?"
            </h3>
          </div>
          <p className="text-xs text-text-secondary max-w-sm">
            Compare immediate actions against waiting. Understand real water, rupee, and risk trade-offs.
          </p>
        </div>

        {/* Side-by-Side Simulation Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
          
          {/* Option A: Irrigate Now */}
          <div className="p-5 md:p-6 rounded-xl border border-border-medium bg-surface-2/50 space-y-4 relative opacity-85 hover:opacity-100 transition-opacity">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-widest text-text-muted">
                OPTION A
              </span>
              <span className="text-[11px] font-ui px-2 py-0.5 rounded bg-surface-sunken text-text-secondary border border-border-subtle">
                Baseline Action
              </span>
            </div>

            <h4 className="text-xl font-bold font-ui text-text-primary">
              Irrigate Now
            </h4>

            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between py-2 border-b border-border-subtle">
                <span className="text-xs text-text-secondary flex items-center gap-2">
                  <Droplet className="w-3.5 h-3.5 text-decision-water" /> Water Expended
                </span>
                <span className="text-sm font-mono font-semibold text-text-primary">1,800 Liters</span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-border-subtle">
                <span className="text-xs text-text-secondary flex items-center gap-2">
                  <IndianRupee className="w-3.5 h-3.5 text-text-muted" /> Pump Power Cost
                </span>
                <span className="text-sm font-mono font-semibold text-text-primary">₹140</span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-border-subtle">
                <span className="text-xs text-text-secondary flex items-center gap-2">
                  <ShieldAlert className="w-3.5 h-3.5 text-decision-consider" /> Overwatering Risk
                </span>
                <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-decision-considerBg text-decision-consider">
                  Medium Risk
                </span>
              </div>

              <div className="flex items-center justify-between py-2">
                <span className="text-xs text-text-secondary flex items-center gap-2">
                  <CloudRain className="w-3.5 h-3.5 text-text-muted" /> Rain Synergy
                </span>
                <span className="text-xs font-ui text-text-muted">Wasted if it rains</span>
              </div>
            </div>
          </div>

          {/* Option B: Wait 12 Hours (Recommended) */}
          <div className="p-5 md:p-6 rounded-xl border-2 border-brand bg-brand/5 space-y-4 relative shadow-elevated">
            {/* Recommendation Ribbon */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-widest text-brand font-bold">
                OPTION B
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-ui font-semibold px-3 py-0.5 rounded-full bg-brand text-text-inverse shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
                KISANAI RECOMMENDS
              </span>
            </div>

            <h4 className="text-xl font-bold font-ui text-text-primary">
              Wait 12 Hours
            </h4>

            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between py-2 border-b border-brand/20">
                <span className="text-xs text-text-secondary flex items-center gap-2">
                  <Droplet className="w-3.5 h-3.5 text-brand" /> Water Saved
                </span>
                <span className="text-sm font-mono font-bold text-brand">0 L (1,800 L Saved)</span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-brand/20">
                <span className="text-xs text-text-secondary flex items-center gap-2">
                  <IndianRupee className="w-3.5 h-3.5 text-brand" /> Power Cost Saved
                </span>
                <span className="text-sm font-mono font-bold text-brand">₹0 (₹140 Saved)</span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-brand/20">
                <span className="text-xs text-text-secondary flex items-center gap-2">
                  <CloudRain className="w-3.5 h-3.5 text-decision-water" /> Rain Opportunity
                </span>
                <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-decision-waterBg text-decision-water">
                  High (75% Chance)
                </span>
              </div>

              <div className="flex items-center justify-between py-2">
                <span className="text-xs text-text-secondary flex items-center gap-2">
                  <ShieldAlert className="w-3.5 h-3.5 text-brand" /> Soil Health Impact
                </span>
                <span className="text-xs font-mono font-semibold text-brand">Zero Leaching Risk</span>
              </div>
            </div>
          </div>
        </div>

        {/* Animated Recommendation Callout */}
        <div className="p-5 rounded-xl bg-surface-sunken border border-border-strong flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono uppercase tracking-wider text-brand font-semibold">
                Simulated Outcome Verdict
              </span>
              <span className="text-xs font-mono text-text-muted">• Confidence: 78%</span>
            </div>
            <p className="text-sm text-text-primary font-ui leading-relaxed">
              <span className="font-semibold text-brand">Why wait? </span>
              Soil moisture is currently adequate (38%) and rain probability is high. Delaying saves water & power with zero stress to your crop.
            </p>
          </div>

          <button
            type="button"
            className="shrink-0 px-5 py-3 rounded-full text-xs font-bold uppercase tracking-wider bg-brand text-text-inverse hover:bg-brand-hover active:scale-95 transition-all shadow-md flex items-center justify-center gap-2"
          >
            <span>Lock Decision (Wait)</span>
            <Check className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
