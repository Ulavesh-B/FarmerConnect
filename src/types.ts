export type UserRole = 'farmer' | 'buyer' | 'admin';

export type AvailabilityStatus = 'available' | 'low_stock' | 'sold';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';
export type EnquiryStatus = 'new' | 'contacted' | 'closed';
export type OrderStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type PaymentMethod = 'cod' | 'upi_on_delivery';
export type PriceUnit = 'kg' | 'quintal';

export interface User {
  user_id: number;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  address: string;
  role: UserRole;
  status: 'active' | 'suspended';
  created_at: string;
}

export interface FarmerProfile {
  farmer_id: number;
  user_id: number;
  village: string;
  district: string;
  state: string;
  farm_size_acres?: number;
}

export interface BuyerProfile {
  buyer_id: number;
  user_id: number;
  location: string;
  buyer_type?: string;
}

export interface CropCategory {
  category_id: number;
  category_name: string;
}

export interface CropListing {
  crop_id: number;
  farmer_id: number;
  crop_name: string;
  category: string;
  quantity: number;
  unit: PriceUnit;
  price: number;
  image: string | null;
  location: string;
  district: string;
  description: string;
  availability_status: AvailabilityStatus;
  approval_status: ApprovalStatus;
  created_at: string;
}

export interface Enquiry {
  enquiry_id: number;
  buyer_id: number;
  farmer_id: number;
  crop_id: number;
  message: string;
  enquiry_status: EnquiryStatus;
  created_at: string;
}

export interface Order {
  order_id: number;
  crop_id: number;
  buyer_id: number;
  farmer_id: number;
  quantity: number;
  unit: PriceUnit;
  unit_price: number;
  total_amount: number;
  delivery_address: string;
  payment_method: PaymentMethod;
  order_status: OrderStatus;
  created_at: string;
}

export interface MarketPrice {
  price_id: number;
  crop_name: string;
  market_name: string;
  district: string;
  price: number;
  unit: PriceUnit;
  date: string;
}

export interface AppState {
  users: User[];
  farmers: FarmerProfile[];
  buyers: BuyerProfile[];
  categories: CropCategory[];
  crops: CropListing[];
  enquiries: Enquiry[];
  orders: Order[];
  marketPrices: MarketPrice[];
  currentUserId: number | null;
}

export type PageRoute =
  | { name: 'home' }
  | { name: 'about' }
  | { name: 'register'; role: 'farmer' | 'buyer'; returnTo?: PageRoute }
  | { name: 'login'; role?: UserRole; prefillEmail?: string; returnTo?: PageRoute }
  | { name: 'explore'; category?: string; tab?: 'crops' | 'farmers' }
  | { name: 'crop_details'; cropId: number }
  | { name: 'buy_crop'; cropId: number }
  | { name: 'contact_farmer'; cropId: number }
  | { name: 'market_prices' }
  | { name: 'analysis' }
  | { name: 'contact' }
  | { name: 'farmer_dashboard' }
  | { name: 'add_crop'; editCropId?: number }
  | { name: 'manage_crops' }
  | { name: 'farmer_profile' }
  | { name: 'buyer_dashboard' }
  | { name: 'admin_dashboard' };
