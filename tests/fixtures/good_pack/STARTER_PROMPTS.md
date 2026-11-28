# STARTER_PROMPTS.md — Task Tracker CLI

Copy these prompts into your AI coding agent to begin each session.

## Prompts

### 1. Scaffold the project

**Context:** Empty repo with `pyproject.toml` listing Click as a dependency.

**Prompt:**
```
Read AGENTS.md and ARCHITECTURE.md. Scaffold the Python + Click project
structure for Task Tracker CLI. Create src/track/__init__.py, cli.py,
storage.py, and models.py. Run python -m build and confirm it succeeds.
```

**Expected output:** Installable package skeleton with no import errors.

---

### 2. Implement the add command

**Context:** Project skeleton exists and builds cleanly.

**Prompt:**
```
Read AGENTS.md and REQUIREMENTS.md. Implement the Task model in models.py
and JSON persistence in storage.py. Then implement `track add "<text>"` in
cli.py. Write tests and confirm pytest passes before finishing.
```

**Expected output:** `track add "fix login"` appends a task to `~/.track/tasks.json`.

---

### 3. Implement the list command

**Context:** `track add` is working and all tests pass.

**Prompt:**
```
Implement `track list` and `track list --project <name>` in cli.py.
Add unit tests for the filter logic in storage.py. Run pytest and ruff.
```

**Expected output:** Listed tasks show id, text, project, and done status in a table.

---

### 4. Implement the done command

**Context:** add and list commands are working.

**Prompt:**
```
Implement `track done <id>` that marks a task as complete in storage.py.
Update cli.py and add tests. Confirm pytest and ruff both pass.
```

**Expected output:** A completed task no longer appears in `track list` by default.

---

### 5. Write a README and prepare for PyPI

**Context:** All v0.1 commands are working and all tests pass.

**Prompt:**
```
Write README.md covering install (pip and pipx), quick start, and all
commands with examples. Confirm python -m build produces a clean wheel
and that it installs in a fresh venv without errors.
```

**Expected output:** README and a wheel ready for `twine upload`.
