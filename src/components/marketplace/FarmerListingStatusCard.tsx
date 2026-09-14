import React, { useState } from 'react';
import { FarmerListing } from '../../types';
import { Store, Pause, Play, Trash2, Edit2, ArrowUpRight, ShoppingBag, Eye } from 'lucide-react';

interface FarmerListingStatusCardProps {
  listing: FarmerListing;
  onPause: () => void;
  onResume: () => void;
  onRemove: () => void;
  onUpdatePrice: (newPrice: number) => void;
  onViewInStore?: () => void;
}

export const FarmerListingStatusCard: React.FC<FarmerListingStatusCardProps> = ({
  listing,
  onPause,
  onResume,
  onRemove,
  onUpdatePrice,
  onViewInStore,
}) => {
  const [isEditingPrice, setIsEditingPrice] = useState(false);
  const [tempPrice, setTempPrice] = useState(listing.pricePerKg);

  const isPaused = listing.status === 'PAUSED';
  const isSoldOut = listing.status === 'SOLD_OUT' || listing.availableStockKg <= 0;
  const isListed = listing.status === 'LISTED';

  const handlePriceSave = () => {
    if (tempPrice > 0) {
      onUpdatePrice(tempPrice);
      setIsEditingPrice(false);
    }
  };

  return (
    <div className="p-5 sm:p-6 rounded-2xl border-2 border-brand/40 bg-surface-1 shadow-sm space-y-4 relative overflow-hidden transition-all">
      
      {/* Header with Live Status Indicator */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-brand/10 text-brand flex items-center justify-center">
            <Store className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-editorial text-lg font-bold text-text-primary">
                {listing.cropName} ({listing.variety})
              </span>
              
              {/* Dynamic Status Pill */}
              {isListed && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  LISTED IN STORE
                </span>
              )}
              {isPaused && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center gap-1">
                  <Pause className="w-2.5 h-2.5" />
                  LISTING PAUSED
                </span>
              )}
              {isSoldOut && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30">
                  SOLD OUT
                </span>
              )}
            </div>
            <div className="text-xs font-mono text-text-muted mt-0.5">
              {listing.listingType} • Authorized by Farmer
            </div>
          </div>
        </div>

        {/* View in Store CTA */}
        {onViewInStore && isListed && (
          <button
            type="button"
            onClick={onViewInStore}
            className="px-3 py-1.5 rounded-lg border border-brand/30 bg-brand/10 hover:bg-brand/20 text-brand text-xs font-ui font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>View in Store</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Stock & Price Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-surface-2/60 border border-border-subtle text-xs">
        <div>
          <span className="text-[11px] font-mono text-text-muted">AVAILABLE STOCK</span>
          <div className="font-editorial text-2xl font-bold text-brand mt-0.5">
            {listing.availableStockKg} <span className="text-xs font-sans font-normal text-text-secondary">kg</span>
          </div>
          <span className="text-[11px] text-text-muted">Open to orders</span>
        </div>

        <div>
          <span className="text-[11px] font-mono text-text-muted">SOLD TO CONSUMERS</span>
          <div className="font-editorial text-2xl font-bold text-text-primary mt-0.5">
            {listing.soldStockKg} <span className="text-xs font-sans font-normal text-text-secondary">kg</span>
          </div>
          <span className="text-[11px] text-text-muted">Processed orders</span>
        </div>

        <div>
          <span className="text-[11px] font-mono text-text-muted">PRICE PER KG</span>
          {isEditingPrice ? (
            <div className="flex items-center gap-1.5 mt-1">
              <input
                type="number"
                min="1"
                value={tempPrice}
                onChange={(e) => setTempPrice(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-16 px-2 py-0.5 rounded border border-border-strong bg-surface-0 text-text-primary text-sm font-bold"
              />
              <button
                type="button"
                onClick={handlePriceSave}
                className="px-2 py-0.5 rounded bg-brand text-white text-xs font-bold"
              >
                Save
              </button>
            </div>
          ) : (
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="font-editorial text-2xl font-bold text-text-primary">
                ₹{listing.pricePerKg}
              </span>
              <button
                type="button"
                onClick={() => setIsEditingPrice(true)}
                className="p-1 rounded text-text-muted hover:text-brand transition-colors"
                title="Edit price"
              >
                <Edit2 className="w-3 h-3" />
              </button>
            </div>
          )}
          <span className="text-[11px] text-text-muted">Farmgate rate</span>
        </div>

        <div>
          <span className="text-[11px] font-mono text-text-muted">TOTAL VALUE</span>
          <div className="font-editorial text-2xl font-bold text-text-primary mt-0.5">
            ₹{(listing.availableStockKg * listing.pricePerKg).toLocaleString()}
          </div>
          <span className="text-[11px] text-text-muted">Remaining inventory</span>
        </div>
      </div>

      {/* Real-time Order Activity Banner */}
      {listing.soldStockKg > 0 && (
        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2.5 text-xs text-emerald-800 dark:text-emerald-300 animate-fade-in">
          <ShoppingBag className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <div className="font-medium">
            <strong>Marketplace Activity:</strong> {listing.soldStockKg} kg total ordered through KisanAI Store. Farm inventory has been updated deterministically.
          </div>
        </div>
      )}

      {/* Farmer Control Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-border-subtle text-xs">
        <div className="flex items-center gap-2">
          {isPaused ? (
            <button
              type="button"
              onClick={onResume}
              className="px-3.5 py-1.5 rounded-lg bg-brand/10 border border-brand/30 hover:bg-brand/20 text-brand font-ui font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Resume Listing</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onPause}
              disabled={isSoldOut}
              className="px-3.5 py-1.5 rounded-lg border border-border-subtle hover:bg-surface-2 text-text-secondary hover:text-text-primary font-ui font-medium flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>Pause Listing</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsEditingPrice(true)}
            className="px-3.5 py-1.5 rounded-lg border border-border-subtle hover:bg-surface-2 text-text-secondary hover:text-text-primary font-ui font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Update Price</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onRemove}
          className="px-3 py-1.5 rounded-lg text-red-500 hover:bg-red-500/10 text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Remove Listing</span>
        </button>
      </div>

    </div>
  );
};
