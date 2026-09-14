import React, { useEffect, useState } from 'react';
import { Sprout, Check, ArrowRight, Sparkles } from 'lucide-react';
import { FarmProfile } from '../../types';

interface Screen8FarmCreatedProps {
  profile: FarmProfile;
  onEnterFarm: () => void;
  onExploreLanding: () => void;
}

export const Screen8FarmCreated: React.FC<Screen8FarmCreatedProps> = ({
  profile,
  onEnterFarm,
  onExploreLanding,
}) => {
  const [checklist, setChecklist] = useState<number>(0);

  useEffect(() => {
    const t1 = setTimeout(() => setChecklist(1), 300);
    const t2 = setTimeout(() => setChecklist(2), 700);
    const t3 = setTimeout(() => setChecklist(3), 1100);
    const t4 = setTimeout(() => setChecklist(4), 1500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, []);

  const items = [
    `Farm profile created for ${profile.farmer.name || 'Farmer'}`,
    `Crop monitored: ${profile.crop.name || 'Tomato'} (${profile.farm.area} ${profile.farm.areaUnit}s)`,
    `Local agronomic context calibrated (${profile.farmer.village}, ${profile.farmer.district})`,
    `Voice language engine configured (${profile.farmer.language.toUpperCase()})`
  ];

  return (
    <div className="space-y-8 text-center py-4" role="status" aria-live="polite">
      
      {/* Visual Plant Icon with Soft Pulse */}
      <div className="w-16 h-16 mx-auto rounded-full bg-brand/10 border-2 border-brand flex items-center justify-center text-brand animate-soft-float shadow-elevated">
        <Sprout className="w-8 h-8" />
      </div>

      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand/10 text-brand text-xs font-mono font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Profile Initialized Successfully</span>
        </div>
        <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-text-primary tracking-tight">
          "Your farm is ready."
        </h2>
        <p className="text-sm sm:text-base text-text-secondary max-w-md mx-auto leading-relaxed font-ui">
          KisanAI now has enough context to give you actionable, daily decisions.
        </p>
      </div>

      {/* Animated Checklist Steps */}
      <div className="max-w-md mx-auto p-5 rounded-xl border border-border-medium bg-surface-sunken space-y-3 text-left">
        {items.map((text, idx) => {
          const isVisible = checklist > idx;
          return (
            <div
              key={text}
              className={`flex items-center gap-3 text-xs font-ui transition-all duration-300 ${
                isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-3'
              }`}
            >
              <div className="w-5 h-5 rounded-full bg-brand text-text-inverse flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 stroke-[3]" />
              </div>
              <span className="text-text-primary font-medium">{text}</span>
            </div>
          );
        })}
      </div>

      {/* Primary & Secondary Action CTAs */}
      <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3.5">
        <button
          type="button"
          onClick={onEnterFarm}
          className="w-full sm:w-auto px-8 py-4 rounded-full text-xs font-bold uppercase tracking-wider bg-brand text-text-inverse hover:bg-brand-hover active:scale-[0.98] transition-all shadow-elevated flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <span>Enter My Farm</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onExploreLanding}
          className="w-full sm:w-auto px-6 py-3.5 rounded-full text-xs font-semibold uppercase tracking-wider border border-border-strong bg-surface-2 text-text-primary hover:border-brand transition-all"
        >
          Return to Home
        </button>
      </div>
    </div>
  );
};
