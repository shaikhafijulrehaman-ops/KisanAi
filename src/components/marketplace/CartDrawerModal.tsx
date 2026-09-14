import React, { useState } from 'react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { CustomerOrder } from '../../types';
import {
  X,
  ShoppingBag,
  Trash2,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  Truck,
  Plus,
  Minus,
} from 'lucide-react';

interface CartDrawerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAuth: () => void;
}

export const CartDrawerModal: React.FC<CartDrawerModalProps> = ({
  isOpen,
  onClose,
  onOpenAuth,
}) => {
  const {
    cart,
    cartCount,
    cartTotal,
    customerUser,
    removeFromCart,
    updateCartQuantity,
    checkoutCart,
  } = useMarketplace();

  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [confirmedOrders, setConfirmedOrders] = useState<CustomerOrder[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const res = checkoutCart({
      name: customerUser.name || 'Customer',
      phone: customerUser.phone || '+91 98765 43210',
      address: customerUser.address || 'Delivery Address',
      area: customerUser.deliveryArea || 'Local Region',
    });

    if (res.success && res.orders) {
      setConfirmedOrders(res.orders);
      setCheckoutStep('confirmed');
    } else {
      setErrorMessage(res.error || 'Failed to place order.');
    }
  };

  const handleCloseAll = () => {
    setCheckoutStep('cart');
    setConfirmedOrders([]);
    setErrorMessage(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-black/60 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      <div className="w-full max-w-md h-full bg-white dark:bg-stone-900 border-l border-stone-200 dark:border-stone-800 shadow-2xl flex flex-col justify-between overflow-hidden">
        
        {/* Top Header */}
        <div className="p-4 sm:p-5 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h2 id="cart-drawer-title" className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">
                Your Produce Basket
              </h2>
              <span className="text-xs text-stone-500 dark:text-stone-400">
                {cart.length} unique produce {cart.length === 1 ? 'batch' : 'batches'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCloseAll}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Center Body */}
        <div className="p-4 sm:p-5 flex-1 overflow-y-auto space-y-4 text-xs font-ui">
          {checkoutStep === 'confirmed' ? (
            <div className="py-8 text-center space-y-4 animate-fade-in">
              <div className="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-600 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100">
                  Order Confirmed!
                </h3>
                <p className="text-stone-500 dark:text-stone-400 max-w-xs mx-auto text-xs">
                  Your purchase has been routed directly to the farm. Live stock has been synchronized.
                </p>
              </div>

              <div className="space-y-2 text-left bg-stone-50 dark:bg-stone-800/60 p-4 rounded-2xl border border-stone-200/80 dark:border-stone-800">
                <div className="text-[11px] font-mono uppercase text-stone-400">
                  Confirmed Batches:
                </div>
                {confirmedOrders.map((o) => (
                  <div key={o.orderId} className="flex justify-between items-center py-1 border-b border-stone-200/50 dark:border-stone-700/50 last:border-0">
                    <div>
                      <span className="font-semibold text-stone-800 dark:text-stone-200">
                        {o.cropName} ({o.quantityKg} kg)
                      </span>
                      <div className="text-[10px] text-stone-400 font-mono">
                        {o.orderId} · {o.farmerSource}
                      </div>
                    </div>
                    <span className="font-mono font-bold text-emerald-600">
                      ₹{o.totalAmount}
                    </span>
                  </div>
                ))}
              </div>

              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-left space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-300">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Farmer Paid Directly</span>
                </div>
                <p className="text-[11px] text-emerald-800 dark:text-emerald-200 leading-relaxed">
                  Zero intermediary deductions. The farmer's "My Sales" ledger has registered this transaction.
                </p>
              </div>
            </div>
          ) : checkoutStep === 'checkout' ? (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center justify-between pb-2 border-b border-stone-200 dark:border-stone-800">
                <h3 className="font-semibold text-stone-900 dark:text-stone-100">
                  Confirm Delivery Details
                </h3>
                <button
                  type="button"
                  onClick={() => setCheckoutStep('cart')}
                  className="text-emerald-600 hover:underline text-[11px]"
                >
                  Back to Cart
                </button>
              </div>

              <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-800 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-stone-500">Deliver To:</span>
                  <span className="font-semibold text-stone-800 dark:text-stone-200">
                    {customerUser.name || 'Ananya Sharma'}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-stone-500">Phone:</span>
                  <span className="font-mono text-stone-800 dark:text-stone-200">
                    {customerUser.phone || '+91 98765 43210'}
                  </span>
                </div>
                <div className="text-xs pt-1 border-t border-stone-200/60 dark:border-stone-700/60 text-stone-600 dark:text-stone-300">
                  {customerUser.address}, {customerUser.deliveryArea}
                </div>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="text-[11px] text-emerald-600 hover:underline block pt-1"
                >
                  Edit address / phone
                </button>
              </div>

              {/* Order Items Summary */}
              <div className="space-y-2">
                <div className="text-[11px] font-mono uppercase text-stone-400">
                  Cart Items ({cartCount} kg):
                </div>
                {cart.map((item) => (
                  <div key={item.listing.id} className="flex justify-between items-center py-1.5 border-b border-stone-100 dark:border-stone-800">
                    <div>
                      <span className="font-semibold text-stone-800 dark:text-stone-200">
                        {item.listing.cropName}
                      </span>
                      <div className="text-[11px] text-stone-400">
                        {item.quantityKg} kg × ₹{item.listing.pricePerKg}
                      </div>
                    </div>
                    <span className="font-mono font-bold text-stone-900 dark:text-stone-100">
                      ₹{item.quantityKg * item.listing.pricePerKg}
                    </span>
                  </div>
                ))}
              </div>

              {errorMessage && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs">
                  {errorMessage}
                </div>
              )}
            </div>
          ) : cart.length > 0 ? (
            <div className="space-y-3">
              {cart.map((item) => (
                <div
                  key={item.listing.id}
                  className="p-3.5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/40 flex items-start gap-3"
                >
                  <img
                    src={item.listing.imageUrl}
                    alt={item.listing.cropName}
                    className="w-14 h-14 rounded-xl object-cover shrink-0 border border-stone-200 dark:border-stone-700"
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex justify-between items-start">
                      <h4 className="font-semibold text-stone-900 dark:text-stone-100 truncate">
                        {item.listing.cropName}
                      </h4>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.listing.id)}
                        className="text-stone-400 hover:text-rose-500 p-1"
                        title="Remove from cart"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                      {item.listing.farmerDisplayName} · {item.listing.generalLocation}
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-2 bg-white dark:bg-stone-900 px-2 py-0.5 rounded-lg border border-stone-200 dark:border-stone-700">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.listing.id, item.quantityKg - 5)}
                          className="text-stone-500 hover:text-stone-900 dark:hover:text-stone-100"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-mono font-bold text-stone-800 dark:text-stone-200 text-xs">
                          {item.quantityKg} kg
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.listing.id, item.quantityKg + 5)}
                          className="text-stone-500 hover:text-stone-900 dark:hover:text-stone-100"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="font-mono font-bold text-stone-900 dark:text-stone-100 text-sm">
                        ₹{item.quantityKg * item.listing.pricePerKg}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-500/20 text-emerald-800 dark:text-emerald-200 flex items-center gap-2 text-xs">
                <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Zero middleman commission. Direct farm packaging.</span>
              </div>
            </div>
          ) : (
            <div className="py-16 text-center space-y-3">
              <ShoppingBag className="w-10 h-10 text-stone-300 dark:text-stone-600 mx-auto" />
              <div className="font-serif font-bold text-stone-700 dark:text-stone-300">
                Your basket is empty
              </div>
              <p className="text-xs text-stone-400 max-w-xs mx-auto">
                Browse available fresh farm batches in the KisanAI Store and add direct produce to your order.
              </p>
            </div>
          )}
        </div>

        {/* Bottom Checkout Actions */}
        <div className="p-4 sm:p-5 border-t border-stone-100 dark:border-stone-800 bg-stone-50 dark:bg-stone-900/90 space-y-3 shrink-0 text-xs font-ui">
          {checkoutStep === 'confirmed' ? (
            <button
              type="button"
              onClick={handleCloseAll}
              className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all"
            >
              Continue Browsing Farm Store
            </button>
          ) : checkoutStep === 'checkout' ? (
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm font-semibold">
                <span>Total Amount to Pay:</span>
                <span className="font-mono font-bold text-emerald-600 text-base">
                  ₹{cartTotal}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99]"
              >
                <span>Confirm Purchase & Sync Farm Stock</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="space-y-1 border-b border-stone-200 dark:border-stone-800 pb-2">
                <div className="flex justify-between text-stone-500">
                  <span>Subtotal ({cartCount} kg):</span>
                  <span className="font-mono text-stone-800 dark:text-stone-200">₹{cartTotal}</span>
                </div>
                <div className="flex justify-between text-stone-500">
                  <span>Farm Dispatch Handling:</span>
                  <span className="font-mono text-emerald-600 font-semibold">FREE</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-stone-900 dark:text-stone-100 pt-1">
                  <span>Total:</span>
                  <span className="font-mono text-emerald-600">₹{cartTotal}</span>
                </div>
              </div>

              <button
                type="button"
                disabled={cart.length === 0}
                onClick={() => setCheckoutStep('checkout')}
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-stone-300 dark:disabled:bg-stone-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99]"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
