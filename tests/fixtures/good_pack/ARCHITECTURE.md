# ARCHITECTURE.md — Task Tracker CLI

## Stack

| Layer | Choice | Why |
|---|---|---|
| Language | Python 3.11 | Familiar; excellent CLI tooling |
| CLI framework | Click | Decorator-based API; well-documented |
| Storage | Local JSON | Zero dependencies; human-readable output |

Primary: Python + Click.
Alternative: Go — choose if distributing a single binary with no runtime dependency matters more.
Main tradeoff: Python requires the user to have Python 3.11+ installed; Go does not.
Hosting: local binary, no hosting cost.

## Components

    track/
      __init__.py
      cli.py         Click entry points and argument parsing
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
