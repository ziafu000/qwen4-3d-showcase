/* S4 (17–22s) — High-energy split-screen kinetic cuts & geometric morph.
   Hard cuts on beats @ 17.0 / 18.5 / 20.0 / 21.5; morph transition into S5. */

import { clamp01, ease, lerp } from "../lib/dom.js";

const CUTS = [
  { at: 17.0, until: 18.5, kicker: "CUT 01 — VECTOR" },
  { at: 18.5, until: 20.0, kicker: "CUT 02 — QUAD SPLIT" },
  { at: 20.0, until: 21.5, kicker: "CUT 03 — CONVERGE" },
  { at: 21.5, until: 22.0, kicker: "CUT 04 — MORPH" },
];

export function installS4({ stage, master, updaters }) {
  stage.innerHTML = `
    <div class="cut" id="s4-c0">
      <div class="panel" style="left:0;top:0;width:1150px;height:1080px;">
        <div class="fill" style="background:var(--signal);"></div>
        ${Array.from({ length: 9 }, (_, i) =>
          `<div class="bar" style="position:absolute;left:${-200 + i * 160}px;top:-100px;width:70px;height:1400px;background:var(--ink);transform:rotate(24deg);"></div>`
        ).join("")}
      </div>
      <div class="panel" style="left:1150px;top:0;width:770px;height:1080px;background:#101318;">
        ${Array.from({ length: 6 }, (_, i) =>
          `<div class="blk" style="position:absolute;left:60px;right:60px;top:${90 + i * 160}px;height:90px;border:1px solid #262a31;background:#0a0b0d;"></div>`
        ).join("")}
      </div>
      <div class="p-kicker" style="left:1150px;bottom:90px;">CUT 01 — VECTOR</div>
    </div>
    <div class="cut" id="s4-c1">
      ${[0, 1, 2, 3].map((q) => {
        const x = (q % 2) * 960, y = Math.floor(q / 2) * 540;
        const bg = ["#f2f0ea", "#0a0b0d", "#e8ff3c", "#14171c"][q];
        const fg = q === 0 ? "#0a0b0d" : q === 2 ? "#0a0b0d" : "#f2f0ea";
        return `<div class="panel quad" style="left:${x}px;top:${y}px;width:960px;height:540px;background:${bg};">
          <div class="sq" style="position:absolute;left:50%;top:50%;width:220px;height:220px;margin:-110px 0 0 -110px;border:3px solid ${fg};"></div>
          <div class="dot" style="position:absolute;left:50%;top:50%;width:16px;height:16px;margin:-8px 0 0 -8px;background:${q === 2 ? "#ff5c29" : "#ff5c29"};border-radius:50%;"></div>
        </div>`;
      }).join("")}
      <div class="p-kicker" style="left:80px;top:80px;color:var(--paper);background:var(--ember);">CUT 02 — QUAD SPLIT</div>
    </div>
    <div class="cut" id="s4-c2">
      <div class="panel" style="left:0;top:0;width:560px;height:1080px;background:#101318;">
        ${Array.from({ length: 8 }, (_, i) =>
          `<div class="slat" style="position:absolute;left:0;width:100%;top:${i * 140}px;height:56px;background:#1a1e24;"></div>`
        ).join("")}
      </div>
      <div class="panel" style="left:1360px;top:0;width:560px;height:1080px;background:#101318;">
        ${Array.from({ length: 8 }, (_, i) =>
          `<div class="slat2" style="position:absolute;right:0;width:100%;top:${i * 140 + 70}px;height:56px;background:#1a1e24;"></div>`
        ).join("")}
      </div>
      <div class="panel" style="left:560px;top:300px;width:800px;height:480px;background:var(--ember);">
        <div class="morphword" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:120px;letter-spacing:-0.02em;color:var(--ink);">ZERO</div>
      </div>
      <div class="p-kicker" style="right:80px;top:80px;">CUT 03 — CONVERGE</div>
    </div>
    <div class="cut" id="s4-c3">
      <div class="panel" style="inset:0;background:var(--ink);">
        <div id="s4-morph" class="morph" style="left:0;top:0;width:1920px;height:1080px;background:var(--signal);"></div>
        <div id="s4-morph2" class="morph" style="left:0;top:0;width:1920px;height:1080px;background:var(--ember);opacity:0.9;"></div>
      </div>
      <div class="p-kicker" style="left:80px;bottom:80px;">CUT 04 — MORPH</div>
    </div>
  `;

  const cuts = CUTS.map((_, i) => stage.querySelector(`#s4-c${i}`));

  /* entrance stabs on each beat */
  master.fromTo("#s4-c0 .bar", { xPercent: -30, opacity: 0 },
    { xPercent: 0, opacity: 1, duration: 0.4, stagger: 0.03, ease: "power4.out" }, 17.02);
  master.fromTo("#s4-c0 .blk", { scaleX: 0, transformOrigin: "left center" },
    { scaleX: 1, duration: 0.45, stagger: 0.05, ease: "power3.out" }, 17.1);

  master.fromTo("#s4-c1 .sq", { scale: 0.2, rotation: -90 },
    { scale: 1, rotation: 0, duration: 0.5, stagger: 0.06, ease: "back.out(2)" }, 18.52);
  master.fromTo("#s4-c1 .p-kicker", { y: -40, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.3, ease: "power3.out" }, 18.55);

  master.fromTo("#s4-c2 .slat", { xPercent: -110 },
    { xPercent: 0, duration: 0.45, stagger: 0.04, ease: "power4.out" }, 20.02);
  master.fromTo("#s4-c2 .slat2", { xPercent: 110 },
    { xPercent: 0, duration: 0.45, stagger: 0.04, ease: "power4.out" }, 20.02);
  master.fromTo("#s4-c2 .morphword", { scale: 1.6, opacity: 0 },
    { scale: 1, opacity: 1, duration: 0.4, ease: "power4.out" }, 20.15);

  /* rotation of quad squares — pure f(t) */
  const quads = stage.querySelectorAll("#s4-c1 .sq");
  const dots = stage.querySelectorAll("#s4-c1 .dot");
  updaters.push((t) => {
    const lt = t - 17.0;
    if (lt < 1.4 && lt > -0.1) {
      quads.forEach((q, i) => {
        q.style.transform = `rotate(${(t * 40 + i * 30) % 360}deg)`;
      });
      dots.forEach((d, i) => {
        const a = t * 2.4 + i * 1.6;
        d.style.transform = `translate(${Math.cos(a) * 180}px, ${Math.sin(a) * 120}px)`;
      });
    }
    // converge slats breathing
    if (lt >= 2.9 && lt < 4.6) {
      const k = Math.sin((t - 20) * 3) * 14;
      stage.querySelectorAll("#s4-c2 .slat").forEach((s, i) => {
        s.style.width = `${100 + (i % 2 ? k : -k) * 0.6}%`;
      });
    }
  });

  /* morph transition 21.5 → 22.0: polygon clip-path interpolation */
  const morph = stage.querySelector("#s4-morph");
  const morph2 = stage.querySelector("#s4-morph2");
  const poly = (pts) => `polygon(${pts.map((p) => `${p[0].toFixed(2)}% ${p[1].toFixed(2)}%`).join(", ")})`;
  // circle-ish polygon → full frame handoff
  const circlePts = (r, cx, cy, n = 24) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      return [cx + Math.cos(a) * r * 0.56, cy + Math.sin(a) * r * 1.0];
    });

  updaters.push((t) => {
    const lt = t - 21.5;
    if (lt < -0.05 || lt > 0.7) return;
    const k = ease(clamp01(lt / 0.5));
    const r = lerp(6, 130, k);
    morph.style.clipPath = poly(circlePts(r, 50, 50));
    morph2.style.clipPath = poly(circlePts(Math.max(r - 14, 2), 50, 50));
    morph2.style.opacity = String(0.9 * (1 - k));
  });

  /* hard cut visibility — deterministic windows */
  updaters.push((t) => {
    CUTS.forEach((c, i) => {
      cuts[i].style.visibility = t >= c.at && t < c.until ? "visible" : "hidden";
    });
  });

  master.fromTo(cuts, { opacity: 1 }, { opacity: 1, duration: 5 }, 17.0); // keep GSAP aware
}