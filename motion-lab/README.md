# KINETIC // ZERO

**Autonomous Spatial Motion Engine** — a 24 s, 1920×1080 @ 30 fps motion-graphics
launch film. Swiss-kinetic cyber-minimal: ink `#0a0b0d`, paper `#f2f0ea`,
signal `#e8ff3c`, ember `#ff5c29`, steel `#8b93a1`. No purple gradients, no
stock footage, no downloaded assets — everything (type, geometry, audio) is
generated deterministically from code.

## Stack

Vite + GSAP 3 + Canvas2D/SVG/DOM on a single paused master timeline, captured
frame-exactly by headless Chrome (puppeteer-core, system Chrome) and muxed by
FFmpeg. See `PLAN.md` for the framework bake-off and the 5-scene storyboard.

| Scene | Window | Content |
|---|---|---|
| S1 | 0–5 s | Cold open: crosshair grid, slam-cut title, type choreography |
| S2 | 5–11 s | Procedural hero: seeded 520-node particle field + wireframe icosahedron, beat-synced pulse rings |
| S3 | 12.5–19 s | Dashboard bento: latency spline, load gauge, frame counter, pipeline spec |
| S4 | 19–22 s | Kinetic type transition / wipe |
| S5 | 22–24 s | Lockup + end card |

Audio: `scripts/generate-audio.mjs` — pure Node DSP (no samples) → 24.0 s
stereo 48 kHz PCM WAV (`public/soundtrack.wav`).

## Commands

```bash
npm install          # once
npm run dev          # interactive studio: play/pause, scrubber, scene jumps,
                     # timecode, audio toggle
npm run build        # production build to dist/
npm run preview      # serve dist/ on :5174
npm run audio        # regenerate public/soundtrack.wav
npm run snapshots    # keyframe PNGs (default t=2.5,8.5,14.5)
./render.sh          # deferred 1-command export → output/motion-film.mp4
                     #   720 frames, libx264 -crf 18 -pix_fmt yuv420p + AAC 192k
```

Chrome-free chrome capture mode: append `?render=1&t=<seconds>` to the URL to
hide studio chrome and seek the master timeline to an exact frame.

## Layout

```
src/main.js            engine: master clock, scene registry, studio UI, seek API
src/scenes/s1..s5.js   one module per scene (DOM builders + GSAP + canvas painters)
src/lib/dom.js         splitChars, mulberry32, clamp01, lerp, ease
scripts/generate-audio.mjs   procedural soundtrack DSP
scripts/capture.mjs    headless-Chrome frame capture (--full for 720 frames)
render.sh              build + capture + ffmpeg mux, one command
```

Determinism: every visual is a pure function of `t`; `window.__seekTo(t)`
pauses the GSAP master timeline and re-renders canvas/SVG state, so captured
frames and preview frames are identical.