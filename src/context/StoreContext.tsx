import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type {
  AdminUserPublic,
  CartItem,
  CategoryItem,
  ComboOffer,
  GalleryItem,
  MenuItem,
  PermissionKey,
  PublishedPagesMap,
  ReviewItem,
  SiteSettings,
  StorefrontPayload,
} from '../types';

const CART_STORAGE_KEY = 'yummy-bites-cart-v2';

const DEFAULT_SETTINGS: SiteSettings = {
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
};

const DEFAULT_PAGES: PublishedPagesMap = {
  home: {
    heading: 'Welcome to Yummy Bites!',
    subheading: 'Good Food • Good Mood',
    body: 'Bold street-style flavors, crispy burgers, cheesy tandoori pizzas, fiery momos, Indo-Chinese favourites, and thick shakes—served fresh every day in City Center, Dhanbad.',
    ctaText: 'Order Now',
    extraLine: 'Explore Menu & Combos',
  },
  about: {
    heading: 'Our Story & Kitchen',
    subheading: 'About Yummy Bites · City Center, Dhanbad',
    body: 'Born out of a simple love for crowd-pleasing fast food done properly, Yummy Bites serves generous portions crafted fresh every day in City Center, Dhanbad.',
    ctaText: 'Explore Our Menu',
  },
  menu: {
    heading: 'Yummy Bites Menu',
    subheading: 'Freshly prepared · Every dish has its own photo',
    body: 'All prices are listed in Indian Rupees (₹). Add dishes directly to your cart or update quantities anytime.',
  },
  gallery: {
    heading: 'Photo Gallery',
    subheading: 'Food & dining showcase',
    body: 'Tap any photograph to open a full-size preview of our dishes and kitchen spreads.',
  },
  offers: {
    heading: 'Offers & Combos',
    subheading: 'Save more with sharing meals',
    body: 'Value-packed Burger, Pizza, Momos, Family, and Evening Snack combos managed directly from the Yummy Bites admin dashboard.',
  },
  services: {
    heading: 'Our Services',
    subheading: 'How we serve you',
    body: 'Whether you are stopping by City Center for a quick bite or ordering for a whole group, Yummy Bites keeps things fast and dependable.',
  },
  contact: {
    heading: 'Contact Us',
    subheading: 'Get in touch',
    body: 'Reach out for group orders, feedback, or directions to Yummy Bites in City Center, Dhanbad.',
  },
  faq: {
    heading: 'Frequently Asked Questions',
    subheading: 'Answers about ordering, combos, payments & location',
    body: 'Find quick answers about our Dhanbad City Center kitchen, online orders, pricing, and admin management.',
  },
  footer: {
    heading: 'Yummy Bites',
    subheading: 'Good Food • Good Mood',
    body: 'Fresh fast food prepared daily in City Center, Dhanbad, Jharkhand. Dine in, pick up, or order online.',
    ctaText: 'Admin Portal',
    extraLine: 'All prices in Indian Rupees (₹) · City Center, Dhanbad, Jharkhand, India',
  },
  privacy: {
    heading: 'Privacy Policy',
    subheading: 'How Yummy Bites handles your information',
    body: 'When you place an order, submit a contact inquiry, or leave a customer review, we collect only the details you provide to fulfill your request.',
  },
  terms: {
    heading: 'Terms & Conditions',
    subheading: 'Ordering, pricing & kitchen policies',
    body: 'All menu items and combo deals are listed in Indian Rupees (₹). Final totals are recalculated and verified by our server at checkout.',
  },
};

interface StoreContextValue {
  settings: SiteSettings;
  categories: CategoryItem[];
  menu: MenuItem[];
  offers: ComboOffer[];
  gallery: GalleryItem[];
  reviews: ReviewItem[];
  pages: PublishedPagesMap;
  loading: boolean;
  error: string | null;
  refreshStorefront: () => Promise<void>;

  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (item: Omit<CartItem, 'quantity'>, qty?: number) => void;
  updateCartQty: (key: string, delta: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  getCartQtyByRef: (refId: string, kind: 'menu' | 'offer') => number;

  toast: string | null;
  dismissToast: () => void;

  // Kept strictly in React memory (never persisted in localStorage/sessionStorage)
  adminToken: string;
  adminUser: AdminUserPublic | null;
  setAdminSession: (token: string, user: AdminUserPublic | null) => void;
  canEdit: (perm: PermissionKey) => boolean;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function loadCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<StorefrontPayload>({
    settings: DEFAULT_SETTINGS,
    categories: [],
    menu: [],
    offers: [],
    gallery: [],
    reviews: [],
    pages: DEFAULT_PAGES,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>(loadCart);
  const [toast, setToast] = useState<string | null>(null);
  const [adminToken, setAdminToken] = useState('');
  const [adminUser, setAdminUser] = useState<AdminUserPublic | null>(null);

  const refreshStorefront = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/storefront');
      if (!res.ok) throw new Error('Could not load restaurant menu data.');
      const payload = (await res.json()) as StorefrontPayload;
      setData({
        ...payload,
        pages: { ...DEFAULT_PAGES, ...(payload.pages ?? {}) },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect to the server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshStorefront();
  }, [refreshStorefront]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(t);
  }, [toast]);

  const setAdminSession = useCallback((token: string, user: AdminUserPublic | null) => {
    setAdminToken(token);
    setAdminUser(user);
  }, []);

  const canEdit = useCallback(
    (perm: PermissionKey) => {
      if (!adminToken || !adminUser || !adminUser.active) return false;
      if (adminUser.role === 'owner') return true;
      return adminUser.permissions.includes(perm);
    },
    [adminToken, adminUser],
  );

  const addToCart = useCallback((item: Omit<CartItem, 'quantity'>, qty = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex((entry) => entry.key === item.key);
      if (idx >= 0) {
        return prev.map((entry, i) =>
          i === idx ? { ...entry, quantity: Math.min(50, entry.quantity + qty) } : entry,
        );
      }
      return [...prev, { ...item, quantity: Math.max(1, Math.min(50, qty)) }];
    });
    setToast(`Added ${qty} × ${item.name}`);
  }, []);

  const updateCartQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.key === key ? { ...entry, quantity: Math.min(50, entry.quantity + delta) } : entry,
        )
        .filter((entry) => entry.quantity > 0),
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((entry) => entry.key !== key));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const getCartQtyByRef = useCallback(
    (refId: string, kind: 'menu' | 'offer') =>
      cart
        .filter((entry) => entry.refId === refId && entry.kind === kind)
        .reduce((sum, entry) => sum + entry.quantity, 0),
    [cart],
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [cart],
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.unitPrice * entry.quantity, 0),
    [cart],
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      settings: data.settings,
      categories: data.categories,
      menu: data.menu,
      offers: data.offers,
      gallery: data.gallery,
      reviews: data.reviews,
      pages: data.pages,
      loading,
      error,
      refreshStorefront,
      cart,
      cartCount,
      cartSubtotal,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      getCartQtyByRef,
      toast,
      dismissToast: () => setToast(null),
      adminToken,
      adminUser,
      setAdminSession,
      canEdit,
    }),
    [
      data,
      loading,
      error,
      refreshStorefront,
      cart,
      cartCount,
      cartSubtotal,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      getCartQtyByRef,
      toast,
      adminToken,
      adminUser,
      setAdminSession,
      canEdit,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
