# PLAN.md — qwen4-motion-lab framework evaluation & build plan

## 1. Framework evaluation (local-only, low-RAM, deterministic)

| Approach | Visual ceiling | Determinism `seek(t)` | Live preview | Audio sync | Low-RAM footprint |
|---|---|---|---|---|---|
| **HyperFrames** (npx CLI) | High (HTML→video, studio) | Excellent by design (paused timeline seek) | Studio app | `<audio>` mixing built-in | Medium — CLI download + node runtime; skill/registry extra deps |
| **Remotion** | High (React) | Excellent (`useCurrentFrame`) | Studio dev server | `<Audio>` + `serialize` | Medium-high — React tree, node_modules heavy, chromium pool |
| **Motion Canvas** | High (programmatic TS) | Excellent (frame-accurate) | Player | Beat-based audio API | Medium — its own renderer/runtime |
| **Vite + GSAP + Canvas/SVG/WebGL + custom seek clock + FFmpeg** | **Ceiling = whatever we craft**; full control of every pixel | **Full** — one `seek(t)` drives GSAP timeline + pure-function canvas draws; `?render=1&t=` for capture | Custom studio UI, zero chrome in render mode | WAV muxed by ffmpeg; preview `<audio>` scrubbed with same `t` | **Lowest** — vanilla ESM, gsap ~70KB, puppeteer-core (system Chrome, no browser download), single headless capture process |

**Winner: Vite + GSAP + Canvas2D/SVG + deterministic master clock + puppeteer-core (system google-chrome) + FFmpeg.**

Rationale: maximum visual ceiling on this machine (no framework rendering tax, custom shaders/particles/wireframe math hand-tuned), guaranteed determinism (no `Math.random()`, no `Date.now()`, every frame is `f(t)`), smallest footprint alongside llama-server (one Chrome process, closed after each capture batch), and the deferred `./render.sh` needs no framework-specific renderer — just CDP screenshots + ffmpeg mux.

## 2. Stack

- **Vite 7** dev server + build (`index.html` + `src/`)
- **GSAP 3** — master paused `gsap.timeline()` for DOM/SVG scenes (S1, S3, S4, S5)
- **Canvas 2D** — S2 procedural hero (seeded particle field + projected wireframe solid), pure function of `t`
- **SVG** — telemetry splines/gauges in S3, stroke-dash driven by `t`
- **puppeteer-core + system google-chrome** — `?render=1&t=<sec>` chrome-free capture at 1920×1080
- **Node DSP script** (`scripts/generate-audio.mjs`) — real 24.0s stereo 48kHz WAV, zero downloads
- **FFmpeg** — `libx264 -crf 18 -pix_fmt yuv420p` + AAC mux in `./render.sh`
- **Fonts**: `@fontsource/space-grotesk` (display) + `@fontsource/ibm-plex-mono` (telemetry) — bundled locally

## 3. Storyboard — "KINETIC // ZERO — Autonomous Spatial Motion Engine" (24.00s, 1920×1080 @ 30fps)

Color/typography system:
- Ink `#0a0b0d` (bg), Paper `#f2f0ea` (type), Signal `#e8ff3c` (acid-lime accent), Ember `#ff5c29` (secondary flash), Steel `#8b93a1` (muted)
- Display: Space Grotesk 700, tight tracking, uppercase; Mono: IBM Plex Mono for telemetry/timestamps
- Motion language: clip-path slams, split-line stagger, `power4.inOut` slams, 2-frame chromatic accent flashes, precision grid crosshairs; **no purple gradients**

| Scene | Time | Content |
|---|---|---|
| S1 | 0.0–5.0 | Kinetic typography cold open: masked clip-path slams of "KINETIC // ZERO", split-line stagger, grid crosshairs, chromatic flash at 4.6s |
| S2 | 5.0–11.0 | Procedural hero: seeded particle field + rotating wireframe icosahedron (custom 3D projection), beats at 5.0/8.0/10.0 pulse the field |
| S3 | 11.0–17.0 | Telemetry bento: animated SVG spline (latency curve), radial gauges, ticking metrics, camera punch-in via transform scale on scene container |
| S4 | 17.0–22.0 | Split-screen kinetic cuts (4 panels, hard cuts on beat), geometric morph transitions (polygon clip-path interpolation) |
| S5 | 22.0–24.0 | End-card lockup: volumetric glow wordmark + tagline "MOTION, ENGINEERED.", clean tail-out |

## 4. Audio cue sheet (`assets/soundtrack.wav`, 24.0s / 48kHz / stereo)

| t | Cue |
|---|---|
| 0.2 | Sub-bass slam (S1 title hits) + low tick sequence |
| 0.0–5.0 | Sparse pulse @ 2Hz, rising noise bed |
| 5.0 | Transition whoosh + sub drop into S2 hero |
| 5.0–11.0 | Warm synth chord pad (A-minor add9), rhythmic pulse @ 2.5Hz |
| 8.0 / 10.0 | Field-beat thumps |
| 11.0 | Whoosh + tick burst into telemetry |
| 11.0–17.0 | Data blips on metric ticks, pulse continues |
| 17.0 | Double whoosh + cut stabs on each split-screen cut (17.0/18.5/20.0/21.5) |
| 22.0 | Final sub slam + shimmer tail chord |
| 22.0–24.0 | Tail-out: chord decay, soft noise fade to silence @ 23.8 |

## 5. Verification budget (this session)

`npm run build` → audio script + `ffprobe` → 3 sequential PNG snapshots (t=2.5, 8.5, 14.5) via one Chrome process → vision pass → `bash -n render.sh` → kill chrome/dev server → commit on `fm/qwen4-motion-lab`.