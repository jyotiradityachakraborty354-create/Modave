import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { getUserOrders } from '../services/api';
import type { Order, User } from '../types';
import { formatINR } from '../utils/commerce';
import { GarmentVisual } from './GarmentVisual';

interface OrderHistoryViewProps {
  user: User | null;
  onSignIn: () => void;
  onContinueShopping: () => void;
}

export function OrderHistoryView({
  user,
  onSignIn,
  onContinueShopping,
}: OrderHistoryViewProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!user) {
      setOrders([]);
      return;
    }
    let active = true;
    setLoading(true);
    getUserOrders(user.id)
      .then((list) => {
        if (!active) return;
        setOrders(list);
        if (list.length > 0) {
          setExpandedIds({ [list[0].id]: true });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const toggleOrder = (orderId: string) => {
    setExpandedIds((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  if (!user) {
    return (
      <section className="mx-auto max-w-[600px] px-4 py-16 text-center">
        <div className="border border-[#000000] bg-[#ffffff] p-10">
          <p className="text-[11px] uppercase tracking-[0.0640em] text-[#4c4c4a]">
            CLIENT ARCHIVE
          </p>
          <h1 className="mt-2 text-[24px] leading-[1.2] tracking-[0.74px] font-normal text-[#000000] lowercase">
            sign in to view order history
          </h1>
          <p className="mt-3 text-[14px] text-[#4c4c4a]">
            Track confirmed atelier orders, view itemized receipts, and review shipping details.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={onSignIn} className="atelier-btn-primary">
              SIGN IN / REGISTER
            </button>
            <button
              type="button"
              onClick={onContinueShopping}
              className="atelier-btn-ghost"
            >
              EXPLORE COLLECTION
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Order History"
      className="mx-auto max-w-[1100px] px-4 py-10 md:px-6 md:py-14"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#000000] pb-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.0640em] text-[#4c4c4a]">
            CLIENT ARCHIVE · {user.fullName.toUpperCase()}
          </p>
          <h1 className="mt-1 text-[24px] leading-[1.2] tracking-[0.74px] font-normal text-[#000000] lowercase">
            order history ({orders.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={onContinueShopping}
          className="atelier-btn-ghost"
        >
          CONTINUE SHOPPING
        </button>
      </div>

      {loading ? (
        <div className="py-16 text-center text-[12px] uppercase tracking-[0.0640em] text-[#4c4c4a]">
          LOADING ORDERS...
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-8 border border-[#000000] bg-[#ffffff] p-12 text-center">
          <p className="text-[16px] text-[#000000] lowercase">
            no orders placed yet.
          </p>
          <p className="mt-2 text-[13px] text-[#4c4c4a]">
            Your confirmed MODAVÉ orders and receipts will appear here.
          </p>
          <button
            type="button"
            onClick={onContinueShopping}
            className="atelier-btn-primary mt-6"
          >
            EXPLORE COLLECTION
          </button>
        </div>
      ) : (
        <div data-testid="order-history-list" className="mt-8 space-y-5">
          {orders.map((order) => {
            const isExpanded = Boolean(expandedIds[order.id]);
            const placedDate = new Date(order.createdAt).toLocaleString('en-IN', {
              dateStyle: 'medium',
              timeStyle: 'short',
            });
            const totalUnits = order.items.reduce((sum, i) => sum + i.quantity, 0);

            return (
              <article
                key={order.id}
                data-testid={`order-card-${order.id}`}
                className="border border-[#000000] bg-[#ffffff]"
              >
                <button
                  type="button"
                  onClick={() => toggleOrder(order.id)}
                  aria-expanded={isExpanded}
                  className="flex w-full flex-wrap items-center justify-between gap-4 bg-[#fefcf8] px-6 py-4 text-left cursor-pointer hover:bg-[#ffffff] transition-colors"
                >
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
                    <span className="text-[13px] uppercase tracking-[0.0640em] text-[#000000] tabular-nums">
                      {order.id}
                    </span>
                    <span className="text-[12px] text-[#4c4c4a]">{placedDate}</span>
                    <span className="text-[11px] uppercase tracking-[0.0640em] text-[#000000] border border-[#000000] px-2.5 py-0.5 rounded-[40px]">
                      {order.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-5">
                    <span className="text-[12px] uppercase tracking-[0.0640em] text-[#4c4c4a] tabular-nums">
                      {totalUnits} {totalUnits === 1 ? 'PIECE' : 'PIECES'}
                    </span>
                    <span className="text-[15px] text-[#000000] tabular-nums">
                      {formatINR(order.grandTotal)}
                    </span>
                    {isExpanded ? (
                      <ChevronUp size={15} strokeWidth={1.25} aria-hidden="true" />
                    ) : (
                      <ChevronDown size={15} strokeWidth={1.25} aria-hidden="true" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-[#000000] p-6 space-y-6">
                    {/* Items */}
                    <div className="divide-y divide-[#000000]/20">
                      {order.items.map((item) => (
                        <div key={item.sku} className="flex items-center gap-4 py-3 first:pt-0">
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
                              {item.color} / SIZE {item.size} · QTY {item.quantity} · {formatINR(item.unitPrice)} EACH
                            </p>
                          </div>
                          <span className="shrink-0 text-[14px] text-[#000000] tabular-nums">
                            {formatINR(item.lineTotal)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Footer Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-[#000000] pt-5 text-[13px]">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.0640em] text-[#4c4c4a] mb-1">
                          SHIPPING ADDRESS
                        </p>
                        <p className="text-[#000000]">{order.shippingAddress.fullName}</p>
                        <p className="text-[#403f3e]">{order.shippingAddress.street}</p>
                        <p className="text-[#403f3e]">
                          {order.shippingAddress.city}, {order.shippingAddress.state} —{' '}
                          <span className="tabular-nums">{order.shippingAddress.pinCode}</span>
                        </p>
                        <p className="text-[#4c4c4a] tabular-nums">
                          {order.shippingAddress.phone}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] uppercase tracking-[0.0640em] text-[#4c4c4a] mb-1">
                          PAYMENT METHOD
                        </p>
                        <p className="uppercase text-[12px] tracking-[0.0640em] text-[#000000]">
                          {order.paymentMethod === 'COD'
                            ? 'CASH ON DELIVERY'
                            : order.paymentMethod === 'UPI'
                              ? 'UPI'
                              : 'CREDIT / DEBIT CARD'}
                        </p>
                        {order.paymentDetail && (
                          <p className="mt-0.5 text-[#403f3e]">{order.paymentDetail}</p>
                        )}
                      </div>

                      <div>
                        <p className="text-[10px] uppercase tracking-[0.0640em] text-[#4c4c4a] mb-1">
                          PAYMENT BREAKDOWN
                        </p>
                        <div className="space-y-1">
                          <div className="flex justify-between text-[#403f3e]">
                            <span>Subtotal</span>
                            <span className="tabular-nums text-[#000000]">
                              {formatINR(order.subtotal)}
                            </span>
                          </div>
                          <div className="flex justify-between text-[#403f3e]">
                            <span>Shipping</span>
                            <span className="tabular-nums text-[#000000]">
                              {order.shipping === 0 ? 'FREE' : formatINR(order.shipping)}
                            </span>
                          </div>
                          <div className="flex justify-between text-[#403f3e]">
                            <span>GST (5%)</span>
                            <span className="tabular-nums text-[#000000]">
                              {formatINR(order.gst)}
                            </span>
                          </div>
                          <div className="flex justify-between border-t border-[#000000] pt-1.5 text-[#000000]">
                            <span className="text-[11px] uppercase tracking-[0.0640em]">
                              Total Paid
                            </span>
                            <span className="tabular-nums">
                              {formatINR(order.grandTotal)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
