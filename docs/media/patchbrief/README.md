# PatchBrief · Three files. One handoff.

[Watch the 30-second film](PatchBrief.mp4) · [Transcript](transcript.txt) · [Captions](captions.srt) · [Try PatchBrief](../../../README.md#quick-start)

## Why did Git list one file?

We replayed [patch 20eee97](https://github.com/kujolang/patchbrief/commit/20eee97) in a temporary repository. The file contents came from the real commit. We chose the staging states for the demonstration.

| File | State | Plain git diff --name-only | PatchBrief handoff |
| --- | --- | --- | --- |
| tests/git-portability.mjs | Unstaged | Listed | Listed |
| src/git.kujo | Staged | | Listed |
| docs/audits/git-remote-name-portability.md | Untracked | | Listed |

Plain `git diff --name-only` compares tracked working files with the index. It correctly showed the one unstaged edit. `git status --short` showed all three paths. PatchBrief 1.0.4 put the three paths, a reviewer checklist and follow-up commands in a Markdown note. The line counts in the note cover tracked changes only. The checklist provides prompts for a reviewer and does not certify test results.

Use `patchbrief handoff` with the command installed, or run the source entry point from the repository you want to inspect.

```sh
kujo run /path/to/patchbrief/patchbrief.kujo --isolated-imports -- handoff
```

Run `bash measure.sh` from this directory in a checkout with the commit and its parent. It uses Git, tar and Kujo. It removes the temporary repository on exit and normalizes the timestamp and temporary base commit ID. Compare with [the recorded output](proof.txt).

## Production

The opening shows the three files, then isolates the path in the plain diff. Three strips of type align on one sheet in the original Bloodshot animation. The checklist and suggested commands come from proof.txt. The [dither artwork](https://kujolang.ai/assets/images/ecosystem/patchbrief-diff-handoff.webp), complete K and Departure Mono come from Kujo’s website.

Use Node 26 and FFmpeg. Run `npm ci` and `bash render.sh preview` for stills. The included print.mp4 and print.flac are built from patchbrief.blood with Bloodshot a08a238. To regenerate them, set BLOODSHOT to an isolated configured checkout and run `bash bloodshot.sh`.

Sound supplied the instrumental. The music ducks under eight ElevenLabs v4 Siren cues. Copy script.json to voice.json and reuse cached takes. Generating new takes via `node narrate.mjs --allow-tts` requires permission and credits. Keep raw takes and credentials local. Run `bash render.sh` for the master and `node check.mjs` to replay the comparison and validate the export and subtitles.
