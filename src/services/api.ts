import { SEED_PRODUCTS } from '../data/seedProducts';
import type {
  CartItem,
  CartSummary,
  Order,
  OrderItem,
  PlaceOrderPayload,
  Product,
  ProductFilters,
  RegisterPayload,
  User,
  UserProfileUpdate,
} from '../types';
import {
  calculateCartSummary,
  filterAndSortProducts,
  generateOrderId,
  hashPassword,
  normalizePhone,
  validateCheckoutForm,
  validateEmail,
  validateLogin,
  validateProfileUpdate,
  validateRegistration,
} from '../utils/commerce';

/**
 * Centralized Data & API Abstraction Layer for MODAVÉ.
 * All UI components interact exclusively through these async functions.
 * Swap internal localStorage persistence with `fetch('/api/...')` calls
 * when connecting to a live REST/Express/Database backend without changing any UI component.
 */

const STORAGE_KEYS = {
  SCHEMA_VERSION: 'modave_schema_v1',
  USERS: 'modave_users_v1',
  SESSION: 'modave_session_v1',
  PRODUCTS: 'modave_products_v1',
  CART: 'modave_cart_v1',
  ORDERS: 'modave_orders_v1',
  NEWSLETTER: 'modave_newsletter_v1',
} as const;

interface StoredUser extends User {
  passwordHash: string;
}

interface StoredCartEntry {
  productId: string;
  sku: string;
  quantity: number;
}

const API_DELAY_MS = 120;

function wait(ms = API_DELAY_MS): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function stripPassword(user: StoredUser): User {
  const { passwordHash: _ignored, ...safeUser } = user;
  return safeUser;
}

const CURRENT_SCHEMA_VERSION = '3';

let seedInitPromise: Promise<void> | null = null;

async function ensureInitialized(): Promise<void> {
  if (seedInitPromise) {
    return seedInitPromise;
  }
  seedInitPromise = (async () => {
    const initialized = localStorage.getItem(STORAGE_KEYS.SCHEMA_VERSION);
    if (!initialized) {
      writeJson<Product[]>(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS);

      const demoPasswordHash = await hashPassword('Modave@123', 'demo@modave.in');
      const demoUser: StoredUser = {
        id: 'usr-demo-001',
        fullName: 'Ananya Sharma',
        email: 'demo@modave.in',
        phone: '9820456712',
        passwordHash: demoPasswordHash,
        defaultAddress: {
          fullName: 'Ananya Sharma',
          phone: '9820456712',
          street: '14 Kala Ghoda Heritage Lane, Fort',
          city: 'Mumbai',
          state: 'Maharashtra',
          pinCode: '400001',
        },
        createdAt: '2026-01-14T10:30:00.000Z',
      };
      writeJson<StoredUser[]>(STORAGE_KEYS.USERS, [demoUser]);

      const sampleOrder: Order = {
        id: 'MOD-2026-1042',
        userId: demoUser.id,
        createdAt: '2026-02-18T14:22:00.000Z',
        status: 'CONFIRMED',
        items: [
          {
            productId: 'mod-w-001',
            productName: 'draped silk column dress',
            sku: 'MOD-W01-IVR-S',
            size: 'S',
            color: 'Bone Ivory',
            colorHex: '#efeae0',
            unitPrice: 1899,
            quantity: 1,
            lineTotal: 1899,
            image: '/src/assets/images/studio_women_silk_dress_1796995739422.jpg',
            silhouette: 'photo',
          },
        ],
        shippingAddress: {
          fullName: 'Ananya Sharma',
          phone: '9820456712',
          street: '14 Kala Ghoda Heritage Lane, Fort',
          city: 'Mumbai',
          state: 'Maharashtra',
          pinCode: '400001',
        },
        paymentMethod: 'UPI',
        paymentDetail: 'ananya@okhdfcbank',
        subtotal: 1899,
        shipping: 0,
        gst: 95,
        grandTotal: 1994,
      };
      writeJson<Order[]>(STORAGE_KEYS.ORDERS, [sampleOrder]);
      writeJson<StoredCartEntry[]>(STORAGE_KEYS.CART, []);
      writeJson<string[]>(STORAGE_KEYS.NEWSLETTER, []);
      localStorage.setItem(STORAGE_KEYS.SCHEMA_VERSION, CURRENT_SCHEMA_VERSION);
    } else if (initialized !== CURRENT_SCHEMA_VERSION) {
      // Seamless migration to v2: update product prices, descriptions, and verified images while keeping variant stock levels
      const existingProducts = readJson<Product[]>(STORAGE_KEYS.PRODUCTS, []);
      const stockBySku = new Map<string, number>();
      for (const prod of existingProducts) {
        for (const variant of prod.variants) {
          stockBySku.set(variant.sku, variant.stock);
        }
      }
      const migratedProducts = SEED_PRODUCTS.map((seedProd) => ({
        ...seedProd,
        variants: seedProd.variants.map((v) => ({
          ...v,
          stock: stockBySku.has(v.sku) ? stockBySku.get(v.sku)! : v.stock,
        })),
      }));
      writeJson<Product[]>(STORAGE_KEYS.PRODUCTS, migratedProducts);
      localStorage.setItem(STORAGE_KEYS.SCHEMA_VERSION, CURRENT_SCHEMA_VERSION);
    } else {
      const existingProducts = readJson<Product[]>(STORAGE_KEYS.PRODUCTS, []);
      if (existingProducts.length === 0) {
        writeJson<Product[]>(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS);
      }
    }
  })();
  return seedInitPromise;
}

