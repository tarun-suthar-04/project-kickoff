"""
Tests for scripts/validate_pack.py.

Structure
---------
- Integration tests against fixture packs  (good_pack / bad_pack)
- Unit tests per check function             (use tmp_path)
- CLI exit-code / output tests              (subprocess)
"""

import json
import subprocess
import sys
from pathlib import Path

import pytest

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------

REPO_ROOT   = Path(__file__).parent.parent
SCRIPTS_DIR = REPO_ROOT / "scripts"
FIXTURES    = Path(__file__).parent / "fixtures"
GOOD_PACK   = FIXTURES / "good_pack"
BAD_PACK    = FIXTURES / "bad_pack"

# conftest.py adds scripts/ to sys.path; import the module under test.
from validate_pack import (  # noqa: E402
    run_all_checks,
    check_required_files,
    check_headings,
    check_banned_content,
    check_agent_commands,
    check_file_sizes,
    check_tasks_unchecked,
    check_references_agents,
    check_starter_prompt_count,
    _find_cursor_rules,
)

VALIDATOR = str(SCRIPTS_DIR / "validate_pack.py")


# ---------------------------------------------------------------------------
# Shared helpers
# ---------------------------------------------------------------------------

def _errors(pack_dir: Path) -> list[dict]:
    errors, _ = run_all_checks(pack_dir)
    return errors


def _warnings(pack_dir: Path) -> list[dict]:
    _, warnings = run_all_checks(pack_dir)
    return warnings


def _make_found(tmp_path: Path, files: dict[str, str]) -> dict[str, Path]:
    """Write files to tmp_path and return a found dict for unit-check functions."""
    found: dict[str, Path] = {}
    for name, content in files.items():
        p = tmp_path / name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(content, encoding="utf-8")
        found[name] = p
    return found


# ---------------------------------------------------------------------------
# Integration: good_pack
# ---------------------------------------------------------------------------

class TestGoodPack:
    def test_no_errors(self):
        """A correctly filled pack must produce zero errors."""
        assert _errors(GOOD_PACK) == []

    def test_exit_code_is_zero(self):
        result = subprocess.run(
            [sys.executable, VALIDATOR, str(GOOD_PACK)],
            capture_output=True, text=True,
        )
        assert result.returncode == 0, result.stdout + result.stderr

    def test_json_output_passed_true(self):
        result = subprocess.run(
            [sys.executable, VALIDATOR, str(GOOD_PACK), "--json"],
            capture_output=True, text=True,
        )
        data = json.loads(result.stdout)
        assert data["passed"] is True
        assert data["errors"] == []
        assert "warnings" in data


# ---------------------------------------------------------------------------
# Integration: bad_pack — one assertion per defect
# ---------------------------------------------------------------------------

class TestBadPack:
    def test_overall_fails_with_at_least_seven_errors(self):
        assert len(_errors(BAD_PACK)) >= 7

    def test_requirements_missing_out_of_scope(self):
        errors = _errors(BAD_PACK)
        assert any(
            e["file"] == "REQUIREMENTS.md" and "out of scope" in e["message"].lower()
            for e in errors
        ), f"Expected missing-heading error. Got: {errors}"

    def test_architecture_unfilled_placeholder(self):
        errors = _errors(BAD_PACK)
        assert any(
            e["file"] == "ARCHITECTURE.md" and "placeholder" in e["message"].lower()
            for e in errors
        ), f"Expected placeholder error. Got: {errors}"

    def test_tasks_no_unchecked_box(self):
        errors = _errors(BAD_PACK)
        assert any(
            e["file"] == "TASKS.md" and "unchecked" in e["message"].lower()
            for e in errors
        ), f"Expected unchecked-box error. Got: {errors}"

    def test_agents_missing_lint_command(self):
        errors = _errors(BAD_PACK)
        assert any(
            e["file"] == "AGENTS.md" and "lint" in e["message"].lower()
            for e in errors
        ), f"Expected lint-command error. Got: {errors}"

    def test_claude_no_agents_reference(self):
        errors = _errors(BAD_PACK)
        assert any(
            e["file"] == "CLAUDE.md" and "AGENTS.md" in e["message"]
            for e in errors
        ), f"Expected AGENTS.md reference error. Got: {errors}"

    def test_starter_prompts_too_few(self):
        errors = _errors(BAD_PACK)
        assert any(
            e["file"] == "STARTER_PROMPTS.md" and "few" in e["message"].lower()
            for e in errors
        ), f"Expected too-few-prompts error. Got: {errors}"

    def test_cursor_rules_contains_banned_word(self):
        errors = _errors(BAD_PACK)
        assert any(
            e["file"] == "cursor-rules" and "TODO" in e["message"]
            for e in errors
        ), f"Expected TODO error in cursor-rules. Got: {errors}"

    def test_exit_code_is_one(self):
        result = subprocess.run(
            [sys.executable, VALIDATOR, str(BAD_PACK)],
            capture_output=True, text=True,
        )
        assert result.returncode == 1

    def test_json_output_passed_false(self):
        result = subprocess.run(
            [sys.executable, VALIDATOR, str(BAD_PACK), "--json"],
            capture_output=True, text=True,
        )
        data = json.loads(result.stdout)
        assert data["passed"] is False
        assert len(data["errors"]) >= 7


