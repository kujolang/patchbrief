# PatchBrief

[![Version](https://img.shields.io/badge/version-1.0.3-black)](https://github.com/kujolang/patchbrief/releases/tag/v1.0.3)
[![License](https://img.shields.io/badge/license-MIT-lightgrey)](LICENSE)
[![built with Kujo](https://img.shields.io/badge/built%20with-Kujo-white.svg)](https://github.com/kujolang/kujo)

A local developer tool that inspects repository working-tree changes and generates structured implementation briefs. Built in [Kujo](https://github.com/kujolang/kujo) as an ecosystem dogfood showcase.

## Quick Start

```bash
kujo run patchbrief.kujo -- summarize
```

When there are no uncommitted changes, the output starts like this:

```md
# PatchBrief Summary

**Repo:** patchbrief
**Branch:** main

No uncommitted changes detected.
```

Note: use `--` before PatchBrief arguments so Kujo does not parse tool flags as runtime flags.
PatchBrief treats `help` and `version` as commands; `--help` and `--version`
are not standalone aliases and will fall back to the command-order guidance.

PatchBrief reports staged, unstaged, and untracked files. Line counts come from Git's tracked diff stat, while untracked files are still listed and counted as changed files so a review handoff does not accidentally look clean. Content-based heuristics inspect a bounded 1 MiB tracked diff and disclose truncation in Markdown risk notes and JSON `analysis` metadata. Git lists up to 200 rows in the Markdown diff stat and still totals all tracked changes.

Common follow-up commands:

```bash
kujo run patchbrief.kujo -- summarize --format json --pretty
kujo run patchbrief.kujo -- suggest-tests
kujo run patchbrief.kujo -- handoff
```

## Commands

| Command | Description |
|---------|-------------|
| `summarize` | Generate a Markdown or JSON summary of the current git diff |
| `suggest-tests` | Suggest test commands based on changed files |
| `handoff` | Generate a structured handoff note for reviewers or agents |
| `version` | Print version information |
| `help` | Print usage information |

## Options

| Option | Description |
|--------|-------------|
| `--format markdown\|json` | Output format (default: markdown) |
| `--pretty` | Pretty-print JSON output when `--format json` is used |

## Requirements

- Kujo 1.6.0 or newer (`kujo` binary)
- Git (on PATH)
- Run inside a git repository

Git inspection uses bounded argv-based processes without a shell. Filenames are
passed as data, and incomplete process output is treated as an inspection failure.
Handoff timestamps use the native UTC clock.

When invoking an installed copy from another checkout, leave
`KUJO_MODULE_PATH` unset and load modules from the installed source:

```bash
kujo run /path/to/patchbrief/patchbrief.kujo --isolated-imports -- summarize
```

## Running Tests

```bash
kujo test
```

If `kujo` is not on `PATH`, use the local runtime directly:

```bash
/path/to/kujo/target/release/kujo test
```

## Agent and Contributor Notes

Prioritize copyable examples over tests: examples should model the most token-efficient idioms we want agents to imitate.

Canonical examples live in this README and the static help output in `patchbrief.kujo`. Tests in `tests/` are contract checks, not example style guides. The repo currently has no tracked fixtures, generated outputs, legacy demos, or expected-fail examples.

When sweeping for readability, exclude generated or bulk paths unless a task explicitly targets them. Use the package exclusions as the default search hygiene list: `.git`, `kennel_packages`, `dist`, `build`, `node_modules`, and `.dogfood`.

Keep CLI output byte-stable when refactoring report emitters. Add or update exact-output tests before changing copyable help text, command syntax, JSON shape, or Markdown section names.

Use the shared output helpers in `src/common.kujo` (`print_lines`, `print_prefixed_lines`, `print_prefixed_or_fallback`, `print_wrapped_lines`, `print_markdown_section`, `print_markdown_paragraph`, `print_fenced`, and `print_not_git_repo_error`) before adding repeated `print(...)` blocks.

## Project Structure

```
patchbrief.kujo          # Main entrypoint
src/
  common.kujo            # Shared utilities (arg parsing, string helpers)
  git.kujo               # Git command wrappers
  summarize.kujo         # Diff analysis and summary generation
  suggest_tests.kujo     # Test suggestion logic
  handoff.kujo           # Handoff note generation
tests/
  patchbrief_tests.kujo  # Test suite
patchbrief.spec.yml      # Spec file (task definition)
kujo.toml               # Kujo project config
kennel.toml             # Kennel package manifest
docs/                   # Maintainer review notes and hardening backlogs
.dogfood/               # Ignored generated ecosystem dogfood reports
```

## Status

PatchBrief 1.0.3 is stable for local rule-based review briefs, with passing contract tests and intentionally small scope. It is not a hosted review service or an enterprise policy engine.

The current JSON shapes are documented by
[schemas/patchbrief-summary.schema.json](schemas/patchbrief-summary.schema.json)
and [schemas/patchbrief-handoff.schema.json](schemas/patchbrief-handoff.schema.json).
This is the compatibility baseline for the `1.x` line; consumers
should ignore unknown future fields. See [docs/security.md](docs/security.md)
for local-data and heuristic-analysis boundaries.

## License

MIT
