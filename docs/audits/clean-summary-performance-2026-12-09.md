# PatchBrief clean-summary performance

Compared main at 5e3a39b57653e88ae992b3bad07d2dcc86585c11 with implementation 164c42beb873036800d2de08d5ead24e5eea2baf. PatchBrief inspects a local Git working tree and emits heuristic Markdown or JSON review evidence.

| Finding | Evidence | Resolution |
| --- | --- | --- |
| P2, avoidable Git processes | A clean Markdown summary resolved the diff base and launched a full bounded patch read after the file list and stat already established a clean tree. | Return the existing clean report before requesting content analysis. |

On an isolated clean Git repo with a single empty commit, ten paired samples on macOS Intel and Kujo 1.10.0 measured the full CLI invocation with two warmups. The baseline was 291–340 ms with a 321 ms median. The candidate was 249–268 ms with a 262 ms median, 18.4% lower. Git Trace2 recorded nine starts before and seven after in every sample. All reports were byte-identical. Retained samples are in the workspace performance evidence directory. Memory and token usage were unmeasured.

The Markdown report, CLI status and cross-platform Git arguments are preserved. Dirty-worktree Markdown still performs bounded content analysis. The JSON and handoff paths retain their existing error and truncation evidence. Repository admission, Git read-only policies, dependency pins, and downstream schemas are preserved.

Verified with `kujo test` before and after, `kujo check` over the entry point and source/test modules, release version sync, and `KUJO_BIN=<published Kujo 1.8.1 executable> node tests/git-portability.mjs`. The portability suite passed offline on both VM and interpreter.
