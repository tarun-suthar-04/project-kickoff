# Quotation Builder: Project Description and Build Prompt

A small web app for freelancers that turns a package choice, add-ons and extras into a client-ready PDF quotation in under a minute.

---

## 1. Overview

| | |
|---|---|
| **Name** | Quotation Builder |
| **Owner / user** | Tarun Suthar, freelance Android and web developer (India) |
| **Problem** | Writing each quotation by hand is slow and inconsistent. |
| **Solution** | Pick a package, tick add-ons and extras, and download a branded PDF with the correct price, delivery time and terms. |
| **Platform** | Responsive web app (works on a phone). No backend needed for version 1. |
| **Currency** | Indian rupees (INR) |
| **Status** | A working prototype is already published. This file describes it so it can be rebuilt, hosted on its own, and extended. |

## 2. Goals and non-goals

**Goals**
- Create a quotation in under one minute.
- Keep pricing rules in one editable place, so no code change is needed to adjust prices.
- Output a clean, professional PDF to share with clients.
- Double as a portfolio piece (built with dummy data in demos).

**Non-goals for version 1**
- Accounts, payments, or a server database
- Invoicing, GST filing, or accounting
- Multi-user roles
- iOS app

## 3. Users and main flow

**User:** one freelancer, on a phone or laptop.

1. Enter project title, client name (optional), own name, contact, validity days.
2. Choose a package: Basic, Medium, Standard or Complete.
3. Add features from higher packages (add-ons).
4. Add extras with quantities.
5. Optionally enter a discount.
6. Review the live summary (total, 50% advance, delivery days).
7. Tap **Download PDF** and share it with the client.

## 4. Pricing model (single source of truth)

### 4.1 Packages

| Package | Price (INR) | Delivery | Revision rounds | Bug-fix support |
|---|---|---|---|---|
| Basic | 3,000 | 5-7 days | 1 | 3 days |
| Medium | 4,000 | 7-9 days | 1 | 5 days |
| Standard | 5,000 | 10-12 days | 2 | 7 days |
| Complete | 6,500 | 12-15 days | 2 | 10 days |

### 4.2 Features included by tier (cumulative)

- **Basic:** products and retailers, order entry, receipts (PDF / image), 15-day history, works offline on one phone
- **Medium adds:** Firebase login, daily order summary
- **Standard adds:** product-wise daily totals, live sync (up to 3 devices), cloud backup
- **Complete adds:** edit / cancel orders and status, filters by retailer / product / date, share reports as PDF / image

### 4.3 Add-ons (features from a higher package)

| Add-on | Tier it belongs to | Price | Extra days |
|---|---|---|---|
| Firebase login | 1 (Medium) | 600 | 1 |
| Daily order summary | 1 (Medium) | 500 | 1 |
| Product-wise daily totals | 2 (Standard) | 600 | 1 |
| Live sync, up to 3 devices, cloud backup | 2 (Standard) | 1,500 | 3 |
| Edit / cancel orders and status | 3 (Complete) | 700 | 2 |
| Filters by retailer, product, date | 3 (Complete) | 400 | 1 |
| Share reports as PDF / image | 3 (Complete) | 300 | 1 |

An add-on is selectable only if its tier is higher than the chosen package. Add-ons already included in the package are shown greyed out.

### 4.4 Extras (priced per unit)

| Extra | Price | Quantity |
|---|---|---|
| Export reports to Excel / CSV | 600 | 0 or 1 |
| Full order history (older than 15 days) | 500 | 0 or 1 |
| Extra device for live sync (each beyond 3) | 200 | 0-99 |
| Multiple users with roles | 1,000 | 0 or 1 |
| Customer balance / khata | 1,200 | 0 or 1 |
| Bluetooth thermal printer receipts | 1,200 | 0 or 1 |
| Play Store publishing help | 800 | 0 or 1 |
| Source code handover | 1,000 | 0 or 1 |
| Extra screen | 300 | 0-99 |
| Support after included period (per month) | 500 | 0-99 |

### 4.5 Calculation rules

