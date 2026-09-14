import React, { useState } from 'react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { FarmProfile } from '../../types';
import {
  ShoppingBag,
  TrendingUp,
  Package,
  CheckCircle2,
  PauseCircle,
  PlayCircle,
  Clock,
  ShieldCheck,
  Tag,
  Store,
  ExternalLink,
} from 'lucide-react';

interface MySalesSectionProps {
  profile: FarmProfile;
  onOpenSellModal?: () => void;
  onNavigateToStore?: () => void;
}

export const MySalesSection: React.FC<MySalesSectionProps> = ({
  profile,
  onOpenSellModal,
  onNavigateToStore,
}) => {
  const {
    farmerListing,
    recentOrders,
    pauseListing,
    resumeListing,
    updateListingPrice,
  } = useMarketplace();

  const [isEditingPrice, setIsEditingPrice] = useState(false);
  const [newPrice, setNewPrice] = useState<number>(farmerListing.pricePerKg);

  const farmerOrders = recentOrders.filter(
    (order) => order.listingId === farmerListing.id
  );

  const totalRevenue = farmerListing.soldStockKg * farmerListing.pricePerKg;

  const handleSavePrice = () => {
    if (newPrice > 0) {
      updateListingPrice(newPrice);
      setIsEditingPrice(false);
    }
  };

  return (
    <div className="space-y-6" role="region" aria-label="Farmer Sales & Inventory">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-border-subtle pb-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono uppercase tracking-widest text-brand font-semibold">
              Live Commerce Ledger
            </span>
            <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 font-semibold">
              Sync Active
            </span>
          </div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-text-primary tracking-tight">
            My Sales & Produce Inventory
          </h2>
          <p className="text-xs sm:text-sm text-text-secondary font-ui leading-relaxed">
            Monitor direct customer purchases, manage available stock, and adjust pricing with zero middlemen.
          </p>
        </div>

        {onNavigateToStore && (
          <button
            type="button"
            onClick={onNavigateToStore}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-subtle hover:border-brand/40 bg-surface-1 text-xs font-ui text-text-secondary hover:text-text-primary transition-colors shrink-0"
          >
            <Store className="w-3.5 h-3.5 text-brand" />
            <span>Open Customer Store</span>
            <ExternalLink className="w-3 h-3 text-text-muted" />
          </button>
        )}
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-surface-1 border border-border-subtle space-y-1.5">
          <div className="flex items-center justify-between text-text-muted">
            <span className="text-xs font-ui font-medium">Listed Crop</span>
            <Package className="w-4 h-4 text-brand" />
          </div>
          <div className="text-lg sm:text-xl font-bold font-ui text-text-primary truncate">
            {farmerListing.cropName}
          </div>
          <div className="text-[11px] font-mono text-text-muted truncate">
            {farmerListing.variety} • {profile.farm.area} {profile.farm.areaUnit}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-surface-1 border border-border-subtle space-y-1.5">
          <div className="flex items-center justify-between text-text-muted">
            <span className="text-xs font-ui font-medium">Available Stock</span>
            <Tag className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-lg sm:text-xl font-bold font-mono text-text-primary">
            {farmerListing.availableStockKg} <span className="text-xs font-normal text-text-muted">kg</span>
          </div>
          <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
            {farmerListing.status === 'LISTED' ? 'Active in Store' : farmerListing.status}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-surface-1 border border-border-subtle space-y-1.5">
          <div className="flex items-center justify-between text-text-muted">
            <span className="text-xs font-ui font-medium">Total Sold</span>
            <TrendingUp className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-lg sm:text-xl font-bold font-mono text-text-primary">
            {farmerListing.soldStockKg} <span className="text-xs font-normal text-text-muted">kg</span>
          </div>
          <div className="text-[11px] font-mono text-text-muted">
            {farmerOrders.length} order{farmerOrders.length === 1 ? '' : 's'} fulfilled
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-surface-1 border border-border-subtle space-y-1.5">
          <div className="flex items-center justify-between text-text-muted">
            <span className="text-xs font-ui font-medium">Direct Revenue</span>
            <ShoppingBag className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-lg sm:text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
            ₹{totalRevenue}
          </div>
          <div className="text-[11px] font-mono text-text-muted">
            ₹{farmerListing.pricePerKg}/kg current rate
          </div>
        </div>
      </div>

      {/* Listing Status and Management Card */}
      <div className="p-5 rounded-2xl bg-surface-1 border border-border-subtle space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border-subtle">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand/10 border border-brand/20 flex items-center justify-center text-brand">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-ui text-sm sm:text-base font-bold text-text-primary">
                  Farm Produce Listing Status
                </h3>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-semibold ${
                    farmerListing.status === 'LISTED'
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25'
                      : farmerListing.status === 'PENDING_PERMISSION'
                      ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25'
                      : 'bg-stone-500/10 text-stone-600 dark:text-stone-400 border border-stone-500/25'
                  }`}
                >
                  {farmerListing.status}
                </span>
              </div>
              <p className="text-xs text-text-muted">
                {farmerListing.farmerPermissionGranted
                  ? 'Active with explicit farmer consent. Visible to consumers in KisanAI Farm Store.'
                  : 'Produce is NOT listed in the store. Waiting for farmer harvest permission.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {farmerListing.farmerPermissionGranted && farmerListing.status === 'LISTED' && (
              <button
                type="button"
                onClick={pauseListing}
                className="px-3 py-1.5 rounded-xl border border-border-strong bg-surface-2 hover:bg-surface-3 text-xs font-ui font-medium text-text-secondary hover:text-text-primary flex items-center gap-1.5 transition-colors"
              >
                <PauseCircle className="w-3.5 h-3.5" />
                <span>Pause Orders</span>
              </button>
            )}

            {farmerListing.farmerPermissionGranted && farmerListing.status === 'PAUSED' && (
              <button
                type="button"
                onClick={resumeListing}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-ui font-medium flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <PlayCircle className="w-3.5 h-3.5" />
                <span>Resume Orders</span>
              </button>
            )}

            {!farmerListing.farmerPermissionGranted && onOpenSellModal && (
              <button
                type="button"
                onClick={onOpenSellModal}
                className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-text-inverse text-xs font-ui font-bold shadow-sm transition-all"
              >
                Review & Give Permission
              </button>
            )}
          </div>
        </div>

        {/* Price Adjustment Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="text-text-secondary font-ui">
            Current Farm Price:{' '}
            <strong className="text-text-primary font-mono text-sm">
              ₹{farmerListing.pricePerKg} / kg
            </strong>
          </div>

          {isEditingPrice ? (
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                value={newPrice}
                onChange={(e) => setNewPrice(Number(e.target.value))}
                className="w-20 px-2 py-1 rounded-lg border border-border-strong bg-surface-sunken font-mono text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-brand"
              />
              <span className="text-text-muted">₹/kg</span>
              <button
                type="button"
                onClick={handleSavePrice}
                className="px-2.5 py-1 rounded-lg bg-brand text-text-inverse font-semibold hover:bg-brand-hover"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setIsEditingPrice(false)}
                className="px-2 py-1 rounded-lg text-text-muted hover:text-text-primary"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setNewPrice(farmerListing.pricePerKg);
                setIsEditingPrice(true);
              }}
              className="text-brand font-medium hover:underline text-xs flex items-center gap-1 self-start sm:self-auto"
            >
              <Tag className="w-3 h-3" />
              Adjust Price per Kg
            </button>
          )}
        </div>
      </div>

      {/* Customer Orders Log Table */}
      <div className="p-5 rounded-2xl bg-surface-1 border border-border-subtle space-y-3 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-brand" />
            <h3 className="font-ui text-sm font-bold text-text-primary">
              Recent Customer Purchase Orders
            </h3>
          </div>
          <span className="text-xs font-mono text-text-muted">
            {farmerOrders.length} direct orders
          </span>
        </div>

        {farmerOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-ui">
              <thead>
                <tr className="border-b border-border-subtle text-text-muted font-mono uppercase text-[10px]">
                  <th className="py-2.5 px-3">Order ID</th>
                  <th className="py-2.5 px-3">Quantity</th>
                  <th className="py-2.5 px-3">Rate</th>
                  <th className="py-2.5 px-3">Amount</th>
                  <th className="py-2.5 px-3">Customer Area</th>
                  <th className="py-2.5 px-3">Time</th>
                  <th className="py-2.5 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {farmerOrders.map((order) => (
                  <tr key={order.orderId} className="hover:bg-surface-2/40 transition-colors">
                    <td className="py-3 px-3 font-mono font-semibold text-brand">
                      {order.orderId}
                    </td>
                    <td className="py-3 px-3 font-semibold text-text-primary">
                      {order.quantityKg} kg
                    </td>
                    <td className="py-3 px-3 font-mono text-text-muted">
                      ₹{order.pricePerKg}/kg
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      ₹{order.totalAmount}
                    </td>
                    <td className="py-3 px-3 text-text-secondary truncate max-w-xs">
                      {order.customerName ? `${order.customerName} · ` : ''}
                      {order.generalLocation}
                    </td>
                    <td className="py-3 px-3 font-mono text-text-muted text-[11px]">
                      {order.orderedAt}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-semibold">
                        <CheckCircle2 className="w-3 h-3" />
                        CONFIRMED
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-8 text-center text-xs text-text-muted space-y-1.5 bg-surface-2/30 rounded-xl border border-dashed border-border-subtle">
            <Package className="w-7 h-7 mx-auto text-text-muted/60" />
            <div className="font-semibold text-text-secondary">No customer orders yet</div>
            <p className="max-w-md mx-auto text-[11px]">
              When customers place an order for your produce on the KisanAI Store, orders will appear here immediately and automatically deduct from your available stock.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
