import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateQuotation, PACKAGES, ADDONS, EXTRAS } from '../pricing.js';

test('Test Case 1: Basic + login + product-wise totals -> Total 4,200, delivery 7-9 days, not capped', () => {
  // Basic (3000, 5-7 days) + login (600, +1 day) + prod (600, +1 day)
  // Total: 3000 + 1200 = 4200. Highest tier = 2 (Standard = 5000). 4200 <= 5000, not capped.
  // Delivery: (5+2) - (7+2) = 7-9 days.
  const result = calculateQuotation({
    packageIndex: 0,
    selectedAddonIds: ['login', 'prod']
  });

  assert.equal(result.total, 4200);
  assert.equal(result.isCapped, false);
  assert.equal(result.minDeliveryDays, 7);
  assert.equal(result.maxDeliveryDays, 9);
  assert.equal(result.deliveryDays, '7-9 days');
});

test('Test Case 2: Basic + login + daily + prod + sync -> Capped at Standard 5,000, delivery 10-12 days', () => {
  // Basic (3000) + login (600) + daily (500) + prod (600) + sync (1500)
  // Sum = 6200. Highest addon tier is 2 (Standard = 5000).
  // 6200 > 5000, so CAPPED at Standard price: 5000, delivery 10-12 days.
  const result = calculateQuotation({
    packageIndex: 0,
    selectedAddonIds: ['login', 'daily', 'prod', 'sync']
  });

  assert.equal(result.total, 5000);
  assert.equal(result.isCapped, true);
  assert.equal(result.minDeliveryDays, 10);
  assert.equal(result.maxDeliveryDays, 12);
  assert.equal(result.advance, 2500);
});

test('Test Case 3: Medium + filters + share reports -> Total 4,700, delivery 9-11 days', () => {
  // Medium (4000, 7-9 days) + filt (400, +1) + share (300, +1)
  // Sum = 4700. Highest tier = 3 (Complete = 6500). Not capped.
  // Delivery: (7+2) - (9+2) = 9-11 days.
  const result = calculateQuotation({
    packageIndex: 1,
    selectedAddonIds: ['filt', 'share']
  });

  assert.equal(result.total, 4700);
  assert.equal(result.isCapped, false);
  assert.equal(result.minDeliveryDays, 9);
  assert.equal(result.maxDeliveryDays, 11);
});

test('Test Case 4: Complete, no add-ons, no extras -> Total 6,500, advance 3,250', () => {
  const result = calculateQuotation({
    packageIndex: 3,
    selectedAddonIds: [],
    extraQuantities: {}
  });

  assert.equal(result.total, 6500);
  assert.equal(result.advance, 3250);
  assert.equal(result.minDeliveryDays, 12);
  assert.equal(result.maxDeliveryDays, 15);
});

test('Test Case 5: Discount clamped so total never goes below 0', () => {
  const result = calculateQuotation({
    packageIndex: 0, // 3000
    discount: 50000 // Huge discount
  });

  assert.equal(result.subtotal, 3000);
  assert.equal(result.discount, 3000);
  assert.equal(result.total, 0);
  assert.equal(result.advance, 0);
});

test('Test Case 6: Extras with quantities and advance calculation', () => {
  const result = calculateQuotation({
    packageIndex: 0, // 3000
    extraQuantities: {
      screen: 2, // 300 * 2 = 600
      source: 1  // 1000 * 1 = 1000
    }
  });

  assert.equal(result.extrasTotal, 1600);
  assert.equal(result.total, 4600);
  assert.equal(result.advance, 2300);
});

test('Test Case 7: Add-ons belonging to lower or equal tier are ignored', () => {
  // Standard (tier 2 = 5000). Addons passed: login (tier 1), sync (tier 2), edit (tier 3, price 700, +2d).
  // login & sync are already included in Standard, so only edit should be counted.
  const result = calculateQuotation({
    packageIndex: 2,
    selectedAddonIds: ['login', 'sync', 'edit']
  });

  assert.equal(result.validAddons.length, 1);
  assert.equal(result.validAddons[0].id, 'edit');
  assert.equal(result.packageTotal, 5700); // 5000 + 700
  assert.equal(result.minDeliveryDays, 12); // 10 + 2
  assert.equal(result.maxDeliveryDays, 14); // 12 + 2
});

test('Test Case 8: Capped at Complete tier when multiple tier-3 addons exceed Complete price', () => {
  // Medium (tier 1 = 4000).
  // Addons: sync (tier 2, 1500, +3d), edit (tier 3, 700, +2d), filt (tier 3, 400, +1d), share (tier 3, 300, +1d)
  // Total sum = 4000 + 1500 + 700 + 400 + 300 = 6900.
  // Highest tier = 3 (Complete = 6500). 6900 > 6500 -> CAPPED at Complete!
  // Complete days: 12-15 days.
  const result = calculateQuotation({
    packageIndex: 1,
    selectedAddonIds: ['sync', 'edit', 'filt', 'share']
  });

  assert.equal(result.isCapped, true);
  assert.equal(result.packageTotal, 6500);
  assert.equal(result.total, 6500);
  assert.equal(result.minDeliveryDays, 12);
  assert.equal(result.maxDeliveryDays, 15);
  assert.equal(result.advance, 3250);
});

test('Test Case 9: Negative discount clamped to 0', () => {
  const result = calculateQuotation({
    packageIndex: 0,
    discount: -500
  });

  assert.equal(result.discount, 0);
  assert.equal(result.total, 3000);
});

test('Test Case 10: Extra quantity clamped to maxQty', () => {
  const result = calculateQuotation({
    packageIndex: 0,
    extraQuantities: {
      excel: 5 // maxQty is 1 (price 600)
    }
  });

  assert.equal(result.extrasTotal, 600);
  assert.equal(result.total, 3600);
});
