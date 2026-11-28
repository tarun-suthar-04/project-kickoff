# Quotation Builder

> A fast, responsive client-side web application for freelance developers in India that turns package choices, tiered add-ons, and extras into a professional A4 PDF quotation in under one minute.

![Zero Backend](https://img.shields.io/badge/Backend-None%20(Client--Side)-blue)
![License](https://img.shields.io/badge/License-MIT-green)
![Tests](https://img.shields.io/badge/Tests-Node%20--test%20(Passing)-brightgreen)
![Currency](https://img.shields.io/badge/Currency-INR%20(%E2%82%B9)-orange)

---

## Overview

Writing client quotations by hand is slow, inconsistent, and prone to calculation errors. **Quotation Builder** solves this by providing:
- **Instant Package Selection:** Choose from 4 cumulative service tiers (Basic, Medium, Standard, Complete).
- **Automated Capping Rules:** If add-ons from higher tiers exceed that tier's price, the quote automatically caps to the higher tier's price and timeline.
- **Client-Ready A4 PDF Export:** Generates an itemized, beautifully styled PDF quotation complete with infographic metric cards, payment milestones (50% Advance / 50% on Delivery), and standard Android terms.
- **Offline & Zero-Config:** Built with vanilla HTML/CSS and JavaScript (ES Modules). No build steps or server infrastructure required.

---

## Features

- **Mobile-First Responsive Layout:** Works down to 380px phone width with support for light and dark themes.
- **Single Source of Truth Pricing Engine:** Decoupled calculation module tested with Node.js built-in test runner.
- **Editable Pricing Modal:** Customize base rates, add-on prices, and extra unit rates directly in the browser and save locally in `localStorage`.
- **Dynamic jsPDF Generator:** A4 portrait layout with Navy header, meta table, visual metric cards, automatic page breaks, and `"Page X of Y"` footers.
- **Safe Persistence:** Saves developer name and contact details in `localStorage` wrapped in `try...catch` for restricted/incognito browser environments.

---

## Quick Start (Run Locally)

Because Quotation Builder has **zero runtime dependencies**, you can run it immediately without any `npm install`.

### Option 1: Direct in Browser
Simply double-click `index.html` or open it in any web browser.

### Option 2: Using Python or Node local server
```sh
# Using Python
python -m http.server 8080

# Or using Node
npx serve .
```
Visit `http://localhost:8080` in your browser.

---

## Running Automated Tests

Core pricing math, capping logic, and delivery calculations are covered by unit tests using Node.js's native test runner (`node:test`):

```sh
node --test tests/pricing.test.js
```

Or via npm:
```sh
npm test
```

### Verified Test Cases:
1. `Basic + login + product-wise totals` $\rightarrow$ Total: ₹4,200, Delivery: 7–9 days (uncapped).
2. `Basic + login + daily + prod + sync` $\rightarrow$ **Capped at Standard ₹5,000**, Delivery: 10–12 days.
3. `Medium + filters + share reports` $\rightarrow$ Total: ₹4,700, Delivery: 9–11 days.
4. `Complete tier standalone` $\rightarrow$ Total: ₹6,500, Advance: ₹3,250.
5. `Discount Clamping` $\rightarrow$ Clamped to prevent negative totals.
6. `Multi-unit Extras` $\rightarrow$ Unit rates and quantities calculated accurately.

---

## Deployment (Zero Cost)

Deploy in seconds with any static hosting platform:

### Deploy to GitHub Pages:
1. Push this repository to GitHub.
2. In your repo, go to **Settings** > **Pages**.
3. Under **Branch**, select `main` (or `master`) and folder `/ (root)`.
4. Click **Save**.

### Deploy to Vercel / Netlify:
- **Build Command:** *(leave empty)*
- **Output Directory:** `.` (root directory)

---

## Project Structure

```
QuataionBuilder/
├── index.html            # Single-page mobile-first interface & modals
├── styles.css            # Responsive layout & theme variables
├── app.js                # State management, UI events & live updates
├── pricing.js            # Pure pricing engine, tier capping & timeline math
├── pdf-generator.js      # Client-side A4 jsPDF layout with infographics & page breaks
├── package.json          # Test & validation scripts
├── tests/
│   └── pricing.test.js   # Automated unit tests for capping & calculations
├── AGENTS.md             # Guidelines and commands for AI coding assistants
├── REQUIREMENTS.md       # Scope, problem definition, and success criteria
├── ARCHITECTURE.md       # Technical stack rationale and component design
└── TASKS.md              # Milestone progress and development roadmap
```

---

## License

MIT License © 2026 Tarun Suthar. Built for freelance developers.
