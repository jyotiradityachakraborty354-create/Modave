import { useState, type FormEvent } from 'react';
import { loginUser, registerUser } from '../services/api';
import type { User } from '../types';
import { validateLogin, validateRegistration } from '../utils/commerce';

interface AuthViewProps {
  returnNotice?: string | null;
  onAuthSuccess: (user: User, mode: 'login' | 'register') => void;
  onCancel: () => void;
}

export function AuthView({
  returnNotice,
  onAuthSuccess,
  onCancel,
}: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginErrors, setLoginErrors] = useState<Record<string, string>>({});
  const [loginSubmitError, setLoginSubmitError] = useState<string | null>(null);

  // Register state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [regErrors, setRegErrors] = useState<Record<string, string>>({});
  const [regSubmitError, setRegSubmitError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoginSubmitError(null);
    const check = validateLogin(loginEmail, loginPassword);
    setLoginErrors(check.errors);
    if (!check.valid) return;

    setSubmitting(true);
    try {
      const user = await loginUser(loginEmail, loginPassword);
      onAuthSuccess(user, 'login');
    } catch (err) {
      setLoginSubmitError(
        err instanceof Error ? err.message : 'Unable to sign in.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setRegSubmitError(null);
    const payload = {
      fullName: regName,
      email: regEmail,
      phone: regPhone,
      password: regPassword,
      confirmPassword: regConfirm,
    };
    const check = validateRegistration(payload);
    setRegErrors(check.errors);
    if (!check.valid) return;

    setSubmitting(true);
    try {
      const user = await registerUser(payload);
      onAuthSuccess(user, 'register');
    } catch (err) {
      setRegSubmitError(
        err instanceof Error ? err.message : 'Unable to create account.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label="Account Authentication"
      className="mx-auto max-w-[540px] px-4 py-12 md:py-16"
    >
      {returnNotice && (
        <div className="mb-6 border border-[#000000] bg-[#ffffff] px-4 py-3 text-[11px] uppercase tracking-[0.0640em] text-[#000000]">
          {returnNotice}
        </div>
      )}

      <div className="border border-[#000000] bg-[#ffffff]">
        {/* Mode Switch Tabs */}
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="grid grid-cols-2 border-b border-[#000000]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => {
              setMode('login');
              setLoginSubmitError(null);
            }}
            className={`py-4 text-center text-[12px] uppercase tracking-[0.0640em] border-r border-[#000000] cursor-pointer transition-colors ${
              mode === 'login'
                ? 'bg-[#000000] text-[#ffffff]'
                : 'bg-[#fefcf8] text-[#000000] hover:bg-[#ffffff]'
            }`}
          >
            SIGN IN
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            onClick={() => {
              setMode('register');
              setRegSubmitError(null);
            }}
            className={`py-4 text-center text-[12px] uppercase tracking-[0.0640em] cursor-pointer transition-colors ${
              mode === 'register'
                ? 'bg-[#000000] text-[#ffffff]'
                : 'bg-[#fefcf8] text-[#000000] hover:bg-[#ffffff]'
            }`}
          >
            CREATE ACCOUNT
          </button>
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} noValidate className="p-6 sm:p-8 space-y-5">
            <div>
              <h1 className="text-[24px] leading-[1.2] tracking-[0.74px] font-normal text-[#000000] lowercase">
                client sign in
              </h1>
              <p className="mt-1.5 text-[13px] text-[#4c4c4a]">
                Access your MODAVÉ profile, saved addresses, and order archive.
              </p>
            </div>

            {loginSubmitError && (
              <div
                role="alert"
                className="border border-[#000000] bg-[#fefcf8] px-3.5 py-2.5 text-[12px] text-[#000000]"
              >
                {loginSubmitError}
              </div>
            )}

            <div>
              <label
                htmlFor="login-email"
                className="block text-[11px] uppercase tracking-[0.0640em] text-[#000000] mb-1.5"
              >
                EMAIL ADDRESS
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={loginEmail}
                onChange={(e) => {
                  setLoginEmail(e.target.value);
                  setLoginErrors((prev) => ({ ...prev, email: '' }));
                }}
                placeholder="name@example.com"
                className="atelier-input"
              />
              {loginErrors.email && (
                <p role="alert" className="mt-1.5 text-[12px] text-[#121212]">
                  {loginErrors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-[11px] uppercase tracking-[0.0640em] text-[#000000] mb-1.5"
              >
                PASSWORD
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => {
                  setLoginPassword(e.target.value);
                  setLoginErrors((prev) => ({ ...prev, password: '' }));
                }}
                placeholder="Enter your password"
                className="atelier-input"
              />
              {loginErrors.password && (
                <p role="alert" className="mt-1.5 text-[12px] text-[#121212]">
                  {loginErrors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="atelier-btn-primary w-full"
            >
              {submitting ? 'SIGNING IN...' : 'SIGN IN'}
            </button>

            {/* Demo Account Box */}
            <div className="border-t border-[#000000] pt-5">
              <p className="text-[11px] uppercase tracking-[0.0640em] text-[#4c4c4a]">
                DEMO CLIENT ACCESS
              </p>
              <p className="mt-1 text-[13px] text-[#403f3e] tabular-nums">
                demo@modave.in / Modave@123
              </p>
              <button
                type="button"
                onClick={() => {
                  setLoginEmail('demo@modave.in');
                  setLoginPassword('Modave@123');
                  setLoginErrors({});
                  setLoginSubmitError(null);
                }}
                className="atelier-btn-ghost mt-3 w-full"
              >
                FILL DEMO CREDENTIALS
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} noValidate className="p-6 sm:p-8 space-y-4">
            <div>
              <h1 className="text-[24px] leading-[1.2] tracking-[0.74px] font-normal text-[#000000] lowercase">
                create client account
              </h1>
              <p className="mt-1.5 text-[13px] text-[#4c4c4a]">
                Register to manage shipping preferences and track orders.
              </p>
            </div>

            {regSubmitError && (
              <div
                role="alert"
                className="border border-[#000000] bg-[#fefcf8] px-3.5 py-2.5 text-[12px] text-[#000000]"
              >
                {regSubmitError}
              </div>
            )}

            <div>
              <label
                htmlFor="reg-fullname"
                className="block text-[11px] uppercase tracking-[0.0640em] text-[#000000] mb-1.5"
              >
                FULL NAME
              </label>
              <input
                id="reg-fullname"
                type="text"
                autoComplete="name"
                value={regName}
                onChange={(e) => {
                  setRegName(e.target.value);
                  setRegErrors((prev) => ({ ...prev, fullName: '' }));
                }}
                placeholder="Aarav Mehta"
                className="atelier-input"
              />
              {regErrors.fullName && (
                <p role="alert" className="mt-1 text-[12px] text-[#121212]">
                  {regErrors.fullName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-[11px] uppercase tracking-[0.0640em] text-[#000000] mb-1.5"
              >
                EMAIL ADDRESS
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={regEmail}
                onChange={(e) => {
                  setRegEmail(e.target.value);
                  setRegErrors((prev) => ({ ...prev, email: '' }));
                }}
                placeholder="aarav@example.com"
                className="atelier-input"
              />
              {regErrors.email && (
                <p role="alert" className="mt-1 text-[12px] text-[#121212]">
                  {regErrors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-phone"
                className="block text-[11px] uppercase tracking-[0.0640em] text-[#000000] mb-1.5"
              >
                PHONE NUMBER (10 DIGITS)
              </label>
              <input
                id="reg-phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={regPhone}
                onChange={(e) => {
                  setRegPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                  setRegErrors((prev) => ({ ...prev, phone: '' }));
                }}
                placeholder="9876543210"
                className="atelier-input tabular-nums"
              />
              {regErrors.phone && (
                <p role="alert" className="mt-1 text-[12px] text-[#121212]">
                  {regErrors.phone}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-[11px] uppercase tracking-[0.0640em] text-[#000000] mb-1.5"
              >
                PASSWORD (MIN 6 CHARS, 1 NUMBER)
              </label>
              <input
                id="reg-password"
                type="password"
                autoComplete="new-password"
                value={regPassword}
                onChange={(e) => {
                  setRegPassword(e.target.value);
                  setRegErrors((prev) => ({ ...prev, password: '' }));
                }}
                placeholder="At least 6 characters with 1 number"
                className="atelier-input"
              />
              {regErrors.password && (
                <p role="alert" className="mt-1 text-[12px] text-[#121212]">
                  {regErrors.password}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-confirm"
                className="block text-[11px] uppercase tracking-[0.0640em] text-[#000000] mb-1.5"
              >
                CONFIRM PASSWORD
              </label>
              <input
                id="reg-confirm"
                type="password"
                autoComplete="new-password"
                value={regConfirm}
                onChange={(e) => {
                  setRegConfirm(e.target.value);
                  setRegErrors((prev) => ({ ...prev, confirmPassword: '' }));
                }}
                placeholder="Re-enter your password"
                className="atelier-input"
              />
              {regErrors.confirmPassword && (
                <p role="alert" className="mt-1 text-[12px] text-[#121212]">
                  {regErrors.confirmPassword}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="atelier-btn-primary w-full mt-2"
            >
              {submitting ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
            </button>
          </form>
        )}
      </div>

      <div className="mt-5 text-center">
        <button
          type="button"
          onClick={onCancel}
          className="text-[11px] uppercase tracking-[0.0640em] text-[#4c4c4a] underline underline-offset-4 hover:text-[#000000] cursor-pointer"
        >
          RETURN TO COLLECTION
        </button>
      </div>
    </section>
  );
}
