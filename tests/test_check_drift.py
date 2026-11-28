"""
Tests for scripts/check_drift.py and sync_context.py.
"""

import json
import subprocess
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).parent.parent
SCRIPTS_DIR = REPO_ROOT / "scripts"
DRIFT_CHECKER = str(SCRIPTS_DIR / "check_drift.py")
SYNC_TOOL = str(SCRIPTS_DIR / "sync_context.py")

# Ensure scripts can be imported
sys.path.insert(0, str(SCRIPTS_DIR))
from check_drift import run_drift_checks  # noqa: E402
from sync_context import sync_project_context  # noqa: E402


class TestCheckDrift:
    def test_clean_pack_has_no_drift(self, tmp_path):
        # Create minimal valid repo and context files
        (tmp_path / "package.json").write_text(json.dumps({
            "name": "sample",
            "scripts": {
                "test": "node --test",
                "build": "echo build"
            }
        }))
        (tmp_path / "app.js").write_text("console.log('hello');")

        (tmp_path / "AGENTS.md").write_text("""# AGENTS.md — Sample
## Commands
```sh
# Build
npm run build
# Test
npm test
```
""")
        (tmp_path / "CLAUDE.md").write_text("## Overview\nSee AGENTS.md first.\n")
        (tmp_path / "cursor-rules.mdc").write_text("See AGENTS.md.\n")
        (tmp_path / "ARCHITECTURE.md").write_text("""## Components
```
  app.js
```
""")

        findings = run_drift_checks(tmp_path)
        assert findings == []

    def test_missing_script_in_package_json_detected(self, tmp_path):
        (tmp_path / "package.json").write_text(json.dumps({"scripts": {"test": "node --test"}}))
        (tmp_path / "AGENTS.md").write_text("""# AGENTS.md
## Commands
```sh
npm run lint
```
""")
        findings = run_drift_checks(tmp_path)
        assert any("lint" in f["message"] for f in findings)

    def test_missing_path_in_architecture_detected(self, tmp_path):
        (tmp_path / "ARCHITECTURE.md").write_text("""## Components
```
  non_existent_module.js
```
""")
        findings = run_drift_checks(tmp_path)
        assert any("non_existent_module.js" in f["message"] for f in findings)


class TestSyncContext:
    def test_generates_claude_and_cursor_rules_from_agents(self, tmp_path):
        agents_content = """# AGENTS.md — Demo App
## Project Summary
A demo project.
**Stack:** React + Vite

## Commands
```sh
# Build
npm run build

# Test
npm test

# Lint
npm run lint
```

## Code Style
Use strict TypeScript.

## Boundaries
Do not alter configuration files.
"""
        (tmp_path / "AGENTS.md").write_text(agents_content, encoding="utf-8")

        success, msgs = sync_project_context(tmp_path)
        assert success is True

        claude_path = tmp_path / "CLAUDE.md"
        cursor_path = tmp_path / "cursor-rules.mdc"

        assert claude_path.exists()
        assert cursor_path.exists()

        claude_text = claude_path.read_text(encoding="utf-8")
        assert "AGENTS.md" in claude_text
        assert "Demo App" in claude_text

        cursor_text = cursor_path.read_text(encoding="utf-8")
        assert "React + Vite" in cursor_text
        assert "npm test" in cursor_text
        assert "AGENTS.md" in cursor_text
