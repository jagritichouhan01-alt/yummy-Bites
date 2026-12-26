import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Download,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { useStore } from '../context/StoreContext';
import type {
  AdminUserPublic,
  AuditLogEntry,
  CategoryItem,
  ComboOffer,
  ContactInquiry,
  GalleryItem,
  MenuItem,
  OrderRecord,
  OrderStatus,
  PageKey,
  PageRecord,
  PermissionKey,
  ReviewItem,
  SiteSettings,
} from '../types';

type AdminTab =
  | 'pages'
  | 'orders'
  | 'menu'
  | 'categories'
  | 'offers'
  | 'gallery'
  | 'inquiries'
  | 'users'
  | 'audit'
  | 'settings';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Ready',
  'Out for Delivery',
  'Completed',
  'Cancelled',
];

const ALL_PERMISSION_OPTIONS: { key: PermissionKey; label: string }[] = [
  { key: 'home', label: 'Home' },
  { key: 'about', label: 'About Us' },
  { key: 'menu', label: 'Menu' },
  { key: 'gallery', label: 'Gallery' },
  { key: 'offers', label: 'Offers' },
  { key: 'services', label: 'Services' },
  { key: 'contact', label: 'Contact Us' },
  { key: 'faq', label: 'FAQ' },
  { key: 'footer', label: 'Footer' },
  { key: 'privacy', label: 'Privacy Policy' },
  { key: 'terms', label: 'Terms & Conditions' },
  { key: 'orders', label: 'Orders' },
  { key: 'inquiries', label: 'Inquiries & Reviews' },
];

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.readAsDataURL(file);
  });
}

