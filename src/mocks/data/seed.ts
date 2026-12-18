import { db, currentUserId } from '../utils/mock-db';

const now = () => new Date().toISOString();

const IMG = (seed: string, w = 400, h = 300) => `https://picsum.photos/seed/${seed}/${w}/${h}`;
const AVATAR = (name: string) => `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&size=128`;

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
    avatarUrl: AVATAR('Ada Buyer'),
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
    avatarUrl: AVATAR('Solo Seller'),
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
    avatarUrl: AVATAR('Admin User'),
    emailVerified: true,
    phoneVerified: false,
    createdAt: now(),
    updatedAt: now(),
    lastLoginAt: now(),
    password: 'password',
    addresses: [],
  };

  db.users.push(buyer, sellerUser, adminUser);

  // 50 extra buyers
  for (let i = 2; i <= 51; i++) {
    db.users.push({
      id: `buyer-${i}`,
      firstName: `Buyer${i}`,
      lastName: 'User',
      email: `buyer${i}@example.test`,
      phone: `+26134000${String(i).padStart(4, '0')}`,
      role: 'buyer',
      status: 'active',
      avatarUrl: AVATAR(`Buyer${i} User`),
      emailVerified: true,
      phoneVerified: true,
      createdAt: now(),
      updatedAt: now(),
      lastLoginAt: now(),
      password: 'password',
      addresses: [],
    });
  }

  currentUserId.value = 'buyer-1';

  const categories = [
    'Crafts', 'Food', 'Textiles', 'Jewelry', 'Woodwork', 'Baskets', 'Spices', 'Art', 'Music', 'Clothing',
  ];
  categories.forEach((name, idx) => {
    db.categories.push({ id: `cat-${idx + 1}`, name, count: 0, children: [] });
  });

  // 50 stores
  for (let i = 1; i <= 50; i++) {
    const sellerId = i === 1 ? 'seller-1' : `seller-${i}`;
    if (i > 1) {
      db.users.push({
        id: sellerId,
        firstName: `Seller${i}`,
        lastName: 'User',
        email: `seller${i}@example.test`,
        phone: `+2613411${String(i).padStart(5, '0')}`,
        role: 'seller',
        status: 'active',
        avatarUrl: AVATAR(`Seller${i} User`),
        emailVerified: true,
        phoneVerified: true,
        createdAt: now(),
        updatedAt: now(),
        lastLoginAt: now(),
        password: 'password',
        addresses: [],
      });
    }
    db.stores.push({
      id: `store-${i}`,
      name: `Store ${i}`,
      slug: `store-${i}`,
      logoUrl: IMG(`store-logo-${i}`, 200, 200),
      coverUrl: IMG(`store-cover-${i}`, 800, 300),
      verified: i % 3 === 0,
      rating: 3.5 + (i % 15) / 10,
      reviewsCount: 10 + i * 3,
      productsCount: 2,
      location: i % 2 === 0 ? 'Antananarivo' : 'Toamasina',
      joinedYear: '2024',
      followersCount: i * 5,
      description: `Handmade goods from store ${i}.`,
      isOpen: true,
      sellerId,
    });
  }

  // 100 products (2 per store)
  let pid = 1;
  for (let s = 1; s <= 50; s++) {
    for (let k = 0; k < 2; k++) {
      const catIdx = (pid - 1) % categories.length;
      const cat = categories[catIdx];
      db.products.push({
        id: `product-${pid}`,
        name: `Product ${pid}`,
        brand: 'Nova',
        price: 1000 + (pid % 20) * 500,
        rating: 3.5 + (pid % 10) / 10,
        reviewsCount: 1 + (pid % 30),
        storeId: `store-${s}`,
        storeName: `Store ${s}`,
        categoryId: `cat-${catIdx + 1}`,
        categoryName: cat,
        images: [IMG(`product-${pid}`, 400, 300), IMG(`product-${pid}-2`, 400, 300)],
        stock: 5 + (pid % 50),
        tags: [cat.toLowerCase(), 'mock'],
        description: `Description for product ${pid}.`,
        specs: { Weight: `${100 + pid}g` },
        variants: [],
      });
      pid++;
    }
  }
  // fix productsCount
  db.stores.forEach((st: any) => { st.productsCount = 2; });

  // addresses for buyer-1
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

  // 50 orders
  for (let i = 1; i <= 50; i++) {
    const prod = db.products[(i - 1) % db.products.length];
    db.orders.push({
      id: `order-${i}`,
      buyerId: 'buyer-1',
      items: [{ productId: prod.id, productName: prod.name, image: prod.images[0], price: prod.price, qty: 1 + (i % 3), storeName: prod.storeName }],
      subtotal: prod.price * (1 + (i % 3)),
      deliveryFee: 2000,
      total: prod.price * (1 + (i % 3)) + 2000,
      status: ['pending', 'confirmed', 'shipped', 'delivered'][i % 4],
      deliveryMethod: 'standard',
      paymentMethod: 'mvola',
      paymentStatus: i % 4 === 3 ? 'paid' : 'pending',
      address: addr,
      createdAt: now(),
      estimatedDelivery: null,
    });
  }
}

seedBuyerData();
