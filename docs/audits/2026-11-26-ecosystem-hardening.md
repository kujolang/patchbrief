# PatchBrief hardening, November 26, 2026

Public main started at 92c5cc833730dc427b54a069e9a275bad5969ddc and implementation verification ended at 75a03be0fca0ac611cdef51e07d6edaf3b36cefe. PatchBrief produces local Git summaries, test suggestions, and handoff reports. The production entry point uses Kujo 1.6.0 or newer and native Git. Node drives the portable test fixture. Kennel installs source. This audit covers the CLI, Git and filesystem isolation, parsing, report formats, performance, dependency and package contracts, tests, CI, and maintenance documentation. Network services, persistent application storage, migrations, browser interfaces, and model calls are outside the CLI architecture.

The released v1.0.3 source passed its original Kujo 1.6.0 contract suite and portable Git checks. The expanded fixture detected missing counts when a tracked path was named HEAD. Unborn repositories previously reported zero line totals and analyzed only the index. A working-tree override previously required the runtime's filesystem-write capability to change the process directory.

| Priority | Area | Finding and evidence | Change |
| --- | --- | --- | --- |
| P1 | Local process authority | Git could take optional index locks and read Git configuration for filesystem monitoring, signature verification, and lazy fetches. | Centralized the bounded read-only argv runner. It disables those integrations, pager and color output, transport protocols, external diffs, and text conversion where applicable. |
| P2 | Git correctness | Raw HEAD arguments were ambiguous. The fallback treated unrelated failures as unborn branches, and a failed stat could present zero counts. | Use the resolved revision or the native empty-tree hash for a genuinely unborn branch. Summary and handoff reject incomplete status or stat inspection, and partial diff analysis still reports its own state. |
| P2 | Report accuracy and privacy | Character counts were reported as byte counts. Added lines beginning with two plus signs fell outside the risk scan. A remote URL could expose authority or query metadata as a repository label. | Count UTF-8 bytes within the input ceiling, recognize additions in diff hunks, and use a repository path component with URL parameters removed. |
| P2 | Caller working directory | A missing PATCHBRIEF_CWD emitted runtime diagnostics and broke the JSON error contract. | Check the directory and use it only as the Git child's working directory. Both Git review and directory override work under the read-only capability profile. |
| P3 | Cost and drift | Changed-path deduplication repeatedly scanned the accumulated array. Language and suggestion tables rescanned extensions for every file. Test suggestions advertised an older version. | Use stable native deduplication, pre-size report arrays, resolve extensions directly, and check the suggestions footer in the release version gate. |

## Performance

On Intel macOS with released Kujo 1.6.0 and Git 2.42.0, three independent runs of `kujo run patchbrief.kujo -- summarize --format json` against 650 untracked fixture files had a baseline median of 8,548 ms and an implementation median of 4,431 ms. Baseline samples were 8,490 / 8,548 / 10,264 ms. Implementation samples were 4,431 / 4,087 / 4,527 ms. Both returned the same ordered file-list SHA-256, 57f6bc561fe9252eaca42dcbad6e52d6627d1cc29ab50d2291469726ded2a55a.

The Markdown stat displays at most 200 file rows and retains aggregate totals across the entire tracked delta. Git process output and content analysis retain the 1 MiB ceilings. Build time, peak memory, and token counts were not measured. The tool adds no runtime dependencies.

## Compatibility and trust

Help, commands, options, section names, JSON field types, schemas, and the minimum runtime version retain their existing contracts. Line totals and byte accounting now reflect previously missed data. Existing output fields and failure payloads carry the new diagnostics. PATCHBRIEF_CWD retains its project selection semantics and accepts the same paths. When inspecting another checkout, use the documented isolated-import invocation. Git filters and executable lookup remain part of the trusted local environment, and the runtime decodes non-UTF-8 process output lossily. No other Kujo repository must change to adopt these fixes.

## Verification

- Released Kujo 1.6.0 and 1.8.1 each passed source checks, the complete contract suite, and the real Git portability test in VM and interpreter modes. Fixtures cover literal HEAD, Unicode byte lengths, rename and replacement records, unborn branches, unchanged index contents, remote label handling, working-directory overrides, and broken-index errors.
- Bash version and generated-artifact guards passed. Clean source archives produced summary and handoff JSON accepted by the published schemas.
- The development Kujo 1.10.0 binary passed direct portable Git checks. Its debug compiler writes optimization diagnostics to stderr. Existing shell-based exact-output fixtures merge stderr into stdout, so the development test host was checked with released 1.6.0 for child CLI invocations.
