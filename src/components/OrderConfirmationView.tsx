import type { Order } from '../types';
import { formatINR } from '../utils/commerce';
import { GarmentVisual } from './GarmentVisual';

interface OrderConfirmationViewProps {
  order: Order;
  onViewOrderHistory: () => void;
  onContinueShopping: () => void;
}

export function OrderConfirmationView({
  order,
  onViewOrderHistory,
  onContinueShopping,
}: OrderConfirmationViewProps) {
  const formattedDate = new Date(order.createdAt).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const paymentLabel =
    order.paymentMethod === 'COD'
      ? 'CASH ON DELIVERY'
      : order.paymentMethod === 'UPI'
        ? 'UPI'
        : 'CREDIT / DEBIT CARD';

  return (
    <section
      aria-label="Order Confirmation"
      className="mx-auto max-w-[820px] px-4 py-12 md:py-16"
    >
      <div className="border border-[#000000] bg-[#ffffff]">
        {/* Header */}
        <div className="border-b border-[#000000] bg-[#fefcf8] p-6 sm:p-8">
          <p className="text-[11px] uppercase tracking-[0.0640em] text-[#4c4c4a]">
            ORDER STATUS: {order.status}
          </p>
          <h1 className="mt-2 text-[24px] leading-[1.2] tracking-[0.74px] font-normal text-[#000000] lowercase">
            thank you — your modavé order is confirmed
          </h1>
          <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-[12px] uppercase tracking-[0.0640em] text-[#000000]">
            <span>
              ORDER ID:{' '}
              <strong
                data-testid="confirmed-order-id"
                className="font-normal underline underline-offset-4 tabular-nums"
              >
                {order.id}
              </strong>
            </span>
            <span className="text-[#4c4c4a]">PLACED: {formattedDate}</span>
          </div>
        </div>

        {/* Receipt Body */}
        <div className="p-6 sm:p-8 space-y-8">
          {/* Shipping & Payment Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-b border-[#000000] pb-6">
            <div>
              <h2 className="text-[11px] uppercase tracking-[0.0640em] text-[#4c4c4a] mb-2">
                SHIPPING DESTINATION
              </h2>
              <p className="text-[14px] text-[#000000]">{order.shippingAddress.fullName}</p>
              <p className="mt-0.5 text-[13px] text-[#403f3e]">
                {order.shippingAddress.street}
              </p>
              <p className="text-[13px] text-[#403f3e]">
                {order.shippingAddress.city}, {order.shippingAddress.state} —{' '}
                <span className="tabular-nums">{order.shippingAddress.pinCode}</span>
              </p>
              <p className="mt-1 text-[12px] text-[#4c4c4a] tabular-nums">
                Phone: {order.shippingAddress.phone}
              </p>
            </div>

            <div>
              <h2 className="text-[11px] uppercase tracking-[0.0640em] text-[#4c4c4a] mb-2">
                PAYMENT SUMMARY
              </h2>
              <p className="text-[13px] uppercase tracking-[0.0640em] text-[#000000]">
                {paymentLabel}
              </p>
              {order.paymentDetail && (
                <p className="mt-1 text-[13px] text-[#403f3e]">
                  {order.paymentDetail}
                </p>
              )}
              <p className="mt-2 text-[12px] text-[#4c4c4a]">
                Inventory has been reserved and your atelier parcel is preparing for dispatch.
              </p>
            </div>
          </div>

          {/* Itemized Receipt */}
          <div>
            <h2 className="text-[11px] uppercase tracking-[0.0640em] text-[#000000] mb-3">
              ITEMIZED RECEIPT
            </h2>
            <div className="divide-y divide-[#000000]/20 border-t border-b border-[#000000]">
              {order.items.map((item) => (
                <div key={item.sku} className="flex items-center gap-4 py-3.5">
                  <div className="h-[64px] w-[48px] shrink-0 border border-[#000000] bg-[#ffffff] overflow-hidden">
                    <GarmentVisual
                      image={item.image}
                      silhouette={item.silhouette}
                      colorHex={item.colorHex}
                      alt={item.productName}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] text-[#000000] lowercase">
                      {item.productName}
                    </p>
                    <p className="mt-0.5 text-[11px] uppercase tracking-[0.0640em] text-[#4c4c4a]">
                      {item.color} / SIZE {item.size} · QTY {item.quantity} · SKU {item.sku}
                    </p>
                  </div>
                  <span className="shrink-0 text-[14px] text-[#000000] tabular-nums">
                    {formatINR(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <dl className="ml-auto max-w-[320px] space-y-2 text-[13px]">
            <div className="flex justify-between text-[#403f3e]">
              <dt>Subtotal</dt>
              <dd className="tabular-nums text-[#000000]">{formatINR(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between text-[#403f3e]">
              <dt>Shipping</dt>
              <dd className="tabular-nums text-[#000000]">
                {order.shipping === 0 ? 'FREE' : formatINR(order.shipping)}
              </dd>
            </div>
            <div className="flex justify-between text-[#403f3e]">
              <dt>GST (5%)</dt>
              <dd className="tabular-nums text-[#000000]">{formatINR(order.gst)}</dd>
            </div>
            <div className="flex justify-between border-t border-[#000000] pt-3 text-[16px] text-[#000000]">
              <dt className="text-[12px] uppercase tracking-[0.0640em]">TOTAL PAID</dt>
              <dd className="tabular-nums">{formatINR(order.grandTotal)}</dd>
            </div>
          </dl>

          {/* Actions */}
          <div className="flex flex-wrap gap-3 border-t border-[#000000] pt-6">
            <button
              type="button"
              onClick={onViewOrderHistory}
              className="atelier-btn-primary"
            >
              VIEW ORDER HISTORY
            </button>
            <button
              type="button"
              onClick={onContinueShopping}
              className="atelier-btn-ghost"
            >
              CONTINUE SHOPPING
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
