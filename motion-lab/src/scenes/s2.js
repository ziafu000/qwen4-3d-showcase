/* S2 (5–11s) — Procedural hero: seeded particle field + wireframe icosahedron,
   custom 3D projection, all pure f(t). Beats at global t = 5, 8, 10. */

import { mulberry32, clamp01, ease, lerp } from "../lib/dom.js";

const W = 1920;
const H = 1080;
const BEATS = [0.0, 3.0, 5.0]; // local beat times (global 5, 8, 10)

export function installS2({ stage, master, updaters }) {
  stage.innerHTML = `
    <canvas width="${W}" height="${H}"></canvas>
    <div class="beat-ring" id="s2-ring-0"></div>
    <div class="beat-ring" id="s2-ring-1"></div>
    <div class="beat-ring" id="s2-ring-2"></div>
    <div class="hero-label">SPATIAL CORE — <b>WIREFRAME SOLID / PARTICLE FIELD</b></div>
    <div class="hero-tag">SEED 0x2B7E1<br/>PROJECTION: PERSPECTIVE 52°<br/>FIELD: 520 NODES</div>
  `;

  const canvas = stage.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const rings = [0, 1, 2].map((i) => stage.querySelector(`#s2-ring-${i}`));

  /* ---- seeded particle field ---- */
  const rnd = mulberry32(0x2b7e1);
  const P = [];
  for (let i = 0; i < 520; i++) {
    P.push({
      a: rnd() * Math.PI * 2,        // orbital angle seed
      r: 120 + rnd() * 620,          // orbital radius
      sp: 0.12 + rnd() * 0.5,        // angular speed
      ph: rnd() * Math.PI * 2,       // phase
      z: rnd() * 2 - 1,              // depth bias
      sz: 0.6 + rnd() * 2.2,
      hot: rnd() > 0.93,
    });
  }

  /* ---- icosahedron geometry ---- */
  const phi = (1 + Math.sqrt(5)) / 2;
  const V = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
  ].map((v) => {
    const l = Math.hypot(v[0], v[1], v[2]);
    return [v[0] / l, v[1] / l, v[2] / l];
  });
  const E = [];
  for (let i = 0; i < 12; i++)
    for (let j = i + 1; j < 12; j++) {
      const d = Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1], V[i][2] - V[j][2]);
      if (d < 1.1) E.push([i, j]);
    }

  function rot(p, ax, ay, az) {
    let [x, y, z] = p;
    let c = Math.cos(ax), s = Math.sin(ax);
    [y, z] = [y * c - z * s, y * s + z * c];
    c = Math.cos(ay); s = Math.sin(ay);
    [x, z] = [x * c + z * s, -x * s + z * c];
    c = Math.cos(az); s = Math.sin(az);
    [x, y] = [x * c - y * s, x * s + y * c];
    return [x, y, z];
  }

  function pulseAt(t) {
    // beat envelope: sharp attack, exp decay — sum over beats
    let p = 0;
    for (const b of BEATS) {
      const dt = t - b;
      if (dt >= 0) p += Math.exp(-dt * 3.2) * (dt < 0.06 ? dt / 0.06 : 1);
    }
    return p;
  }

  function project(p, scale) {
    const fov = 900;
    const zc = p[2] + 4.2;
    const k = fov / Math.max(zc, 0.4);
    return [W / 2 + p[0] * k * scale, H / 2 + p[1] * k * scale, k];
  }

  /* ---- painter ---- */
  updaters.push((t) => {
    const lt = t - 5.0; // local
    if (lt < -0.2 || lt > 6.2) { ctx.clearRect(0, 0, W, H); return; }

    const pulse = pulseAt(lt);
    const intro = ease(lt / 0.9);           // field fades/slows in
    const outro = 1 - ease((lt - 5.6) / 0.5); // fades before S3
    const alpha = intro * outro;

    ctx.clearRect(0, 0, W, H);

    // vignette-ish center glow
    const g = ctx.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 900);
    g.addColorStop(0, `rgba(232,255,60,${0.05 * alpha + 0.05 * pulse})`);
    g.addColorStop(1, "rgba(10,11,13,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // particle field — deterministic orbits
    const spin = lt * 0.22 + pulse * 0.25;
    for (let i = 0; i < P.length; i++) {
      const p = P[i];
      const a = p.a + spin * p.sp * 3 + Math.sin(lt * 0.7 + p.ph) * 0.25;
      const r = p.r * (1 + 0.06 * Math.sin(lt * 1.3 + p.ph)) * (1 + pulse * 0.05);
      const x = W / 2 + Math.cos(a) * r * 1.25;
      const y = H / 2 + Math.sin(a) * r * 0.72 + p.z * 160;
      const tw = 0.5 + 0.5 * Math.sin(lt * 2.2 + p.ph * 3);
      const al = (0.14 + 0.5 * tw * (0.4 + 0.6 * intro)) * alpha;
      ctx.fillStyle = p.hot
        ? `rgba(232,255,60,${al})`
        : `rgba(139,147,161,${al * 0.7})`;
      const s = p.sz * (1 + pulse * 0.8);
      ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }

    // wireframe icosahedron — rotates deterministically, pulses on beats
    // k ≈ fov/zc ≈ 170–280 px per unit; keep the solid ≈ 240px on screen
    const scale = (1.32 + pulse * 0.22) * lerp(0.72, 1, intro);
    const ax = lt * 0.55 + pulse * 0.4;
    const ay = lt * 0.8;
    const az = Math.sin(lt * 0.3) * 0.4;
    const pts = V.map((v) => project(rot(v, ax, ay, az), scale));

    // edges
    ctx.lineWidth = 2;
    for (const [i, j] of E) {
      const [x1, y1, k1] = pts[i];
      const [x2, y2, k2] = pts[j];
      const depth = (k1 + k2) / 2;
      const la = clamp01((depth - 120) / 260) * alpha;
      ctx.strokeStyle = `rgba(242,240,234,${0.28 + 0.5 * la + pulse * 0.2})`;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    // vertices
    for (const [x, y, k] of pts) {
      const la = clamp01((k - 120) / 260);
      ctx.fillStyle = `rgba(232,255,60,${(0.5 + 0.5 * la) * alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, 3 + pulse * 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // beat rings
    for (let bi = 0; bi < BEATS.length; bi++) {
      const dt = lt - BEATS[bi];
      const ring = rings[bi];
      if (dt >= 0 && dt < 1.1) {
        const k = dt / 1.1;
        const d = lerp(20, 760, ease(k));
        ring.style.width = ring.style.height = `${d}px`;
        ring.style.margin = `${-d / 2}px 0 0 ${-d / 2}px`;
        ring.style.opacity = String((1 - k) * 0.8 * alpha);
      } else {
        ring.style.opacity = "0";
      }
    }
  });

  /* label choreography */
  master.fromTo(".hero-label", { opacity: 0, x: -24 },
    { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" }, 5.5);
  master.fromTo(".hero-tag", { opacity: 0, y: -16 },
    { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 5.7);
  master.to(".hero-label, .hero-tag", { opacity: 0, duration: 0.4 }, 10.4);
}