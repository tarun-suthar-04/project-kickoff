---
name: project-kickoff
description: Use when the user is starting a new software project, or has an idea or project description and wants requirements, a tech stack recommendation, and context files (AGENTS.md, CLAUDE.md, REQUIREMENTS.md, ARCHITECTURE.md, TASKS.md, starter prompts) generated. Also use to validate or sync existing context files.
---

# Project Kickoff

## Workflow

1. Read the user's idea or document. Summarize it in 3 sentences and confirm.
2. Interview: follow `references/interview-questions.md`. Max 5 questions per round; skip anything already answered.
3. Recommend a stack: follow `references/stack-decision-guide.md`. Give one primary pick, one alternative, and the tradeoff.
4. Wait for the user to approve or change the stack.
5. Generate the context pack from `templates/`, following `references/context-pack-spec.md`. Fill every `{{PLACEHOLDER}}` with project-specific content.
6. Run `python scripts/validate_pack.py <project-dir>`. Fix every error, then re-run until it passes.
7. Show the user a file list and the first 3 tasks from TASKS.md. Offer the starter prompts.

## Rules

- Never overwrite existing files without asking. Propose a diff or write to a `*.new` file.
- Keep generated files concise and specific. A 40-line AGENTS.md beats a 400-line one.
- Ask at most 5 questions per round; skip questions the idea document already answers.
- Every stack recommendation must include at least one tradeoff and one alternative.
- If the idea is too vague, ask for one concrete user and one concrete problem first.
- Do not promise cross-tool compatibility without checking each tool's current docs.

## Other Commands

- **Validate only:** `python scripts/validate_pack.py <dir>`
- **Drift check:** `python scripts/check_drift.py <dir>`
- **Sync tool files from AGENTS.md:** `python scripts/sync_context.py <dir>`

## References (load only when needed)

- `references/interview-questions.md` — full question bank for the interview phase
- `references/stack-decision-guide.md` — reasoning guide for stack recommendations
- `references/context-pack-spec.md` — contract for generated files and the validator
