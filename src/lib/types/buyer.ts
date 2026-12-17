export type Address = {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  street: string;
  district: string;
  city: string;
  region: string;
  postalCode?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  instructions?: string | null;
  isDefault: boolean;
};
export type BuyerProfile = import('./account').User & BuyerPreferences;
export type PaymentMethod = {
  id: string;
  type: 'card' | 'mvola' | 'orange_money';
  provider?: string | null;
  label?: string | null;
  brand?: string | null;
  last4?: string | null;
  expMonth?: number | null;
  expYear?: number | null;
  phone?: string | null;
  isDefault: boolean;
  verified?: boolean;
};
export type BuyerPreferences = {
  lang?: 'mg' | 'fr' | 'en';
  theme?: 'light' | 'dark' | 'system';
  favoriteCategories?: string[];
  preferredDeliveryMethod?: 'standard' | 'express' | 'pickup';
  personalizedRecommendations?: boolean;
  showRecentlyViewed?: boolean;
  notifications?: Record<string, boolean>;
};
export type AddPaymentMethodRequest = {
  type: 'card' | 'mvola' | 'orange_money';
  provider?: string | null;
  providerPaymentMethodId?: string | null;
  label?: string | null;
  phone?: string | null;
  isDefault: boolean;
};
export type FavoriteToggleResponse = {
  productId: string;
  isFavorite: boolean;
};
export type FavoriteProduct = {
  id: string;
  name: string;
  rating: number;
  reviewCount: number;
  storeName: string;
  storeId: string;
  image: string;
};
export type CartItem = {
  id?: string;
  productId: string;
  productName: string;
  image: string;
  price: number;
  qty: number;
  sellerName: string;
  stock?: number;
};
export type Cart = {
  items: CartItem[];
  subtotal: number;
};
export type Notification = {
  id: string;
  type:
    | 'order'
    | 'payment'
    | 'promotion'
    | 'review'
    | 'seller'
    | 'system'
    | 'security';
  title: string;
  message: string;
  data?: Record<string, unknown>;
  read: boolean;
  createdAt: string;
};
