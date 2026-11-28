# Context Pack Specification

*This file is the single contract that `validate_pack.py` enforces and that all templates must satisfy.*

---

## 1. What is a context pack?

A context pack is a set of markdown files that live at the root of a project. Together they give any AI coding agent (and any human) enough information to work on the project without asking basic questions.

A valid pack contains exactly these files:

| File | Purpose |
|---|---|
| `REQUIREMENTS.md` | What to build and why |
| `ARCHITECTURE.md` | How it is built |
| `TASKS.md` | Ordered work list |
| `AGENTS.md` | Instructions for any AI agent |
| `CLAUDE.md` | Claude Code–specific notes (generated from AGENTS.md) |
| `STARTER_PROMPTS.md` | Copy-paste prompts for the first sessions |
| `.cursor/rules` or `cursor-rules.mdc` | Cursor rules (generated from AGENTS.md) |

---

## 2. Required headings per file

The validator checks that every required heading is present (case-insensitive, `##` or `###` level).

### REQUIREMENTS.md

```
## Problem
## Users
## v0.1 Scope
## Out of Scope
## Success Criteria
```

### ARCHITECTURE.md

```
## Stack
## Components
## Data Model
## Key Decisions
```

### TASKS.md

```
## Milestones
```

Plus at least one unchecked task checkbox: `- [ ]`

### AGENTS.md

```
## Project Summary
## Commands
## Code Style
## Boundaries
```

The `## Commands` section must contain at least one real build command, one test command, and one lint command. Accepted patterns (case-insensitive): lines matching `(build|test|lint|run|check|format)` that also contain a shell-runnable token (e.g. `npm`, `pytest`, `make`, `go`, `cargo`, `ruff`, `python`, `yarn`, `pnpm`, `mvn`, `gradle`).

### CLAUDE.md

```
## Overview
```

Must contain a reference to `AGENTS.md` (the string `AGENTS.md` must appear in the file body).

### STARTER_PROMPTS.md

```
## Prompts
```

Must contain between 3 and 5 prompts. Each prompt starts with a `###` heading.

### cursor-rules.mdc / .cursor/rules

No required headings. Must contain a reference to `AGENTS.md`.

---

## 3. Placeholder convention

Templates use `{{UPPER_SNAKE_CASE}}` markers. **No `{{...}}` marker may remain in a generated file.** The validator fails the entire pack if any unfilled placeholder is found in any of the seven files.

Reserved placeholder names used across all templates:

| Placeholder | Meaning |
|---|---|
| `{{PROJECT_NAME}}` | Short name of the project |
| `{{PROJECT_SUMMARY}}` | One-sentence description |
| `{{STACK}}` | Chosen tech stack (e.g. "Next.js + Postgres") |
| `{{BUILD_CMD}}` | Command to build the project |
| `{{TEST_CMD}}` | Command to run the tests |
| `{{LINT_CMD}}` | Command to run the linter |
| `{{PRIMARY_LANGUAGE}}` | Main programming language |
| `{{REPO_URL}}` | GitHub (or other) repository URL |

---

## 4. Banned content

The validator fails if any of the following strings appear in a generated file (case-insensitive):

- Any `{{...}}` pattern (unfilled placeholder)
- `TODO` (as a standalone word — `\bTODO\b`)
- `lorem ipsum`
- `placeholder` (as a standalone word — `\bplaceholder\b`)
- `your project name` (literal)

---

## 5. File size limits

| File | Warn above | Hard fail above |
|---|---|---|
| `AGENTS.md` | 200 lines | 400 lines |
| `CLAUDE.md` | 80 lines | 200 lines |
| `cursor-rules.mdc` | 80 lines | 200 lines |
| All others | 300 lines | 600 lines |

Warnings are printed but do not change the exit code. Hard limits are errors.

---

## 6. Single source of truth

`AGENTS.md` is the authoritative source for agent instructions.

- `CLAUDE.md` and `cursor-rules.mdc` are **generated** by `scripts/sync_context.py` from `AGENTS.md`.
- They must never be hand-edited after generation.
- `check_drift.py` flags any divergence between `AGENTS.md` and its derivatives.

---

## 7. Exit codes (validate_pack.py)

| Code | Meaning |
|---|---|
| `0` | All checks passed (warnings may be present) |
| `1` | One or more errors found |

With `--json`, the script prints a JSON object:

```json
{
  "passed": false,
  "errors": [
    {"file": "AGENTS.md", "line": null, "message": "Missing required heading: ## Commands"}
  ],
  "warnings": [
    {"file": "AGENTS.md", "line": null, "message": "File exceeds 200 lines (soft limit)"}
  ]
}
```
