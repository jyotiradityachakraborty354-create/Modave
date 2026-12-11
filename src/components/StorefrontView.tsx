import { useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import {
  BANNER_MEN_IMAGE,
  BANNER_WOMEN_IMAGE,
  FALLBACK_PRODUCT_IMAGE,
  HERO_EDITORIAL_IMAGE,
} from '../data/seedProducts';
import type { CategoryFilter, Product, SortOption } from '../types';
import {
  formatINR,
  getProductStockStatus,
  getUniqueColors,
} from '../utils/commerce';
import { GarmentVisual } from './GarmentVisual';

interface StorefrontViewProps {
  products: Product[];
  loading: boolean;
  activeCategory: CategoryFilter;
  searchQuery: string;
  sortBy: SortOption;
  onSelectCategory: (category: CategoryFilter) => void;
  onSearchChange: (value: string) => void;
  onSortChange: (sort: SortOption) => void;
  onSelectProduct: (productId: string) => void;
}

const FILTER_TABS: Array<{ label: string; value: CategoryFilter }> = [
  { label: 'ALL', value: 'All' },
  { label: 'MEN', value: 'Men' },
  { label: 'WOMEN', value: 'Women' },
  { label: 'KIDS', value: 'Kids' },
  { label: 'ACCESSORIES', value: 'Accessories' },
];

export function StorefrontView({
  products,
  loading,
  activeCategory,
  searchQuery,
  sortBy,
  onSelectCategory,
  onSearchChange,
  onSortChange,
  onSelectProduct,
}: StorefrontViewProps) {
  const catalogueRef = useRef<HTMLElement>(null);
  const [previewColors, setPreviewColors] = useState<Record<string, string>>({});

  const scrollToCatalogue = () => {
    catalogueRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const showHero = activeCategory === 'All' && !searchQuery.trim();

  return (
    <div className="w-full bg-[#fefcf8]">
      {/* EDITORIAL HERO SECTION */}
      {showHero && (
        <section
          aria-label="MODAVÉ Editorial Campaign"
          className="w-full border-b border-[#000000] bg-[#fefcf8]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 lg:min-h-[620px]">
            {/* Left Third: Vertically Centered Editorial Overlay Block */}
            <div className="order-2 lg:order-1 lg:col-span-4 flex flex-col justify-center px-6 py-12 md:px-10 lg:px-12 lg:py-16 bg-[#fefcf8] border-t lg:border-t-0 lg:border-r border-[#000000]">
              <p className="text-[11px] uppercase tracking-[0.0640em] text-[#4c4c4a] mb-3">
                AUTUMN / WINTER COLLECTION
              </p>
              <h1 className="text-[28px] md:text-[32px] leading-[1.2] tracking-[0.04em] font-normal text-[#000000] uppercase">
                MODAVÉ
              </h1>
              <p className="mt-3 text-[15px] leading-[1.45] tracking-[0.0310em] text-[#4c4c4a] max-w-[34ch]">
                Wear Your Style. Define Your Identity.
              </p>
              <p className="mt-4 text-[13px] leading-[1.5] tracking-[0.0310em] text-[#403f3e] max-w-[36ch]">
                Architectural tailoring, pure natural fibres, and quiet monochrome forms designed across Men, Women, Kids, and Accessories.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={scrollToCatalogue}
                  className="atelier-btn-primary"
                >
                  <span>EXPLORE COLLECTION</span>
                  <ArrowRight size={13} strokeWidth={1.25} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Right Two-Thirds: Full-Bleed Architectural Fashion Photograph */}
            <div className="order-1 lg:order-2 lg:col-span-8 relative min-h-[380px] sm:min-h-[480px] lg:min-h-[620px] bg-[#eae6df] overflow-hidden">
              <img
                src={HERO_EDITORIAL_IMAGE}
                alt="MODAVÉ editorial campaign model in a sculpted cream double-breasted wool overcoat against a raw concrete gallery wall"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                }}
                className="h-full w-full object-cover object-[center_20%]"
              />
            </div>
          </div>
        </section>
      )}

      {/* CATALOGUE CONTROLS BAR */}
      <section
        ref={catalogueRef}
        id="catalogue"
        aria-label="Product Catalogue"
        className="w-full"
      >
        <div className="border-b border-[#000000] bg-[#fefcf8]">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-4 md:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            {/* Category Tabs */}
            <div
              role="tablist"
              aria-label="Filter collection by category"
              className="flex flex-wrap items-center gap-2 sm:gap-5"
            >
              {FILTER_TABS.map((tab) => {
                const isSelected = activeCategory === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => onSelectCategory(tab.value)}
                    className={`px-2 py-1.5 text-[11px] uppercase tracking-[0.0640em] border transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#000000] text-[#ffffff] border-[#000000]'
                        : 'bg-transparent text-[#000000] border-transparent hover:border-[#000000]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Live Search + Sort + Count */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <div className="relative flex-1 sm:flex-none sm:w-[230px]">
                <Search
                  size={13}
                  strokeWidth={1.25}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#4c4c4a]"
                />
                <label htmlFor="catalogue-search" className="sr-only">
                  Filter products by keyword
                </label>
                <input
                  id="catalogue-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search pieces..."
                  className="w-full border border-[#000000] bg-[#ffffff] py-2 pl-8 pr-7 text-[12px] text-[#000000] placeholder:text-[#4c4c4a] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear search query"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[#000000] cursor-pointer"
                  >
                    <X size={12} strokeWidth={1.25} />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="catalogue-sort"
                  className="text-[11px] uppercase tracking-[0.0640em] text-[#4c4c4a] whitespace-nowrap"
                >
                  SORT
                </label>
                <select
                  id="catalogue-sort"
                  value={sortBy}
                  onChange={(e) => onSortChange(e.target.value as SortOption)}
                  className="border border-[#000000] bg-[#ffffff] px-3 py-2 text-[11px] uppercase tracking-[0.0640em] text-[#000000] cursor-pointer"
                >
                  <option value="featured">FEATURED</option>
                  <option value="price-asc">PRICE: LOW TO HIGH</option>
                  <option value="price-desc">PRICE: HIGH TO LOW</option>
                </select>
              </div>

              <span
                data-testid="catalogue-count"
                className="text-[11px] uppercase tracking-[0.0640em] text-[#4c4c4a] tabular-nums whitespace-nowrap"
              >
                {products.length} {products.length === 1 ? 'PIECE' : 'PIECES'}
              </span>
            </div>
          </div>
        </div>

        {/* 5-COLUMN EDITORIAL HAIRLINE PRODUCT GRID */}
        {loading ? (
          <div className="mx-auto max-w-[1440px] px-6 py-20 text-center">
            <p className="text-[12px] uppercase tracking-[0.0640em] text-[#4c4c4a]">
              LOADING COLLECTION...
            </p>
          </div>
        ) : products.length === 0 ? (
          <div className="border-b border-[#000000] px-6 py-20 text-center">
            <p className="text-[18px] tracking-[0.03em] text-[#000000]">
              No pieces matched your current filter.
            </p>
            <p className="mt-2 text-[14px] text-[#4c4c4a]">
              Clear your search term or explore the complete MODAVÉ archive.
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onSelectCategory('All');
              }}
              className="atelier-btn-ghost mt-6"
            >
              VIEW ALL PIECES
            </button>
          </div>
        ) : (
          <div
            data-testid="product-grid"
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 bg-[#fefcf8] border-b border-[#000000]"
          >
            {products.map((product) => {
              const colors = getUniqueColors(product);
              const activeHex = previewColors[product.id] ?? colors[0]?.colorHex ?? '#121212';
              const stockStatus = getProductStockStatus(product);

              return (
                <article
                  key={product.id}
                  data-testid={`product-card-${product.id}`}
                  className="group flex flex-col bg-[#fefcf8] p-[16px] border-r border-b border-[#000000] -mb-[1px]"
                >
                  {/* Seamless White Studio Frame */}
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product.id)}
                    aria-label={`View details for ${product.name}`}
                    className="relative block aspect-[3/4] w-full overflow-hidden bg-[#ffffff] cursor-pointer text-left"
                  >
                    <div className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.03]">
                      <GarmentVisual
                        image={product.images[0]}
                        fallbackImage={product.images[1]}
                        silhouette={product.silhouette}
                        colorHex={activeHex}
                        alt={product.name}
                      />
                    </div>
                  </button>

                  {/* Product Metadata — uniform bottom baseline across all columns */}
                  <div className="mt-3 flex flex-1 flex-col justify-between gap-[10px]">
                    {/* Product Name (lowercase) & INR Price (right-aligned) */}
                    <div className="flex items-baseline justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product.id)}
                        className="text-left text-[14px] leading-[1.35] tracking-[0.0310em] text-[#000000] lowercase hover:underline underline-offset-4 cursor-pointer"
                      >
                        {product.name}
                      </button>
                      <span className="shrink-0 text-[14px] leading-[1.35] text-[#000000] tabular-nums">
                        {formatINR(product.price)}
                      </span>
                    </div>

                    {/* Color Swatches (8x8px sharp squares) & Monochrome Availability */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-[5px]" aria-label="Available colours">
                        {colors.map((c) => {
                          const isSwatchActive = activeHex === c.colorHex;
                          return (
                            <button
                              key={c.color}
                              type="button"
                              title={c.color}
                              aria-label={`Preview ${product.name} in ${c.color}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setPreviewColors((prev) => ({
                                  ...prev,
                                  [product.id]: c.colorHex,
                                }));
                              }}
                              style={{ backgroundColor: c.colorHex }}
                              className={`h-[8px] w-[8px] border border-[#000000] cursor-pointer ${
                                isSwatchActive ? 'outline outline-1 outline-[#000000] outline-offset-1' : ''
                              }`}
                            />
                          );
                        })}
                      </div>

                      <span
                        className={`text-[10px] uppercase tracking-[0.0640em] ${
                          stockStatus.label === 'OUT OF STOCK'
                            ? 'text-[#4c4c4a] line-through'
                            : stockStatus.label === 'LOW STOCK'
                              ? 'text-[#121212] underline underline-offset-2'
                              : 'text-[#4c4c4a]'
                        }`}
                      >
                        {stockStatus.label}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* TWO-COLUMN EDITORIAL CATEGORY BANNERS (Per Adam Lippes Style Reference) */}
      {showHero && (
        <section
          aria-label="Featured Collections"
          className="w-full border-b border-[#000000] mt-12"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 border-t border-[#000000] bg-[#000000] gap-[1px]">
            {/* Banner 1: Womenswear */}
            <div className="grid grid-cols-12 bg-[#fefcf8] min-h-[380px]">
              <div className="col-span-6 flex flex-col justify-center p-6 sm:p-8 lg:p-10">
                <p className="text-[10px] uppercase tracking-[0.0640em] text-[#4c4c4a] mb-2">
                  COLLECTION 01
                </p>
                <h2 className="text-[22px] sm:text-[24px] leading-[1.2] tracking-[0.74px] font-normal text-[#000000] lowercase">
                  womenswear tailoring
                </h2>
                <p className="mt-2.5 text-[14px] leading-[1.4] text-[#4c4c4a]">
                  Bias-cut mulberry silk, structured wool crepe, and 5-gauge cashmere.
                </p>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory('Women');
                      scrollToCatalogue();
                    }}
                    className="atelier-btn-primary"
                  >
                    SHOP WOMEN
                  </button>
                </div>
              </div>
              <div className="col-span-6 bg-[#ffffff] border-l border-[#000000] overflow-hidden">
                <img
                  src={BANNER_WOMEN_IMAGE}
                  alt="MODAVÉ womenswear ivory silk column dress"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                  }}
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </div>

            {/* Banner 2: Menswear */}
            <div className="grid grid-cols-12 bg-[#fefcf8] min-h-[380px]">
              <div className="col-span-6 flex flex-col justify-center p-6 sm:p-8 lg:p-10">
                <p className="text-[10px] uppercase tracking-[0.0640em] text-[#4c4c4a] mb-2">
                  COLLECTION 02
                </p>
                <h2 className="text-[22px] sm:text-[24px] leading-[1.2] tracking-[0.74px] font-normal text-[#000000] lowercase">
                  menswear outerwear
                </h2>
                <p className="mt-2.5 text-[14px] leading-[1.4] text-[#4c4c4a]">
                  Double-faced virgin wool coats, crisp poplin shirting, and pleated trousers.
                </p>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory('Men');
                      scrollToCatalogue();
                    }}
                    className="atelier-btn-primary"
                  >
                    SHOP MEN
                  </button>
                </div>
              </div>
              <div className="col-span-6 bg-[#ffffff] border-l border-[#000000] overflow-hidden">
                <img
                  src={BANNER_MEN_IMAGE}
                  alt="MODAVÉ menswear onyx black double-breasted wool coat"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                  }}
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
