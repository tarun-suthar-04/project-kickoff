# STARTER_PROMPTS.md — Quotation Builder

Copy these prompts into your AI coding agent to begin each session.
Each prompt includes the context the agent needs and the expected output.

## Prompts

### 1. Project bootstrap

**Context:** Empty directory with AGENTS.md, REQUIREMENTS.md, and ARCHITECTURE.md in place.

**Prompt:**
```
Read AGENTS.md and REQUIREMENTS.md. Scaffold the Quotation Builder structure:
create index.html, styles.css, app.js, and tests/pricing.test.js.
Set up node --test in package.json or run scripts.
```

**Expected output:** Working project files and a runnable test harness.

---

### 2. First feature — Core pricing engine and capping rules

**Context:** Project structure created.

**Prompt:**
```
Read REQUIREMENTS.md and ARCHITECTURE.md. Implement the core pricing math in app.js:
handle base packages, add-on tier capping rules, extras calculation, and delivery days.
Implement tests in tests/pricing.test.js and confirm node --test passes.
```

**Expected output:** Calculation functions passing all test cases from the specification.

---

### 3. Interactive mobile-first UI

**Context:** Pricing engine verified with tests.

**Prompt:**
```
Build the responsive UI in index.html and styles.css: package cards, add-on checkboxes,
extras inputs, discount field, and the sticky summary card. Ensure live updates on input.
```

**Expected output:** Fully responsive UI working on mobile (380px) and desktop with live recalculation.

---

### 4. PDF generation module

**Context:** Interactive UI working.

**Prompt:**
```
Integrate jsPDF to export the quotation as a clean A4 PDF. Include the header band,
meta row, package details, price breakdown, and terms. Support dynamic page breaks.
```

**Expected output:** Branded PDF downloaded when clicking "Download PDF".

---

### 5. Local storage settings and offline support

**Context:** Core app and PDF generator working.

**Prompt:**
```
Add localStorage persistence wrapped in try/catch for user profile and custom pricing.
Include a reset button and an editable pricing modal.
```

**Expected output:** Settings persist between reloads and recover gracefully if storage is blocked.
