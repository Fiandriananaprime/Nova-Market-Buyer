
export type MockUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  role: 'buyer' | 'seller' | 'admin';
  status: 'active' | 'suspended';
  avatarUrl: string | null;
  emailVerified: boolean;
  phoneVerified: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
  password: string;
  addresses: any[];
};

export type MockStore = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string;
  coverUrl: string;
  verified: boolean;
  rating: number;
  reviewsCount: number;
  productsCount: number;
  location: string;
  joinedYear: string;
  followersCount: number;
  description: string;
  isOpen: boolean;
  sellerId: string;
  specialtyCategory?: string;
};

export type MockProduct = {
  id: string;
  name: string;
  brand: string | null;
  price: number;
  rating: number;
  reviewsCount: number;
  storeId: string;
  storeName: string;
  categoryId: string;
  categoryName?: string;
  images: any;
  stock: number;
  tags: string[];
  description: string;
  specs: Record<string, string>;
  variants: any[];
};

export type MockOrder = {
  id: string;
  buyerId: string;
  items: any[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: string;
  deliveryMethod: string;
  paymentMethod: string;
  paymentStatus: string;
  note?: string;
  address: any;
  createdAt: string;
  estimatedDelivery: string | null;
};

export class MockDb {
  users: MockUser[] = [];
  stores: MockStore[] = [];
  products: MockProduct[] = [];
  categories: any[] = [];
  carts: Record<string, { items: any[]; subtotal: number }> = {};
  orders: MockOrder[] = [];
  favorites: Record<string, Set<string>> = {};
  followedStores: Record<string, Set<string>> = {};
  addresses: Record<string, any[]> = {};
  paymentMethods: Record<string, any[]> = {};
  notifications: Record<string, any[]> = {};
  sessions: Record<string, any[]> = {};

  reset() {
    this.users = [];
    this.stores = [];
    this.products = [];
    this.categories = [];
    this.carts = {};
    this.orders = [];
    this.favorites = {};
    this.followedStores = {};
    this.addresses = {};
    this.paymentMethods = {};
    this.notifications = {};
    this.sessions = {};
  }
}

export const db = new MockDb();
export const currentUserId = { value: 'buyer-1' };

export const findUser = (id: string) => db.users.find((u) => u.id === id);
export const findStore = (id: string) => db.stores.find((s) => s.id === id);
export const findProduct = (id: string) => db.products.find((p) => p.id === id);
export const findOrder = (id: string) => db.orders.find((o) => o.id === id);
export const findCategory = (id: string) => db.categories.find((c) => c.id === id);
