import React from 'react';
import { FarmerListing } from '../../types';
import { Store, ShieldCheck, ChevronRight } from 'lucide-react';

interface FarmerHarvestOpportunityProps {
  listing: FarmerListing;
  onOpenPermissionModal: () => void;
  onDismiss: () => void;
}

export const FarmerHarvestOpportunity: React.FC<FarmerHarvestOpportunityProps> = ({
  listing,
  onOpenPermissionModal,
  onDismiss,
}) => {
  return (
    <div className="p-5 sm:p-6 rounded-2xl border-2 border-brand/30 bg-gradient-to-br from-brand/5 via-surface-1 to-surface-0 shadow-sm space-y-4 relative overflow-hidden transition-all">
      {/* Decorative ambient corner glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-brand/10 rounded-full blur-2xl pointer-events-none" />

      {/* Top Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-brand animate-pulse" />
          <span className="text-xs font-mono uppercase tracking-wider text-brand font-bold">
            Harvest Opportunity
          </span>
        </div>

        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-surface-2 border border-border-subtle text-text-secondary">
          Confidence: {listing.harvestConfidence}%
        </span>
      </div>

      {/* Headline & Produce Snapshot */}
      <div className="space-y-1.5">
        <h3 className="font-editorial text-2xl font-bold text-text-primary leading-tight">
          Your Produce Could Be Ready for Market
        </h3>
        <p className="text-xs sm:text-sm text-text-secondary font-ui leading-relaxed">
          KisanAI sees that your {listing.cropName.toLowerCase()} crop may be approaching a suitable selling stage based on the available farm context.
        </p>
      </div>

      {/* Produce Metrics Card */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-surface-2/60 border border-border-subtle text-xs">
        <div>
          <div className="text-[11px] font-mono text-text-muted">CROP / VARIETY</div>
          <div className="font-semibold text-text-primary text-sm mt-0.5">
            {listing.cropName}
          </div>
          <div className="text-[11px] text-text-muted">{listing.variety}</div>
        </div>

        <div>
          <div className="text-[11px] font-mono text-text-muted">ESTIMATED AVAILABLE</div>
          <div className="font-editorial font-bold text-brand text-lg mt-0.5">
            {listing.availableStockKg} <span className="text-xs font-sans font-normal text-text-secondary">kg</span>
          </div>
          <div className="text-[11px] text-text-muted">From active plot</div>
        </div>

        <div className="col-span-2 sm:col-span-1 border-t sm:border-t-0 pt-2 sm:pt-0 border-border-subtle">
          <div className="text-[11px] font-mono text-text-muted">SUGGESTED PRICE</div>
          <div className="font-editorial font-bold text-text-primary text-lg mt-0.5">
            ₹{listing.pricePerKg} <span className="text-xs font-sans font-normal text-text-muted">/ kg</span>
          </div>
          <div className="text-[11px] text-text-muted">Farmer editable</div>
        </div>
      </div>

      {/* Uncertainty & Trust Assurance */}
      <div className="flex items-start gap-2.5 p-3 rounded-lg bg-surface-1 border border-border-subtle/80 text-xs text-text-secondary">
        <ShieldCheck className="w-4 h-4 text-brand shrink-0 mt-0.5" />
        <div className="space-y-0.5 leading-relaxed">
          <span className="font-semibold text-text-primary">Strict Permission Guarantee: </span>
          <span>KisanAI will never automatically list or sell your produce. You must review and grant explicit authorization before anything is shown to buyers.</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={onOpenPermissionModal}
          className="flex-1 py-3 px-5 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs sm:text-sm font-ui font-semibold shadow-md shadow-brand/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 group cursor-pointer"
        >
          <Store className="w-4 h-4 group-hover:scale-110 transition-transform" />
          <span>Sell Through KisanAI</span>
          <ChevronRight className="w-4 h-4 ml-auto" />
        </button>

        <button
          type="button"
          onClick={onDismiss}
          className="py-3 px-5 rounded-xl border border-border-subtle hover:bg-surface-2 text-text-secondary hover:text-text-primary text-xs sm:text-sm font-ui font-medium transition-colors cursor-pointer text-center"
        >
          Not Now
        </button>
      </div>
    </div>
  );
};
