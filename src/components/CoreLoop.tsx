import React, { useState } from 'react';
import { Eye, Brain, Cpu, CheckCircle2, Play, BookOpen, ArrowRight } from 'lucide-react';

interface LoopStep {
  step: string;
  name: string;
  subtitle: string;
  description: string;
  icon: React.ReactNode;
  example: string;
}

const LOOP_STEPS: LoopStep[] = [
  {
    step: '01',
    name: 'OBSERVE',
    subtitle: 'Crop photo or voice question',
    description: 'Farmer snaps a photo of a curling leaf or simply asks via voice: "Should I irrigate today?".',
    icon: <Eye className="w-5 h-5 text-brand" />,
    example: 'Input: "Leaves look dull in Sector 2"'
  },
  {
    step: '02',
    name: 'UNDERSTAND',
    subtitle: 'Contextual AI synthesis',
    description: 'KisanAI combines regional satellite moisture, local weather forecasts, and crop stage knowledge.',
    icon: <Brain className="w-5 h-5 text-brand" />,
    example: 'Analysis: 38% root moisture + 75% rain likelihood'
  },
  {
    step: '03',
    name: 'SIMULATE',
    subtitle: 'Compare real-world options',
    description: 'Simulates the cost, water consumption, and overwatering risk of irrigating right now versus waiting.',
    icon: <Cpu className="w-5 h-5 text-brand" />,
    example: 'Simulation: Save ₹140 + 1,800L water if rain hits'
  },
  {
    step: '04',
    name: 'DECIDE',
    subtitle: 'One explainable recommendation',
    description: 'Provides a clear recommendation with the crucial answers: Why this? Why NOT the alternative?',
    icon: <CheckCircle2 className="w-5 h-5 text-brand" />,
    example: 'Verdict: WAIT 12 HOURS (78% Confidence)'
  },
  {
    step: '05',
    name: 'ACT',
    subtitle: 'Farmer executes with confidence',
    description: 'Farmer avoids unnecessary pumping. The app sets an automatic verification timer.',
    icon: <Play className="w-5 h-5 text-brand" />,
    example: 'Action: Farmer turns off pump valve'
  },
  {
    step: '06',
    name: 'LEARN',
    subtitle: 'Farm memory & feedback loop',
    description: 'Next morning, rain arrives. A new photo confirms leaf recovery, closing the learning cycle.',
    icon: <BookOpen className="w-5 h-5 text-brand" />,
    example: 'Outcome: Condition Improved · Farm History Updated'
  }
];

export const CoreLoop: React.FC = () => {
  const [activeStep, setActiveStep] = useState<number>(0);

  return (
    <div className="space-y-8">
      {/* Visual Step Rail / Stepper for Desktop */}
      <div className="hidden lg:grid grid-cols-6 gap-3">
        {LOOP_STEPS.map((step, idx) => {
          const isActive = activeStep === idx;
          return (
            <button
              key={step.step}
              type="button"
              onClick={() => setActiveStep(idx)}
              className={`p-4 rounded-xl border text-left transition-all duration-200 relative group ${
                isActive
                  ? 'bg-surface-1 border-brand shadow-card'
                  : 'bg-surface-2/40 border-border-subtle hover:border-border-strong hover:bg-surface-1'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[11px] font-mono font-bold ${isActive ? 'text-brand' : 'text-text-muted'}`}>
                  STEP {step.step}
                </span>
                <div className={`p-1.5 rounded-md ${isActive ? 'bg-brand/10' : 'bg-surface-sunken text-text-muted'}`}>
                  {step.icon}
                </div>
              </div>
              <div className="font-ui text-xs font-bold text-text-primary tracking-wide">
                {step.name}
              </div>
              <div className="text-[11px] text-text-secondary line-clamp-1 mt-0.5">
                {step.subtitle}
              </div>
              {isActive && (
                <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-brand rotate-45" />
              )}
            </button>
          );
        })}
      </div>

      {/* Active Step Feature Focus Card */}
      <div className="p-6 md:p-8 rounded-2xl border border-border-medium bg-surface-1 shadow-card relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono uppercase tracking-widest text-brand font-bold">
                KisanAI Decision Loop · Step {LOOP_STEPS[activeStep].step} of 06
              </span>
            </div>

            <h3 className="font-editorial text-3xl md:text-4xl font-semibold text-text-primary">
              {LOOP_STEPS[activeStep].name}: <span className="italic font-normal text-text-secondary">{LOOP_STEPS[activeStep].subtitle}</span>
            </h3>

            <p className="text-sm text-text-secondary leading-relaxed font-ui">
              {LOOP_STEPS[activeStep].description}
            </p>

            {/* Simulated Live Example */}
            <div className="p-3.5 rounded-lg bg-surface-sunken border border-border-subtle flex items-center gap-3">
              <span className="text-xs font-mono uppercase text-text-muted shrink-0">Field Trace:</span>
              <span className="text-xs font-ui font-semibold text-text-primary">
                {LOOP_STEPS[activeStep].example}
              </span>
            </div>
          </div>

          {/* Step Navigation Controls */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActiveStep((prev) => (prev + 1) % LOOP_STEPS.length)}
              className="px-6 py-3.5 rounded-full text-xs font-bold uppercase tracking-wider bg-brand text-text-inverse hover:bg-brand-hover active:scale-95 transition-all shadow-sm flex items-center justify-center gap-2"
            >
              <span>Next Loop Step</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <span className="text-center text-[11px] font-mono text-text-muted">
              Auto-advancing journey
            </span>
          </div>
        </div>
      </div>

      {/* Mobile Accordion Alternative */}
      <div className="lg:hidden space-y-2.5">
        {LOOP_STEPS.map((step, idx) => (
          <button
            key={step.step}
            type="button"
            onClick={() => setActiveStep(idx)}
            className={`w-full p-4 rounded-xl border text-left flex items-center justify-between transition-all ${
              activeStep === idx
                ? 'bg-surface-1 border-brand shadow-sm'
                : 'bg-surface-2/50 border-border-subtle'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-bold text-brand">
                {step.step}
              </span>
              <div>
                <div className="text-xs font-bold text-text-primary font-ui">{step.name}</div>
                <div className="text-[11px] text-text-secondary">{step.subtitle}</div>
              </div>
            </div>
            {activeStep === idx ? (
              <span className="text-xs font-mono text-brand font-semibold">Active</span>
            ) : (
              <span className="text-xs text-text-muted">View</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};
