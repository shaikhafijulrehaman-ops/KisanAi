import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { DecisionRecommendation } from '../../types';
import { DecisionEngineCard } from './DecisionEngineCard';

interface DecisionEngineModalProps {
  isOpen: boolean;
  onClose: () => void;
  decision: DecisionRecommendation;
  onExecuteAction?: () => void;
  onAddContext?: () => void;
  onSimulate?: () => void;
}

export const DecisionEngineModal: React.FC<DecisionEngineModalProps> = ({
  isOpen,
  onClose,
  decision,
  onExecuteAction,
  onAddContext,
  onSimulate,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/80 backdrop-blur-md p-0 md:p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="decision-modal-title"
    >
      <div
        ref={modalRef}
        className="relative w-full max-w-2xl md:max-w-4xl bg-surface-1 border-t md:border border-border-medium rounded-t-3xl md:rounded-3xl shadow-2xl flex flex-col max-h-[94vh] md:max-h-[90vh] overflow-hidden"
      >
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-border-subtle bg-surface-1/90 backdrop-blur-sm shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-brand animate-pulse" />
            <h2 id="decision-modal-title" className="font-editorial text-xl font-bold text-text-primary">
              KisanAI Explainable Decision
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-text-muted hover:text-text-primary hover:bg-surface-2 transition-colors"
            aria-label="Close decision dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Center Body */}
        <div className="p-4 sm:p-6 md:p-8 overflow-y-auto flex-1">
          <DecisionEngineCard
            decision={decision}
            onExecuteAction={() => {
              onClose();
              if (onExecuteAction) onExecuteAction();
            }}
            onAddContext={() => {
              onClose();
              if (onAddContext) onAddContext();
            }}
            onSimulate={() => {
              onClose();
              if (onSimulate) onSimulate();
            }}
          />
        </div>

        {/* Modal Bottom Bar */}
        <div className="p-3 sm:p-4 border-t border-border-subtle bg-surface-1/95 backdrop-blur-sm flex items-center justify-between gap-2 shrink-0">
          <div className="text-xs font-mono text-text-muted">
            Transparent Logic • Uncertainty-Aware
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-surface-2 hover:bg-surface-3 text-xs font-ui text-text-primary font-semibold transition-colors"
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  );
};
