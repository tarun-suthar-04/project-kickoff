# ARCHITECTURE.md — Quotation Builder

## Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | Vanilla HTML5 / CSS3 / ES Modules | Zero build step; instant mobile loading; runs anywhere |
| PDF Engine | jsPDF (v2.5.1 via CDN) | Client-side A4 document generation without a server |
| Storage | Browser localStorage (wrapped in try/catch) | Retains freelancer contact details and custom pricing |
| Testing | Node.js built-in test runner (`node --test`) | Zero-dependency verification for pricing and capping rules |

**Primary stack:** Vanilla JavaScript + HTML5/CSS3 + jsPDF
**Alternative considered:** React + Vite — preferred when state complexity or multi-page routing is introduced in v2
**Main tradeoff:** Vanilla JS requires manual DOM updates rather than declarative UI re-rendering
**Hosting:** GitHub Pages, Vercel, or Netlify (estimated cost: $0/month)

## Components

```
QuataionBuilder/
  index.html         Single page mobile-first interface
  styles.css         Responsive layout with CSS variables for light/dark mode
  app.js             Application state, pricing engine, and UI controller
  pdf-generator.js   jsPDF configuration, A4 layout, and table formatting
  tests/
    pricing.test.js  Automated verification of capping logic and calculations
```

The application logic is decoupled: `pricing.test.js` tests calculation functions directly in Node.js without browser dependencies.

## Data Model

Client state stored in localStorage under `qb_settings` and `qb_profile`.

Key entities:

- **Package**: id (str), name (str), price (number), minDays (number), maxDays (number), revisions (number), supportDays (number), features (list)
- **AddOn**: id (str), tier (number), price (number), extraDays (number), label (str)
- **Extra**: id (str), price (number), quantity (number), maxQty (number), label (str)
- **Quotation**: projectTitle (str), clientName (str), selectedTier (number), addOns (list), extras (list), discount (number), total (number), advance (number)

## Key Decisions

| Decision | Choice | Reason |
|---|---|---|
| Zero build tools | Vanilla HTML/ESM | Allows double-clicking index.html or instant deployment without npm install |
| Currency representation | INR (₹ with fallback to Rs.) | Meets Indian freelance market requirements with proper font handling |
| Testing strategy | Node.js test runner | Verifies core capping math deterministically with standard library |
