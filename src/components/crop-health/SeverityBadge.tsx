import React from 'react';
import { AlertTriangle, CheckCircle2, AlertCircle } from 'lucide-react';
import { CropSeverity } from '../../types';

interface SeverityBadgeProps {
  severity: CropSeverity;
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ severity }) => {
  const config = {
    Low: {
      icon: CheckCircle2,
      label: 'Low Severity',
      styles: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    },
    Moderate: {
      icon: AlertCircle,
      label: 'Moderate Severity',
      styles: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    },
    High: {
      icon: AlertTriangle,
      label: 'High Severity',
      styles: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30',
    },
  }[severity] || {
    icon: AlertCircle,
    label: 'Moderate Severity',
    styles: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
  };

  const Icon = config.icon;

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold border ${config.styles}`}
      role="status"
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{config.label}</span>
    </div>
  );
};
