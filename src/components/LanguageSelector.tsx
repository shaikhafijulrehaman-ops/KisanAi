import React, { useState, useRef, useEffect } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { Language, LanguageOption } from '../types';

const LANGUAGES: LanguageOption[] = [
  { code: 'te', label: 'Telugu', nativeName: 'తెలుగు' },
  { code: 'hi', label: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'en', label: 'English', nativeName: 'English' },
  { code: 'ta', label: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'kn', label: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { code: 'mr', label: 'Marathi', nativeName: 'मराठी' },
];

interface LanguageSelectorProps {
  currentLanguage?: Language;
  onLanguageChange?: (lang: Language) => void;
  className?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  currentLanguage = 'te',
  onLanguageChange,
  className = ''
}) => {
  const [selectedLang, setSelectedLang] = useState<Language>(currentLanguage);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const activeOption = LANGUAGES.find(l => l.code === selectedLang) || LANGUAGES[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (code: Language) => {
    setSelectedLang(code);
    setIsOpen(false);
    if (onLanguageChange) {
      onLanguageChange(code);
    }
  };

  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-label={`Select language. Currently selected: ${activeOption.nativeName}`}
        className="inline-flex items-center gap-2 px-3 py-2 rounded-full border border-border-medium bg-surface-1 text-text-primary hover:border-brand transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand active:scale-95 text-xs font-medium font-ui"
      >
        <Globe className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
        <span className="font-semibold text-text-primary">{activeOption.nativeName}</span>
        <ChevronDown className={`w-3 h-3 text-text-muted transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-orientation="vertical"
          className="absolute right-0 mt-2 w-44 rounded-xl border border-border-strong bg-surface-elevated shadow-modal p-1.5 z-50 animate-scale-in"
        >
          <div className="px-2.5 py-1.5 text-[10px] font-mono text-text-muted uppercase tracking-wider border-b border-border-subtle mb-1">
            Regional Language Preview
          </div>
          {LANGUAGES.map((lang) => {
            const isSelected = lang.code === selectedLang;
            return (
              <button
                key={lang.code}
                role="menuitem"
                type="button"
                onClick={() => handleSelect(lang.code)}
                className={`w-full flex items-center justify-between px-2.5 py-2 text-xs rounded-md transition-colors ${
                  isSelected
                    ? 'bg-brand/10 text-brand font-semibold'
                    : 'text-text-primary hover:bg-surface-2'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm">{lang.nativeName}</span>
                  <span className="text-[10px] text-text-muted font-ui">({lang.label})</span>
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 text-brand" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
