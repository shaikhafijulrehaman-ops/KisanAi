import React, { useState, useMemo } from 'react';
import { X, Camera, Sparkles, CheckCircle2, AlertTriangle, Mic, RefreshCw } from 'lucide-react';
import { FarmProfile } from '../../types';
import { StoredCropPhoto } from '../../types/cropIntelligence';
import {
  getStoredPhotosForCrop,
  getConsolidatedPhotoAnalysis,
  getPhotoComparison24h,
} from '../../services/vision/cropPhotoStore';

interface CropPhotosModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: FarmProfile;
  onOpenVoiceWithPrompt?: (prompt: string) => void;
  onOpenFullDiagnosticModal?: () => void;
}

export const CropPhotosModal: React.FC<CropPhotosModalProps> = ({
  isOpen,
  onClose,
  profile,
  onOpenVoiceWithPrompt,
  onOpenFullDiagnosticModal,
}) => {
  const language = profile.farmer.language || 'te';
  const cropName = profile.crop.name || 'Groundnut';

  const [activeTab, setActiveTab] = useState<'gallery' | 'consolidated' | 'comparison'>('gallery');
  const [selectedPhoto, setSelectedPhoto] = useState<StoredCropPhoto | null>(null);

  // Photos for current active crop
  const photos = useMemo(() => {
    return getStoredPhotosForCrop(cropName);
  }, [cropName, isOpen]);

  // Set default selected photo
  React.useEffect(() => {
    if (photos.length > 0 && !selectedPhoto) {
      setSelectedPhoto(photos[0]);
    }
  }, [photos, selectedPhoto]);

  // Consolidated multi-photo analysis
  const consolidated = useMemo(() => {
    return getConsolidatedPhotoAnalysis(cropName);
  }, [cropName, photos]);

  // 24h follow-up comparison
  const comparison = useMemo(() => {
    return getPhotoComparison24h(cropName);
  }, [cropName, photos]);

  if (!isOpen) return null;

  const handleVoiceExplainPhoto = (photo: StoredCropPhoto) => {
    if (onOpenVoiceWithPrompt) {
      const prompt =
        language === 'te'
          ? `ఈ ఫోటోలో ఏముందో వివరించు: ${photo.condition}. రైతు ఏం చేయాలి?`
          : `Explain this crop photo: ${photo.condition}. What should the farmer check next?`;
      onOpenVoiceWithPrompt(prompt);
      onClose();
    }
  };

  const handleVoiceExplainConsolidated = () => {
    if (onOpenVoiceWithPrompt) {
      const prompt =
        language === 'te'
          ? `నా వేరుశనగ ఫోటోల ఉమ్మడి విశ్లేషణను వివరించు. ప్రస్తుతం పరిస్థితి ఎలా ఉంది?`
          : `Explain the consolidated photo analysis for my ${cropName}. What is the current condition?`;
      onOpenVoiceWithPrompt(prompt);
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="photos-modal-title"
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4 bg-black/80 backdrop-blur-md animate-fade-in"
    >
      <div className="w-full max-w-4xl rounded-t-3xl md:rounded-3xl border-t md:border border-border-medium bg-surface-1 shadow-2xl flex flex-col max-h-[92vh] md:max-h-[88vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-border-subtle bg-surface-1/95 backdrop-blur-sm shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-500 flex items-center justify-center shrink-0">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="photos-modal-title" className="font-editorial text-xl sm:text-2xl font-bold text-text-primary">
                  {language === 'te' ? `${cropName} ఫోటో జ్ఞాపకాలు` : `${cropName} Crop Photos`}
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-surface-2 border border-border-subtle text-text-muted">
                  {photos.length} {photos.length === 1 ? 'Photo' : 'Photos'}
                </span>
              </div>
              <p className="text-xs font-ui text-text-secondary">
                {language === 'te'
                  ? 'మీరు అప్‌లోడ్ చేసిన అన్ని పంట ఫోటోలు & AI పరిశీలనలు ఇక్కడ నిల్వ ఉంటాయి'
                  : 'Persistent photo history and sequential visual intelligence'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-text-muted hover:text-text-primary hover:bg-surface-2 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs (Gallery, Consolidated Analysis, 24h Comparison) */}
        <div className="px-4 sm:px-6 py-2.5 bg-surface-2/40 border-b border-border-subtle flex items-center justify-between gap-2 overflow-x-auto shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('gallery')}
              className={`px-3 py-1.5 rounded-lg text-xs font-ui font-medium transition-all ${
                activeTab === 'gallery'
                  ? 'bg-brand text-white shadow-sm font-semibold'
                  : 'bg-surface-1 hover:bg-surface-2 text-text-secondary border border-border-subtle'
              }`}
            >
              {language === 'te' ? 'ఫోటోల జాబితా' : 'Photo Gallery'} ({photos.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('consolidated')}
              className={`px-3 py-1.5 rounded-lg text-xs font-ui font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'consolidated'
                  ? 'bg-brand text-white shadow-sm font-semibold'
                  : 'bg-surface-1 hover:bg-surface-2 text-text-secondary border border-border-subtle'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{language === 'te' ? 'ఉమ్మడి విశ్లేషణ' : 'Consolidated Analysis'}</span>
            </button>

            {comparison && (
              <button
                type="button"
                onClick={() => setActiveTab('comparison')}
                className={`px-3 py-1.5 rounded-lg text-xs font-ui font-medium transition-all flex items-center gap-1.5 ${
                  activeTab === 'comparison'
                    ? 'bg-brand text-white shadow-sm font-semibold'
                    : 'bg-surface-1 hover:bg-surface-2 text-text-secondary border border-border-subtle'
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{language === 'te' ? '24 గంటల పోలిక' : '24h Follow-Up Comparison'}</span>
              </button>
            )}
          </div>

          {onOpenFullDiagnosticModal && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFullDiagnosticModal();
              }}
              className="shrink-0 px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-xs font-ui font-semibold flex items-center gap-1 transition-colors"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{language === 'te' ? 'కొత్త ఫోటో తీయండి' : 'Take New Photo'}</span>
            </button>
          )}
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* TAB 1: GALLERY & OBSERVATION DRAWER */}
          {activeTab === 'gallery' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              {/* Photo Thumbnails List (Span 5) */}
              <div className="md:col-span-5 space-y-3">
                <div className="text-xs font-mono uppercase text-text-muted tracking-wider font-semibold">
                  {language === 'te' ? 'అప్‌లోడ్ చేసిన ఫోటోలు' : 'Uploaded Photos'}
                </div>

                <div className="space-y-2.5">
                  {photos.map((photo) => {
                    const isSelected = selectedPhoto?.id === photo.id;
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => setSelectedPhoto(photo)}
                        className={`w-full p-2.5 rounded-xl border text-left transition-all flex items-center gap-3 ${
                          isSelected
                            ? 'border-brand bg-brand/5 ring-1 ring-brand/30 shadow-sm'
                            : 'border-border-subtle bg-surface-2/40 hover:bg-surface-2 hover:border-border-medium'
                        }`}
                      >
                        <img
                          src={photo.imageUrl}
                          alt={photo.condition}
                          className="w-14 h-14 rounded-lg object-cover border border-border-subtle shrink-0"
                        />
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-ui font-bold text-text-primary truncate">
                              {photo.condition}
                            </span>
                            <span className="text-[10px] font-mono text-text-muted shrink-0">
                              {photo.dateLabel}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono text-text-secondary flex items-center gap-1.5">
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                photo.isHealthy ? 'bg-emerald-500' : 'bg-amber-500'
                              }`}
                            />
                            <span>{photo.status}</span>
                            <span>•</span>
                            <span>{photo.confidence}% Conf.</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Photo Observation Detail (Span 7) */}
              <div className="md:col-span-7">
                {selectedPhoto ? (
                  <div className="p-5 rounded-2xl border border-border-subtle bg-surface-2/30 space-y-4">
                    {/* Header + Mic */}
                    <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                      <div>
                        <div className="text-[10px] font-mono uppercase text-brand font-bold tracking-wider">
                          PHOTO OBSERVATION • {selectedPhoto.dateLabel}
                        </div>
                        <h3 className="font-editorial text-xl font-bold text-text-primary">
                          {selectedPhoto.condition}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleVoiceExplainPhoto(selectedPhoto)}
                        className="px-3 py-1.5 rounded-xl bg-brand/10 hover:bg-brand/20 border border-brand/30 text-brand text-xs font-ui font-semibold flex items-center gap-1.5 transition-colors"
                        title="Explain this observation"
                      >
                        <Mic className="w-3.5 h-3.5" />
                        <span>{language === 'te' ? 'వివరణ వినండి' : 'Explain Photo'}</span>
                      </button>
                    </div>

                    {/* Image Preview Banner */}
                    <div className="relative rounded-xl overflow-hidden border border-border-subtle h-44 sm:h-52 bg-surface-sunken">
                      <img
                        src={selectedPhoto.imageUrl}
                        alt={selectedPhoto.condition}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-sm text-white text-[10px] font-mono flex items-center gap-1.5">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        <span>{selectedPhoto.qualityStatus} Quality</span>
                        <span>•</span>
                        <span>{selectedPhoto.confidence}% Confidence ({selectedPhoto.confidenceBand})</span>
                      </div>
                    </div>

                    {/* Observation Breakdown (Requirement 8) */}
                    <div className="space-y-2.5 text-xs font-ui leading-relaxed">
                      {/* What I See */}
                      <div className="p-3 rounded-xl bg-surface-1 border border-border-subtle space-y-1">
                        <div className="font-mono uppercase text-[10px] text-text-muted font-bold">
                          {language === 'te' ? 'ఫోటోలో కనిపించిన దృశ్యం (What I See)' : 'WHAT I SEE'}
                        </div>
                        <p className="text-text-primary font-medium">{selectedPhoto.whatISee}</p>
                      </div>

                      {/* What It May Indicate */}
                      <div className="p-3 rounded-xl bg-surface-1 border border-border-subtle space-y-1">
                        <div className="font-mono uppercase text-[10px] text-text-muted font-bold">
                          {language === 'te' ? 'ఇది దేనికి సంకేతం కావచ్చు (What It May Indicate)' : 'WHAT IT MAY INDICATE'}
                        </div>
                        <p className="text-text-secondary">{selectedPhoto.whatItMayIndicate}</p>
                      </div>

                      {/* What To Check */}
                      <div className="p-3 rounded-xl bg-surface-1 border border-border-subtle space-y-1">
                        <div className="font-mono uppercase text-[10px] text-brand font-bold">
                          {language === 'te' ? 'రైతు స్వయంగా ఏమి తనిఖీ చేయాలి (What To Check)' : 'WHAT TO CHECK PHYSICALLY'}
                        </div>
                        <p className="text-text-primary font-medium">{selectedPhoto.whatToCheck}</p>
                      </div>

                      {/* Next Action */}
                      <div className="p-3 rounded-xl bg-surface-1 border border-brand/30 space-y-1">
                        <div className="font-mono uppercase text-[10px] text-brand font-bold">
                          {language === 'te' ? 'తదుపరి స్పష్టమైన చర్య (Next Action)' : 'RECOMMENDED NEXT ACTION'}
                        </div>
                        <p className="text-text-primary font-semibold">{selectedPhoto.recommendedNextAction}</p>
                      </div>

                      {/* Uncertainty */}
                      <div className="p-2.5 rounded-lg bg-surface-1/60 border border-border-subtle text-[11px] font-mono text-text-muted flex items-start gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                        <span>{selectedPhoto.uncertainty}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-12 text-center text-text-muted font-ui">
                    Select a photo from the gallery to view observation details.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: CONSOLIDATED MULTI-PHOTO ANALYSIS (Requirement 7 & 14) */}
          {activeTab === 'consolidated' && (
            <div className="space-y-5">
              <div className="p-5 rounded-2xl border-2 border-brand/30 bg-gradient-to-br from-brand/5 via-surface-1 to-surface-2/40 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-subtle pb-3">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-brand font-bold">
                      CONSOLIDATED AI ANALYSIS • {consolidated.totalPhotosCount} PHOTOS
                    </span>
                    <h3 className="font-editorial text-2xl font-bold text-text-primary">
                      {language === 'te'
                        ? `మీ ఇటీవలి ${cropName} ఫోటోల ఉమ్మడి విశ్లేషణ`
                        : `Analysis of your recent ${cropName} photos`}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={handleVoiceExplainConsolidated}
                    className="self-start sm:self-center px-4 py-2 rounded-xl bg-brand text-white text-xs font-ui font-semibold flex items-center gap-1.5 shadow-sm hover:bg-brand-hover transition-colors"
                  >
                    <Mic className="w-4 h-4" />
                    <span>{language === 'te' ? 'ఉమ్మడి వివరణ వినండి' : 'Explain Analysis'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Current Condition */}
                  <div className="p-4 rounded-xl bg-surface-1 border border-border-subtle space-y-1">
                    <div className="text-[10px] font-mono uppercase text-text-muted font-bold">
                      CURRENT CONDITION
                    </div>
                    <div className="text-sm font-ui font-bold text-text-primary">
                      {consolidated.currentCondition}
                    </div>
                  </div>

                  {/* Observed Changes */}
                  <div className="p-4 rounded-xl bg-surface-1 border border-border-subtle space-y-1">
                    <div className="text-[10px] font-mono uppercase text-text-muted font-bold">
                      OBSERVED CHANGES
                    </div>
                    <div className="text-xs font-ui text-text-secondary leading-relaxed">
                      {consolidated.observedChanges}
                    </div>
                  </div>

                  {/* Observed Problems */}
                  <div className="p-4 rounded-xl bg-surface-1 border border-border-subtle space-y-1">
                    <div className="text-[10px] font-mono uppercase text-text-muted font-bold">
                      OBSERVED PROBLEMS
                    </div>
                    <div className="text-xs font-ui text-text-secondary leading-relaxed">
                      {consolidated.mainConcern}
                    </div>
                  </div>

                  {/* What to Check */}
                  <div className="p-4 rounded-xl bg-surface-1 border border-border-subtle space-y-1">
                    <div className="text-[10px] font-mono uppercase text-brand font-bold">
                      WHAT TO CHECK
                    </div>
                    <div className="text-xs font-ui text-text-primary font-medium leading-relaxed">
                      {consolidated.whatToCheck}
                    </div>
                  </div>
                </div>

                {/* What to do next */}
                <div className="p-4 rounded-xl bg-brand/5 border border-brand/25 space-y-1.5">
                  <div className="text-xs font-mono uppercase text-brand font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>WHAT TO DO NEXT — ONE CLEAR ACTION</span>
                  </div>
                  <p className="text-sm font-ui font-bold text-text-primary">
                    {consolidated.whatToDoNext}
                  </p>
                </div>

                {/* Confidence & Uncertainty */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono text-text-muted pt-1">
                  <div className="p-2.5 rounded-lg bg-surface-2/40 border border-border-subtle">
                    <span className="font-bold text-text-primary">CONFIDENCE:</span> {consolidated.confidence}
                  </div>
                  <div className="p-2.5 rounded-lg bg-surface-2/40 border border-border-subtle">
                    <span className="font-bold text-text-primary">UNCERTAINTY:</span> {consolidated.uncertainty}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: 24-HOUR FOLLOW-UP COMPARISON (Requirement 13) */}
          {activeTab === 'comparison' && comparison && (
            <div className="space-y-5">
              <div className="p-5 rounded-2xl border border-border-subtle bg-surface-2/30 space-y-4">
                <div className="border-b border-border-subtle pb-3">
                  <div className="text-[10px] font-mono uppercase tracking-widest text-brand font-bold">
                    24-HOUR FOLLOW-UP COMPARISON
                  </div>
                  <h3 className="font-editorial text-2xl font-bold text-text-primary">
                    {language === 'te' ? 'క్రితం ఫోటోతో పోలిక' : 'Sequential Photo Comparison'}
                  </h3>
                </div>

                {/* Before / Now Side by Side */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Before */}
                  <div className="p-4 rounded-xl bg-surface-1 border border-border-subtle space-y-3">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="font-bold text-text-muted uppercase">BEFORE</span>
                      <span className="text-text-muted">{comparison.beforeDateLabel}</span>
                    </div>
                    <img
                      src={comparison.beforePhoto.imageUrl}
                      alt="Before"
                      className="w-full h-40 rounded-lg object-cover border border-border-subtle"
                    />
                    <div className="text-xs font-ui text-text-primary font-semibold">
                      {comparison.beforePhoto.condition}
                    </div>
                  </div>

                  {/* Now */}
                  <div className="p-4 rounded-xl bg-surface-1 border-2 border-brand/40 space-y-3">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="font-bold text-brand uppercase">NOW (LATEST)</span>
                      <span className="text-brand font-semibold">{comparison.nowDateLabel}</span>
                    </div>
                    <img
                      src={comparison.nowPhoto.imageUrl}
                      alt="Now"
                      className="w-full h-40 rounded-lg object-cover border border-border-subtle"
                    />
                    <div className="text-xs font-ui text-text-primary font-semibold">
                      {comparison.nowPhoto.condition}
                    </div>
                  </div>
                </div>

                {/* Change Assessment */}
                <div className="p-4 rounded-xl bg-surface-1 border border-border-subtle space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono uppercase text-text-muted font-bold">
                      CHANGE STATUS:
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold ${
                        comparison.changeStatus === 'Improved'
                          ? 'bg-emerald-500/15 text-emerald-600 border border-emerald-500/30'
                          : comparison.changeStatus === 'More concern'
                          ? 'bg-rose-500/15 text-rose-600 border border-rose-500/30'
                          : 'bg-amber-500/15 text-amber-600 border border-amber-500/30'
                      }`}
                    >
                      {comparison.changeStatus}
                    </span>
                  </div>
                  <p className="text-xs font-ui text-text-secondary leading-relaxed">
                    {comparison.changeDetails}
                  </p>
                </div>

                {/* Next Action */}
                <div className="p-4 rounded-xl bg-brand/5 border border-brand/30 space-y-1">
                  <div className="text-xs font-mono uppercase text-brand font-bold">
                    NEXT ACTION
                  </div>
                  <p className="text-sm font-ui font-bold text-text-primary">
                    {comparison.nextAction}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-border-subtle bg-surface-1 flex items-center justify-between gap-3 shrink-0">
          <div className="text-xs font-ui text-text-muted hidden sm:block">
            {language === 'te'
              ? 'ఫోటో పరిశీలనలు మీ క్షేత్ర రికార్డులలో సురక్షితంగా ఉంటాయి'
              : 'Photos stored in your private farm memory.'}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-border-medium hover:border-text-muted bg-surface-2 text-xs font-ui font-semibold text-text-primary transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
