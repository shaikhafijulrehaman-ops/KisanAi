import React from 'react';
import { Eye, Check } from 'lucide-react';

interface SymptomListProps {
  symptoms: string[];
}

export const SymptomList: React.FC<SymptomListProps> = ({ symptoms }) => {
  return (
    <div className="space-y-2" role="region" aria-label="Visible Leaf Symptoms">
      <div className="flex items-center gap-1.5 text-xs font-mono uppercase text-text-muted tracking-wider">
        <Eye className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
        <span>Visible Signs Observed</span>
      </div>

      <div className="space-y-1.5">
        {symptoms.map((symptom, idx) => (
          <div
            key={idx}
            className="p-2.5 rounded-xl bg-surface-2/60 border border-border-subtle flex items-start gap-2 text-xs font-ui text-text-primary"
          >
            <div className="w-4 h-4 rounded-full bg-brand/10 text-brand flex items-center justify-center shrink-0 mt-0.5">
              <Check className="w-3 h-3" aria-hidden="true" />
            </div>
            <span>{symptom}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
