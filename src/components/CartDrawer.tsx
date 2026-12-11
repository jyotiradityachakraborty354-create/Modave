import { useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import type { CartSummary } from '../types';
import { formatINR } from '../utils/commerce';
import { GarmentVisual } from './GarmentVisual';

interface CartDrawerProps {
  open: boolean;
  cart: CartSummary;
  onClose: () => void;
  onUpdateQty: (sku: string, quantity: number) => Promise<void>;
  onRemoveItem: (sku: string) => Promise<void>;
  onProceedToCheckout: () => void;
}

export function CartDrawer({
  open,
  cart,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onProceedToCheckout,
}: CartDrawerProps) {
  const [busySku, setBusySku] = useState<string | null>(null);
  const [stockNoticeSku, setStockNoticeSku] = useState<Record<string, string>>({});

  if (!open) return null;

  const remainingForFreeShipping = Math.max(
    0,
    cart.freeShippingThreshold - cart.subtotal
  );

  const handleIncrement = async (sku: string, currentQty: number, maxStock: number) => {
    if (currentQty >= maxStock) {
      setStockNoticeSku((prev) => ({
        ...prev,
        [sku]: 'MAXIMUM AVAILABLE STOCK REACHED',
      }));
      return;
    }
    setBusySku(sku);
    setStockNoticeSku((prev) => {
      const next = { ...prev };
      delete next[sku];
      return next;
    });
    try {
      await onUpdateQty(sku, currentQty + 1);
    } catch (err) {
      setStockNoticeSku((prev) => ({
        ...prev,
        [sku]:
          err instanceof Error ? err.message : 'MAXIMUM AVAILABLE STOCK REACHED',
      }));
    } finally {
      setBusySku(null);
    }
  };

  const handleDecrement = async (sku: string, currentQty: number) => {
    setBusySku(sku);
    setStockNoticeSku((prev) => {
      const next = { ...prev };
      delete next[sku];
      return next;
    });
    try {
      await onUpdateQty(sku, currentQty - 1);
    } finally {
      setBusySku(null);
    }
  };

  const handleRemove = async (sku: string) => {
    setBusySku(sku);
    try {
      await onRemoveItem(sku);
    } finally {
      setBusySku(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#000000]/35"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      {/* Backdrop click to close */}
      <button
        type="button"
        aria-label="Close shopping bag backdrop"
        onClick={onClose}
        className="flex-1 cursor-default"
      />

      {/* Slide-over Panel */}
      <aside className="flex h-full w-full max-w-[460px] flex-col bg-[#ffffff] border-l border-[#000000] shadow-[0_-8px_24px_0_rgba(0,0,0,0.15)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#000000] px-6 py-4">
          <h2 className="text-[12px] uppercase tracking-[0.0640em] text-[#000000]">
            SHOPPING BAG ({cart.itemCount})
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="inline-flex h-8 w-8 items-center justify-center text-[#000000] cursor-pointer"
          >
            <X size={16} strokeWidth={1.25} />
          </button>
        </div>

        {/* Free Shipping Notice */}
        {cart.items.length > 0 && (
          <div className="border-b border-[#000000] bg-[#fefcf8] px-6 py-2.5 text-[11px] uppercase tracking-[0.0640em] text-[#403f3e]">
            {cart.shipping === 0
              ? 'COMPLIMENTARY SHIPPING UNLOCKED ON THIS ORDER'
              : `ADD ${formatINR(remainingForFreeShipping)} MORE FOR COMPLIMENTARY SHIPPING`}
          </div>
        )}

        {/* Item List */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#000000]">
          {cart.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-8 text-center">
              <p className="text-[16px] text-[#000000] lowercase">
                your shopping bag is empty.
              </p>
              <p className="mt-2 text-[13px] text-[#4c4c4a]">
                Explore the MODAVÉ atelier catalogue to add pieces.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="atelier-btn-ghost mt-6"
              >
                CONTINUE SHOPPING
              </button>
            </div>
          ) : (
            cart.items.map((item) => {
              const isBusy = busySku === item.sku;
              const atLimit = item.quantity >= item.availableStock;
              const stockMsg = stockNoticeSku[item.sku];

              return (
                <div
                  key={item.sku}
                  data-testid={`cart-item-${item.sku}`}
                  className="p-5 bg-[#ffffff]"
                >
                  <div className="flex gap-4">
                    {/* Thumbnail */}
                    <div className="h-[104px] w-[78px] shrink-0 border border-[#000000] bg-[#ffffff] overflow-hidden">
                      <GarmentVisual
                        image={item.image}
                        silhouette={item.silhouette}
                        colorHex={item.colorHex}
                        alt={item.productName}
                      />
                    </div>

                    {/* Details */}
                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-[14px] leading-[1.35] text-[#000000] lowercase truncate">
                            {item.productName}
                          </h3>
                          <span className="shrink-0 text-[14px] text-[#000000] tabular-nums">
                            {formatINR(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] uppercase tracking-[0.0640em] text-[#4c4c4a]">
                          {item.color} / SIZE {item.size}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#4c4c4a] tabular-nums">
                          {formatINR(item.unitPrice)} each
                        </p>
                      </div>

                      {/* Stepper & Remove */}
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div className="flex items-center border border-[#000000]">
                          <button
                            type="button"
                            aria-label={`Decrease quantity for ${item.productName}`}
                            disabled={isBusy}
                            onClick={() => handleDecrement(item.sku, item.quantity)}
                            className="flex h-[30px] w-[30px] items-center justify-center text-[#000000] cursor-pointer disabled:opacity-40"
                          >
                            <Minus size={11} strokeWidth={1.25} />
                          </button>
                          <span
                            data-testid={`cart-qty-${item.sku}`}
                            className="flex h-[30px] w-[32px] items-center justify-center border-x border-[#000000] text-[12px] tabular-nums"
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity for ${item.productName}`}
                            disabled={isBusy}
                            onClick={() =>
                              handleIncrement(item.sku, item.quantity, item.availableStock)
                            }
                            className={`flex h-[30px] w-[30px] items-center justify-center cursor-pointer disabled:opacity-40 ${
                              atLimit ? 'text-[#b2b0ae]' : 'text-[#000000]'
                            }`}
                          >
                            <Plus size={11} strokeWidth={1.25} />
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleRemove(item.sku)}
                          className="text-[11px] uppercase tracking-[0.0640em] text-[#4c4c4a] underline underline-offset-4 hover:text-[#000000] cursor-pointer"
                        >
                          REMOVE
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Inline Stock Limit Notice */}
                  {stockMsg && (
                    <p
                      role="alert"
                      className="mt-3 border border-[#000000] bg-[#fefcf8] px-2.5 py-1.5 text-[10px] uppercase tracking-[0.0640em] text-[#000000]"
                    >
                      {stockMsg} ({item.availableStock} IN STOCK)
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Summary Footer */}
        {cart.items.length > 0 && (
          <div className="border-t border-[#000000] bg-[#fefcf8] p-6">
            <dl className="space-y-2 text-[13px]">
              <div className="flex items-center justify-between text-[#403f3e]">
                <dt>Subtotal</dt>
                <dd data-testid="cart-subtotal" className="tabular-nums text-[#000000]">
                  {formatINR(cart.subtotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-[#403f3e]">
                <dt>Shipping</dt>
                <dd data-testid="cart-shipping" className="tabular-nums text-[#000000]">
                  {cart.shipping === 0 ? 'FREE' : formatINR(cart.shipping)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-[#403f3e]">
                <dt>GST (5%)</dt>
                <dd data-testid="cart-gst" className="tabular-nums text-[#000000]">
                  {formatINR(cart.gst)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-[#000000] pt-3 text-[15px] text-[#000000]">
                <dt className="uppercase text-[12px] tracking-[0.0640em]">Grand Total</dt>
                <dd data-testid="cart-grand-total" className="tabular-nums">
                  {formatINR(cart.grandTotal)}
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                data-testid="cart-proceed-checkout"
                onClick={onProceedToCheckout}
                className="atelier-btn-primary w-full"
              >
                PROCEED TO CHECKOUT
              </button>
              <button
                type="button"
                onClick={onClose}
                className="atelier-btn-ghost w-full"
              >
                CONTINUE SHOPPING
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
