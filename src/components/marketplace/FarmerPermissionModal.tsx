import React, { useState } from 'react';
import { FarmerListing, FarmProfile } from '../../types';
import { X, Shield, CheckCircle2, Lock, Store } from 'lucide-react';

interface FarmerPermissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  listing: FarmerListing;
  profile: FarmProfile;
  onConfirmListing: (pricePerKg: number, stockKg: number) => void;
}

export const FarmerPermissionModal: React.FC<FarmerPermissionModalProps> = ({
  isOpen,
  onClose,
  listing,
  profile,
  onConfirmListing,
}) => {
  const [hasPermission, setHasPermission] = useState(false);
  const [price, setPrice] = useState<number>(listing.pricePerKg);
  const [stock, setStock] = useState<number>(listing.availableStockKg);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasPermission) return;
    onConfirmListing(price, stock);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm animate-fade-in overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="permission-modal-title"
    >
      <div className="relative w-full max-w-xl rounded-2xl border border-border-strong bg-surface-1 shadow-modal overflow-hidden my-6">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-border-subtle bg-surface-0/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-brand/10 text-brand flex items-center justify-center">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <h2 id="permission-modal-title" className="font-editorial text-xl font-bold text-text-primary">
                Review & Grant Listing Permission
              </h2>
              <p className="text-xs font-mono text-text-muted">
                Step: Farmer Authorization Before Publishing
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-2 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body / Review Form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-5">
          
          {/* Privacy & Safe Attribution Preview */}
          <div className="p-3.5 rounded-xl border border-brand/20 bg-brand/5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-brand">
              <Shield className="w-4 h-4" />
              <span>Farmer Privacy Protection Active</span>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              KisanAI strictly protects your private contact details. Customers will only see your general region and farm display name. No phone numbers or private addresses are shared.
            </p>
          </div>

          {/* Listing Attributes Form */}
          <div className="space-y-4 text-xs font-ui">
            
            {/* Product & Trust Badge */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-xl border border-border-subtle bg-surface-2/40">
                <span className="text-[11px] font-mono text-text-muted">PRODUCE</span>
                <div className="font-semibold text-text-primary text-sm mt-0.5">
                  {listing.cropName} ({listing.variety})
                </div>
                <div className="text-[11px] text-text-secondary mt-1">
                  Source: {profile.farmer.name || 'Farmer'} • {profile.farm.area} {profile.farm.areaUnit}
                </div>
              </div>

              <div className="p-3 rounded-xl border border-border-subtle bg-surface-2/40">
                <span className="text-[11px] font-mono text-text-muted">LISTING TYPE / TRUST BADGE</span>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 font-mono text-xs font-bold mt-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{listing.listingType}</span>
                </div>
                <div className="text-[11px] text-text-muted mt-1">
                  *Healthy crop ≠ Certified Organic. Standard honest labeling applied.
                </div>
              </div>
            </div>

            {/* Price & Quantity Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="produce-stock" className="block text-xs font-mono text-text-secondary mb-1">
                  AVAILABLE QUANTITY (KG)
                </label>
                <div className="relative">
                  <input
                    id="produce-stock"
                    type="number"
                    min="1"
                    max="5000"
                    value={stock}
                    onChange={(e) => setStock(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full px-3.5 py-2 rounded-xl border border-border-strong bg-surface-0 text-text-primary font-editorial text-lg font-bold focus:ring-2 focus:ring-brand focus:outline-none"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-mono text-text-muted">
                    kg
                  </span>
                </div>
                <span className="text-[11px] text-text-muted mt-0.5 block">
                  Based on expected harvest yield
                </span>
              </div>

              <div>
                <label htmlFor="produce-price" className="block text-xs font-mono text-text-secondary mb-1">
                  YOUR SELLING PRICE (₹ / KG)
                </label>
                <div className="relative">
                  <input
                    id="produce-price"
                    type="number"
                    min="1"
                    max="500"
                    value={price}
                    onChange={(e) => setPrice(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full px-3.5 py-2 rounded-xl border border-border-strong bg-surface-0 text-text-primary font-editorial text-lg font-bold focus:ring-2 focus:ring-brand focus:outline-none"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-mono text-text-muted">
                    ₹ / kg
                  </span>
                </div>
                <span className="text-[11px] text-text-muted mt-0.5 block">
                  Fair farmgate estimate (you control this)
                </span>
              </div>
            </div>

            {/* General Location Preview */}
            <div className="p-3 rounded-xl border border-border-subtle bg-surface-0 flex items-center justify-between text-xs">
              <span className="font-mono text-text-muted">PUBLIC LOCATION:</span>
              <span className="font-semibold text-text-primary">{listing.generalLocation}</span>
            </div>
          </div>

          {/* CRITICAL: Explicit Consent Box */}
          <div className="p-4 rounded-xl border-2 border-emerald-500/40 bg-emerald-500/5 space-y-3">
            <div className="text-xs font-semibold text-text-primary flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-600" />
              <span>Explicit Permission Requirement</span>
            </div>

            <p className="text-xs text-text-secondary leading-relaxed">
              Your produce will be visible to consumers in the <strong>KisanAI Farm Store</strong> only after you confirm below. You retain the right to pause, update price, or remove this listing at any time.
            </p>

            <label className="flex items-start gap-3 p-3 rounded-lg bg-surface-1 border border-emerald-500/30 cursor-pointer select-none hover:bg-surface-2 transition-colors">
              <input
                type="checkbox"
                checked={hasPermission}
                onChange={(e) => setHasPermission(e.target.checked)}
                className="w-4 h-4 mt-0.5 accent-brand rounded cursor-pointer"
                required
              />
              <span className="text-xs font-medium text-text-primary leading-snug">
                I give KisanAI explicit permission to list this produce in the customer store.
              </span>
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-end gap-2.5 pt-2 border-t border-border-subtle">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-border-subtle text-text-secondary hover:text-text-primary hover:bg-surface-2 text-xs font-semibold transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!hasPermission}
              className={`w-full sm:w-auto px-6 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                hasPermission
                  ? 'bg-brand hover:bg-brand-hover text-white shadow-md shadow-brand/20 active:scale-95 cursor-pointer'
                  : 'bg-surface-3 text-text-muted cursor-not-allowed opacity-60'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Accept & List in KisanAI Store</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
