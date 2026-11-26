# PatchBrief Security Boundary

PatchBrief is a local, read-only Git-reporting tool. It does not make network
or LLM calls, modify the target repository, authenticate to a Git host, or
guarantee detection of secrets, vulnerabilities, or policy violations.

Treat its heuristic risk areas and test suggestions as review leads, not proof.
Run it only in repositories you are authorized to inspect, and review reports
before sharing them because changed paths, commit subjects, and diff-derived
text may be sensitive.

Human-readable Markdown output escapes control characters and repository-owned
text before rendering. JSON preserves UTF-8 paths and commit subjects, encoded
by the JSON serializer. The runtime replaces invalid UTF-8 in Git output with
replacement characters. Treat these values as untrusted.
Content-based heuristics inspect at most 1 MiB of tracked diff data. Reports
expose `analysis.diff_truncated` and `analysis.diff_error`, and add a risk note
when the bound is reached or diff inspection fails.

## Repository diff drivers

Diff inspection disables external diff commands and textconv, including inspection
before the first commit. The regression suite verifies this behavior. Git also runs
without optional index writes, filesystem-monitor integration, pagers, or
signature verification. PatchBrief disables fetching missing objects and Git
transport protocols. Missing data may cause inspection to fail.

Use `--isolated-imports` with `KUJO_MODULE_PATH` unset when running an installed
copy against a different checkout. Git clean filters and executable lookup still
fall within the local trust boundary. Use a trusted checkout or a sanitized
snapshot for review.

[Git documents these process options and environment variables.](https://git-scm.com/docs/git)
