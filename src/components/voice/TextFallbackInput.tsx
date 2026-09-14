import React, { useState } from 'react';
import { Send, Mic, Sparkles } from 'lucide-react';

interface TextFallbackInputProps {
  onSubmit: (text: string) => void;
  onSwitchToVoice: () => void;
  isVoiceSupported: boolean;
  isProcessing: boolean;
  placeholder?: string;
}

export const TextFallbackInput: React.FC<TextFallbackInputProps> = ({
  onSubmit,
  onSwitchToVoice,
  isVoiceSupported,
  isProcessing,
  placeholder = 'Ask KisanAI about your farm (e.g. should I water today?)...',
}) => {
  const [inputText, setInputText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isProcessing) return;
    onSubmit(inputText.trim());
    setInputText('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-4 rounded-2xl bg-surface-1 border border-border-medium space-y-3 shadow-sm animate-fade-in"
      role="search"
      aria-label="Type your farm question"
    >
      <div className="flex items-center justify-between text-xs font-mono text-text-muted">
        <span className="flex items-center gap-1.5 text-text-primary font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
          <span>Type Your Question:</span>
        </span>

        {isVoiceSupported && (
          <button
            type="button"
            onClick={onSwitchToVoice}
            className="text-brand hover:underline flex items-center gap-1 text-[11px]"
          >
            <Mic className="w-3 h-3" />
            <span>Use Voice Instead</span>
          </button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={placeholder}
          disabled={isProcessing}
          className="flex-1 bg-surface-2 border border-border-subtle focus:border-brand rounded-xl px-4 py-3 text-sm font-ui text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand/30 transition-all"
        />

        <button
          type="submit"
          disabled={!inputText.trim() || isProcessing}
          aria-label="Send question"
          className="py-3 px-5 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-50 text-white font-ui font-semibold text-xs shadow-md transition-all flex items-center gap-1.5 active:scale-95 shrink-0"
        >
          <span>Send</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </form>
  );
};
