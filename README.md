# project-kickoff

> An open-source AI agent skill that turns raw software ideas into validated, production-grade context packs (`AGENTS.md`, `CLAUDE.md`, `REQUIREMENTS.md`, `ARCHITECTURE.md`, `TASKS.md`, starter prompts) in under 5 minutes.

[![CI](https://github.com/tarun-suthar/project-kickoff/actions/workflows/ci.yml/badge.svg)](https://github.com/tarun-suthar/project-kickoff/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Python 3.10+](https://img.shields.io/badge/python-3.10+-blue.svg)](https://www.python.org/downloads/)
[![Zero External Dependencies](https://img.shields.io/badge/dependencies-stdlib%20only-brightgreen.svg)]()

---

## 💡 Why `project-kickoff`?

AI coding assistants (Claude Code, Cursor, Antigravity, Codex) write significantly better code when given structured context. But writing that context manually is tedious, and letting AI write it without guardrails results in vague, bloated boilerplate that drifts over time.

**`project-kickoff` solves this deterministically:**
1. **Interactive Interview:** Asks max 5 focused questions per round, skipping anything your brief already answers.
2. **Constraint-Based Stack Selection:** Evaluates tradeoffs and alternatives based on what you know, not trends.
3. **Consistent Context Pack Generation:** Generates 7 structured markdown files from strict templates.
4. **Deterministic Validation (`validate_pack.py`):** Uses standard-library Python to catch unfilled placeholders, missing commands, or runaway file sizes before you write any code.
5. **Continuous Drift Detection (`check_drift.py`):** Alerts you when docs, commands, or architecture diagrams no longer match repository code.

---

## ⚡ Quick Start

### 1. Installation

Clone or download `project-kickoff` to your local environment:

```sh
git clone https://github.com/tarun-suthar/project-kickoff.git
```

#### Install into your AI Agent:

- **Google Antigravity:**
  Copy the folder into your skills directory:
  ```sh
  cp -r project-kickoff ~/.gemini/antigravity/skills/
  ```

- **Claude Code:**
  Place the folder in your project or global skills directory:
  ```sh
  cp -r project-kickoff .claude/skills/
  # or globally: ~/.claude/skills/
  ```

- **Cursor / Codex / Any AI Assistant (Universal):**
  Drop `project-kickoff/` into your project root and tell your agent:
  > *"Follow the workflow in `project-kickoff/SKILL.md` for my project idea: [describe idea]"*

---

## 🛠️ How It Works

```
                                  +---------------------------+
                                  |     User's Raw Idea       |
                                  +-------------+-------------+
                                                |
                                                v
+-------------------------+       +-------------+-------------+
| interview-questions.md  +------>|   4-Round Mini Interview  | (Max 5 questions/round)
+-------------------------+       +-------------+-------------+
                                                |
                                                v
+-------------------------+       +-------------+-------------+
| stack-decision-guide.md +------>|  Stack Recommendation     | (1 Pick + 1 Alt + Tradeoffs)
+-------------------------+       +-------------+-------------+
                                                |
                                                v
+-------------------------+       +-------------+-------------+
| templates/*.tpl         +------>|   Generate Context Pack   | (7 core markdown files)
+-------------------------+       +-------------+-------------+
                                                |
                                                v
                                  +-------------+-------------+
                                  | python validate_pack.py   | (Exit 0 or fail with exact fixes)
                                  +-------------+-------------+
```

### The 7 Core Context Files

| File | Purpose | Single Source of Truth |
|---|---|:---:|
| `REQUIREMENTS.md` | Problem, user profile, v0.1 scope, and success criteria | Master spec |
| `ARCHITECTURE.md` | Stack rationale, component map, data model, tradeoffs | Master design |
| `TASKS.md` | Milestone-based checklist with unchecked task tracking | Master roadmap |
| `AGENTS.md` | Universal commands (build/test/lint), code style, boundaries | **Single Source** |
| `CLAUDE.md` | Claude Code projection pointing directly to `AGENTS.md` | Synced via script |
| `STARTER_PROMPTS.md` | 5 step-by-step prompts to guide your agent from scaffold to release | Derived |
| `cursor-rules.mdc` | Cursor editor rules projection derived from `AGENTS.md` | Synced via script |

---

## 🧰 Included Python Utilities (Standard Library Only)

### 1. Context Pack Validator (`validate_pack.py`)
Validates that all files exist, headings match, real build/test/lint commands are present, and zero `{{PLACEHOLDERS}}` or TODOs remain:

```sh
python scripts/validate_pack.py <project-dir>
# Output JSON for CI/CD:
python scripts/validate_pack.py <project-dir> --json
```

### 2. Multi-Tool Context Synchronizer (`sync_context.py`)
Updates `CLAUDE.md` and `cursor-rules.mdc` from `AGENTS.md` so tool instructions never disagree:

```sh
python scripts/sync_context.py <project-dir>
```

### 3. Repository Drift Checker (`check_drift.py`)
Detects discrepancies between your markdown context files and the codebase:
- Commands in `AGENTS.md` missing from `package.json` / manifests
- Paths in `ARCHITECTURE.md` missing from the filesystem
- Missing cross-references in editor rule files

```sh
python scripts/check_drift.py <project-dir>
```

---

## 📂 Real-World Example

Check out [`examples/quotation-builder/`](examples/quotation-builder/) to see a complete, working project built with this skill:
- **Idea:** Quotation generator for Indian freelancers in INR with automated capping rules and PDF export.
- **Output:** Verified context pack + fully working vanilla JS web app + 10 unit tests passing + A4 PDF generation.

---

## 🧪 Testing & CI

Run the 64 automated pytest tests:

```sh
python -m pytest tests/ -v
```

All pull requests and pushes are automatically tested across Python 3.10, 3.11, and 3.12 via GitHub Actions.

---

## 🤝 Compatibility Table

| AI Tool / Environment | Integration Method | Status |
|---|---|:---:|
| **Google Antigravity** | Native Skill (`skills/` directory) | ✅ Verified |
| **Claude Code** | Native Skill (`.claude/skills/`) | ✅ Verified |
| **Cursor** | `.cursor/rules` / `cursor-rules.mdc` | ✅ Verified |
| **Codex / ChatGPT / Others** | Direct prompt with `SKILL.md` reference | ✅ Verified |

---

## 📄 License

MIT License © 2026 Tarun Suthar. Feel free to use, modify, and distribute for personal and commercial projects.
