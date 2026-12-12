import React, { useState, useEffect } from 'react';
import { X, Sparkles, Loader2, AlertTriangle, Droplets, Bug, CloudSun, TrendingUp } from 'lucide-react';
import { FarmProfile, CropObservation, CropComparisonResult } from '../../types';
import { evaluateDecision } from '../decision/decisionEngine';
import { DecisionEngineCard } from '../decision/DecisionEngineCard';
import { getCropSpecificDecisions } from '../../services/ai/cropSpecificDecisions';

interface WhatShouldIDoNowModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: FarmProfile;
  latestObservation?: CropObservation | null;
  comparisonResult?: CropComparisonResult | null;
  onEditProfile?: () => void;
  onSimulate?: () => void;
}

export const WhatShouldIDoNowModal: React.FC<WhatShouldIDoNowModalProps> = ({
  isOpen,
  onClose,
  profile,
  latestObservation,
  comparisonResult,
  onEditProfile,
  onSimulate,
}) => {
  const [analyzing, setAnalyzing] = useState<boolean>(true);

  useEffect(() => {
    if (isOpen) {
      setAnalyzing(true);
      const timer = setTimeout(() => {
        setAnalyzing(false);
      }, 750);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const decision = evaluateDecision({
    profile,
    latestObservation,
    comparisonResult,
    question: 'What should I do right now?',
    topic: latestObservation ? 'crop_health' : 'irrigation',
  });

  const language = profile.farmer?.language || 'te';
  const cropDecisions = getCropSpecificDecisions(profile, language);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="decision-modal-title"
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4 bg-black/80 backdrop-blur-md animate-fade-in"
    >
      <div className="w-full max-w-2xl md:max-w-4xl rounded-t-3xl md:rounded-3xl border-t md:border border-border-medium bg-surface-1 shadow-2xl flex flex-col max-h-[94vh] md:max-h-[90vh] overflow-hidden">
        
        {/* Top Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-border-subtle bg-surface-1/90 backdrop-blur-sm shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-brand/10 border border-brand/25 text-brand flex items-center justify-center">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2 id="decision-modal-title" className="font-editorial text-lg sm:text-xl font-bold text-text-primary">
                KisanAI Decision Engine
              </h2>
              <div className="text-[11px] font-mono text-text-muted">
                Action-First Recommendation • Explainable Logic
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-text-muted hover:text-text-primary hover:bg-surface-2 transition-colors"
            aria-label="Close decision modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Center Content */}
        <div className="p-4 sm:p-6 md:p-8 overflow-y-auto flex-1">
          {analyzing ? (
            <div className="py-16 flex flex-col items-center justify-center space-y-4 text-center">
              <Loader2 className="w-10 h-10 text-brand animate-spin" />
              <div className="space-y-1">
                <div className="text-base font-semibold font-ui text-text-primary">
                  Synthesizing farm context...
                </div>
                <p className="text-xs text-text-muted font-mono max-w-sm">
                  Correlating {profile.crop.name || 'Tomato'}, {profile.crop.stage || 'Flowering'}, and recent watering records...
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Dominant Decision + Secondary Statuses (Requirement 5) */}
              <div className="p-4 sm:p-5 rounded-2xl border-2 border-red-500/30 bg-red-500/5 backdrop-blur-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-xs font-mono font-bold text-red-500 uppercase tracking-wider">
                      DOMINANT VERDICT
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-text-muted px-2 py-0.5 rounded-md bg-surface-2 border border-border-subtle">
                    {profile.crop.name} • {profile.crop.stage}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="text-xs font-mono uppercase text-red-600 dark:text-red-400 font-semibold flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>DO NOW</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold font-ui text-text-primary leading-tight">
                    {cropDecisions.doNowAction.what}
                  </h3>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    {cropDecisions.doNowAction.why}
                  </p>
                </div>

                {/* Secondary Status Row */}
                <div className="pt-3 border-t border-border-subtle grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="p-2.5 rounded-xl bg-surface-1 border border-border-subtle space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-text-muted uppercase flex items-center gap-1">
                        <Droplets className="w-3 h-3 text-emerald-500" />
                        Water
                      </span>
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                        {cropDecisions.categories.water?.statusBadge || 'Wait'}
                      </span>
                    </div>
                    <div className="text-[11px] font-ui text-text-primary line-clamp-1">
                      {cropDecisions.categories.water?.what || 'Moisture adequate'}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-surface-1 border border-border-subtle space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-text-muted uppercase flex items-center gap-1">
                        <Bug className="w-3 h-3 text-amber-500" />
                        Pests
                      </span>
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400">
                        {cropDecisions.categories.pests?.statusBadge || 'Monitor'}
                      </span>
                    </div>
                    <div className="text-[11px] font-ui text-text-primary line-clamp-1">
                      {cropDecisions.categories.pests?.what || 'Traps monitored'}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-surface-1 border border-border-subtle space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-text-muted uppercase flex items-center gap-1">
                        <CloudSun className="w-3 h-3 text-sky-500" />
                        Weather
                      </span>
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-400">
                        {cropDecisions.categories.weather?.statusBadge || 'Favorable'}
                      </span>
                    </div>
                    <div className="text-[11px] font-ui text-text-primary line-clamp-1">
                      {cropDecisions.categories.weather?.what || 'No rain 48h'}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-surface-1 border border-border-subtle space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-text-muted uppercase flex items-center gap-1">
                        <TrendingUp className="w-3 h-3 text-purple-500" />
                        Market
                      </span>
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-600 dark:text-purple-400">
                        {cropDecisions.categories.harvest?.statusBadge || 'Monitor'}
                      </span>
                    </div>
                    <div className="text-[11px] font-ui text-text-primary line-clamp-1">
                      {cropDecisions.categories.harvest?.what || 'Mandi steady'}
                    </div>
                  </div>
                </div>
              </div>

              <DecisionEngineCard
                decision={decision}
                onExecuteAction={onClose}
                onAddContext={() => {
                  onClose();
                  if (onEditProfile) onEditProfile();
                }}
                onSimulate={() => {
                  onClose();
                  if (onSimulate) onSimulate();
                }}
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 border-t border-border-subtle bg-surface-1/95 backdrop-blur-sm flex items-center justify-between gap-2 shrink-0">
          <div className="text-xs font-mono text-text-muted">
            Explainable Decision: What · Why · Why Not · Confidence · Uncertainty
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-surface-2 hover:bg-surface-3 text-xs font-ui text-text-primary font-semibold transition-colors"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
