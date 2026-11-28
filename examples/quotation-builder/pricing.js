/**
 * pricing.js — Core pricing and delivery timeline engine.
 * Pure calculation logic with no browser or DOM dependencies.
 * Supports configurable custom pricing overrides.
 */

export const DEFAULT_PACKAGES = [
  {
    id: 'basic',
    name: 'Basic',
    tier: 0,
    price: 3000,
    minDays: 5,
    maxDays: 7,
    revisions: 1,
    supportDays: 3,
    features: [
      'Products and retailers',
      'Order entry',
      'Receipts (PDF / image)',
      '15-day history',
      'Works offline on one phone'
    ]
  },
  {
    id: 'medium',
    name: 'Medium',
    tier: 1,
    price: 4000,
    minDays: 7,
    maxDays: 9,
    revisions: 1,
    supportDays: 5,
    features: [
      'Firebase login',
      'Daily order summary'
    ]
  },
  {
    id: 'standard',
    name: 'Standard',
    tier: 2,
    price: 5000,
    minDays: 10,
    maxDays: 12,
    revisions: 2,
    supportDays: 7,
    features: [
      'Product-wise daily totals',
      'Live sync (up to 3 devices)',
      'Cloud backup'
    ]
  },
  {
    id: 'complete',
    name: 'Complete',
    tier: 3,
    price: 6500,
    minDays: 12,
    maxDays: 15,
    revisions: 2,
    supportDays: 10,
    features: [
      'Edit / cancel orders and status',
      'Filters by retailer / product / date',
      'Share reports as PDF / image'
    ]
  }
];

export const DEFAULT_ADDONS = [
  { id: 'login', tier: 1, price: 600, extraDays: 1, name: 'Firebase login' },
  { id: 'daily', tier: 1, price: 500, extraDays: 1, name: 'Daily order summary' },
  { id: 'prod', tier: 2, price: 600, extraDays: 1, name: 'Product-wise daily totals' },
  { id: 'sync', tier: 2, price: 1500, extraDays: 3, name: 'Live sync, up to 3 devices, cloud backup' },
  { id: 'edit', tier: 3, price: 700, extraDays: 2, name: 'Edit / cancel orders and status' },
  { id: 'filt', tier: 3, price: 400, extraDays: 1, name: 'Filters by retailer, product, date' },
  { id: 'share', tier: 3, price: 300, extraDays: 1, name: 'Share reports as PDF / image' }
];

export const DEFAULT_EXTRAS = [
  { id: 'excel', price: 600, maxQty: 1, name: 'Export reports to Excel / CSV' },
  { id: 'history', price: 500, maxQty: 1, name: 'Full order history (older than 15 days)' },
  { id: 'device', price: 200, maxQty: 99, name: 'Extra device for live sync (each beyond 3)' },
  { id: 'roles', price: 1000, maxQty: 1, name: 'Multiple users with roles' },
  { id: 'khata', price: 1200, maxQty: 1, name: 'Customer balance / khata' },
  { id: 'printer', price: 1200, maxQty: 1, name: 'Bluetooth thermal printer receipts' },
  { id: 'playstore', price: 800, maxQty: 1, name: 'Play Store publishing help' },
  { id: 'source', price: 1000, maxQty: 1, name: 'Source code handover' },
  { id: 'screen', price: 300, maxQty: 99, name: 'Extra screen' },
  { id: 'support', price: 500, maxQty: 99, name: 'Support after included period (per month)' }
];

// Active configuration mutable reference for runtime customizations
export let PACKAGES = JSON.parse(JSON.stringify(DEFAULT_PACKAGES));
export let ADDONS = JSON.parse(JSON.stringify(DEFAULT_ADDONS));
export let EXTRAS = JSON.parse(JSON.stringify(DEFAULT_EXTRAS));

/**
 * Updates the active configuration with custom prices
 */
export function applyCustomPricing(customConfig) {
  if (!customConfig) return;
  if (Array.isArray(customConfig.packages)) {
    customConfig.packages.forEach(cp => {
      const target = PACKAGES.find(p => p.id === cp.id);
      if (target && typeof cp.price === 'number') target.price = cp.price;
    });
  }
  if (Array.isArray(customConfig.addons)) {
    customConfig.addons.forEach(ca => {
      const target = ADDONS.find(a => a.id === ca.id);
      if (target && typeof ca.price === 'number') target.price = ca.price;
    });
  }
  if (Array.isArray(customConfig.extras)) {
    customConfig.extras.forEach(ce => {
      const target = EXTRAS.find(e => e.id === ce.id);
      if (target && typeof ce.price === 'number') target.price = ce.price;
    });
  }
}

