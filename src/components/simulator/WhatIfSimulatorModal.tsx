import React, { useEffect } from 'react';
import { FarmProfile, CropObservation, SimulationScenarioId } from '../../types';
import { WhatIfSimulator } from './WhatIfSimulator';

interface WhatIfSimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile?: FarmProfile | null;
  latestObservation?: CropObservation | null;
  initialScenarioId?: SimulationScenarioId;
  onRecordMarketAction?: (actionTitle: string) => void;
}

export const WhatIfSimulatorModal: React.FC<WhatIfSimulatorModalProps> = ({
  isOpen,
  onClose,
  profile,
  latestObservation,
  initialScenarioId = 'irrigation',
  onRecordMarketAction,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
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
        backgroundColor: 'rgba(0, 0, 0, 0.72)',
        backdropFilter: 'blur(8px)',
      }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full max-w-5xl rounded-2xl p-5 md:p-8 max-h-[92vh] overflow-y-auto border shadow-2xl transition-all"
        style={{
          backgroundColor: 'var(--surface-base, #1c1a17)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <WhatIfSimulator
          profile={profile}
          latestObservation={latestObservation}
          initialScenarioId={initialScenarioId}
          onClose={onClose}
          onRecordMarketAction={onRecordMarketAction}
        />
      </div>
    </div>
  );
};
