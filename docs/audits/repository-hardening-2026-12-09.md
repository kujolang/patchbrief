# PatchBrief hardening continuation

Reviewed main at `edd568dea5f6a45f345ea0c44efe889222d0f484` and verified `623c991559ae136f5489b0710f5b4e9c09dddc08`. PatchBrief produces local change summaries and handoffs through bounded, read-only Git calls.

| Finding | Evidence | Action |
| --- | --- | --- |
| Remote names depended on a trailing slash. | A normal HTTPS remote ending in `/repo.git/` yielded the local checkout name. The new regression failed on the baseline. | Strip trailing slashes from the URL after its query and fragment are removed, then keep the existing authority and suffix checks. |

The previous audit covers CLI contracts, bounded subprocesses, path handling, output limits, and generated review evidence. This change keeps report schemas and local remote-name fallback behavior compatible. No timing change was measured.

`kujo check src/git.kujo`, `kujo test`, `KUJO_BIN=/Users/robertdevore/.local/bin/kujo node tests/git-portability.mjs` and `git diff --check` passed. The portability test covers the native VM and interpreter. This verification made no network requests to the fixture remotes.
