# AGENTS.md — Quotation Builder

## Project Summary

A client-side web application for freelance developers in India that turns package selections, add-ons, and extras into a professional PDF quotation in under 60 seconds.

**Repo:** https://github.com/tarun-suthar/quotation-builder
**Stack:** Vanilla JavaScript + HTML5/CSS3 + jsPDF
**Language:** JavaScript (ES6 Modules)

## Commands

```sh
# Build / Bundle (verify assets and prepare distribution)
npm run build

# Test
npm test

# Lint
npx eslint . --ext .js
```

Run tests and lint checks before submitting changes.

## Code Style

- Use modern vanilla JavaScript (ES modules, const/let, arrow functions).
- Keep core math functions pure and independent from DOM or browser globals.
- Mobile-first CSS using CSS custom properties for color variables and spacing.
- Always use `textContent` to inject user-provided text; never use `innerHTML`.

## Boundaries

- Do not add heavy external frontend dependencies (React, Vue, Webpack) in v0.1.
- All client data must stay client-side; no backend API calls or remote databases.
- Wrap all `localStorage` access in `try...catch` blocks to support incognito and restricted environments.
- Ensure the live summary recalculates synchronously on every user input event.
