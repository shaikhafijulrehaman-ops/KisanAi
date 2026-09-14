import React from 'react';
import { Sprout, X, Globe, Sparkles } from 'lucide-react';
import { ThemeToggle } from '../ThemeToggle';
import { Language } from '../../types';

interface OnboardingShellProps {
  currentLanguage: Language;
  onExit: () => void;
  children: React.ReactNode;
  editorialTitle: string;
  editorialQuote: string;
  editorialImage: string;
  stepBadge?: string;
}

const LANGUAGE_LABELS: Record<Language, string> = {
  te: 'తెలుగు',
  hi: 'हिन्दी',
  en: 'English',
  ta: 'தமிழ்',
  kn: 'ಕನ್ನಡ',
  mr: 'मराठी'
};

export const OnboardingShell: React.FC<OnboardingShellProps> = ({
  currentLanguage,
  onExit,
  children,
  editorialTitle,
  editorialQuote,
  editorialImage,
  stepBadge = 'Farmer Profile Setup'
}) => {
  return (
    <div className="min-h-screen bg-bg-app text-text-primary flex flex-col transition-colors duration-200">
      
      {/* Simplified Application Header */}
      <header className="border-b border-border-subtle bg-surface-1/90 backdrop-blur-md sticky top-0 z-30 px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-brand/10 border border-brand/20 flex items-center justify-center text-brand">
              <Sprout className="w-4 h-4" />
            </div>
            <span className="font-editorial text-xl font-medium tracking-tight text-text-primary">
              Kisan<span className="text-brand font-semibold">AI</span>
            </span>
          </div>

          {/* Right Controls: Language indicator + Theme + Exit */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-2 border border-border-subtle text-xs font-mono text-text-secondary">
              <Globe className="w-3.5 h-3.5 text-brand" />
              <span>{LANGUAGE_LABELS[currentLanguage]}</span>
            </div>

            <ThemeToggle />

            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-surface-2 transition-colors border border-border-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              aria-label="Exit onboarding and return to homepage"
            >
              <X className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Exit</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Layout Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col lg:flex-row items-stretch gap-8 lg:gap-12 my-auto">
        
        {/* Left Column (Desktop Editorial Atmosphere) */}
        <div className="hidden lg:flex flex-col justify-between w-5/12 rounded-2xl border border-border-medium bg-surface-1 p-8 relative overflow-hidden shadow-card">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-30 filter grayscale contrast-125"
            style={{ backgroundImage: `url(${editorialImage})` }}
            aria-hidden="true"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface-1 via-surface-1/90 to-surface-1/60" aria-hidden="true" />

          <div className="relative z-10 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-2/80 backdrop-blur-sm border border-border-subtle text-[11px] font-mono uppercase tracking-wider text-brand font-semibold">
              <Sparkles className="w-3 h-3 text-brand" />
              <span>{stepBadge}</span>
            </div>
            <h2 className="font-editorial text-3xl font-semibold text-text-primary leading-snug">
              {editorialTitle}
            </h2>
          </div>

          <div className="relative z-10 p-5 rounded-xl bg-surface-sunken/80 backdrop-blur-sm border border-border-subtle space-y-2">
            <p className="font-editorial text-base italic text-text-primary leading-relaxed">
              "{editorialQuote}"
            </p>
            <div className="text-[11px] font-mono text-text-muted">
              KisanAI Farm Copilot Principle
            </div>
          </div>
        </div>

        {/* Right Column (Form & Selection Workflow) */}
        <div className="flex-1 w-full flex flex-col justify-center">
          <div className="rounded-2xl border border-border-medium bg-surface-1 p-6 sm:p-8 md:p-10 shadow-card">
            {children}
          </div>
        </div>

      </main>

      {/* Footer Meta */}
      <footer className="py-4 border-t border-border-subtle text-center text-xs font-mono text-text-muted">
        <span>KisanAI · Farmer Onboarding & Profile Setup</span>
      </footer>

    </div>
  );
};
