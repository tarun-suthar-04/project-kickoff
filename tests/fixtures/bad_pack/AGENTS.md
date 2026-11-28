# AGENTS.md — Task Tracker CLI
# DEFECT: the Commands section below is missing a quality-check step

## Project Summary

A terminal-based task tracker that persists tasks in a local JSON file.

Repo: https://github.com/example/track
Stack: Python 3.11 + Click
Language: Python

## Commands

```sh
# Build
python -m build

# Test
pytest tests/ -v
```

Run both before opening a pull request.

## Code Style

Follow PEP 8. Line length 100 characters.
Add type hints on all public functions.

## Boundaries

Do not modify `~/.track/tasks.json` directly in tests; use a `tmp_path` fixture.
Do not add dependencies without updating `pyproject.toml` and this file.