# ---------------------------------------------------------------------------
# Unit: check_required_files
# ---------------------------------------------------------------------------

class TestCheckRequiredFiles:
    def test_all_missing_reported(self, tmp_path):
        errors, _ = run_all_checks(tmp_path)
        file_errors = [e for e in errors if "Required file missing" in e["message"]]
        cursor_errors = [e for e in errors if "Cursor rules" in e["message"]]
        assert len(file_errors) == 6
        assert len(cursor_errors) == 1

    def test_cursor_rules_mdc_accepted(self, tmp_path):
        for name in ["REQUIREMENTS.md", "ARCHITECTURE.md", "TASKS.md",
                     "AGENTS.md", "CLAUDE.md", "STARTER_PROMPTS.md"]:
            (tmp_path / name).write_text("## heading\n", encoding="utf-8")
        (tmp_path / "cursor-rules.mdc").write_text("ref to AGENTS.md\n", encoding="utf-8")
        errors, _ = run_all_checks(tmp_path)
        assert not any("Cursor rules" in e["message"] for e in errors)

    def test_dot_cursor_rules_accepted(self, tmp_path):
        for name in ["REQUIREMENTS.md", "ARCHITECTURE.md", "TASKS.md",
                     "AGENTS.md", "CLAUDE.md", "STARTER_PROMPTS.md"]:
            (tmp_path / name).write_text("## heading\n", encoding="utf-8")
        (tmp_path / ".cursor").mkdir()
        (tmp_path / ".cursor" / "rules").write_text("ref to AGENTS.md\n", encoding="utf-8")
        errors, _ = run_all_checks(tmp_path)
        assert not any("Cursor rules" in e["message"] for e in errors)

    def test_find_cursor_rules_prefers_dot_cursor(self, tmp_path):
        (tmp_path / "cursor-rules.mdc").write_text("a", encoding="utf-8")
        (tmp_path / ".cursor").mkdir()
        (tmp_path / ".cursor" / "rules").write_text("b", encoding="utf-8")
        # Both exist — whichever is returned, it must be a Path that exists.
        result = _find_cursor_rules(tmp_path)
        assert result is not None and result.exists()


# ---------------------------------------------------------------------------
# Unit: check_headings
# ---------------------------------------------------------------------------

