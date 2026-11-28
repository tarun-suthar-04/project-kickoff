/**
 * pdf-generator.js — Client-side A4 PDF document generator using jsPDF.
 * 
 * Includes:
 * - Branded navy header band
 * - Clean meta row
 * - Visual infographic metric blocks (Delivery, Revisions, Support, Capped indicator)
 * - Itemized price breakdown with alternating rows
 * - High-contrast milestone breakdown (50% Advance / 50% on Delivery)
 * - Structured Terms & Conditions
 * - Dynamic page breaks with "Page X of Y" total count footers
 */

export function exportQuotationPdf({ quotation, projectDetails }) {
  const { jsPDF } = window.jspdf || {};
  if (!jsPDF) {
    alert('PDF generator library is still loading or unavailable. Please check your internet connection.');
    return;
  }

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const PAGE_WIDTH = 210;
  const PAGE_HEIGHT = 297;
  const MARGIN_LEFT = 14;
  const CONTENT_WIDTH = 182; // 210 - 28
  const FOOTER_Y = 286;
  const BOTTOM_LIMIT = 270;

  const title = projectDetails.projectTitle.trim() || 'Software Development Project';
  const client = projectDetails.clientName.trim() || '-';
  const prepName = projectDetails.prepByName.trim() || 'Freelance Developer';
  const prepContact = projectDetails.prepByContact.trim() || '-';
  const validDays = projectDetails.validityDays || 15;
  const today = new Date().toISOString().split('T')[0];

  let currentY = 0;

  // Helper: check space and add new page if needed
  function ensureSpace(neededMm) {
    if (currentY + neededMm > BOTTOM_LIMIT) {
      doc.addPage();
      currentY = 20; // top padding on subsequent pages
      return true;
    }
    return false;
  }

  // Helper: format currency for PDF (Rs. ensures universal font safety across PDF viewers)
  function formatRs(amount) {
    return 'Rs. ' + Number(amount || 0).toLocaleString('en-IN');
  }

  // ==========================================
  // 1. Header Band
  // ==========================================
  doc.setFillColor(30, 58, 138); // Deep Navy (#1e3a8a)
  doc.rect(0, 0, PAGE_WIDTH, 30, 'F');

  // Accent thin stripe
  doc.setFillColor(2, 132, 199); // Sky blue (#0284c7)
  doc.rect(0, 30, PAGE_WIDTH, 1.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('PROJECT QUOTATION', MARGIN_LEFT, 13);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(title, MARGIN_LEFT, 21, { maxWidth: 140 });

  // Right-aligned header badge
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('QUOTATION REF', 196, 12, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.text(`DATE: ${today}`, 196, 17, { align: 'right' });
  doc.text(`VALID: ${validDays} DAYS`, 196, 22, { align: 'right' });

  currentY = 38;

  // ==========================================
  // 2. Meta Information Card
  // ==========================================
  doc.setFillColor(248, 250, 252); // Subtle light slate (#f8fafc)
  doc.setDrawColor(226, 232, 240); // #e2e8f0
  doc.roundedRect(MARGIN_LEFT, currentY, CONTENT_WIDTH, 20, 2, 2, 'FD');

  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('PREPARED FOR (CLIENT)', MARGIN_LEFT + 6, currentY + 6);
  doc.text('PREPARED BY (FREELANCER)', MARGIN_LEFT + 95, currentY + 6);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);
  doc.text(client, MARGIN_LEFT + 6, currentY + 12);
  doc.text(prepName, MARGIN_LEFT + 95, currentY + 12);

  doc.setTextColor(71, 85, 105);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`Contact: ${prepContact}`, MARGIN_LEFT + 95, currentY + 16);

  currentY += 27;

  // ==========================================
  // 3. Infographic Metric Blocks
  // ==========================================
  const cardW = (CONTENT_WIDTH - 9) / 4; // 4 cards with 3mm gap
  const cardH = 18;
  const metrics = [
    { label: 'BASE PACKAGE', val: quotation.package.name, color: [30, 58, 138] },
    { label: 'DELIVERY TIME', val: quotation.deliveryDays, color: [2, 132, 199] },
    { label: 'REVISIONS', val: `${quotation.package.revisions} Rounds`, color: [16, 185, 129] },
    { label: 'BUG-FIX SUPPORT', val: `${quotation.package.supportDays} Days`, color: [217, 119, 6] }
  ];

  metrics.forEach((m, idx) => {
    const x = MARGIN_LEFT + idx * (cardW + 3);
    // Background card
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(x, currentY, cardW, cardH, 2, 2, 'FD');

    // Color top bar
    doc.setFillColor(...m.color);
    doc.roundedRect(x, currentY, cardW, 2.5, 1, 1, 'F');

    // Label
    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text(m.label, x + cardW / 2, currentY + 7.5, { align: 'center' });

    // Value
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(m.val, x + cardW / 2, currentY + 13.5, { align: 'center' });
  });

  currentY += cardH + 7;

  // Capping notification if applied
  if (quotation.isCapped) {
    doc.setFillColor(254, 243, 199); // warning yellow background
    doc.setDrawColor(253, 230, 138);
    doc.roundedRect(MARGIN_LEFT, currentY, CONTENT_WIDTH, 9, 2, 2, 'FD');

    doc.setTextColor(146, 64, 14);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text(`⚡ TIER CAP RULE APPLIED: Add-on sum capped at ${quotation.requiredTierPackage.name} tier price & timeline (${quotation.requiredTierPackage.minDays}-${quotation.requiredTierPackage.maxDays} days)`, MARGIN_LEFT + 4, currentY + 6);
    currentY += 13;
  }

  // ==========================================
  // 4. Included Package Features
  // ==========================================
  ensureSpace(25);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 138);
  doc.text(`Features Included in ${quotation.package.name} Tier:`, MARGIN_LEFT, currentY);
  currentY += 5;

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);

  const featureStr = quotation.package.features.map(f => `• ${f}`).join('   ');
  const splitFeatures = doc.splitTextToSize(featureStr, CONTENT_WIDTH);
  doc.text(splitFeatures, MARGIN_LEFT, currentY);
  currentY += (splitFeatures.length * 4.5) + 6;

  // ==========================================
  // 5. Itemized Price Breakdown Table
  // ==========================================
  ensureSpace(45);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 138);
  doc.text('Itemized Cost Breakdown', MARGIN_LEFT, currentY);
  currentY += 4;

  // Table header
  doc.setFillColor(226, 232, 240); // #e2e8f0
  doc.rect(MARGIN_LEFT, currentY, CONTENT_WIDTH, 7, 'F');

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('ITEM / DESCRIPTION', MARGIN_LEFT + 4, currentY + 5);
  doc.text('CATEGORY', MARGIN_LEFT + 110, currentY + 5);
  doc.text('AMOUNT (INR)', MARGIN_LEFT + CONTENT_WIDTH - 4, currentY + 5, { align: 'right' });
  currentY += 7;

  // Helper to print table rows with alternating stripes
  let rowIndex = 0;
  function printRow(desc, category, amountStr, isDiscount = false) {
    ensureSpace(7);
    if (rowIndex % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(MARGIN_LEFT, currentY, CONTENT_WIDTH, 6.5, 'F');
    }

    doc.setFontSize(8);
    doc.setFont('helvetica', isDiscount ? 'bold' : 'normal');
    doc.setTextColor(isDiscount ? 220 : 51, isDiscount ? 38 : 65, isDiscount ? 38 : 85);

    doc.text(desc, MARGIN_LEFT + 4, currentY + 4.5);
    doc.text(category, MARGIN_LEFT + 110, currentY + 4.5);
    doc.text(amountStr, MARGIN_LEFT + CONTENT_WIDTH - 4, currentY + 4.5, { align: 'right' });

    currentY += 6.5;
    rowIndex++;
  }

  // 1. Base Package Line
  const pkgLabel = `${quotation.package.name} Package` + (quotation.isCapped ? ' (Capped to Tier)' : '');
  printRow(pkgLabel, 'Base Tier', formatRs(quotation.packageTotal));

  // 2. Add-ons Lines
  quotation.validAddons.forEach(addon => {
    printRow(`+ Add-on: ${addon.name}`, `Tier ${addon.tier} (+${addon.extraDays}d)`, formatRs(addon.price));
  });

  // 3. Extras Lines
  quotation.extrasBreakdown.forEach(extra => {
    printRow(`+ Extra: ${extra.name} (Qty: ${extra.quantity})`, 'Optional Extra', formatRs(extra.total));
  });

  // 4. Discount Line (if any)
  if (quotation.discount > 0) {
    printRow('- Discount Applied', 'Special Concession', `-${formatRs(quotation.discount)}`, true);
  }

  // Highlighted Total Bar
  ensureSpace(14);
  currentY += 2;
  doc.setFillColor(30, 58, 138); // Navy bar
  doc.roundedRect(MARGIN_LEFT, currentY, CONTENT_WIDTH, 9, 1.5, 1.5, 'F');

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('TOTAL QUOTATION AMOUNT:', MARGIN_LEFT + 6, currentY + 6);
  doc.text(formatRs(quotation.total), MARGIN_LEFT + CONTENT_WIDTH - 6, currentY + 6, { align: 'right' });
  currentY += 13;

  // ==========================================
  // 6. Infographic Payment Milestones Box
  // ==========================================
  ensureSpace(20);
  const milestoneBoxH = 14;
  doc.setFillColor(240, 253, 244); // Light emerald (#f0fdf4)
  doc.setDrawColor(187, 247, 208); // #bbf7d0
  doc.roundedRect(MARGIN_LEFT, currentY, CONTENT_WIDTH, milestoneBoxH, 2, 2, 'FD');

  const halfWidth = CONTENT_WIDTH / 2;

  // 50% Advance
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(22, 101, 52); // Dark green
  doc.text('PAYMENT MILESTONE 1 (50% ADVANCE):', MARGIN_LEFT + 8, currentY + 5.5);
  doc.setFontSize(10);
  doc.text(formatRs(quotation.advance), MARGIN_LEFT + 8, currentY + 10.5);

  // Vertical separator
  doc.setDrawColor(187, 247, 208);
  doc.line(MARGIN_LEFT + halfWidth, currentY + 2, MARGIN_LEFT + halfWidth, currentY + milestoneBoxH - 2);

  // 50% on Delivery
  doc.setFontSize(7.5);
  doc.text('PAYMENT MILESTONE 2 (ON FINAL DELIVERY):', MARGIN_LEFT + halfWidth + 8, currentY + 5.5);
  doc.setFontSize(10);
  doc.text(formatRs(quotation.total - quotation.advance), MARGIN_LEFT + halfWidth + 8, currentY + 10.5);

  currentY += milestoneBoxH + 9;

  // ==========================================
  // 7. Terms & Conditions
  // ==========================================
  ensureSpace(35);
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 138);
  doc.text('Standard Terms & Project Scope', MARGIN_LEFT, currentY);
  currentY += 4.5;

  const termsList = [
    '1. Payment Milestones: 50% mobilization advance required before project kickoff; remaining 50% due upon delivery and sign-off.',
    '2. Platform Support: Mobile solutions are built specifically for Android 8.0 (Oreo) and above.',
    '3. Data Storage & Sync: Basic & Medium packages run locally on one phone with no cloud sync. Standard & Complete include sync via client Firebase credentials.',
    '4. Support & Maintenance: Includes designated days of bug-fix support. New feature additions or redesign requests outside this specification are quoted separately.',
    `5. Acceptance: This quotation is valid for ${validDays} calendar days from issue date (${today}).`
  ];

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);

  termsList.forEach(term => {
    ensureSpace(6);
    const splitTerm = doc.splitTextToSize(term, CONTENT_WIDTH);
    doc.text(splitTerm, MARGIN_LEFT, currentY);
    currentY += splitTerm.length * 3.8 + 1;
  });

  // ==========================================
  // 8. Dynamic Page Footers ("Page X of Y")
  // ==========================================
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);

    // Subtle divider line
    doc.setDrawColor(226, 232, 240);
    doc.line(MARGIN_LEFT, FOOTER_Y - 3, MARGIN_LEFT + CONTENT_WIDTH, FOOTER_Y - 3);

    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(148, 163, 184);

    // Left info
    doc.text(`${prepName} • ${prepContact}`, MARGIN_LEFT, FOOTER_Y);

    // Center tagline
    doc.text('Generated via Quotation Builder', PAGE_WIDTH / 2, FOOTER_Y, { align: 'center' });

    // Right page count
    doc.text(`Page ${i} of ${totalPages}`, MARGIN_LEFT + CONTENT_WIDTH, FOOTER_Y, { align: 'right' });
  }

  // ==========================================
  // 9. Save and Download
  // ==========================================
  const sanitizedClient = client.replace(/[^a-zA-Z0-9_-]/g, '_');
  const filename = `Quotation-${sanitizedClient}-${today}.pdf`;
  doc.save(filename);
}