```
selected package index = sel (0 to 3)
chosen add-ons         = add-ons ticked whose tier > sel
required tier          = max(sel, highest tier among chosen add-ons)
add-on sum             = package price + sum of chosen add-on prices
CAP RULE               = if add-on sum > price of the required tier,
                         charge the required tier's price instead
extras total           = sum(extra price x quantity)
discount               = clamp(entered discount, 0, package total + extras total)
TOTAL                  = package total + extras total - discount
ADVANCE                = TOTAL / 2   (50% advance, 50% on delivery)
DELIVERY DAYS          = package days
                         + sum of add-on extra days (if not capped)
                         or the required tier's days (if capped)
```

**Test cases the app must pass**

| Input | Expected |
|---|---|
| Basic + login + product-wise totals | Total 4,200, delivery 7-9 days, not capped |
| Basic + login + daily summary + product-wise totals + live sync | Sum 6,200, **capped at Standard 5,000**, delivery 10-12 days |
| Medium + filters + share reports | Total 4,700, delivery 9-11 days |
| Complete, no add-ons, no extras | Total 6,500, advance 3,250 |
| Any total with discount larger than total | Discount limited so total never goes below 0 |

## 5. PDF specification

A4, portrait, generated in the browser. Sections in order:

1. **Header band:** "QUOTATION" and the project title.
2. **Meta row:** prepared by, prepared for (or "-"), date, valid for N days.
3. **Package:** name (or "Medium + selected features"), delivery time, revision rounds, bug-fix support days, and the list of included features.
4. **Price:** package line, each add-on, each extra with quantity, discount, **total**, and the 50% advance / 50% on delivery split.
5. **Terms:** payment terms, Android only (Android 8.0+), data storage (one phone and no cloud backup for Basic and Medium; up to 3 devices and the client's own Firebase account for Standard and Complete), bug-fix support scope, anything unlisted is quoted separately, validity and how to accept.
6. **Footer on every page:** name, contact, "Page X of Y".

Rules: add pages automatically when content overflows, never split a row across pages, filename `Quotation-<client>-<YYYY-MM-DD>.pdf`.

**Known limitation to fix:** the prototype prints "Rs." because the built-in PDF fonts lack the rupee sign. Version 2 should embed a font that includes the symbol (for example Noto Sans) so the PDF can show the rupee symbol.

## 6. Functional requirements

- Live recalculation on every change, with the summary always visible.
- Price list editable in a settings section (packages, add-ons, extras) and saved on the device.
- Name and contact remembered between sessions.
- A **Reset** button to start a new quotation.
- All user-typed text is treated as plain text (never injected as HTML).
- Works at phone width (about 380px) and in light and dark mode.
- Browser storage must be wrapped in try/catch and the app must work if storage is empty or blocked.

## 7. Tech stack (suggested)

| Part | Choice |
|---|---|
| App | Single HTML file with vanilla JavaScript, or React with Vite |
| PDF | jsPDF (pinned version, loaded from a CDN or bundled) |
| Storage | localStorage |
| Hosting | Vercel, Netlify or GitHub Pages |
| Backend | None for version 1 |

## 8. Roadmap

**Version 2**
- Embedded font so the PDF shows the rupee symbol
- Saved quotation history (list, reopen, duplicate)
- Your logo on the PDF
- Share to WhatsApp

**Version 3**
- Quotation status: sent, accepted, rejected
- Optional login with Firebase and cloud sync of history and prices
- GST fields and invoice generation from an accepted quotation
- Multiple templates (app, website, birthday site, portfolio site)

## 9. Portfolio notes

- Build demo quotations with dummy client names only.
- Describe it honestly as a tool built for your own freelance work. Do not claim users, revenue or clients it hasn't had.
- Screenshots: the builder screen, the live summary, and the generated PDF.

---

## 10. Build prompt (paste into Claude Code or any AI coding tool)

```text
Build a responsive web app called "Quotation Builder" for a freelancer in India.
It creates a client-ready PDF quotation in INR from a package choice, add-ons and extras.

STACK
- Single index.html with vanilla JavaScript and CSS (no build step), or React + Vite if you prefer.
- jsPDF for PDF generation (pin the version). No backend. Use localStorage inside try/catch.

DATA (keep all prices in one config object at the top of the code)
Packages: Basic 3000 (5-7 days, 1 revision, 3-day support), Medium 4000 (7-9, 1, 5),
Standard 5000 (10-12, 2, 7), Complete 6500 (12-15, 2, 10).
Cumulative features:
 Basic: Products and retailers; Order entry; Receipts (PDF/image); 15-day history; Works offline on one phone
 Medium adds: Firebase login; Daily order summary
 Standard adds: Product-wise daily totals; Live sync up to 3 devices; Cloud backup
 Complete adds: Edit/cancel orders and status; Filters by retailer, product, date; Share reports as PDF/image
Add-ons (id, tier, price, extra days): login 1, 600, 1; daily 1, 500, 1; prod 2, 600, 1;
 sync 2, 1500, 3; edit 3, 700, 2; filt 3, 400, 1; share 3, 300, 1.
 An add-on is selectable only if its tier is greater than the selected package index; otherwise show it greyed out as already included.
Extras (price, max quantity): Excel/CSV export 600 (1); Full history 500 (1); Extra device 200 (99);
 Multiple users 1000 (1); Khata 1200 (1); Bluetooth printer receipts 1200 (1);
 Play Store help 800 (1); Source code handover 1000 (1); Extra screen 300 (99); Support per month 500 (99).

PRICING RULES
- requiredTier = max(selectedPackage, highest tier among chosen add-ons)
- sum = package price + chosen add-ons
- CAP: if sum > price of requiredTier, charge that tier's price instead and use that tier's delivery days
- otherwise delivery days = package days + sum of add-on extra days (both min and max)
- total = package total + extras - discount (discount clamped to 0..package total + extras)
- advance = total / 2
Acceptance tests: Basic+login+prod = 4200 in 7-9 days. Basic+login+daily+prod+sync = capped at 5000, 10-12 days.
 Medium+filt+share = 4700, 9-11 days. Complete alone = 6500, advance 3250.

UI
- Sections: Details (project title, client name optional, your name, phone/email, valid days default 15),
  1 Package (4 selectable cards), 2 Add-ons (checkbox list with price and extra days), 3 Extras (number inputs),
  4 Discount, live Summary card (package, add-ons, extras, discount, total, 50% advance, delivery days),
  buttons Download PDF and Reset, and a collapsible "Edit price list" section that saves to localStorage.
- Remember your name and contact in localStorage. Mobile-first (works at 380px), light and dark mode via CSS variables.
- Set user-typed text with textContent only. Never inject it as HTML.

PDF (A4 portrait, jsPDF)
- Navy header band with "QUOTATION" and the project title.
- Meta row: prepared by, prepared for, date, valid for N days.
- Package section: name (or "<Package> + selected features"), delivery, revisions, support days, bullet list of included features.
- Price section: rows for package, each add-on, each extra x quantity, discount, a highlighted TOTAL bar, and the 50% advance / 50% on delivery line.
- Terms: 50% advance and 50% on delivery; Android only (8.0+); data on one phone with no cloud backup for Basic and Medium,
  live sync up to 3 devices in the client's own Firebase account for Standard and Complete; bug-fix support scope;
  unlisted work is quoted separately; validity and how to accept.
- Footer on every page: name, contact, "Page X of Y". Auto page breaks. Filename Quotation-<client>-<YYYY-MM-DD>.pdf.
- Embed a font that supports the rupee symbol (for example Noto Sans) so the PDF can show the rupee symbol. If not possible, fall back to "Rs.".

QUALITY
- No frameworks beyond what is listed. Code is commented and easy to edit.
- Handle empty storage and blocked storage gracefully.
- Include a short README: how to run, how to change prices, how to deploy on Vercel or Netlify.
- Use dummy data in all demos. Do not invent features, users or numbers.
```
