# AETHERIA — Spatial Kinetic Studio

An editorial dark-luxury 3D & motion-graphics showcase built from scratch as a
full-stack frontend engineering benchmark.

## Stack

- **Vite + React 19 + TypeScript** — zero-error `tsc --noEmit` + production build
- **Tailwind CSS** — obsidian `#06070B` / bone `#F4F1EA` / gold `#E6B86A` / cyan `#38BDF8`
- **three.js + @react-three/fiber v9 + @react-three/drei v10** — all models 100% procedural (zero external `.glb` URLs)
- **GSAP + ScrollTrigger** — split-word kinetic reveals, scroll-scrubbed transitions, magnetic micro-interactions, all cleaned via `gsap.context()` and `prefers-reduced-motion` aware

## Highlights

- **Hero centerpiece (`QuantumGyroCore`)** — articulated multi-ring metallic gyroscope, iridescent faceted icosahedron core, orbiting kinetic satellites, 900-point volumetric particle field, mouse-reactive parallax and scroll-linked rotation choreography, live telemetry/FPS HUD.
- **Interactive Model Lab** — switchable live WebGL stage with three procedural artworks (Kinetic Torus Sculpture, Helix Architecture Tower, custom-GLSL Holographic Wave Terrain), OrbitControls, wireframe toggle, lighting mood presets (Obsidian Gold / Cyber Cyan / Solar Flare) and a rotation speed slider. DPR capped `[1,2]`, graceful WebGL fallback boundary.
- **Capabilities grid** with staggered ScrollTrigger cards and animated SVG kinetic diagrams, a scroll-driven process rail with animated counters, and an editorial footer with magnetic back-to-top.

## Develop

```bash
npm install
npm run dev      # local dev server
npm run build    # tsc --noEmit + vite build
npm run preview  # serve dist/
```
