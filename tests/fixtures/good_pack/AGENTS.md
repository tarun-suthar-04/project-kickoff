# AGENTS.md — Task Tracker CLI

## Project Summary

A terminal-based task tracker that persists tasks in a local JSON file.
Developers run `track add`, `track list`, and `track done` to manage work
across multiple projects without leaving the terminal.

Repo: https://github.com/example/track
Stack: Python 3.11 + Click
Language: Python

## Commands

```sh
# Build
python -m build

# Test
pytest tests/ -v

# Lint
ruff check . && ruff format --check .
```

Run all three before opening a pull request.

## Code Style

- Follow PEP 8. Line length 100 characters.
- Add type hints on all public functions.
- Keep functions under 30 lines; extract helpers freely.
- Prefer `pathlib.Path` over `os.path`.

## Boundaries

- Do not modify `~/.track/tasks.json` directly in tests; use a `tmp_path` fixture.
- Do not add dependencies without updating `pyproject.toml` and this file.
- Do not write to stdout from `storage.py`; that is the CLI layer's responsibility.
- Do not change the JSON schema without bumping the storage version and writing a migration.
