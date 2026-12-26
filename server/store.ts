import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  AdminRole,
  AuditLogEntry,
  CategoryItem,
  ComboOffer,
  ContactInquiry,
  GalleryItem,
  MenuItem,
  OrderRecord,
  PageKey,
  PageRecord,
  PermissionKey,
  ReviewItem,
  SiteSettings,
} from '../src/types';

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  permissions: PermissionKey[];
  passwordHash: string;
  salt: string;
  active: boolean;
  emailVerified: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

export interface DatabaseSchema {
  settings: SiteSettings;
  categories: CategoryItem[];
  menu: MenuItem[];
  offers: ComboOffer[];
  gallery: GalleryItem[];
  reviews: ReviewItem[];
  orders: OrderRecord[];
  inquiries: ContactInquiry[];
  pages: Record<PageKey, PageRecord>;
  users: AdminUserRecord[];
  auditLogs: AuditLogEntry[];
  adminAuth?: {
    passwordHash: string;
    salt: string;
    createdAt: string;
  } | null;
}

export const ALL_PERMISSIONS: PermissionKey[] = [
  'home',
  'about',
  'menu',
  'gallery',
  'offers',
  'services',
  'contact',
  'faq',
  'footer',
  'privacy',
  'terms',
  'orders',
  'inquiries',
];

export const ALL_PAGE_KEYS: PageKey[] = [
  'home',
  'about',
  'menu',
  'gallery',
  'offers',
  'services',
  'contact',
  'faq',
  'footer',
  'privacy',
  'terms',
];

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'yummy-bites-db.json');

const SEED_IMAGES = {
  hero: '/src/assets/images/hero_yummy_bites_spread_1798303102580.jpg',
  burger: '/src/assets/images/dish_loaded_burger_1798303103774.jpg',
  pizza: '/src/assets/images/dish_woodfired_pizza_1798303102547.jpg',
  momos: '/src/assets/images/dish_crispy_momos_1798303103949.jpg',
  fries: '/src/assets/images/dish_loaded_fries_1798303103447.jpg',
  coldCoffee: '/src/assets/images/dish_cold_coffee_shake_1798303105652.jpg',
  noodles: '/src/assets/images/dish_hakka_noodles_1798303785090.jpg',
  manchurian: '/src/assets/images/dish_veg_manchurian_1798303785610.jpg',
  sandwich: '/src/assets/images/dish_grilled_sandwich_1798303785492.jpg',
  pasta: '/src/assets/images/dish_creamy_pasta_1798303786939.jpg',
  roll: '/src/assets/images/dish_kathi_roll_1798303788048.jpg',
  mojito: '/src/assets/images/dish_mint_mojito_1798303788243.jpg',
};

