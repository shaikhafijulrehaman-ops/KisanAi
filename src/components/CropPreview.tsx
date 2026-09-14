import React from 'react';
import { CheckCircle2, ArrowRight } from 'lucide-react';

interface CropPreviewProps {
  onOpenMemory?: () => void;
}

export const CropPreview: React.FC<CropPreviewProps> = ({ onOpenMemory }) => {
  return (
    <div className="rounded-2xl border border-border-medium bg-surface-1 shadow-card overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-border-subtle bg-surface-2/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-brand" />
          <span className="text-xs font-mono uppercase tracking-wider text-text-primary font-semibold">
            Crop Health Analysis & Farm Memory
          </span>
        </div>
        <span className="text-[11px] font-mono text-text-muted bg-surface-sunken px-2.5 py-1 rounded-full border border-border-subtle">
          Visual Crop Intelligence
        </span>
      </div>

      <div className="p-6 md:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-2">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-brand">
              Continuous Visual Tracking
            </div>
            <h3 className="font-editorial text-2xl md:text-3xl font-semibold text-text-primary mt-1">
              Yesterday vs. Today
            </h3>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand/10 border border-brand/20 text-brand text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            <span>Condition Improving</span>
          </div>
        </div>

        {/* Visual Comparison Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Yesterday's Snapshot */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-text-muted">PREVIOUS (Yesterday 09:15 AM)</span>
              <span className="px-2 py-0.5 rounded bg-decision-considerBg text-decision-consider">Mild Stress Detected</span>
            </div>
            <div className="relative rounded-xl overflow-hidden border border-border-strong aspect-[4/3] bg-surface-sunken group">
              <img
                src="https://images.unsplash.com/photo-1592417817098-8f3d6ef23a4a?auto=format&fit=crop&w=800&q=80"
                alt="Tomato foliage showing slight early moisture stress"
                className="w-full h-full object-cover filter contrast-105"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-4">
                <div className="text-white text-xs space-y-0.5">
                  <div className="font-semibold">Observation: Lower leaf droop</div>
                  <div className="text-[11px] text-zinc-300 font-mono">Farmer Action: Held irrigation as advised</div>
                </div>
              </div>
            </div>
          </div>

          {/* Today's Snapshot */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-brand font-semibold">TODAY (08:40 AM Post-Rain)</span>
              <span className="px-2 py-0.5 rounded bg-brand/10 text-brand border border-brand/20">Turgor Recovered</span>
            </div>
            <div className="relative rounded-xl overflow-hidden border-2 border-brand aspect-[4/3] bg-surface-sunken group shadow-md">
              <img
                src="https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?auto=format&fit=crop&w=800&q=80"
                alt="Tomato foliage fully recovered and standing healthy"
                className="w-full h-full object-cover filter brightness-105 saturate-110"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-4">
                <div className="text-white text-xs space-y-0.5">
                  <div className="font-semibold text-brand">Outcome: Stem elasticity restored</div>
                  <div className="text-[11px] text-zinc-300 font-mono">Natural rain provided 8mm deep soak</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Diagnosis & Farm Memory Verdict */}
        <div className="p-5 rounded-xl bg-surface-sunken border border-border-medium space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-2.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono uppercase tracking-wider text-text-primary font-semibold">
                Uncertainty-Calibrated Diagnosis
              </span>
              <span className="text-xs font-mono text-text-muted">· Confidence: 81%</span>
            </div>
            <span className="text-xs font-mono text-decision-consider bg-decision-considerBg px-2.5 py-0.5 rounded">
              Severity: Low / Stabilized
            </span>
          </div>

          <p className="font-editorial text-base md:text-lg text-text-primary italic leading-relaxed">
            "Yesterday's leaf droop was transient moisture transpiration, not fungal wilt. Because you chose to wait for evening rainfall, the canopy has naturally rebounded without soil compaction."
          </p>

          <div className="text-xs text-text-secondary font-ui flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
            <span>
              <span className="font-semibold text-text-primary">Recommended Next Step: </span>
              Inspect surrounding plants on Friday. Upload another photo only if yellow halos appear.
            </span>
            <button
              type="button"
              onClick={onOpenMemory}
              className="shrink-0 text-brand hover:text-brand-hover font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <span>View Full Crop Memory</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
