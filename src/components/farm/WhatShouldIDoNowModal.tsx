import React, { useState, useEffect } from 'react';
import { X, Sparkles, Loader2 } from 'lucide-react';
import { FarmProfile, CropObservation, CropComparisonResult } from '../../types';
import { evaluateDecision } from '../decision/decisionEngine';
import { DecisionEngineCard } from '../decision/DecisionEngineCard';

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
