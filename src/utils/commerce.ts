import type {
  CartItem,
  CartSummary,
  PaymentMethod,
  Product,
  ProductFilters,
  ProductVariant,
  RegisterPayload,
  ShippingAddress,
  UserProfileUpdate,
  ValidationResult,
} from '../types';

export const FREE_SHIPPING_THRESHOLD = 999;
export const STANDARD_SHIPPING_FEE = 99;
export const GST_RATE = 0.05;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^\d{10}$/;
const PIN_REGEX = /^\d{6}$/;

export function formatINR(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return `₹${new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(Math.round(safeAmount))}`;
}

export function normalizePhone(raw: string): string {
  return raw.replace(/\D/g, '');
}

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) {
    return 'Email address is required.';
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Enter a valid email address.';
  }
  return null;
}

export function validateRegistration(payload: RegisterPayload): ValidationResult {
  const errors: Record<string, string> = {};

  if (!payload.fullName.trim() || payload.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }

  const emailError = validateEmail(payload.email);
  if (emailError) {
    errors.email = emailError;
  }

  const digits = normalizePhone(payload.phone);
  if (!PHONE_REGEX.test(digits)) {
    errors.phone = 'Enter a valid 10-digit phone number.';
  }

  if (payload.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  } else if (!/\d/.test(payload.password)) {
    errors.password = 'Password must include at least 1 number.';
  }

  if (!payload.confirmPassword) {
    errors.confirmPassword = 'Confirm your password.';
  } else if (payload.confirmPassword !== payload.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateLogin(email: string, password: string): ValidationResult {
  const errors: Record<string, string> = {};
  const emailError = validateEmail(email);
  if (emailError) {
    errors.email = emailError;
  }
  if (!password.trim()) {
    errors.password = 'Password is required.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateProfileUpdate(payload: UserProfileUpdate): ValidationResult {
  const errors: Record<string, string> = {};
  if (!payload.fullName.trim() || payload.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }
  const digits = normalizePhone(payload.phone);
  if (!PHONE_REGEX.test(digits)) {
    errors.phone = 'Enter a valid 10-digit phone number.';
  }

  if (payload.defaultAddress) {
    const addr = payload.defaultAddress;
    const anyAddressField =
      addr.street.trim() || addr.city.trim() || addr.state.trim() || addr.pinCode.trim();
    if (anyAddressField) {
      if (addr.street.trim().length < 5) {
        errors.street = 'Enter a complete street address.';
      }
      if (addr.city.trim().length < 2) {
        errors.city = 'City is required.';
      }
      if (addr.state.trim().length < 2) {
        errors.state = 'State is required.';
      }
      if (!PIN_REGEX.test(addr.pinCode.trim())) {
        errors.pinCode = 'Enter a valid 6-digit PIN code.';
      }
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateCheckoutForm(
  address: ShippingAddress,
  paymentMethod: PaymentMethod,
  paymentDetail?: string
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!address.fullName.trim() || address.fullName.trim().length < 2) {
    errors.fullName = 'Recipient full name is required.';
  }

  const digits = normalizePhone(address.phone);
  if (!PHONE_REGEX.test(digits)) {
    errors.phone = 'Enter a valid 10-digit mobile number.';
  }

  if (!address.street.trim() || address.street.trim().length < 5) {
    errors.street = 'Enter a valid street address.';
  }

  if (!address.city.trim() || address.city.trim().length < 2) {
    errors.city = 'City is required.';
  }

  if (!address.state.trim() || address.state.trim().length < 2) {
    errors.state = 'State is required.';
  }

  if (!PIN_REGEX.test(address.pinCode.trim())) {
    errors.pinCode = 'Enter a valid 6-digit PIN code.';
  }

  if (!['COD', 'UPI', 'CARD'].includes(paymentMethod)) {
    errors.paymentMethod = 'Select a payment method.';
  }

  if (paymentMethod === 'UPI') {
    const upi = (paymentDetail ?? '').trim();
    if (!upi || !/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(upi)) {
      errors.paymentDetail = 'Enter a valid UPI ID (e.g. name@upi).';
    }
  }

  if (paymentMethod === 'CARD') {
    const cardDigits = (paymentDetail ?? '').replace(/\D/g, '');
    if (cardDigits.length !== 16) {
      errors.paymentDetail = 'Enter a valid 16-digit card number.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function calculateCartSummary(items: CartItem[]): CartSummary {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const shipping =
    subtotal === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const gst = Math.round(subtotal * GST_RATE);
  const grandTotal = subtotal + shipping + gst;

  return {
    items,
    itemCount,
    subtotal,
    shipping,
    gst,
    grandTotal,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
  };
}

export type StockLevelLabel = 'IN STOCK' | 'LOW STOCK' | 'OUT OF STOCK';

export function getProductStockStatus(product: Product): {
  label: StockLevelLabel;
  totalStock: number;
} {
  const totalStock = product.variants.reduce((sum, v) => sum + Math.max(0, v.stock), 0);
  if (totalStock === 0) {
    return { label: 'OUT OF STOCK', totalStock: 0 };
  }
  const hasAnyLowOrZero = product.variants.some((v) => v.stock <= 2);
  if (totalStock <= 4 || (hasAnyLowOrZero && totalStock <= 8)) {
    return { label: 'LOW STOCK', totalStock };
  }
  return { label: 'IN STOCK', totalStock };
}

export function getVariantStockNotice(variant: ProductVariant | null): {
  status: 'UNSELECTED' | 'OUT_OF_STOCK' | 'LOW_STOCK' | 'IN_STOCK';
  message: string;
} {
  if (!variant) {
    return {
      status: 'UNSELECTED',
      message: 'SELECT BOTH COLOR AND SIZE TO CHECK AVAILABILITY',
    };
  }
  if (variant.stock <= 0) {
    return {
      status: 'OUT_OF_STOCK',
      message: 'OUT OF STOCK IN SELECTED VARIANT',
    };
  }
  if (variant.stock <= 3) {
    return {
      status: 'LOW_STOCK',
      message: `LOW STOCK — ONLY ${variant.stock} LEFT`,
    };
  }
  return {
    status: 'IN_STOCK',
    message: `IN STOCK — ${variant.stock} AVAILABLE`,
  };
}

export function getUniqueColors(product: Product): Array<{ color: string; colorHex: string }> {
  const seen = new Map<string, string>();
  for (const variant of product.variants) {
    if (!seen.has(variant.color)) {
      seen.set(variant.color, variant.colorHex);
    }
  }
  return Array.from(seen.entries()).map(([color, colorHex]) => ({ color, colorHex }));
}

export function getUniqueSizes(product: Product): string[] {
  const seen = new Set<string>();
  for (const variant of product.variants) {
    seen.add(variant.size);
  }
  return Array.from(seen);
}

export function findProductVariant(
  product: Product,
  size: string | null,
  color: string | null
): ProductVariant | null {
  if (!size || !color) return null;
  return (
    product.variants.find((v) => v.size === size && v.color === color) ?? null
  );
}

export function filterAndSortProducts(
  products: Product[],
  filters: ProductFilters = {}
): Product[] {
  const category = filters.category ?? 'All';
  const query = (filters.searchQuery ?? '').trim().toLowerCase();
  const sortBy = filters.sortBy ?? 'featured';

  const filtered = products.filter((product) => {
    if (category !== 'All' && product.category !== category) {
      return false;
    }
    if (query) {
      const searchable = `${product.name} ${product.description} ${product.category} ${product.variants
        .map((v) => `${v.color} ${v.size} ${v.sku}`)
        .join(' ')}`.toLowerCase();
      return searchable.includes(query);
    }
    return true;
  });

  const sorted = [...filtered];
  if (sortBy === 'price-asc') {
    sorted.sort((a, b) => a.price - b.price || a.featuredRank - b.featuredRank);
  } else if (sortBy === 'price-desc') {
    sorted.sort((a, b) => b.price - a.price || a.featuredRank - b.featuredRank);
  } else {
    sorted.sort((a, b) => a.featuredRank - b.featuredRank);
  }
  return sorted;
}

export function generateOrderId(existingIds: string[]): string {
  const used = new Set(existingIds);
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const suffix = String(Math.floor(1000 + Math.random() * 9000));
    const candidate = `MOD-2026-${suffix}`;
    if (!used.has(candidate)) {
      return candidate;
    }
  }
  return `MOD-2026-${String(Date.now()).slice(-4)}`;
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `modave-v1:${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(input);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback deterministic hash for environments lacking SubtleCrypto
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv-${(hash >>> 0).toString(16).padStart(8, '0')}`;
}
