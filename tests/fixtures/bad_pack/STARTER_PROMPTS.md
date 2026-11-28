# STARTER_PROMPTS.md — Task Tracker CLI
# DEFECT: only 2 ### prompts (minimum is 3)

## Prompts

### 1. Scaffold the project

**Context:** Empty repo with pyproject.toml.

**Prompt:**
```
Read AGENTS.md and ARCHITECTURE.md. Scaffold the Python + Click project.
Create src/track/__init__.py, cli.py, storage.py, and models.py.
Run python -m build and confirm it succeeds.
```

**Expected output:** Installable package skeleton with no import errors.

---

### 2. Implement the add command

**Context:** Project skeleton exists and builds cleanly.

**Prompt:**
```
Read AGENTS.md and REQUIREMENTS.md. Implement track add in cli.py.
Write the Task model and JSON storage. Run pytest before finishing.
```

**Expected output:** track add appends a task to the JSON file.
