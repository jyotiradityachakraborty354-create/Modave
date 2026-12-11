import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartSummary,
  filterAndSortProducts,
  findProductVariant,
  formatINR,
  getProductStockStatus,
  getVariantStockNotice,
  hashPassword,
  validateCheckoutForm,
  validateRegistration,
} from './commerce';
import type { CartItem, Product } from '../types';

const sampleProducts: Product[] = [
  {
    id: 'p1',
    name: 'architectural wool overcoat',
    category: 'Men',
    price: 18400,
    description: 'Structured double-breasted wool coat.',
    fabricAndCare: ['100% Virgin Wool'],
    images: ['/img1.jpg'],
    silhouette: 'photo',
    featuredRank: 1,
    variants: [
      { sku: 'MOD-M-01-S', size: 'S', color: 'Onyx Black', colorHex: '#000000', stock: 0 },
      { sku: 'MOD-M-01-M', size: 'M', color: 'Onyx Black', colorHex: '#000000', stock: 8 },
    ],
  },
  {
    id: 'p2',
    name: 'draped silk column dress',
    category: 'Women',
    price: 12600,
    description: 'Bias-cut ivory silk dress.',
    fabricAndCare: ['100% Mulberry Silk'],
    images: ['/img2.jpg'],
    silhouette: 'photo',
    featuredRank: 2,
    variants: [
      { sku: 'MOD-W-01-S', size: 'S', color: 'Bone Ivory', colorHex: '#f5f1e8', stock: 2 },
    ],
  },
  {
    id: 'p3',
    name: 'minimalist calfskin belt',
    category: 'Accessories',
    price: 1600,
    description: 'Matte leather atelier belt.',
    fabricAndCare: ['100% Calfskin'],
    images: ['/img3.jpg'],
    silhouette: 'belt',
    featuredRank: 3,
    variants: [
      { sku: 'MOD-A-01-OS', size: 'ONE SIZE', color: 'Onyx Black', colorHex: '#000000', stock: 10 },
    ],
  },
];

test('formatINR formats Indian rupee currency accurately', () => {
  assert.equal(formatINR(18400), '₹18,400');
  assert.equal(formatINR(1999), '₹1,999');
  assert.equal(formatINR(125000), '₹1,25,000');
});

test('calculateCartSummary computes subtotal, shipping threshold (>=999 free), 5% GST, and grand total', () => {
  const belowThreshold: CartItem[] = [
    {
      productId: 'p3',
      productName: 'minimalist bridle leather belt',
      category: 'Accessories',
      image: '/img3.jpg',
      silhouette: 'belt',
      sku: 'MOD-A-01-OS',
      size: 'ONE SIZE',
      color: 'Onyx Black',
      colorHex: '#000000',
      unitPrice: 599,
      quantity: 1,
      availableStock: 10,
    },
  ];
  const lowSummary = calculateCartSummary(belowThreshold);
  assert.equal(lowSummary.subtotal, 599);
  assert.equal(lowSummary.shipping, 99);
  assert.equal(lowSummary.gst, 30);
  assert.equal(lowSummary.grandTotal, 728);

  const aboveThreshold: CartItem[] = [
    {
      ...belowThreshold[0],
      quantity: 2,
    },
  ];
  const highSummary = calculateCartSummary(aboveThreshold);
  assert.equal(highSummary.subtotal, 1198);
  assert.equal(highSummary.shipping, 0);
  assert.equal(highSummary.gst, 60);
  assert.equal(highSummary.grandTotal, 1258);

  const emptySummary = calculateCartSummary([]);
  assert.equal(emptySummary.subtotal, 0);
  assert.equal(emptySummary.shipping, 0);
  assert.equal(emptySummary.gst, 0);
  assert.equal(emptySummary.grandTotal, 0);
});

test('validateRegistration enforces 10-digit phone, 6+ char password with number, and confirm match', () => {
  const invalid = validateRegistration({
    fullName: 'A',
    email: 'invalid-email',
    phone: '12345',
    password: 'abcdef',
    confirmPassword: 'different',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.password);
  assert.ok(invalid.errors.confirmPassword);

  const valid = validateRegistration({
    fullName: 'Aarav Mehta',
    email: 'aarav@modave.in',
    phone: '9876543210',
    password: 'Style2026',
    confirmPassword: 'Style2026',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('validateCheckoutForm validates 10-digit phone, 6-digit PIN, and payment method details', () => {
  const invalidCod = validateCheckoutForm(
    {
      fullName: 'Meera Rao',
      phone: '98765',
      street: '12',
      city: '',
      state: 'MH',
      pinCode: '40001',
    },
    'COD'
  );
  assert.equal(invalidCod.valid, false);
  assert.ok(invalidCod.errors.phone);
  assert.ok(invalidCod.errors.street);
  assert.ok(invalidCod.errors.city);
  assert.ok(invalidCod.errors.pinCode);

  const invalidUpi = validateCheckoutForm(
    {
      fullName: 'Meera Rao',
      phone: '9876543210',
      street: '14 Kala Ghoda Road',
      city: 'Mumbai',
      state: 'Maharashtra',
      pinCode: '400001',
    },
    'UPI',
    'not-a-upi'
  );
  assert.equal(invalidUpi.valid, false);
  assert.ok(invalidUpi.errors.paymentDetail);

  const validUpi = validateCheckoutForm(
    {
      fullName: 'Meera Rao',
      phone: '9876543210',
      street: '14 Kala Ghoda Road',
      city: 'Mumbai',
      state: 'Maharashtra',
      pinCode: '400001',
    },
    'UPI',
    'meera@okicici'
  );
  assert.equal(validUpi.valid, true);
});

test('filterAndSortProducts filters by category/search and sorts by price accurately', () => {
  const menOnly = filterAndSortProducts(sampleProducts, { category: 'Men' });
  assert.equal(menOnly.length, 1);
  assert.equal(menOnly[0].id, 'p1');

  const searchSilk = filterAndSortProducts(sampleProducts, { searchQuery: 'silk' });
  assert.equal(searchSilk.length, 1);
  assert.equal(searchSilk[0].id, 'p2');

  const asc = filterAndSortProducts(sampleProducts, { sortBy: 'price-asc' });
  assert.deepEqual(
    asc.map((p) => p.id),
    ['p3', 'p2', 'p1']
  );

  const desc = filterAndSortProducts(sampleProducts, { sortBy: 'price-desc' });
  assert.deepEqual(
    desc.map((p) => p.id),
    ['p1', 'p2', 'p3']
  );
});

test('variant stock helpers report out-of-stock, low-stock, and in-stock accurately', () => {
  const oosVariant = findProductVariant(sampleProducts[0], 'S', 'Onyx Black');
  assert.equal(getVariantStockNotice(oosVariant).status, 'OUT_OF_STOCK');

  const inStockVariant = findProductVariant(sampleProducts[0], 'M', 'Onyx Black');
  assert.equal(getVariantStockNotice(inStockVariant).status, 'IN_STOCK');

  assert.equal(getProductStockStatus(sampleProducts[1]).label, 'LOW STOCK');
  assert.equal(getProductStockStatus(sampleProducts[2]).label, 'IN STOCK');
});

test('hashPassword produces deterministic salted SHA-256 hex digest', async () => {
  const h1 = await hashPassword('Modave@123', 'demo@modave.in');
  const h2 = await hashPassword('Modave@123', 'demo@modave.in');
  const h3 = await hashPassword('Other@123', 'demo@modave.in');
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
  assert.ok(h1.length >= 16);
});
