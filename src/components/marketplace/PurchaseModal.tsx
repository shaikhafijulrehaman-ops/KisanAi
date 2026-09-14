import React, { useState } from 'react';
import { FarmerListing, CustomerOrder } from '../../types';
import { CheckCircle2, ShieldCheck, Truck, X, ArrowRight, Sparkles } from 'lucide-react';

interface PurchaseModalProps {
  listing: FarmerListing;
  quantityKg: number;
  onClose: () => void;
  onConfirmPurchase: (listingId: string, quantity: number) => { success: boolean; order?: CustomerOrder; error?: string };
}

export const PurchaseModal: React.FC<PurchaseModalProps> = ({
  listing,
  quantityKg,
  onClose,
  onConfirmPurchase,
}) => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [orderReceipt, setOrderReceipt] = useState<CustomerOrder | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState('Ananya Rao');
  const [deliveryAddress, setDeliveryAddress] = useState('Flat 402, Green Meadows, Bengaluru Urban');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'upi'>('upi');

  const totalAmount = quantityKg * listing.pricePerKg;

  const handlePlaceOrder = () => {
    setErrorMessage(null);
    const result = onConfirmPurchase(listing.id, quantityKg);
    if (result.success && result.order) {
      setOrderReceipt(result.order);
      setIsSubmitted(true);
    } else {
      setErrorMessage(result.error || 'Failed to place order. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-stone-900/65 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg bg-white dark:bg-stone-900 rounded-3xl shadow-2xl border border-stone-200/80 dark:border-stone-800 overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
        {!isSubmitted ? (
          <>
            {/* Header */}
            <div className="p-6 border-b border-stone-200/70 dark:border-stone-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100">
                    Confirm Farm Purchase
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    Direct harvest dispatch to your door
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-5">
              {/* Order Summary Box */}
              <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200/70 dark:border-stone-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-stone-500 dark:text-stone-400">Produce:</span>
                  <span className="text-sm font-semibold text-stone-800 dark:text-stone-100">
                    {listing.cropName} ({listing.variety})
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-stone-500 dark:text-stone-400">Quantity:</span>
                  <span className="text-sm font-semibold text-stone-800 dark:text-stone-100">
                    {quantityKg} kg
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-stone-500 dark:text-stone-400">Farmer & Origin:</span>
                  <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    {listing.farmerDisplayName} • {listing.generalLocation}
                  </span>
                </div>
                <div className="pt-2 border-t border-stone-200 dark:border-stone-700/60 flex items-center justify-between">
                  <span className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                    Total Amount Payable:
                  </span>
                  <span className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100">
                    ₹{totalAmount}
                  </span>
                </div>
              </div>

              {/* Delivery info fields */}
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    Customer Name:
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-800 dark:text-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    Delivery Address:
                  </label>
                  <input
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-800 dark:text-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                  />
                </div>

                {/* Simulated Payment Mode */}
                <div>
                  <label className="block font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                    Payment Method (Simulated Demo):
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('upi')}
                      className={`p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all ${
                        paymentMethod === 'upi'
                          ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                          : 'border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/40 text-stone-600 dark:text-stone-400'
                      }`}
                    >
                      <div className={`w-3 h-3 rounded-full border ${paymentMethod === 'upi' ? 'border-emerald-600 bg-emerald-600' : 'border-stone-400'}`} />
                      <span className="font-medium text-[11px]">Instant UPI / NetBanking</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cod')}
                      className={`p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all ${
                        paymentMethod === 'cod'
                          ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                          : 'border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/40 text-stone-600 dark:text-stone-400'
                      }`}
                    >
                      <div className={`w-3 h-3 rounded-full border ${paymentMethod === 'cod' ? 'border-emerald-600 bg-emerald-600' : 'border-stone-400'}`} />
                      <span className="font-medium text-[11px]">Pay on Delivery</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Error if any */}
              {errorMessage && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs">
                  {errorMessage}
                </div>
              )}

              {/* Trust disclaimer */}
              <div className="p-3 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-500/20 flex items-start gap-2 text-xs text-stone-600 dark:text-stone-400">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Guaranteed Farm Direct:</strong> Produce is picked fresh upon confirmed batch booking. Farmer gets 100% fair payout without intermediary commission cuts.
                </span>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 bg-stone-50 dark:bg-stone-800/70 border-t border-stone-200/80 dark:border-stone-800 flex items-center justify-end gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-xs font-semibold text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handlePlaceOrder}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-2 shadow-sm hover:shadow-emerald-600/20 active:scale-[0.99] transition-all"
              >
                Confirm & Pay ₹{totalAmount}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </>
        ) : (
          /* Success Receipt State */
          <div className="p-8 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto animate-in zoom-in-50 duration-300">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                Order Confirmed
              </span>
              <h3 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">
                Produce Successfully Ordered!
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                Order ID: <span className="font-mono font-bold text-stone-700 dark:text-stone-300">{orderReceipt?.orderId}</span>
              </p>
            </div>

            {/* Receipt Summary */}
            <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200/80 dark:border-stone-800 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-stone-500 dark:text-stone-400">Item:</span>
                <span className="font-semibold text-stone-800 dark:text-stone-200">{orderReceipt?.cropName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500 dark:text-stone-400">Batch Quantity:</span>
                <span className="font-semibold text-stone-800 dark:text-stone-200">{orderReceipt?.quantityKg} kg</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500 dark:text-stone-400">Source:</span>
                <span className="font-medium text-emerald-600 dark:text-emerald-400">{orderReceipt?.farmerSource}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500 dark:text-stone-400">Delivery To:</span>
                <span className="font-medium text-stone-700 dark:text-stone-300">{customerName}</span>
              </div>
              <div className="pt-2 border-t border-stone-200 dark:border-stone-700/60 flex justify-between font-bold text-sm">
                <span>Amount Paid:</span>
                <span className="text-emerald-700 dark:text-emerald-400">₹{orderReceipt?.totalAmount}</span>
              </div>
            </div>

            <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-relaxed">
              The farmer's inventory has been updated in real-time. A notification has been logged to the farm's decision ledger.
            </p>

            <button
              onClick={onClose}
              className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-all"
            >
              Done & Return to Store
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
