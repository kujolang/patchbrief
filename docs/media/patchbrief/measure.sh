#!/bin/bash
# Replay one historical patch with deliberately mixed Git states.
set -euo pipefail
cd "$(dirname "$0")/../../.."
app="$PWD/patchbrief.kujo"
tmp=$(mktemp -d)
trap 'find "$tmp" -depth -delete' EXIT
unset KUJO_MODULE_PATH
mkdir "$tmp/patchbrief"
git archive 20eee97^ | tar -x -C "$tmp/patchbrief"
git -C "$tmp/patchbrief" init -q -b demo
git -C "$tmp/patchbrief" add -f src/git.kujo tests/git-portability.mjs
git -C "$tmp/patchbrief" add .
git -C "$tmp/patchbrief" -c user.name=Demo -c user.email=demo@example.invalid commit -qm base
git archive 20eee97 src/git.kujo tests/git-portability.mjs docs/audits/git-remote-name-portability.md | tar -x -C "$tmp/patchbrief"
cd "$tmp/patchbrief"
git add src/git.kujo
echo "git status --short"
git status --short
echo "git diff --name-only"
git diff --name-only
echo "patchbrief handoff"
kujo run "$app" --isolated-imports -- handoff | sed -E 's@[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9:]+Z@<timestamp>@g;s@^- [0-9a-f]+ base$@- <commit> base@'
