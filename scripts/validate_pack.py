#!/usr/bin/env python3
"""
validate_pack.py — Validate a project-kickoff context pack.

Usage:
    python scripts/validate_pack.py <project-dir>
    python scripts/validate_pack.py <project-dir> --json

Exit codes:
    0  All checks passed (warnings may be present).
    1  One or more errors found.
"""

import argparse
import json
import re
import sys
from pathlib import Path


# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

REQUIRED_FILES = [
    "REQUIREMENTS.md",
    "ARCHITECTURE.md",
    "TASKS.md",
    "AGENTS.md",
    "CLAUDE.md",
    "STARTER_PROMPTS.md",
]

# Either location is valid for cursor rules.
CURSOR_RULE_CANDIDATES = [".cursor/rules", "cursor-rules.mdc"]

# Required headings per file (checked as case-insensitive substrings of heading text).
REQUIRED_HEADINGS: dict[str, list[str]] = {
    "REQUIREMENTS.md":  ["problem", "users", "v0.1 scope", "out of scope", "success criteria"],
    "ARCHITECTURE.md":  ["stack", "components", "data model", "key decisions"],
    "TASKS.md":         ["milestones"],
    "AGENTS.md":        ["project summary", "commands", "code style", "boundaries"],
    "CLAUDE.md":        ["overview"],
    "STARTER_PROMPTS.md": ["prompts"],
}

# (soft_warn_lines, hard_fail_lines)
SIZE_LIMITS: dict[str, tuple[int, int]] = {
    "AGENTS.md":        (200, 400),
    "CLAUDE.md":        (80,  200),
    "cursor-rules.mdc": (80,  200),
    "rules":            (80,  200),   # .cursor/rules
}
DEFAULT_SIZE_LIMITS: tuple[int, int] = (300, 600)

BANNED_PATTERNS: list[tuple[re.Pattern, str]] = [
    (re.compile(r"\{\{[^}]+\}\}"),                    "unfilled placeholder"),
    (re.compile(r"\bTODO\b"),                         "banned word 'TODO'"),
    (re.compile(r"lorem ipsum",       re.IGNORECASE), "banned phrase 'lorem ipsum'"),
    (re.compile(r"\bplaceholder\b",   re.IGNORECASE), "banned word 'placeholder'"),
    (re.compile(r"your project name", re.IGNORECASE), "banned phrase 'your project name'"),
]

# Shell tool tokens that make a line look like a real command.
COMMAND_TOOLS = re.compile(
    r"\b(npm|npx|node|pytest|make|go|cargo|ruff|python|python3|yarn|pnpm|mvn|gradle|"
    r"pip|poetry|uv|deno|bun|rake|mix|just|task)\b",
    re.IGNORECASE,
)

# Each category must be represented by at least one "tool line".
REQUIRED_CMD_CATEGORIES: list[tuple[str, re.Pattern]] = [
    ("build", re.compile(r"\b(build|compile|bundle|package|start|serve|dev)\b", re.IGNORECASE)),
    # "check" excluded from test — too ambiguous (ruff check, cargo check).
    # List explicit test runners and the generic word "test" (npm test, go test, node --test).
    ("test",  re.compile(
        r"\b(test|spec|pytest|jest|mocha|vitest|jasmine|karma|rspec|unittest)\b",
        re.IGNORECASE,
    )),
    ("lint",  re.compile(
        r"\b(lint|format|fmt|ruff|eslint|flake8|mypy|pylint|black|prettier)\b",
        re.IGNORECASE,
    )),
]

UNCHECKED_BOX = re.compile(r"- \[ \]")
H3_HEADING    = re.compile(r"^###\s+")
H2_OR_H3     = re.compile(r"^#{2,3}\s+(.+)")


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _err(file: str, message: str, line: int | None = None) -> dict:
    return {"file": file, "line": line, "message": message}


