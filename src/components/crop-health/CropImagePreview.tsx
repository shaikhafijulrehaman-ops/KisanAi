import React from 'react';
import { Camera, Sparkles, RotateCcw, ArrowRight } from 'lucide-react';
import { CropObservation } from '../../types';

interface CropImagePreviewProps {
  imageUrl: string;
  observation?: CropObservation | null;
  onAnalyze?: () => void;
  onRetake: () => void;
  isAnalyzing?: boolean;
}

export const CropImagePreview: React.FC<CropImagePreviewProps> = ({
  imageUrl,
  observation,
  onAnalyze,
  onRetake,
  isAnalyzing = false,
}) => {
  const box = observation?.annotationBox;

  return (
    <div className="space-y-3" role="region" aria-label="Crop Image Preview">
      {/* Image Canvas with Annotation Overlay */}
      <div className="relative rounded-2xl overflow-hidden border border-border-medium bg-black aspect-[4/3] flex items-center justify-center shadow-md group">
        <img
          src={imageUrl}
          alt="Crop leaf sample submitted for analysis"
          className="w-full h-full object-cover"
        />

        {/* Soft Annotation Box when analyzed */}
        {box && (
          <div
            className="absolute border-2 border-dashed border-amber-400 bg-amber-400/15 rounded-xl transition-all duration-500 pointer-events-none"
            style={{
              left: `${box.x}%`,
              top: `${box.y}%`,
              width: `${box.width}%`,
              height: `${box.height}%`,
            }}
          >
            <div className="absolute -top-6 left-0 bg-surface-1/90 backdrop-blur-sm border border-amber-400/50 text-amber-500 text-[10px] font-mono font-bold px-2 py-0.5 rounded shadow-sm whitespace-nowrap flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              <span>{box.label}</span>
            </div>
          </div>
        )}

        {/* AI Preview Watermark */}
        <div className="absolute bottom-2 right-2 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-mono text-white/80 border border-white/10">
          AI Preview
        </div>
      </div>

      {/* Control Buttons (Visible before analysis is confirmed) */}
      {onAnalyze && (
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onRetake}
            disabled={isAnalyzing}
            className="flex-1 py-2.5 px-3 rounded-xl border border-border-medium hover:border-brand/40 bg-surface-2 hover:bg-surface-3 text-xs font-ui font-medium text-text-secondary hover:text-text-primary flex items-center justify-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Choose Another</span>
          </button>

          <button
            type="button"
            onClick={onAnalyze}
            disabled={isAnalyzing}
            className="flex-[2] py-2.5 px-4 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-50 text-white text-xs font-ui font-bold shadow-md shadow-brand/20 flex items-center justify-center gap-1.5 transition-all active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Analyze Crop Health</span>
            <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
          </button>
        </div>
      )}

      {!onAnalyze && (
        <div className="flex items-center justify-between text-xs font-mono text-text-muted">
          <span className="flex items-center gap-1">
            <Camera className="w-3.5 h-3.5 text-brand" />
            <span>Photo captured from field</span>
          </span>
          <button
            type="button"
            onClick={onRetake}
            className="text-brand hover:underline font-semibold"
          >
            Retake Photo
          </button>
        </div>
      )}
    </div>
  );
};