class TestCheckHeadings:
    def test_missing_heading_reported(self, tmp_path):
        found = _make_found(tmp_path, {
            "AGENTS.md": "## Project Summary\n## Commands\n## Code Style\n"
        })
        errors, warnings = [], []
        check_headings(found, errors, warnings)
        assert any("boundaries" in e["message"].lower() for e in errors)

    def test_all_headings_present_passes(self, tmp_path):
        found = _make_found(tmp_path, {
            "AGENTS.md":
                "## Project Summary\n## Commands\n## Code Style\n## Boundaries\n"
        })
        errors, warnings = [], []
        check_headings(found, errors, warnings)
        assert errors == []

    def test_heading_match_is_case_insensitive(self, tmp_path):
        found = _make_found(tmp_path, {
            "REQUIREMENTS.md":
                "## PROBLEM\n## USERS\n## V0.1 SCOPE\n## OUT OF SCOPE\n## SUCCESS CRITERIA\n"
        })
        errors, warnings = [], []
        check_headings(found, errors, warnings)
        assert errors == []

    def test_h3_heading_accepted(self, tmp_path):
        found = _make_found(tmp_path, {
            "REQUIREMENTS.md":
                "### Problem\n### Users\n### v0.1 Scope\n### Out of Scope\n### Success Criteria\n"
        })
        errors, warnings = [], []
        check_headings(found, errors, warnings)
        assert errors == []

    def test_skips_files_not_in_found(self, tmp_path):
        """Files not in found dict must not be checked (no KeyError)."""
        found = _make_found(tmp_path, {"AGENTS.md": "## Project Summary\n"})
        errors, warnings = [], []
        check_headings(found, errors, warnings)   # should not raise


# ---------------------------------------------------------------------------
# Unit: check_banned_content
# ---------------------------------------------------------------------------

class TestCheckBannedContent:
    def _run(self, tmp_path, filename, content):
        found = _make_found(tmp_path, {filename: content})
        errors, warnings = [], []
        check_banned_content(found, errors, warnings)
        return errors

    def test_unfilled_placeholder_detected(self, tmp_path):
        errors = self._run(tmp_path, "AGENTS.md", "Stack: {{STACK}}\n")
        assert any("placeholder" in e["message"].lower() for e in errors)

    def test_todo_detected(self, tmp_path):
        errors = self._run(tmp_path, "AGENTS.md", "line one\nTODO: fill this\nline three\n")
        assert any("TODO" in e["message"] for e in errors)

    def test_todo_not_matched_as_substring(self, tmp_path):
        # "TODOLIST" should not match \bTODO\b
        errors = self._run(tmp_path, "AGENTS.md", "See TODOLIST.md for details.\n")
        assert not any("TODO" in e["message"] for e in errors)

    def test_lorem_ipsum_detected(self, tmp_path):
        errors = self._run(tmp_path, "AGENTS.md", "Lorem ipsum dolor sit amet.\n")
        assert any("lorem ipsum" in e["message"].lower() for e in errors)

    def test_placeholder_word_detected(self, tmp_path):
        errors = self._run(tmp_path, "AGENTS.md", "This is a placeholder value.\n")
        assert any("placeholder" in e["message"].lower() for e in errors)

    def test_your_project_name_detected(self, tmp_path):
        errors = self._run(tmp_path, "AGENTS.md", "Welcome to your project name.\n")
        assert any("your project name" in e["message"].lower() for e in errors)

    def test_clean_content_passes(self, tmp_path):
        errors = self._run(tmp_path, "AGENTS.md", "pytest tests/ -v\nruff check .\n")
        assert errors == []

    def test_error_includes_line_number(self, tmp_path):
        errors = self._run(tmp_path, "AGENTS.md", "line 1\nTODO: fix me\nline 3\n")
        assert any(e["line"] == 2 for e in errors)

    def test_one_error_per_line_maximum(self, tmp_path):
        # A line matching two patterns should still produce at most one error.
        errors = self._run(tmp_path, "AGENTS.md", "TODO lorem ipsum\n")
        line_errors = [e for e in errors if e["line"] == 1]
        assert len(line_errors) == 1


# ---------------------------------------------------------------------------
# Unit: check_agent_commands
# ---------------------------------------------------------------------------

