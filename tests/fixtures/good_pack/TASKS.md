# TASKS.md — Task Tracker CLI

## Milestones

### Milestone 1 — Project skeleton

> Goal: a buildable, installable package with no features yet.

- [x] Create pyproject.toml with Click dependency
- [x] Add src/track/__init__.py and cli.py with an entry point
- [ ] Confirm `python -m build` produces a wheel

### Milestone 2 — Core commands

> Goal: add, list, and done commands working end-to-end.

- [ ] Implement Task model in models.py
- [ ] Implement JSON storage in storage.py
- [ ] Implement `track add "<text>"` command
- [ ] Implement `track list` and `--project` filter
- [ ] Implement `track done <id>`

### Milestone 3 — Tests and release

> Goal: CI passing and wheel ready to publish.

- [ ] Write pytest tests for all commands
- [ ] Add ruff config and pass lint
- [ ] Write README with install and quick-start steps
- [ ] Publish to PyPI
