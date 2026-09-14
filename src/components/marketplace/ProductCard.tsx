import React from 'react';
import { FarmerListing } from '../../types';
import { MapPin, CheckCircle2, AlertCircle, ShoppingBag } from 'lucide-react';

interface ProductCardProps {
  listing: FarmerListing;
  onSelect: (listing: FarmerListing) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ listing, onSelect }) => {
  const isAvailable = listing.status === 'LISTED' && listing.availableStockKg > 0;
  const isSoldOut = listing.status === 'SOLD_OUT' || listing.availableStockKg <= 0;
  const isPaused = listing.status === 'PAUSED';

  return (
    <div
      className={`group relative flex flex-col rounded-2xl border transition-all duration-300 overflow-hidden bg-white/70 dark:bg-stone-900/70 backdrop-blur-md hover:shadow-xl hover:border-emerald-500/40 ${
        isSoldOut ? 'opacity-70 border-stone-200 dark:border-stone-800' : 'border-stone-200/80 dark:border-stone-800/80'
      }`}
    >
      {/* Produce Image with Trust Badge */}
      <div className="relative h-48 w-full overflow-hidden bg-stone-100 dark:bg-stone-800">
        <img
          src={listing.imageUrl}
          alt={listing.cropName}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          {/* Trust Badge - Farm Fresh / Farmer Listed */}
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-md bg-emerald-950/80 text-emerald-200 border border-emerald-500/30 shadow-sm">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            {listing.listingType}
          </span>

          {/* Status Badge */}
          {isSoldOut && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-600/90 text-white backdrop-blur-md shadow-sm">
              Sold Out
            </span>
          )}
          {isPaused && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-600/90 text-white backdrop-blur-md shadow-sm">
              Paused
            </span>
          )}
          {isAvailable && (
            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-stone-900/60 text-white backdrop-blur-md border border-white/10">
              {listing.category}
            </span>
          )}
        </div>

        {/* Farmer Attribution Banner on image bottom */}
        <div className="absolute bottom-2.5 left-3 right-3 text-white">
          <p className="text-xs font-medium text-stone-200 truncate">
            {listing.farmerDisplayName} • <span className="text-stone-300">{listing.farmName}</span>
          </p>
          <div className="flex items-center gap-1 text-[11px] text-stone-300 truncate">
            <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
            <span>{listing.generalLocation}</span>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div>
            <h3 className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
              {listing.cropName}
            </h3>
            <p className="text-xs font-medium text-stone-500 dark:text-stone-400">
              {listing.variety}
            </p>
          </div>
          <div className="text-right">
            <div className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100">
              ₹{listing.pricePerKg}
              <span className="text-xs font-normal text-stone-500 dark:text-stone-400"> / kg</span>
            </div>
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
              Direct Farm Price
            </p>
          </div>
        </div>

        <p className="text-xs text-stone-600 dark:text-stone-400 line-clamp-2 mb-4 leading-relaxed">
          {listing.description}
        </p>

        {/* Stock & Confidence Metric */}
        <div className="mt-auto pt-3 border-t border-stone-200/70 dark:border-stone-800/70 flex items-center justify-between text-xs">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-semibold tracking-wider text-stone-400 dark:text-stone-500">
              Available Stock
            </span>
            <span className={`font-semibold ${isSoldOut ? 'text-rose-500' : 'text-stone-800 dark:text-stone-200'}`}>
              {listing.availableStockKg} kg
            </span>
          </div>

          <div className="flex flex-col text-right">
            <span className="text-[10px] uppercase font-semibold tracking-wider text-stone-400 dark:text-stone-500">
              Harvest Readiness
            </span>
            <span className="font-medium text-emerald-600 dark:text-emerald-400">
              {listing.harvestConfidence}% Confidence
            </span>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-4">
          <button
            onClick={() => onSelect(listing)}
            disabled={isSoldOut || isPaused}
            className={`w-full py-2.5 px-4 rounded-xl text-xs font-medium flex items-center justify-center gap-2 transition-all ${
              isSoldOut
                ? 'bg-stone-100 dark:bg-stone-800 text-stone-400 cursor-not-allowed border border-stone-200 dark:border-stone-700'
                : isPaused
                ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50 cursor-not-allowed'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm hover:shadow-emerald-600/20 active:scale-[0.99]'
            }`}
          >
            {isSoldOut ? (
              <>
                <AlertCircle className="w-3.5 h-3.5" />
                Produce Sold Out
              </>
            ) : isPaused ? (
              <>
                <AlertCircle className="w-3.5 h-3.5" />
                Temporarily Paused
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                Buy Direct from Farm
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