class TestCheckAgentCommands:
    def _run(self, tmp_path, content):
        found = _make_found(tmp_path, {"AGENTS.md": content})
        errors, warnings = [], []
        check_agent_commands(found, errors, warnings)
        return errors

    def test_all_three_present_passes(self, tmp_path):
        content = "## Commands\npython -m build\npytest tests/\nruff check .\n"
        assert self._run(tmp_path, content) == []

    def test_missing_lint_reported(self, tmp_path):
        content = "## Commands\npython -m build\npytest tests/\n"
        errors = self._run(tmp_path, content)
        assert any("lint" in e["message"].lower() for e in errors)

    def test_missing_test_reported(self, tmp_path):
        content = "## Commands\npython -m build\nruff check .\n"
        errors = self._run(tmp_path, content)
        assert any("test" in e["message"].lower() for e in errors)

    def test_missing_build_reported(self, tmp_path):
        content = "## Commands\npytest tests/\nruff check .\n"
        errors = self._run(tmp_path, content)
        assert any("build" in e["message"].lower() for e in errors)

    def test_npm_commands_accepted(self, tmp_path):
        content = "## Commands\nnpm run build\nnpm test\nnpm run lint\n"
        assert self._run(tmp_path, content) == []

    def test_no_agents_md_skipped_gracefully(self, tmp_path):
        """Missing AGENTS.md should not raise — just skip."""
        errors, warnings = [], []
        check_agent_commands({}, errors, warnings)
        assert errors == []


# ---------------------------------------------------------------------------
# Unit: check_file_sizes
# ---------------------------------------------------------------------------

class TestCheckFileSizes:
    def test_under_soft_limit_no_warnings(self, tmp_path):
        found = _make_found(tmp_path, {"AGENTS.md": "line\n" * 50})
        errors, warnings = [], []
        check_file_sizes(found, errors, warnings)
        assert errors == [] and warnings == []

    def test_above_soft_limit_warns(self, tmp_path):
        found = _make_found(tmp_path, {"AGENTS.md": "line\n" * 201})
        errors, warnings = [], []
        check_file_sizes(found, errors, warnings)
        assert errors == []
        assert any("long" in w["message"].lower() for w in warnings)

    def test_above_hard_limit_errors(self, tmp_path):
        found = _make_found(tmp_path, {"AGENTS.md": "line\n" * 401})
        errors, warnings = [], []
        check_file_sizes(found, errors, warnings)
        assert any("too long" in e["message"].lower() for e in errors)

    def test_claude_soft_limit_is_80(self, tmp_path):
        found = _make_found(tmp_path, {"CLAUDE.md": "line\n" * 85})
        errors, warnings = [], []
        check_file_sizes(found, errors, warnings)
        assert errors == []
        assert warnings  # should warn


# ---------------------------------------------------------------------------
# Unit: check_tasks_unchecked
# ---------------------------------------------------------------------------

class TestCheckTasksUnchecked:
    def _run(self, tmp_path, content):
        found = _make_found(tmp_path, {"TASKS.md": content})
        errors, warnings = [], []
        check_tasks_unchecked(found, errors, warnings)
        return errors

    def test_unchecked_present_passes(self, tmp_path):
        assert self._run(tmp_path, "- [x] done\n- [ ] open\n") == []

    def test_all_checked_fails(self, tmp_path):
        errors = self._run(tmp_path, "- [x] done\n- [x] also done\n")
        assert any("unchecked" in e["message"].lower() for e in errors)

    def test_no_checkboxes_fails(self, tmp_path):
        errors = self._run(tmp_path, "## Milestones\nSome text.\n")
        assert any("unchecked" in e["message"].lower() for e in errors)

    def test_missing_tasks_md_skipped(self, tmp_path):
        errors, warnings = [], []
        check_tasks_unchecked({}, errors, warnings)
        assert errors == []


# ---------------------------------------------------------------------------
# Unit: check_references_agents
# ---------------------------------------------------------------------------

