/* S1 (0–5s) — Kinetic Typography Cold Open
   Masked clip-path slams, split-line stagger, grid crosshairs, chromatic flash. */

import { splitChars } from "../lib/dom.js";

const TITLE_1 = "KINETIC";
const TITLE_2 = "// ZERO";
const SUB = "AUTONOMOUS SPATIAL MOTION ENGINE";

export function installS1({ stage, master, updaters }) {
  stage.innerHTML = `
    <div class="grid"></div>
    <div class="crosshairs"></div>
    <div class="hud tl">SEQ 01 — COLD OPEN</div>
    <div class="hud tr">SPATIAL ENGINE v4.0<br/>LOCAL BUILD · 1080P30</div>
    <div class="hud bl">FRAME-COUNT 720 · 24.00 SEC</div>
    <div class="hud bar"></div>
    <div class="slam-line title-main"></div>
    <div class="slam-line title-slash"></div>
    <div class="slam-line title-sub"></div>
    <div class="flash-echo a">${TITLE_1}</div>
    <div class="flash-echo b">${TITLE_2}</div>
  `;

  const line1 = stage.querySelector(".title-main");
  const line2 = stage.querySelector(".title-slash");
  const line3 = stage.querySelector(".title-sub");
  splitChars(line1, TITLE_1);
  splitChars(line2, TITLE_2);
  splitChars(line3, SUB);

  // precision grid crosshairs at intersections
  const chWrap = stage.querySelector(".crosshairs");
  const chEls = [];
  for (let gx = 0; gx <= 16; gx++) {
    for (let gy = 0; gy <= 9; gy++) {
      const c = document.createElement("div");
      c.className = "crosshair";
      c.style.left = `${gx * 120 - 13}px`;
      c.style.top = `${gy * 120 - 13}px`;
      chWrap.appendChild(c);
      chEls.push(c);
    }
  }
  const hotA = chEls[4 * 17 + 8]; // (8,4)
  const hotB = chEls[5 * 17 + 12];
  hotA.classList.add("hot");
  hotB.classList.add("hot");

  // EQ bars
  const bar = stage.querySelector(".hud.bar");
  const bars = [];
  for (let i = 0; i < 14; i++) {
    const b = document.createElement("i");
    bar.appendChild(b);
    bars.push(b);
  }

  /* ---- GSAP choreography (absolute positions) ---- */

  // crosshairs fade in fast
  master.fromTo(chEls, { opacity: 0, scale: 0.4 },
    { opacity: 1, scale: 1, duration: 0.5, stagger: { each: 0.004, from: "center" }, ease: "power2.out" }, 0.05);

  // HUDs
  master.fromTo(".hud.tl, .hud.tr, .hud.bl", { opacity: 0, y: -14 },
    { opacity: 1, y: 0, duration: 0.4, stagger: 0.08, ease: "power3.out" }, 0.15);

  // title slams — masked line reveal + char stagger
  const slamLine = (el, chars, at, dirY) => {
    master.fromTo(el, { clipPath: "inset(0 100% 0 0)" },
      { clipPath: "inset(0 0% 0 0)", duration: 0.62, ease: "power4.inOut" }, at);
    master.fromTo(chars, { yPercent: dirY, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.5, stagger: 0.028, ease: "power4.out" }, at + 0.05);
  };
  slamLine(line1, line1.querySelectorAll(".ch"), 0.45, 110);
  slamLine(line2, line2.querySelectorAll(".ch"), 0.95, -110);

  // subline split stagger
  master.fromTo(line3.querySelectorAll(".ch"), { opacity: 0, x: -18 },
    { opacity: 1, x: 0, duration: 0.35, stagger: 0.016, ease: "power2.out" }, 1.55);

  // hot crosshairs pulse on title hits
  master.fromTo([hotA, hotB], { scale: 1 },
    { scale: 1.9, duration: 0.14, yoyo: true, repeat: 1, ease: "power2.out" }, 0.5);
  master.fromTo([hotA, hotB], { scale: 1 },
    { scale: 1.9, duration: 0.14, yoyo: true, repeat: 1, ease: "power2.out" }, 1.0);

  // chromatic accent flash @ ~4.55
  const fa = stage.querySelector(".flash-echo.a");
  const fb = stage.querySelector(".flash-echo.b");
  master.fromTo(fa, { opacity: 0, x: -14 },
    { opacity: 0.85, x: 8, duration: 0.07, ease: "power4.out" }, 4.52);
  master.to(fa, { opacity: 0, x: 22, duration: 0.16, ease: "power2.in" }, 4.59);
  master.fromTo(fb, { opacity: 0, x: 16 },
    { opacity: 0.7, x: -6, duration: 0.07, ease: "power4.out" }, 4.6);
  master.to(fb, { opacity: 0, x: -20, duration: 0.16, ease: "power2.in" }, 4.67);

  // exit slam out @ 4.72–5.0
  master.to(line1, { yPercent: -130, duration: 0.26, ease: "power4.in" }, 4.72);
  master.to(line2, { yPercent: 130, duration: 0.26, ease: "power4.in" }, 4.76);
  master.to(line3, { opacity: 0, y: 30, duration: 0.2, ease: "power3.in" }, 4.74);
  master.to(".hud", { opacity: 0, duration: 0.2 }, 4.78);

  /* ---- pure f(t) painters ---- */

  // EQ bars driven deterministically (seeded sine mix, no randomness)
  updaters.push((t) => {
    const local = t; // S1 window is 0–5
    for (let i = 0; i < bars.length; i++) {
      const v =
        0.35 +
        0.3 * Math.sin(t * 9 + i * 1.7) +
        0.25 * Math.sin(t * 13.7 + i * 0.6);
      const h = Math.max(4, Math.round((0.5 + 0.5 * v) * 34));
      bars[i].style.height = `${h}px`;
      bars[i].style.background = v > 0.72 ? "#e8ff3c" : "#2a2e35";
    }
  });

  // grid drifts subtly with time (deterministic)
  const grid = stage.querySelector(".grid");
  updaters.push((t) => {
    grid.style.transform = `translate(${Math.sin(t * 0.5) * 10}px, ${Math.cos(t * 0.4) * 8}px)`;
  });
}