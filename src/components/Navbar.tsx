import { useState } from 'react';
import { Menu, Moon, ShoppingBag, Sun, X } from 'lucide-react';
import type { AppRoute } from '../types';

interface Props {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  cartCount: number;
  compareCount: number;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  userName: string | null;
  isAdmin: boolean;
  onOpenAuth: () => void;
}

const PRIMARY_NAV: Array<{ route: AppRoute; label: string }> = [
  { route: 'ai-generator', label: 'AI Generator' },
  { route: 'products', label: 'Components & Kits' },
  { route: 'cart', label: 'Cart' },
  { route: 'track', label: 'Delivery & Tracking' },
];

export function Navbar({
  route,
  onNavigate,
  cartCount,
  darkMode,
  onToggleDarkMode,
  userName,
  isAdmin,
  onOpenAuth,
}: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (target: AppRoute) => {
    onNavigate(target);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#060D1F]/95 backdrop-blur border-b border-[#172544] no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Logo & Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="inline-flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] rounded"
        >
          <img
            src="/assets/aistudio/WhatsApp_Image_2026-12-22_at_12.19.03_PM_8b1b6cd9.jpeg"
            alt="NEXORA TECH Logo"
            className="w-8 h-8 rounded-lg object-cover border border-[#06B6D4]/40 shrink-0"
          />
          <span>
            NEXORA <span className="text-[#06B6D4]">TECH</span>
          </span>
        </button>

        {/* Zone 2: Requested primary views */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#CBD5E1]" aria-label="Primary navigation">
          {PRIMARY_NAV.map((item) => {
            const active =
              route === item.route ||
              (item.route === 'products' && route === 'product-detail') ||
              (item.route === 'track' && route === 'delivery');
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`inline-flex items-center gap-1.5 py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:text-white ${
                  active
                    ? 'border-[#06B6D4] text-white'
                    : 'border-transparent hover:text-white hover:border-[#3B82F6]/60'
                }`}
              >
                {item.route === 'cart' && <ShoppingBag className="w-3.5 h-3.5 text-[#06B6D4]" aria-hidden="true" />}
                {item.label}
                {item.route === 'cart' && (
                  <span className="ml-0.5 px-1.5 py-0.5 text-[11px] font-bold tabular-nums rounded bg-[#06B6D4] text-[#060D1F] leading-none">
                    {cartCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme Toggle & Account Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#CBD5E1] hover:text-white hover:bg-[#13213F] transition-colors shrink-0"
          >
            {darkMode ? <Sun className="w-4 h-4 text-[#FBBF24]" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => (userName ? handleNav(isAdmin ? 'admin' : 'profile') : onOpenAuth())}
            className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-semibold text-[#060D1F] bg-[#06B6D4] rounded-lg hover:bg-[#22D3EE] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            {userName ? (isAdmin ? 'Admin Portal' : userName.split(' ')[0]) : 'Sign In'}
          </button>

          <button
            type="button"
            onClick={() => handleNav('cart')}
            aria-label={`Cart with ${cartCount} items`}
            className="md:hidden inline-flex items-center gap-1 px-2.5 py-2 text-xs font-bold text-[#060D1F] bg-[#06B6D4] rounded-lg"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="tabular-nums">{cartCount}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#E2E8F0] hover:bg-[#13213F] rounded-lg"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#172544] bg-[#060D1F] px-4 py-4 space-y-1">
          {PRIMARY_NAV.map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => handleNav(item.route)}
              className={`flex items-center justify-between w-full text-left px-3 py-3 text-sm font-medium rounded-lg ${
                route === item.route ? 'bg-[#13213F] text-[#06B6D4]' : 'text-[#CBD5E1] hover:bg-[#0D1A33]'
              }`}
            >
              <span>{item.label}</span>
              {item.route === 'cart' && (
                <span className="px-2 py-0.5 text-[11px] font-bold rounded bg-[#06B6D4] text-[#060D1F] tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleNav('delivery')}
            className="block w-full text-left px-3 py-3 text-sm font-medium text-[#CBD5E1] hover:bg-[#0D1A33] rounded-lg"
          >
            Live Location Checkout
          </button>
          <button
            type="button"
            onClick={() => handleNav('learn')}
            className="block w-full text-left px-3 py-3 text-sm font-medium text-[#CBD5E1] hover:bg-[#0D1A33] rounded-lg"
          >
            Learning Center
          </button>
          <button
            type="button"
            onClick={() => handleNav('orders')}
            className="block w-full text-left px-3 py-3 text-sm font-medium text-[#CBD5E1] hover:bg-[#0D1A33] rounded-lg"
          >
            Orders &amp; Invoices
          </button>
          <div className="pt-2 border-t border-[#172544]">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                if (userName) handleNav(isAdmin ? 'admin' : 'profile');
                else onOpenAuth();
              }}
              className="w-full px-4 py-3 text-sm font-semibold text-[#060D1F] bg-[#06B6D4] rounded-lg hover:bg-[#22D3EE]"
            >
              {userName ? `Account (${userName.split(' ')[0]})` : 'Sign In / Register'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
