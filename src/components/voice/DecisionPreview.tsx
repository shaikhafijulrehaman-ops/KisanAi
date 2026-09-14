import React from 'react';
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles, HelpCircle, Info, RefreshCw, AlertCircle } from 'lucide-react';
import { VoiceDecision } from '../../types';

interface DecisionPreviewProps {
  decision: VoiceDecision;
}

export const DecisionPreview: React.FC<DecisionPreviewProps> = ({ decision }) => {
  const isWait = decision.decisionType === 'wait';
  const isAct = decision.decisionType === 'act';

  return (
    <div
      className={`p-5 sm:p-6 rounded-2xl border-2 space-y-4 animate-fade-rise shadow-md ${
        isAct
          ? 'border-decision-doNow/50 bg-decision-doNowBg/15'
          : isWait
          ? 'border-decision-consider/50 bg-decision-considerBg/15'
          : 'border-brand/40 bg-brand/[0.04]'
      }`}
      role="region"
      aria-label="Visual Decision Recommendation"
    >
      {/* Header: Eyebrow + Confidence */}
      <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-brand" aria-hidden="true" />
          <span className="text-xs font-mono uppercase tracking-widest font-bold text-text-primary">
            KisanAI Decision Engine
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-1 border border-border-subtle text-xs font-mono">
          <span className="w-2 h-2 rounded-full bg-brand" />
          <span className="text-text-secondary">{decision.confidence}</span>
        </div>
      </div>

      {/* Main Short Answer (Giant typography) */}
      <div className="space-y-1">
        <div className="text-[11px] font-mono uppercase text-text-muted tracking-wider">
          Synthesized Recommendation
        </div>
        <div
          className={`font-editorial text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight ${
            isAct
              ? 'text-decision-doNow'
              : isWait
              ? 'text-decision-consider'
              : 'text-brand'
          }`}
        >
          {decision.shortAnswer}
        </div>
      </div>

      {/* WHY Section */}
      <div className="p-4 rounded-xl bg-surface-1/90 border border-border-subtle space-y-1">
        <div className="text-[11px] font-mono uppercase text-brand font-bold flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Why This Recommendation?</span>
        </div>
        <p className="text-xs sm:text-sm font-ui text-text-primary leading-relaxed">
          {decision.why}
        </p>
      </div>

      {/* WHY NOT Section (If present) */}
      {decision.whyNot && (
        <div className="p-4 rounded-xl bg-amber-500/[0.04] border border-amber-500/20 space-y-1">
          <div className="text-[11px] font-mono uppercase text-amber-600 dark:text-amber-400 font-bold flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Why Not The Alternative?</span>
          </div>
          <p className="text-xs sm:text-sm font-ui text-text-secondary leading-relaxed">
            {decision.whyNot}
          </p>
        </div>
      )}

      {/* UNCERTAINTY Section (If present) */}
      {decision.uncertainty && (
        <div className="p-3.5 rounded-xl bg-surface-sunken border border-border-subtle space-y-1 text-xs">
          <div className="text-[10px] font-mono uppercase text-text-muted font-bold flex items-center gap-1.5">
            <Info className="w-3 h-3 text-sky-500" aria-hidden="true" />
            <span>What We Don't Know</span>
          </div>
          <p className="font-ui text-text-secondary leading-relaxed">
            {decision.uncertainty}
          </p>
        </div>
      )}

      {/* WHAT WOULD CHANGE (If present) */}
      {decision.whatWouldChange && decision.whatWouldChange.length > 0 && (
        <div className="p-3.5 rounded-xl bg-surface-1/80 border border-border-subtle space-y-2 text-xs">
          <div className="text-[10px] font-mono uppercase text-brand font-bold flex items-center gap-1.5">
            <RefreshCw className="w-3 h-3 text-brand" aria-hidden="true" />
            <span>What Would Change This Decision?</span>
          </div>
          <div className="space-y-1">
            {decision.whatWouldChange.map((cond, idx) => (
              <div key={idx} className="flex items-center gap-2 font-ui text-text-secondary">
                <AlertCircle className="w-3 h-3 text-amber-500 shrink-0" aria-hidden="true" />
                <span>{cond}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* NEXT STEP Section */}
      <div className="p-4 rounded-xl bg-surface-1/90 border border-border-subtle space-y-1">
        <div className="text-[11px] font-mono uppercase text-text-secondary font-bold flex items-center gap-1.5">
          <ArrowRight className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
          <span>Next Actionable Step</span>
        </div>
        <p className="text-xs sm:text-sm font-ui text-text-primary leading-relaxed font-semibold">
          {decision.nextStep}
        </p>
      </div>

      {/* Safety & Agronomic Guidance Disclaimer */}
      <div className="flex items-start gap-2 pt-1 text-[11px] font-mono text-text-muted leading-tight">
        <ShieldCheck className="w-3.5 h-3.5 text-brand shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          Agronomic advisory preview. For severe pest or blight infections, verify with your local agricultural officer.
        </span>
      </div>
    </div>
  );
};