export function createDefaultPages(): Record<PageKey, PageRecord> {
  const now = new Date().toISOString();
  const make = (
    key: PageKey,
    label: string,
    heading: string,
    subheading: string,
    body: string,
    ctaText?: string,
    extraLine?: string,
  ): PageRecord => ({
    key,
    label,
    draft: { heading, subheading, body, ctaText, extraLine },
    published: { heading, subheading, body, ctaText, extraLine },
    updatedAt: now,
    updatedBy: 'system',
    publishedAt: now,
  });

  return {
    home: make(
      'home',
      'Home',
      'Welcome to Yummy Bites!',
      'Good Food • Good Mood',
      'Bold street-style flavors, crispy burgers, cheesy tandoori pizzas, fiery momos, Indo-Chinese favourites, and thick shakes—served fresh every day in City Center, Dhanbad.',
      'Order Now',
      'Explore Menu & Combos',
    ),
    about: make(
      'about',
      'About Us',
      'Our Story & Kitchen',
      'About Yummy Bites · City Center, Dhanbad',
      'Born out of a simple love for crowd-pleasing fast food done properly, Yummy Bites serves generous portions of pizzas, burgers, momos, Indo-Chinese plates, and thick shakes crafted fresh every day in City Center, Dhanbad.',
      'Explore Our Menu',
      'Fresh daily produce, clean prep stations, and honest ₹ pricing.',
    ),
    menu: make(
      'menu',
      'Menu',
      'Yummy Bites Menu',
      'Freshly prepared · Every dish has its own photo',
      'All prices are listed in Indian Rupees (₹). Add dishes directly to your cart or update quantities anytime.',
    ),
    gallery: make(
      'gallery',
      'Gallery',
      'Photo Gallery',
      'Food & dining showcase',
      'Tap any photograph to open a full-size preview of our dishes and kitchen spreads.',
    ),
    offers: make(
      'offers',
      'Offers & Combos',
      'Offers & Combos',
      'Save more with sharing meals',
      'Value-packed Burger, Pizza, Momos, Family, and Evening Snack combos managed directly from the Yummy Bites admin dashboard.',
    ),
    services: make(
      'services',
      'Our Services',
      'Our Services',
      'How we serve you',
      'Whether you are stopping by City Center for a quick bite or ordering for a whole group, Yummy Bites keeps things fast and dependable.',
    ),
    contact: make(
      'contact',
      'Contact Us',
      'Contact Us',
      'Get in touch',
      'Reach out for group orders, feedback, or directions to Yummy Bites in City Center, Dhanbad.',
    ),
    faq: make(
      'faq',
      'FAQ',
      'Frequently Asked Questions',
      'Answers about ordering, combos, payments & location',
      'Find quick answers about our Dhanbad City Center kitchen, online orders, pricing, and admin management.',
    ),
    footer: make(
      'footer',
      'Footer',
      'Yummy Bites',
      'Good Food • Good Mood',
      'Fresh fast food prepared daily in City Center, Dhanbad, Jharkhand. Dine in, pick up, or order online.',
      'Admin Portal',
      'All prices in Indian Rupees (₹) · City Center, Dhanbad, Jharkhand, India',
    ),
    privacy: make(
      'privacy',
      'Privacy Policy',
      'Privacy Policy',
      'How Yummy Bites handles your information',
      'When you place an order, submit a contact inquiry, or leave a customer review, we collect only the details you provide to fulfill your request. We do not sell customer data to third parties.',
    ),
    terms: make(
      'terms',
      'Terms & Conditions',
      'Terms & Conditions',
      'Ordering, pricing & kitchen policies',
      'All menu items and combo deals are listed in Indian Rupees (₹). Final totals, GST, and applicable delivery charges are recalculated and verified by our server at checkout. Orders are confirmed only after successful server confirmation.',
    ),
  };
}

