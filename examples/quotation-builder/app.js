/**
 * app.js — Dynamic UI renderer, state manager, localStorage sync, and custom pricing manager.
 */

import { 
  PACKAGES, 
  ADDONS, 
  EXTRAS, 
  DEFAULT_PACKAGES, 
  DEFAULT_ADDONS, 
  DEFAULT_EXTRAS, 
  applyCustomPricing, 
  resetPricingToDefaults, 
  calculateQuotation 
} from './pricing.js';
import { exportQuotationPdf } from './pdf-generator.js';

// Application state
const state = {
  projectTitle: '',
  clientName: '',
  prepByName: '',
  prepByContact: '',
  validityDays: 15,
  packageIndex: 0,
  selectedAddonIds: [],
  extraQuantities: {},
  discount: 0
};

// Cached DOM Elements
const dom = {
  projectTitle: document.getElementById('projectTitle'),
  clientName: document.getElementById('clientName'),
  prepByName: document.getElementById('prepByName'),
  prepByContact: document.getElementById('prepByContact'),
  validityDays: document.getElementById('validityDays'),
  packageList: document.getElementById('packageList'),
  addonList: document.getElementById('addonList'),
  extraList: document.getElementById('extraList'),
  discountAmount: document.getElementById('discountAmount'),
  sumPackageName: document.getElementById('sumPackageName'),
  sumPackagePrice: document.getElementById('sumPackagePrice'),
  capBadgeRow: document.getElementById('capBadgeRow'),
  sumAddonsCount: document.getElementById('sumAddonsCount'),
  sumExtrasPrice: document.getElementById('sumExtrasPrice'),
  rowDiscount: document.getElementById('rowDiscount'),
  sumDiscount: document.getElementById('sumDiscount'),
  sumTotal: document.getElementById('sumTotal'),
  sumAdvance: document.getElementById('sumAdvance'),
  sumBalance: document.getElementById('sumBalance'),
  sumDelivery: document.getElementById('sumDelivery'),
  btnDownloadPdf: document.getElementById('btnDownloadPdf'),
  btnReset: document.getElementById('btnReset'),
  themeToggle: document.getElementById('themeToggle'),
  // Pricing Modal elements
  btnOpenPricingModal: document.getElementById('btnOpenPricingModal'),
  pricingModal: document.getElementById('pricingModal'),
  btnCloseModal: document.getElementById('btnCloseModal'),
  btnCancelModal: document.getElementById('btnCancelModal'),
  btnResetDefaults: document.getElementById('btnResetDefaults'),
  btnSavePricing: document.getElementById('btnSavePricing'),
  modalPackagesGrid: document.getElementById('modalPackagesGrid'),
  modalAddonsGrid: document.getElementById('modalAddonsGrid'),
  modalExtrasGrid: document.getElementById('modalExtrasGrid')
};

// Currency Formatter
function formatINR(num) {
  return '₹' + Number(num || 0).toLocaleString('en-IN');
}

// Render Base Packages (Step 2)
function renderPackages() {
  dom.packageList.innerHTML = '';
  PACKAGES.forEach((pkg, idx) => {
    const card = document.createElement('div');
    const isSelected = idx === state.packageIndex;
    card.className = `package-card ${isSelected ? 'selected' : ''}`;
    card.setAttribute('role', 'radio');
    card.setAttribute('aria-checked', String(isSelected));
    card.tabIndex = 0;

    const top = document.createElement('div');
    top.className = 'package-top';

    const name = document.createElement('span');
    name.className = 'package-name';
    name.textContent = pkg.name;

    const price = document.createElement('span');
    price.className = 'package-price-text';
    price.textContent = formatINR(pkg.price);

    top.appendChild(name);
    top.appendChild(price);

    const badges = document.createElement('div');
    badges.className = 'package-badges';

    const bDays = document.createElement('span');
    bDays.className = 'badge-pill';
    bDays.textContent = `⏱ ${pkg.minDays}-${pkg.maxDays} days`;

    const bRev = document.createElement('span');
    bRev.className = 'badge-pill';
    bRev.textContent = `🔄 ${pkg.revisions} rev`;

    const bSupport = document.createElement('span');
    bSupport.className = 'badge-pill';
    bSupport.textContent = `🛠 ${pkg.supportDays}d support`;

    badges.appendChild(bDays);
    badges.appendChild(bRev);
    badges.appendChild(bSupport);

    const featuresList = document.createElement('ul');
    featuresList.className = 'package-features';
    pkg.features.forEach(feat => {
      const li = document.createElement('li');
      li.textContent = feat;
      featuresList.appendChild(li);
    });

    card.appendChild(top);
    card.appendChild(badges);
    card.appendChild(featuresList);

    const selectPackage = () => {
      state.packageIndex = idx;
      renderPackages();
      renderAddons();
      updateCalculations();
    };

    card.addEventListener('click', selectPackage);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectPackage();
      }
    });

    dom.packageList.appendChild(card);
  });
}

