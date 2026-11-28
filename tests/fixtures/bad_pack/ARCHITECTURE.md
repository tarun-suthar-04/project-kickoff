# ARCHITECTURE.md — Task Tracker CLI
# DEFECT: the Stack section below was not filled in

## Stack

{{STACK}}

## Components

    track/
      __init__.py
      cli.py         Click entry points
      storage.py     JSON read/write helpers
      models.py      Task dataclass

## Data Model

Single JSON file at `~/.track/tasks.json`.

Key entities:

- **Task**: id (str), text (str), project (str), done (bool), created_at (str)

## Key Decisions

| Decision | Choice | Reason |
|---|---|---|
| Storage format | JSON | Human-readable; no migration tooling needed for v0.1 |
| Config path | `~/.track/` | Follows Unix home-directory convention |
