import { useEffect, useRef, useState } from 'react';
import { Menu, Search, ShoppingBag, User as UserIcon, X } from 'lucide-react';
import type { CategoryFilter, User } from '../types';

export type ActiveRoute =
  | 'storefront'
  | 'product'
  | 'auth'
  | 'profile'
  | 'checkout'
  | 'confirmation'
  | 'orders';

interface NavbarProps {
  activeRoute: ActiveRoute;
  activeCategory: CategoryFilter;
  searchQuery: string;
  user: User | null;
  cartCount: number;
  onSelectCategory: (category: CategoryFilter) => void;
  onSearchChange: (value: string) => void;
  onNavigate: (route: ActiveRoute) => void;
  onOpenCart: () => void;
}

const NAV_CATEGORIES: Array<{ label: string; value: CategoryFilter }> = [
  { label: 'ALL', value: 'All' },
  { label: 'MEN', value: 'Men' },
  { label: 'WOMEN', value: 'Women' },
  { label: 'KIDS', value: 'Kids' },
  { label: 'ACCESSORIES', value: 'Accessories' },
];

export function Navbar({
  activeRoute,
  activeCategory,
  searchQuery,
  user,
  cartCount,
  onSelectCategory,
  onSearchChange,
  onNavigate,
  onOpenCart,
}: NavbarProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  const firstName = user ? user.fullName.trim().split(/\s+/)[0].toUpperCase() : null;

  const handleCategoryClick = (cat: CategoryFilter) => {
    onSelectCategory(cat);
    setMobileMenuOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-[#ffffff] border-b border-[#000000] shadow-[0_4px_5px_0_rgba(0,0,0,0.05)]">
      <div className="mx-auto flex h-[60px] w-full max-w-[1440px] items-center justify-between px-4 md:px-6 lg:px-8">
        {/* Left Zone: Desktop Categories + Mobile Menu Trigger */}
        <div className="flex flex-1 items-center">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center text-[#000000] lg:hidden cursor-pointer"
          >
            {mobileMenuOpen ? <X size={18} strokeWidth={1.25} /> : <Menu size={18} strokeWidth={1.25} />}
          </button>

          <nav aria-label="Primary categories" className="hidden lg:flex items-center gap-6">
            {NAV_CATEGORIES.map((item) => {
              const isActive =
                activeRoute === 'storefront' && activeCategory === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => handleCategoryClick(item.value)}
                  className={`atelier-nav-link py-1 border-b transition-colors cursor-pointer ${
                    isActive
                      ? 'border-[#000000]'
                      : 'border-transparent hover:border-[#000000]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Center Zone: Stacked Editorial Brand Wordmark */}
        <div className="flex shrink-0 items-center justify-center">
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              onSelectCategory('All');
              setMobileMenuOpen(false);
            }}
            aria-label="MODAVÉ Home"
            className="flex flex-col items-center justify-center leading-none text-[#000000] cursor-pointer px-2 py-1"
          >
            <span className="text-[15px] md:text-[17px] tracking-[0.18em] uppercase font-normal whitespace-nowrap">
              MODAVÉ
            </span>
            <span className="mt-[2px] text-[8px] tracking-[0.26em] uppercase text-[#4c4c4a] whitespace-nowrap">
              ATELIER
            </span>
          </button>
        </div>

        {/* Right Zone: Search, Account, Orders, Bag */}
        <div className="flex flex-1 items-center justify-end gap-4 md:gap-6">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Toggle product search"
            aria-expanded={searchOpen}
            className="inline-flex items-center gap-1.5 atelier-nav-link py-1 border-b border-transparent hover:border-[#000000] cursor-pointer"
          >
            <Search size={14} strokeWidth={1.25} aria-hidden="true" />
            <span className="hidden sm:inline">SEARCH</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate(user ? 'profile' : 'auth');
            }}
            aria-label={user ? `Account profile for ${user.fullName}` : 'Login or Register'}
            className={`inline-flex items-center gap-1.5 atelier-nav-link py-1 border-b cursor-pointer ${
              activeRoute === 'profile' || activeRoute === 'auth'
                ? 'border-[#000000]'
                : 'border-transparent hover:border-[#000000]'
            }`}
          >
            <UserIcon size={14} strokeWidth={1.25} aria-hidden="true" />
            <span className="hidden md:inline max-w-[96px] truncate">
              {firstName ?? 'LOGIN'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate('orders');
            }}
            aria-label="Order history"
            className={`hidden sm:inline-flex items-center atelier-nav-link py-1 border-b cursor-pointer ${
              activeRoute === 'orders'
                ? 'border-[#000000]'
                : 'border-transparent hover:border-[#000000]'
            }`}
          >
            ORDERS
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Shopping bag with ${cartCount} item${cartCount === 1 ? '' : 's'}`}
            data-testid="nav-cart-button"
            className="relative inline-flex h-10 w-10 items-center justify-center text-[#000000] cursor-pointer"
          >
            <span className="relative inline-flex items-center justify-center">
              <ShoppingBag size={18} strokeWidth={1.25} aria-hidden="true" />
              <span
                data-testid="nav-cart-count"
                className="absolute -top-[7px] -right-[9px] inline-flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-[#000000] px-1 text-[10px] leading-none text-[#ffffff] tabular-nums"
              >
                {cartCount}
              </span>
            </span>
          </button>
        </div>
      </div>

      {/* Hairline Search Bar Dropdown */}
      {searchOpen && (
        <div className="border-t border-[#000000] bg-[#fefcf8]">
          <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 py-3 md:px-6 lg:px-8">
            <Search size={15} strokeWidth={1.25} className="shrink-0 text-[#4c4c4a]" aria-hidden="true" />
            <label htmlFor="modave-global-search" className="sr-only">
              Search MODAVÉ catalogue
            </label>
            <input
              id="modave-global-search"
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (activeRoute !== 'storefront') {
                  onNavigate('storefront');
                }
              }}
              placeholder="Search garments, fabrics, categories (e.g. silk, cashmere, coat)..."
              className="w-full bg-transparent text-[14px] text-[#000000] placeholder:text-[#4c4c4a] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="atelier-nav-link shrink-0 underline underline-offset-4 cursor-pointer"
              >
                CLEAR
              </button>
            )}
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search bar"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-[#000000] cursor-pointer"
            >
              <X size={15} strokeWidth={1.25} />
            </button>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#000000] bg-[#fefcf8] lg:hidden"
        >
          <div className="flex flex-col divide-y divide-[#000000]">
            {NAV_CATEGORIES.map((item) => {
              const isActive =
                activeRoute === 'storefront' && activeCategory === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => handleCategoryClick(item.value)}
                  className={`flex items-center justify-between px-5 py-3.5 text-left atelier-nav-link cursor-pointer ${
                    isActive ? 'bg-[#000000] text-[#ffffff]' : 'text-[#000000]'
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="text-[10px]">{isActive ? 'ACTIVE' : 'VIEW'}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('orders');
              }}
              className="flex items-center justify-between px-5 py-3.5 text-left atelier-nav-link text-[#000000] cursor-pointer"
            >
              <span>ORDERS</span>
              <span className="text-[10px]">HISTORY</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate(user ? 'profile' : 'auth');
              }}
              className="flex items-center justify-between px-5 py-3.5 text-left atelier-nav-link text-[#000000] cursor-pointer"
            >
              <span>{user ? `ACCOUNT (${user.fullName})` : 'LOGIN / REGISTER'}</span>
              <span className="text-[10px]">OPEN</span>
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
