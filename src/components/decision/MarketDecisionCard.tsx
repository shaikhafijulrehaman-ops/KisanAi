import React, { useState } from 'react';
import { IndianRupee, Check, ArrowRight, Scale, AlertTriangle, Lightbulb, Brain, CheckCircle2 } from 'lucide-react';
import { calculateMarketEconomics } from '../../data/marketScenarioData';
import { FarmProfile } from '../../types';

interface MarketDecisionCardProps {
  profile?: FarmProfile | null;
  onOpenDecisionEngine?: () => void;
  onOpenSimulator?: () => void;
  onRecordDecision?: (actionTitle: string) => void;
}

export const MarketDecisionCard: React.FC<MarketDecisionCardProps> = ({
  profile,
  onOpenDecisionEngine,
  onOpenSimulator,
  onRecordDecision,
}) => {
  const [futurePrice, setFuturePrice] = useState<number>(27);
  const [showWhyChanged, setShowWhyChanged] = useState<boolean>(false);
  const [isDecisionRecorded, setIsDecisionRecorded] = useState<boolean>(false);

  const calc = calculateMarketEconomics(futurePrice, profile);
  const priceLevels = [23, 24, 25, 26, 27, 28, 29];

  const handlePriceChange = (newPrice: number) => {
    const prevRecommendation = calc.isRecommendationWait;
    setFuturePrice(newPrice);
    const newCalc = calculateMarketEconomics(newPrice, profile);
    if (newCalc.isRecommendationWait !== prevRecommendation) {
      setShowWhyChanged(true);
    }
  };

  const cropName = profile?.crop.name || 'Crop';

  const handleRecordChoice = () => {
    setIsDecisionRecorded(true);
    if (onRecordDecision) {
      const chosen = calc.isRecommendationWait
        ? `Decided: Wait 3 days to sell ${cropName.toLowerCase()} harvest at target wholesale market price`
        : `Decided: Sell ${cropName.toLowerCase()} harvest today at farmgate / local market`;
      onRecordDecision(chosen);
    }
  };

  return (
    <article
      className="p-5 md:p-6 rounded-3xl border shadow-card space-y-5 transition-all"
      style={{
        backgroundColor: 'var(--surface-1)',
        borderColor: 'var(--border-medium)',
      }}
      aria-label="Sell vs Wait Economic Decision Card"
    >
      {/* 1. Header: Plain-language Problem Framing */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border-subtle">
        <div className="space-y-1">
          <div className="text-xs font-mono uppercase tracking-wider text-brand font-semibold">
            Sell Today vs Wait 3 Days
          </div>
          <h3 className="font-editorial text-2xl md:text-3xl font-semibold text-text-primary">
            {cropName} Harvest: When Should You Sell?
          </h3>
          <p className="text-xs text-text-secondary">
            Compare selling now against holding 3 days for higher wholesale market prices.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="text-[11px] font-mono px-2.5 py-1 rounded-full border inline-flex items-center gap-1.5"
            style={{
              backgroundColor: 'var(--surface-sunken)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-muted)',
            }}
          >
            <Scale className="w-3.5 h-3.5 text-brand" />
            <span>Practice Comparison Scenario</span>
          </span>
        </div>
      </div>

      {/* 2. Interactive Future Price Slider / Stepper (Hackathon Wow Feature) */}
      <div
        className="p-4 rounded-2xl border space-y-2.5"
        style={{
          backgroundColor: 'var(--surface-2)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-ui font-semibold text-text-primary">
              Assumed Weekend APMC Price (Sensitivity Test):
            </div>
            <div className="text-[11px] text-text-muted">
              Slide to observe how price shifts dynamically flip the recommendation
            </div>
          </div>

          <div className="flex items-center gap-1.5 font-mono">
            <span className="text-xs text-text-muted">Tested:</span>
            <span className="text-sm font-bold text-brand px-2 py-0.5 rounded bg-brand/10 border border-brand/30">
              ₹{futurePrice} / kg
            </span>
          </div>
        </div>

        {/* Buttons for Quick Price Adjustment */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {priceLevels.map((p) => {
            const isSelected = p === futurePrice;
            return (
              <button
                key={p}
                type="button"
                onClick={() => handlePriceChange(p)}
                className="flex-1 min-w-[40px] py-1.5 px-2 rounded-lg text-xs font-mono font-bold transition-all"
                style={{
                  backgroundColor: isSelected ? 'var(--primary)' : 'var(--surface-1)',
                  color: isSelected ? '#ffffff' : 'var(--text-secondary)',
                  border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border-subtle)',
                  boxShadow: isSelected ? '0 2px 8px rgba(0,0,0,0.15)' : 'none',
                }}
              >
                ₹{p}
              </button>
            );
          })}
        </div>

        {/* Dynamic Threshold Message */}
        <div className="flex items-center justify-between gap-2 pt-1 text-xs">
          <span className="font-medium text-text-secondary">
            {calc.thresholdMessage}
          </span>

          {showWhyChanged && (
            <button
              onClick={() => setShowWhyChanged(true)}
              className="text-[11px] text-brand hover:underline font-semibold shrink-0"
            >
              Why did it change?
            </button>
          )}
        </div>

        {showWhyChanged && (
          <div className="text-[11px] text-text-muted p-2.5 rounded bg-surface-1 border border-border-subtle flex items-start gap-2">
            <Lightbulb className="w-3.5 h-3.5 text-brand shrink-0 mt-0.5" />
            <span>{calc.explanationOfChange}</span>
          </div>
        )}
      </div>

      {/* 3. The Money Story — Side-by-Side Visual Comparison (3-Second Read) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Option A: Sell Today */}
        <div
          className={`p-4 md:p-5 rounded-2xl border transition-all ${
            !calc.isRecommendationWait
              ? 'border-brand bg-brand/[0.04] shadow-md'
              : 'border-border-subtle bg-surface-2/40 opacity-85'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted font-bold">
              OPTION A • SELL TODAY
            </span>
            {!calc.isRecommendationWait && (
              <span className="text-[10px] font-mono font-bold text-brand bg-brand/10 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>Recommended</span>
              </span>
            )}
          </div>

          <div className="flex items-baseline gap-1 font-mono">
            <span className="text-2xl md:text-3xl font-bold text-text-primary">
              ₹{calc.netToday.toLocaleString()}
            </span>
            <span className="text-xs text-text-muted">estimated net</span>
          </div>

          <div className="mt-3 space-y-1.5 text-xs font-mono border-t border-border-subtle pt-2.5">
            <div className="flex justify-between text-text-secondary">
              <span>Gate Price:</span>
              <span className="text-text-primary">₹{calc.config.currentPrice} / kg (480 kg)</span>
            </div>
            <div className="flex justify-between text-text-secondary">
              <span>Handling Cost:</span>
              <span className="text-text-primary">-₹{calc.config.handlingCostToday}</span>
            </div>
            <div className="flex justify-between text-text-secondary">
              <span>Quality Risk:</span>
              <span className="text-emerald-500 font-bold">Zero Spoilage</span>
            </div>
            <div className="flex justify-between text-text-secondary">
              <span>Payment:</span>
              <span className="text-brand font-bold">Immediate Cash</span>
            </div>
          </div>
        </div>

        {/* Option B: Wait 3 Days */}
        <div
          className={`p-4 md:p-5 rounded-2xl border transition-all ${
            calc.isRecommendationWait
              ? 'border-brand bg-brand/[0.04] shadow-md'
              : 'border-border-subtle bg-surface-2/40 opacity-85'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted font-bold">
              OPTION B • WAIT 3 DAYS
            </span>
            {calc.isRecommendationWait && (
              <span className="text-[10px] font-mono font-bold text-brand bg-brand/10 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>Recommended</span>
              </span>
            )}
          </div>

          <div className="flex items-baseline gap-1 font-mono">
            <span className="text-2xl md:text-3xl font-bold text-text-primary">
              ₹{calc.netWait.toLocaleString()}
            </span>
            <span className="text-xs text-text-muted">estimated net</span>
          </div>

          <div className="mt-3 space-y-1.5 text-xs font-mono border-t border-border-subtle pt-2.5">
            <div className="flex justify-between text-text-secondary">
              <span>Assumed APMC:</span>
              <span className="text-text-primary">₹{calc.config.futurePrice} / kg (470 kg)</span>
            </div>
            <div className="flex justify-between text-text-secondary">
              <span>Storage Expense:</span>
              <span className="text-text-primary">-₹{calc.config.storageCostWait}</span>
            </div>
            <div className="flex justify-between text-text-secondary">
              <span>Quality Risk:</span>
              <span className="text-amber-500 font-bold">Moderate (Soft-rot)</span>
            </div>
            <div className="flex justify-between text-text-secondary">
              <span>Payment:</span>
              <span className="text-text-muted">3-Day Deferral</span>
            </div>
          </div>
        </div>
      </div>

      {/* Difference Callout Banner */}
      <div
        className="p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-xs"
        style={{
          backgroundColor: 'var(--surface-sunken)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2">
          <IndianRupee className="w-4 h-4 text-brand" />
          <span className="font-semibold text-text-primary">
            Net Scenario Spread:
          </span>
          <span className="font-mono font-bold text-sm text-text-primary">
            {calc.netDifference >= 0 ? `+₹${calc.netDifference.toLocaleString()}` : `-₹${Math.abs(calc.netDifference).toLocaleString()}`}
          </span>
        </div>

        <div className="text-[11px] font-medium text-amber-500 flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>Prices can change unexpectedly — not guaranteed</span>
        </div>
      </div>

      {/* 4. Recommendation Verdict & Plain-Language Agronomic Explanation */}
      <div
        className="p-5 rounded-2xl border space-y-3"
        style={{
          backgroundColor: 'var(--surface-2)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-mono uppercase tracking-wider text-brand font-bold">
            KisanAI Recommendation Verdict
          </span>
          <span className="text-xs font-mono text-text-muted">
            Decision Fit: {calc.decisionFitScore} / 100 • Confidence: 72%
          </span>
        </div>

        <h4 className="font-editorial text-xl sm:text-2xl font-bold text-text-primary">
          {calc.recommendationHeadline}
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-brand mb-1">
              Why This Decision:
            </div>
            <p className="text-xs text-text-secondary leading-relaxed font-ui">
              {calc.why}
            </p>
          </div>

          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-text-muted mb-1">
              Why Not The Alternative:
            </div>
            <p className="text-xs text-text-muted leading-relaxed font-ui">
              {calc.whyNot}
            </p>
          </div>
        </div>

        {/* Safety & What Would Change */}
        <div className="pt-2 border-t border-border-subtle text-[11px] space-y-1 text-text-muted leading-relaxed">
          <div>
            <span className="font-semibold text-text-secondary">Uncertainty Note: </span>
            Price movement and quality loss are uncertain. This is a scenario comparison, not a guaranteed price prediction.
          </div>
          <div>
            <span className="font-semibold text-text-secondary">This changes if: </span>
            Local buyers offer above ₹25/kg cash at farmgate today, or if daytime temperatures increase soft-rot vulnerability.
          </div>
        </div>
      </div>

      {/* 5. Farmer Action Tracking: Explicit Record CTA (Never Presume) */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="text-xs font-mono text-text-muted">
          Demo market scenario — illustrative estimates, not live mandi prices.
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenDecisionEngine && (
            <button
              type="button"
              onClick={onOpenDecisionEngine}
              className="px-3 py-2 rounded-xl border border-border-medium hover:border-brand/40 text-xs font-semibold text-text-secondary hover:text-text-primary transition-colors flex items-center gap-1.5"
            >
              <span>Explain Decision</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}

          {onOpenSimulator && (
            <button
              type="button"
              onClick={onOpenSimulator}
              className="px-4 py-2 rounded-xl border border-border-medium hover:border-brand/40 text-xs font-semibold text-text-secondary hover:text-text-primary transition-colors flex items-center gap-1.5"
            >
              <Brain className="w-3.5 h-3.5 text-brand" />
              <span>Compare Choices</span>
            </button>
          )}

          {!isDecisionRecorded ? (
            <button
              type="button"
              onClick={handleRecordChoice}
              className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs font-semibold shadow-md transition-transform active:scale-95 flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Mark Decision as Taken</span>
            </button>
          ) : (
            <span className="text-xs font-mono text-emerald-600 font-semibold px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Decision Recorded</span>
            </span>
          )}
        </div>
      </div>
    </article>
  );
};