function hydrateCartEntries(
  entries: StoredCartEntry[],
  products: Product[]
): CartSummary {
  const productMap = new Map(products.map((p) => [p.id, p]));
  const items: CartItem[] = [];

  for (const entry of entries) {
    const product = productMap.get(entry.productId);
    if (!product) continue;
    const variant = product.variants.find((v) => v.sku === entry.sku);
    if (!variant) continue;

    items.push({
      productId: product.id,
      productName: product.name,
      category: product.category,
      image: product.images[0] ?? '',
      silhouette: product.silhouette,
      sku: variant.sku,
      size: variant.size,
      color: variant.color,
      colorHex: variant.colorHex,
      unitPrice: product.price,
      quantity: entry.quantity,
      availableStock: variant.stock,
    });
  }

  return calculateCartSummary(items);
}

// ============================================================================
// MODULE 1: USER AUTHENTICATION & PROFILE MANAGEMENT
// ============================================================================

export async function getCurrentUser(): Promise<User | null> {
  await ensureInitialized();
  const sessionUserId = readJson<string | null>(STORAGE_KEYS.SESSION, null);
  if (!sessionUserId) return null;
  const users = readJson<StoredUser[]>(STORAGE_KEYS.USERS, []);
  const found = users.find((u) => u.id === sessionUserId);
  return found ? stripPassword(found) : null;
}

