#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
: "${BLOODSHOT:?Set BLOODSHOT to a configured Bloodshot checkout}"
cp patchbrief.blood "$BLOODSHOT/src/examples/flagship/"
(cd "$BLOODSHOT" && ./scripts/bloodshot verify patchbrief && ./scripts/bloodshot render patchbrief target/patchbrief.mp4 --no-audio)
cp "$BLOODSHOT/target/patchbrief.mp4" print.mp4
ffmpeg -v error -y -i "$BLOODSHOT/target/patchbrief.wav" -c:a flac print.flac
