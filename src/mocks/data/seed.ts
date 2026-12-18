import { db, currentUserId } from '../utils/mock-db';

const now = () => new Date().toISOString();

const IMG = (seed: string, w = 400, h = 300) => `https://picsum.photos/seed/${seed}/${w}/${h}`;
const AVATAR = (name: string) => `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&size=128`;

const categories = [
  'Crafts', 'Food', 'Textiles', 'Jewelry', 'Woodwork',
  'Baskets', 'Spices', 'Art', 'Music', 'Clothing'
];

const firstNames = ['Andry','Nomena','Tiana','Lova','Hery','Miora','Fara','Ravo','Lalaina','Voahirana','Hasina','Mamy','Zo','Toky','Sitraka','Fenitra','Nirina','Onja','Soa','Vola'];
const lastNames = ['Rakoto','Rabe','Rasoa','Ranaivo','Ravelo','Razafy','Andria','Rajao','Rakotoarisoa','Randria'];
const storeSuffixes = ['Artisanat','Boutique','Atelier','Fivarotana','Crafts'];
const storeName = (i: number) => `${firstNames[(i - 1) % firstNames.length]} ${storeSuffixes[Math.floor((i - 1) / firstNames.length) % storeSuffixes.length]}`;

const productNamesByCategory: Record<string, string[]> = {
  Crafts: ['Woven Wall Hanging','Handmade Soap Set','Clay Pot','Recycled Glass Vase','Beaded Bracelet','Macrame Plant Hanger','Ceramic Mug','Leather Wallet','Paper Mache Mask','Embroidered Pouch','Bamboo Fan','Carved Figurine'],
  Food: ['Vanilla Beans (50g)','Cloves (100g)','Dried Mango Slices','Honey Jar 250g','Coconut Oil 500ml','Pepper Berries 50g','Cassava Chips','Banana Chips','Palm Sugar 500g','Rice Cake','Dried Fish','Spiced Tea'],
  Textiles: ['Lamba Arindrano','Cotton Scarf','Silk Shawl','Embroidered Tablecloth','Woven Placemat Set','Bamboo Fiber Towel','Indigo Dyed Fabric','Patchwork Quilt','Linen Napkin Set','Traditional Lamba','Cotton Wrap','Silk Ribbon'],
  Jewelry: ['Silver Ring','Beaded Necklace','Amber Pendant','Shell Earrings','Brass Bangle','Gemstone Bracelet','Pearl Drop Earrings','Copper Cuff','Beaded Anklet','Carved Bone Pendant','Gold Plated Chain','Stone Brooch'],
  Woodwork: ['Carved Wooden Spoon','Mahogany Bowl','Wooden Cutting Board','Carved Mask','Wooden Toy Car','Teak Coaster Set','Carved Statue','Wooden Jewelry Box','Bamboo Lamp','Carved Walking Stick','Wooden Comb','Carved Panel'],
  Baskets: ['Raffia Basket Large','Woven Market Basket','Bamboo Fruit Basket','Palm Leaf Tray','Storage Basket Set','Handwoven Tote','Rice Winnowing Basket','Decorative Basket','Picnic Basket','Laundry Basket','Bread Basket','Fruit Tray'],
  Spices: ['Black Pepper 100g','Turmeric Powder 200g','Ginger Powder 150g','Cardamom Pods 50g','Nutmeg Whole','Clove Powder 100g','Cinnamon Powder','Vanilla Extract','Chili Flakes 50g','Curry Blend 200g','Mixed Herbs','Lemongrass Powder'],
  Art: ['Oil Painting Landscape','Watercolor Print','Woodcut Print','Charcoal Sketch','Acrylic Canvas','Batik Art Piece','Collage Artwork','Pastel Drawing','Ink Illustration','Mixed Media Art','Portrait Sketch','Landscape Print'],
  Music: ['Valiha (Bamboo Tube Zither)','Kabosy (Guitar)','Marovany (Box Zither)','Sodina (Flute)','Djembe Drum','Shaker Set','Rain Stick','Wooden Xylophone','Thumb Piano','Hand Bell Set','Gourd Rattle','Bamboo Chime'],
  Clothing: ['Embroidered Shirt','Cotton Wrap Skirt','Linen Tunic','Silk Blouse','Traditional Lamba Men','Crochet Top','Woven Belt','Embroidered Dress','Cotton Shorts','Linen Jacket','Printed Sarong','Knit Cardigan'],
};