export async function loginUser(email: string, password: string): Promise<User> {
  await ensureInitialized();
  await wait();

  const validation = validateLogin(email, password);
  if (!validation.valid) {
    const firstError = Object.values(validation.errors)[0] ?? 'Invalid login input.';
    throw new Error(firstError);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const users = readJson<StoredUser[]>(STORAGE_KEYS.USERS, []);
  const user = users.find((u) => u.email.toLowerCase() === normalizedEmail);

  if (!user) {
    throw new Error('Invalid email or password. Please verify your credentials.');
  }

  const attemptedHash = await hashPassword(password, normalizedEmail);
  if (attemptedHash !== user.passwordHash) {
    throw new Error('Invalid email or password. Please verify your credentials.');
  }

  writeJson<string>(STORAGE_KEYS.SESSION, user.id);
  return stripPassword(user);
}

export async function registerUser(payload: RegisterPayload): Promise<User> {
  await ensureInitialized();
  await wait();

  const validation = validateRegistration(payload);
  if (!validation.valid) {
    const firstError = Object.values(validation.errors)[0] ?? 'Please check registration fields.';
    throw new Error(firstError);
  }

  const normalizedEmail = payload.email.trim().toLowerCase();
  const users = readJson<StoredUser[]>(STORAGE_KEYS.USERS, []);

  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    throw new Error('An account with this email address already exists.');
  }

  const passwordHash = await hashPassword(payload.password, normalizedEmail);
  const newUser: StoredUser = {
    id: `usr-${Date.now().toString(36)}-${Math.floor(100 + Math.random() * 900)}`,
    fullName: payload.fullName.trim(),
    email: normalizedEmail,
    phone: normalizePhone(payload.phone),
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  writeJson<StoredUser[]>(STORAGE_KEYS.USERS, [...users, newUser]);
  writeJson<string>(STORAGE_KEYS.SESSION, newUser.id);
  return stripPassword(newUser);
}

export async function logoutUser(): Promise<void> {
  await ensureInitialized();
  await wait(80);
  localStorage.removeItem(STORAGE_KEYS.SESSION);
}

export async function updateProfile(
  userId: string,
  updates: UserProfileUpdate
): Promise<User> {
  await ensureInitialized();
  await wait();

  const validation = validateProfileUpdate(updates);
  if (!validation.valid) {
    const firstError = Object.values(validation.errors)[0] ?? 'Invalid profile details.';
    throw new Error(firstError);
  }

  const users = readJson<StoredUser[]>(STORAGE_KEYS.USERS, []);
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) {
    throw new Error('Active user session not found. Please sign in again.');
  }

  const hasAddress =
    updates.defaultAddress &&
    (updates.defaultAddress.street.trim() ||
      updates.defaultAddress.city.trim() ||
      updates.defaultAddress.state.trim() ||
      updates.defaultAddress.pinCode.trim());

  const updatedUser: StoredUser = {
    ...users[idx],
    fullName: updates.fullName.trim(),
    phone: normalizePhone(updates.phone),
    defaultAddress: hasAddress
      ? {
          fullName: (updates.defaultAddress!.fullName || updates.fullName).trim(),
          phone: normalizePhone(updates.defaultAddress!.phone || updates.phone),
          street: updates.defaultAddress!.street.trim(),
          city: updates.defaultAddress!.city.trim(),
          state: updates.defaultAddress!.state.trim(),
          pinCode: updates.defaultAddress!.pinCode.trim(),
        }
      : undefined,
  };

  const nextUsers = [...users];
  nextUsers[idx] = updatedUser;
  writeJson<StoredUser[]>(STORAGE_KEYS.USERS, nextUsers);

  return stripPassword(updatedUser);
}

// ============================================================================
// MODULE 2 & 3: PRODUCT CATALOGUE, FILTERING & PRODUCT DETAILS
// ============================================================================

export async function getProducts(filters?: ProductFilters): Promise<Product[]> {
  await ensureInitialized();
  await wait(90);
  const products = readJson<Product[]>(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS);
  return filterAndSortProducts(products, filters);
}

export async function getProductById(id: string): Promise<Product | null> {
  await ensureInitialized();
  await wait(80);
  const products = readJson<Product[]>(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS);
  return products.find((p) => p.id === id) ?? null;
}

// ============================================================================
// MODULE 4: SHOPPING CART MANAGEMENT
// ============================================================================

export async function getCart(): Promise<CartSummary> {
  await ensureInitialized();
  await wait(60);
  const products = readJson<Product[]>(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS);
  const entries = readJson<StoredCartEntry[]>(STORAGE_KEYS.CART, []);
  return hydrateCartEntries(entries, products);
}

