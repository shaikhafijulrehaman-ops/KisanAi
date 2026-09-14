import React from 'react';
import { HelpCircle, ArrowUpRight } from 'lucide-react';
import { Language } from '../../types';
import { QUICK_PROMPTS } from './voiceData';

interface QuickPromptListProps {
  language: Language;
  onSelectPrompt: (promptText: string) => void;
}

export const QuickPromptList: React.FC<QuickPromptListProps> = ({
  language,
  onSelectPrompt,
}) => {
  const prompts = QUICK_PROMPTS[language] || QUICK_PROMPTS.en;

  return (
    <div className="space-y-2.5" role="region" aria-label="Suggested Questions">
      <div className="flex items-center gap-1.5 text-xs font-mono text-text-muted">
        <HelpCircle className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
        <span>Suggested questions for your farm:</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {prompts.map((p, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onSelectPrompt(p)}
            className="text-left text-xs font-ui text-text-secondary hover:text-text-primary px-3 py-2 rounded-xl bg-surface-2/70 hover:bg-surface-2 border border-border-subtle hover:border-brand/40 transition-all flex items-center gap-2 group active:scale-95"
          >
            <span>"{p}"</span>
            <ArrowUpRight className="w-3 h-3 text-text-muted group-hover:text-brand transition-colors shrink-0" aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
};
