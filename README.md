# Qwen4 Showcase — AETHERIA × KINETIC // ZERO

A unified showcase of two frontend benchmarks built end to end with a local
**Qwen4-35B-A3B** model:

1. **AETHERIA — Spatial Kinetic Studio** (repo root): an editorial dark-luxury
   3D WebGL website, deployed to GitHub Pages.
2. **KINETIC // ZERO** ([`motion-lab/`](motion-lab/)): a deterministic 24.0 s,
   1920×1080 @ 30 fps motion-graphics film rendered to MP4 — embedded in the
   website's **Motion Reel** section so visitors can watch and scrub it in the
   browser.

## AETHERIA — 3D WebGL frontend

### Stack

- **Vite + React 19 + TypeScript** — zero-error `tsc --noEmit` + production build
- **Tailwind CSS** — obsidian `#06070B` / bone `#F4F1EA` / gold `#E6B86A` / cyan `#38BDF8`
- **three.js + @react-three/fiber v9 + @react-three/drei v10** — all models 100% procedural (zero external `.glb` URLs)
- **GSAP + ScrollTrigger** — split-word kinetic reveals, scroll-scrubbed transitions, magnetic micro-interactions, all cleaned via `gsap.context()` and `prefers-reduced-motion` aware

### Sections

1. **Hero centerpiece (`QuantumGyroCore`)** — articulated multi-ring metallic gyroscope, iridescent faceted icosahedron core, orbiting kinetic satellites, 900-point volumetric particle field, mouse-reactive parallax and scroll-linked rotation choreography, live telemetry/FPS HUD.
2. **Interactive Model Lab** — switchable live WebGL stage with three procedural artworks (Kinetic Torus Sculpture, Helix Architecture Tower, custom-GLSL Holographic Wave Terrain), OrbitControls, wireframe toggle, lighting mood presets (Obsidian Gold / Cyber Cyan / Solar Flare) and a rotation speed slider. DPR capped `[1,2]`, graceful WebGL fallback boundary.
3. **Motion Reel** — a 16:9 HTML5 player for the rendered KINETIC // ZERO film (`public/media/kinetic-zero.mp4`, poster `public/media/kinetic-zero-poster.png`) with scene-jump chips (S1 Cold Open → S5 Lockup), metadata badges, an MP4 download and a link to the `motion-lab/` source.
4. **Capabilities grid** with staggered ScrollTrigger cards and animated SVG kinetic diagrams.
5. **Process rail** with scroll-driven animated counters, plus an editorial footer with magnetic back-to-top.

### Develop

```bash
npm install
npm run dev      # local dev server
npm run build    # tsc --noEmit + vite build (copies public/media/ → dist/media/)
npm run preview  # serve dist/
```

`vite.config.ts` uses `base: "./"`, so the site and its media resolve under the
GitHub Pages project path. `.github/workflows/deploy.yml` builds and deploys on
every push to `main`.

## KINETIC // ZERO — motion-lab/

A 24 s Swiss-kinetic launch film: Vite + GSAP 3 + Canvas2D/SVG/DOM on a single
paused master timeline, captured frame-exactly by headless Chrome
(puppeteer-core) and muxed by FFmpeg with a procedurally synthesized 48 kHz
soundtrack (pure Node DSP, no samples). No stock footage or downloaded assets.

| Output | Value |
|---|---|
| Resolution | 1920×1080 |
| Frame rate | 30 fps (720 frames) |
| Duration | 24.0 s |
| Encoding | H.264 (`libx264 -crf 18`, yuv420p) + AAC, ~4.4 MB |

```bash
cd motion-lab
npm install
npm run dev      # interactive studio: play/pause, scrubber, scene jumps
./render.sh      # build + capture 720 frames + mux → output/motion-film.mp4
```

`scripts/capture.mjs --full` loads the film once and seeks every frame in-page
via `window.__seekTo(t)`, so a full render needs a single page load. See
[`motion-lab/README.md`](motion-lab/README.md) and
[`motion-lab/PLAN.md`](motion-lab/PLAN.md) for the storyboard and engine details.