// Render Add-ons List (Step 3)
function renderAddons() {
  dom.addonList.innerHTML = '';
  ADDONS.forEach(addon => {
    const isIncluded = addon.tier <= state.packageIndex;
    const isTicked = !isIncluded && state.selectedAddonIds.includes(addon.id);

    const card = document.createElement('div');
    card.className = `addon-card ${isIncluded ? 'included' : ''} ${isTicked ? 'ticked' : ''}`;

    const left = document.createElement('div');
    left.className = 'addon-meta-left';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'addon-checkbox';
    checkbox.id = `addon_${addon.id}`;
    checkbox.disabled = isIncluded;
    checkbox.checked = isIncluded || isTicked;

    const titleGroup = document.createElement('div');
    const title = document.createElement('div');
    title.className = 'addon-title';
    title.textContent = addon.name;

    const sub = document.createElement('div');
    sub.className = 'addon-sub';
    sub.textContent = isIncluded 
      ? 'Included in chosen package tier' 
      : `Belongs to Tier ${addon.tier} (+${addon.extraDays} days delivery)`;

    titleGroup.appendChild(title);
    titleGroup.appendChild(sub);
    left.appendChild(checkbox);
    left.appendChild(titleGroup);

    const priceCol = document.createElement('div');
    priceCol.className = 'addon-price-col';

    const cost = document.createElement('div');
    cost.className = 'addon-cost';
    cost.textContent = isIncluded ? 'Included' : formatINR(addon.price);

    const days = document.createElement('div');
    days.className = 'addon-days';
    days.textContent = isIncluded ? '0 extra days' : `+${addon.extraDays}d`;

    priceCol.appendChild(cost);
    priceCol.appendChild(days);

    card.appendChild(left);
    card.appendChild(priceCol);

    const toggleAddon = () => {
      if (isIncluded) return;
      if (state.selectedAddonIds.includes(addon.id)) {
        state.selectedAddonIds = state.selectedAddonIds.filter(id => id !== addon.id);
      } else {
        state.selectedAddonIds.push(addon.id);
      }
      renderAddons();
      updateCalculations();
    };

    card.addEventListener('click', (e) => {
      if (e.target !== checkbox) {
        toggleAddon();
      }
    });

    checkbox.addEventListener('change', () => {
      toggleAddon();
    });

    dom.addonList.appendChild(card);
  });
}

// Render Extras with Unit Inputs (Step 4)
function renderExtras() {
  dom.extraList.innerHTML = '';
  EXTRAS.forEach(extra => {
    const row = document.createElement('div');
    row.className = 'extra-row';

    const info = document.createElement('div');
    info.className = 'extra-info';

    const name = document.createElement('span');
    name.className = 'extra-name';
    name.textContent = extra.name;

    const unitPrice = document.createElement('span');
    unitPrice.className = 'extra-unit-price';
    unitPrice.textContent = `${formatINR(extra.price)} per unit (Max: ${extra.maxQty})`;

    info.appendChild(name);
    info.appendChild(unitPrice);

    const counter = document.createElement('div');
    counter.className = 'extra-counter';

    const input = document.createElement('input');
    input.type = 'number';
    input.className = 'qty-input';
    input.min = '0';
    input.max = String(extra.maxQty);
    input.value = String(state.extraQuantities[extra.id] || 0);

    input.addEventListener('input', (e) => {
      const val = Math.max(0, Math.min(extra.maxQty, parseInt(e.target.value, 10) || 0));
      state.extraQuantities[extra.id] = val;
      updateCalculations();
    });

    counter.appendChild(input);
    row.appendChild(info);
    row.appendChild(counter);

    dom.extraList.appendChild(row);
  });
}

