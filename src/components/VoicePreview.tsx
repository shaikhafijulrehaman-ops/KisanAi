import React, { useState } from 'react';
import { Mic, Volume2, Sparkles, RefreshCw, CheckCircle2 } from 'lucide-react';

interface VoiceQuery {
  lang: string;
  query: string;
  transcription: string;
  responseTelugu: string;
  responseEnglish: string;
  decision: string;
  decisionReason: string;
}

const PRESET_QUERIES: VoiceQuery[] = [
  {
    lang: 'Telugu',
    query: 'ఈరోజు నీళ్లు పెట్టాలా?',
    transcription: 'Should I irrigate the field today?',
    responseTelugu: 'ప్రస్తుతం మట్టి తేమ సరిపడా ఉంది, వర్షం వచ్చే అవకాశం కూడా ఎక్కువగా ఉంది. కాబట్టి ఇప్పుడే నీళ్లు పెట్టాల్సిన అవసరం ఉండకపోవచ్చు.',
    responseEnglish: 'Soil moisture is currently sufficient (38%), and rain probability is elevated this evening. You should hold off on irrigation.',
    decision: 'WAIT 12 HOURS',
    decisionReason: 'Adequate soil moisture + 75% evening rain probability'
  },
  {
    lang: 'Hindi',
    query: 'क्या आज टमाटर में खाद डालनी चाहिए?',
    transcription: 'Should I apply fertilizer to tomatoes today?',
    responseTelugu: 'ఈరోజు తేలికపాటి వర్షం పడే అవకాశం ఉంది, కాబట్టి ఎరువులు వర్షపు నీటితో కొట్టుకుపోయే ప్రమాదం ఉంది. వర్షం తర్వాత వేయండి.',
    responseEnglish: 'Rain is expected tonight. Liquid fertilizer application now would cause nutrient runoff. Postpone until tomorrow morning.',
    decision: 'POSTPONE FERTILIZER',
    decisionReason: 'High runoff risk before rainfall'
  }
];