def _warn(file: str, message: str, line: int | None = None) -> dict:
    return {"file": file, "line": line, "message": message}


def _read(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="replace")


def _headings_in(text: str) -> set[str]:
    """Return all ## / ### heading texts as lowercase strings."""
    out = set()
    for line in text.splitlines():
        m = H2_OR_H3.match(line)
        if m:
            out.add(m.group(1).strip().lower())
    return out


def _find_cursor_rules(pack_dir: Path) -> Path | None:
    for candidate in CURSOR_RULE_CANDIDATES:
        p = pack_dir / candidate
        if p.exists():
            return p
    return None


# ---------------------------------------------------------------------------
# Individual checks
# ---------------------------------------------------------------------------

def check_required_files(
    pack_dir: Path, errors: list, warnings: list
) -> dict[str, Path]:
    """Verify required files exist. Returns {logical_name: Path} for found files."""
    found: dict[str, Path] = {}

    for name in REQUIRED_FILES:
        p = pack_dir / name
        if p.exists():
            found[name] = p
        else:
            errors.append(_err(name, f"Required file missing: {name}"))

    cursor_path = _find_cursor_rules(pack_dir)
    if cursor_path:
        found["cursor-rules"] = cursor_path
    else:
        errors.append(_err(
            "cursor-rules.mdc",
            "Cursor rules file missing — expected '.cursor/rules' or 'cursor-rules.mdc'",
        ))

    return found


def check_headings(found: dict[str, Path], errors: list, warnings: list) -> None:
    """Verify each file contains its required ## / ### headings."""
    for name, required in REQUIRED_HEADINGS.items():
        if name not in found:
            continue
        present = _headings_in(_read(found[name]))
        for req in required:
            if not any(req in h for h in present):
                errors.append(_err(name, f"Missing required heading: '{req}'"))


def check_banned_content(found: dict[str, Path], errors: list, warnings: list) -> None:
    """Fail on unfilled placeholders, TODO, lorem ipsum, and other banned strings."""
    for name, path in found.items():
        try:
            lines = _read(path).splitlines()
        except OSError:
            continue
        for lineno, line_text in enumerate(lines, 1):
            for pattern, label in BANNED_PATTERNS:
                if pattern.search(line_text):
                    errors.append(_err(name, f"Banned content — {label}", lineno))
                    break  # one error per line is enough


def check_agent_commands(found: dict[str, Path], errors: list, warnings: list) -> None:
    """AGENTS.md must have a build, test, and lint command (tool token required)."""
    if "AGENTS.md" not in found:
        return
    lines = _read(found["AGENTS.md"]).splitlines()
    # Only lines that contain a known shell tool token count as "real commands".
    cmd_lines = [line for line in lines if COMMAND_TOOLS.search(line)]
    for category, pattern in REQUIRED_CMD_CATEGORIES:
        if not any(pattern.search(line) for line in cmd_lines):
            errors.append(_err(
                "AGENTS.md",
                f"## Commands must include a {category} command "
                f"(a line with a shell tool name and the concept of '{category}')",
            ))


def check_file_sizes(found: dict[str, Path], errors: list, warnings: list) -> None:
    """Warn or fail when a file exceeds its line-count threshold."""
    for name, path in found.items():
        key = path.name  # "rules", "cursor-rules.mdc", "AGENTS.md", etc.
        warn_at, fail_at = SIZE_LIMITS.get(key, DEFAULT_SIZE_LIMITS)
        count = len(_read(path).splitlines())
        if count > fail_at:
            errors.append(_err(name, f"File too long: {count} lines (hard limit {fail_at})"))
        elif count > warn_at:
            warnings.append(_warn(name, f"File is long: {count} lines (soft limit {warn_at})"))


def check_tasks_unchecked(found: dict[str, Path], errors: list, warnings: list) -> None:
    """TASKS.md must contain at least one unchecked checkbox."""
    if "TASKS.md" not in found:
        return
    if not UNCHECKED_BOX.search(_read(found["TASKS.md"])):
        errors.append(_err("TASKS.md", "No unchecked task found — add at least one '- [ ]'"))


