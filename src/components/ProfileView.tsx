import { useEffect, useState, type FormEvent } from 'react';
import { getUserOrders, logoutUser, updateProfile } from '../services/api';
import type { User } from '../types';
import { validateProfileUpdate } from '../utils/commerce';

interface ProfileViewProps {
  user: User;
  onUserUpdated: (user: User) => void;
  onLoggedOut: () => void;
  onViewOrders: () => void;
  onNotify: (message: string) => void;
}

export function ProfileView({
  user,
  onUserUpdated,
  onLoggedOut,
  onViewOrders,
  onNotify,
}: ProfileViewProps) {
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone);
  const [street, setStreet] = useState(user.defaultAddress?.street ?? '');
  const [city, setCity] = useState(user.defaultAddress?.city ?? '');
  const [stateName, setStateName] = useState(user.defaultAddress?.state ?? '');
  const [pinCode, setPinCode] = useState(user.defaultAddress?.pinCode ?? '');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [orderCount, setOrderCount] = useState<number>(0);

  useEffect(() => {
    setFullName(user.fullName);
    setPhone(user.phone);
    setStreet(user.defaultAddress?.street ?? '');
    setCity(user.defaultAddress?.city ?? '');
    setStateName(user.defaultAddress?.state ?? '');
    setPinCode(user.defaultAddress?.pinCode ?? '');
  }, [user]);

  useEffect(() => {
    let active = true;
    getUserOrders(user.id)
      .then((orders) => {
        if (active) setOrderCount(orders.length);
      })
      .catch(() => {
        if (active) setOrderCount(0);
      });
    return () => {
      active = false;
    };
  }, [user.id]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const payload = {
      fullName,
      phone,
      defaultAddress: {
        fullName,
        phone,
        street,
        city,
        state: stateName,
        pinCode,
      },
    };

    const check = validateProfileUpdate(payload);
    setErrors(check.errors);
    if (!check.valid) return;

    setSaving(true);
    try {
      const updated = await updateProfile(user.id, payload);
      onUserUpdated(updated);
      onNotify('PROFILE SAVED');
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to save profile.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logoutUser();
      onLoggedOut();
    } finally {
      setLoggingOut(false);
    }
  };

  const memberDate = new Date(user.createdAt).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <section
      aria-label="Customer Profile"
      className="mx-auto max-w-[1100px] px-4 py-10 md:px-6 md:py-14"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#000000] pb-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.0640em] text-[#4c4c4a]">
            CLIENT ACCOUNT
          </p>
          <h1 className="mt-1 text-[24px] leading-[1.2] tracking-[0.74px] font-normal text-[#000000] lowercase">
            {user.fullName}
          </h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="atelier-btn-ghost self-start sm:self-auto"
        >
          {loggingOut ? 'LOGGING OUT...' : 'LOGOUT'}
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Summary Panel */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="border border-[#000000] bg-[#ffffff] p-6 space-y-4">
            <h2 className="text-[11px] uppercase tracking-[0.0640em] text-[#000000] border-b border-[#000000] pb-2.5">
              ACCOUNT OVERVIEW
            </h2>
            <dl className="space-y-3 text-[13px]">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.0640em] text-[#4c4c4a]">
                  EMAIL
                </dt>
                <dd className="mt-0.5 text-[#000000] break-all">{user.email}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.0640em] text-[#4c4c4a]">
                  MEMBER SINCE
                </dt>
                <dd className="mt-0.5 text-[#000000]">{memberDate}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.0640em] text-[#4c4c4a]">
                  TOTAL ORDERS
                </dt>
                <dd
                  data-testid="profile-order-count"
                  className="mt-0.5 text-[20px] text-[#000000] tabular-nums"
                >
                  {orderCount}
                </dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={onViewOrders}
              className="atelier-btn-primary w-full"
            >
              VIEW ORDER HISTORY
            </button>
          </div>
        </aside>

        {/* Right Edit Profile & Address Form */}
        <div className="lg:col-span-8">
          <form
            onSubmit={handleSave}
            noValidate
            className="border border-[#000000] bg-[#ffffff] p-6 sm:p-8 space-y-6"
          >
            <h2 className="text-[11px] uppercase tracking-[0.0640em] text-[#000000] border-b border-[#000000] pb-2.5">
              PERSONAL DETAILS & DEFAULT SHIPPING ADDRESS
            </h2>

            {submitError && (
              <div
                role="alert"
                className="border border-[#000000] bg-[#fefcf8] px-3.5 py-2.5 text-[12px] text-[#000000]"
              >
                {submitError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="profile-name"
                  className="block text-[11px] uppercase tracking-[0.0640em] text-[#000000] mb-1.5"
                >
                  FULL NAME
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    setErrors((prev) => ({ ...prev, fullName: '' }));
                  }}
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
                  htmlFor="profile-phone"
                  className="block text-[11px] uppercase tracking-[0.0640em] text-[#000000] mb-1.5"
                >
                  PHONE NUMBER (10 DIGITS)
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                    setErrors((prev) => ({ ...prev, phone: '' }));
                  }}
                  className="atelier-input tabular-nums"
                />
                {errors.phone && (
                  <p role="alert" className="mt-1 text-[12px] text-[#121212]">
                    {errors.phone}
                  </p>
                )}
              </div>
            </div>

            <div className="border-t border-[#000000]/20 pt-5 space-y-4">
              <p className="text-[11px] uppercase tracking-[0.0640em] text-[#4c4c4a]">
                DEFAULT SHIPPING ADDRESS
              </p>

              <div>
                <label
                  htmlFor="profile-street"
                  className="block text-[11px] uppercase tracking-[0.0640em] text-[#000000] mb-1.5"
                >
                  STREET ADDRESS
                </label>
                <input
                  id="profile-street"
                  type="text"
                  value={street}
                  onChange={(e) => {
                    setStreet(e.target.value);
                    setErrors((prev) => ({ ...prev, street: '' }));
                  }}
                  placeholder="Apartment, building, street name"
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
                    htmlFor="profile-city"
                    className="block text-[11px] uppercase tracking-[0.0640em] text-[#000000] mb-1.5"
                  >
                    CITY
                  </label>
                  <input
                    id="profile-city"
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
                    htmlFor="profile-state"
                    className="block text-[11px] uppercase tracking-[0.0640em] text-[#000000] mb-1.5"
                  >
                    STATE
                  </label>
                  <input
                    id="profile-state"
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
                    htmlFor="profile-pin"
                    className="block text-[11px] uppercase tracking-[0.0640em] text-[#000000] mb-1.5"
                  >
                    PIN CODE (6 DIGITS)
                  </label>
                  <input
                    id="profile-pin"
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

            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="atelier-btn-primary"
              >
                {saving ? 'SAVING CHANGES...' : 'SAVE PROFILE'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