export const VoicePreview: React.FC = () => {
  const [activeQueryIndex, setActiveQueryIndex] = useState<number>(0);
  const [animationStep, setAnimationStep] = useState<'idle' | 'listening' | 'understanding' | 'reasoning' | 'complete'>('complete');

  const currentQuery = PRESET_QUERIES[activeQueryIndex];

  const triggerSimulation = (index: number) => {
    setActiveQueryIndex(index);
    setAnimationStep('listening');

    setTimeout(() => {
      setAnimationStep('understanding');
    }, 700);

    setTimeout(() => {
      setAnimationStep('reasoning');
    }, 1500);

    setTimeout(() => {
      setAnimationStep('complete');
    }, 2400);
  };

  return (
    <div className="rounded-2xl border border-border-medium bg-surface-1 shadow-card overflow-hidden">
      {/* Header Badge */}
      <div className="px-5 py-4 border-b border-border-subtle bg-surface-2/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Mic className="w-4 h-4 text-brand" />
          <span className="text-xs font-mono uppercase tracking-wider text-text-primary font-semibold">
            Voice Copilot in Your Language
          </span>
        </div>
        <span className="text-[11px] font-mono text-text-muted bg-surface-sunken px-2.5 py-1 rounded-full border border-border-subtle">
          Interactive Simulation
        </span>
      </div>

      <div className="p-6 md:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-2">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-brand">
              Natural Voice In Your Language
            </div>
            <h3 className="font-editorial text-2xl md:text-3xl font-semibold text-text-primary mt-1">
              Talk to KisanAI
            </h3>
          </div>
          <p className="text-xs text-text-secondary max-w-sm">
            Speak as you would to a trusted farming elder. No typing, no menus, no complex English terms.
          </p>
        </div>

        {/* Voice Trigger Demo Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-ui text-text-muted mr-1">Try Farmer Voice Prompt:</span>
          {PRESET_QUERIES.map((q, idx) => (
            <button
              key={q.lang}
              type="button"
              onClick={() => triggerSimulation(idx)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium font-ui transition-all flex items-center gap-1.5 ${
                activeQueryIndex === idx
                  ? 'bg-brand text-text-inverse font-semibold shadow-sm'
                  : 'bg-surface-2 text-text-primary hover:border-brand border border-border-subtle'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              <span>{q.lang}: "{q.query}"</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => triggerSimulation(activeQueryIndex)}
            className="p-1.5 text-text-muted hover:text-brand transition-colors rounded-full"
            title="Replay Voice Simulation"
            aria-label="Replay Voice Simulation"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Live Simulation Canvas */}
        <div className="p-6 rounded-xl bg-surface-sunken border border-border-strong space-y-5">
          {/* Audio Waveform / Listening State Indicator */}
          <div className="flex items-center justify-between pb-4 border-b border-border-subtle">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                  animationStep === 'listening'
                    ? 'bg-decision-doNow text-white scale-110 shadow-lg animate-soft-pulse'
                    : 'bg-brand/10 border border-brand/30 text-brand'
                }`}
              >
                <Mic className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-mono uppercase tracking-wider text-text-muted">
                  Farmer Voice Channel
                </div>
                <div className="text-sm font-medium text-text-primary font-editorial italic">
                  "{currentQuery.query}"
                </div>
              </div>
            </div>

            {/* Status Indicator */}
            <div className="text-right">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono text-brand">
                {animationStep === 'listening' && (
                  <>
                    <span className="w-2 h-2 rounded-full bg-decision-doNow animate-ping" />
                    <span>Listening...</span>
                  </>
                )}
                {animationStep === 'understanding' && (
                  <>
                    <span className="w-2 h-2 rounded-full bg-decision-consider animate-pulse" />
                    <span>Transcribing ({currentQuery.lang})...</span>
                  </>
                )}
                {animationStep === 'reasoning' && (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-brand animate-spin" />
                    <span>Agronomic Reasoning...</span>
                  </>
                )}
                {animationStep === 'complete' && (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-brand" />
                    <span>Decision Synthesized</span>
                  </>
                )}
              </span>
            </div>
          </div>

          {/* Reasoning & Response Box */}
          {animationStep === 'complete' ? (
            <div className="space-y-4 animate-fade-rise">
              {/* Spoken Response */}
              <div className="p-4 rounded-xl bg-surface-1 border border-brand/20 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-brand">
                    <Volume2 className="w-4 h-4" />
                    <span className="text-xs font-mono uppercase font-semibold">Spoken Response (KisanAI Voice)</span>
                  </div>
                  <span className="text-[11px] font-mono text-text-muted">Auto-Play Audio Enabled</span>
                </div>

                <p className="font-editorial text-lg text-text-primary italic leading-relaxed">
                  "{currentQuery.responseTelugu}"
                </p>
                <p className="text-xs text-text-secondary font-ui border-t border-border-subtle pt-2">
                  <span className="font-semibold text-text-primary">English Translation: </span>
                  {currentQuery.responseEnglish}
                </p>
              </div>

              {/* Connected Visual Decision Card */}
              <div className="p-4 rounded-xl bg-brand/5 border border-brand/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-brand font-semibold">
                    Instant Action Decision
                  </div>
                  <div className="font-editorial text-2xl font-bold text-text-primary mt-0.5">
                    {currentQuery.decision}
                  </div>
                  <div className="text-xs text-text-secondary mt-0.5">
                    <span className="font-semibold text-text-primary">Reason: </span>
                    {currentQuery.decisionReason}
                  </div>
                </div>

                <button
                  type="button"
                  className="px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-brand text-text-inverse hover:bg-brand-hover active:scale-95 transition-all shadow-sm"
                >
                  Accept & Remind Me
                </button>
              </div>
            </div>
          ) : (
            <div className="h-32 flex flex-col items-center justify-center space-y-2 text-center text-text-muted">
              <div className="w-6 h-6 border-2 border-brand border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-mono">Processing audio waveform and local field soil moisture model...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
