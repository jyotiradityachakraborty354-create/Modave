export type ProductCategory = 'Men' | 'Women' | 'Kids' | 'Accessories';
export type CategoryFilter = 'All' | ProductCategory;
export type SortOption = 'featured' | 'price-asc' | 'price-desc';
export type PaymentMethod = 'COD' | 'UPI' | 'CARD';

export type GarmentSilhouette =
  | 'photo'
  | 'overcoat'
  | 'blazer'
  | 'shirt'
  | 'trousers'
  | 'sweater'
  | 'dress'
  | 'skirt'
  | 'trench'
  | 'cardigan'
  | 'overshirt'
  | 'beanie-set'
  | 'tote'
  | 'scarf'
  | 'belt'
  | 'eyewear';

export interface ShippingAddress {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pinCode: string;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  defaultAddress?: ShippingAddress;
  createdAt: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

export interface UserProfileUpdate {
  fullName: string;
  phone: string;
  defaultAddress?: ShippingAddress;
}

export interface ProductVariant {
  sku: string;
  size: string;
  color: string;
  colorHex: string;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  description: string;
  fabricAndCare: string[];
  images: string[];
  silhouette: GarmentSilhouette;
  variants: ProductVariant[];
  featuredRank: number;
}

export interface CartItem {
  productId: string;
  productName: string;
  category: ProductCategory;
  image: string;
  silhouette: GarmentSilhouette;
  sku: string;
  size: string;
  color: string;
  colorHex: string;
  unitPrice: number;
  quantity: number;
  availableStock: number;
}

export interface CartSummary {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  shipping: number;
  gst: number;
  grandTotal: number;
  freeShippingThreshold: number;
}

export interface OrderItem {
  productId: string;
  productName: string;
  sku: string;
  size: string;
  color: string;
  colorHex: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  image: string;
  silhouette: GarmentSilhouette;
}

export interface Order {
  id: string;
  userId: string;
  createdAt: string;
  status: 'CONFIRMED' | 'PREPARING' | 'DISPATCHED';
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  paymentDetail?: string;
  subtotal: number;
  shipping: number;
  gst: number;
  grandTotal: number;
}

export interface PlaceOrderPayload {
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  paymentDetail?: string;
}

export interface ProductFilters {
  category?: CategoryFilter;
  searchQuery?: string;
  sortBy?: SortOption;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export interface ToastMessage {
  id: string;
  text: string;
}
