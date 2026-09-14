import React from 'react';
import { DecisionRecommendation } from '../../types';
import { DecisionHeader } from './DecisionHeader';
import { DecisionWhy } from './DecisionWhy';
import { DecisionWhyNot } from './DecisionWhyNot';
import { DecisionConfidence } from './DecisionConfidence';
import { DecisionUncertainty } from './DecisionUncertainty';
import { DecisionWhatWouldChange } from './DecisionWhatWouldChange';
import { DecisionNextAction } from './DecisionNextAction';
import { DecisionContextRail } from './DecisionContextRail';
import { DecisionOptionsCompare } from './DecisionOptionsCompare';
import { DecisionMissingContext } from './DecisionMissingContext';
import { ShieldCheck } from 'lucide-react';

interface DecisionEngineCardProps {
  decision: DecisionRecommendation;
  onExecuteAction?: () => void;
  onAddContext?: () => void;
  onSimulate?: () => void;
}

export const DecisionEngineCard: React.FC<DecisionEngineCardProps> = ({
  decision,
  onExecuteAction,
  onAddContext,
  onSimulate,
}) => {
  // If critical context is missing, show trustworthy missing-context fallback
  if (!decision.hasEnoughContext) {
    return (
      <DecisionMissingContext
        onAddContext={onAddContext || (() => window.scrollTo({ top: 0, behavior: 'smooth' }))}
      />
    );
  }

  return (
    <article
      className="p-5 sm:p-7 md:p-8 rounded-3xl bg-surface-1 border border-border-medium shadow-card space-y-6 animate-fade-rise"
      role="region"
      aria-label="KisanAI Explainable Decision Engine"
    >
      {/* 1. Header (Question + Dominant Newsreader Headline + Badge) */}
      <DecisionHeader
        question={decision.question}
        recommendation={decision.recommendation}
        recommendationType={decision.recommendationType}
        decisionFit={decision.decisionFit}
      />

      {/* 2. Calibration Context Rail */}
      <DecisionContextRail contextItems={decision.context} />

      {/* 3. Core Narrative: Why & Why Not (Desktop 2-Col / Mobile Stacked) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DecisionWhy why={decision.why} />
        <DecisionWhyNot whyNot={decision.whyNot} />
      </div>

      {/* 4. Comparative Options (When multiple options exist) */}
      {decision.options && decision.options.length > 1 && (
        <DecisionOptionsCompare options={decision.options} onSimulate={onSimulate} />
      )}

      {/* 5. Confidence & Uncertainty in tandem */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
        <DecisionConfidence
          confidence={decision.confidence}
          confidenceNote={decision.confidenceNote}
        />
        <DecisionUncertainty uncertainty={decision.uncertainty} />
      </div>

      {/* 6. What Would Change This Decision */}
      <DecisionWhatWouldChange conditions={decision.whatWouldChange} />

      {/* 7. Next Physical Action Step */}
      <DecisionNextAction
        nextAction={decision.nextAction}
        actionLabel={decision.nextActionLabel}
        onExecuteAction={onExecuteAction}
      />

      {/* 8. Subtle Trustworthy AI Safety Note */}
      <div className="flex items-start gap-2 pt-2 border-t border-border-subtle text-[11px] font-mono text-text-muted leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-brand shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          KisanAI explainable decision support. Evaluates visible evidence and environmental context without black-box commands. For major crop investments or chemical purchases, cross-reference with your local agricultural officer.
        </span>
      </div>
    </article>
  );
};
