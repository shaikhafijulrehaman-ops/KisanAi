import React from 'react';
import { Check, ArrowRight } from 'lucide-react';

interface LearningLoopStripProps {
  currentStage?: 'LEARN' | 'OBSERVE' | 'DECIDE';
}

export const LearningLoopStrip: React.FC<LearningLoopStripProps> = () => {
  const steps = [
    { label: 'OBSERVE', done: true },
    { label: 'UNDERSTAND', done: true },
    { label: 'SIMULATE', done: true },
    { label: 'DECIDE', done: true },
    { label: 'ACT', done: true },
    { label: 'LEARN', active: true },
  ];

  return (
    <div
      className="p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2"
      style={{
        backgroundColor: 'var(--surface-subtle)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex items-center gap-2">
        <span className="text-xs font-mono uppercase tracking-wider font-semibold" style={{ color: 'var(--text-muted)' }}>
          KisanAI Agricultural Intelligence Loop:
        </span>
      </div>

      <div className="flex items-center gap-1 text-[11px] font-mono overflow-x-auto">
        {steps.map((step, idx) => (
          <React.Fragment key={step.label}>
            <span
              className="px-2 py-0.5 rounded flex items-center gap-1 font-medium transition-colors"
              style={{
                backgroundColor: step.active
                  ? 'rgba(34, 197, 94, 0.15)'
                  : step.done
                  ? 'var(--surface-muted)'
                  : 'transparent',
                color: step.active
                  ? 'var(--primary)'
                  : step.done
                  ? 'var(--text-primary)'
                  : 'var(--text-muted)',
                border: step.active
                  ? '1px solid var(--primary-border, rgba(34, 197, 94, 0.3))'
                  : '1px solid var(--border-subtle)',
              }}
            >
              {step.done ? <Check className="w-3 h-3 text-brand" /> : <ArrowRight className="w-3 h-3 text-text-muted" />}
              <span>{step.label}</span>
            </span>
            {idx < steps.length - 1 && (
              <ArrowRight className="w-3 h-3 text-text-muted shrink-0" />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
