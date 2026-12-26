import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  ALL_PAGE_KEYS,
  ALL_PERMISSIONS,
  appendAudit,
  cleanText,
  getDb,
  hashPassword,
  isSafeUrl,
  isValidEmail,
  saveDb,
  verifyPassword,
  type AdminUserRecord,
} from './server/store';
import type {
  AdminRole,
  AdminUserPublic,
  CategoryItem,
  ComboOffer,
  ContactInquiry,
  GalleryItem,
  MenuItem,
  OrderLineItem,
  OrderMode,
  OrderRecord,
  OrderStatus,
  PageKey,
  PermissionKey,
  PublishedPagesMap,
  ReviewItem,
} from './src/types';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// ---------------- Session Management ----------------
interface SessionInfo {
  userId: string;
  email: string;
  name: string;
  role: AdminRole;
  expiresAt: number;
}

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours
const activeSessions = new Map<string, SessionInfo>();

function issueSessionToken(info: Omit<SessionInfo, 'expiresAt'>): string {
  const id = crypto.randomBytes(24).toString('hex');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(id).digest('hex');
  const token = `${id}.${sig}`;
  activeSessions.set(token, { ...info, expiresAt: Date.now() + SESSION_TTL_MS });
  return token;
}

function getSessionFromToken(token: string): SessionInfo | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [id, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(id).digest('hex');
  try {
    if (sig.length !== expectedSig.length) return null;
    if (!crypto.timingSafeEqual(Buffer.from(sig, 'hex'), Buffer.from(expectedSig, 'hex'))) {
      return null;
    }
  } catch {
    return null;
  }
  const session = activeSessions.get(token);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    activeSessions.delete(token);
    return null;
  }
  return session;
}

function extractBearerToken(req: Request): string {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return '';
  return header.slice(7).trim();
}

function sanitizeUser(u: AdminUserRecord): AdminUserPublic {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    permissions: u.permissions,
    active: u.active,
    emailVerified: u.emailVerified,
    createdAt: u.createdAt,
    lastLoginAt: u.lastLoginAt,
  };
}

interface AuthedRequest extends Request {
  adminUser?: AdminUserPublic;
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const session = getSessionFromToken(extractBearerToken(req));
  if (!session) {
    res.status(401).json({ error: 'Admin sign-in required.' });
    return;
  }
  if (session.userId === 'env-owner') {
    req.adminUser = {
      id: 'env-owner',
      name: 'Owner (Super Admin)',
      email: session.email,
      role: 'owner',
      permissions: [...ALL_PERMISSIONS],
      active: true,
      emailVerified: true,
      createdAt: new Date().toISOString(),
    };
    next();
    return;
  }
  const db = getDb();
  const user = db.users.find((u) => u.id === session.userId);
  if (!user || !user.active) {
    res.status(403).json({ error: 'This admin account is suspended or removed.' });
    return;
  }
  req.adminUser = sanitizeUser(user);
  next();
}

function requireOwner(req: AuthedRequest, res: Response, next: NextFunction): void {
  requireAdmin(req, res, () => {
    if (req.adminUser?.role !== 'owner') {
      res.status(403).json({ error: 'Super Admin / Owner permission required.' });
      return;
    }
    next();
  });
}

function requirePermission(perm: PermissionKey) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    requireAdmin(req, res, () => {
      const user = req.adminUser;
      if (!user) {
        res.status(401).json({ error: 'Admin sign-in required.' });
        return;
      }
      if (user.role === 'owner' || user.permissions.includes(perm)) {
        next();
        return;
      }
      res.status(403).json({ error: `Permission denied: "${perm}" access not assigned by Owner.` });
    });
  };
}

// ---------------- Brute-Force Login Rate Limiter ----------------
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;
const failedAttempts = new Map<string, { count: number; resetAt: number }>();

function getRateLimitKey(req: Request, email: string): string {
  const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.ip || 'unknown';
  return `${ip}::${email.toLowerCase()}`;
}

function checkRateLimit(key: string): { allowed: boolean; retryAfterSec: number } {
  const entry = failedAttempts.get(key);
  if (!entry) return { allowed: true, retryAfterSec: 0 };
  if (Date.now() > entry.resetAt) {
    failedAttempts.delete(key);
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.count >= MAX_FAILED_ATTEMPTS) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - Date.now()) / 1000) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

