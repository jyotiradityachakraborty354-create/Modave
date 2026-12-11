import { useEffect, useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, Minus, Plus } from 'lucide-react';
import type { CategoryFilter, Product } from '../types';
import {
  findProductVariant,
  formatINR,
  getUniqueColors,
  getUniqueSizes,
  getVariantStockNotice,
} from '../utils/commerce';
import { GarmentVisual } from './GarmentVisual';

interface ProductDetailViewProps {
  product: Product;
  onBack: () => void;
  onSelectCategory: (category: CategoryFilter) => void;
  onAddToCart: (productId: string, sku: string, quantity: number) => Promise<void>;
}

export function ProductDetailView({
  product,
  onBack,
  onSelectCategory,
  onAddToCart,
}: ProductDetailViewProps) {
  const colors = getUniqueColors(product);
  const sizes = getUniqueSizes(product);

  const [selectedColor, setSelectedColor] = useState<string>(colors[0]?.color ?? '');
  const [selectedSize, setSelectedSize] = useState<string | null>(() => {
    const firstInStock = product.variants.find(
      (v) => v.color === colors[0]?.color && v.stock > 0
    );
    return firstInStock?.size ?? sizes[0] ?? null;
  });
  const [quantity, setQuantity] = useState<number>(1);
  const [submitting, setSubmitting] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [fabricOpen, setFabricOpen] = useState(true);
  const [shippingOpen, setShippingOpen] = useState(false);

  // Reset selections cleanly when viewing a different product
  useEffect(() => {
    const nextColors = getUniqueColors(product);
    const initialColor = nextColors[0]?.color ?? '';
    const firstInStock = product.variants.find(
      (v) => v.color === initialColor && v.stock > 0
    );
    setSelectedColor(initialColor);
    setSelectedSize(firstInStock?.size ?? getUniqueSizes(product)[0] ?? null);
    setQuantity(1);
    setInlineError(null);
  }, [product.id]);

  const activeVariant = findProductVariant(product, selectedSize, selectedColor);
  const stockNotice = getVariantStockNotice(activeVariant);
  const selectedColorHex =
    colors.find((c) => c.color === selectedColor)?.colorHex ?? '#121212';

  const maxOrderable = activeVariant ? Math.max(0, activeVariant.stock) : 0;

  useEffect(() => {
    if (maxOrderable > 0 && quantity > maxOrderable) {
      setQuantity(maxOrderable);
    } else if (maxOrderable === 0) {
      setQuantity(1);
    }
  }, [maxOrderable, quantity]);

  const canAdd = Boolean(activeVariant && activeVariant.stock > 0 && !submitting);

  const handleAdd = async () => {
    setInlineError(null);
    if (!selectedColor || !selectedSize || !activeVariant) {
      setInlineError('Please select both a colour and size before adding to bag.');
      return;
    }
    if (activeVariant.stock <= 0) {
      setInlineError('Selected variant is out of stock. Choose another size or colour.');
      return;
    }
    if (quantity > activeVariant.stock) {
      setInlineError(`Only ${activeVariant.stock} available in this variant.`);
      return;
    }

    setSubmitting(true);
    try {
      await onAddToCart(product.id, activeVariant.sku, quantity);
    } catch (err) {
      setInlineError(err instanceof Error ? err.message : 'Unable to add item to bag.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-[#fefcf8]">
      {/* Breadcrumb Bar */}
      <div className="border-b border-[#000000] bg-[#fefcf8]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-3.5 md:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[11px] uppercase tracking-[0.0640em] text-[#4c4c4a]">
            <button
              type="button"
              onClick={onBack}
              className="text-[#000000] hover:underline underline-offset-4 cursor-pointer"
            >
              HOME
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => onSelectCategory(product.category)}
              className="text-[#000000] hover:underline underline-offset-4 cursor-pointer"
            >
              {product.category.toUpperCase()}
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-[#4c4c4a]">{product.name.toUpperCase()}</span>
          </nav>

          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 atelier-nav-link hover:underline underline-offset-4 cursor-pointer"
          >
            <ArrowLeft size={13} strokeWidth={1.25} aria-hidden="true" />
            <span>BACK TO COLLECTION</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Editorial PDP */}
      <div className="mx-auto max-w-[1440px] border-b border-[#000000]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Studio Product Showcase */}
          <div className="lg:col-span-7 bg-[#ffffff] border-b lg:border-b-0 lg:border-r border-[#000000] flex items-center justify-center p-6 sm:p-10 lg:p-14">
            <div className="aspect-[3/4] w-full max-w-[540px] bg-[#ffffff] overflow-hidden">
              <GarmentVisual
                image={product.images[0]}
                fallbackImage={product.images[1]}
                silhouette={product.silhouette}
                colorHex={selectedColorHex}
                alt={`${product.name} in ${selectedColor}`}
              />
            </div>
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-10 lg:p-12 bg-[#fefcf8]">
            <div>
              {/* Category & SKU */}
              <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.0640em] text-[#4c4c4a]">
                <span>{product.category}</span>
                <span className="tabular-nums">
                  SKU: {activeVariant ? activeVariant.sku : 'SELECT VARIANT'}
                </span>
              </div>

              {/* Title & INR Price */}
              <div className="mt-3 flex items-baseline justify-between gap-4 border-b border-[#000000] pb-5">
                <h1 className="text-[24px] leading-[1.2] tracking-[0.74px] font-normal text-[#000000] lowercase">
                  {product.name}
                </h1>
                <span className="shrink-0 text-[20px] leading-[1.2] text-[#000000] tabular-nums">
                  {formatINR(product.price)}
                </span>
              </div>

              {/* Description */}
              <p className="mt-5 text-[14px] leading-[1.55] tracking-[0.0310em] text-[#403f3e]">
                {product.description}
              </p>

              {/* Color Selector */}
              <div className="mt-7">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-[0.0640em] text-[#000000]">
                    COLOUR: <span className="text-[#4c4c4a]">{selectedColor || 'NONE'}</span>
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  {colors.map((c) => {
                    const isSelected = selectedColor === c.color;
                    return (
                      <button
                        key={c.color}
                        type="button"
                        onClick={() => {
                          setSelectedColor(c.color);
                          setInlineError(null);
                        }}
                        aria-label={`Select colour ${c.color}`}
                        aria-pressed={isSelected}
                        className={`flex items-center gap-2 border px-3 py-2 text-[11px] uppercase tracking-[0.0640em] cursor-pointer transition-colors ${
                          isSelected
                            ? 'border-[#000000] bg-[#000000] text-[#ffffff]'
                            : 'border-[#000000] bg-[#ffffff] text-[#000000] hover:bg-[#fefcf8]'
                        }`}
                      >
                        <span
                          style={{ backgroundColor: c.colorHex }}
                          className={`inline-block h-[10px] w-[10px] border ${
                            isSelected ? 'border-[#ffffff]' : 'border-[#000000]'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{c.color}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Size Selector */}
              <div className="mt-7">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-[0.0640em] text-[#000000]">
                    SIZE: <span className="text-[#4c4c4a]">{selectedSize ?? 'SELECT SIZE'}</span>
                  </span>
                  {selectedSize && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSize(null);
                        setInlineError(null);
                      }}
                      className="text-[10px] uppercase tracking-[0.0640em] text-[#4c4c4a] underline underline-offset-4 cursor-pointer"
                    >
                      CLEAR SIZE
                    </button>
                  )}
                </div>

                <div className="mt-3 grid grid-cols-4 gap-2">
                  {sizes.map((size) => {
                    const variantForSize = findProductVariant(product, size, selectedColor);
                    const isOos = !variantForSize || variantForSize.stock <= 0;
                    const isSelected = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          setSelectedSize(size);
                          setInlineError(null);
                        }}
                        aria-label={`Select size ${size}${isOos ? ' (out of stock)' : ''}`}
                        aria-pressed={isSelected}
                        className={`relative border border-[#000000] py-2.5 text-center text-[12px] uppercase tracking-[0.0640em] cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[#000000] text-[#ffffff]'
                            : isOos
                              ? 'bg-[#fefcf8] text-[#4c4c4a] line-through'
                              : 'bg-[#ffffff] text-[#000000] hover:bg-[#000000] hover:text-[#ffffff]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Variant Stock Indicator */}
              <div
                data-testid="variant-stock-indicator"
                aria-live="polite"
                className={`mt-5 border border-[#000000] px-3.5 py-2.5 text-[11px] uppercase tracking-[0.0640em] ${
                  stockNotice.status === 'OUT_OF_STOCK'
                    ? 'bg-[#121212] text-[#ffffff]'
                    : stockNotice.status === 'LOW_STOCK'
                      ? 'bg-[#ffffff] text-[#000000]'
                      : 'bg-[#fefcf8] text-[#000000]'
                }`}
              >
                {stockNotice.message}
              </div>

              {/* Quantity & Add to Bag */}
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <div className="flex items-center border border-[#000000] bg-[#ffffff] shrink-0">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={quantity <= 1 || !canAdd}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-[44px] w-[42px] items-center justify-center text-[#000000] disabled:text-[#b2b0ae] cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Minus size={13} strokeWidth={1.25} />
                  </button>
                  <span
                    data-testid="pdp-quantity"
                    className="flex h-[44px] w-[42px] items-center justify-center border-x border-[#000000] text-[13px] tabular-nums"
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={!canAdd || quantity >= maxOrderable}
                    onClick={() =>
                      setQuantity((q) => Math.min(maxOrderable, q + 1))
                    }
                    className="flex h-[44px] w-[42px] items-center justify-center text-[#000000] disabled:text-[#b2b0ae] cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Plus size={13} strokeWidth={1.25} />
                  </button>
                </div>

                <button
                  type="button"
                  data-testid="pdp-add-to-bag"
                  disabled={!canAdd}
                  onClick={handleAdd}
                  className="atelier-btn-primary flex-1 h-[44px]"
                >
                  {submitting
                    ? 'ADDING...'
                    : stockNotice.status === 'OUT_OF_STOCK'
                      ? 'OUT OF STOCK'
                      : !selectedSize
                        ? 'SELECT A SIZE'
                        : 'ADD TO BAG'}
                </button>
              </div>

              {/* Validation Message when disabled or error */}
              {(inlineError || stockNotice.status === 'OUT_OF_STOCK' || !selectedSize) && (
                <p
                  role="alert"
                  className="mt-3 text-[12px] leading-[1.4] text-[#121212]"
                >
                  {inlineError ??
                    (!selectedSize
                      ? 'Select an available size above to enable adding this piece to your bag.'
                      : 'This size and colour combination is currently sold out. Please select another variant.')}
                </p>
              )}

              {/* Hairline Accordion: Fabric & Care / Shipping */}
              <div className="mt-8 border-t border-[#000000]">
                <div className="border-b border-[#000000]">
                  <button
                    type="button"
                    onClick={() => setFabricOpen((prev) => !prev)}
                    aria-expanded={fabricOpen}
                    className="flex w-full items-center justify-between py-3.5 text-left text-[11px] uppercase tracking-[0.0640em] text-[#000000] cursor-pointer"
                  >
                    <span>FABRIC & CARE</span>
                    {fabricOpen ? (
                      <ChevronUp size={14} strokeWidth={1.25} />
                    ) : (
                      <ChevronDown size={14} strokeWidth={1.25} />
                    )}
                  </button>
                  {fabricOpen && (
                    <ul className="pb-4 space-y-1.5 text-[13px] leading-[1.5] text-[#403f3e]">
                      {product.fabricAndCare.map((line) => (
                        <li key={line}>— {line}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="border-b border-[#000000]">
                  <button
                    type="button"
                    onClick={() => setShippingOpen((prev) => !prev)}
                    aria-expanded={shippingOpen}
                    className="flex w-full items-center justify-between py-3.5 text-left text-[11px] uppercase tracking-[0.0640em] text-[#000000] cursor-pointer"
                  >
                    <span>SHIPPING & ATELIER RETURNS</span>
                    {shippingOpen ? (
                      <ChevronUp size={14} strokeWidth={1.25} />
                    ) : (
                      <ChevronDown size={14} strokeWidth={1.25} />
                    )}
                  </button>
                  {shippingOpen && (
                    <div className="pb-4 space-y-1.5 text-[13px] leading-[1.5] text-[#403f3e]">
                      <p>Complimentary express delivery across India on orders of ₹999 and above (₹99 flat fee below ₹999).</p>
                      <p>5% GST calculated transparently at checkout. 14-day complimentary return window for unworn garments with atelier tags intact.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
