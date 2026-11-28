# TASKS.md — Quotation Builder

## Milestones

### Milestone 1 — Core pricing engine and tests

> Goal: Pure calculation functions with capping rules verified by automated tests.

- [ ] Create `tests/pricing.test.js` covering test cases from project brief
- [ ] Implement calculation logic in pure JS: required tier, capping rule, extras, and delivery days
- [ ] Run `npm test` and verify all pricing calculations pass

### Milestone 2 — Mobile-first UI and state management

> Goal: Interactive single-page UI with live recalculation and responsive layout.

- [ ] Structure `index.html` with Package, Add-ons, Extras, and live Summary sections
- [ ] Add CSS styling with responsive layout (mobile-first, min 380px) and dark mode support
- [ ] Bind state updates to DOM with `textContent` sanitization and `localStorage` persistence

### Milestone 3 — Client-side PDF generation and deployment

> Goal: Branded A4 PDF download and zero-config hosting.

- [ ] Integrate jsPDF with header band, meta table, pricing breakdown, and terms
- [ ] Add page-break calculation and filename formatting (`Quotation-<client>-<date>.pdf`)
- [ ] Deploy to GitHub Pages or Netlify and verify on mobile browser
