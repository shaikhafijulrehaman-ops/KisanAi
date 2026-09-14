import React from 'react';

interface SimulationSwitchProps {
  optionAName: string;
  optionBName: string;
  activeOptionId: 'A' | 'B';
  onChange: (id: 'A' | 'B') => void;
}

export const SimulationSwitch: React.FC<SimulationSwitchProps> = ({
  optionAName,
  optionBName,
  activeOptionId,
  onChange,
}) => {
  return (
    <div
      className="inline-flex p-1 rounded-xl items-center border select-none transition-all duration-200"
      style={{
        backgroundColor: 'var(--surface-subtle)',
        borderColor: 'var(--border-subtle)',
      }}
      role="radiogroup"
      aria-label="Simulation Option Selector"
    >
      <button
        type="button"
        role="radio"
        aria-checked={activeOptionId === 'A'}
        onClick={() => onChange('A')}
        className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200"
        style={{
          backgroundColor: activeOptionId === 'A' ? 'var(--surface-elevated)' : 'transparent',
          color: activeOptionId === 'A' ? 'var(--text-primary)' : 'var(--text-muted)',
          boxShadow: activeOptionId === 'A' ? 'var(--shadow-sm)' : 'none',
          border: activeOptionId === 'A' ? '1px solid var(--border-subtle)' : '1px solid transparent',
        }}
      >
        <span
          className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-mono font-bold"
          style={{
            backgroundColor: activeOptionId === 'A' ? 'var(--primary)' : 'var(--surface-muted)',
            color: activeOptionId === 'A' ? '#ffffff' : 'var(--text-muted)',
          }}
        >
          A
        </span>
        <span>{optionAName}</span>
      </button>

      <button
        type="button"
        role="radio"
        aria-checked={activeOptionId === 'B'}
        onClick={() => onChange('B')}
        className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200"
        style={{
          backgroundColor: activeOptionId === 'B' ? 'var(--surface-elevated)' : 'transparent',
          color: activeOptionId === 'B' ? 'var(--text-primary)' : 'var(--text-muted)',
          boxShadow: activeOptionId === 'B' ? 'var(--shadow-sm)' : 'none',
          border: activeOptionId === 'B' ? '1px solid var(--border-subtle)' : '1px solid transparent',
        }}
      >
        <span
          className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-mono font-bold"
          style={{
            backgroundColor: activeOptionId === 'B' ? 'var(--primary)' : 'var(--surface-muted)',
            color: activeOptionId === 'B' ? '#ffffff' : 'var(--text-muted)',
          }}
        >
          B
        </span>
        <span>{optionBName}</span>
      </button>
    </div>
  );
};
