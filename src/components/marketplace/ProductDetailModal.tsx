import React, { useState } from 'react';
import { FarmerListing } from '../../types';
import { X, CheckCircle2, ShieldCheck, MapPin, Scale, Sparkles, ShoppingBag } from 'lucide-react';

interface ProductDetailModalProps {
  listing: FarmerListing | null;
  onClose: () => void;
  onProceedToBuy: (listing: FarmerListing, quantityKg: number) => void;
  onAddToCart?: (listing: FarmerListing, quantityKg: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  listing,
  onClose,
  onProceedToBuy,
  onAddToCart,
}) => {
  if (!listing) return null;

  const defaultQty = Math.min(10, Math.max(1, listing.availableStockKg));
  const [quantity, setQuantity] = useState<number>(defaultQty);

  const maxQty = listing.availableStockKg;
  const totalPrice = quantity * listing.pricePerKg;

  const handleQuantityChange = (val: number) => {
    if (isNaN(val)) return;
    const clamped = Math.max(1, Math.min(maxQty, Math.floor(val)));
    setQuantity(clamped);
  };

  const presetAmounts = [5, 10, 20, 50].filter((amt) => amt <= maxQty);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-2xl bg-white dark:bg-stone-900 rounded-3xl shadow-2xl border border-stone-200/80 dark:border-stone-800 overflow-hidden z-10 my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header Image */}
        <div className="relative h-56 w-full overflow-hidden bg-stone-100 dark:bg-stone-800">
          <img
            src={listing.imageUrl}
            alt={listing.cropName}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-md transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Trust Badge */}
          <div className="absolute top-4 left-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md bg-emerald-950/80 text-emerald-300 border border-emerald-500/30">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              {listing.listingType}
            </span>
          </div>

          {/* Crop Info on Bottom of Image */}
          <div className="absolute bottom-4 left-6 right-6 text-white">
            <p className="text-xs uppercase tracking-wider font-semibold text-emerald-300">
              Direct Farmer Listing • {listing.category}
            </p>
            <h2 className="font-serif text-3xl font-bold tracking-tight text-white mt-1">
              {listing.cropName}
            </h2>
            <p className="text-sm text-stone-200 font-medium">
              {listing.variety}
            </p>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[calc(85vh-14rem)] overflow-y-auto">
          {/* Farm Origin & Fair Pricing Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200/60 dark:border-stone-800">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500 block mb-1">
                Source Farm & Region
              </span>
              <p className="text-sm font-semibold text-stone-800 dark:text-stone-100">
                {listing.farmerDisplayName}
              </p>
              <p className="text-xs text-stone-600 dark:text-stone-400">
                {listing.farmName}
              </p>
              <div className="flex items-center gap-1 text-xs text-stone-500 dark:text-stone-400 mt-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>{listing.generalLocation}</span>
              </div>
            </div>

            <div className="sm:text-right flex flex-col justify-center sm:border-l sm:border-stone-200/60 sm:dark:border-stone-800 sm:pl-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500 block mb-1">
                Direct Farm Price
              </span>
              <div className="font-serif text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                ₹{listing.pricePerKg}
                <span className="text-sm font-sans font-normal text-stone-500 dark:text-stone-400"> / kg</span>
              </div>
              <span className="text-xs text-stone-500 dark:text-stone-400">
                {listing.availableStockKg} kg available in batch
              </span>
            </div>
          </div>

          {/* Harvest & Quality Note with Uncertainty Awareness */}
          <div className="rounded-2xl p-4 bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/40">
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-emerald-900 dark:text-emerald-200">
                    {listing.harvestReadiness}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-200/60 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300">
                    {listing.harvestConfidence}% Confidence
                  </span>
                </div>
                <p className="text-stone-600 dark:text-stone-300 leading-relaxed">
                  {listing.uncertaintyNote}
                </p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500 mb-2">
              Produce Details
            </h4>
            <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
              {listing.description}
            </p>
          </div>

          {/* Quantity Selector */}
          <div className="pt-2 border-t border-stone-200/70 dark:border-stone-800/70">
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-2">
                <Scale className="w-4 h-4 text-emerald-600" />
                Select Order Quantity (Kilograms)
              </label>
              <span className="text-xs text-stone-500 dark:text-stone-400">
                Max available: {maxQty} kg
              </span>
            </div>

            {/* Stepper + Quick presets */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center border border-stone-300 dark:border-stone-700 rounded-xl overflow-hidden bg-stone-50 dark:bg-stone-800">
                <button
                  type="button"
                  onClick={() => handleQuantityChange(quantity - 5)}
                  disabled={quantity <= 1}
                  className="px-3.5 py-2 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700 disabled:opacity-40 transition-colors font-bold"
                >
                  -
                </button>
                <input
                  type="number"
                  min="1"
                  max={maxQty}
                  value={quantity}
                  onChange={(e) => handleQuantityChange(parseInt(e.target.value))}
                  className="w-16 text-center py-2 bg-transparent text-sm font-bold text-stone-900 dark:text-stone-100 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleQuantityChange(quantity + 5)}
                  disabled={quantity >= maxQty}
                  className="px-3.5 py-2 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700 disabled:opacity-40 transition-colors font-bold"
                >
                  +
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {presetAmounts.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => handleQuantityChange(amt)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      quantity === amt
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
                    }`}
                  >
                    {amt} kg
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Privacy & Direct Logistics Note */}
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-stone-100 dark:bg-stone-800/60 text-stone-600 dark:text-stone-400 text-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <span>
              <strong>Farmer Privacy Protected:</strong> Private contact numbers and GPS coordinates are kept confidential. Direct harvest logistics and delivery are managed via KisanAI dispatch.
            </span>
          </div>
        </div>

        {/* Footer with Total and CTA */}
        <div className="p-6 bg-stone-50 dark:bg-stone-800/70 border-t border-stone-200/80 dark:border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <div className="text-xs text-stone-500 dark:text-stone-400">Total Payable:</div>
            <div className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">
              ₹{totalPrice}
              <span className="text-xs font-sans font-normal text-stone-500 dark:text-stone-400">
                {' '}for {quantity} kg (₹{listing.pricePerKg}/kg)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-xs font-semibold text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              Cancel
            </button>
            {onAddToCart && (
              <button
                type="button"
                onClick={() => {
                  onAddToCart(listing, quantity);
                  onClose();
                }}
                className="px-4 py-2.5 rounded-xl border border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Basket</span>
              </button>
            )}
            <button
              onClick={() => onProceedToBuy(listing, quantity)}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-sm hover:shadow-emerald-600/25 active:scale-[0.99] transition-all"
            >
              Buy Now ({quantity} kg)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
