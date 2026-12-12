import React, { useState, useMemo } from 'react';
import { X, ShieldCheck, Sprout, MapPin, CheckCircle2 } from 'lucide-react';
import { FarmProfile } from '../../types';
import { getPlansForCrop } from '../../services/insurance/insuranceService';
import { PlanCard } from './PlanCard';
import { ComputedPlanView } from '../../types/insurance';

interface CropInsuranceModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: FarmProfile;
  activeCropName?: string;
  onCropChange?: (cropName: string) => void;
}

const COMMON_CROP_OPTIONS = [
  { id: 'Groundnut', label: 'Groundnut (వేరుశనగ)' },
  { id: 'Rice', label: 'Rice / Paddy (వరి)' },
  { id: 'Chilli', label: 'Chilli (మిర్చి)' },
  { id: 'Tomato', label: 'Tomato (టమోటా)' },
  { id: 'Maize', label: 'Maize (మొక్కజొన్న)' },
  { id: 'Cotton', label: 'Cotton (పత్తి)' },
];

export const CropInsuranceModal: React.FC<CropInsuranceModalProps> = ({
  isOpen,
  onClose,
  profile,
  activeCropName,
  onCropChange,
}) => {
  // Local active crop tracking, initialized to farmer's selected crop from profile
  const initialCrop = activeCropName || profile.crop.name || 'Groundnut';
  const [selectedCrop, setSelectedCrop] = useState<string>(initialCrop);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [chosenNotice, setChosenNotice] = useState<string | null>(null);

  // Sync if prop changes
  React.useEffect(() => {
    if (activeCropName) {
      setSelectedCrop(activeCropName);
    } else if (profile.crop.name) {
      setSelectedCrop(profile.crop.name);
    }
  }, [activeCropName, profile.crop.name]);

  const handleSwitchCrop = (newCrop: string) => {
    setSelectedCrop(newCrop);
    setSelectedPlanId(null);
    setChosenNotice(null);
    if (onCropChange) {
      onCropChange(newCrop);
    }
  };

  const { recommendedPlan, otherPlans, detectedCrop } = useMemo(() => {
    return getPlansForCrop(selectedCrop, profile);
  }, [selectedCrop, profile]);

  if (!isOpen) return null;

  const acreage = profile.farm.area || '1';
  const locationText = [profile.farmer.district, profile.farmer.state].filter(Boolean).join(', ') || 'Andhra Pradesh';

  const handleChoosePlan = (plan: ComputedPlanView) => {
    setSelectedPlanId(plan.id);
    setChosenNotice(`Selected ${plan.name} (${plan.badge}) for ${detectedCrop}`);
    setTimeout(() => {
      setChosenNotice(null);
    }, 4000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="insurance-modal-title"
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4 bg-black/80 backdrop-blur-md animate-fade-in"
    >
      <div className="w-full max-w-3xl md:max-w-4xl rounded-t-3xl md:rounded-3xl border-t md:border border-border-medium bg-surface-1 shadow-2xl flex flex-col max-h-[92vh] md:max-h-[88vh] overflow-hidden">
        
        {/* Top Modal Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-border-subtle bg-surface-1/95 backdrop-blur-sm shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand/10 border border-brand/20 text-brand flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="insurance-modal-title" className="font-editorial text-xl sm:text-2xl font-bold text-text-primary">
                  Plans for {detectedCrop}
                </h2>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-surface-2 border border-border-subtle text-text-muted">
                  Illustrative
                </span>
              </div>
              <div className="text-xs font-ui text-text-secondary flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                <span className="flex items-center gap-1">
                  <Sprout className="w-3.5 h-3.5 text-brand" />
                  <span>Active Crop: <strong className="text-text-primary">{detectedCrop}</strong></span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-text-muted" />
                  <span>{locationText}</span>
                </span>
                <span>•</span>
                <span>{acreage} Acres</span>
              </div>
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

        {/* Crop Switcher Bar (Quick testing for Groundnut -> Rice crop matching) */}
        <div className="px-4 sm:px-6 py-2.5 bg-surface-2/40 border-b border-border-subtle flex items-center justify-between gap-3 overflow-x-auto shrink-0">
          <div className="text-xs font-mono uppercase text-text-muted tracking-wider shrink-0 flex items-center gap-1.5">
            <Sprout className="w-3.5 h-3.5 text-brand" />
            <span>Switch Crop:</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {COMMON_CROP_OPTIONS.map((c) => {
              const isActive = detectedCrop.toLowerCase() === c.id.toLowerCase();
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleSwitchCrop(c.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-ui font-medium transition-all ${
                    isActive
                      ? 'bg-brand text-white shadow-sm font-semibold'
                      : 'bg-surface-1 hover:bg-surface-2 text-text-secondary border border-border-subtle'
                  }`}
                >
                  {c.id}
                </button>
              );
            })}
          </div>
        </div>

        {/* Toast / Notification when a plan is chosen */}
        {chosenNotice && (
          <div className="mx-4 sm:mx-6 mt-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-ui font-medium flex items-center gap-2 animate-fade-in shrink-0">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{chosenNotice}</span>
          </div>
        )}

        {/* Scrollable Plans Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          
          {/* Section 1: Recommended Plan */}
          {recommendedPlan && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-xs font-mono uppercase text-brand tracking-wider font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-brand animate-pulse" />
                  <span>Recommended for your crop</span>
                </div>
                <div className="text-[11px] font-mono text-text-muted">
                  Calibrated for {acreage} acres in {locationText}
                </div>
              </div>

              <PlanCard
                plan={recommendedPlan}
                isRecommended={true}
                isSelected={selectedPlanId === recommendedPlan.id}
                onChoosePlan={handleChoosePlan}
              />
            </div>
          )}

          {/* Section 2: Other Available Plans */}
          {otherPlans && otherPlans.length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between border-t border-border-subtle pt-4">
                <h3 className="font-editorial text-lg sm:text-xl font-semibold text-text-primary">
                  Other Available Plans
                </h3>
                <span className="text-xs font-mono text-text-muted">
                  {otherPlans.length} plans available for {detectedCrop}
                </span>
              </div>

              <div className="space-y-4">
                {otherPlans.map((plan) => (
                  <PlanCard
                    key={plan.id}
                    plan={plan}
                    isRecommended={false}
                    isSelected={selectedPlanId === plan.id}
                    onChoosePlan={handleChoosePlan}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Compliance Disclaimer Footer (Rule 7) */}
          <div className="p-3.5 rounded-xl border border-border-subtle bg-surface-2/30 text-text-muted text-[11px] font-ui space-y-1">
            <div className="font-semibold font-mono uppercase tracking-wider text-text-secondary text-[10px]">
              Prototype Demo Notice
            </div>
            <p className="leading-relaxed">
              Plans, premium contributions, and coverage parameters are illustrative estimates generated for hackathon evaluation and farmer copilot demonstration. Not a regulated financial solicitation.
            </p>
          </div>
        </div>

        {/* Modal Bottom Bar */}
        <div className="p-4 border-t border-border-subtle bg-surface-1 flex items-center justify-between gap-3 shrink-0">
          <div className="text-xs font-ui text-text-muted hidden sm:block">
            Showing plans applicable exclusively to <strong className="text-text-primary">{detectedCrop}</strong>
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
