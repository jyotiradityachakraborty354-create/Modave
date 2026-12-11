import { useState, type FormEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import { placeOrder } from '../services/api';
import type { CartSummary, Order, PaymentMethod, User } from '../types';
import { formatINR, validateCheckoutForm } from '../utils/commerce';
import { GarmentVisual } from './GarmentVisual';

interface CheckoutViewProps {
  user: User;
  cart: CartSummary;
  onBackToShop: () => void;
  onOrderPlaced: (order: Order) => Promise<void>;
}

const PAYMENT_OPTIONS: Array<{
  value: PaymentMethod;
  label: string;
  note: string;
}> = [
  {
    value: 'COD',
    label: 'CASH ON DELIVERY',
    note: 'Pay via cash or verified UPI upon atelier courier delivery.',
  },
  {
    value: 'UPI',
    label: 'UPI',
    note: 'Instant settlement using your registered UPI ID.',
  },
  {
    value: 'CARD',
    label: 'CREDIT / DEBIT CARD',
    note: 'Visa, Mastercard, RuPay, or American Express.',
  },
];

export function CheckoutView({
  user,
  cart,
  onBackToShop,
  onOrderPlaced,
}: CheckoutViewProps) {
  const [fullName, setFullName] = useState(
    user.defaultAddress?.fullName || user.fullName
  );
  const [phone, setPhone] = useState(user.defaultAddress?.phone || user.phone);
  const [street, setStreet] = useState(user.defaultAddress?.street ?? '');
  const [city, setCity] = useState(user.defaultAddress?.city ?? '');
  const [stateName, setStateName] = useState(user.defaultAddress?.state ?? '');
  const [pinCode, setPinCode] = useState(user.defaultAddress?.pinCode ?? '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [paymentDetail, setPaymentDetail] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);

  if (cart.items.length === 0) {
    return (
      <section className="mx-auto max-w-[680px] px-4 py-20 text-center">
        <div className="border border-[#000000] bg-[#ffffff] p-10">
          <h1 className="text-[24px] leading-[1.2] tracking-[0.74px] font-normal text-[#000000] lowercase">
            your shopping bag is empty
          </h1>
          <p className="mt-3 text-[14px] text-[#4c4c4a]">
            Add pieces to your bag before proceeding to checkout.
          </p>
          <button
            type="button"
            onClick={onBackToShop}
            className="atelier-btn-primary mt-6"
          >
            EXPLORE COLLECTION
          </button>
        </div>
      </section>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const shippingAddress = {
      fullName,
      phone,
      street,
      city,
      state: stateName,
      pinCode,
    };

    const validation = validateCheckoutForm(
      shippingAddress,
      paymentMethod,
      paymentDetail
    );
    setErrors(validation.errors);
    if (!validation.valid) return;

    setPlacing(true);
    try {
      const order = await placeOrder({
        shippingAddress,
        paymentMethod,
        paymentDetail: paymentMethod === 'COD' ? undefined : paymentDetail,
      });
      await onOrderPlaced(order);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to complete order.'
      );
    } finally {
      setPlacing(false);
    }
  };

  return (
    <section
      aria-label="Checkout"
      className="mx-auto max-w-[1280px] px-4 py-10 md:px-6 md:py-12"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#000000] pb-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.0640em] text-[#4c4c4a]">
            MODAVÉ ATELIER CHECKOUT
          </p>
          <h1 className="mt-1 text-[24px] leading-[1.2] tracking-[0.74px] font-normal text-[#000000] lowercase">
            shipping & payment
          </h1>
        </div>
        <button
          type="button"
          onClick={onBackToShop}
          className="inline-flex items-center gap-1.5 atelier-nav-link hover:underline underline-offset-4 cursor-pointer"
        >
          <ArrowLeft size={13} strokeWidth={1.25} aria-hidden="true" />
          <span>CONTINUE SHOPPING</span>
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8"
      >
        {/* Left: Shipping & Payment Fields */}
        <div className="lg:col-span-7 space-y-8">
          {submitError && (
            <div
              role="alert"
              className="border border-[#000000] bg-[#ffffff] px-4 py-3 text-[13px] text-[#000000]"
            >
              {submitError}
            </div>
          )}

          {/* Shipping Information */}
          <div className="border border-[#000000] bg-[#ffffff] p-6 sm:p-8 space-y-4">
            <h2 className="text-[11px] uppercase tracking-[0.0640em] text-[#000000] border-b border-[#000000] pb-2.5">
              01. SHIPPING ADDRESS
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-[11px] uppercase tracking-[0.0640em] text-[#000000] mb-1.5"
                >
                  FULL NAME
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    setErrors((prev) => ({ ...prev, fullName: '' }));
                  }}
                  placeholder="Recipient full name"
                  className="atelier-input"
                />
                {errors.fullName && (
                  <p role="alert" className="mt-1 text-[12px] text-[#121212]">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-[11px] uppercase tracking-[0.0640em] text-[#000000] mb-1.5"
                >
                  MOBILE NUMBER (10 DIGITS)
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                    setErrors((prev) => ({ ...prev, phone: '' }));
                  }}
                  placeholder="9876543210"
                  className="atelier-input tabular-nums"
                />
                {errors.phone && (
                  <p role="alert" className="mt-1 text-[12px] text-[#121212]">
                    {errors.phone}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="checkout-street"
                className="block text-[11px] uppercase tracking-[0.0640em] text-[#000000] mb-1.5"
              >
                STREET ADDRESS
              </label>
              <input
                id="checkout-street"
                type="text"
                value={street}
                onChange={(e) => {
                  setStreet(e.target.value);
                  setErrors((prev) => ({ ...prev, street: '' }));
                }}
                placeholder="Flat / House No., Street, Locality"
                className="atelier-input"
              />
              {errors.street && (
                <p role="alert" className="mt-1 text-[12px] text-[#121212]">
                  {errors.street}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="checkout-city"
                  className="block text-[11px] uppercase tracking-[0.0640em] text-[#000000] mb-1.5"
                >
                  CITY
                </label>
                <input
                  id="checkout-city"
                  type="text"
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    setErrors((prev) => ({ ...prev, city: '' }));
                  }}
                  placeholder="Mumbai"
                  className="atelier-input"
                />
                {errors.city && (
                  <p role="alert" className="mt-1 text-[12px] text-[#121212]">
                    {errors.city}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-state"
                  className="block text-[11px] uppercase tracking-[0.0640em] text-[#000000] mb-1.5"
                >
                  STATE
                </label>
                <input
                  id="checkout-state"
                  type="text"
                  value={stateName}
                  onChange={(e) => {
                    setStateName(e.target.value);
                    setErrors((prev) => ({ ...prev, state: '' }));
                  }}
                  placeholder="Maharashtra"
                  className="atelier-input"
                />
                {errors.state && (
                  <p role="alert" className="mt-1 text-[12px] text-[#121212]">
                    {errors.state}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-pin"
                  className="block text-[11px] uppercase tracking-[0.0640em] text-[#000000] mb-1.5"
                >
                  PIN CODE (6 DIGITS)
                </label>
                <input
                  id="checkout-pin"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinCode}
                  onChange={(e) => {
                    setPinCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                    setErrors((prev) => ({ ...prev, pinCode: '' }));
                  }}
                  placeholder="400001"
                  className="atelier-input tabular-nums"
                />
                {errors.pinCode && (
                  <p role="alert" className="mt-1 text-[12px] text-[#121212]">
                    {errors.pinCode}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <fieldset className="border border-[#000000] bg-[#ffffff] p-6 sm:p-8 space-y-4">
            <legend className="text-[11px] uppercase tracking-[0.0640em] text-[#000000] w-full border-b border-[#000000] pb-2.5">
              02. PAYMENT METHOD
            </legend>

            <div className="space-y-3 pt-1">
              {PAYMENT_OPTIONS.map((option) => {
                const selected = paymentMethod === option.value;
                return (
                  <label
                    key={option.value}
                    className={`flex items-start gap-3 border border-[#000000] p-4 cursor-pointer transition-colors ${
                      selected
                        ? 'bg-[#000000] text-[#ffffff]'
                        : 'bg-[#fefcf8] text-[#000000] hover:bg-[#ffffff]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={option.value}
                      checked={selected}
                      onChange={() => {
                        setPaymentMethod(option.value);
                        setPaymentDetail('');
                        setErrors((prev) => ({ ...prev, paymentDetail: '' }));
                      }}
                      className="mt-1 accent-[#000000]"
                    />
                    <div>
                      <span className="block text-[12px] uppercase tracking-[0.0640em]">
                        {option.label}
                      </span>
                      <span
                        className={`mt-1 block text-[12px] ${
                          selected ? 'text-[#fefcf8]/80' : 'text-[#4c4c4a]'
                        }`}
                      >
                        {option.note}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>

            {paymentMethod === 'UPI' && (
              <div className="pt-2">
                <label
                  htmlFor="checkout-upi"
                  className="block text-[11px] uppercase tracking-[0.0640em] text-[#000000] mb-1.5"
                >
                  UPI ID
                </label>
                <input
                  id="checkout-upi"
                  type="text"
                  value={paymentDetail}
                  onChange={(e) => {
                    setPaymentDetail(e.target.value);
                    setErrors((prev) => ({ ...prev, paymentDetail: '' }));
                  }}
                  placeholder="name@okicici"
                  className="atelier-input"
                />
                {errors.paymentDetail && (
                  <p role="alert" className="mt-1 text-[12px] text-[#121212]">
                    {errors.paymentDetail}
                  </p>
                )}
              </div>
            )}

            {paymentMethod === 'CARD' && (
              <div className="pt-2">
                <label
                  htmlFor="checkout-card"
                  className="block text-[11px] uppercase tracking-[0.0640em] text-[#000000] mb-1.5"
                >
                  CARD NUMBER (16 DIGITS)
                </label>
                <input
                  id="checkout-card"
                  type="text"
                  inputMode="numeric"
                  maxLength={19}
                  value={paymentDetail}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
                    const formatted = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
                    setPaymentDetail(formatted);
                    setErrors((prev) => ({ ...prev, paymentDetail: '' }));
                  }}
                  placeholder="4532 1900 4412 8890"
                  className="atelier-input tabular-nums"
                />
                {errors.paymentDetail && (
                  <p role="alert" className="mt-1 text-[12px] text-[#121212]">
                    {errors.paymentDetail}
                  </p>
                )}
              </div>
            )}
          </fieldset>
        </div>

        {/* Right: Itemized Order Summary */}
        <aside className="lg:col-span-5">
          <div className="border border-[#000000] bg-[#ffffff] p-6 sm:p-8 lg:sticky lg:top-[84px]">
            <h2 className="text-[11px] uppercase tracking-[0.0640em] text-[#000000] border-b border-[#000000] pb-2.5">
              ORDER SUMMARY ({cart.itemCount}{' '}
              {cart.itemCount === 1 ? 'ITEM' : 'ITEMS'})
            </h2>

            <div className="divide-y divide-[#000000]/20 max-h-[340px] overflow-y-auto my-4">
              {cart.items.map((item) => (
                <div key={item.sku} className="flex gap-3 py-3.5">
                  <div className="h-[68px] w-[52px] shrink-0 border border-[#000000] bg-[#ffffff] overflow-hidden">
                    <GarmentVisual
                      image={item.image}
                      silhouette={item.silhouette}
                      colorHex={item.colorHex}
                      alt={item.productName}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[13px] text-[#000000] lowercase truncate">
                        {item.productName}
                      </p>
                      <span className="shrink-0 text-[13px] text-[#000000] tabular-nums">
                        {formatINR(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[10px] uppercase tracking-[0.0640em] text-[#4c4c4a]">
                      {item.color} / SIZE {item.size} · QTY {item.quantity}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <dl className="border-t border-[#000000] pt-4 space-y-2 text-[13px]">
              <div className="flex justify-between text-[#403f3e]">
                <dt>Subtotal</dt>
                <dd className="tabular-nums text-[#000000]">
                  {formatINR(cart.subtotal)}
                </dd>
              </div>
              <div className="flex justify-between text-[#403f3e]">
                <dt>Shipping</dt>
                <dd className="tabular-nums text-[#000000]">
                  {cart.shipping === 0 ? 'FREE' : formatINR(cart.shipping)}
                </dd>
              </div>
              <div className="flex justify-between text-[#403f3e]">
                <dt>GST (5%)</dt>
                <dd className="tabular-nums text-[#000000]">
                  {formatINR(cart.gst)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#000000] pt-3 text-[16px] text-[#000000]">
                <dt className="text-[12px] uppercase tracking-[0.0640em]">
                  FINAL PAYABLE TOTAL
                </dt>
                <dd
                  data-testid="checkout-grand-total"
                  className="tabular-nums"
                >
                  {formatINR(cart.grandTotal)}
                </dd>
              </div>
            </dl>

            <button
              type="submit"
              data-testid="checkout-place-order"
              disabled={placing}
              className="atelier-btn-primary w-full mt-6"
            >
              {placing ? 'VALIDATING STOCK & PLACING ORDER...' : 'PLACE ORDER'}
            </button>

            <p className="mt-3 text-[11px] leading-[1.45] text-[#4c4c4a]">
              Stock is verified atomically upon order placement. Complimentary shipping applies automatically on orders of ₹999 and above.
            </p>
          </div>
        </aside>
      </form>
    </section>
  );
}