export async function addToCart(
  productId: string,
  sku: string,
  quantity = 1
): Promise<CartSummary> {
  await ensureInitialized();
  await wait();

  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error('Quantity must be at least 1.');
  }

  const products = readJson<Product[]>(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS);
  const product = products.find((p) => p.id === productId);
  if (!product) {
    throw new Error('Selected product could not be found.');
  }

  const variant = product.variants.find((v) => v.sku === sku);
  if (!variant) {
    throw new Error('Please select a valid size and color variant.');
  }

  if (variant.stock <= 0) {
    throw new Error('This variant is currently out of stock.');
  }

  const entries = readJson<StoredCartEntry[]>(STORAGE_KEYS.CART, []);
  const existingIndex = entries.findIndex((e) => e.sku === sku);
  const currentQty = existingIndex >= 0 ? entries[existingIndex].quantity : 0;
  const nextQty = currentQty + quantity;

  if (nextQty > variant.stock) {
    throw new Error(
      `Only ${variant.stock} unit${variant.stock === 1 ? '' : 's'} available for this variant.`
    );
  }

  const nextEntries = [...entries];
  if (existingIndex >= 0) {
    nextEntries[existingIndex] = { ...nextEntries[existingIndex], quantity: nextQty };
  } else {
    nextEntries.push({ productId, sku, quantity: nextQty });
  }

  writeJson<StoredCartEntry[]>(STORAGE_KEYS.CART, nextEntries);
  return hydrateCartEntries(nextEntries, products);
}

export async function updateCartQty(sku: string, quantity: number): Promise<CartSummary> {
  await ensureInitialized();
  await wait(80);

  const products = readJson<Product[]>(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS);
  const entries = readJson<StoredCartEntry[]>(STORAGE_KEYS.CART, []);
  const existing = entries.find((e) => e.sku === sku);

  if (!existing) {
    throw new Error('Item not found in shopping bag.');
  }

  if (quantity <= 0) {
    const filtered = entries.filter((e) => e.sku !== sku);
    writeJson<StoredCartEntry[]>(STORAGE_KEYS.CART, filtered);
    return hydrateCartEntries(filtered, products);
  }

  const product = products.find((p) => p.id === existing.productId);
  const variant = product?.variants.find((v) => v.sku === sku);
  if (!product || !variant) {
    throw new Error('Selected variant is no longer available.');
  }

  if (quantity > variant.stock) {
    throw new Error('MAXIMUM AVAILABLE STOCK REACHED');
  }

  const nextEntries = entries.map((e) =>
    e.sku === sku ? { ...e, quantity } : e
  );
  writeJson<StoredCartEntry[]>(STORAGE_KEYS.CART, nextEntries);
  return hydrateCartEntries(nextEntries, products);
}

export async function removeFromCart(sku: string): Promise<CartSummary> {
  await ensureInitialized();
  await wait(80);

  const products = readJson<Product[]>(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS);
  const entries = readJson<StoredCartEntry[]>(STORAGE_KEYS.CART, []);
  const nextEntries = entries.filter((e) => e.sku !== sku);
  writeJson<StoredCartEntry[]>(STORAGE_KEYS.CART, nextEntries);
  return hydrateCartEntries(nextEntries, products);
}

// ============================================================================
// MODULE 5: CHECKOUT & ORDER MANAGEMENT
// ============================================================================

