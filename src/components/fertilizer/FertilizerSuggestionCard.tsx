import React, { useState } from 'react';
import {
  Sprout,
  ShieldCheck,
  Clock,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Mic,
  BookOpen,
} from 'lucide-react';
import { FertilizerSuggestion } from '../../types/fertilizer';

interface FertilizerSuggestionCardProps {
  suggestion: FertilizerSuggestion;
  onExplain?: (explanation: string) => void;
}

export const FertilizerSuggestionCard: React.FC<FertilizerSuggestionCardProps> = ({
  suggestion,
  onExplain,
}) => {
  const [showDetails, setShowDetails] = useState<boolean>(false);

  // If fertilizer is NOT relevant for this condition (e.g. disease, pest, or insufficient evidence)
  if (!suggestion.isRelevant) {
    return (
      <div
        className="p-4 rounded-2xl border border-border-subtle bg-surface-sunken space-y-2"
        role="region"
        aria-label="Fertilizer Advisory"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-text-muted font-bold">
            <Sprout className="w-3.5 h-3.5 text-text-muted" aria-hidden="true" />
            <span>Fertilizer Advisory</span>
          </div>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-surface-2 text-text-muted border border-border-subtle">
            Not Applicable
          </span>
        </div>

        <p className="text-xs font-ui text-text-secondary leading-relaxed">
          {suggestion.message || 'No verified fertilizer recommendation available from current evidence.'}
        </p>

        <div className="text-[10px] font-mono text-text-muted pt-1 border-t border-border-subtle flex items-center gap-1">
          <ShieldCheck className="w-3 h-3 text-brand" />
          <span>Gated by ICAR/KVK Diagnostic Protocol • Only recommended when nutrient need is verified</span>
        </div>
      </div>
    );
  }

  const isWait = suggestion.applicationStatus === 'WAIT';

  return (
    <div
      className="p-5 rounded-2xl border border-border-subtle bg-surface-1 shadow-sm space-y-4 animate-fade-rise"
      role="region"
      aria-label="Fertilizer Recommendation"
    >
      {/* Top Header Strip */}
      <div className="flex items-center justify-between border-b border-border-subtle pb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Sprout className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-brand font-bold">
              Fertilizer
            </div>
            <div className="text-[11px] font-mono text-text-muted flex items-center gap-1">
              <span>Agricultural Recommendation</span>
            </div>
          </div>
        </div>

        {/* Verified ICAR / KVK PoP Badge */}
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-2 border border-border-subtle text-[10px] font-mono text-text-secondary">
          <ShieldCheck className="w-3 h-3 text-brand" />
          <span>Verified ICAR / KVK PoP</span>
        </div>
      </div>

      {/* Problem & Suggested Fertilizer */}
      <div className="space-y-2">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted block">
            Problem
          </span>
          <div className="text-sm font-ui font-semibold text-text-primary">
            {suggestion.problem}
          </div>
        </div>

        <div className="p-3 rounded-xl bg-surface-2/70 border border-border-subtle">
          <span className="text-[10px] font-mono uppercase tracking-wider text-brand font-bold block mb-1">
            Suggested
          </span>
          <div className="text-base font-editorial font-bold text-text-primary">
            {suggestion.suggestedFertilizer}
          </div>
        </div>

        <div>
          <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted block">
            Why
          </span>
          <p className="text-xs font-ui text-text-secondary leading-relaxed mt-0.5">
            "{suggestion.why}"
          </p>
        </div>
      </div>

      {/* Deterministic Dosage Display */}
      <div className="p-3.5 rounded-xl bg-surface-sunken border border-border-subtle space-y-2">
        <div className="text-xs font-mono uppercase font-bold text-text-primary flex items-center justify-between">
          <span>Amount Required</span>
          <span className="text-[11px] text-text-muted font-normal">
            Deterministic PoP Dosage
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <div className="bg-surface-1 p-2.5 rounded-lg border border-border-subtle text-center">
            <span className="text-[10px] font-mono text-text-muted block uppercase">Per Acre</span>
            <span className="text-sm font-bold font-mono text-text-primary block mt-0.5">
              {suggestion.dosagePerAcreKg} kg
            </span>
          </div>

          <div className="bg-surface-1 p-2.5 rounded-lg border border-brand/30 text-center">
            <span className="text-[10px] font-mono text-brand block uppercase font-bold">
              Your Farm ({suggestion.farmAcreage} Acres)
            </span>
            <span className="text-sm font-bold font-mono text-brand block mt-0.5">
              {suggestion.totalFarmAmountKg} kg
            </span>
          </div>
        </div>
      </div>

      {/* Safety Gate & Application Status */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted font-bold">
            Application
          </span>

          <span
            className={`text-xs font-mono px-3 py-1 rounded-full font-bold uppercase tracking-wider border flex items-center gap-1.5 ${
              isWait
                ? 'bg-amber-500/15 border-amber-500/30 text-amber-700 dark:text-amber-400'
                : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-400'
            }`}
          >
            {isWait ? (
              <>
                <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>WAIT / DELAY</span>
              </>
            ) : (
              <>
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>APPLY NOW</span>
              </>
            )}
          </span>
        </div>

        <div className="p-3 rounded-xl bg-surface-2/60 border border-border-subtle">
          <span className="text-[10px] font-mono uppercase text-text-muted font-bold block mb-0.5">
            Reason
          </span>
          <p className="text-xs font-ui text-text-secondary leading-relaxed">
            {suggestion.reason}
          </p>
        </div>
      </div>

      {/* Action Buttons: View Details & Voice Explain */}
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-border-subtle">
        <button
          type="button"
          onClick={() => setShowDetails(!showDetails)}
          className="text-xs font-ui text-text-muted hover:text-text-primary flex items-center gap-1 py-1.5 transition-colors"
        >
          <span>{showDetails ? 'Hide Details' : 'View Details'}</span>
          {showDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {onExplain && (
          <button
            type="button"
            onClick={() => onExplain(suggestion.voiceExplanation)}
            className="px-3.5 py-1.5 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs font-ui font-semibold flex items-center gap-1.5 shadow-sm shadow-brand/20 transition-all active:scale-95"
          >
            <Mic className="w-3.5 h-3.5" />
            <span>Explain</span>
          </button>
        )}
      </div>

      {/* Expandable Details Accordion */}
      {showDetails && (
        <div className="p-3.5 rounded-xl bg-surface-sunken border border-border-subtle space-y-2.5 text-xs font-ui animate-fade-in">
          <div>
            <span className="font-semibold text-text-primary block mb-0.5">Application Method:</span>
            <p className="text-text-secondary leading-relaxed">{suggestion.details.method}</p>
          </div>

          <div>
            <span className="font-semibold text-text-primary block mb-0.5">Soil Safety Condition:</span>
            <p className="text-text-secondary leading-relaxed">{suggestion.details.soilCondition}</p>
          </div>

          <div>
            <span className="font-semibold text-text-primary block mb-0.5">Weather Safety Condition:</span>
            <p className="text-text-secondary leading-relaxed">{suggestion.details.weatherCondition}</p>
          </div>

          <div className="pt-2 border-t border-border-subtle flex items-start gap-1.5 text-[11px] font-mono text-text-muted">
            <BookOpen className="w-3.5 h-3.5 text-brand shrink-0 mt-0.5" />
            <span>Source: {suggestion.sourceAuthority}</span>
          </div>
        </div>
      )}

      {/* Authority Source Citation */}
      <div className="text-[10px] font-mono text-text-muted border-t border-border-subtle pt-2 flex items-center justify-between">
        <span className="truncate max-w-[280px]">
          Source: {suggestion.sourceAuthority}
        </span>
        <span>Standard PoP</span>
      </div>
    </div>
  );
};