// Live calculation engine binding
function updateCalculations() {
  const result = calculateQuotation({
    packageIndex: state.packageIndex,
    selectedAddonIds: state.selectedAddonIds,
    extraQuantities: state.extraQuantities,
    discount: state.discount
  });

  // Package name and price
  dom.sumPackageName.textContent = result.package.name + 
    (result.isCapped ? ` (Capped at ${result.requiredTierPackage.name})` : '');
  dom.sumPackagePrice.textContent = formatINR(result.packageTotal);

  // Capping warning badge
  dom.capBadgeRow.style.display = result.isCapped ? 'flex' : 'none';

  // Addons count & extras
  dom.sumAddonsCount.textContent = String(result.validAddons.length);
  dom.sumExtrasPrice.textContent = formatINR(result.extrasTotal);

  // Discount display
  if (result.discount > 0) {
    dom.rowDiscount.style.display = 'flex';
    dom.sumDiscount.textContent = `-${formatINR(result.discount)}`;
  } else {
    dom.rowDiscount.style.display = 'none';
  }

  // Final totals and advance
  dom.sumTotal.textContent = formatINR(result.total);
  dom.sumAdvance.textContent = formatINR(result.advance);
  dom.sumBalance.textContent = formatINR(result.total - result.advance);
  dom.sumDelivery.textContent = result.deliveryDays;

  saveProfile();
}

// ==========================================
// LocalStorage Persistence (Wrapped in try/catch)
// ==========================================

function loadProfile() {
  try {
    const saved = localStorage.getItem('qb_profile');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.prepByName) dom.prepByName.value = state.prepByName = parsed.prepByName;
      if (parsed.prepByContact) dom.prepByContact.value = state.prepByContact = parsed.prepByContact;
    }
  } catch (err) {
    console.warn('Could not read user profile from localStorage:', err);
  }
}

function saveProfile() {
  try {
    const profile = {
      prepByName: dom.prepByName.value.trim(),
      prepByContact: dom.prepByContact.value.trim()
    };
    localStorage.setItem('qb_profile', JSON.stringify(profile));
  } catch (err) {
    console.warn('Could not save user profile to localStorage:', err);
  }
}

function loadCustomPricing() {
  try {
    const saved = localStorage.getItem('qb_custom_pricing');
    if (saved) {
      const parsed = JSON.parse(saved);
      applyCustomPricing(parsed);
    }
  } catch (err) {
    console.warn('Could not read custom pricing from localStorage:', err);
  }
}

function saveCustomPricing(config) {
  try {
    localStorage.setItem('qb_custom_pricing', JSON.stringify(config));
  } catch (err) {
    console.warn('Could not save custom pricing to localStorage:', err);
  }
}

// ==========================================
// Custom Pricing Modal Logic
// ==========================================

function openPricingModal() {
  // Populate Base Packages
  dom.modalPackagesGrid.innerHTML = '';
  PACKAGES.forEach(pkg => {
    const item = document.createElement('div');
    item.className = 'price-edit-item';
    item.innerHTML = `
      <label for="price_pkg_${pkg.id}">${pkg.name}:</label>
      <input type="number" id="price_pkg_${pkg.id}" class="price-edit-input" data-id="${pkg.id}" value="${pkg.price}" min="0" step="100">
    `;
    dom.modalPackagesGrid.appendChild(item);
  });

  // Populate Addons
  dom.modalAddonsGrid.innerHTML = '';
  ADDONS.forEach(addon => {
    const item = document.createElement('div');
    item.className = 'price-edit-item';
    item.innerHTML = `
      <label for="price_addon_${addon.id}">${addon.name}:</label>
      <input type="number" id="price_addon_${addon.id}" class="price-edit-input" data-id="${addon.id}" value="${addon.price}" min="0" step="50">
    `;
    dom.modalAddonsGrid.appendChild(item);
  });

  // Populate Extras
  dom.modalExtrasGrid.innerHTML = '';
  EXTRAS.forEach(extra => {
    const item = document.createElement('div');
    item.className = 'price-edit-item';
    item.innerHTML = `
      <label for="price_extra_${extra.id}">${extra.name}:</label>
      <input type="number" id="price_extra_${extra.id}" class="price-edit-input" data-id="${extra.id}" value="${extra.price}" min="0" step="50">
    `;
    dom.modalExtrasGrid.appendChild(item);
  });

  dom.pricingModal.style.display = 'flex';
}

