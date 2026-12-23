#!/usr/bin/env bash
# render.sh — deferred 1-command 1080p MP4 export.
# Captures 720 deterministic frames (1920x1080 @ 30fps) via headless Chrome,
# muxes public/soundtrack.wav → output/motion-film.mp4.
set -euo pipefail
cd "$(dirname "$0")"

FPS=30
DUR=24
FRAMES=$((FPS * DUR))

# ---- RAM guardrail: warn when the local LLM is hogging memory ----
FREE_MB=$(free -m | awk '/^Mem:/ {print $7}')
echo "free RAM: ${FREE_MB} MB"
if [ "$FREE_MB" -lt 2500 ]; then
  echo "WARNING: low free RAM (${FREE_MB} MB) — is llama-server still running?"
  echo "         Full render may be slow; continuing anyway."
fi

# ---- build + audio ----
if [ ! -d node_modules ]; then
  npm install --silent
fi
npm run build --silent
node scripts/generate-audio.mjs

# ---- serve built app ----
npx vite preview --port 5174 --strictPort >/tmp/kinetic-preview.log 2>&1 &
SERVER_PID=$!
trap 'kill "$SERVER_PID" 2>/dev/null || true' EXIT

# wait for server
for _ in $(seq 1 40); do
  curl -sf http://localhost:5174/ >/dev/null && break
  sleep 0.5
done

# ---- capture frames ----
rm -rf output/frames
STUDIO_URL=http://localhost:5174 node scripts/capture.mjs --full --fps "$FPS" --out output/frames

# ---- mux ----
ffmpeg -y -loglevel error \
  -framerate "$FPS" -i output/frames/f%04d.png \
  -i public/soundtrack.wav \
  -c:v libx264 -crf 18 -pix_fmt yuv420p -preset slow \
  -c:a aac -b:a 192k -shortest \
  -movflags +faststart \
  output/motion-film.mp4

kill "$SERVER_PID" 2>/dev/null || true
trap - EXIT

echo "wrote output/motion-film.mp4 ($(du -h output/motion-film.mp4 | cut -f1))"
ffprobe -v error -show_entries format=duration -of csv=p=0 output/motion-film.mp4