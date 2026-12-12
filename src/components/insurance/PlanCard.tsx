import React, { useState } from 'react';
import { ComputedPlanView } from '../../types/insurance';
import { ChevronDown, ChevronUp, Check, Info, AlertCircle, Sparkles } from 'lucide-react';

interface PlanCardProps {
  plan: ComputedPlanView;
  isRecommended?: boolean;
  isSelected?: boolean;
  onChoosePlan?: (plan: ComputedPlanView) => void;
}

export const PlanCard: React.FC<PlanCardProps> = ({
  plan,
  isRecommended = false,
  isSelected = false,
  onChoosePlan,
}) => {
  const [showDetails, setShowDetails] = useState<boolean>(false);

  return (
    <div
      className={`rounded-2xl transition-all duration-200 ${
        isRecommended
          ? 'border-2 border-brand/50 bg-gradient-to-br from-brand/5 via-surface-1 to-surface-2/40 shadow-md ring-1 ring-brand/20'
          : 'border border-border-subtle bg-surface-1 hover:border-border-medium shadow-sm'
      } ${isSelected ? 'ring-2 ring-emerald-500 border-emerald-500' : ''} p-5 space-y-4`}
    >
      {/* Badges / Header Eyebrow */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {isRecommended && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand text-text-inverse text-xs font-ui font-semibold shadow-sm">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Recommended for your crop</span>
            </span>
          )}
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-2 border border-border-subtle text-[11px] font-mono text-text-muted">
            <Info className="w-3 h-3 text-text-muted" />
            <span>{plan.badge}</span>
          </span>
        </div>

        {isSelected && (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-ui font-semibold">
            <Check className="w-3.5 h-3.5" />
            <span>Selected Plan</span>
          </span>
        )}
      </div>

      {/* Plan Name & Suitable Crops */}
      <div>
        <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-text-primary tracking-tight">
          {plan.name}
        </h3>
        <div className="text-xs font-ui text-text-muted mt-0.5">
          <span className="font-medium text-text-secondary">Suitable Crops:</span>{' '}
          {plan.suitableCrops.join(', ')}
        </div>
      </div>

      {/* Core Financial Metrics (Clean 4-column / 2-column Grid) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-surface-2/60 border border-border-subtle">
        {/* Monthly Premium */}
        <div className="space-y-0.5">
          <div className="text-[10px] font-mono uppercase text-text-muted tracking-wider">
            Monthly Premium
          </div>
          <div className="text-base sm:text-lg font-bold font-mono text-text-primary">
            {plan.formattedMonthly}
            <span className="text-xs font-normal text-text-muted"> / mo</span>
          </div>
        </div>

        {/* Plan Duration */}
        <div className="space-y-0.5">
          <div className="text-[10px] font-mono uppercase text-text-muted tracking-wider">
            Plan Duration
          </div>
          <div className="text-base sm:text-lg font-semibold font-ui text-text-primary">
            {plan.planDuration}
          </div>
        </div>

        {/* Total Contribution */}
        <div className="space-y-0.5">
          <div className="text-[10px] font-mono uppercase text-text-muted tracking-wider">
            Total Contribution
          </div>
          <div className="text-base sm:text-lg font-bold font-mono text-brand">
            {plan.formattedTotal}
          </div>
        </div>

        {/* Coverage / Sum Insured */}
        <div className="space-y-0.5">
          <div className="text-[10px] font-mono uppercase text-text-muted tracking-wider">
            Coverage / Sum Insured
          </div>
          <div className="text-base sm:text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400">
            {plan.formattedCoverage}
          </div>
        </div>
      </div>

      {/* Main Covered Risks */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-mono uppercase text-text-muted tracking-wider font-medium">
          Main Covered Risks
        </div>
        <ul className="space-y-1">
          {plan.mainCoveredRisks.map((risk, idx) => (
            <li key={idx} className="flex items-start gap-2 text-xs font-ui text-text-secondary">
              <span className="w-1.5 h-1.5 rounded-full bg-brand/70 mt-1.5 shrink-0" />
              <span>{risk}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Actions: View Details & Choose Plan */}
      <div className="pt-2 flex flex-wrap items-center justify-between gap-2.5 border-t border-border-subtle">
        <button
          type="button"
          onClick={() => setShowDetails(!showDetails)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-subtle hover:border-brand/40 bg-surface-2/40 hover:bg-surface-2 text-xs font-ui font-semibold text-text-secondary hover:text-text-primary transition-colors"
          aria-expanded={showDetails}
        >
          <span>{showDetails ? 'Hide Details' : 'View Details'}</span>
          {showDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {onChoosePlan && (
          <button
            type="button"
            onClick={() => onChoosePlan(plan)}
            className={`px-4 py-2 rounded-xl text-xs font-ui font-semibold shadow-sm transition-all flex items-center gap-1.5 ${
              isSelected
                ? 'bg-emerald-600 text-white'
                : 'bg-brand hover:bg-brand-hover text-text-inverse shadow-brand/20'
            }`}
          >
            {isSelected ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Chosen Plan</span>
              </>
            ) : (
              <span>Choose Plan</span>
            )}
          </button>
        )}
      </div>

      {/* Expandable Details Drawer */}
      {showDetails && (
        <div className="pt-3 border-t border-border-subtle space-y-3 text-xs font-ui animate-fade-in">
          <p className="text-text-secondary leading-relaxed bg-surface-2/30 p-3 rounded-xl border border-border-subtle">
            {plan.details.description}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
            <div className="p-2.5 rounded-lg bg-surface-2/40 border border-border-subtle">
              <span className="font-semibold text-text-primary block font-mono uppercase text-[10px]">
                Payout Trigger
              </span>
              <span className="text-text-secondary">{plan.details.payoutTrigger}</span>
            </div>

            <div className="p-2.5 rounded-lg bg-surface-2/40 border border-border-subtle">
              <span className="font-semibold text-text-primary block font-mono uppercase text-[10px]">
                Weather Parameter
              </span>
              <span className="text-text-secondary">{plan.details.weatherParameters}</span>
            </div>

            <div className="p-2.5 rounded-lg bg-surface-2/40 border border-border-subtle">
              <span className="font-semibold text-text-primary block font-mono uppercase text-[10px]">
                Inspection / Validation
              </span>
              <span className="text-text-secondary">{plan.details.inspectionType}</span>
            </div>

            <div className="p-2.5 rounded-lg bg-surface-2/40 border border-border-subtle">
              <span className="font-semibold text-text-primary block font-mono uppercase text-[10px]">
                Settlement Timeline
              </span>
              <span className="text-text-secondary">{plan.details.settlementTimeline}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] font-mono text-text-muted bg-amber-500/10 border border-amber-500/20 px-3 py-2 rounded-lg text-amber-700 dark:text-amber-300">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>
              Illustrative Demonstration: Premium & coverage are dynamically calibrated for prototype testing.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
