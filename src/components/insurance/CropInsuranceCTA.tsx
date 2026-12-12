import React from 'react';
import { ShieldCheck, ChevronRight } from 'lucide-react';

interface CropInsuranceCTAProps {
  onOpenModal: () => void;
}

export const CropInsuranceCTA: React.FC<CropInsuranceCTAProps> = ({ onOpenModal }) => {
  return (
    <div className="p-4 sm:p-5 rounded-2xl border border-border-subtle bg-surface-1 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-brand/10 text-brand flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <h3 className="font-ui font-semibold text-sm sm:text-base text-text-primary">
            Crop Insurance Plans
          </h3>
        </div>
        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-brand/10 text-brand font-medium">
          Demo Plan
        </span>
      </div>

      <p className="text-xs text-text-secondary font-ui leading-relaxed">
        Protect your crop from unexpected loss.
      </p>

      <button
        type="button"
        onClick={onOpenModal}
        className="w-full py-2.5 px-3 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs font-ui font-semibold shadow-sm transition-all flex items-center justify-center gap-2 group"
      >
        <span>View Insurance Plans</span>
        <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
      </button>
    </div>
  );
};