function recordFailedAttempt(key: string): void {
  const now = Date.now();
  const entry = failedAttempts.get(key);
  if (!entry || now > entry.resetAt) {
    failedAttempts.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearFailedAttempts(key: string): void {
  failedAttempts.delete(key);
}

function getEnvAdminPasscode(): string {
  const raw = process.env.ADMIN_PASSCODE;
  return typeof raw === 'string' ? raw.trim() : '';
}

function timingSafeEqualsString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

const VALID_ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Ready',
  'Out for Delivery',
  'Completed',
  'Cancelled',
];

const VALID_ORDER_MODES: OrderMode[] = ['Dine-in', 'Takeaway', 'Delivery'];

function getPublishedPagesMap(): PublishedPagesMap {
  const db = getDb();
  const out = {} as PublishedPagesMap;
  for (const key of ALL_PAGE_KEYS) {
    out[key] = db.pages[key].published;
  }
  return out;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '6mb' }));

  // Serve uploaded images safely
  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      dotfiles: 'ignore',
      index: false,
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    }),
  );

  // ---------------- Public Storefront API (Published Content Only!) ----------------
  app.get('/api/storefront', (_req, res) => {
    const db = getDb();
    res.json({
      settings: db.settings,
      categories: [...db.categories].sort((a, b) => a.sortOrder - b.sortOrder),
      menu: db.menu,
      offers: db.offers.filter((o) => o.active),
      gallery: db.gallery,
      reviews: [...db.reviews].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      pages: getPublishedPagesMap(),
    });
  });

  app.post('/api/orders', (req, res) => {
    const db = getDb();
    const body = req.body ?? {};
    const customerName = cleanText(body.customerName, 80);
    const phone = cleanText(body.phone, 20);
    const email = cleanText(body.email, 120);
    const address = cleanText(body.address, 260);
    const notes = cleanText(body.notes, 300);
    const mode = cleanText(body.mode, 20) as OrderMode;
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (!customerName || customerName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 10 || digitsOnly.length > 13) {
      res.status(400).json({ error: 'Please enter a valid 10-digit phone number.' });
      return;
    }
    if (!VALID_ORDER_MODES.includes(mode)) {
      res.status(400).json({ error: 'Invalid order mode selected.' });
      return;
    }
    if (mode === 'Delivery' && !db.settings.deliveryAvailable) {
      res.status(400).json({ error: 'Home delivery is currently unavailable. Please choose Takeaway or Dine-in.' });
      return;
    }
    if (mode === 'Delivery' && address.length < 6) {
      res.status(400).json({ error: 'Please provide your delivery address in Dhanbad.' });
      return;
    }
    if (rawItems.length === 0 || rawItems.length > 40) {
      res.status(400).json({ error: 'Your cart is empty.' });
      return;
    }

    const paymentMethod =
      body.paymentMethod === 'UPI / QR (Confirm on Delivery/Pickup)'
        ? 'UPI / QR (Confirm on Delivery/Pickup)'
        : 'Pay at Counter / Cash';

    const verifiedItems: OrderLineItem[] = [];
    let subtotal = 0;

    for (const raw of rawItems) {
      if (!raw || typeof raw !== 'object') continue;
      const refId = cleanText(raw.refId, 80);
      const kind = raw.kind === 'offer' ? 'offer' : 'menu';
      const qty = Math.floor(Number(raw.quantity));
      if (!refId || !Number.isFinite(qty) || qty < 1 || qty > 50) {
        res.status(400).json({ error: 'Invalid cart item or quantity.' });
        return;
      }

      if (kind === 'menu') {
        const menuItem = db.menu.find((m) => m.id === refId && m.available);
        if (!menuItem) {
          res.status(400).json({ error: 'One of the menu items in your cart is currently unavailable.' });
          return;
        }
        verifiedItems.push({
          refId: menuItem.id,
          kind: 'menu',
          name: menuItem.name,
          unitPrice: menuItem.price,
          quantity: qty,
          image: menuItem.image,
        });
        subtotal += menuItem.price * qty;
      } else {
        const offer = db.offers.find((o) => o.id === refId && o.active);
        if (!offer) {
          res.status(400).json({ error: 'One of the combo offers in your cart is no longer active.' });
          return;
        }
        verifiedItems.push({
          refId: offer.id,
          kind: 'offer',
          name: offer.title,
          unitPrice: offer.price,
          quantity: qty,
          image: offer.images[0],
        });
        subtotal += offer.price * qty;
      }
    }

    if (verifiedItems.length === 0) {
      res.status(400).json({ error: 'No valid items found in order.' });
      return;
    }

    const gst = Math.round(subtotal * db.settings.gstRate);
    const deliveryFee =
      mode === 'Delivery' && subtotal < db.settings.freeDeliveryThreshold
        ? db.settings.deliveryFee
        : 0;
    const total = subtotal + gst + deliveryFee;

    const orderNumber = `YB-${String(1001 + db.orders.length).padStart(4, '0')}`;
    const order: OrderRecord = {
      id: `ord-${crypto.randomUUID()}`,
      orderNumber,
      mode,
      paymentMethod,
      paymentStatus: 'Pending Collection',
      customerName,
      phone,
      email: email || undefined,
      address: mode === 'Delivery' ? address : undefined,
      notes: notes || undefined,
      items: verifiedItems,
      subtotal,
      gst,
      deliveryFee,
      total,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    db.orders.unshift(order);
    saveDb(db);
    res.status(201).json({ order });
  });

  app.post('/api/inquiries', (req, res) => {
    const db = getDb();
    const name = cleanText(req.body?.name, 80);
    const phone = cleanText(req.body?.phone, 20);
    const email = cleanText(req.body?.email, 120);
    const subject = cleanText(req.body?.subject, 100) || 'General Inquiry';
    const message = cleanText(req.body?.message, 1000);

    if (!name || !message || phone.replace(/\D/g, '').length < 10) {
      res.status(400).json({ error: 'Please provide your name, a valid phone number, and your message.' });
      return;
    }

    const inquiry: ContactInquiry = {
      id: `inq-${crypto.randomUUID()}`,
      name,
      phone,
      email: email || undefined,
      subject,
      message,
      createdAt: new Date().toISOString(),
      resolved: false,
    };

    db.inquiries.unshift(inquiry);
    saveDb(db);
    res.status(201).json({ inquiry });
  });

  app.post('/api/reviews', (req, res) => {
    const db = getDb();
    const customerName = cleanText(req.body?.customerName, 60);
    const comment = cleanText(req.body?.comment, 500);
    const rating = Math.round(Number(req.body?.rating));

    if (!customerName || !comment || !Number.isFinite(rating) || rating < 1 || rating > 5) {
      res.status(400).json({ error: 'Please include your name, a rating (1–5), and a short review.' });
      return;
    }

    const review: ReviewItem = {
      id: `rev-${crypto.randomUUID()}`,
      customerName,
      rating,
      comment,
      createdAt: new Date().toISOString(),
    };

    db.reviews.unshift(review);
    saveDb(db);
    res.status(201).json({ review });
  });

  // ---------------- Admin Auth API ----------------
  app.get('/api/admin/status', (req, res) => {
    const db = getDb();
    const usesEnvPasscode = getEnvAdminPasscode().length > 0;
    const configured = usesEnvPasscode || db.users.some((u) => u.role === 'owner');
    const session = getSessionFromToken(extractBearerToken(req));
    let user: AdminUserPublic | null = null;
    if (session) {
      if (session.userId === 'env-owner') {
        user = {
          id: 'env-owner',
          name: 'Owner (Super Admin)',
          email: session.email,
          role: 'owner',
          permissions: [...ALL_PERMISSIONS],
          active: true,
          emailVerified: true,
          createdAt: new Date().toISOString(),
        };
      } else {
        const found = db.users.find((u) => u.id === session.userId && u.active);
        if (found) user = sanitizeUser(found);
      }
    }
    res.json({
      configured,
      usesEnvPasscode,
      authenticated: Boolean(user),
      user,
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    const db = getDb();
    if (getEnvAdminPasscode().length > 0) {
      res.status(409).json({ error: 'Owner passcode is already managed via server environment settings.' });
      return;
    }
    if (db.users.some((u) => u.role === 'owner')) {
      res.status(409).json({ error: 'Super Admin Owner account has already been claimed. Please sign in.' });
      return;
    }
    const email = cleanText(req.body?.email, 120).toLowerCase() || 'jagritichouhan01@gmail.com';
    const name = cleanText(req.body?.name, 60) || 'Owner (Super Admin)';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid Owner email address.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Choose a password between 8 and 128 characters.' });
      return;
    }

    const { hash, salt } = hashPassword(password);
    const owner: AdminUserRecord = {
      id: `usr-owner-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      role: 'owner',
      permissions: [...ALL_PERMISSIONS],
      passwordHash: hash,
      salt,
      active: true,
      emailVerified: true,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };
    db.users.push(owner);
    appendAudit(db, owner.email, 'owner', 'OWNER_SETUP', 'auth', 'Initial Super Admin account claimed');
    saveDb(db);

    const token = issueSessionToken({
      userId: owner.id,
      email: owner.email,
      name: owner.name,
      role: 'owner',
    });
    res.status(201).json({ token, user: sanitizeUser(owner) });
  });

  app.post('/api/admin/login', (req, res) => {
    const db = getDb();
    const email = cleanText(req.body?.email, 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const rlKey = getRateLimitKey(req, email || 'owner');
    const limit = checkRateLimit(rlKey);

    if (!limit.allowed) {
      res.status(429).json({
        error: `Too many failed attempts. Please wait ${Math.ceil(limit.retryAfterSec / 60)} minute(s) before trying again.`,
      });
      return;
    }

    const envPasscode = getEnvAdminPasscode();
    if (envPasscode.length > 0 && (!email || email === 'jagritichouhan01@gmail.com')) {
      if (timingSafeEqualsString(password, envPasscode)) {
        clearFailedAttempts(rlKey);
        const ownerEmail = email || 'jagritichouhan01@gmail.com';
        appendAudit(db, ownerEmail, 'owner', 'LOGIN_SUCCESS', 'auth', 'Signed in via server passcode');
        saveDb(db);
        const token = issueSessionToken({
          userId: 'env-owner',
          email: ownerEmail,
          name: 'Owner (Super Admin)',
          role: 'owner',
        });
        res.json({
          token,
          user: {
            id: 'env-owner',
            name: 'Owner (Super Admin)',
            email: ownerEmail,
            role: 'owner',
            permissions: [...ALL_PERMISSIONS],
            active: true,
            emailVerified: true,
            createdAt: new Date().toISOString(),
          },
        });
        return;
      }
    }

    const user = email
      ? db.users.find((u) => u.email.toLowerCase() === email)
      : db.users.find((u) => u.role === 'owner');

    if (!user || !user.active || !verifyPassword(password, user.passwordHash, user.salt)) {
      recordFailedAttempt(rlKey);
      appendAudit(
        db,
        email || 'unknown',
        'system',
        'LOGIN_FAILED',
        'auth',
        'Invalid credentials or suspended account',
      );
      saveDb(db);
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    clearFailedAttempts(rlKey);
    user.lastLoginAt = new Date().toISOString();
    appendAudit(db, user.email, user.role, 'LOGIN_SUCCESS', 'auth', 'Signed in to /admin');
    saveDb(db);

    const token = issueSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });
    res.json({ token, user: sanitizeUser(user) });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = extractBearerToken(req);
    const session = getSessionFromToken(token);
    if (session) {
      const db = getDb();
      appendAudit(db, session.email, session.role, 'LOGOUT', 'auth');
      saveDb(db);
      activeSessions.delete(token);
    }
    res.json({ ok: true });
  });

  // ---------------- Protected Admin Dashboard Snapshot (Role-Scoped!) ----------------
  app.get('/api/admin/dashboard', requireAdmin, (req: AuthedRequest, res) => {
    const db = getDb();
    const user = req.adminUser!;
    const isOwner = user.role === 'owner';
    const has = (p: PermissionKey) => isOwner || user.permissions.includes(p);

    const visiblePages: Partial<Record<PageKey, unknown>> = {};
    for (const key of ALL_PAGE_KEYS) {
      if (has(key)) {
        visiblePages[key] = db.pages[key];
      }
    }

    res.json({
      user,
      settings: db.settings,
      categories: has('menu') ? [...db.categories].sort((a, b) => a.sortOrder - b.sortOrder) : [],
      menu: has('menu') ? db.menu : [],
      offers: has('offers') ? db.offers : [],
      gallery: has('gallery') ? db.gallery : [],
      reviews: has('inquiries') ? db.reviews : [],
      orders: has('orders') ? db.orders : [],
      inquiries: has('inquiries') ? db.inquiries : [],
      pages: visiblePages,
      users: isOwner ? db.users.map(sanitizeUser) : [],
      auditLogs: isOwner ? db.auditLogs.slice(0, 120) : [],
    });
  });

  // ---------------- Safe Image Upload ----------------
  app.post('/api/admin/upload', requireAdmin, (req: AuthedRequest, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = dataUrl.match(/^data:(image\/(jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      res.status(400).json({ error: 'Only JPEG, PNG, or WebP images are supported.' });
      return;
    }
    const mime = match[1];
    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
    const buffer = Buffer.from(match[3], 'base64');
    if (buffer.length === 0 || buffer.length > 3 * 1024 * 1024) {
      res.status(400).json({ error: 'Image must be smaller than 3 MB.' });
      return;
    }

    const filename = `${crypto.randomUUID()}.${ext}`;
    const resolvedPath = path.resolve(UPLOADS_DIR, filename);
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }

    fs.writeFileSync(resolvedPath, buffer);
    const db = getDb();
    appendAudit(db, req.adminUser!.email, req.adminUser!.role, 'IMAGE_UPLOAD', `/uploads/${filename}`);
    saveDb(db);
    res.status(201).json({ url: `/uploads/${filename}` });
  });

  // ---------------- Per-Page Draft / Save / Publish / Restore CMS ----------------
  app.put('/api/admin/pages/:key/draft', (req: AuthedRequest, res: Response) => {
    const pageKey = req.params.key as PageKey;
    if (!ALL_PAGE_KEYS.includes(pageKey)) {
      res.status(404).json({ error: 'Unknown page key.' });
      return;
    }
    requirePermission(pageKey)(req, res, () => {
      const db = getDb();
      const b = req.body ?? {};
      const heading = cleanText(b.heading, 120);
      if (!heading) {
        res.status(400).json({ error: 'Page heading cannot be empty.' });
        return;
      }
      db.pages[pageKey].draft = {
        heading,
        subheading: cleanText(b.subheading, 180),
        body: cleanText(b.body, 2000),
        ctaText: cleanText(b.ctaText, 60) || undefined,
        extraLine: cleanText(b.extraLine, 240) || undefined,
      };
      db.pages[pageKey].updatedAt = new Date().toISOString();
      db.pages[pageKey].updatedBy = req.adminUser!.email;
      appendAudit(db, req.adminUser!.email, req.adminUser!.role, 'PAGE_DRAFT_SAVED', pageKey);
      saveDb(db);
      res.json({ page: db.pages[pageKey] });
    });
  });

  app.post('/api/admin/pages/:key/publish', (req: AuthedRequest, res: Response) => {
    const pageKey = req.params.key as PageKey;
    if (!ALL_PAGE_KEYS.includes(pageKey)) {
      res.status(404).json({ error: 'Unknown page key.' });
      return;
    }
    requirePermission(pageKey)(req, res, () => {
      const db = getDb();
      db.pages[pageKey].published = { ...db.pages[pageKey].draft };
      db.pages[pageKey].publishedAt = new Date().toISOString();
      db.pages[pageKey].updatedBy = req.adminUser!.email;
      appendAudit(db, req.adminUser!.email, req.adminUser!.role, 'PAGE_PUBLISHED', pageKey);
      saveDb(db);
      res.json({ page: db.pages[pageKey] });
    });
  });

  app.post('/api/admin/pages/:key/restore', requireOwner, (req: AuthedRequest, res: Response) => {
    const pageKey = req.params.key as PageKey;
    if (!ALL_PAGE_KEYS.includes(pageKey)) {
      res.status(404).json({ error: 'Unknown page key.' });
      return;
    }
    const db = getDb();
    db.pages[pageKey].draft = { ...db.pages[pageKey].published };
    db.pages[pageKey].updatedAt = new Date().toISOString();
    db.pages[pageKey].updatedBy = req.adminUser!.email;
    appendAudit(db, req.adminUser!.email, 'owner', 'PAGE_RESTORED', pageKey, 'Reverted draft to published version');
    saveDb(db);
    res.json({ page: db.pages[pageKey] });
  });

  // ---------------- Settings (Owner or Contact/Footer permission for contact fields) ----------------
  app.put('/api/admin/settings', requireAdmin, (req: AuthedRequest, res) => {
    const db = getDb();
    const user = req.adminUser!;
    const isOwner = user.role === 'owner';
    if (!isOwner && !user.permissions.includes('contact') && !user.permissions.includes('footer')) {
      res.status(403).json({ error: 'Permission denied for settings updates.' });
      return;
    }
    const b = req.body ?? {};
    const logoUrl = typeof b.logoUrl === 'string' ? b.logoUrl.trim() : db.settings.logoUrl;
    if (!isSafeUrl(logoUrl)) {
      res.status(400).json({ error: 'Logo URL must be a valid relative path or http/https URL.' });
      return;
    }

    db.settings = {
      restaurantName: isOwner ? cleanText(b.restaurantName, 60) || db.settings.restaurantName : db.settings.restaurantName,
      tagline: cleanText(b.tagline, 80) || db.settings.tagline,
      location: cleanText(b.location, 160) || db.settings.location,
      phonePlaceholder: cleanText(b.phonePlaceholder, 30),
      emailPlaceholder: cleanText(b.emailPlaceholder, 120),
      whatsappNumber: cleanText(b.whatsappNumber, 20).replace(/\D/g, ''),
      openingHours: cleanText(b.openingHours, 100) || db.settings.openingHours,
      logoUrl: isOwner ? logoUrl : db.settings.logoUrl,
      deliveryAvailable: isOwner ? Boolean(b.deliveryAvailable) : db.settings.deliveryAvailable,
      deliveryFee: isOwner ? Math.max(0, Math.min(500, Math.round(Number(b.deliveryFee) || 0))) : db.settings.deliveryFee,
      freeDeliveryThreshold: isOwner
        ? Math.max(0, Math.min(10000, Math.round(Number(b.freeDeliveryThreshold) || 0)))
        : db.settings.freeDeliveryThreshold,
      gstRate: isOwner ? Math.max(0, Math.min(0.28, Number(b.gstRate) || 0)) : db.settings.gstRate,
      mapsQuery: cleanText(b.mapsQuery, 160) || 'City Center, Dhanbad, Jharkhand, India',
    };
    appendAudit(db, user.email, user.role, 'SETTINGS_UPDATED', 'settings');
    saveDb(db);
    res.json({ settings: db.settings });
  });

  // ---------------- Categories CRUD (menu permission) ----------------
  app.post('/api/admin/categories', requirePermission('menu'), (req: AuthedRequest, res) => {
    const db = getDb();
    const name = cleanText(req.body?.name, 60);
    const description = cleanText(req.body?.description, 160);
    if (!name) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const cat: CategoryItem = {
      id: `cat-${crypto.randomUUID().slice(0, 8)}`,
      name,
      slug: slug || `cat-${Date.now()}`,
      description,
      sortOrder: db.categories.length + 1,
    };
    db.categories.push(cat);
    appendAudit(db, req.adminUser!.email, req.adminUser!.role, 'CATEGORY_ADDED', cat.name);
    saveDb(db);
    res.status(201).json({ category: cat });
  });

  app.delete('/api/admin/categories/:id', requirePermission('menu'), (req: AuthedRequest, res) => {
    const db = getDb();
    if (db.menu.some((m) => m.categoryId === req.params.id)) {
      res.status(400).json({ error: 'Remove or reassign items in this category before deleting it.' });
      return;
    }
    const cat = db.categories.find((c) => c.id === req.params.id);
    db.categories = db.categories.filter((c) => c.id !== req.params.id);
    appendAudit(db, req.adminUser!.email, req.adminUser!.role, 'CATEGORY_DELETED', cat?.name || req.params.id);
    saveDb(db);
    res.json({ ok: true });
  });

  // ---------------- Menu CRUD (menu permission) ----------------
  app.post('/api/admin/menu', requirePermission('menu'), (req: AuthedRequest, res) => {
    const db = getDb();
    const b = req.body ?? {};
    const name = cleanText(b.name, 80);
    const categoryId = cleanText(b.categoryId, 60);
    const price = Math.round(Number(b.price));
    const image = cleanText(b.image, 300);

    if (!name || !db.categories.some((c) => c.id === categoryId) || !Number.isFinite(price) || price <= 0) {
      res.status(400).json({ error: 'Provide a valid dish name, category, and positive ₹ price.' });
      return;
    }
    if (!image || !isSafeUrl(image)) {
      res.status(400).json({ error: 'Upload a valid unique food photo for this menu item.' });
      return;
    }

    const item: MenuItem = {
      id: `item-${crypto.randomUUID().slice(0, 8)}`,
      name,
      categoryId,
      price,
      isVeg: Boolean(b.isVeg),
      description: cleanText(b.description, 320),
      image,
      prepTime: cleanText(b.prepTime, 40) || '12–15 min',
      bestseller: Boolean(b.bestseller),
      available: b.available !== false,
    };
    db.menu.push(item);
    appendAudit(db, req.adminUser!.email, req.adminUser!.role, 'MENU_ITEM_ADDED', item.name, `₹${item.price}`);
    saveDb(db);
    res.status(201).json({ item });
  });

  app.put('/api/admin/menu/:id', requirePermission('menu'), (req: AuthedRequest, res) => {
    const db = getDb();
    const idx = db.menu.findIndex((m) => m.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Menu item not found.' });
      return;
    }
    const b = req.body ?? {};
    const name = cleanText(b.name, 80);
    const categoryId = cleanText(b.categoryId, 60);
    const price = Math.round(Number(b.price));
    const image = cleanText(b.image, 300);

    if (!name || !db.categories.some((c) => c.id === categoryId) || !Number.isFinite(price) || price <= 0) {
      res.status(400).json({ error: 'Provide a valid dish name, category, and positive ₹ price.' });
      return;
    }
    if (!image || !isSafeUrl(image)) {
      res.status(400).json({ error: 'Provide a valid image URL or uploaded photo.' });
      return;
    }

    db.menu[idx] = {
      ...db.menu[idx],
      name,
      categoryId,
      price,
      isVeg: Boolean(b.isVeg),
      description: cleanText(b.description, 320),
      image,
      prepTime: cleanText(b.prepTime, 40) || db.menu[idx].prepTime,
      bestseller: Boolean(b.bestseller),
      available: b.available !== false,
    };
    appendAudit(db, req.adminUser!.email, req.adminUser!.role, 'MENU_ITEM_UPDATED', name, `₹${price} · ${b.available !== false ? 'Enabled' : 'Disabled'}`);
    saveDb(db);
    res.json({ item: db.menu[idx] });
  });

  app.delete('/api/admin/menu/:id', requirePermission('menu'), (req: AuthedRequest, res) => {
    const db = getDb();
    const target = db.menu.find((m) => m.id === req.params.id);
    db.menu = db.menu.filter((m) => m.id !== req.params.id);
    appendAudit(db, req.adminUser!.email, req.adminUser!.role, 'MENU_ITEM_DELETED', target?.name || req.params.id);
    saveDb(db);
    res.json({ ok: true });
  });

  // ---------------- Offers CRUD (offers permission) ----------------
  app.post('/api/admin/offers', requirePermission('offers'), (req: AuthedRequest, res) => {
    const db = getDb();
    const b = req.body ?? {};
    const title = cleanText(b.title, 80);
    const price = Math.round(Number(b.price));
    const originalPrice = Math.round(Number(b.originalPrice));
    const images = Array.isArray(b.images) ? b.images.filter((u: unknown) => isSafeUrl(u) && String(u).trim()).slice(0, 4) : [];
    const itemsIncluded = Array.isArray(b.itemsIncluded)
      ? b.itemsIncluded.map((s: unknown) => cleanText(s, 80)).filter(Boolean).slice(0, 12)
      : [];

    if (!title || !Number.isFinite(price) || price <= 0 || images.length === 0) {
      res.status(400).json({ error: 'Offer title, valid price, and at least one photo are required.' });
      return;
    }

    const offer: ComboOffer = {
      id: `offer-${crypto.randomUUID().slice(0, 8)}`,
      title,
      subtitle: cleanText(b.subtitle, 40) || 'Combo Deal',
      description: cleanText(b.description, 300),
      price,
      originalPrice: originalPrice > price ? originalPrice : price,
      images,
      itemsIncluded,
      active: b.active !== false,
    };
    db.offers.unshift(offer);
    appendAudit(db, req.adminUser!.email, req.adminUser!.role, 'OFFER_ADDED', offer.title, `₹${offer.price}`);
    saveDb(db);
    res.status(201).json({ offer });
  });

  app.put('/api/admin/offers/:id', requirePermission('offers'), (req: AuthedRequest, res) => {
    const db = getDb();
    const idx = db.offers.findIndex((o) => o.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Offer not found.' });
      return;
    }
    const b = req.body ?? {};
    const title = cleanText(b.title, 80);
    const price = Math.round(Number(b.price));
    const originalPrice = Math.round(Number(b.originalPrice));
    const images = Array.isArray(b.images) ? b.images.filter((u: unknown) => isSafeUrl(u) && String(u).trim()).slice(0, 4) : db.offers[idx].images;
    const itemsIncluded = Array.isArray(b.itemsIncluded)
      ? b.itemsIncluded.map((s: unknown) => cleanText(s, 80)).filter(Boolean).slice(0, 12)
      : db.offers[idx].itemsIncluded;

    if (!title || !Number.isFinite(price) || price <= 0) {
      res.status(400).json({ error: 'Offer title and positive price are required.' });
      return;
    }

    db.offers[idx] = {
      ...db.offers[idx],
      title,
      subtitle: cleanText(b.subtitle, 40) || db.offers[idx].subtitle,
      description: cleanText(b.description, 300),
      price,
      originalPrice: originalPrice > price ? originalPrice : price,
      images: images.length > 0 ? images : db.offers[idx].images,
      itemsIncluded,
      active: b.active !== false,
    };
    appendAudit(db, req.adminUser!.email, req.adminUser!.role, 'OFFER_UPDATED', title, `₹${price}`);
    saveDb(db);
    res.json({ offer: db.offers[idx] });
  });

  app.delete('/api/admin/offers/:id', requirePermission('offers'), (req: AuthedRequest, res) => {
    const db = getDb();
    const target = db.offers.find((o) => o.id === req.params.id);
    db.offers = db.offers.filter((o) => o.id !== req.params.id);
    appendAudit(db, req.adminUser!.email, req.adminUser!.role, 'OFFER_DELETED', target?.title || req.params.id);
    saveDb(db);
    res.json({ ok: true });
  });

  // ---------------- Gallery CRUD (gallery permission) ----------------
  app.post('/api/admin/gallery', requirePermission('gallery'), (req: AuthedRequest, res) => {
    const db = getDb();
    const b = req.body ?? {};
    const title = cleanText(b.title, 80);
    const image = cleanText(b.image, 300);
    if (!title || !image || !isSafeUrl(image)) {
      res.status(400).json({ error: 'Title and valid photo are required.' });
      return;
    }
    const item: GalleryItem = {
      id: `gal-${crypto.randomUUID().slice(0, 8)}`,
      title,
      category: cleanText(b.category, 40) || 'Food',
      image,
      caption: cleanText(b.caption, 200),
    };
    db.gallery.unshift(item);
    appendAudit(db, req.adminUser!.email, req.adminUser!.role, 'GALLERY_ADDED', item.title);
    saveDb(db);
    res.status(201).json({ item });
  });

  app.delete('/api/admin/gallery/:id', requirePermission('gallery'), (req: AuthedRequest, res) => {
    const db = getDb();
    const target = db.gallery.find((g) => g.id === req.params.id);
    db.gallery = db.gallery.filter((g) => g.id !== req.params.id);
    appendAudit(db, req.adminUser!.email, req.adminUser!.role, 'GALLERY_DELETED', target?.title || req.params.id);
    saveDb(db);
    res.json({ ok: true });
  });

  // ---------------- Orders & Inquiries (role-scoped) ----------------
  app.patch('/api/admin/orders/:id', requirePermission('orders'), (req: AuthedRequest, res) => {
    const db = getDb();
    const idx = db.orders.findIndex((o) => o.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const status = req.body?.status;
    if (status && VALID_ORDER_STATUSES.includes(status)) {
      db.orders[idx].status = status;
    }
    const paymentStatus = req.body?.paymentStatus;
    if (paymentStatus === 'Paid' || paymentStatus === 'Pending Collection') {
      db.orders[idx].paymentStatus = paymentStatus;
    }
    appendAudit(
      db,
      req.adminUser!.email,
      req.adminUser!.role,
      'ORDER_UPDATED',
      db.orders[idx].orderNumber,
      `Status: ${db.orders[idx].status} · Payment: ${db.orders[idx].paymentStatus}`,
    );
    saveDb(db);
    res.json({ order: db.orders[idx] });
  });

  app.patch('/api/admin/inquiries/:id', requirePermission('inquiries'), (req: AuthedRequest, res) => {
    const db = getDb();
    const idx = db.inquiries.findIndex((i) => i.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    db.inquiries[idx].resolved = Boolean(req.body?.resolved);
    appendAudit(db, req.adminUser!.email, req.adminUser!.role, 'INQUIRY_UPDATED', db.inquiries[idx].name);
    saveDb(db);
    res.json({ inquiry: db.inquiries[idx] });
  });

  app.delete('/api/admin/reviews/:id', requirePermission('inquiries'), (req: AuthedRequest, res) => {
    const db = getDb();
    db.reviews = db.reviews.filter((r) => r.id !== req.params.id);
    appendAudit(db, req.adminUser!.email, req.adminUser!.role, 'REVIEW_DELETED', req.params.id);
    saveDb(db);
    res.json({ ok: true });
  });

  // ---------------- Owner-Only Client Admin Management ----------------
  app.post('/api/admin/users', requireOwner, (req: AuthedRequest, res) => {
    const db = getDb();
    const name = cleanText(req.body?.name, 60);
    const email = cleanText(req.body?.email, 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const rawPerms = Array.isArray(req.body?.permissions) ? req.body.permissions : [];
    const permissions = rawPerms.filter((p: unknown): p is PermissionKey =>
      ALL_PERMISSIONS.includes(p as PermissionKey),
    );

    if (!name || !isValidEmail(email)) {
      res.status(400).json({ error: 'Provide a valid name and email address for the Client Admin.' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Initial password must be at least 8 characters.' });
      return;
    }
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      res.status(409).json({ error: 'An admin account with this email already exists.' });
      return;
    }

    const { hash, salt } = hashPassword(password);
    const client: AdminUserRecord = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      role: 'client',
      permissions,
      passwordHash: hash,
      salt,
      active: true,
      emailVerified: false,
      createdAt: new Date().toISOString(),
    };
    db.users.push(client);
    appendAudit(db, req.adminUser!.email, 'owner', 'CLIENT_CREATED', client.email, `Perms: ${permissions.join(', ')}`);
    saveDb(db);
    res.status(201).json({ user: sanitizeUser(client) });
  });

  app.put('/api/admin/users/:id', requireOwner, (req: AuthedRequest, res) => {
    const db = getDb();
    const idx = db.users.findIndex((u) => u.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    const target = db.users[idx];
    if (target.role === 'owner') {
      res.status(403).json({ error: 'The Super Admin / Owner account cannot be modified or suspended here.' });
      return;
    }

    const rawPerms = Array.isArray(req.body?.permissions) ? req.body.permissions : target.permissions;
    const permissions = rawPerms.filter((p: unknown): p is PermissionKey =>
      ALL_PERMISSIONS.includes(p as PermissionKey),
    );
    target.name = cleanText(req.body?.name, 60) || target.name;
    target.permissions = permissions;
    if (typeof req.body?.active === 'boolean') target.active = req.body.active;
    if (typeof req.body?.emailVerified === 'boolean') target.emailVerified = req.body.emailVerified;

    if (typeof req.body?.newPassword === 'string' && req.body.newPassword.length >= 8) {
      const { hash, salt } = hashPassword(req.body.newPassword);
      target.passwordHash = hash;
      target.salt = salt;
      for (const [tok, sess] of activeSessions.entries()) {
        if (sess.userId === target.id) activeSessions.delete(tok);
      }
    }
    if (!target.active) {
      for (const [tok, sess] of activeSessions.entries()) {
        if (sess.userId === target.id) activeSessions.delete(tok);
      }
    }

    appendAudit(
      db,
      req.adminUser!.email,
      'owner',
      'CLIENT_UPDATED',
      target.email,
      `Active: ${target.active} · Perms: ${permissions.join(', ')}`,
    );
    saveDb(db);
    res.json({ user: sanitizeUser(target) });
  });

  app.delete('/api/admin/users/:id', requireOwner, (req: AuthedRequest, res) => {
    const db = getDb();
    const target = db.users.find((u) => u.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    if (target.role === 'owner') {
      res.status(403).json({ error: 'Owner account cannot be deleted.' });
      return;
    }
    db.users = db.users.filter((u) => u.id !== req.params.id);
    // Revoke any live sessions belonging to removed client
    for (const [tok, sess] of activeSessions.entries()) {
      if (sess.userId === target.id) activeSessions.delete(tok);
    }
    appendAudit(db, req.adminUser!.email, 'owner', 'CLIENT_REMOVED', target.email);
    saveDb(db);
    res.json({ ok: true });
  });

  // ---------------- Owner-Only Backup & Recovery ----------------
  app.get('/api/admin/backup', requireOwner, (req: AuthedRequest, res) => {
    const db = getDb();
    appendAudit(db, req.adminUser!.email, 'owner', 'BACKUP_EXPORTED', 'database');
    saveDb(db);
    res.json({
      exportedAt: new Date().toISOString(),
      backup: {
        settings: db.settings,
        categories: db.categories,
        menu: db.menu,
        offers: db.offers,
        gallery: db.gallery,
        pages: db.pages,
        orders: db.orders,
        inquiries: db.inquiries,
        reviews: db.reviews,
      },
    });
  });

  app.post('/api/admin/restore', requireOwner, (req: AuthedRequest, res) => {
    const db = getDb();
    const backup = req.body?.backup;
    if (!backup || typeof backup !== 'object') {
      res.status(400).json({ error: 'Invalid backup payload.' });
      return;
    }
    if (backup.settings && typeof backup.settings === 'object') db.settings = backup.settings;
    if (Array.isArray(backup.categories)) db.categories = backup.categories;
    if (Array.isArray(backup.menu)) db.menu = backup.menu;
    if (Array.isArray(backup.offers)) db.offers = backup.offers;
    if (Array.isArray(backup.gallery)) db.gallery = backup.gallery;
    if (backup.pages && typeof backup.pages === 'object') {
      for (const key of ALL_PAGE_KEYS) {
        if (backup.pages[key]) db.pages[key] = backup.pages[key];
      }
    }
    if (Array.isArray(backup.orders)) db.orders = backup.orders;
    if (Array.isArray(backup.inquiries)) db.inquiries = backup.inquiries;
    if (Array.isArray(backup.reviews)) db.reviews = backup.reviews;

    // Intentionally never overwrite Owner/users credentials during content restore
    appendAudit(db, req.adminUser!.email, 'owner', 'BACKUP_RESTORED', 'database');
    saveDb(db);
    res.json({ ok: true });
  });

  // Mount Vite middlewares in dev, serve dist/ in production with SPA fallback
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Yummy Bites server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
