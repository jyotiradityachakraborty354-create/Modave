import { useState, type FormEvent } from 'react';
import { Minus, Plus } from 'lucide-react';
import { subscribeNewsletter } from '../services/api';
import type { CategoryFilter } from '../types';
import type { ActiveRoute } from './Navbar';

interface FooterProps {
  onSelectCategory: (category: CategoryFilter) => void;
  onNavigate: (route: ActiveRoute) => void;
  onOpenCart: () => void;
  onNotify: (message: string) => void;
}

export function Footer({
  onSelectCategory,
  onNavigate,
  onOpenCart,
  onNotify,
}: FooterProps) {
  const [expanded, setExpanded] = useState(false);
  const [email, setEmail] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    setSubmitting(true);
    try {
      const res = await subscribeNewsletter(email);
      setStatusMessage(res.message);
      setEmail('');
      onNotify(res.message);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Enter a valid email address.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="w-full bg-[#fefcf8] border-t border-[#000000]">
      {/* Editorial Email Signup Bar */}
      <div className="border-b border-[#000000]">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="flex w-full items-center justify-between py-4 text-left cursor-pointer"
          >
            <span className="text-[13px] md:text-[14px] tracking-[0.0310em] text-[#000000]">
              Sign up for emails and save 10% on your first purchase
            </span>
            <span className="ml-4 inline-flex h-7 w-7 shrink-0 items-center justify-center text-[#000000]">
              {expanded ? (
                <Minus size={15} strokeWidth={1.25} aria-hidden="true" />
              ) : (
                <Plus size={15} strokeWidth={1.25} aria-hidden="true" />
              )}
            </span>
          </button>

          {expanded && (
            <form onSubmit={handleSubmit} noValidate className="pb-5">
              <div className="flex flex-col sm:flex-row gap-3 max-w-[560px]">
                <label htmlFor="footer-newsletter-email" className="sr-only">
                  Email address for newsletter
                </label>
                <input
                  id="footer-newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrorMessage(null);
                  }}
                  placeholder="Enter your email address"
                  className="atelier-input flex-1"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="atelier-btn-primary shrink-0"
                >
                  {submitting ? 'SAVING...' : 'SUBSCRIBE'}
                </button>
              </div>
              {errorMessage && (
                <p role="alert" className="mt-2 text-[12px] text-[#121212]">
                  {errorMessage}
                </p>
              )}
              {statusMessage && (
                <p
                  role="status"
                  className="mt-2 text-[11px] uppercase tracking-[0.0640em] text-[#000000]"
                >
                  {statusMessage}
                </p>
              )}
            </form>
          )}
        </div>
      </div>

      {/* Clean Lowercase Atelier Links */}
      <div className="mx-auto max-w-[1440px] px-4 py-8 md:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-[13px] uppercase tracking-[0.14em] text-[#000000]">
              MODAVÉ
            </p>
            <p className="mt-1 text-[13px] text-[#4c4c4a]">
              Wear Your Style. Define Your Identity.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[14px] text-[#000000]"
          >
            <button
              type="button"
              onClick={() => onSelectCategory('All')}
              className="lowercase hover:underline underline-offset-4 cursor-pointer"
            >
              all collections
            </button>
            <button
              type="button"
              onClick={() => onSelectCategory('Men')}
              className="lowercase hover:underline underline-offset-4 cursor-pointer"
            >
              men
            </button>
            <button
              type="button"
              onClick={() => onSelectCategory('Women')}
              className="lowercase hover:underline underline-offset-4 cursor-pointer"
            >
              women
            </button>
            <button
              type="button"
              onClick={() => onSelectCategory('Kids')}
              className="lowercase hover:underline underline-offset-4 cursor-pointer"
            >
              kids
            </button>
            <button
              type="button"
              onClick={() => onSelectCategory('Accessories')}
              className="lowercase hover:underline underline-offset-4 cursor-pointer"
            >
              accessories
            </button>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="lowercase hover:underline underline-offset-4 cursor-pointer"
            >
              account
            </button>
            <button
              type="button"
              onClick={() => onNavigate('orders')}
              className="lowercase hover:underline underline-offset-4 cursor-pointer"
            >
              order history
            </button>
            <button
              type="button"
              onClick={onOpenCart}
              className="lowercase hover:underline underline-offset-4 cursor-pointer"
            >
              shopping bag
            </button>
          </nav>
        </div>

        <div className="mt-6 border-t border-[#000000]/20 pt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[11px] uppercase tracking-[0.0640em] text-[#4c4c4a]">
          <span>© 2026 MODAVÉ ATELIER. ALL RIGHTS RESERVED.</span>
          <span>MUMBAI · NEW DELHI · BENGALURU</span>
        </div>
      </div>
    </footer>
  );
}