function closePricingModal() {
  dom.pricingModal.style.display = 'none';
}

function saveModalPricing() {
  const newPackages = [];
  dom.modalPackagesGrid.querySelectorAll('input').forEach(input => {
    newPackages.push({ id: input.getAttribute('data-id'), price: Number(input.value) || 0 });
  });

  const newAddons = [];
  dom.modalAddonsGrid.querySelectorAll('input').forEach(input => {
    newAddons.push({ id: input.getAttribute('data-id'), price: Number(input.value) || 0 });
  });

  const newExtras = [];
  dom.modalExtrasGrid.querySelectorAll('input').forEach(input => {
    newExtras.push({ id: input.getAttribute('data-id'), price: Number(input.value) || 0 });
  });

  const config = { packages: newPackages, addons: newAddons, extras: newExtras };
  applyCustomPricing(config);
  saveCustomPricing(config);

  closePricingModal();
  renderPackages();
  renderAddons();
  renderExtras();
  updateCalculations();
}

function restoreDefaultPricing() {
  if (confirm('Restore all prices to their default brief values?')) {
    try {
      localStorage.removeItem('qb_custom_pricing');
    } catch (e) {
      console.warn(e);
    }
    resetPricingToDefaults();
    closePricingModal();
    renderPackages();
    renderAddons();
    renderExtras();
    updateCalculations();
  }
}

// App Initialization
function init() {
  loadCustomPricing();
  loadProfile();
  renderPackages();
  renderAddons();
  renderExtras();
  updateCalculations();

  // Detail inputs
  dom.projectTitle.addEventListener('input', (e) => { state.projectTitle = e.target.value; });
  dom.clientName.addEventListener('input', (e) => { state.clientName = e.target.value; });
  dom.prepByName.addEventListener('input', (e) => { state.prepByName = e.target.value; saveProfile(); });
  dom.prepByContact.addEventListener('input', (e) => { state.prepByContact = e.target.value; saveProfile(); });
  dom.validityDays.addEventListener('input', (e) => { state.validityDays = Number(e.target.value) || 15; });

  // Discount input with live recalculation
  dom.discountAmount.addEventListener('input', (e) => {
    state.discount = Math.max(0, Number(e.target.value) || 0);
    updateCalculations();
  });

  // Download PDF button
  dom.btnDownloadPdf.addEventListener('click', () => {
    const result = calculateQuotation({
      packageIndex: state.packageIndex,
      selectedAddonIds: state.selectedAddonIds,
      extraQuantities: state.extraQuantities,
      discount: state.discount
    });

    exportQuotationPdf({
      quotation: result,
      projectDetails: {
        projectTitle: dom.projectTitle.value,
        clientName: dom.clientName.value,
        prepByName: dom.prepByName.value,
        prepByContact: dom.prepByContact.value,
        validityDays: dom.validityDays.value
      }
    });
  });

  // Reset Button
  dom.btnReset.addEventListener('click', () => {
    if (confirm('Start a new quotation? This will reset all selected items.')) {
      state.packageIndex = 0;
      state.selectedAddonIds = [];
      state.extraQuantities = {};
      state.discount = 0;
      dom.discountAmount.value = '0';
      dom.projectTitle.value = '';
      dom.clientName.value = '';
      renderPackages();
      renderAddons();
      renderExtras();
      updateCalculations();
    }
  });

  // Dark/Light Theme Switcher
  dom.themeToggle.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  });

  // Modal event bindings
  dom.btnOpenPricingModal.addEventListener('click', openPricingModal);
  dom.btnCloseModal.addEventListener('click', closePricingModal);
  dom.btnCancelModal.addEventListener('click', closePricingModal);
  dom.btnSavePricing.addEventListener('click', saveModalPricing);
  dom.btnResetDefaults.addEventListener('click', restoreDefaultPricing);

  // Close modal when clicking on backdrop
  dom.pricingModal.addEventListener('click', (e) => {
    if (e.target === dom.pricingModal) {
      closePricingModal();
    }
  });
}

document.addEventListener('DOMContentLoaded', init);
