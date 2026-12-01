#!/usr/bin/env bash
# Usage: scripts/stills.sh "frame1,frame2,..." [name]  -> renders PNG frames + contact sheets (5 per row, 2 rows each)
set -euo pipefail
cd "$(dirname "$0")/.."
B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
FR="$1"; NAME="${2:-check}"
rm -rf "out/$NAME" out/${NAME}_sheet*.png; mkdir -p "out/$NAME"
npx remotion render Promo "out/$NAME" --sequence --frames="$FR" --image-format=png --gl=angle --concurrency=4 --browser-executable="$B" --log=error --muted >/dev/null
ffmpeg -hide_banner -loglevel error -y -pattern_type glob -i "out/$NAME/*.png" -vf "scale=324:576,tile=5x2:padding=6:color=white" "out/${NAME}_sheet%d.png"
ls out/${NAME}_sheet*.png
