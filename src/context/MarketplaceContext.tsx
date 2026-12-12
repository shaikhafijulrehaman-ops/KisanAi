import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { FarmerListing, CustomerOrder, CustomerUser, CartItem, FarmProfile } from '../types';

export type StoreStatus = 'NOT_LISTED' | 'ACTIVE';

interface MarketplaceContextType {
  farmerListing: FarmerListing;
  storeListings: FarmerListing[];
  recentOrders: CustomerOrder[];
  latestSaleNotification: string | null;
  customerUser: CustomerUser;
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  storeStatus: StoreStatus;
  isStoreActive: boolean;
  grantPermissionAndList: (customPrice?: number, customStock?: number) => void;
  pauseListing: () => void;
  resumeListing: () => void;
  removeListing: () => void;
  updateListingPrice: (newPrice: number) => void;
  purchaseProduce: (listingId: string, quantityKg: number) => { success: boolean; order?: CustomerOrder; error?: string };
  clearSaleNotification: () => void;
  customerLogin: (user: Partial<CustomerUser>) => void;
  customerLogout: () => void;
  addToCart: (listing: FarmerListing, quantityKg: number) => { success: boolean; message: string };
  removeFromCart: (listingId: string) => void;
  updateCartQuantity: (listingId: string, quantityKg: number) => void;
  clearCart: () => void;
  checkoutCart: (deliveryInfo: { name: string; phone: string; address: string; area: string }) => {
    success: boolean;
    orders?: CustomerOrder[];
    error?: string;
  };
  syncWithProfile: (profile: FarmProfile) => void;
}

const DEFAULT_CUSTOMER_USER: CustomerUser = {
  id: 'cust-demo-1',
  name: 'Ananya Sharma',
  phone: '+91 98765 43210',
  deliveryArea: 'Bengaluru / Tirupati Corridor',
  address: 'Flat 402, Green Meadows Apartment',
  isLoggedIn: true,
};

const createDefaultFarmerListing = (profile?: FarmProfile): FarmerListing => {
  const cropName = profile?.crop?.name?.trim() || 'Farm Produce';
  const farmerName = profile?.farmer?.name?.trim() || 'Local Farmer';
  const variety = profile?.crop?.variety?.trim() || 'Graded Fresh';
  const location = profile?.farmer?.district
    ? `${profile.farmer.district} Region, ${profile.farmer.state || 'AP'}`
    : 'Local Agricultural Region';

  return {
    id: 'listing-farmer-active',
    cropName,
    variety,
    initialStockKg: 480,
    availableStockKg: 480,
    soldStockKg: 0,
    pricePerKg: cropName.toLowerCase().includes('chilli') ? 65 : 24,
    status: 'PENDING_PERMISSION', // IMPORTANT: Never listed without explicit farmer consent
    farmerDisplayName: farmerName,
    farmName: `${farmerName}'s Farm`,
    generalLocation: location,
    listingType: 'Farm Fresh / Farmer Listed', // IMPORTANT: No uncertified claims
    harvestReadiness: 'Approaching Suitable Harvest Stage',
    harvestConfidence: 88,
    uncertaintyNote: 'Based on sowing maturity cycle and dry harvest window. Visual inspection verified by producer.',
    farmerPermissionGranted: false,
    imageUrl: cropName.toLowerCase().includes('chilli')
      ? 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?q=80&w=800&auto=format&fit=crop'
      : cropName.toLowerCase().includes('rice')
      ? 'https://images.unsplash.com/photo-1586201375761-83865001e31c?q=80&w=800&auto=format&fit=crop'
      : cropName.toLowerCase().includes('groundnut')
      ? 'https://images.unsplash.com/photo-1567892328014-a9572459a9c8?q=80&w=800&auto=format&fit=crop'
      : 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?q=80&w=800&auto=format&fit=crop',
    description: `Farm-fresh ${cropName.toLowerCase()} directly harvested and packed at the farm with zero commission deductions.`,
    category: cropName.toLowerCase().includes('groundnut') ? 'Legumes' : 'Vegetables',
  };
};

