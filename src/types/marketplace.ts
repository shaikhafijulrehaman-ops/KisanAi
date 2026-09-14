export type ListingStatus =
  | 'DRAFT'
  | 'PENDING_PERMISSION'
  | 'LISTED'
  | 'PAUSED'
  | 'SOLD_OUT'
  | 'REMOVED';

export type ListingTrustBadge = 'Farm Fresh / Farmer Listed' | 'Certified Organic';

export interface FarmerListing {
  id: string;
  cropName: string;
  variety: string;
  initialStockKg: number;
  availableStockKg: number;
  soldStockKg: number;
  pricePerKg: number;
  status: ListingStatus;
  farmerDisplayName: string;
  farmName: string;
  generalLocation: string;
  listingType: ListingTrustBadge;
  harvestReadiness: string;
  harvestConfidence: number;
  uncertaintyNote: string;
  farmerPermissionGranted: boolean;
  permissionGrantedAt?: string;
  imageUrl: string;
  description: string;
  category: 'Vegetables' | 'Legumes' | 'Leafy Greens' | 'Cash Crops';
}

export interface CustomerOrder {
  orderId: string;
  listingId: string;
  cropName: string;
  quantityKg: number;
  pricePerKg: number;
  totalAmount: number;
  orderedAt: string;
  farmerSource: string;
  generalLocation: string;
  status: 'CONFIRMED';
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
}

export interface CustomerUser {
  id: string;
  name: string;
  phone: string;
  deliveryArea: string;
  address: string;
  isLoggedIn: boolean;
}

export interface CartItem {
  listing: FarmerListing;
  quantityKg: number;
}
