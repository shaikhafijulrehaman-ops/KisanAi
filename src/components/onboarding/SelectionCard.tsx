import React from 'react';
import { Check } from 'lucide-react';

interface SelectionCardProps {
  id: string;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  isSelected: boolean;
  onSelect: (id: string) => void;
  className?: string;
}

export const SelectionCard: React.FC<SelectionCardProps> = ({
  id,
  title,
  subtitle,
  icon,
  isSelected,
  onSelect,
  className = ''
}) => {
  return (
    <button
      type="button"
      onClick={() => onSelect(id)}
      role="radio"
      aria-checked={isSelected}
      className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-center justify-between gap-3 min-h-[56px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
        isSelected
          ? 'border-2 border-brand bg-brand/5 shadow-sm scale-[1.01]'
          : 'border-border-medium bg-surface-1 hover:border-brand/40 hover:bg-surface-2/60'
      } ${className}`}
    >
      <div className="flex items-center gap-3.5">
        {icon && (
          <div className={`p-2 rounded-lg shrink-0 ${isSelected ? 'bg-brand/10 text-brand' : 'bg-surface-sunken text-text-muted'}`}>
            {icon}
          </div>
        )}
        <div>
          <div className={`text-sm font-semibold font-ui leading-tight ${isSelected ? 'text-brand' : 'text-text-primary'}`}>
            {title}
          </div>
          {subtitle && (
            <div className="text-xs text-text-secondary mt-0.5 font-ui">
              {subtitle}
            </div>
          )}
        </div>
      </div>

      <div
        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
          isSelected
            ? 'border-brand bg-brand text-text-inverse'
            : 'border-border-strong bg-surface-sunken'
        }`}
        aria-hidden="true"
      >
        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
      </div>
    </button>
  );
};