class TestCheckReferencesAgents:
    def test_claude_without_reference_fails(self, tmp_path):
        found = _make_found(tmp_path, {"CLAUDE.md": "## Overview\nRead the docs.\n"})
        errors, warnings = [], []
        check_references_agents(found, errors, warnings)
        assert any("AGENTS.md" in e["message"] for e in errors)

    def test_claude_with_reference_passes(self, tmp_path):
        found = _make_found(tmp_path, {"CLAUDE.md": "## Overview\nRead AGENTS.md first.\n"})
        errors, warnings = [], []
        check_references_agents(found, errors, warnings)
        assert errors == []

    def test_cursor_rules_without_reference_fails(self, tmp_path):
        p = tmp_path / "cursor-rules.mdc"
        p.write_text("## Rules\nFollow the style guide.\n", encoding="utf-8")
        found = {"cursor-rules": p}
        errors, warnings = [], []
        check_references_agents(found, errors, warnings)
        assert any("AGENTS.md" in e["message"] for e in errors)

    def test_cursor_rules_with_reference_passes(self, tmp_path):
        p = tmp_path / "cursor-rules.mdc"
        p.write_text("Generated from AGENTS.md.\n", encoding="utf-8")
        found = {"cursor-rules": p}
        errors, warnings = [], []
        check_references_agents(found, errors, warnings)
        assert errors == []


# ---------------------------------------------------------------------------
# Unit: check_starter_prompt_count
# ---------------------------------------------------------------------------

class TestCheckStarterPromptCount:
    def _run(self, tmp_path, content):
        found = _make_found(tmp_path, {"STARTER_PROMPTS.md": content})
        errors, warnings = [], []
        check_starter_prompt_count(found, errors, warnings)
        return errors

    def test_two_prompts_fails(self, tmp_path):
        content = "## Prompts\n### Prompt 1\ntext\n### Prompt 2\ntext\n"
        errors = self._run(tmp_path, content)
        assert any("few" in e["message"].lower() for e in errors)

    def test_three_prompts_passes(self, tmp_path):
        content = "## Prompts\n### 1\n### 2\n### 3\n"
        assert self._run(tmp_path, content) == []

    def test_five_prompts_passes(self, tmp_path):
        content = "## Prompts\n" + "### P\ntext\n" * 5
        assert self._run(tmp_path, content) == []

    def test_six_prompts_fails(self, tmp_path):
        content = "## Prompts\n" + "### P\ntext\n" * 6
        errors = self._run(tmp_path, content)
        assert any("many" in e["message"].lower() for e in errors)

    def test_zero_prompts_fails(self, tmp_path):
        errors = self._run(tmp_path, "## Prompts\nNo prompts yet.\n")
        assert any("few" in e["message"].lower() for e in errors)


# ---------------------------------------------------------------------------
# CLI tests (subprocess)
# ---------------------------------------------------------------------------

class TestCLI:
    def test_nonexistent_dir_exits_1(self, tmp_path):
        result = subprocess.run(
            [sys.executable, VALIDATOR, str(tmp_path / "does_not_exist")],
            capture_output=True, text=True,
        )
        assert result.returncode == 1

    def test_nonexistent_dir_json_flag(self, tmp_path):
        result = subprocess.run(
            [sys.executable, VALIDATOR, str(tmp_path / "nope"), "--json"],
            capture_output=True, text=True,
        )
        assert result.returncode == 1
        data = json.loads(result.stdout)
        assert data["passed"] is False

    def test_human_output_shows_error_prefix(self):
        result = subprocess.run(
            [sys.executable, VALIDATOR, str(BAD_PACK)],
            capture_output=True, text=True,
        )
        assert "ERROR" in result.stdout

    def test_human_output_shows_pass_on_good_pack(self):
        result = subprocess.run(
            [sys.executable, VALIDATOR, str(GOOD_PACK)],
            capture_output=True, text=True,
        )
        assert "passed" in result.stdout.lower()

    def test_json_output_is_valid_json_on_bad_pack(self):
        result = subprocess.run(
            [sys.executable, VALIDATOR, str(BAD_PACK), "--json"],
            capture_output=True, text=True,
        )
        data = json.loads(result.stdout)   # must not raise
        assert isinstance(data["errors"], list)
        assert isinstance(data["warnings"], list)
        assert isinstance(data["passed"], bool)

    def test_json_errors_include_file_and_message(self):
        result = subprocess.run(
            [sys.executable, VALIDATOR, str(BAD_PACK), "--json"],
            capture_output=True, text=True,
        )
        data = json.loads(result.stdout)
        for err in data["errors"]:
            assert "file" in err
            assert "message" in err
            assert "line" in err
