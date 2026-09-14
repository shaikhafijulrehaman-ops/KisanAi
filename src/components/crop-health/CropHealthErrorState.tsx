import React from 'react';
import { AlertTriangle, RotateCcw, Image as ImageIcon } from 'lucide-react';

interface CropHealthErrorStateProps {
  errorType: 'invalid-file' | 'analysis-failed' | 'camera-unavailable' | 'crop-conflict' | 'unsupported-crop' | string;
  customTitle?: string;
  customMessage?: string;
  onRetry: () => void;
  onChooseAnother: () => void;
  onProceedAnyway?: () => void;
  proceedLabel?: string;
}

export const CropHealthErrorState: React.FC<CropHealthErrorStateProps> = ({
  errorType,
  customTitle,
  customMessage,
  onRetry,
  onChooseAnother,
  onProceedAnyway,
  proceedLabel = 'Continue Anyway',
}) => {
  let title = customTitle || 'Analysis Notice';
  let message = customMessage || 'We could not analyze this image. Please try again with a clearer photo.';

  if (!customTitle && !customMessage) {
    if (errorType === 'invalid-file') {
      title = 'Invalid Image Format';
      message = 'This image could not be used. Please choose a clear JPG, PNG, or WebP photo of your crop leaf.';
    } else if (errorType === 'camera-unavailable') {
      title = 'Camera Direct Access Unavailable';
      message = 'Camera capture is not supported directly in this browser context. You can choose an existing image file from your device.';
    } else if (errorType === 'crop-conflict') {
      title = 'Crop Mismatch Detected';
      message = 'The crop identified in this photo does not match your active farm plot. Do you want to analyze it as the detected crop?';
    } else if (errorType === 'unsupported-crop') {
      title = 'Crop Support Limited';
      message = 'Photo analysis is currently limited for this crop. Please use voice or text for agronomic guidance.';
    } else if (errorType === 'analysis-failed') {
      title = 'Analysis Preview Interrupted';
      message = 'We could not analyze this image preview. Please try again or select another photo.';
    }
  }

  return (
    <div
      className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-3 animate-fade-in text-left max-w-lg mx-auto"
      role="alert"
    >
      <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-ui text-xs font-bold uppercase tracking-wider">
        <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{title}</span>
      </div>

      <p className="text-xs text-text-secondary font-ui leading-relaxed">
        {message}
      </p>

      <div className="flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={onRetry}
          className="text-xs font-ui font-semibold bg-surface-1 hover:bg-surface-2 text-text-primary px-3 py-1.5 rounded-lg border border-border-medium flex items-center gap-1.5 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5 text-brand" />
          <span>Try Again</span>
        </button>

        <button
          type="button"
          onClick={onChooseAnother}
          className="text-xs font-ui font-semibold bg-brand hover:bg-brand-hover text-white px-3 py-1.5 rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span>Choose Another Image</span>
        </button>

        {onProceedAnyway && (
          <button
            type="button"
            onClick={onProceedAnyway}
            className="text-xs font-ui font-semibold bg-surface-2 hover:bg-surface-3 text-text-primary px-3 py-1.5 rounded-lg border border-border-medium flex items-center gap-1.5 transition-colors ml-auto"
          >
            <span>{proceedLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
};
