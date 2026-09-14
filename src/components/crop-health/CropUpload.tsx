import React, { useRef, useState } from 'react';
import { Camera, Upload, HelpCircle, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { CROP_PHOTO_TIPS, DEMO_SCENARIOS, DemoScenario } from './cropHealthData';

interface CropUploadProps {
  onImageSelected: (imageUrl: string, scenario?: DemoScenario) => void;
  cropName: string;
}

export const CropUpload: React.FC<CropUploadProps> = ({
  onImageSelected,
  cropName,
}) => {
  const [showTips, setShowTips] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Create object URL for client-side preview
    const url = URL.createObjectURL(file);
    onImageSelected(url);
  };

  return (
    <div className="space-y-6 max-w-xl mx-auto py-2 animate-fade-in" role="region" aria-label="Upload Crop Image">
      
      {/* Header */}
      <div className="text-center space-y-1.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand/10 border border-brand/25 text-brand text-xs font-mono font-semibold">
          <Camera className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Foliar AI Inspection</span>
        </div>
        <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-text-primary">
          Check Your {cropName} Health
        </h3>
        <p className="text-xs text-text-secondary font-ui max-w-md mx-auto">
          Take or upload a clear photo of an affected leaf or shoot to detect early stress signs and track progress.
        </p>
      </div>

      {/* Hidden inputs */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        aria-label="Upload crop image file"
      />
      <input
        type="file"
        ref={cameraInputRef}
        onChange={handleFileChange}
        accept="image/*"
        capture="environment"
        className="hidden"
        aria-label="Capture crop image with camera"
      />

      {/* Primary Action Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {/* Camera Tile */}
        <button
          type="button"
          onClick={() => cameraInputRef.current?.click()}
          className="p-6 rounded-2xl border-2 border-brand/40 hover:border-brand bg-surface-1 hover:bg-surface-2 text-center space-y-3 transition-all duration-200 shadow-sm hover:shadow-md group active:scale-95"
        >
          <div className="w-14 h-14 rounded-2xl bg-brand/10 text-brand flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
            <Camera className="w-7 h-7" />
          </div>
          <div className="space-y-0.5">
            <div className="font-ui text-sm font-bold text-text-primary">
              Take Photo
            </div>
            <div className="text-[11px] font-mono text-text-muted">
              Use mobile camera in field
            </div>
          </div>
        </button>

        {/* Upload Tile */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="p-6 rounded-2xl border-2 border-border-medium hover:border-brand/40 bg-surface-1 hover:bg-surface-2 text-center space-y-3 transition-all duration-200 shadow-sm hover:shadow-md group active:scale-95"
        >
          <div className="w-14 h-14 rounded-2xl bg-surface-sunken border border-border-subtle text-text-secondary flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
            <Upload className="w-7 h-7" />
          </div>
          <div className="space-y-0.5">
            <div className="font-ui text-sm font-bold text-text-primary">
              Upload Image
            </div>
            <div className="text-[11px] font-mono text-text-muted">
              Choose JPG, PNG, or WebP
            </div>
          </div>
        </button>
      </div>

      {/* Quick Test Demo Scenarios (Hackathon live testing) */}
      <div className="p-4 rounded-2xl bg-surface-sunken border border-border-subtle space-y-2.5">
        <div className="flex items-center justify-between text-xs font-mono text-text-muted">
          <span className="flex items-center gap-1.5 font-semibold text-text-primary">
            <Sparkles className="w-3.5 h-3.5 text-brand" />
            <span>One-Click Hackathon Scenarios:</span>
          </span>
          <span>Controlled AI Preview</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {(['improving', 'stable', 'worsening'] as const).map((key) => {
            const sc = DEMO_SCENARIOS[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => onImageSelected(sc.imageUrl, sc)}
                className="p-2.5 rounded-xl bg-surface-1 hover:bg-surface-2 border border-border-subtle hover:border-brand/40 text-left transition-colors flex items-center gap-2 group"
              >
                <img
                  src={sc.imageUrl}
                  alt={sc.title}
                  className="w-8 h-8 rounded-lg object-cover border border-border-subtle shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-[11px] font-ui font-semibold text-text-primary truncate">
                    {sc.badge}
                  </div>
                  <div className="text-[10px] font-mono text-text-muted truncate">
                    {sc.severity} · {sc.confidence}%
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tips for a Better Photo Accordion */}
      <div className="border border-border-subtle rounded-2xl overflow-hidden bg-surface-1">
        <button
          type="button"
          onClick={() => setShowTips(!showTips)}
          className="w-full p-3.5 text-left text-xs font-mono text-text-secondary hover:text-text-primary flex items-center justify-between transition-colors"
          aria-expanded={showTips}
        >
          <span className="flex items-center gap-2 font-semibold">
            <HelpCircle className="w-4 h-4 text-brand" />
            <span>Tips for accurate leaf photos</span>
          </span>
          {showTips ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showTips && (
          <div className="px-4 pb-4 pt-1 space-y-2 border-t border-border-subtle text-xs font-ui text-text-secondary animate-fade-in">
            {CROP_PHOTO_TIPS.map((tip, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-brand shrink-0 mt-1.5" />
                <span>{tip}</span>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