export async function placeOrder(payload: PlaceOrderPayload): Promise<Order> {
  await ensureInitialized();
  await wait(200);

  const activeUser = await getCurrentUser();
  if (!activeUser) {
    throw new Error('Please sign in to place your order.');
  }

  const formValidation = validateCheckoutForm(
    payload.shippingAddress,
    payload.paymentMethod,
    payload.paymentDetail
  );
  if (!formValidation.valid) {
    const firstError =
      Object.values(formValidation.errors)[0] ?? 'Please correct checkout fields.';
    throw new Error(firstError);
  }

  const products = readJson<Product[]>(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS);
  const entries = readJson<StoredCartEntry[]>(STORAGE_KEYS.CART, []);
  if (entries.length === 0) {
    throw new Error('Your shopping bag is empty.');
  }

  const cartSummary = hydrateCartEntries(entries, products);
  if (cartSummary.items.length === 0) {
    throw new Error('Your shopping bag has no valid items.');
  }

  // 1. Atomic Stock Re-Validation for every cart item
  for (const item of cartSummary.items) {
    const product = products.find((p) => p.id === item.productId);
    const variant = product?.variants.find((v) => v.sku === item.sku);
    if (!product || !variant) {
      throw new Error(`Item "${item.productName}" is no longer available.`);
    }
    if (variant.stock < item.quantity) {
      throw new Error(
        `Insufficient stock for ${item.productName} (${item.color} / ${item.size}). Only ${variant.stock} left.`
      );
    }
  }

  // 2. Deduct ordered quantities from variant stock
  const updatedProducts = products.map((product) => {
    const matchingItems = cartSummary.items.filter((i) => i.productId === product.id);
    if (matchingItems.length === 0) return product;
    return {
      ...product,
      variants: product.variants.map((variant) => {
        const ordered = matchingItems.find((i) => i.sku === variant.sku);
        if (!ordered) return variant;
        return {
          ...variant,
          stock: Math.max(0, variant.stock - ordered.quantity),
        };
      }),
    };
  });
  writeJson<Product[]>(STORAGE_KEYS.PRODUCTS, updatedProducts);

  // 3. Generate unique Order ID and store full receipt
  const existingOrders = readJson<Order[]>(STORAGE_KEYS.ORDERS, []);
  const orderId = generateOrderId(existingOrders.map((o) => o.id));

  const orderItems: OrderItem[] = cartSummary.items.map((item) => ({
    productId: item.productId,
    productName: item.productName,
    sku: item.sku,
    size: item.size,
    color: item.color,
    colorHex: item.colorHex,
    unitPrice: item.unitPrice,
    quantity: item.quantity,
    lineTotal: item.unitPrice * item.quantity,
    image: item.image,
    silhouette: item.silhouette,
  }));

  const maskedPaymentDetail =
    payload.paymentMethod === 'CARD' && payload.paymentDetail
      ? `Card ending in ${payload.paymentDetail.replace(/\D/g, '').slice(-4)}`
      : payload.paymentMethod === 'UPI'
        ? payload.paymentDetail?.trim()
        : 'Pay upon delivery';

  const newOrder: Order = {
    id: orderId,
    userId: activeUser.id,
    createdAt: new Date().toISOString(),
    status: 'CONFIRMED',
    items: orderItems,
    shippingAddress: {
      fullName: payload.shippingAddress.fullName.trim(),
      phone: normalizePhone(payload.shippingAddress.phone),
      street: payload.shippingAddress.street.trim(),
      city: payload.shippingAddress.city.trim(),
      state: payload.shippingAddress.state.trim(),
      pinCode: payload.shippingAddress.pinCode.trim(),
    },
    paymentMethod: payload.paymentMethod,
    paymentDetail: maskedPaymentDetail,
    subtotal: cartSummary.subtotal,
    shipping: cartSummary.shipping,
    gst: cartSummary.gst,
    grandTotal: cartSummary.grandTotal,
  };

  writeJson<Order[]>(STORAGE_KEYS.ORDERS, [newOrder, ...existingOrders]);

  // 4. Clear shopping cart
  writeJson<StoredCartEntry[]>(STORAGE_KEYS.CART, []);

  return newOrder;
}

export async function getUserOrders(userId: string): Promise<Order[]> {
  await ensureInitialized();
  await wait(100);
  const orders = readJson<Order[]>(STORAGE_KEYS.ORDERS, []);
  return orders
    .filter((o) => o.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

// ============================================================================
// NEWSLETTER SIGNUP (FOOTER)
// ============================================================================

export async function subscribeNewsletter(email: string): Promise<{ message: string }> {
  await ensureInitialized();
  await wait(100);
  const err = validateEmail(email);
  if (err) {
    throw new Error(err);
  }
  const normalized = email.trim().toLowerCase();
  const list = readJson<string[]>(STORAGE_KEYS.NEWSLETTER, []);
  if (list.includes(normalized)) {
    return { message: 'ALREADY SUBSCRIBED — ENJOY 10% OFF WITH CODE MODAVE10' };
  }
  writeJson<string[]>(STORAGE_KEYS.NEWSLETTER, [...list, normalized]);
  return { message: 'SUBSCRIBED — USE CODE MODAVE10 FOR 10% OFF YOUR FIRST ORDER' };
}
