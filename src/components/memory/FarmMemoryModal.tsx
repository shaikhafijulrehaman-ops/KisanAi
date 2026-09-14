import React, { useEffect } from 'react';
import {
  FarmProfile,
  CropObservation,
  CropComparisonResult,
  DecisionRecommendation,
  SimulationHistoryItem,
} from '../../types';
import { FarmMemoryView } from './FarmMemoryView';

interface FarmMemoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile?: FarmProfile | null;
  latestObservation?: CropObservation | null;
  comparisonResult?: CropComparisonResult | null;
  latestDecision?: DecisionRecommendation | null;
  simHistory?: SimulationHistoryItem[] | null;
  recordedMarketAction?: string | null;
  onOpenCropCamera?: () => void;
  onOpenDecisionEngine?: () => void;
  onOpenSimulator?: () => void;
  onOpenVoiceWithPrompt?: (prompt: string) => void;
}

export const FarmMemoryModal: React.FC<FarmMemoryModalProps> = ({
  isOpen,
  onClose,
  profile,
  latestObservation,
  comparisonResult,
  latestDecision,
  simHistory,
  recordedMarketAction,
  onOpenCropCamera,
  onOpenDecisionEngine,
  onOpenSimulator,
  onOpenVoiceWithPrompt,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 overflow-y-auto"
      style={{
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(8px)',
      }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full max-w-6xl rounded-3xl p-5 md:p-8 max-h-[94vh] overflow-y-auto border shadow-2xl transition-all"
        style={{
          backgroundColor: 'var(--surface-base, #1c1a17)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <FarmMemoryView
          profile={profile}
          latestObservation={latestObservation}
          comparisonResult={comparisonResult}
          latestDecision={latestDecision}
          simHistory={simHistory}
          recordedMarketAction={recordedMarketAction}
          onOpenCropCamera={onOpenCropCamera}
          onOpenDecisionEngine={onOpenDecisionEngine}
          onOpenSimulator={onOpenSimulator}
          onOpenVoiceWithPrompt={onOpenVoiceWithPrompt}
          onClose={onClose}
        />
      </div>
    </div>
  );
};