const DEMO_STORE_LISTINGS: FarmerListing[] = [
  {
    id: 'listing-demo-chilli',
    cropName: 'Green Chillies',
    variety: 'G4 Hot Hybrid',
    initialStockKg: 140,
    availableStockKg: 140,
    soldStockKg: 0,
    pricePerKg: 65,
    status: 'LISTED',
    farmerDisplayName: 'Lakshmi Narayana',
    farmName: 'Srinivasa Farms',
    generalLocation: 'Punganur Rural, AP',
    listingType: 'Farm Fresh / Farmer Listed',
    harvestReadiness: 'Fresh Harvest Ready',
    harvestConfidence: 91,
    uncertaintyNote: 'Harvested yesterday evening. Stored in ventilated crates.',
    farmerPermissionGranted: true,
    imageUrl: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?q=80&w=800&auto=format&fit=crop',
    description: 'Crisp, pungent local green chillies directly graded and packed for consumer delivery.',
    category: 'Vegetables',
  },
  {
    id: 'listing-demo-groundnut',
    cropName: 'Groundnut (Fresh Pods)',
    variety: 'Kadiri-6',
    initialStockKg: 320,
    availableStockKg: 290,
    soldStockKg: 30,
    pricePerKg: 48,
    status: 'LISTED',
    farmerDisplayName: 'Venkat Reddy',
    farmName: 'Rayalaseema Naturals',
    generalLocation: 'Kadiri Mandalam, AP',
    listingType: 'Farm Fresh / Farmer Listed',
    harvestReadiness: 'High Maturity Fresh Pods',
    harvestConfidence: 89,
    uncertaintyNote: 'Rainfed red sandy loam soil harvest.',
    farmerPermissionGranted: true,
    imageUrl: 'https://images.unsplash.com/photo-1567892328014-a9572459a9c8?q=80&w=800&auto=format&fit=crop',
    description: 'Fresh wet pods with tender sweet kernels, ideal for boiling and immediate roasting.',
    category: 'Legumes',
  },
  {
    id: 'listing-demo-spinach',
    cropName: 'Fresh Palak / Spinach',
    variety: 'All Green Desi',
    initialStockKg: 75,
    availableStockKg: 60,
    soldStockKg: 15,
    pricePerKg: 22,
    status: 'LISTED',
    farmerDisplayName: 'Anand Kumar',
    farmName: 'Green Leaf Agro',
    generalLocation: 'Madanapalle Outskirts, AP',
    listingType: 'Farm Fresh / Farmer Listed',
    harvestReadiness: 'Early Morning Cut',
    harvestConfidence: 94,
    uncertaintyNote: 'Harvested at dawn; hydro-cooled in shaded shed.',
    farmerPermissionGranted: true,
    imageUrl: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?q=80&w=800&auto=format&fit=crop',
    description: 'Tender broadleaf spinach without synthetic wash. Plucked within 24 hours of dispatch.',
    category: 'Leafy Greens',
  },
];

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(undefined);

