import { db, currentUserId } from '../utils/mock-db';

const now = () => new Date().toISOString();

export function seedBuyerData() {
  db.reset();

  const buyer: any = {
    id: 'buyer-1',
    firstName: 'Ada',
    lastName: 'Buyer',
    email: 'buyer@example.test',
    phone: '+261340000000',
    role: 'buyer',
    status: 'active',
    avatarUrl: null,
    emailVerified: true,
    phoneVerified: true,
    createdAt: now(),
    updatedAt: now(),
    lastLoginAt: now(),
    password: 'password',
    addresses: [],
  };

  const sellerUser: any = {
    id: 'seller-1',
    firstName: 'Solo',
    lastName: 'Seller',
    email: 'seller@example.test',
    phone: '+261341111111',
    role: 'seller',
    status: 'active',
    avatarUrl: null,
    emailVerified: true,
    phoneVerified: true,
    createdAt: now(),
    updatedAt: now(),
    lastLoginAt: now(),
    password: 'password',
    addresses: [],
  };

  const adminUser: any = {
    id: 'admin-1',
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@example.test',
    phone: null,
    role: 'admin',
    status: 'active',
    avatarUrl: null,
    emailVerified: true,
    phoneVerified: false,
    createdAt: now(),
    updatedAt: now(),
    lastLoginAt: now(),
    password: 'password',
    addresses: [],
  };

  db.users.push(buyer, sellerUser, adminUser);
  currentUserId.value = 'buyer-1';

  const store1: any = {
    id: 'store-1',
    name: 'Madagascar Crafts',
    slug: 'madagascar-crafts',
    logoUrl: '',
    coverUrl: '',
    verified: true,
    rating: 4.7,
    reviewsCount: 120,
    productsCount: 2,
    location: 'Antananarivo',
    joinedYear: '2024',
    followersCount: 50,
    description: 'Handmade crafts from Madagascar.',
    isOpen: true,
    sellerId: 'seller-1',
  };
  db.stores.push(store1);

  const cat1: any = { id: 'cat-1', name: 'Crafts', count: 2, children: [] };
  const cat2: any = { id: 'cat-2', name: 'Food', count: 1, children: [] };
  db.categories.push(cat1, cat2);

  const p1: any = {
    id: 'product-1',
    name: 'Wicker Basket',
    brand: 'Nova',
    price: 2500,
    rating: 4.5,
    reviewsCount: 10,
    storeId: 'store-1',
    storeName: 'Madagascar Crafts',
    categoryId: 'cat-1',
    categoryName: 'Crafts',
    images: [],
    stock: 20,
    tags: ['craft', 'basket'],
    description: 'A beautiful wicker basket.',
    specs: {},
    variants: [],
  };
  const p2: any = {
    id: 'product-2',
    name: 'Vanilla Pods',
    brand: 'Nova',
    price: 15000,
    rating: 4.8,
    reviewsCount: 5,
    storeId: 'store-1',
    storeName: 'Madagascar Crafts',
    categoryId: 'cat-2',
    categoryName: 'Food',
    images: [],
    stock: 50,
    tags: ['vanilla'],
    description: 'Premium vanilla pods.',
    specs: {},
    variants: [],
  };
  db.products.push(p1, p2);

  const addr: any = {
    id: 'address-1',
    label: 'Home',
    recipientName: 'Ada Buyer',
    phone: '+261340000000',
    street: '1 Market Road',
    district: 'Analamahitsy',
    city: 'Antananarivo',
    region: 'Analamanga',
    postalCode: '101',
    latitude: null,
    longitude: null,
    instructions: null,
    isDefault: true,
  };
  buyer.addresses = [addr];
  db.addresses['buyer-1'] = [addr];

  db.carts['buyer-1'] = { items: [], subtotal: 0 };
  db.favorites['buyer-1'] = new Set();
  db.followedStores['buyer-1'] = new Set();
  db.notifications['buyer-1'] = [];
  db.paymentMethods['buyer-1'] = [];
  db.sessions['buyer-1'] = [];
}

seedBuyerData();
