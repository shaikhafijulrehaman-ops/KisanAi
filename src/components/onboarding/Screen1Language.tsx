import React from 'react';
import { SelectionCard } from './SelectionCard';
import { Language } from '../../types';

interface Screen1LanguageProps {
  selectedLanguage: Language;
  onSelectLanguage: (lang: Language) => void;
}

const LANGUAGES: { code: Language; name: string; englishName: string }[] = [
  { code: 'te', name: 'తెలుగు', englishName: 'Telugu' },
  { code: 'hi', name: 'हिन्दी', englishName: 'Hindi' },
  { code: 'en', name: 'English', englishName: 'English' },
  { code: 'ta', name: 'தமிழ்', englishName: 'Tamil' },
  { code: 'kn', name: 'ಕನ್ನಡ', englishName: 'Kannada' },
  { code: 'mr', name: 'मराठी', englishName: 'Marathi' },
];

export const Screen1Language: React.FC<Screen1LanguageProps> = ({
  selectedLanguage,
  onSelectLanguage,
}) => {
  return (
    <div className="space-y-6" role="region" aria-labelledby="screen-language-title">
      <div className="space-y-2">
        <div className="text-xs font-mono uppercase tracking-widest text-brand font-semibold">
          Step 01 // Preferred Language
        </div>
        <h2 id="screen-language-title" className="font-editorial text-3xl sm:text-4xl font-semibold text-text-primary">
          Let's speak your language.
        </h2>
        <p className="text-sm text-text-secondary leading-relaxed font-ui">
          KisanAI explains recommendations and listens to questions in a language you're comfortable with.
        </p>
      </div>

      {/* 2-Column Grid of Large Language Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2" role="radiogroup" aria-label="Language options">
        {LANGUAGES.map((lang) => (
          <SelectionCard
            key={lang.code}
            id={lang.code}
            title={lang.name}
            subtitle={lang.englishName}
            isSelected={selectedLanguage === lang.code}
            onSelect={(id) => onSelectLanguage(id as Language)}
          />
        ))}
      </div>
    </div>
  );
};
