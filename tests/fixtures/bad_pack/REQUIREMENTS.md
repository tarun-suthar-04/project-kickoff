# REQUIREMENTS.md — Task Tracker CLI
# DEFECT: missing "## Out of Scope" heading

## Problem
Developers lose track of which tasks they started across multiple side projects.

## Users
Solo developers working on 2–5 side projects simultaneously.
They currently use sticky notes and scattered comment blocks.

## v0.1 Scope

- Add a task from the terminal with `track add "<text>"`.
- List all open tasks with `track list`, filtered by project with `--project`.
- Mark a task done with `track done <id>`.

## Success Criteria

A developer can install the tool and add their first task in under 30 seconds.
All v0.1 commands work without an account or network connection.

Time budget: 2 weekends.
