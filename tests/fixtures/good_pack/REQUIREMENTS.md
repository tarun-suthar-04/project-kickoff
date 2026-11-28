# REQUIREMENTS.md — Task Tracker CLI

## Problem
Developers lose track of which tasks they started across multiple side projects.
Context is scattered across sticky notes, browser tabs, and editor comments.

## Users
Solo developers working on 2–5 side projects simultaneously.
They currently switch between sticky notes and scattered comment blocks in their editors.

## v0.1 Scope

Must-have features for the first release:

- Add a task from the terminal with `track add "<text>"`.
- List all open tasks with `track list`, filtered by project with `--project`.
- Mark a task done with `track done <id>`.

## Out of Scope

Explicitly excluded from v0.1:

- Multi-user support or cloud sync.
- A web UI or mobile app.
- Due dates, priorities, or labels.

## Success Criteria

A developer can install the tool and add their first task in under 30 seconds.
All v0.1 commands work without an account or network connection.

Time budget: 2 weekends.