export const MarketplaceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [farmerListing, setFarmerListing] = useState<FarmerListing>(() => {
    const saved = localStorage.getItem('kisanai_farmer_listing');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return createDefaultFarmerListing();
  });

  const [otherListings, setOtherListings] = useState<FarmerListing[]>(() => {
    const saved = localStorage.getItem('kisanai_other_listings');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return DEMO_STORE_LISTINGS;
  });

  const [recentOrders, setRecentOrders] = useState<CustomerOrder[]>(() => {
    const saved = localStorage.getItem('kisanai_customer_orders');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return [];
  });

  const [customerUser, setCustomerUser] = useState<CustomerUser>(() => {
    const saved = localStorage.getItem('kisanai_customer_user');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return DEFAULT_CUSTOMER_USER;
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('kisanai_customer_cart');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return [];
  });

  const [storeStatus, setStoreStatus] = useState<StoreStatus>(() => {
    const saved = localStorage.getItem('kisanai_store_status');
    if (saved === 'ACTIVE' || saved === 'NOT_LISTED') {
      return saved as StoreStatus;
    }
    const savedListing = localStorage.getItem('kisanai_farmer_listing');
    if (savedListing) {
      try {
        const parsed = JSON.parse(savedListing);
        if (parsed.farmerPermissionGranted && (parsed.status === 'LISTED' || parsed.status === 'PAUSED')) {
          return 'ACTIVE';
        }
      } catch (e) { /* ignore */ }
    }
    return 'NOT_LISTED';
  });

  const isStoreActive =
    storeStatus === 'ACTIVE' &&
    Boolean(farmerListing.farmerPermissionGranted) &&
    (farmerListing.status === 'LISTED' || farmerListing.status === 'PAUSED' || farmerListing.status === 'SOLD_OUT');

  const [latestSaleNotification, setLatestSaleNotification] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('kisanai_store_status', storeStatus);
  }, [storeStatus]);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('kisanai_farmer_listing', JSON.stringify(farmerListing));
  }, [farmerListing]);

  useEffect(() => {
    localStorage.setItem('kisanai_other_listings', JSON.stringify(otherListings));
  }, [otherListings]);

  useEffect(() => {
    localStorage.setItem('kisanai_customer_orders', JSON.stringify(recentOrders));
  }, [recentOrders]);

  useEffect(() => {
    localStorage.setItem('kisanai_customer_user', JSON.stringify(customerUser));
  }, [customerUser]);

  useEffect(() => {
    localStorage.setItem('kisanai_customer_cart', JSON.stringify(cart));
  }, [cart]);

  // Sync with active farmer profile changes
  const syncWithProfile = (profile: FarmProfile) => {
    if (!profile) return;
    setFarmerListing((prev) => {
      const farmerName = profile.farmer.name?.trim() || 'Farmer';
      const cropName = profile.crop.name?.trim() || 'Produce';
      const isNewCrop = prev.cropName.toLowerCase() !== cropName.toLowerCase();

      return {
        ...prev,
        cropName,
        variety: profile.crop.variety || prev.variety,
        farmerDisplayName: farmerName,
        farmName: `${farmerName}'s Farm`,
        generalLocation: `${profile.farmer.district} Region, ${profile.farmer.state || 'AP'}`,
        // If crop fundamentally changed, reset permission to ensure permission-first flow
        ...(isNewCrop
          ? {
              status: 'PENDING_PERMISSION',
              farmerPermissionGranted: false,
              availableStockKg: 480,
              initialStockKg: 480,
              soldStockKg: 0,
            }
          : {}),
      };
    });
  };

  // Farmer Action: Explicit Permission & Publishing
  const grantPermissionAndList = (customPrice?: number, customStock?: number) => {
    setStoreStatus('ACTIVE');
    localStorage.setItem('kisanai_store_status', 'ACTIVE');
    setFarmerListing((prev) => ({
      ...prev,
      status: 'LISTED',
      farmerPermissionGranted: true,
      permissionGrantedAt: new Date().toISOString(),
      pricePerKg: customPrice && customPrice > 0 ? customPrice : prev.pricePerKg,
      initialStockKg: customStock && customStock > 0 ? customStock : prev.initialStockKg,
      availableStockKg: customStock && customStock > 0 ? customStock : prev.availableStockKg,
    }));
  };

  const pauseListing = () => {
    setFarmerListing((prev) => ({
      ...prev,
      status: 'PAUSED',
    }));
  };

  const resumeListing = () => {
    setFarmerListing((prev) => ({
      ...prev,
      status: prev.availableStockKg > 0 ? 'LISTED' : 'SOLD_OUT',
    }));
  };

  const removeListing = () => {
    setStoreStatus('NOT_LISTED');
    localStorage.setItem('kisanai_store_status', 'NOT_LISTED');
    setFarmerListing((prev) => ({
      ...prev,
      status: 'REMOVED',
      farmerPermissionGranted: false,
    }));
  };

  const updateListingPrice = (newPrice: number) => {
    if (newPrice > 0) {
      setFarmerListing((prev) => ({
        ...prev,
        pricePerKg: newPrice,
      }));
    }
  };

  // Customer Management
  const customerLogin = (user: Partial<CustomerUser>) => {
    setCustomerUser((prev) => ({
      ...prev,
      ...user,
      isLoggedIn: true,
    }));
  };

  const customerLogout = () => {
    setCustomerUser((prev) => ({
      ...prev,
      isLoggedIn: false,
    }));
  };

  // Cart Management
  const addToCart = (listing: FarmerListing, quantityKg: number) => {
    if (quantityKg <= 0) {
      return { success: false, message: 'Please select a valid quantity.' };
    }
    if (quantityKg > listing.availableStockKg) {
      return { success: false, message: `Only ${listing.availableStockKg} kg available.` };
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.listing.id === listing.id);
      if (existing) {
        const updatedQty = Math.min(listing.availableStockKg, existing.quantityKg + quantityKg);
        return prev.map((item) =>
          item.listing.id === listing.id ? { ...item, quantityKg: updatedQty } : item
        );
      }
      return [...prev, { listing, quantityKg }];
    });

    return { success: true, message: `Added ${quantityKg} kg to cart.` };
  };

  const removeFromCart = (listingId: string) => {
    setCart((prev) => prev.filter((item) => item.listing.id !== listingId));
  };

  const updateCartQuantity = (listingId: string, quantityKg: number) => {
    if (quantityKg <= 0) {
      removeFromCart(listingId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.listing.id === listingId ? { ...item, quantityKg } : item
      )
    );
  };

  const clearCart = () => setCart([]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantityKg, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.quantityKg * item.listing.pricePerKg, 0);

  // Single Direct Purchase
  const purchaseProduce = (listingId: string, quantityKg: number) => {
    if (quantityKg <= 0) {
      return { success: false, error: 'Quantity must be greater than zero.' };
    }

    if (listingId === farmerListing.id) {
      if (farmerListing.status !== 'LISTED') {
        return { success: false, error: 'Produce is not currently active for orders.' };
      }
      if (quantityKg > farmerListing.availableStockKg) {
        return {
          success: false,
          error: `Only ${farmerListing.availableStockKg} kg available. Please reduce quantity.`,
        };
      }

      const updatedAvailable = Math.max(0, farmerListing.availableStockKg - quantityKg);
      const updatedSold = farmerListing.soldStockKg + quantityKg;

      setFarmerListing((prev) => ({
        ...prev,
        availableStockKg: updatedAvailable,
        soldStockKg: updatedSold,
        status: updatedAvailable === 0 ? 'SOLD_OUT' : 'LISTED',
      }));

      const newOrder: CustomerOrder = {
        orderId: `ORD-${Date.now().toString().slice(-5)}`,
        listingId: farmerListing.id,
        cropName: farmerListing.cropName,
        quantityKg,
        pricePerKg: farmerListing.pricePerKg,
        totalAmount: quantityKg * farmerListing.pricePerKg,
        orderedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        farmerSource: `${farmerListing.farmerDisplayName} (${farmerListing.farmName})`,
        generalLocation: farmerListing.generalLocation,
        status: 'CONFIRMED',
        customerName: customerUser.name,
        customerPhone: customerUser.phone,
        customerAddress: customerUser.address,
      };

      setRecentOrders((prev) => [newOrder, ...prev]);
      setLatestSaleNotification(`${quantityKg} kg of ${farmerListing.cropName} sold through KisanAI Store.`);

      return { success: true, order: newOrder };
    }

    // Other listings
    const targetIdx = otherListings.findIndex((item) => item.id === listingId);
    if (targetIdx !== -1) {
      const target = otherListings[targetIdx];
      if (target.status !== 'LISTED') {
        return { success: false, error: 'Item is not currently available.' };
      }
      if (quantityKg > target.availableStockKg) {
        return {
          success: false,
          error: `Only ${target.availableStockKg} kg available. Please reduce quantity.`,
        };
      }

      const updatedAvailable = Math.max(0, target.availableStockKg - quantityKg);
      const updatedSold = target.soldStockKg + quantityKg;

      const updatedListings = [...otherListings];
      updatedListings[targetIdx] = {
        ...target,
        availableStockKg: updatedAvailable,
        soldStockKg: updatedSold,
        status: updatedAvailable === 0 ? 'SOLD_OUT' : 'LISTED',
      };
      setOtherListings(updatedListings);

      const newOrder: CustomerOrder = {
        orderId: `ORD-${Date.now().toString().slice(-5)}`,
        listingId: target.id,
        cropName: target.cropName,
        quantityKg,
        pricePerKg: target.pricePerKg,
        totalAmount: quantityKg * target.pricePerKg,
        orderedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        farmerSource: `${target.farmerDisplayName} (${target.farmName})`,
        generalLocation: target.generalLocation,
        status: 'CONFIRMED',
        customerName: customerUser.name,
        customerPhone: customerUser.phone,
        customerAddress: customerUser.address,
      };

      setRecentOrders((prev) => [newOrder, ...prev]);
      return { success: true, order: newOrder };
    }

    return { success: false, error: 'Listing not found.' };
  };

  // Cart Checkout
  const checkoutCart = (deliveryInfo: { name: string; phone: string; address: string; area: string }) => {
    if (cart.length === 0) {
      return { success: false, error: 'Cart is empty.' };
    }

    const createdOrders: CustomerOrder[] = [];

    for (const item of cart) {
      const res = purchaseProduce(item.listing.id, item.quantityKg);
      if (!res.success) {
        return { success: false, error: res.error || 'Failed to process checkout.' };
      }
      if (res.order) {
        res.order.customerName = deliveryInfo.name;
        res.order.customerPhone = deliveryInfo.phone;
        res.order.customerAddress = `${deliveryInfo.address}, ${deliveryInfo.area}`;
        createdOrders.push(res.order);
      }
    }

    clearCart();
    return { success: true, orders: createdOrders };
  };

  const clearSaleNotification = () => setLatestSaleNotification(null);

  const storeListings: FarmerListing[] = [
    ...(farmerListing.farmerPermissionGranted && farmerListing.status !== 'REMOVED'
      ? [farmerListing]
      : []),
    ...otherListings,
  ];

  return (
    <MarketplaceContext.Provider
      value={{
        farmerListing,
        storeListings,
        recentOrders,
        latestSaleNotification,
        customerUser,
        cart,
        cartCount,
        cartTotal,
        storeStatus,
        isStoreActive,
        grantPermissionAndList,
        pauseListing,
        resumeListing,
        removeListing,
        updateListingPrice,
        purchaseProduce,
        clearSaleNotification,
        customerLogin,
        customerLogout,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        checkoutCart,
        syncWithProfile,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
};

export const useMarketplace = (): MarketplaceContextType => {
  const context = useContext(MarketplaceContext);
  if (!context) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return context;
};