export function createDefaultDatabase(): DatabaseSchema {
  return {
    settings: {
      restaurantName: 'Yummy Bites',
      tagline: 'Good Food • Good Mood',
      location: 'City Center, Dhanbad, Jharkhand, India',
      phonePlaceholder: '',
      emailPlaceholder: '',
      whatsappNumber: '',
      openingHours: 'Daily · 11:00 AM – 10:30 PM (Confirm at counter)',
      logoUrl: '',
      deliveryAvailable: true,
      deliveryFee: 35,
      freeDeliveryThreshold: 399,
      gstRate: 0.05,
      mapsQuery: 'City Center, Dhanbad, Jharkhand, India',
    },
    categories: [
      { id: 'cat-pizza', name: 'Pizza', slug: 'pizza', description: 'Hand-stretched crusts loaded with fresh toppings', sortOrder: 1 },
      { id: 'cat-burgers', name: 'Burgers', slug: 'burgers', description: 'Crisp patties in butter-toasted sesame buns', sortOrder: 2 },
      { id: 'cat-fries', name: 'French Fries', slug: 'french-fries', description: 'Double-fried golden potatoes and loaded cheese bowls', sortOrder: 3 },
      { id: 'cat-momos', name: 'Momos', slug: 'momos', description: 'Steamed and crunchy kurkure dumplings with fiery chutney', sortOrder: 4 },
      { id: 'cat-noodles', name: 'Noodles', slug: 'noodles', description: 'Smoky wok-tossed street-style noodles', sortOrder: 5 },
      { id: 'cat-manchurian', name: 'Manchurian', slug: 'manchurian', description: 'Crispy veg balls glazed in bold garlic-soy sauce', sortOrder: 6 },
      { id: 'cat-sandwiches', name: 'Sandwiches & Garlic Bread', slug: 'sandwiches-garlic-bread', description: 'Grilled club stacks and cheesy herb garlic bread', sortOrder: 7 },
      { id: 'cat-pasta', name: 'Pasta', slug: 'pasta', description: 'Creamy oven-style penne tossed with herbs and cheese', sortOrder: 8 },
      { id: 'cat-rolls', name: 'Rolls & Wraps', slug: 'rolls-wraps', description: 'Flaky paratha rolls packed with smoky fillings', sortOrder: 9 },
      { id: 'cat-coffee-shakes', name: 'Cold Coffee & Milkshakes', slug: 'cold-coffee-milkshakes', description: 'Thick cafe cold coffee and indulgent shakes', sortOrder: 10 },
      { id: 'cat-mojito', name: 'Mojito & Soft Drinks', slug: 'mojito-soft-drinks', description: 'Chilled sparkling coolers and citrus refreshers', sortOrder: 11 },
    ],
    menu: [
      {
        id: 'item-pizza-tandoori',
        name: 'Tandoori Paneer Tikka Pizza',
        categoryId: 'cat-pizza',
        price: 279,
        isVeg: true,
        description:
          'Blistered hand-stretched crust topped with smoky tandoori paneer, roasted peppers, red onions, mozzarella, and fresh coriander.',
        image: SEED_IMAGES.pizza,
        prepTime: '18–20 min',
        bestseller: true,
        available: true,
      },
      {
        id: 'item-burger-paneer',
        name: 'Crispy Paneer Cheese Burger',
        categoryId: 'cat-burgers',
        price: 159,
        isVeg: true,
        description:
          'Thick golden panko-crusted paneer slab, melted cheddar, caramelized onions, crisp lettuce, and smoky house sauce in a sesame brioche bun.',
        image: SEED_IMAGES.burger,
        prepTime: '12–15 min',
        bestseller: true,
        available: true,
      },
      {
        id: 'item-fries-periperi',
        name: 'Peri-Peri Loaded Cheese Fries',
        categoryId: 'cat-fries',
        price: 149,
        isVeg: true,
        description:
          'Double-fried skin-on potatoes tossed in zesty peri-peri masala and finished with warm cheddar sauce, sliced jalapeños, and cracked pepper.',
        image: SEED_IMAGES.fries,
        prepTime: '10–12 min',
        bestseller: true,
        available: true,
      },
      {
        id: 'item-momos-platter',
        name: 'Kurkure & Steamed Momo Platter',
        categoryId: 'cat-momos',
        price: 179,
        isVeg: true,
        description:
          'Eight-piece duo of crunchy golden kurkure momos and delicate steamed dumplings with fiery red garlic chutney and herb mayo dip.',
        image: SEED_IMAGES.momos,
        prepTime: '12–14 min',
        bestseller: true,
        available: true,
      },
      {
        id: 'item-noodles-hakka',
        name: 'Chilli Garlic Hakka Noodles',
        categoryId: 'cat-noodles',
        price: 149,
        isVeg: true,
        description:
          'High-flame wok-tossed noodles with crisp bell peppers, shredded cabbage, roasted garlic, scallions, and toasted sesame seeds.',
        image: SEED_IMAGES.noodles,
        prepTime: '10–12 min',
        bestseller: true,
        available: true,
      },
      {
        id: 'item-manchurian-veg',
        name: 'Crispy Veg Manchurian Gravy',
        categoryId: 'cat-manchurian',
        price: 169,
        isVeg: true,
        description:
          'Crisp vegetable dumplings simmered in a rich, glossy ginger-garlic soy sauce with crunchy capsicum and fresh spring onions.',
        image: SEED_IMAGES.manchurian,
        prepTime: '12–15 min',
        bestseller: false,
        available: true,
      },
      {
        id: 'item-sandwich-garlic',
        name: 'Club Grilled Sandwich & Garlic Bread',
        categoryId: 'cat-sandwiches',
        price: 169,
        isVeg: true,
        description:
          'Triple-layered toasted cheese & mint-chutney vegetable sandwich served alongside two slices of golden cheesy herb garlic bread.',
        image: SEED_IMAGES.sandwich,
        prepTime: '12–14 min',
        bestseller: false,
        available: true,
      },
      {
        id: 'item-pasta-pink',
        name: 'Creamy Pink Sauce Penne Pasta',
        categoryId: 'cat-pasta',
        price: 199,
        isVeg: true,
        description:
          'Al dente penne tossed in silky tomato-cream sauce with sweet corn, roasted peppers, black olives, fresh basil, and grated cheese.',
        image: SEED_IMAGES.pasta,
        prepTime: '14–16 min',
        bestseller: true,
        available: true,
      },
      {
        id: 'item-roll-paneer',
        name: 'Smoky Paneer Tikka Kathi Roll',
        categoryId: 'cat-rolls',
        price: 139,
        isVeg: true,
        description:
          'Char-grilled spiced paneer cubes, crunchy red onions, green peppers, and zesty mint chutney rolled inside a flaky toasted paratha.',
        image: SEED_IMAGES.roll,
        prepTime: '10–12 min',
        bestseller: false,
        available: true,
      },
      {
        id: 'item-coffee-shake',
        name: 'Thick Cold Coffee & Hazelnut Shake',
        categoryId: 'cat-coffee-shakes',
        price: 149,
        isVeg: true,
        description:
          'Velvety whipped espresso cold coffee dusted with cocoa, served thick and chilled—or swap for our chocolate hazelnut milkshake.',
        image: SEED_IMAGES.coldCoffee,
        prepTime: '5–8 min',
        bestseller: true,
        available: true,
      },
      {
        id: 'item-mojito-mint',
        name: 'Classic Virgin Mint Mojito',
        categoryId: 'cat-mojito',
        price: 99,
        isVeg: true,
        description:
          'Sparkling soda poured over crushed ice, muddled garden mint leaves, freshly squeezed lime juice, and bright citrus slices.',
        image: SEED_IMAGES.mojito,
        prepTime: '4–5 min',
        bestseller: false,
        available: true,
      },
    ],
    offers: [
      {
        id: 'offer-burger-combo',
        title: 'Crispy Burger Meal Combo',
        subtitle: 'Burger Combo',
        description: 'Pair our Crispy Paneer Cheese Burger with Peri-Peri Loaded Fries and a chilled Virgin Mint Mojito.',
        price: 349,
        originalPrice: 407,
        images: [SEED_IMAGES.burger, SEED_IMAGES.fries, SEED_IMAGES.mojito],
        itemsIncluded: [
          '1 × Crispy Paneer Cheese Burger',
          '1 × Peri-Peri Loaded Cheese Fries',
          '1 × Classic Virgin Mint Mojito',
        ],
        active: true,
      },
      {
        id: 'offer-pizza-combo',
        title: 'Pizza & Pasta Feast',
        subtitle: 'Pizza Combo',
        description: 'A comforting duo crafted for two—blistered tandoori paneer pizza alongside creamy pink sauce penne and cold coffee.',
        price: 529,
        originalPrice: 627,
        images: [SEED_IMAGES.pizza, SEED_IMAGES.pasta, SEED_IMAGES.coldCoffee],
        itemsIncluded: [
          '1 × Tandoori Paneer Tikka Pizza',
          '1 × Creamy Pink Sauce Penne Pasta',
          '1 × Thick Cold Coffee & Hazelnut Shake',
        ],
        active: true,
      },
      {
        id: 'offer-momo-combo',
        title: 'Indo-Chinese Street Combo',
        subtitle: 'Momos Combo',
        description: 'A bold crowd favorite combining crispy & steamed momos, wok-tossed hakka noodles, and rich veg manchurian.',
        price: 429,
        originalPrice: 497,
        images: [SEED_IMAGES.momos, SEED_IMAGES.noodles, SEED_IMAGES.manchurian],
        itemsIncluded: [
          '1 × Kurkure & Steamed Momo Platter',
          '1 × Chilli Garlic Hakka Noodles',
          '1 × Crispy Veg Manchurian Gravy',
        ],
        active: true,
      },
      {
        id: 'offer-family-combo',
        title: 'Dhanbad Family Table Box',
        subtitle: 'Family Combo',
        description: 'Built for 4 hungry food lovers: pizza, burger, momos, loaded fries, noodles, and two refreshing mojitos.',
        price: 899,
        originalPrice: 1063,
        images: [SEED_IMAGES.hero, SEED_IMAGES.pizza, SEED_IMAGES.momos, SEED_IMAGES.burger],
        itemsIncluded: [
          '1 × Tandoori Paneer Tikka Pizza',
          '1 × Crispy Paneer Cheese Burger',
          '1 × Kurkure & Steamed Momo Platter',
          '1 × Peri-Peri Loaded Cheese Fries',
          '1 × Chilli Garlic Hakka Noodles',
          '2 × Classic Virgin Mint Mojito',
        ],
        active: true,
      },
      {
        id: 'offer-snack-drink-combo',
        title: 'Evening Snacks & Drinks Duo',
        subtitle: 'Snacks & Drinks',
        description: 'Ideal for college hangouts or evening cravings—grilled sandwich with garlic bread, smoky kathi roll, and chilled shakes.',
        price: 399,
        originalPrice: 457,
        images: [SEED_IMAGES.sandwich, SEED_IMAGES.roll, SEED_IMAGES.coldCoffee],
        itemsIncluded: [
          '1 × Club Grilled Sandwich & Garlic Bread',
          '1 × Smoky Paneer Tikka Kathi Roll',
          '1 × Thick Cold Coffee & Hazelnut Shake',
        ],
        active: true,
      },
    ],
    gallery: [
      { id: 'gal-1', title: 'Yummy Bites Table Spread', category: 'Restaurant', image: SEED_IMAGES.hero, caption: 'Signature café spread served hot at City Center, Dhanbad.' },
      { id: 'gal-2', title: 'Tandoori Paneer Tikka Pizza', category: 'Pizza', image: SEED_IMAGES.pizza, caption: 'Hand-stretched crust with smoky paneer and charred peppers.' },
      { id: 'gal-3', title: 'Crispy Paneer Cheese Burger', category: 'Burgers', image: SEED_IMAGES.burger, caption: 'Golden panko-crusted paneer with melted cheddar on brioche.' },
      { id: 'gal-4', title: 'Kurkure & Steamed Momos', category: 'Momos', image: SEED_IMAGES.momos, caption: 'Duo platter with spicy garlic chutney and herb mayo dip.' },
      { id: 'gal-5', title: 'Peri-Peri Loaded Fries', category: 'Sides', image: SEED_IMAGES.fries, caption: 'Double-fried golden fries drenched in warm cheese sauce.' },
      { id: 'gal-6', title: 'Cold Coffee & Hazelnut Shake', category: 'Drinks', image: SEED_IMAGES.coldCoffee, caption: 'Rich whipped espresso and thick chocolate hazelnut blend.' },
      { id: 'gal-7', title: 'Chilli Garlic Hakka Noodles', category: 'Indo-Chinese', image: SEED_IMAGES.noodles, caption: 'High-flame wok-tossed noodles with crisp seasonal veggies.' },
      { id: 'gal-8', title: 'Crispy Veg Manchurian', category: 'Indo-Chinese', image: SEED_IMAGES.manchurian, caption: 'Tender dumplings glazed in glossy dark garlic-soy gravy.' },
      { id: 'gal-9', title: 'Grilled Sandwich & Garlic Bread', category: 'Sides', image: SEED_IMAGES.sandwich, caption: 'Golden toasted club stack with cheesy herb baguette slices.' },
      { id: 'gal-10', title: 'Creamy Pink Sauce Penne', category: 'Pasta', image: SEED_IMAGES.pasta, caption: 'Silky tomato-cream pasta topped with sweet corn and basil.' },
      { id: 'gal-11', title: 'Smoky Paneer Kathi Roll', category: 'Wraps', image: SEED_IMAGES.roll, caption: 'Flaky paratha wrap filled with tandoori paneer and mint chutney.' },
      { id: 'gal-12', title: 'Virgin Mint Mojito', category: 'Drinks', image: SEED_IMAGES.mojito, caption: 'Chilled sparkling cooler with fresh lime and muddled mint.' },
    ],
    reviews: [],
    orders: [],
    inquiries: [],
    pages: createDefaultPages(),
    users: [],
    auditLogs: [],
    adminAuth: null,
  };
}