/**
 * Resets pricing to default spec values
 */
export function resetPricingToDefaults() {
  PACKAGES = JSON.parse(JSON.stringify(DEFAULT_PACKAGES));
  ADDONS = JSON.parse(JSON.stringify(DEFAULT_ADDONS));
  EXTRAS = JSON.parse(JSON.stringify(DEFAULT_EXTRAS));
}

/**
 * Calculates quotation financial and timeline metrics.
 * 
 * @param {Object} input
 * @param {number} input.packageIndex - 0: Basic, 1: Medium, 2: Standard, 3: Complete
 * @param {string[]} [input.selectedAddonIds=[]] - List of addon IDs ticked
 * @param {Object.<string, number>} [input.extraQuantities={}] - Map of extra ID to count
 * @param {number} [input.discount=0] - Discount in INR
 * @param {Array} [input.packagesOverride] - Optional packages list
 * @param {Array} [input.addonsOverride] - Optional addons list
 * @param {Array} [input.extrasOverride] - Optional extras list
 * @returns {Object} Calculated summary breakdown
 */
export function calculateQuotation({
  packageIndex = 0,
  selectedAddonIds = [],
  extraQuantities = {},
  discount = 0,
  packagesOverride = PACKAGES,
  addonsOverride = ADDONS,
  extrasOverride = EXTRAS
}) {
  const currentPackages = packagesOverride || PACKAGES;
  const currentAddons = addonsOverride || ADDONS;
  const currentExtras = extrasOverride || EXTRAS;

  const pkg = currentPackages[packageIndex] || currentPackages[0];
  const pkgIndex = pkg.tier;

  // Selected add-ons whose tier > package index
  const validAddons = selectedAddonIds
    .map(id => currentAddons.find(a => a.id === id))
    .filter(a => a && a.tier > pkgIndex);

  const highestAddonTier = validAddons.reduce(
    (max, a) => Math.max(max, a.tier),
    pkgIndex
  );

  const requiredTier = Math.max(pkgIndex, highestAddonTier);
  const targetTierPackage = currentPackages[requiredTier];

  const sumAddonPrices = validAddons.reduce((sum, a) => sum + a.price, 0);
  const unCappedPackageSum = pkg.price + sumAddonPrices;

  let packageTotal = unCappedPackageSum;
  let isCapped = false;
  let minDeliveryDays = pkg.minDays;
  let maxDeliveryDays = pkg.maxDays;

  // Capping rule: If sum exceeds required tier price, cap at required tier price & timeline
  if (unCappedPackageSum > targetTierPackage.price) {
    packageTotal = targetTierPackage.price;
    isCapped = true;
    minDeliveryDays = targetTierPackage.minDays;
    maxDeliveryDays = targetTierPackage.maxDays;
  } else {
    const totalExtraDays = validAddons.reduce((sum, a) => sum + a.extraDays, 0);
    minDeliveryDays += totalExtraDays;
    maxDeliveryDays += totalExtraDays;
  }

  // Extras calculation
  let extrasTotal = 0;
  const extrasBreakdown = [];
  for (const extra of currentExtras) {
    const qty = Math.max(0, Math.min(extra.maxQty, Number(extraQuantities[extra.id]) || 0));
    if (qty > 0) {
      const lineCost = extra.price * qty;
      extrasTotal += lineCost;
      extrasBreakdown.push({
        ...extra,
        quantity: qty,
        total: lineCost
      });
    }
  }

  // Discount clamped between 0 and (packageTotal + extrasTotal)
  const subtotal = packageTotal + extrasTotal;
  const clampedDiscount = Math.max(0, Math.min(subtotal, Number(discount) || 0));
  const total = subtotal - clampedDiscount;
  const advance = Math.round(total / 2);

  return {
    package: pkg,
    packageTotal,
    isCapped,
    requiredTierPackage: targetTierPackage,
    validAddons,
    extrasTotal,
    extrasBreakdown,
    subtotal,
    discount: clampedDiscount,
    total,
    advance,
    deliveryDays: `${minDeliveryDays}-${maxDeliveryDays} days`,
    minDeliveryDays,
    maxDeliveryDays
  };
}
