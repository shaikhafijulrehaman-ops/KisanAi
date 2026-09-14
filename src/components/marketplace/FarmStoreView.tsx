import React, { useState } from 'react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { FarmerListing } from '../../types';
import { ProductCard } from './ProductCard';
import { ProductDetailModal } from './ProductDetailModal';
import { PurchaseModal } from './PurchaseModal';
import { CartDrawerModal } from './CartDrawerModal';
import { CustomerAuthModal } from './CustomerAuthModal';
import {
  ShoppingBag,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Leaf,
  Clock,
  User,
  X,
} from 'lucide-react';

interface FarmStoreViewProps {
  onNavigateToFarmerView: () => void;
}

export const FarmStoreView: React.FC<FarmStoreViewProps> = ({ onNavigateToFarmerView }) => {
  const {
    storeListings,
    recentOrders,
    purchaseProduce,
    customerUser,
    cartCount,
    addToCart,
  } = useMarketplace();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeDetailListing, setActiveDetailListing] = useState<FarmerListing | null>(null);
  const [purchaseTarget, setPurchaseTarget] = useState<{
    listing: FarmerListing;
    quantityKg: number;
  } | null>(null);
  const [showOrderHistory, setShowOrderHistory] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const categories = ['All', 'Vegetables', 'Legumes', 'Leafy Greens'];

  const filteredListings = storeListings.filter((listing) => {
    if (selectedCategory === 'All') return true;
    return listing.category === selectedCategory;
  });

  const handleSelectProduct = (listing: FarmerListing) => {
    setActiveDetailListing(listing);
  };

  const handleProceedToBuy = (listing: FarmerListing, quantityKg: number) => {
    setActiveDetailListing(null);
    setPurchaseTarget({ listing, quantityKg });
  };

  const handleAddToCart = (listing: FarmerListing, quantityKg: number) => {
    const res = addToCart(listing, quantityKg);
    if (res.success) {
      setToastMessage(`Added ${quantityKg} kg ${listing.cropName} to basket.`);
      setTimeout(() => setToastMessage(null), 2500);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-800 dark:text-stone-200">
      
      {/* Role Switcher Top Strip */}
      <div className="bg-emerald-950 text-white border-b border-emerald-900 text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>
              <strong>Customer Store View:</strong> You are browsing direct farm-fresh batches with zero middlemen.
            </span>
          </div>
          <button
            type="button"
            onClick={onNavigateToFarmerView}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white font-medium transition-colors border border-white/15 text-[11px]"
          >
            <span>Switch to Farmer Portal (My Farm)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Customer Store Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-stone-900/90 backdrop-blur-md border-b border-stone-200 dark:border-stone-800 px-4 sm:px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Logo & Category Breadcrumb */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="font-serif text-xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
                KisanAI Store
              </span>
            </div>
            <span className="text-xs text-stone-400 font-mono hidden md:inline">
              / Direct Farm Produce
            </span>
          </div>

          {/* Right Action Bar: Customer Profile, Cart, Orders */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setIsAuthOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-800/80 text-stone-700 dark:text-stone-300 text-xs font-medium hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors"
            >
              <User className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden sm:inline">{customerUser.name || 'Customer Profile'}</span>
            </button>

            {recentOrders.length > 0 && (
              <button
                type="button"
                onClick={() => setShowOrderHistory(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-800/80 text-stone-700 dark:text-stone-300 text-xs font-medium hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors"
              >
                <Clock className="w-3.5 h-3.5 text-purple-600" />
                <span className="hidden sm:inline">Orders</span>
                <span className="font-mono text-[11px] font-bold text-purple-600">
                  ({recentOrders.length})
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-all active:scale-95 relative"
              aria-label="View shopping basket"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Basket</span>
              {cartCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-white text-emerald-800 font-mono font-bold text-[11px]">
                  {cartCount} kg
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Store Hero Banner */}
      <div className="relative overflow-hidden bg-gradient-to-b from-stone-900 via-stone-900 to-stone-950 text-white py-12 px-4 sm:px-6 lg:px-8 border-b border-stone-800">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
              <Leaf className="w-3.5 h-3.5" />
              Permission-First Farm Direct
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
              Fresh Produce, Directly From Verified Farms.
            </h1>
            <p className="text-stone-300 text-xs sm:text-sm leading-relaxed max-w-2xl font-light">
              Every batch is scheduled upon real harvest readiness. Farmers list their produce voluntarily with zero intermediary deductions, ensuring peak freshness and honest prices.
            </p>
          </div>

          {/* Value Props Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mt-8 pt-8 border-t border-stone-800/80">
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/5 backdrop-blur-sm">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
              <div className="text-xs">
                <span className="font-semibold text-white block">Farmer Privacy Protected</span>
                <span className="text-stone-400">Only general region shown; zero contact exposure</span>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/5 backdrop-blur-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <div className="text-xs">
                <span className="font-semibold text-white block">Transparent Honest Labeling</span>
                <span className="text-stone-400">Authentic "Farm Fresh / Farmer Listed" trust badge</span>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/5 backdrop-blur-sm">
              <Sparkles className="w-5 h-5 text-emerald-400 shrink-0" />
              <div className="text-xs">
                <span className="font-semibold text-white block">Harvest Synchronized</span>
                <span className="text-stone-400">Orders immediately deduct live inventory</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl bg-stone-900 text-white text-xs font-semibold shadow-2xl border border-emerald-500/40 flex items-center gap-2.5 animate-in slide-in-from-bottom-5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-stone-800">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-stone-100 dark:bg-stone-900 text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="text-xs text-stone-500 dark:text-stone-400">
            Showing <strong className="text-stone-800 dark:text-stone-200">{filteredListings.length}</strong> available batches
          </div>
        </div>

        {/* Produce Grid */}
        {filteredListings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map((listing) => (
              <ProductCard
                key={listing.id}
                listing={listing}
                onSelect={handleSelectProduct}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-8 space-y-3">
            <ShoppingBag className="w-10 h-10 text-stone-400 mx-auto" />
            <h3 className="font-serif text-lg font-bold text-stone-800 dark:text-stone-200">
              No produce currently listed in this category
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 max-w-md mx-auto">
              Produce only appears when participating farmers give explicit permission upon harvest readiness.
            </p>
          </div>
        )}
      </main>

      {/* Product Detail Modal */}
      <ProductDetailModal
        listing={activeDetailListing}
        onClose={() => setActiveDetailListing(null)}
        onProceedToBuy={handleProceedToBuy}
        onAddToCart={handleAddToCart}
      />

      {/* Purchase Modal */}
      {purchaseTarget && (
        <PurchaseModal
          listing={purchaseTarget.listing}
          quantityKg={purchaseTarget.quantityKg}
          onClose={() => setPurchaseTarget(null)}
          onConfirmPurchase={purchaseProduce}
        />
      )}

      {/* Cart Drawer Modal */}
      <CartDrawerModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onOpenAuth={() => {
          setIsCartOpen(false);
          setIsAuthOpen(true);
        }}
      />

      {/* Customer Auth / Profile Modal */}
      <CustomerAuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

      {/* Recent Orders Modal */}
      {showOrderHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div
            className="fixed inset-0"
            onClick={() => setShowOrderHistory(false)}
          />
          <div className="relative w-full max-w-lg bg-white dark:bg-stone-900 rounded-3xl shadow-2xl border border-stone-200 dark:border-stone-800 p-6 z-10 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
              <h3 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                <Clock className="w-5 h-5 text-emerald-600" />
                Recent Farm Orders
              </h3>
              <button
                type="button"
                onClick={() => setShowOrderHistory(false)}
                className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 p-1 rounded-lg"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto">
              {recentOrders.map((order) => (
                <div
                  key={order.orderId}
                  className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200/70 dark:border-stone-800 text-xs space-y-1.5"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                      {order.orderId}
                    </span>
                    <span className="text-[11px] text-stone-500 dark:text-stone-400">
                      {order.orderedAt}
                    </span>
                  </div>
                  <div className="font-semibold text-stone-800 dark:text-stone-200 text-sm">
                    {order.cropName} — {order.quantityKg} kg
                  </div>
                  <div className="text-stone-500 dark:text-stone-400 text-[11px]">
                    Farmer: {order.farmerSource}
                  </div>
                  <div className="flex justify-between pt-1 border-t border-stone-200 dark:border-stone-700/60 font-semibold">
                    <span>Total Paid:</span>
                    <span className="text-emerald-700 dark:text-emerald-400">₹{order.totalAmount}</span>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowOrderHistory(false)}
              className="w-full py-2.5 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 font-semibold text-xs hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
