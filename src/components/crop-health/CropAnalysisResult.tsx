import React, { useState } from 'react';
import { ShieldCheck, HelpCircle, Check, Camera, Mic, Sparkles, Droplets, BookOpen } from 'lucide-react';
import { CropObservation } from '../../types';
import { ConfidenceMeter } from './ConfidenceMeter';
import { SeverityBadge } from './SeverityBadge';
import { SymptomList } from './SymptomList';
import { NextStepCard } from './NextStepCard';
import { FertilizerSuggestionCard } from '../fertilizer/FertilizerSuggestionCard';
import { evaluateFertilizerSuggestion } from '../../services/fertilizer/fertilizerService';

interface CropAnalysisResultProps {
  observation: CropObservation;
  onCheckAgainLater: () => void;
  onUpdateTodaysPlan: () => void;
  onAskVoice: (prompt?: string) => void;
  onDone: () => void;
}

export const CropAnalysisResult: React.FC<CropAnalysisResultProps> = ({
  observation,
  onCheckAgainLater,
  onUpdateTodaysPlan,
  onAskVoice,
  onDone,
}) => {
  const [planUpdated, setPlanUpdated] = useState<boolean>(false);

  const handleUpdatePlan = () => {
    setPlanUpdated(true);
    onUpdateTodaysPlan();
  };

  const fertilizer =
    observation.fertilizerSuggestion ||
    evaluateFertilizerSuggestion({
      cropName: observation.crop,
      stage: 'Active Growth',
      condition: observation.visualStatusLabel || observation.condition,
      symptoms: observation.symptoms,
      farmAcreage: 1,
      soilMoisture: observation.waterDecision?.soilMoistureStatus || 'Adequate',
      weather: observation.waterDecision?.isRainExpected
        ? {
            isRaining: observation.waterDecision.isRainExpected,
            tomorrowRainProb: 65,
            rainSumMm: 10,
          }
        : undefined,
    });

  return (
    <div className="space-y-6 animate-fade-rise" role="region" aria-label="Crop Health Analysis Results">
      
      {/* Top Identity Block */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-mono uppercase tracking-widest text-brand font-semibold">
            {observation.confidenceBand ? `Visual Observation · ${observation.confidenceBand} Confidence` : 'Foliar Health Summary'}
          </span>
          <SeverityBadge severity={observation.severity} />
        </div>

        <h3 className="font-editorial text-2xl sm:text-3xl md:text-4xl font-bold text-text-primary tracking-tight">
          {observation.visualStatusLabel || observation.condition}
        </h3>

        <div className="text-xs font-mono text-text-muted flex flex-wrap items-center gap-2">
          <span>Crop: <strong className="text-text-primary">{observation.crop}</strong></span>
          <span>•</span>
          <span>Logged: {observation.timeLabel}</span>
          <span>•</span>
          <span className="italic text-text-muted">Visual observation only</span>
        </div>

        {/* Model Badge & Traceability (Requirement 10) */}
        <div className="inline-flex flex-wrap items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand/10 border border-brand/25 text-brand text-[11px] font-mono font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-brand" />
          <span>{observation.modelBadge || 'KisanAI Vision v2.0 • Trained on PlantVillage + Paddy Doctor'}</span>
          {observation.inferenceMode === 'ONNX_MOBILENETV3' && (
            <span className="ml-1 px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold">
              MobileNetV3 ONNX Live
            </span>
          )}
          {observation.reasoningSource === 'GEMINI_AI' && (
            <span className="ml-1 px-1.5 py-0.2 rounded bg-brand/20 text-[10px] font-semibold">Gemini Vision AI</span>
          )}
        </div>

        {/* PlantNet Botanical Verification Summary */}
        {observation.plantIdentification?.scientificName && (
          <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/25 text-xs font-ui space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                {observation.plantIdentification.headline}
              </span>
              <span className="font-mono text-[11px] text-text-muted">
                PlantNet: {Math.round(observation.plantIdentification.score * 100)}%
                {observation.plantIdentification.predictedOrgan ? ` · Organ: ${observation.plantIdentification.predictedOrgan}` : ''}
              </span>
            </div>
            <div className="text-text-secondary">
              Species: <em>{observation.plantIdentification.scientificName}</em>
              {observation.plantIdentification.family ? ` (${observation.plantIdentification.family})` : ''}
              {observation.plantIdentification.commonName ? ` — ${observation.plantIdentification.commonName}` : ''}
            </div>
          </div>
        )}
      </div>

      {/* Confidence Meter */}
      <ConfidenceMeter confidence={observation.confidence} />

      {/* Water & Weather Decision Strip */}
      {observation.waterDecision && (
        <div className="p-4 rounded-xl bg-surface-2/70 border border-border-subtle space-y-2.5" role="region" aria-label="Water and Weather Decision">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-mono uppercase text-brand font-bold">
              <Droplets className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
              <span>Water & Weather Decision</span>
            </div>
            <span className={`text-[11px] font-mono px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
              observation.waterDecision.state === 'WATER_NOW'
                ? 'bg-blue-500/20 text-blue-500 border border-blue-500/30'
                : observation.waterDecision.state === 'WAIT'
                ? 'bg-amber-500/20 text-amber-500 border border-amber-500/30'
                : 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30'
            }`}>
              {observation.waterDecision.state === 'WATER_NOW' ? 'Water Now' : observation.waterDecision.state === 'WAIT' ? 'Hold Water' : 'Monitor Topsoil'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-ui">
            <div className="bg-surface-1/60 p-2 rounded-lg border border-border-subtle">
              <span className="text-[10px] font-mono text-text-muted block uppercase">Soil Moisture</span>
              <span className="font-semibold text-text-primary">{observation.waterDecision.soilMoistureStatus}</span>
              <span className="text-[10px] text-text-muted block">Source: {observation.waterDecision.soilMoistureSource}</span>
            </div>
            <div className="bg-surface-1/60 p-2 rounded-lg border border-border-subtle">
              <span className="text-[10px] font-mono text-text-muted block uppercase">Rainfall Forecast</span>
              <span className="font-semibold text-text-primary">{observation.waterDecision.rainfallSignal}</span>
              <span className="text-[10px] text-text-muted block">Live Station / Forecast</span>
            </div>
          </div>

          <p className="text-xs font-ui text-text-secondary leading-relaxed">
            <strong>Action:</strong> {observation.waterDecision.action}
          </p>
        </div>
      )}

      {/* 1. WHAT I SEE (Visible Signs) */}
      <SymptomList symptoms={observation.symptoms} />

      {/* 2. WHAT IT MAY INDICATE (Possible Condition & Alternatives) */}
      <div className="p-4 rounded-xl bg-surface-2/50 border border-border-subtle space-y-2" role="region" aria-label="What It May Indicate">
        <div className="flex items-center gap-1.5 text-xs font-mono uppercase text-brand font-bold">
          <Sparkles className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
          <span>What It May Indicate</span>
        </div>
        <p className="text-xs sm:text-sm font-ui text-text-primary leading-relaxed">
          {observation.whatItMayIndicate || observation.condition}
        </p>

        {/* Differential Alternative Candidates */}
        {observation.differentialCandidates && observation.differentialCandidates.length > 0 && (
          <div className="pt-2 border-t border-border-subtle/60 space-y-1.5">
            <div className="text-[11px] font-mono text-text-muted uppercase tracking-wider">
              Differential Considerations:
            </div>
            <div className="space-y-1">
              {observation.differentialCandidates.map((cand, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs font-ui bg-surface-1/70 px-2.5 py-1.5 rounded-lg border border-border-subtle">
                  <span className="text-text-secondary">{cand.localizedName}</span>
                  <span className="font-mono text-[11px] text-text-muted font-medium">{Math.round(cand.confidenceScore * 100)}% visual similarity</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 3. WHAT TO CHECK (Useful Follow-up Observations) */}
      {observation.whatToCheck && (
        <div className="p-4 rounded-xl bg-surface-sunken border border-border-subtle space-y-1.5" role="region" aria-label="What To Check">
          <div className="flex items-center gap-1.5 text-xs font-mono uppercase text-amber-500 font-bold">
            <Camera className="w-3.5 h-3.5" aria-hidden="true" />
            <span>What To Check in Field</span>
          </div>
          <p className="text-xs sm:text-sm font-ui text-text-secondary leading-relaxed">
            {observation.whatToCheck}
          </p>
          {observation.uncertaintyPrompt && (
            <div className="text-[11px] font-mono text-amber-600 dark:text-amber-400 pt-1">
              Note: {observation.uncertaintyPrompt}
            </div>
          )}
        </div>
      )}

      {/* 4. WHAT TO DO NEXT (Safe Next Step from Knowledge Engine) */}
      <NextStepCard nextStep={observation.nextStep} />

      {/* Contextual Fertilizer Recommendation */}
      <FertilizerSuggestionCard
        suggestion={fertilizer}
        onExplain={(voiceText) => onAskVoice(voiceText)}
      />

      {/* Authoritative Citation */}
      {observation.authoritativeGuidance && (
        <div className="p-3 rounded-xl bg-surface-1 border border-border-subtle space-y-1" role="region" aria-label="Authoritative Guidance">
          <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase text-brand font-bold">
            <BookOpen className="w-3 h-3 text-brand" />
            <span>Authoritative Source: {observation.authoritativeGuidance.institution}</span>
          </div>
          <p className="text-xs font-ui text-text-secondary">
            {observation.authoritativeGuidance.title}
          </p>
          <span className="text-[10px] font-mono text-text-muted block">
            Ref: {observation.authoritativeGuidance.urlOrReference}
          </span>
        </div>
      )}

      {/* 5. WHY (Concise Agronomic Explanation) */}
      <div className="p-4 rounded-xl bg-surface-2/40 border border-border-subtle space-y-1.5" role="region" aria-label="Why This Matters">
        <div className="flex items-center gap-1.5 text-xs font-mono uppercase text-brand font-bold">
          <HelpCircle className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
          <span>Why This Matters</span>
        </div>
        <p className="text-xs sm:text-sm font-ui text-text-secondary leading-relaxed">
          {observation.whyMatters}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2.5 pt-2 border-t border-border-subtle">
        
        {/* Primary Action: Check Again Later (Triggers Phase 5 Follow-Up Comparison Loop) */}
        <button
          type="button"
          onClick={onCheckAgainLater}
          className="w-full py-3.5 px-4 rounded-xl bg-brand hover:bg-brand-hover text-white font-ui font-bold text-sm shadow-lg shadow-brand/20 flex items-center justify-center gap-2 transition-all active:scale-95"
        >
          <Camera className="w-4 h-4" />
          <span>Check Again Later (Compare Follow-Up)</span>
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {/* Update Today's Plan */}
          <button
            type="button"
            onClick={handleUpdatePlan}
            disabled={planUpdated}
            className={`py-2.5 px-3 rounded-xl border text-xs font-ui font-semibold flex items-center justify-center gap-1.5 transition-all ${
              planUpdated
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                : 'border-border-medium hover:border-brand/40 bg-surface-2 hover:bg-surface-3 text-text-primary'
            }`}
          >
            {planUpdated ? (
              <>
                <Check className="w-3.5 h-3.5 text-brand" />
                <span>Observation Added to Plan</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-brand" />
                <span>Update Today's Plan</span>
              </>
            )}
          </button>

          {/* Ask Voice Copilot */}
          <button
            type="button"
            onClick={() => onAskVoice()}
            className="py-2.5 px-3 rounded-xl border border-border-medium hover:border-brand/40 bg-surface-2 hover:bg-surface-3 text-text-primary text-xs font-ui font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Mic className="w-3.5 h-3.5 text-brand" />
            <span>Ask KisanAI via Voice</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onDone}
          className="w-full py-2 text-xs font-mono text-text-muted hover:text-text-primary transition-colors"
        >
          Done · Return to Farm
        </button>
      </div>

      {/* Subtle Safety Note */}
      <div className="flex items-start gap-2 p-3 rounded-xl bg-surface-sunken border border-border-subtle text-[11px] font-mono text-text-muted leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-brand shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          AI crop analysis is a visual preview, not a confirmed agronomic diagnosis. For severe or rapidly worsening crop damage, consult a qualified agriculture professional.
        </span>
      </div>

    </div>
  );
};
