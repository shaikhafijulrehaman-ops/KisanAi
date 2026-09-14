import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, ArrowRight, Sparkles, History, Check, Mic } from 'lucide-react';
import { CropComparisonResult, CropObservation } from '../../types';
import { BeforeAfterSlider } from './BeforeAfterSlider';

interface CropComparisonProps {
  previous: CropObservation;
  today: CropObservation;
  comparison: CropComparisonResult;
  onUpdateTodaysPlan: () => void;
  onAskVoice: () => void;
}

export const CropComparison: React.FC<CropComparisonProps> = ({
  previous,
  today,
  comparison,
  onUpdateTodaysPlan,
  onAskVoice,
}) => {
  const [planUpdated, setPlanUpdated] = useState<boolean>(false);

  const isImproving = comparison.status === 'improving';
  const isStable = comparison.status === 'stable';

  const handleUpdatePlan = () => {
    setPlanUpdated(true);
    onUpdateTodaysPlan();
  };

  return (
    <div className="space-y-6 animate-fade-rise" role="region" aria-label="Crop Health Follow-up Comparison">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-subtle pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono uppercase tracking-widest text-brand font-semibold">
              Visual Follow-Up Comparison
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface-sunken border border-border-subtle text-text-muted">
              Observation Memory
            </span>
          </div>
          <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-text-primary">
            Crop Progress: Previous vs Today
          </h3>
          <p className="text-xs text-text-secondary font-ui">
            Comparing foliar symptoms between your earlier capture ({previous.timeLabel}) and today.
          </p>
        </div>

        {/* Verdict Badge */}
        <div
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-ui font-bold shadow-sm self-start sm:self-auto ${
            isImproving
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
              : isStable
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400'
              : 'bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400'
          }`}
        >
          {isImproving ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : isStable ? (
            <AlertCircle className="w-4 h-4" />
          ) : (
            <AlertTriangle className="w-4 h-4" />
          )}
          <span>{comparison.headline}</span>
        </div>
      </div>

      {/* Main Comparison Canvas: Before/After Slider */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        
        {/* Left: Visual Slider Canvas */}
        <div className="space-y-3">
          <BeforeAfterSlider
            beforeImage={previous.imageUrl}
            afterImage={today.imageUrl}
            beforeLabel={previous.timeLabel}
            afterLabel="Today"
          />

          {/* Stacked Thumbnail Summary for Mobile & Quick Inspection */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="p-2.5 rounded-xl bg-surface-2/60 border border-border-subtle space-y-1 text-xs">
              <div className="font-mono text-[11px] text-text-muted">Previous ({previous.timeLabel})</div>
              <div className="font-ui font-semibold text-text-primary truncate">
                {previous.condition}
              </div>
              <div className="text-[11px] font-mono text-text-muted">
                Severity: {previous.severity}
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-surface-2/60 border border-border-subtle space-y-1 text-xs">
              <div className="font-mono text-[11px] text-brand font-semibold">Today Observation</div>
              <div className="font-ui font-semibold text-text-primary truncate">
                {today.condition}
              </div>
              <div className="text-[11px] font-mono text-text-muted">
                Severity: {today.severity}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Detailed Symptom Delta & Memory Narrative */}
        <div className="space-y-4">
          
          {/* Summary Narrative */}
          <div className="p-4 rounded-xl bg-surface-1 border border-border-subtle space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-mono uppercase text-brand font-bold">
              <Sparkles className="w-3.5 h-3.5 text-brand" />
              <span>Analysis Narrative</span>
            </div>
            <p className="text-xs sm:text-sm font-ui text-text-primary leading-relaxed">
              {comparison.summary}
            </p>
          </div>

          {/* Metric Comparison Table */}
          <div className="p-4 rounded-xl bg-surface-1 border border-border-subtle space-y-3">
            <div className="text-xs font-mono uppercase text-text-muted tracking-wider">
              Observable Symptom Changes
            </div>

            <div className="space-y-2">
              {comparison.metrics.map((m, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-surface-2/50 border border-border-subtle text-xs"
                >
                  <span className="font-ui font-medium text-text-primary">{m.name}</span>
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span className="text-text-muted">{m.previousLevel}</span>
                    <ArrowRight className="w-3 h-3 text-brand" />
                    <span className={`font-bold ${
                      m.todayLevel === 'Low'
                        ? 'text-emerald-500'
                        : m.todayLevel === 'Moderate'
                        ? 'text-amber-500'
                        : 'text-red-500'
                    }`}>
                      {m.todayLevel}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Farm Memory Timeline Connection (Section 18) */}
          <div className="p-4 rounded-xl bg-surface-sunken border border-border-subtle space-y-2 text-xs font-mono">
            <div className="flex items-center gap-1.5 text-text-muted">
              <History className="w-3.5 h-3.5 text-brand" />
              <span className="uppercase text-[10px] tracking-wider">Farm Memory Sync</span>
            </div>

            <div className="space-y-1 text-text-secondary">
              <div>
                <strong>{previous.timeLabel.toUpperCase()}:</strong> Crop stress recorded · Monitored
              </div>
              <div>
                <strong>TODAY:</strong> Follow-up image analyzed · Result: {comparison.status.toUpperCase()}
              </div>
            </div>

            <p className="text-brand font-semibold pt-1">
              "Your latest observation appears {isImproving ? 'visibly healthier' : isStable ? 'contained' : 'more intense'} than the previous one."
            </p>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleUpdatePlan}
              disabled={planUpdated}
              className={`flex-1 py-3 px-4 rounded-xl text-xs font-ui font-bold shadow-md flex items-center justify-center gap-2 transition-all active:scale-95 ${
                planUpdated
                  ? 'bg-emerald-600 text-white'
                  : 'bg-brand hover:bg-brand-hover text-white shadow-brand/20'
              }`}
            >
              {planUpdated ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Plan Updated With Observation</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Update Today's Farm Plan</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onAskVoice}
              className="py-3 px-4 rounded-xl border border-border-medium hover:border-brand/40 bg-surface-2 hover:bg-surface-3 text-xs font-ui font-semibold text-text-primary flex items-center justify-center gap-2 transition-colors"
            >
              <Mic className="w-3.5 h-3.5 text-brand" />
              <span>Ask Voice Copilot</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