let cachedDb: DatabaseSchema | null = null;

function migrateDb(db: DatabaseSchema): DatabaseSchema {
  if (!db.pages) {
    db.pages = createDefaultPages();
  } else {
    const defaults = createDefaultPages();
    for (const key of ALL_PAGE_KEYS) {
      if (!db.pages[key]) db.pages[key] = defaults[key];
    }
  }
  if (!Array.isArray(db.users)) {
    db.users = [];
  }
  // Migrate legacy single adminAuth into an Owner user record automatically
  if (db.users.length === 0 && db.adminAuth) {
    db.users.push({
      id: `usr-owner-${crypto.randomUUID().slice(0, 8)}`,
      name: 'Owner (Super Admin)',
      email: 'jagritichouhan01@gmail.com',
      role: 'owner',
      permissions: [...ALL_PERMISSIONS],
      passwordHash: db.adminAuth.passwordHash,
      salt: db.adminAuth.salt,
      active: true,
      emailVerified: true,
      createdAt: db.adminAuth.createdAt,
    });
  }
  if (!Array.isArray(db.auditLogs)) {
    db.auditLogs = [];
  }
  return db;
}

export function getDb(): DatabaseSchema {
  if (cachedDb) return cachedDb;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      cachedDb = migrateDb(JSON.parse(raw) as DatabaseSchema);
      return cachedDb;
    } catch {
      cachedDb = createDefaultDatabase();
      saveDb(cachedDb);
      return cachedDb;
    }
  }
  cachedDb = createDefaultDatabase();
  saveDb(cachedDb);
  return cachedDb;
}

export function saveDb(db: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
  cachedDb = db;
}

export function appendAudit(
  db: DatabaseSchema,
  actorEmail: string,
  actorRole: AdminRole | 'system',
  action: string,
  target: string,
  details?: string,
): void {
  db.auditLogs.unshift({
    id: `log-${crypto.randomUUID().slice(0, 10)}`,
    actorEmail,
    actorRole,
    action,
    target,
    details: details ? details.slice(0, 240) : undefined,
    createdAt: new Date().toISOString(),
  });
  if (db.auditLogs.length > 250) {
    db.auditLogs = db.auditLogs.slice(0, 250);
  }
}

export function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { hash: derived, salt: actualSalt };
}

export function verifyPassword(password: string, expectedHash: string, salt: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuf);
}

export function isSafeUrl(input: unknown): boolean {
  if (typeof input !== 'string') return false;
  const trimmed = input.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function cleanText(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  return input.trim().slice(0, maxLen);
}

export function isValidEmail(input: unknown): boolean {
  if (typeof input !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.trim());
}
