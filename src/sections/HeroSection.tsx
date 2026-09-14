import React from 'react';
import { Mic, Camera, ShieldCheck, Sparkles } from 'lucide-react';
import { VideoBackground } from '../components/VideoBackground';

interface HeroSectionProps {
  onStartFarm?: () => void;
  onTalkClick?: () => void;
  onCropClick?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onStartFarm,
  onTalkClick,
  onCropClick
}) => {
  return (
    <section
      id="hero"
      className="relative min-h-[94vh] flex items-center justify-center pt-24 sm:pt-28 pb-16 sm:pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden"
      aria-label="Hero Section"
    >
      {/* Cinematic Background with real agricultural photography */}
      <VideoBackground />

      {/* Hero Content - FLOATING DIRECTLY OVER THE PHOTOGRAPHY (NO LARGE CARD / NO RECTANGULAR BOX) */}
      <div className="relative z-10 max-w-5xl mx-auto text-center space-y-6 sm:space-y-8">
        
        {/* Subtle Individual Pill Eyebrow */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EBFFF5]/30 dark:bg-[#064E3B]/30 backdrop-blur-md border border-white/60 dark:border-white/15 text-[#0F2218] dark:text-[#E2ECE5] text-xs font-mono tracking-wide animate-fade-rise shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
          <span className="font-semibold tracking-wider">AI FARM DECISION COPILOT</span>
          <span className="text-black/20 dark:text-white/20">•</span>
          <span className="text-[#059669] dark:text-[#34D399] font-medium">Telugu · Hindi · English +3</span>
        </div>

        {/* Editorial Glass Headline Floating Directly Over Photography (Zero background panel / Zero card) */}
        <div className="space-y-4 max-w-4xl mx-auto px-2">
          <h1 className="font-editorial text-4xl sm:text-6xl md:text-7xl lg:text-[88px] font-normal tracking-tight leading-[1.05] select-none">
            <span className="glass-headline-primary animate-glass-letter inline-block">
              Know what to&nbsp;
            </span>
            <span className="glass-headline-accent animate-glass-letter inline-block">
              do next.
            </span>
          </h1>

          {/* Subtitle - Readable Forest Tone Floating Directly Over Landscape */}
          <p className="text-sm sm:text-base md:text-lg text-[#1A2D21] dark:text-[#CBE0D3] font-ui leading-relaxed max-w-2xl mx-auto font-normal drop-shadow-[0_1px_4px_rgba(255,255,255,0.7)] dark:drop-shadow-[0_1px_4px_rgba(0,0,0,0.7)] animate-fade-rise-delay-2">
            KisanAI turns crop observations, farm context and decision scenarios into one clear next step.
          </p>
        </div>

        {/* Primary Action Buttons - Individual Floating Glass & Solid Pills (Not wrapped in a card) */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-1 animate-fade-rise-delay-3">
          
          {/* Primary CTA: Start My Farm */}
          <button
            type="button"
            onClick={onStartFarm}
            className="w-full sm:w-auto px-8 py-4 rounded-full font-ui text-sm font-bold uppercase tracking-wider bg-brand text-text-inverse hover:bg-brand-hover active:scale-[0.98] hover:-translate-y-0.5 transition-all duration-200 shadow-elevated flex items-center justify-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand group"
          >
            <span>Start My Farm</span>
          </button>

          {/* Secondary CTA: Talk to KisanAI (Subtle Translucent Light-Green Glass) */}
          <button
            type="button"
            onClick={onTalkClick}
            className="w-full sm:w-auto px-7 py-4 rounded-full font-ui text-sm font-semibold uppercase tracking-wider border border-white/60 dark:border-emerald-400/20 bg-[#E8F8F0]/75 dark:bg-[#064E3B]/35 backdrop-blur-md text-[#0A1A11] dark:text-[#E8F5EE] hover:border-brand hover:bg-[#E8F8F0]/95 dark:hover:bg-[#064E3B]/55 active:scale-[0.98] hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand shadow-sm"
          >
            <Mic className="w-4 h-4 text-brand" aria-hidden="true" />
            <span>Talk to KisanAI</span>
          </button>

          {/* Third Action: Check My Crop (Subtle Translucent Light-Green Glass) */}
          <button
            type="button"
            onClick={onCropClick}
            className="w-full sm:w-auto px-6 py-4 rounded-full font-ui text-sm font-semibold uppercase tracking-wider border border-white/50 dark:border-emerald-400/15 bg-[#E8F8F0]/65 dark:bg-[#064E3B]/25 backdrop-blur-md text-[#162B1E] dark:text-[#D4E8DC] hover:text-[#0A1A11] dark:hover:text-white hover:border-brand/70 hover:bg-[#E8F8F0]/90 dark:hover:bg-[#064E3B]/45 active:scale-[0.98] hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 shadow-sm"
          >
            <Camera className="w-4 h-4 text-brand" aria-hidden="true" />
            <span>Check My Crop</span>
          </button>
        </div>

        {/* Bottom Feature Pills - Individual Floating Glass Pills (No Parent Card) */}
        <div className="pt-2 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs text-[#1D3226] dark:text-[#A7C2B2] font-ui">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EBFFF5]/25 dark:bg-[#064E3B]/25 backdrop-blur-[8px] border border-white/50 dark:border-white/10 shadow-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-brand" />
            <span className="font-medium">Zero Complex Dashboard Clutter</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EBFFF5]/25 dark:bg-[#064E3B]/25 backdrop-blur-[8px] border border-white/50 dark:border-white/10 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-brand" />
            <span className="font-medium">Plain Farmer-Language Reasoning</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EBFFF5]/25 dark:bg-[#064E3B]/25 backdrop-blur-[8px] border border-white/50 dark:border-white/10 shadow-xs">
            <span className="font-medium">100% Explainable Recommendations</span>
          </div>
        </div>

      </div>
    </section>
  );
};
