import React from 'react';
import { Clock, AlertTriangle, Eye, ShieldCheck, Search, HelpCircle, Sparkles } from 'lucide-react';
import { DecisionState } from '../../types';

interface DecisionHeaderProps {
  question: string;
  recommendation: string;
  recommendationType: DecisionState;
  decisionFit?: number;
}

export const DecisionHeader: React.FC<DecisionHeaderProps> = ({
  question,
  recommendation,
  recommendationType,
  decisionFit,
}) => {
  const badgeConfig = {
    WAIT: {
      label: 'WAIT',
      icon: Clock,
      style: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
      headlineColor: 'text-decision-consider',
    },
    DO_NOW: {
      label: 'DO NOW',
      icon: AlertTriangle,
      style: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30',
      headlineColor: 'text-decision-doNow',
    },
    CONSIDER: {
      label: 'CONSIDER',
      icon: Eye,
      style: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
      headlineColor: 'text-decision-consider',
    },
    MONITOR: {
      label: 'MONITOR',
      icon: ShieldCheck,
      style: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
      headlineColor: 'text-brand',
    },
    CHECK: {
      label: 'CHECK',
      icon: Search,
      style: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30',
      headlineColor: 'text-sky-600 dark:text-sky-400',
    },
    NO_ACTION: {
      label: 'NO ACTION',
      icon: HelpCircle,
      style: 'bg-surface-sunken text-text-muted border-border-subtle',
      headlineColor: 'text-text-primary',
    },
  }[recommendationType] || {
    label: 'DECISION',
    icon: Sparkles,
    style: 'bg-brand/10 text-brand border-brand/30',
    headlineColor: 'text-brand',
  };

  const Icon = badgeConfig.icon;

  return (
    <div className="space-y-3 border-b border-border-subtle pb-5" role="region" aria-label="Decision Verdict Headline">
      
      {/* Top Eyebrow & Fit Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand/10 border border-brand/25 text-brand text-xs font-mono font-semibold">
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          <span>KisanAI Decision Engine</span>
          <span className="text-border-strong">•</span>
          <span className="text-[10px] text-text-muted font-normal">Preview</span>
        </div>

        <div className="flex items-center gap-2">
          {decisionFit && (
            <div className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-surface-sunken border border-border-subtle text-text-secondary">
              Fit: <strong className="text-brand">{decisionFit}/100</strong>
            </div>
          )}

          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold border ${badgeConfig.style}`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{badgeConfig.label}</span>
          </div>
        </div>
      </div>

      {/* The Core Question */}
      <div className="text-xs sm:text-sm font-mono text-text-muted">
        Question: <span className="text-text-primary font-medium italic">"{question}"</span>
      </div>

      {/* Dominant Newsreader Recommendation */}
      <div className="space-y-1">
        <div className="text-[11px] font-mono uppercase text-text-muted tracking-wider">
          Synthesized Recommendation
        </div>
        <h2
          className={`font-editorial text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight ${badgeConfig.headlineColor}`}
        >
          {recommendation}
        </h2>
      </div>

    </div>
  );
};