export function seedBuyerData() {
  db.reset();

  // --- Users ---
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

  // 99 extra buyers
  for (let i = 2; i <= 101; i++) {
    const fn = firstNames[(i - 2) % firstNames.length];
    const ln = lastNames[Math.floor((i - 2) / firstNames.length) % lastNames.length];
    db.users.push({
      id: `buyer-${i}`,
      firstName: fn,
      lastName: ln,
      email: `buyer${i}@example.test`,
      phone: `+26134000${String(i).padStart(4, '0')}`,
      role: 'buyer',
      status: 'active',
      avatarUrl: AVATAR(`${fn} ${ln}`),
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

  // --- Categories ---
  categories.forEach((name, idx) => {
    db.categories.push({ id: `cat-${idx + 1}`, name, count: 0, children: [] });
  });

  // --- Stores (each store specializes in one category) ---
  for (let i = 1; i <= 100; i++) {
    const catIdx = (i - 1) % categories.length; // each category gets ~5 stores
    const catName = categories[catIdx];
    // variable product count per store: 5 to 14
    const prodCount = 5 + (i % 10);

    if (i > 1) {
      const fn = firstNames[(i - 1) % firstNames.length];
      const ln = lastNames[Math.floor((i - 1) / firstNames.length) % lastNames.length];
      db.users.push({
        id: `seller-${i}`,
        firstName: fn,
        lastName: ln,
        email: `seller${i}@example.test`,
        phone: `+2613411${String(i).padStart(5, '0')}`,
        role: 'seller',
        status: 'active',
        avatarUrl: AVATAR(`${fn} ${ln}`),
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
      name: storeName(i),
      slug: `store-${i}`,
      logoUrl: IMG(`store-logo-${i}`, 200, 200),
      coverUrl: IMG(`store-cover-${i}`, 800, 300),
      verified: i % 3 === 0,
      rating: 3.5 + (i % 15) / 10,
      reviewsCount: 10 + i * 3,
      productsCount: prodCount, // now variable per store
      location: ['Antananarivo','Toamasina','Fianarantsoa','Mahajanga','Antsiranana','Toliara','Antsirabe','Morondava','Sambava','Manakara'][i % 10],
      joinedYear: '2024',
      followersCount: i * 5,
      description: `Handmade goods from ${storeName(i)}.`,
      isOpen: true,
      sellerId: i === 1 ? 'seller-1' : `seller-${i}`,
      // this store's specialty category
      specialtyCategory: catName,
    });

    // Add products for this store, all in its specialty category
    for (let p = 1; p <= prodCount; p++) {
      const productId = `${i}-${p}`;
      const nameList = productNamesByCategory[catName] || [];
      const productName = nameList.length ? nameList[(p - 1) % nameList.length] : `${catName} item ${p}`;
      db.products.push({
        id: `product-${productId}`,
        name: productName,
        brand: 'Nova',
        price: 500 + (p * 200) + (i * 100),
        rating: 3.0 + (p % 5) * 0.5,
        reviewsCount: p * 2,
        storeId: `store-${i}`,
        storeName: storeName(i),
        categoryId: `cat-${catIdx + 1}`,
        categoryName: catName,
        images: [{ path: IMG(`product-${catName.toLowerCase()}-${productId}`, 400, 300), isDefault: true }, { path: IMG(`product-${catName.toLowerCase()}-${productId}-2`, 400, 300), isDefault: false }, { path: IMG(`product-${catName.toLowerCase()}-${productId}-3`, 400, 300), isDefault: false }],
        stock: 3 + (p % 20),
        tags: [catName.toLowerCase(), 'mock', `store${i}`],
        description: `Handcrafted ${productName} from ${storeName(i)}.`,
        specs: { Weight: `${50 + p * 10}g` },
        variants: [],
      });
    }
  }

  // Fix productsCount to match actual product count per store
  db.stores.forEach((st: any) => {
    const storeProducts = db.products.filter((p: any) => p.storeId === st.id);
    st.productsCount = storeProducts.length;
  });

  // Fix category counts
  db.categories.forEach((c: any) => {
    c.count = db.products.filter((p: any) => p.categoryId === c.id).length;
  });

  // Addresses for buyer-1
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

  // Orders (variable items per order)
  for (let i = 1; i <= 100; i++) {
    const prodIdx = (i - 1) % db.products.length;
    const prod = db.products[prodIdx];
    db.orders.push({
      id: `order-${i}`,
      buyerId: 'buyer-1',
      items: [{ productId: prod.id, productName: prod.name, image: prod.images[0]?.path ?? '', price: prod.price, qty: 1 + (i % 3), storeName: prod.storeName }],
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