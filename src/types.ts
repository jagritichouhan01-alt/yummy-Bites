export type AdminRole = 'owner' | 'client';

export type PermissionKey =
  | 'home'
  | 'about'
  | 'menu'
  | 'gallery'
  | 'offers'
  | 'services'
  | 'contact'
  | 'faq'
  | 'footer'
  | 'privacy'
  | 'terms'
  | 'orders'
  | 'inquiries';

export type PageKey =
  | 'home'
  | 'about'
  | 'menu'
  | 'gallery'
  | 'offers'
  | 'services'
  | 'contact'
  | 'faq'
  | 'footer'
  | 'privacy'
  | 'terms';

export interface AdminUserPublic {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  permissions: PermissionKey[];
  active: boolean;
  emailVerified: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

export interface AuditLogEntry {
  id: string;
  actorEmail: string;
  actorRole: AdminRole | 'system';
  action: string;
  target: string;
  details?: string;
  createdAt: string;
}

export interface PageRecord {
  key: PageKey;
  label: string;
  draft: {
    heading: string;
    subheading: string;
    body: string;
    ctaText?: string;
    extraLine?: string;
  };
  published: {
    heading: string;
    subheading: string;
    body: string;
    ctaText?: string;
    extraLine?: string;
  };
  updatedAt: string;
  updatedBy: string;
  publishedAt: string;
}

export interface PublishedPagesMap {
  home: PageRecord['published'];
  about: PageRecord['published'];
  menu: PageRecord['published'];
  gallery: PageRecord['published'];
  offers: PageRecord['published'];
  services: PageRecord['published'];
  contact: PageRecord['published'];
  faq: PageRecord['published'];
  footer: PageRecord['published'];
  privacy: PageRecord['published'];
  terms: PageRecord['published'];
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
}

export interface MenuItem {
  id: string;
  name: string;
  categoryId: string;
  price: number;
  isVeg: boolean;
  description: string;
  image: string;
  prepTime: string;
  bestseller: boolean;
  available: boolean;
}

export interface ComboOffer {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  price: number;
  originalPrice: number;
  images: string[];
  itemsIncluded: string[];
  active: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  image: string;
  caption: string;
}

export interface ReviewItem {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface SiteSettings {
  restaurantName: string;
  tagline: string;
  location: string;
  phonePlaceholder: string;
  emailPlaceholder: string;
  whatsappNumber: string;
  openingHours: string;
  logoUrl: string;
  deliveryAvailable: boolean;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  gstRate: number;
  mapsQuery: string;
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Preparing'
  | 'Ready'
  | 'Out for Delivery'
  | 'Completed'
  | 'Cancelled';

export type OrderMode = 'Dine-in' | 'Takeaway' | 'Delivery';

export interface OrderLineItem {
  refId: string;
  kind: 'menu' | 'offer';
  name: string;
  unitPrice: number;
  quantity: number;
  image?: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  mode: OrderMode;
  paymentMethod: 'Pay at Counter / Cash' | 'UPI / QR (Confirm on Delivery/Pickup)';
  paymentStatus: 'Pending Collection' | 'Paid';
  customerName: string;
  phone: string;
  email?: string;
  address?: string;
  notes?: string;
  items: OrderLineItem[];
  subtotal: number;
  gst: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  phone: string;
  email?: string;
  subject: string;
  message: string;
  createdAt: string;
  resolved: boolean;
}

export interface CartItem {
  key: string;
  refId: string;
  kind: 'menu' | 'offer';
  name: string;
  unitPrice: number;
  quantity: number;
  image: string;
  subtitle?: string;
}

export interface StorefrontPayload {
  settings: SiteSettings;
  categories: CategoryItem[];
  menu: MenuItem[];
  offers: ComboOffer[];
  gallery: GalleryItem[];
  reviews: ReviewItem[];
  pages: PublishedPagesMap;
}
