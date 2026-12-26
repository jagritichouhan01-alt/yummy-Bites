import { useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, ShoppingCart, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EditPageButton } from './EditPageButton';
import { YummyLogo } from './YummyLogo';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About Us' },
  { to: '/menu', label: 'Menu' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/offers', label: 'Offers' },
  { to: '/services', label: 'Services' },
  { to: '/contact', label: 'Contact Us' },
];

export function SiteLayout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { cartCount, cartSubtotal, settings, pages, toast, dismissToast, adminUser } = useStore();
  const location = useLocation();
  const footerCms = pages.footer;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#161210]">
      {/* Consistent Site Header — All pages always accessible at top */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E4DFD5]">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8231D] rounded shrink-0"
          >
            <YummyLogo size="sm" />
          </Link>

          {/* Desktop Navigation */}
          <nav
            className="hidden lg:flex items-center gap-4 xl:gap-6 text-[13px] xl:text-sm font-medium overflow-x-auto"
            aria-label="Primary navigation"
          >
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    isActive
                      ? 'text-[#C8231D] border-[#F4B41A] font-semibold'
                      : 'text-[#3B2314] border-transparent hover:text-[#EA6A10]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <NavLink
              to="/cart"
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors tabular-nums ${
                  isActive
                    ? 'text-[#C8231D] border-[#F4B41A] font-semibold'
                    : 'text-[#3B2314] border-transparent hover:text-[#EA6A10]'
                }`
              }
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Cart{cartCount > 0 ? ` (${cartCount})` : ''}</span>
            </NavLink>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 shrink-0">

            <Link
              to="/cart"
              aria-label={`View cart (${cartCount} items)`}
              className="lg:hidden relative inline-flex items-center justify-center w-9 h-9 rounded-md border border-[#E4DFD5] text-[#3B2314] hover:border-[#C8231D]"
            >
              <ShoppingCart className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C8231D] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </Link>

            <Link
              to="/menu"
              className="inline-flex items-center justify-center h-9 sm:h-10 px-3.5 sm:px-5 rounded-md bg-[#C8231D] text-white text-xs sm:text-sm font-semibold hover:bg-[#A31B16] transition-colors whitespace-nowrap shrink-0"
            >
              Order Now
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-md border border-[#E4DFD5] text-[#3B2314] hover:border-[#3B2314] cursor-pointer"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Always-Visible Top Page Strip on Tablet & Mobile (< lg) */}
        <nav
          className="lg:hidden border-t border-[#E4DFD5] bg-[#FAF9F6] px-3 sm:px-6 h-9 flex items-center gap-4 overflow-x-auto"
          aria-label="All pages"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `text-xs whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors ${
                  isActive
                    ? 'text-[#C8231D] border-[#F4B41A] font-semibold'
                    : 'text-[#3B2314] border-transparent hover:text-[#EA6A10] font-medium'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <NavLink
            to="/cart"
            className={({ isActive }) =>
              `text-xs whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors tabular-nums ${
                isActive
                  ? 'text-[#C8231D] border-[#F4B41A] font-semibold'
                  : 'text-[#3B2314] border-transparent hover:text-[#EA6A10] font-medium'
              }`
            }
          >
            Cart{cartCount > 0 ? ` (${cartCount})` : ''}
          </NavLink>
        </nav>

        {/* Mobile Hamburger Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#E4DFD5] bg-white px-4 py-4 space-y-1">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2.5 rounded-md text-sm font-medium ${
                    isActive
                      ? 'bg-[#FAF3DD] text-[#C8231D] font-semibold'
                      : 'text-[#3B2314] hover:bg-[#F2EFE9]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <NavLink
              to="/cart"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2.5 rounded-md text-sm font-medium tabular-nums ${
                  isActive
                    ? 'bg-[#FAF3DD] text-[#C8231D] font-semibold'
                    : 'text-[#3B2314] hover:bg-[#F2EFE9]'
                }`
              }
            >
              Cart ({cartCount})
            </NavLink>
            <NavLink
              to="/faq"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-md text-sm font-medium text-[#3B2314] hover:bg-[#F2EFE9]"
            >
              FAQ
            </NavLink>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Consistent Editable Brand Footer */}
      <footer className="bg-[#161210] text-white border-t-4 border-[#F4B41A]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-white/15">
            <div>
              <YummyLogo size="md" inverted />
              <p className="mt-3 text-sm font-semibold text-[#F4B41A]">
                {footerCms.subheading || settings.tagline}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#CFC8C1]">{footerCms.body}</p>
              <div className="mt-4">
                <EditPageButton pageKey="footer" label="Edit Footer" />
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#F4B41A] mb-3">Quick Links</h3>
              <ul className="space-y-2 text-sm text-[#CFC8C1]">
                <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
                <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
                <li><Link to="/menu" className="hover:text-white transition-colors">Menu</Link></li>
                <li><Link to="/gallery" className="hover:text-white transition-colors">Gallery</Link></li>
                <li><Link to="/offers" className="hover:text-white transition-colors">Offers &amp; Combos</Link></li>
                <li><Link to="/services" className="hover:text-white transition-colors">Our Services</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#F4B41A] mb-3">Information</h3>
              <ul className="space-y-2 text-sm text-[#CFC8C1]">
                <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
                <li><Link to="/cart" className="hover:text-white transition-colors">Cart</Link></li>
                <li><Link to="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
                <li><Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-white transition-colors">Terms &amp; Conditions</Link></li>
                <li><Link to="/admin" className="hover:text-[#F4B41A] transition-colors">{footerCms.ctaText || 'Admin Portal'}</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#F4B41A] mb-3">Visit &amp; Contact</h3>
              <p className="text-sm text-[#CFC8C1] leading-relaxed">{settings.location}</p>
              <p className="mt-2 text-sm text-[#CFC8C1]">{settings.openingHours}</p>
              <p className="mt-2 text-sm text-[#CFC8C1]">
                Phone: {settings.phonePlaceholder || 'Add official number in Admin'}
              </p>
              <p className="mt-1 text-sm text-[#CFC8C1]">
                Email: {settings.emailPlaceholder || 'Add official email in Admin'}
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A89F96]">
            <div>
              <p>© {new Date().getFullYear()} {footerCms.heading || settings.restaurantName}. City Center, Dhanbad, Jharkhand, India.</p>
              <p className="mt-1">{footerCms.extraLine || `${settings.tagline} · All prices in Indian Rupees (₹)`}</p>
            </div>
            <Link
              to="/admin"
              className="inline-flex items-center h-9 px-4 rounded-md bg-[#F4B41A] text-[#161210] text-xs font-semibold hover:bg-[#EA6A10] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {adminUser
                ? `Admin Panel (${adminUser.role === 'owner' ? 'Owner' : 'Client'})`
                : 'Admin Panel'}
            </Link>
          </div>
        </div>
      </footer>

      {/* Cart Feedback Toast */}
      {toast && location.pathname !== '/cart' && location.pathname !== '/checkout' && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#3B2314] text-white px-4 py-3 rounded-md shadow-xl border border-[#F4B41A]/50 flex items-center gap-4 text-sm"
        >
          <span className="truncate">{toast}</span>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/cart"
              onClick={dismissToast}
              className="text-xs font-semibold text-[#F4B41A] hover:text-white whitespace-nowrap tabular-nums"
            >
              Cart · ₹{cartSubtotal}
            </Link>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="text-white/70 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