def check_references_agents(found: dict[str, Path], errors: list, warnings: list) -> None:
    """CLAUDE.md and cursor rules must each reference AGENTS.md."""
    for logical_name in ("CLAUDE.md", "cursor-rules"):
        if logical_name not in found:
            continue
        text = _read(found[logical_name])
        if "AGENTS.md" not in text:
            display = found[logical_name].name
            errors.append(_err(logical_name, f"{display} must contain a reference to AGENTS.md"))


def check_starter_prompt_count(found: dict[str, Path], errors: list, warnings: list) -> None:
    """STARTER_PROMPTS.md must contain 3–5 prompts (each a ### heading)."""
    if "STARTER_PROMPTS.md" not in found:
        return
    lines = _read(found["STARTER_PROMPTS.md"]).splitlines()
    count = sum(1 for line in lines if H3_HEADING.match(line))
    if count < 3:
        errors.append(_err(
            "STARTER_PROMPTS.md",
            f"Too few prompts: {count} '###' heading(s) found, minimum is 3",
        ))
    elif count > 5:
        errors.append(_err(
            "STARTER_PROMPTS.md",
            f"Too many prompts: {count} '###' heading(s) found, maximum is 5",
        ))


# ---------------------------------------------------------------------------
# Runner
# ---------------------------------------------------------------------------

def run_all_checks(pack_dir: Path) -> tuple[list, list]:
    errors: list = []
    warnings: list = []

    found = check_required_files(pack_dir, errors, warnings)
    check_headings(found, errors, warnings)
    check_banned_content(found, errors, warnings)
    check_agent_commands(found, errors, warnings)
    check_file_sizes(found, errors, warnings)
    check_tasks_unchecked(found, errors, warnings)
    check_references_agents(found, errors, warnings)
    check_starter_prompt_count(found, errors, warnings)

    return errors, warnings


# ---------------------------------------------------------------------------
# Output formatters
# ---------------------------------------------------------------------------

def print_human(errors: list, warnings: list, passed: bool) -> None:
    for w in warnings:
        loc = f":{w['line']}" if w["line"] else ""
        print(f"  WARN  {w['file']}{loc}  —  {w['message']}")
    for e in errors:
        loc = f":{e['line']}" if e["line"] else ""
        print(f" ERROR  {e['file']}{loc}  —  {e['message']}")
    if passed:
        suffix = f" ({len(warnings)} warning(s))" if warnings else ""
        print(f"✓ validate_pack passed{suffix}")
    else:
        suffix = f", {len(warnings)} warning(s)" if warnings else ""
        print(f"\n✗ validate_pack failed: {len(errors)} error(s){suffix}")


def print_json_output(errors: list, warnings: list, passed: bool) -> None:
    print(json.dumps({"passed": passed, "errors": errors, "warnings": warnings}, indent=2))


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

def main() -> int:
    parser = argparse.ArgumentParser(
        description="Validate a project-kickoff context pack.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="Exit 0 on pass, 1 on failure.",
    )
    parser.add_argument("project_dir", help="Path to the project directory to validate")
    parser.add_argument("--json", action="store_true", help="Output results as JSON")
    args = parser.parse_args()

    pack_dir = Path(args.project_dir).resolve()
    if not pack_dir.is_dir():
        msg = f"Not a directory: {pack_dir}"
        if args.json:
            print_json_output([_err("", msg)], [], False)
        else:
            print(f"ERROR  {msg}", file=sys.stderr)
        return 1

    errors, warnings = run_all_checks(pack_dir)
    passed = not errors

    if args.json:
        print_json_output(errors, warnings, passed)
    else:
        print_human(errors, warnings, passed)

    return 0 if passed else 1


if __name__ == "__main__":
    sys.exit(main())
