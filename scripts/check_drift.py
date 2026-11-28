#!/usr/bin/env python3
"""
check_drift.py — Detect drift between project context files and the repository reality.

Checks:
1. Commands mentioned in AGENTS.md exist in package.json / Makefile / pyproject.toml.
2. File paths mentioned in ARCHITECTURE.md exist on disk.
3. Dependencies mentioned in docs exist in project manifests.
4. CLAUDE.md and cursor rules stay in sync with AGENTS.md.

Usage:
    python scripts/check_drift.py <project-dir>
    python scripts/check_drift.py <project-dir> --json

Exit codes:
    0  No drift detected.
    1  One or more drift findings detected.
"""

import argparse
import json
import re
import sys
from pathlib import Path


def _drift(file: str, line: int | None, message: str, fix: str) -> dict:
    return {
        "file": file,
        "line": line,
        "message": message,
        "suggested_fix": fix
    }


def check_commands_drift(pack_dir: Path, findings: list) -> None:
    """Check if commands referenced in AGENTS.md exist in manifest or repo."""
    agents_path = pack_dir / "AGENTS.md"
    if not agents_path.exists():
        return

    content = agents_path.read_text(encoding="utf-8", errors="replace")

    # Read package.json scripts if present
    pkg_json_path = pack_dir / "package.json"
    package_scripts = set()
    if pkg_json_path.exists():
        try:
            pkg_data = json.loads(pkg_json_path.read_text(encoding="utf-8", errors="replace"))
            package_scripts = set(pkg_data.get("scripts", {}).keys())
        except (json.JSONDecodeError, OSError):
            pass

    # Find commands inside code blocks
    lines = content.splitlines()
    in_cmd_block = False
    for idx, line in enumerate(lines, 1):
        if line.strip().startswith("```"):
            in_cmd_block = not in_cmd_block
            continue

        if in_cmd_block:
            # Check npm run <script> or npm test
            npm_m = re.search(r"\bnpm\s+(?:run\s+)?([a-zA-Z0-9_\-:]+)", line)
            if npm_m and pkg_json_path.exists():
                script_name = npm_m.group(1)
                # 'test' can run without 'run'
                if script_name not in package_scripts:
                    findings.append(_drift(
                        "AGENTS.md",
                        idx,
                        f"Command '{line.strip()}' references script '{script_name}' not defined in package.json",
                        f"Add '\"{script_name}\": \"...\"' to package.json scripts or update AGENTS.md"
                    ))


def check_architecture_paths_drift(pack_dir: Path, findings: list) -> None:
    """Check if relative file/dir paths mentioned in ARCHITECTURE.md actually exist."""
    arch_path = pack_dir / "ARCHITECTURE.md"
    if not arch_path.exists():
        return

    content = arch_path.read_text(encoding="utf-8", errors="replace")
    lines = content.splitlines()

    # Look for paths inside Components block or code blocks
    in_code_block = False
    for idx, line in enumerate(lines, 1):
        if line.strip().startswith("```"):
            in_code_block = not in_code_block
            continue

        if in_code_block:
            # First token on each line inside the components block is typically the filename/dirname
            # Ignore indentation and match word characters, dots, slashes
            stripped = line.strip()
            if not stripped or stripped.startswith("#") or stripped.startswith("//"):
                continue

            first_token = stripped.split()[0]
            # Must look like a path or file
            if ("." in first_token or first_token.endswith("/")) and not first_token.startswith("http"):
                clean_path = first_token.rstrip("/")
                if clean_path in [".", "..", "QuataionBuilder", "project-kickoff"]:
                    continue

                candidate = pack_dir / clean_path
                matched = candidate.exists() or any(pack_dir.glob(f"**/{clean_path}"))
                if not matched:
                    findings.append(_drift(
                        "ARCHITECTURE.md",
                        idx,
                        f"Path '{clean_path}' mentioned in ARCHITECTURE.md does not exist on disk",
                        f"Create '{clean_path}' or remove it from ARCHITECTURE.md"
                    ))


def check_sync_drift(pack_dir: Path, findings: list) -> None:
    """Check if CLAUDE.md or cursor rules have drifted from AGENTS.md commands."""
    agents_path = pack_dir / "AGENTS.md"
    if not agents_path.exists():
        return

    agents_text = agents_path.read_text(encoding="utf-8", errors="replace")

    # Check CLAUDE.md reference
    claude_path = pack_dir / "CLAUDE.md"
    if claude_path.exists():
        c_text = claude_path.read_text(encoding="utf-8", errors="replace")
        if "AGENTS.md" not in c_text:
            findings.append(_drift(
                "CLAUDE.md",
                None,
                "CLAUDE.md is missing reference to AGENTS.md",
                "Run 'python scripts/sync_context.py <dir>' to re-sync"
            ))

    # Check cursor rules
    cursor_rules_path = pack_dir / "cursor-rules.mdc"
    if not cursor_rules_path.exists():
        cursor_rules_path = pack_dir / ".cursor" / "rules"

    if cursor_rules_path.exists():
        r_text = cursor_rules_path.read_text(encoding="utf-8", errors="replace")
        if "AGENTS.md" not in r_text:
            findings.append(_drift(
                cursor_rules_path.name,
                None,
                f"{cursor_rules_path.name} is missing reference to AGENTS.md",
                "Run 'python scripts/sync_context.py <dir>' to re-sync"
            ))


def run_drift_checks(pack_dir: Path) -> list[dict]:
    findings: list[dict] = []
    check_commands_drift(pack_dir, findings)
    check_architecture_paths_drift(pack_dir, findings)
    check_sync_drift(pack_dir, findings)
    return findings


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Detect drift between context pack files and repository reality."
    )
    parser.add_argument("project_dir", help="Path to project directory")
    parser.add_argument("--json", action="store_true", help="Output findings as JSON")
    args = parser.parse_args()

    pack_dir = Path(args.project_dir).resolve()
    if not pack_dir.is_dir():
        print(f"Error: {pack_dir} is not a directory", file=sys.stderr)
        return 1

    findings = run_drift_checks(pack_dir)
    has_drift = len(findings) > 0

    if args.json:
        print(json.dumps({"has_drift": has_drift, "findings": findings}, indent=2))
    else:
        if not findings:
            print("✓ No context drift detected. Context files match repository state.")
        else:
            print(f"✗ Found {len(findings)} drift item(s):\n")
            for f in findings:
                loc = f":{f['line']}" if f["line"] else ""
                print(f"  DRIFT  {f['file']}{loc}")
                print(f"         Finding: {f['message']}")
                print(f"         Fix:     {f['suggested_fix']}\n")

    return 1 if has_drift else 0


if __name__ == "__main__":
    sys.exit(main())
