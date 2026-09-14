import React, { useState } from 'react';
import {
  FarmProfile,
  CropObservation,
  SimulationScenarioId,
  SimulationHistoryItem,
} from '../../types';
import { Brain, X, Lightbulb, Check, CheckCircle2 } from 'lucide-react';
import { getSimulationScenarios } from './simulatorData';
import { calculateMarketEconomics } from '../../data/marketScenarioData';
import { ScenarioSelector } from './ScenarioSelector';
import { SimulationOptionCard } from './SimulationOptionCard';
import { SimulationMetricRow } from './SimulationMetricRow';
import { SimulationSwitch } from './SimulationSwitch';
import { SimulationResult } from './SimulationResult';
import { CounterfactualCard } from './CounterfactualCard';
import { SimulationHistory } from './SimulationHistory';
import { SimulationContext } from './SimulationContext';
import { SimulationDisclaimer } from './SimulationDisclaimer';

interface WhatIfSimulatorProps {
  profile?: FarmProfile | null;
  latestObservation?: CropObservation | null;
  initialScenarioId?: SimulationScenarioId;
  onClose?: () => void;
  onRecordMarketAction?: (actionTitle: string) => void;
}

export const WhatIfSimulator: React.FC<WhatIfSimulatorProps> = ({
  profile,
  latestObservation,
  initialScenarioId = 'irrigation',
  onClose,
  onRecordMarketAction,
}) => {
  const [activeScenarioId, setActiveScenarioId] = useState<SimulationScenarioId>(initialScenarioId);
  const [marketFuturePrice, setMarketFuturePrice] = useState<number>(27);
  const [showPriceInsight, setShowPriceInsight] = useState<boolean>(false);
  const [isMarketActionRecorded, setIsMarketActionRecorded] = useState<boolean>(false);

  const scenarios = getSimulationScenarios(profile, latestObservation, marketFuturePrice);
  const currentScenario = scenarios.find((s) => s.id === activeScenarioId) || scenarios[0];

  const [selectedOptionId, setSelectedOptionId] = useState<'A' | 'B'>(
    currentScenario.recommendedOptionId
  );

  const [history, setHistory] = useState<SimulationHistoryItem[]>([
    {
      id: 'init-1',
      timestamp: 'Today, 8:15 AM',
      scenarioId: 'irrigation',
      scenarioTitle: 'Irrigation Timing',
      selectedOptionId: 'B',
      selectedOptionName: 'Wait 12 Hours',
      recommendedOptionId: 'B',
      recommendedOptionName: 'Wait 12 Hours',
      alignedWithAI: true,
    },
  ]);

  const handleSelectScenario = (id: SimulationScenarioId) => {
    setActiveScenarioId(id);
    const targetScenario = scenarios.find((s) => s.id === id) || scenarios[0];
    setSelectedOptionId(targetScenario.recommendedOptionId);
  };

  const handleSelectOption = (optId: 'A' | 'B') => {
    setSelectedOptionId(optId);

    // Record interaction in session history
    const chosenOption = optId === 'A' ? currentScenario.optionA : currentScenario.optionB;
    const recOption = currentScenario.recommendedOptionId === 'A' ? currentScenario.optionA : currentScenario.optionB;

    const newItem: SimulationHistoryItem = {
      id: 'sim-' + Date.now(),
      timestamp: 'Just now',
      scenarioId: currentScenario.id,
      scenarioTitle: currentScenario.title,
      selectedOptionId: optId,
      selectedOptionName: chosenOption.name,
      recommendedOptionId: currentScenario.recommendedOptionId,
      recommendedOptionName: recOption.name,
      alignedWithAI: optId === currentScenario.recommendedOptionId,
    };

    setHistory((prev) => [...prev, newItem]);
  };

  const handlePriceChange = (price: number) => {
    setMarketFuturePrice(price);
    setShowPriceInsight(true);
    // Dynamically align selected option with the updated recommendation
    const updatedEconomics = calculateMarketEconomics(price, profile);
    setSelectedOptionId(updatedEconomics.isRecommendationWait ? 'B' : 'A');
  };

  const handleRecordMarketChoice = () => {
    setIsMarketActionRecorded(true);
    const actionText = selectedOptionId === 'B' ? 'Chose to wait 3 days' : 'Chose to sell today';
    if (onRecordMarketAction) {
      onRecordMarketAction(actionText);
    }
  };

  const marketCalc = calculateMarketEconomics(marketFuturePrice, profile);
  const priceLevels = [23, 24, 25, 26, 27, 28, 29];

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <Brain className="w-6 h-6 text-brand" />
            <h2 className="text-xl md:text-2xl font-serif font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Compare Choices Simulator
            </h2>
          </div>
          <p className="text-xs md:text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            Compare decisions, evaluate tradeoffs, and see consequences before acting.
          </p>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg border text-xs font-medium transition-colors inline-flex items-center gap-1.5"
            style={{
              backgroundColor: 'var(--surface-muted)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <span>Close Simulator</span>
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Active Farm Context Strip */}
      <SimulationContext profile={profile} latestObservation={latestObservation} />

      {/* Scenario Selector Tabs */}
      <ScenarioSelector
        scenarios={scenarios}
        activeScenarioId={activeScenarioId}
        onSelectScenario={handleSelectScenario}
      />

      {/* Hackathon Wow Feature: Interactive Price Sensitivity Bar for Market Scenario */}
      {activeScenarioId === 'market' && (
        <div
          className="p-4 rounded-xl border space-y-2.5 transition-all animate-fade-in"
          style={{
            backgroundColor: 'var(--surface-elevated)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                Assumed Weekend Selling Price (Interactive Sensitivity Test):
              </div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                Adjust assumed future price to see the recommendation dynamically adapt
              </div>
            </div>

            <div className="flex items-center gap-1.5 font-mono">
              <span className="text-xs text-text-muted">Tested:</span>
              <span className="text-sm font-bold text-brand px-2.5 py-0.5 rounded bg-brand/10 border border-brand/30">
                ₹{marketFuturePrice} / kg
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {priceLevels.map((p) => {
              const isSelected = p === marketFuturePrice;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => handlePriceChange(p)}
                  className="flex-1 min-w-[40px] py-1.5 px-2 rounded-lg text-xs font-mono font-bold transition-all"
                  style={{
                    backgroundColor: isSelected ? 'var(--primary)' : 'var(--surface-subtle)',
                    color: isSelected ? '#ffffff' : 'var(--text-secondary)',
                    border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border-subtle)',
                    boxShadow: isSelected ? '0 2px 8px rgba(0,0,0,0.12)' : 'none',
                  }}
                >
                  ₹{p}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
            <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>
              {marketCalc.thresholdMessage}
            </span>

            {showPriceInsight && (
              <span className="text-[11px] inline-flex items-center gap-1 text-text-muted">
                <Lightbulb className="w-3.5 h-3.5 text-brand shrink-0" />
                <span>{marketCalc.explanationOfChange}</span>
              </span>
            )}
          </div>
        </div>
      )}

      {/* Scenario Question Banner */}
      <div
        className="p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-3"
        style={{
          backgroundColor: 'var(--surface-subtle)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider mb-0.5" style={{ color: 'var(--primary)' }}>
            Simulating Question
          </div>
          <div className="text-base md:text-lg font-serif font-semibold" style={{ color: 'var(--text-primary)' }}>
            "{currentScenario.question}"
          </div>
          <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {currentScenario.contextSummary}
          </div>
        </div>

        {/* Quick Option Toggle Switch */}
        <SimulationSwitch
          optionAName={currentScenario.optionA.name}
          optionBName={currentScenario.optionB.name}
          activeOptionId={selectedOptionId}
          onChange={handleSelectOption}
        />
      </div>

      {/* Side-by-Side (Desktop) / Stacked (Mobile) Option Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SimulationOptionCard
          option={currentScenario.optionA}
          isSelected={selectedOptionId === 'A'}
          isRecommended={currentScenario.recommendedOptionId === 'A'}
          onSelect={() => handleSelectOption('A')}
        />

        <SimulationOptionCard
          option={currentScenario.optionB}
          isSelected={selectedOptionId === 'B'}
          isRecommended={currentScenario.recommendedOptionId === 'B'}
          onSelect={() => handleSelectOption('B')}
        />
      </div>

      {/* Comparative Metrics Breakdown */}
      <div
        className="p-4 rounded-xl border"
        style={{
          backgroundColor: 'var(--surface-elevated)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-primary)' }}>
            Side-by-Side Impact Matrix
          </h4>
          <div className="text-[11px] font-mono" style={{ color: 'var(--text-muted)' }}>
            Option A vs Option B
          </div>
        </div>

        <div className="space-y-2">
          {currentScenario.metrics.map((metric, idx) => (
            <SimulationMetricRow
              key={idx}
              metric={metric}
              activeOptionId={selectedOptionId}
            />
          ))}
        </div>
      </div>

      {/* Decision Engine Result & Explainability */}
      <SimulationResult
        scenario={currentScenario}
        selectedOptionId={selectedOptionId}
      />

      {/* Explicit Farmer Action Recording for Market Scenario */}
      {activeScenarioId === 'market' && (
        <div
          className="p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3"
          style={{
            backgroundColor: 'var(--surface-subtle)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div>
            <div className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
              Farmer Choice Recording:
            </div>
            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              KisanAI never presumes action was taken unless you explicitly record it.
            </div>
          </div>

          {!isMarketActionRecorded ? (
            <button
              type="button"
              onClick={handleRecordMarketChoice}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-sm transition-transform active:scale-95 inline-flex items-center gap-1.5"
              style={{ backgroundColor: 'var(--primary)' }}
            >
              <Check className="w-3.5 h-3.5" />
              <span>Mark Decision as Taken</span>
            </button>
          ) : (
            <span className="text-xs font-mono font-semibold text-emerald-600 px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Decision Recorded in Session Memory</span>
            </span>
          )}
        </div>
      )}

      {/* Counterfactual "What If I Ignore This?" */}
      <CounterfactualCard
        ignoredConsequences={currentScenario.counterfactual.ignoredConsequences}
        followedBenefits={currentScenario.counterfactual.followedBenefits}
      />

      {/* Session History */}
      <SimulationHistory
        history={history}
        onSelectHistoryItem={(item) => {
          handleSelectScenario(item.scenarioId);
          setSelectedOptionId(item.selectedOptionId);
        }}
      />

      {/* AI Bound Disclaimer */}
      <SimulationDisclaimer />
    </div>
  );
};