export function AdminPage() {
  const { adminToken, adminUser, setAdminSession, refreshStorefront } = useStore();
  const [searchParams] = useSearchParams();

  // Auth states
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [usesEnvPasscode, setUsesEnvPasscode] = useState(false);
  const [email, setEmail] = useState('jagritichouhan01@gmail.com');
  const [ownerName, setOwnerName] = useState('Owner (Super Admin)');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Dashboard state
  const [tab, setTab] = useState<AdminTab>(() => {
    const t = searchParams.get('tab') as AdminTab | null;
    if (t && ['pages', 'orders', 'menu', 'categories', 'offers', 'gallery', 'inquiries', 'users', 'audit', 'settings'].includes(t)) {
      return t;
    }
    return 'pages';
  });
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [offers, setOffers] = useState<ComboOffer[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [pagesMap, setPagesMap] = useState<Partial<Record<PageKey, PageRecord>>>({});
  const [users, setUsers] = useState<AdminUserPublic[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  // Per-page CMS Editor state
  const [selectedPageKey, setSelectedPageKey] = useState<PageKey>(() => {
    const p = searchParams.get('page') as PageKey | null;
    return p || 'home';
  });
  const [pageHeading, setPageHeading] = useState('');
  const [pageSubheading, setPageSubheading] = useState('');
  const [pageBody, setPageBody] = useState('');
  const [pageCta, setPageCta] = useState('');
  const [pageExtra, setPageExtra] = useState('');

  // Order search/filter state
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [orderModeFilter, setOrderModeFilter] = useState('All');

  // Menu form state
  const [editingMenuId, setEditingMenuId] = useState<string | null>(null);
  const [mName, setMName] = useState('');
  const [mCat, setMCat] = useState('');
  const [mPrice, setMPrice] = useState('');
  const [mDesc, setMDesc] = useState('');
  const [mPrep, setMPrep] = useState('12–15 min');
  const [mImage, setMImage] = useState('');
  const [mVeg, setMVeg] = useState(true);
  const [mBest, setMBest] = useState(false);
  const [mAvail, setMAvail] = useState(true);

  // Category form state
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  // Offer form state
  const [editingOfferId, setEditingOfferId] = useState<string | null>(null);
  const [oTitle, setOTitle] = useState('');
  const [oSubtitle, setOSubtitle] = useState('Combo Deal');
  const [oDesc, setODesc] = useState('');
  const [oPrice, setOPrice] = useState('');
  const [oOrigPrice, setOOrigPrice] = useState('');
  const [oImage, setOImage] = useState('');
  const [oItemsText, setOItemsText] = useState('');
  const [oActive, setOActive] = useState(true);

  // Gallery form state
  const [gTitle, setGTitle] = useState('');
  const [gCat, setGCat] = useState('Food');
  const [gCaption, setGCaption] = useState('');
  const [gImage, setGImage] = useState('');

  // Client Admin user management state
  const [uName, setUName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uPassword, setUPassword] = useState('');
  const [uPerms, setUPerms] = useState<PermissionKey[]>(['menu', 'offers', 'gallery']);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editUserName, setEditUserName] = useState('');
  const [editUserPerms, setEditUserPerms] = useState<PermissionKey[]>([]);
  const [editUserNewPassword, setEditUserNewPassword] = useState('');

  const isOwner = adminUser?.role === 'owner';
  const hasPerm = useCallback(
    (p: PermissionKey) => Boolean(adminUser && (adminUser.role === 'owner' || adminUser.permissions.includes(p))),
    [adminUser],
  );

  const flash = (ok: string, err = '') => {
    setStatusMsg(ok);
    setErrorMsg(err);
    if (ok) window.setTimeout(() => setStatusMsg(''), 3200);
  };

  const authFetch = useCallback(
    async (url: string, init: RequestInit = {}) => {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(init.headers as Record<string, string> | undefined),
      };
      if (adminToken) {
        headers.Authorization = `Bearer ${adminToken}`;
      }
      const res = await fetch(url, { ...init, headers });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setAdminSession('', null);
        throw new Error('Session expired. Please sign in again.');
      }
      if (!res.ok) {
        throw new Error(data.error || 'Request failed.');
      }
      return data;
    },
    [adminToken, setAdminSession],
  );

  const checkStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/status', {
        headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : {},
      });
      const data = await res.json();
      setConfigured(Boolean(data.configured));
      setUsesEnvPasscode(Boolean(data.usesEnvPasscode));
      if (!data.authenticated && adminToken) {
        setAdminSession('', null);
      } else if (data.authenticated && data.user) {
        setAdminSession(adminToken, data.user);
      }
    } catch {
      setConfigured(true);
    }
  }, [adminToken, setAdminSession]);

  const loadDashboard = useCallback(async () => {
    if (!adminToken) return;
    try {
      const data = await authFetch('/api/admin/dashboard');
      setAdminSession(adminToken, data.user);
      setSettings(data.settings);
      setCategories(data.categories ?? []);
      setMenu(data.menu ?? []);
      setOffers(data.offers ?? []);
      setGallery(data.gallery ?? []);
      setOrders(data.orders ?? []);
      setInquiries(data.inquiries ?? []);
      setReviews(data.reviews ?? []);
      setPagesMap(data.pages ?? {});
      setUsers(data.users ?? []);
      setAuditLogs(data.auditLogs ?? []);
      if (!mCat && data.categories?.length > 0) {
        setMCat(data.categories[0].id);
      }
    } catch (err) {
      flash('', err instanceof Error ? err.message : 'Unable to load admin data.');
    }
  }, [adminToken, authFetch, mCat, setAdminSession]);

  useEffect(() => {
    void checkStatus();
  }, [checkStatus]);

  useEffect(() => {
    if (adminToken) {
      void loadDashboard();
    }
  }, [adminToken, loadDashboard]);

  // Sync query param changes when clicking "Edit Page" from public pages
  useEffect(() => {
    const t = searchParams.get('tab') as AdminTab | null;
    const p = searchParams.get('page') as PageKey | null;
    if (t) setTab(t);
    if (p) setSelectedPageKey(p);
  }, [searchParams]);

  // Load selected page draft into editor fields
  const editablePageKeys = useMemo(() => Object.keys(pagesMap) as PageKey[], [pagesMap]);
  useEffect(() => {
    if (editablePageKeys.length === 0) return;
    const activeKey = pagesMap[selectedPageKey] ? selectedPageKey : editablePageKeys[0];
    if (activeKey !== selectedPageKey) {
      setSelectedPageKey(activeKey);
      return;
    }
    const rec = pagesMap[activeKey];
    if (rec) {
      setPageHeading(rec.draft.heading);
      setPageSubheading(rec.draft.subheading);
      setPageBody(rec.draft.body);
      setPageCta(rec.draft.ctaText || '');
      setPageExtra(rec.draft.extraLine || '');
    }
  }, [pagesMap, selectedPageKey, editablePageKeys]);

  const activePageRecord = pagesMap[selectedPageKey] ?? null;
  const hasUnpublishedChanges = useMemo(() => {
    if (!activePageRecord) return false;
    return JSON.stringify(activePageRecord.draft) !== JSON.stringify(activePageRecord.published);
  }, [activePageRecord]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((ord) => {
      if (orderStatusFilter !== 'All' && ord.status !== orderStatusFilter) return false;
      if (orderModeFilter !== 'All' && ord.mode !== orderModeFilter) return false;
      if (q) {
        return (
          ord.orderNumber.toLowerCase().includes(q) ||
          ord.customerName.toLowerCase().includes(q) ||
          ord.phone.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, orderSearch, orderStatusFilter, orderModeFilter]);

  const handleUploadImage = async (e: ChangeEvent<HTMLInputElement>, onDone: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      const data = await authFetch('/api/admin/upload', {
        method: 'POST',
        body: JSON.stringify({ dataUrl }),
      });
      onDone(data.url);
      flash('Photo uploaded and ready to preview.');
    } catch (err) {
      flash('', err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      e.target.value = '';
    }
  };

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!configured && password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthBusy(true);
    try {
      const endpoint = configured ? '/api/admin/login' : '/api/admin/setup';
      const body = configured
        ? { email: email.trim(), password }
        : { email: email.trim(), name: ownerName.trim(), password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Authentication failed.');
      }
      setAdminSession(data.token, data.user);
      setPassword('');
      setConfirmPassword('');
      setConfigured(true);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : {},
      });
    } catch {
      // ignore
    }
    setAdminSession('', null);
  };

  const handleSavePageDraft = async (e: FormEvent) => {
    e.preventDefault();
    if (!activePageRecord) return;
    try {
      await authFetch(`/api/admin/pages/${selectedPageKey}/draft`, {
        method: 'PUT',
        body: JSON.stringify({
          heading: pageHeading,
          subheading: pageSubheading,
          body: pageBody,
          ctaText: pageCta,
          extraLine: pageExtra,
        }),
      });
      flash(`Saved draft for "${activePageRecord.label}". Click Publish to make it live.`);
      await loadDashboard();
    } catch (err) {
      flash('', err instanceof Error ? err.message : 'Failed to save draft.');
    }
  };

  const handlePublishPage = async () => {
    if (!activePageRecord) return;
    try {
      await authFetch(`/api/admin/pages/${selectedPageKey}/publish`, { method: 'POST' });
      flash(`Published "${activePageRecord.label}" — changes are now live on the website.`);
      await loadDashboard();
      await refreshStorefront();
    } catch (err) {
      flash('', err instanceof Error ? err.message : 'Publish failed.');
    }
  };

  const handleRestorePage = async () => {
    if (!activePageRecord) return;
    try {
      await authFetch(`/api/admin/pages/${selectedPageKey}/restore`, { method: 'POST' });
      flash(`Restored "${activePageRecord.label}" draft from published version.`);
      await loadDashboard();
    } catch (err) {
      flash('', err instanceof Error ? err.message : 'Restore failed.');
    }
  };

  // Menu helpers
  const resetMenuForm = () => {
    setEditingMenuId(null);
    setMName('');
    setMPrice('');
    setMDesc('');
    setMPrep('12–15 min');
    setMImage('');
    setMVeg(true);
    setMBest(false);
    setMAvail(true);
  };

  const handleSaveMenu = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name: mName,
        categoryId: mCat || categories[0]?.id,
        price: Number(mPrice),
        description: mDesc,
        prepTime: mPrep,
        image: mImage,
        isVeg: mVeg,
        bestseller: mBest,
        available: mAvail,
      };
      if (editingMenuId) {
        await authFetch(`/api/admin/menu/${editingMenuId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        flash('Menu item updated.');
      } else {
        await authFetch('/api/admin/menu', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        flash('Menu item added.');
      }
      resetMenuForm();
      await loadDashboard();
      await refreshStorefront();
    } catch (err) {
      flash('', err instanceof Error ? err.message : 'Failed to save menu item.');
    }
  };

  // Offer helpers
  const resetOfferForm = () => {
    setEditingOfferId(null);
    setOTitle('');
    setOSubtitle('Combo Deal');
    setODesc('');
    setOPrice('');
    setOOrigPrice('');
    setOImage('');
    setOItemsText('');
    setOActive(true);
  };

  const handleSaveOffer = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const existing = editingOfferId ? offers.find((o) => o.id === editingOfferId) : null;
      const images = oImage
        ? [oImage, ...(existing?.images.filter((img) => img !== oImage) ?? [])].slice(0, 4)
        : existing?.images ?? [];
      const payload = {
        title: oTitle,
        subtitle: oSubtitle,
        description: oDesc,
        price: Number(oPrice),
        originalPrice: Number(oOrigPrice) || Number(oPrice),
        images,
        itemsIncluded: oItemsText.split('\n').map((s) => s.trim()).filter(Boolean),
        active: oActive,
      };
      if (editingOfferId) {
        await authFetch(`/api/admin/offers/${editingOfferId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        flash('Combo offer updated.');
      } else {
        await authFetch('/api/admin/offers', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        flash('Combo offer created.');
      }
      resetOfferForm();
      await loadDashboard();
      await refreshStorefront();
    } catch (err) {
      flash('', err instanceof Error ? err.message : 'Failed to save combo offer.');
    }
  };

  // Backup Download / Restore
  const handleDownloadBackup = async () => {
    try {
      const data = await authFetch('/api/admin/backup');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `yummy-bites-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      flash('Backup JSON downloaded securely.');
    } catch (err) {
      flash('', err instanceof Error ? err.message : 'Backup export failed.');
    }
  };

  const handleRestoreBackup = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      await authFetch('/api/admin/restore', {
        method: 'POST',
        body: JSON.stringify({ backup: parsed.backup ?? parsed }),
      });
      flash('Backup restored safely. Owner & Client accounts preserved.');
      await loadDashboard();
      await refreshStorefront();
    } catch (err) {
      flash('', err instanceof Error ? err.message : 'Backup restore failed.');
    } finally {
      e.target.value = '';
    }
  };

  // ---------------- Auth Gate ----------------
  if (!adminToken || !adminUser) {
    return (
      <section className="py-16 lg:py-24">
        <div className="max-w-md mx-auto px-4">
          <div className="bg-white rounded-xl border border-[#E4DFD5] p-8 shadow-sm">
            <div className="w-11 h-11 rounded-lg bg-[#FAF3DD] flex items-center justify-center text-[#C8231D] mb-4">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-display text-2xl font-bold text-[#3B2314]">
              {configured === false ? 'Claim Super Admin Owner Account' : 'Yummy Bites Admin Sign-In'}
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#61544B]">
              {configured === false
                ? 'First-run setup: claim the permanent Super Admin / Owner account. No passwords are stored in code or plain text, and public registration locks automatically once claimed.'
                : usesEnvPasscode
                  ? 'Server ADMIN_PASSCODE is active. Owner or Client Admins may sign in with their assigned credentials.'
                  : 'Protected by server-side RBAC, scrypt password hashing, and brute-force rate limiting (5 attempts / 15 min).'}
            </p>

            <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
              {configured === false && (
                <div>
                  <label htmlFor="owner-name" className="block text-xs font-semibold text-[#3B2314] mb-1">
                    Owner Name
                  </label>
                  <input
                    id="owner-name"
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-md border border-[#E4DFD5] text-sm"
                  />
                </div>
              )}

              <div>
                <label htmlFor="admin-email" className="block text-xs font-semibold text-[#3B2314] mb-1">
                  Admin Email (Owner or Client)
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jagritichouhan01@gmail.com"
                  className="w-full h-11 px-3.5 rounded-md border border-[#E4DFD5] text-sm focus:outline-none focus:border-[#3B2314]"
                />
              </div>

              <div>
                <label htmlFor="admin-pass" className="block text-xs font-semibold text-[#3B2314] mb-1">
                  Password
                </label>
                <input
                  id="admin-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password (8+ chars)"
                  className="w-full h-11 px-3.5 rounded-md border border-[#E4DFD5] text-sm focus:outline-none focus:border-[#3B2314]"
                />
              </div>

              {configured === false && (
                <div>
                  <label htmlFor="admin-pass-confirm" className="block text-xs font-semibold text-[#3B2314] mb-1">
                    Confirm password
                  </label>
                  <input
                    id="admin-pass-confirm"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full h-11 px-3.5 rounded-md border border-[#E4DFD5] text-sm"
                  />
                </div>
              )}

              {authError && (
                <p className="text-xs font-medium text-[#C8231D]" role="alert">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authBusy || configured === null}
                className="w-full h-11 rounded-md bg-[#C8231D] text-white text-sm font-semibold hover:bg-[#EA6A10] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {authBusy
                  ? 'Verifying...'
                  : configured === false
                    ? 'Claim Owner Account'
                    : 'Sign In Securely'}
              </button>
            </form>

            <p className="mt-5 pt-4 border-t border-[#E4DFD5] text-[11px] leading-relaxed text-[#61544B]">
              Note: Client Admins who forget their password can ask the Owner to reset it under Users &amp; Roles. For Google Sign-In via Firebase Auth, connect Firebase in project settings.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const availableTabs: [AdminTab, string][] = [];
  if (editablePageKeys.length > 0) availableTabs.push(['pages', 'Pages & Footer']);
  if (hasPerm('orders')) availableTabs.push(['orders', `Orders (${orders.length})`]);
  if (hasPerm('menu')) {
    availableTabs.push(['menu', `Menu (${menu.length})`]);
    availableTabs.push(['categories', `Categories (${categories.length})`]);
  }
  if (hasPerm('offers')) availableTabs.push(['offers', `Offers (${offers.length})`]);
  if (hasPerm('gallery')) availableTabs.push(['gallery', `Gallery (${gallery.length})`]);
  if (hasPerm('inquiries')) availableTabs.push(['inquiries', `Inquiries (${inquiries.length + reviews.length})`]);
  if (isOwner) {
    availableTabs.push(['users', `Users & Roles (${users.length})`]);
    availableTabs.push(['audit', `Audit Logs (${auditLogs.length})`]);
  }
  if (isOwner || hasPerm('contact') || hasPerm('footer')) {
    availableTabs.push(['settings', isOwner ? 'Logo, Settings & Backups' : 'Contact Details']);
  }

  return (
    <div className="py-10 lg:py-12">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E4DFD5]">
          <div>
            <p className="text-xs font-semibold text-[#EA6A10] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              {isOwner ? 'Super Admin / Owner' : 'Client Admin'} · {adminUser.email}
            </p>
            <h1 className="font-display text-3xl font-bold text-[#3B2314]">
              Centralized Admin Dashboard
            </h1>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-md border border-[#E4DFD5] bg-white text-sm font-semibold text-[#3B2314] hover:border-[#C8231D] hover:text-[#C8231D] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2">
          {availableTabs.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`h-9 px-4 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                tab === id
                  ? 'bg-[#3B2314] text-white'
                  : 'bg-[#F2EFE9] text-[#3B2314] hover:bg-[#F4B41A]/40'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {statusMsg && (
          <p className="mt-4 text-sm font-medium text-[#1B6B3E]" role="status">
            {statusMsg}
          </p>
        )}
        {errorMsg && (
          <p className="mt-4 text-sm font-medium text-[#C8231D]" role="alert">
            {errorMsg}
          </p>
        )}

        {/* PAGES & FOOTER CMS TAB (Draft -> Save -> Publish) */}
        {tab === 'pages' && activePageRecord && (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-3 bg-white rounded-xl border border-[#E4DFD5] p-3 space-y-1">
              <p className="px-3 py-1.5 text-xs font-semibold text-[#61544B]">
                Assigned pages &amp; sections
              </p>
              {editablePageKeys.map((key) => {
                const rec = pagesMap[key]!;
                const dirty = JSON.stringify(rec.draft) !== JSON.stringify(rec.published);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedPageKey(key)}
                    className={`w-full px-3 py-2.5 rounded-md text-left text-sm flex items-center justify-between gap-2 cursor-pointer ${
                      selectedPageKey === key
                        ? 'bg-[#3B2314] text-white font-semibold'
                        : 'text-[#3B2314] hover:bg-[#F2EFE9]'
                    }`}
                  >
                    <span>{rec.label}</span>
                    {dirty && (
                      <span className="text-[10px] font-semibold text-[#F4B41A]">Draft</span>
                    )}
                  </button>
                );
              })}
            </div>

            <form
              onSubmit={handleSavePageDraft}
              className="lg:col-span-9 bg-white rounded-xl border border-[#E4DFD5] p-6 sm:p-8 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E4DFD5]">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#3B2314]">
                    Edit {activePageRecord.label}
                  </h2>
                  <p className="text-xs text-[#61544B] mt-0.5">
                    {hasUnpublishedChanges
                      ? 'Unpublished draft changes saved — public visitors still see the previous published version.'
                      : 'Draft matches the live published page.'}{' '}
                    Last published: {new Date(activePageRecord.publishedAt).toLocaleString('en-IN')}
                  </p>
                </div>

                {isOwner && hasUnpublishedChanges && (
                  <button
                    type="button"
                    onClick={() => void handleRestorePage()}
                    className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-[#E4DFD5] text-xs font-semibold text-[#3B2314] hover:bg-[#F2EFE9] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restore Published
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3B2314] mb-1">Heading</label>
                  <input
                    type="text"
                    required
                    value={pageHeading}
                    onChange={(e) => setPageHeading(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-md border border-[#E4DFD5] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2314] mb-1">
                    Subheading / Tagline
                  </label>
                  <input
                    type="text"
                    value={pageSubheading}
                    onChange={(e) => setPageSubheading(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-md border border-[#E4DFD5] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3B2314] mb-1">
                  Body Copy / Description
                </label>
                <textarea
                  rows={5}
                  value={pageBody}
                  onChange={(e) => setPageBody(e.target.value)}
                  className="w-full p-3.5 rounded-md border border-[#E4DFD5] text-sm resize-y"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3B2314] mb-1">
                    Primary Button / Link Label (optional)
                  </label>
                  <input
                    type="text"
                    value={pageCta}
                    onChange={(e) => setPageCta(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-md border border-[#E4DFD5] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2314] mb-1">
                    Secondary Label / Footer Note (optional)
                  </label>
                  <input
                    type="text"
                    value={pageExtra}
                    onChange={(e) => setPageExtra(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-md border border-[#E4DFD5] text-sm"
                  />
                </div>
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="submit"
                  className="h-11 px-6 rounded-md border border-[#3B2314] text-[#3B2314] text-sm font-semibold hover:bg-[#F2EFE9] cursor-pointer"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  onClick={() => void handlePublishPage()}
                  className="h-11 px-6 rounded-md bg-[#C8231D] text-white text-sm font-semibold hover:bg-[#EA6A10] cursor-pointer"
                >
                  Publish Live
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ORDERS TAB (Search, Filter & History) */}
        {tab === 'orders' && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#61544B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search by order #, customer name, or phone..."
                  className="w-full h-10 pl-9 pr-3 rounded-md border border-[#E4DFD5] bg-white text-sm"
                />
              </div>
              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="h-10 px-3 rounded-md border border-[#E4DFD5] bg-white text-sm"
              >
                <option value="All">All Statuses</option>
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select
                value={orderModeFilter}
                onChange={(e) => setOrderModeFilter(e.target.value)}
                className="h-10 px-3 rounded-md border border-[#E4DFD5] bg-white text-sm"
              >
                <option value="All">All Modes</option>
                <option value="Dine-in">Dine-in</option>
                <option value="Takeaway">Takeaway</option>
                <option value="Delivery">Delivery</option>
              </select>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="bg-white rounded-xl border border-[#E4DFD5] p-10 text-center text-sm text-[#61544B]">
                No matching orders found.
              </div>
            ) : (
              filteredOrders.map((ord) => (
                <article key={ord.id} className="bg-white rounded-xl border border-[#E4DFD5] p-6 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E4DFD5] pb-4">
                    <div>
                      <p className="font-display text-lg font-bold text-[#3B2314] tabular-nums">
                        #{ord.orderNumber} · {ord.customerName}
                      </p>
                      <p className="text-xs text-[#61544B] tabular-nums">
                        {ord.mode} · {ord.phone} · {new Date(ord.createdAt).toLocaleString('en-IN')}
                      </p>
                      {ord.address && <p className="text-xs text-[#61544B] mt-1">Address: {ord.address}</p>}
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <select
                        value={ord.status}
                        onChange={async (e) => {
                          try {
                            await authFetch(`/api/admin/orders/${ord.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ status: e.target.value }),
                            });
                            flash(`Updated #${ord.orderNumber} status.`);
                            await loadDashboard();
                          } catch (err) {
                            flash('', err instanceof Error ? err.message : 'Update failed.');
                          }
                        }}
                        className="h-9 px-3 rounded-md border border-[#E4DFD5] text-xs font-semibold bg-white"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>

                      <select
                        value={ord.paymentStatus}
                        onChange={async (e) => {
                          try {
                            await authFetch(`/api/admin/orders/${ord.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ paymentStatus: e.target.value }),
                            });
                            flash(`Updated payment status for #${ord.orderNumber}.`);
                            await loadDashboard();
                          } catch (err) {
                            flash('', err instanceof Error ? err.message : 'Update failed.');
                          }
                        }}
                        className="h-9 px-3 rounded-md border border-[#E4DFD5] text-xs font-semibold bg-white"
                      >
                        <option value="Pending Collection">Pending Collection</option>
                        <option value="Paid">Paid</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-1 text-sm">
                    {ord.items.map((item) => (
                      <div key={item.refId + item.kind} className="flex justify-between">
                        <span>{item.quantity} × {item.name}</span>
                        <span className="tabular-nums">₹{item.unitPrice * item.quantity}</span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-3 border-t border-[#E4DFD5] flex justify-between text-sm font-bold text-[#C8231D]">
                    <span>Total ({ord.paymentMethod})</span>
                    <span className="tabular-nums">₹{ord.total}</span>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* MENU ITEMS TAB */}
        {tab === 'menu' && (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form onSubmit={handleSaveMenu} className="lg:col-span-5 bg-white rounded-xl border border-[#E4DFD5] p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#3B2314]">
                {editingMenuId ? 'Edit Menu Item' : 'Add New Menu Item'}
              </h2>
              <input type="text" required value={mName} onChange={(e) => setMName(e.target.value)} placeholder="Dish name" className="w-full h-10 px-3 rounded-md border border-[#E4DFD5] text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <select value={mCat} onChange={(e) => setMCat(e.target.value)} className="h-10 px-3 rounded-md border border-[#E4DFD5] text-sm bg-white">
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <input type="number" min="1" required value={mPrice} onChange={(e) => setMPrice(e.target.value)} placeholder="Price (₹)" className="h-10 px-3 rounded-md border border-[#E4DFD5] text-sm tabular-nums" />
              </div>
              <textarea rows={3} value={mDesc} onChange={(e) => setMDesc(e.target.value)} placeholder="Short description" className="w-full p-3 rounded-md border border-[#E4DFD5] text-sm resize-none" />
              <input type="text" value={mPrep} onChange={(e) => setMPrep(e.target.value)} placeholder="Prep time" className="w-full h-10 px-3 rounded-md border border-[#E4DFD5] text-sm" />
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#3B2314]">Unique Dish Photo (preview before saving)</label>
                <div className="flex gap-2">
                  <input type="text" value={mImage} onChange={(e) => setMImage(e.target.value)} placeholder="/uploads/... or /src/assets/..." className="flex-1 h-10 px-3 rounded-md border border-[#E4DFD5] text-xs" />
                  <label className="h-10 px-3 rounded-md bg-[#F2EFE9] text-[#3B2314] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#F4B41A]/50">
                    <Upload className="w-3.5 h-3.5" />
                    Upload
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => void handleUploadImage(e, setMImage)} />
                  </label>
                </div>
                {mImage && (
                  <div className="w-32 aspect-[4/3] rounded-md overflow-hidden border border-[#E4DFD5]">
                    <ResilientImage src={mImage} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-4 text-xs font-medium text-[#3B2314]">
                <label className="inline-flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={mVeg} onChange={(e) => setMVeg(e.target.checked)} /> Veg</label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={mBest} onChange={(e) => setMBest(e.target.checked)} /> Bestseller</label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={mAvail} onChange={(e) => setMAvail(e.target.checked)} /> Enabled</label>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="flex-1 h-10 rounded-md bg-[#C8231D] text-white text-sm font-semibold cursor-pointer">
                  {editingMenuId ? 'Save Changes' : 'Add Item'}
                </button>
                {editingMenuId && (
                  <button type="button" onClick={resetMenuForm} className="h-10 px-4 rounded-md border border-[#E4DFD5] text-sm cursor-pointer">Cancel</button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {menu.map((item) => (
                <div key={item.id} className="bg-white rounded-lg border border-[#E4DFD5] p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-16 h-12 rounded overflow-hidden bg-[#F2EFE9] shrink-0">
                      <ResilientImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#3B2314] truncate">{item.name}</p>
                      <p className="text-xs text-[#61544B] tabular-nums">
                        ₹{item.price} · {item.isVeg ? 'Veg' : 'Non-Veg'} · {item.available ? 'Enabled' : 'Disabled'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        await authFetch(`/api/admin/menu/${item.id}`, {
                          method: 'PUT',
                          body: JSON.stringify({ ...item, available: !item.available }),
                        });
                        await loadDashboard();
                        await refreshStorefront();
                      }}
                      className={`h-8 px-2.5 rounded text-xs font-semibold cursor-pointer ${
                        item.available ? 'bg-[#1B6B3E]/10 text-[#1B6B3E]' : 'bg-[#F2EFE9] text-[#61544B]'
                      }`}
                    >
                      {item.available ? 'Disable' : 'Enable'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMenuId(item.id);
                        setMName(item.name);
                        setMCat(item.categoryId);
                        setMPrice(String(item.price));
                        setMDesc(item.description);
                        setMPrep(item.prepTime);
                        setMImage(item.image);
                        setMVeg(item.isVeg);
                        setMBest(item.bestseller);
                        setMAvail(item.available);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="p-2 rounded border border-[#E4DFD5] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await authFetch(`/api/admin/menu/${item.id}`, { method: 'DELETE' });
                        flash('Menu item deleted.');
                        await loadDashboard();
                        await refreshStorefront();
                      }}
                      className="p-2 rounded border border-[#E4DFD5] text-[#C8231D] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CATEGORIES TAB */}
        {tab === 'categories' && (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await authFetch('/api/admin/categories', { method: 'POST', body: JSON.stringify({ name: catName, description: catDesc }) });
                  setCatName(''); setCatDesc('');
                  flash('Category added.');
                  await loadDashboard(); await refreshStorefront();
                } catch (err) { flash('', err instanceof Error ? err.message : 'Failed.'); }
              }}
              className="lg:col-span-5 bg-white rounded-xl border border-[#E4DFD5] p-6 space-y-4"
            >
              <h2 className="font-display text-xl font-bold text-[#3B2314]">Add Category</h2>
              <input type="text" required value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="e.g. Fried Rice or Spring Rolls" className="w-full h-10 px-3 rounded-md border border-[#E4DFD5] text-sm" />
              <input type="text" value={catDesc} onChange={(e) => setCatDesc(e.target.value)} placeholder="Short subtitle" className="w-full h-10 px-3 rounded-md border border-[#E4DFD5] text-sm" />
              <button type="submit" className="inline-flex items-center justify-center gap-1.5 w-full h-10 rounded-md bg-[#C8231D] text-white text-sm font-semibold cursor-pointer">
                <Plus className="w-4 h-4" /> Add Category
              </button>
            </form>
            <div className="lg:col-span-7 space-y-2.5">
              {categories.map((cat) => (
                <div key={cat.id} className="bg-white rounded-lg border border-[#E4DFD5] px-4 py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-sm text-[#3B2314]">{cat.name}</p>
                    <p className="text-xs text-[#61544B]">{cat.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await authFetch(`/api/admin/categories/${cat.id}`, { method: 'DELETE' });
                        flash('Category deleted.');
                        await loadDashboard(); await refreshStorefront();
                      } catch (err) { flash('', err instanceof Error ? err.message : 'Cannot delete category.'); }
                    }}
                    className="p-2 rounded border border-[#E4DFD5] text-[#C8231D] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* OFFERS TAB */}
        {tab === 'offers' && (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form onSubmit={handleSaveOffer} className="lg:col-span-5 bg-white rounded-xl border border-[#E4DFD5] p-6 space-y-3.5">
              <h2 className="font-display text-xl font-bold text-[#3B2314]">{editingOfferId ? 'Edit Combo Offer' : 'Add Combo Offer'}</h2>
              <input type="text" required value={oTitle} onChange={(e) => setOTitle(e.target.value)} placeholder="Combo title" className="w-full h-10 px-3 rounded-md border border-[#E4DFD5] text-sm" />
              <input type="text" value={oSubtitle} onChange={(e) => setOSubtitle(e.target.value)} placeholder="Label (e.g. Pizza Combo)" className="w-full h-10 px-3 rounded-md border border-[#E4DFD5] text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" required value={oPrice} onChange={(e) => setOPrice(e.target.value)} placeholder="Combo price (₹)" className="h-10 px-3 rounded-md border border-[#E4DFD5] text-sm tabular-nums" />
                <input type="number" value={oOrigPrice} onChange={(e) => setOOrigPrice(e.target.value)} placeholder="Original price (₹)" className="h-10 px-3 rounded-md border border-[#E4DFD5] text-sm tabular-nums" />
              </div>
              <textarea rows={2} value={oDesc} onChange={(e) => setODesc(e.target.value)} placeholder="Description" className="w-full p-3 rounded-md border border-[#E4DFD5] text-sm resize-none" />
              <textarea rows={3} value={oItemsText} onChange={(e) => setOItemsText(e.target.value)} placeholder="Included items (one per line)" className="w-full p-3 rounded-md border border-[#E4DFD5] text-sm resize-none" />
              <div className="flex gap-2">
                <input type="text" value={oImage} onChange={(e) => setOImage(e.target.value)} placeholder="Lead photo URL" className="flex-1 h-10 px-3 rounded-md border border-[#E4DFD5] text-xs" />
                <label className="h-10 px-3 rounded-md bg-[#F2EFE9] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Upload
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => void handleUploadImage(e, setOImage)} />
                </label>
              </div>
              <label className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer"><input type="checkbox" checked={oActive} onChange={(e) => setOActive(e.target.checked)} /> Active on website</label>
              <div className="flex gap-2">
                <button type="submit" className="flex-1 h-10 rounded-md bg-[#C8231D] text-white text-sm font-semibold cursor-pointer">{editingOfferId ? 'Save Offer' : 'Create Offer'}</button>
                {editingOfferId && <button type="button" onClick={resetOfferForm} className="h-10 px-4 rounded-md border border-[#E4DFD5] text-sm cursor-pointer">Cancel</button>}
              </div>
            </form>
            <div className="lg:col-span-7 space-y-3">
              {offers.map((offer) => (
                <div key={offer.id} className="bg-white rounded-lg border border-[#E4DFD5] p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-sm text-[#3B2314]">{offer.title}</p>
                    <p className="text-xs text-[#61544B] tabular-nums">₹{offer.price} (was ₹{offer.originalPrice}) · {offer.active ? 'Active' : 'Paused'}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingOfferId(offer.id); setOTitle(offer.title); setOSubtitle(offer.subtitle);
                        setODesc(offer.description); setOPrice(String(offer.price)); setOOrigPrice(String(offer.originalPrice));
                        setOImage(offer.images[0] || ''); setOItemsText(offer.itemsIncluded.join('\n')); setOActive(offer.active);
                      }}
                      className="p-2 rounded border border-[#E4DFD5] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await authFetch(`/api/admin/offers/${offer.id}`, { method: 'DELETE' });
                        flash('Offer deleted.'); await loadDashboard(); await refreshStorefront();
                      }}
                      className="p-2 rounded border border-[#E4DFD5] text-[#C8231D] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* GALLERY TAB (with preview before publishing) */}
        {tab === 'gallery' && (
          <div className="mt-6 space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await authFetch('/api/admin/gallery', { method: 'POST', body: JSON.stringify({ title: gTitle, category: gCat, caption: gCaption, image: gImage }) });
                  setGTitle(''); setGCaption(''); setGImage('');
                  flash('Gallery photo published.'); await loadDashboard(); await refreshStorefront();
                } catch (err) { flash('', err instanceof Error ? err.message : 'Upload failed.'); }
              }}
              className="bg-white rounded-xl border border-[#E4DFD5] p-6 space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                <input type="text" required value={gTitle} onChange={(e) => setGTitle(e.target.value)} placeholder="Photo title" className="md:col-span-3 h-10 px-3 rounded-md border border-[#E4DFD5] text-sm" />
                <input type="text" value={gCat} onChange={(e) => setGCat(e.target.value)} placeholder="Category" className="md:col-span-2 h-10 px-3 rounded-md border border-[#E4DFD5] text-sm" />
                <input type="text" value={gCaption} onChange={(e) => setGCaption(e.target.value)} placeholder="Caption" className="md:col-span-3 h-10 px-3 rounded-md border border-[#E4DFD5] text-sm" />
                <label className="md:col-span-2 h-10 px-3 rounded-md bg-[#F2EFE9] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> {gImage ? 'Change Photo' : 'Upload Photo'}
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => void handleUploadImage(e, setGImage)} />
                </label>
                <button type="submit" className="md:col-span-2 h-10 rounded-md bg-[#C8231D] text-white text-sm font-semibold cursor-pointer">Publish Photo</button>
              </div>
              {gImage && (
                <div className="flex items-center gap-4 pt-2">
                  <div className="w-36 aspect-[4/3] rounded-md overflow-hidden border border-[#E4DFD5]">
                    <ResilientImage src={gImage} alt="Upload preview" className="w-full h-full object-cover" />
                  </div>
                  <p className="text-xs text-[#61544B]">Preview before publishing to the public Gallery.</p>
                </div>
              )}
            </form>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {gallery.map((g) => (
                <div key={g.id} className="bg-white rounded-lg border border-[#E4DFD5] overflow-hidden">
                  <div className="aspect-[4/3] bg-[#F2EFE9]">
                    <ResilientImage src={g.image} alt={g.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#3B2314] truncate">{g.title}</p>
                      <p className="text-[11px] text-[#61544B]">{g.category}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await authFetch(`/api/admin/gallery/${g.id}`, { method: 'DELETE' });
                        flash('Removed from gallery.'); await loadDashboard(); await refreshStorefront();
                      }}
                      className="p-1.5 text-[#C8231D] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* INQUIRIES & REVIEWS TAB */}
        {tab === 'inquiries' && (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold text-[#3B2314]">Contact Inquiries</h2>
              {inquiries.length === 0 ? <p className="text-sm text-[#61544B]">No inquiries received yet.</p> : inquiries.map((inq) => (
                <div key={inq.id} className="bg-white rounded-lg border border-[#E4DFD5] p-4 space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <p className="font-semibold text-sm text-[#3B2314]">{inq.name} · {inq.subject}</p>
                      <p className="text-xs text-[#61544B] tabular-nums">{inq.phone}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await authFetch(`/api/admin/inquiries/${inq.id}`, { method: 'PATCH', body: JSON.stringify({ resolved: !inq.resolved }) });
                        await loadDashboard();
                      }}
                      className={`text-xs font-semibold px-2.5 py-1 rounded cursor-pointer ${inq.resolved ? 'bg-[#1B6B3E] text-white' : 'bg-[#F4B41A] text-[#161210]'}`}
                    >
                      {inq.resolved ? 'Resolved' : 'Mark Resolved'}
                    </button>
                  </div>
                  <p className="text-sm text-[#61544B]">{inq.message}</p>
                </div>
              ))}
            </div>
            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold text-[#3B2314]">Customer Reviews</h2>
              {reviews.length === 0 ? <p className="text-sm text-[#61544B]">No reviews submitted yet.</p> : reviews.map((rev) => (
                <div key={rev.id} className="bg-white rounded-lg border border-[#E4DFD5] p-4 flex justify-between gap-3">
                  <div>
                    <p className="font-semibold text-sm text-[#3B2314]">{rev.customerName} · {rev.rating}/5</p>
                    <p className="text-sm text-[#61544B] mt-1">{rev.comment}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await authFetch(`/api/admin/reviews/${rev.id}`, { method: 'DELETE' });
                      await loadDashboard(); await refreshStorefront();
                    }}
                    className="p-2 text-[#C8231D] h-fit cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* OWNER ONLY: USERS & ROLE-BASED PERMISSIONS */}
        {tab === 'users' && isOwner && (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await authFetch('/api/admin/users', {
                    method: 'POST',
                    body: JSON.stringify({ name: uName, email: uEmail, password: uPassword, permissions: uPerms }),
                  });
                  setUName(''); setUEmail(''); setUPassword(''); setUPerms(['menu', 'offers', 'gallery']);
                  flash('Client Admin account created with assigned page permissions.');
                  await loadDashboard();
                } catch (err) {
                  flash('', err instanceof Error ? err.message : 'Could not create user.');
                }
              }}
              className="lg:col-span-5 bg-white rounded-xl border border-[#E4DFD5] p-6 space-y-4"
            >
              <h2 className="font-display text-xl font-bold text-[#3B2314]">Add Client Admin</h2>
              <input type="text" required value={uName} onChange={(e) => setUName(e.target.value)} placeholder="Staff / Client Name" className="w-full h-10 px-3 rounded-md border border-[#E4DFD5] text-sm" />
              <input type="email" required value={uEmail} onChange={(e) => setUEmail(e.target.value)} placeholder="client@example.com" className="w-full h-10 px-3 rounded-md border border-[#E4DFD5] text-sm" />
              <input type="password" required minLength={8} value={uPassword} onChange={(e) => setUPassword(e.target.value)} placeholder="Temporary password (8+ chars)" className="w-full h-10 px-3 rounded-md border border-[#E4DFD5] text-sm" />

              <div>
                <p className="text-xs font-semibold text-[#3B2314] mb-2">Assign allowed pages &amp; features</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {ALL_PERMISSION_OPTIONS.map((opt) => (
                    <label key={opt.key} className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={uPerms.includes(opt.key)}
                        onChange={(e) =>
                          setUPerms((prev) =>
                            e.target.checked ? [...prev, opt.key] : prev.filter((k) => k !== opt.key),
                          )
                        }
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
              </div>

              <button type="submit" className="w-full h-10 rounded-md bg-[#C8231D] text-white text-sm font-semibold cursor-pointer">
                Create Client Admin
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {users.map((u) => {
                const isEditing = editingUserId === u.id;
                return (
                  <div key={u.id} className="bg-white rounded-xl border border-[#E4DFD5] p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-sm text-[#3B2314]">
                          {u.name} · {u.role === 'owner' ? 'Super Admin / Owner' : 'Client Admin'}
                        </p>
                        <p className="text-xs text-[#61544B]">{u.email} · {u.active ? 'Active' : 'Suspended'}</p>
                      </div>
                      {u.role !== 'owner' && (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (isEditing) {
                                setEditingUserId(null);
                                setEditUserNewPassword('');
                              } else {
                                setEditingUserId(u.id);
                                setEditUserName(u.name);
                                setEditUserPerms([...u.permissions]);
                                setEditUserNewPassword('');
                              }
                            }}
                            className="h-8 px-3 rounded border border-[#E4DFD5] text-xs font-semibold text-[#3B2314] hover:bg-[#F2EFE9] cursor-pointer"
                          >
                            {isEditing ? 'Close' : 'Edit / Reset'}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await authFetch(`/api/admin/users/${u.id}`, {
                                  method: 'PUT',
                                  body: JSON.stringify({ active: !u.active, permissions: u.permissions }),
                                });
                                flash(`${u.email} ${u.active ? 'suspended' : 'reactivated'}.`);
                                await loadDashboard();
                              } catch (err) {
                                flash('', err instanceof Error ? err.message : 'Update failed.');
                              }
                            }}
                            className="h-8 px-3 rounded border border-[#E4DFD5] text-xs font-semibold cursor-pointer"
                          >
                            {u.active ? 'Suspend' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await authFetch(`/api/admin/users/${u.id}`, { method: 'DELETE' });
                                if (isEditing) setEditingUserId(null);
                                flash('Client Admin removed.');
                                await loadDashboard();
                              } catch (err) {
                                flash('', err instanceof Error ? err.message : 'Remove failed.');
                              }
                            }}
                            className="h-8 px-3 rounded border border-[#E4DFD5] text-xs font-semibold text-[#C8231D] cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-[#61544B]">
                      Permissions: {u.role === 'owner' ? 'All pages, security, users, backups & orders (locked)' : u.permissions.join(', ') || 'None'}
                    </p>

                    {u.role !== 'owner' && isEditing && (
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          if (editUserNewPassword && editUserNewPassword.length < 8) {
                            flash('', 'New password must be at least 8 characters.');
                            return;
                          }
                          try {
                            await authFetch(`/api/admin/users/${u.id}`, {
                              method: 'PUT',
                              body: JSON.stringify({
                                name: editUserName,
                                permissions: editUserPerms,
                                ...(editUserNewPassword ? { newPassword: editUserNewPassword } : {}),
                              }),
                            });
                            setEditingUserId(null);
                            setEditUserNewPassword('');
                            flash(
                              editUserNewPassword
                                ? `Updated permissions and reset password for ${u.email}. Active sessions signed out.`
                                : `Updated permissions for ${u.email}.`,
                            );
                            await loadDashboard();
                          } catch (err) {
                            flash('', err instanceof Error ? err.message : 'Update failed.');
                          }
                        }}
                        className="pt-3 mt-2 border-t border-[#E4DFD5] space-y-3"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-semibold text-[#3B2314] mb-1">Display Name</label>
                            <input
                              type="text"
                              required
                              value={editUserName}
                              onChange={(e) => setEditUserName(e.target.value)}
                              className="w-full h-9 px-3 rounded-md border border-[#E4DFD5] text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-[#3B2314] mb-1">Reset Password (optional)</label>
                            <input
                              type="password"
                              minLength={8}
                              value={editUserNewPassword}
                              onChange={(e) => setEditUserNewPassword(e.target.value)}
                              placeholder="Leave blank to keep current"
                              className="w-full h-9 px-3 rounded-md border border-[#E4DFD5] text-xs"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                          {ALL_PERMISSION_OPTIONS.map((opt) => (
                            <label key={opt.key} className="inline-flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={editUserPerms.includes(opt.key)}
                                onChange={(e) =>
                                  setEditUserPerms((prev) =>
                                    e.target.checked ? [...prev, opt.key] : prev.filter((k) => k !== opt.key),
                                  )
                                }
                              />
                              {opt.label}
                            </label>
                          ))}
                        </div>
                        <button
                          type="submit"
                          className="h-9 px-4 rounded-md bg-[#3B2314] text-white text-xs font-semibold hover:bg-[#C8231D] cursor-pointer"
                        >
                          Save Changes
                        </button>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* OWNER ONLY: AUDIT LOGS */}
        {tab === 'audit' && isOwner && (
          <div className="mt-6 bg-white rounded-xl border border-[#E4DFD5] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF9F6] border-b border-[#E4DFD5] text-[#3B2314]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Time</th>
                    <th className="px-4 py-3 font-semibold">Actor</th>
                    <th className="px-4 py-3 font-semibold">Action</th>
                    <th className="px-4 py-3 font-semibold">Target</th>
                    <th className="px-4 py-3 font-semibold">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4DFD5]">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="px-4 py-3 text-[#61544B] tabular-nums whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#3B2314]">{log.actorEmail}</td>
                      <td className="px-4 py-3 font-semibold text-[#C8231D] whitespace-nowrap">{log.action}</td>
                      <td className="px-4 py-3 text-[#3B2314]">{log.target}</td>
                      <td className="px-4 py-3 text-[#61544B]">{log.details || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* LOGO, SETTINGS & OWNER BACKUPS TAB */}
        {tab === 'settings' && settings && (
          <div className="mt-6 max-w-2xl space-y-8">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await authFetch('/api/admin/settings', { method: 'PUT', body: JSON.stringify(settings) });
                  flash('Settings saved and updated across the website.');
                  await refreshStorefront();
                } catch (err) {
                  flash('', err instanceof Error ? err.message : 'Save failed.');
                }
              }}
              className="bg-white rounded-xl border border-[#E4DFD5] p-6 sm:p-8 space-y-5"
            >
              <h2 className="font-display text-xl font-bold text-[#3B2314]">
                {isOwner ? 'Official Logo & Restaurant Details' : 'Contact Details'}
              </h2>

              {isOwner && (
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#3B2314]">Official Yummy Bites Logo</label>
                  <div className="flex items-center gap-3">
                    <input type="text" value={settings.logoUrl} onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })} placeholder="Upload PNG/JPG/WebP logo" className="flex-1 h-10 px-3 rounded-md border border-[#E4DFD5] text-xs" />
                    <label className="h-10 px-4 rounded-md bg-[#F4B41A] text-[#161210] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" /> Upload Logo
                      <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => void handleUploadImage(e, (url) => setSettings({ ...settings, logoUrl: url }))} />
                    </label>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3B2314] mb-1">Official Phone Number</label>
                  <input type="text" value={settings.phonePlaceholder} onChange={(e) => setSettings({ ...settings, phonePlaceholder: e.target.value })} placeholder="Add official phone number" className="w-full h-10 px-3 rounded-md border border-[#E4DFD5] text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2314] mb-1">Official Email</label>
                  <input type="email" value={settings.emailPlaceholder} onChange={(e) => setSettings({ ...settings, emailPlaceholder: e.target.value })} placeholder="Add official email" className="w-full h-10 px-3 rounded-md border border-[#E4DFD5] text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3B2314] mb-1">WhatsApp Number</label>
                  <input type="text" value={settings.whatsappNumber} onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })} placeholder="91XXXXXXXXXX" className="w-full h-10 px-3 rounded-md border border-[#E4DFD5] text-sm tabular-nums" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3B2314] mb-1">Opening Hours</label>
                  <input type="text" value={settings.openingHours} onChange={(e) => setSettings({ ...settings, openingHours: e.target.value })} className="w-full h-10 px-3 rounded-md border border-[#E4DFD5] text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3B2314] mb-1">Confirmed Location</label>
                <input type="text" value={settings.location} onChange={(e) => setSettings({ ...settings, location: e.target.value })} className="w-full h-10 px-3 rounded-md border border-[#E4DFD5] text-sm" />
              </div>

              {isOwner && (
                <>
                  <label className="inline-flex items-center gap-2 text-sm font-medium text-[#3B2314] cursor-pointer">
                    <input type="checkbox" checked={settings.deliveryAvailable} onChange={(e) => setSettings({ ...settings, deliveryAvailable: e.target.checked })} />
                    Enable Home Delivery at checkout
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#3B2314] mb-1">Delivery Fee (₹)</label>
                      <input type="number" min="0" value={settings.deliveryFee} onChange={(e) => setSettings({ ...settings, deliveryFee: Number(e.target.value) })} className="w-full h-10 px-3 rounded-md border border-[#E4DFD5] text-sm tabular-nums" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#3B2314] mb-1">Free Delivery (₹+)</label>
                      <input type="number" min="0" value={settings.freeDeliveryThreshold} onChange={(e) => setSettings({ ...settings, freeDeliveryThreshold: Number(e.target.value) })} className="w-full h-10 px-3 rounded-md border border-[#E4DFD5] text-sm tabular-nums" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#3B2314] mb-1">GST Rate</label>
                      <input type="number" step="0.01" min="0" max="0.28" value={settings.gstRate} onChange={(e) => setSettings({ ...settings, gstRate: Number(e.target.value) })} className="w-full h-10 px-3 rounded-md border border-[#E4DFD5] text-sm tabular-nums" />
                    </div>
                  </div>
                </>
              )}

              <button type="submit" className="h-11 px-7 rounded-md bg-[#C8231D] text-white text-sm font-semibold hover:bg-[#EA6A10] cursor-pointer">
                Save Settings
              </button>
            </form>

            {isOwner && (
              <div className="bg-white rounded-xl border border-[#E4DFD5] p-6 space-y-4">
                <h2 className="font-display text-xl font-bold text-[#3B2314]">Backup &amp; Recovery</h2>
                <p className="text-sm text-[#61544B]">
                  Export a JSON snapshot of all pages, menu items, categories, offers, gallery, orders, and inquiries. Restoring preserves Owner &amp; Client Admin credentials safely.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => void handleDownloadBackup()}
                    className="inline-flex items-center gap-2 h-10 px-5 rounded-md bg-[#3B2314] text-white text-sm font-semibold cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Export Backup
                  </button>
                  <label className="inline-flex items-center gap-2 h-10 px-5 rounded-md border border-[#3B2314] text-[#3B2314] text-sm font-semibold cursor-pointer hover:bg-[#F2EFE9]">
                    <Upload className="w-4 h-4" />
                    Restore Backup JSON
                    <input type="file" accept="application/json" className="sr-only" onChange={(e) => void handleRestoreBackup(e)} />
                  </label>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
