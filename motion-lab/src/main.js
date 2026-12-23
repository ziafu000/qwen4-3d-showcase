import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./style.css";

import gsap from "gsap";
import { installS1 } from "./scenes/s1.js";
import { installS2 } from "./scenes/s2.js";
import { installS3 } from "./scenes/s3.js";
import { installS4 } from "./scenes/s4.js";
import { installS5 } from "./scenes/s5.js";

/* ================= constants ================= */

export const DURATION = 24.0;
export const FPS = 30;
export const FRAMES = DURATION * FPS; // 720

export const SCENES = [
  { id: "S1", label: "S1", start: 0.0, end: 5.0 },
  { id: "S2", label: "S2", start: 5.0, end: 11.0 },
  { id: "S3", label: "S3", start: 11.0, end: 17.0 },
  { id: "S4", label: "S4", start: 17.0, end: 22.0 },
  { id: "S5", label: "S5", start: 22.0, end: 24.0 },
];

/* ================= engine state ================= */

const params = new URLSearchParams(location.search);
const RENDER_MODE = params.get("render") === "1";

const stage = document.getElementById("stage");
const viewport = document.getElementById("stage-viewport");
const audioEl = document.getElementById("soundtrack");

const master = gsap.timeline({ paused: true });
const updaters = []; // pure f(t) scene painters (canvas, dash offsets, envelopes)

let time = 0;
let playing = false;
let lastTick = 0;
let audioEnabled = true;

/* ================= stage fit ================= */

function fitStage() {
  if (RENDER_MODE) {
    stage.style.transform = "none";
    return;
  }
  const r = viewport.getBoundingClientRect();
  const s = Math.min(r.width / 1920, r.height / 1080);
  stage.style.transform = `scale(${s})`;
}

/* ================= scenes ================= */

const sceneEls = {};
for (const s of SCENES) {
  const el = document.createElement("div");
  el.className = "scene";
  el.id = s.id.toLowerCase();
  stage.appendChild(el);
  sceneEls[s.id] = el;
}

installS1({ stage: sceneEls.S1, master, updaters });
installS2({ stage: sceneEls.S2, master, updaters });
installS3({ stage: sceneEls.S3, master, updaters });
installS4({ stage: sceneEls.S4, master, updaters });
installS5({ stage: sceneEls.S5, master, updaters });

/* ================= deterministic seek ================= */

function sceneOpacityAt(id, t) {
  const s = SCENES.find((x) => x.id === id);
  // hard cut between scenes; scenes own their entrance/exit choreography
  return t >= s.start - 1e-6 && t < s.end - 1e-6 ? 1 : 0;
}

export function seekTo(t) {
  time = Math.min(Math.max(t, 0), DURATION);
  master.seek(time, false);
  for (const id of Object.keys(sceneEls)) {
    sceneEls[id].style.opacity = String(sceneOpacityAt(id, time));
  }
  for (const fn of updaters) fn(time);
  updateReadout();
  if (audioEnabled) {
    const target = Math.min(time, audioEl.duration || DURATION);
    if (Math.abs(audioEl.currentTime - target) > 0.05) audioEl.currentTime = target;
  }
}

/* ================= transport UI ================= */

const btnPlay = document.getElementById("btn-play");
const btnRestart = document.getElementById("btn-restart");
const scrubber = document.getElementById("scrubber");
const tcEl = document.getElementById("tc");
const frameEl = document.getElementById("frame");
const jumpsEl = document.getElementById("scene-jumps");
const marksEl = document.getElementById("scene-marks");
const audioToggle = document.getElementById("audio-on");

for (const s of SCENES.slice(1)) {
  const m = document.createElement("i");
  m.style.left = `${(s.start / DURATION) * 100}%`;
  marksEl.appendChild(m);
}

for (const s of SCENES) {
  const b = document.createElement("button");
  b.textContent = s.label;
  b.addEventListener("click", () => {
    setPlaying(false);
    seekTo(s.start + 1e-4);
  });
  b.dataset.scene = s.id;
  jumpsEl.appendChild(b);
}

function updateReadout() {
  const frame = Math.round(time * FPS);
  const mm = String(Math.floor(time / 60)).padStart(2, "0");
  const ss = String(Math.floor(time % 60)).padStart(2, "0");
  const cc = String(Math.floor((time % 1) * 100)).padStart(2, "0");
  tcEl.textContent = `${mm}:${ss}.${cc}`;
  frameEl.textContent = `F ${String(frame).padStart(4, "0")} / ${FRAMES}`;
  if (!RENDER_MODE) {
    scrubber.value = String(frame);
    scrubber.style.setProperty("--fill", `${(time / DURATION) * 100}%`);
    for (const b of jumpsEl.children) {
      const s = SCENES.find((x) => x.id === b.dataset.scene);
      b.classList.toggle("active", time >= s.start && time < s.end);
    }
  }
}

function setPlaying(on) {
  playing = on;
  btnPlay.textContent = on ? "❚❚" : "▶";
  if (on) {
    lastTick = performance.now();
    if (time >= DURATION - 1e-3) seekTo(0);
    if (audioEnabled) audioEl.play().catch(() => {});
    requestAnimationFrame(tick);
  } else if (audioEnabled) {
    audioEl.pause();
  }
}

function tick(now) {
  if (!playing) return;
  const dt = Math.min((now - lastTick) / 1000, 0.1);
  lastTick = now;
  seekTo(time + dt);
  if (time >= DURATION) {
    setPlaying(false);
    return;
  }
  requestAnimationFrame(tick);
}

btnPlay.addEventListener("click", () => setPlaying(!playing));
btnRestart.addEventListener("click", () => {
  setPlaying(false);
  seekTo(0);
});
scrubber.addEventListener("input", () => {
  setPlaying(false);
  seekTo(Number(scrubber.value) / FPS);
});
audioToggle.addEventListener("change", () => {
  audioEnabled = audioToggle.checked;
  if (!audioEnabled) audioEl.pause();
  else if (playing) audioEl.play().catch(() => {});
});

window.addEventListener("keydown", (e) => {
  if (RENDER_MODE) return;
  if (e.code === "Space") {
    e.preventDefault();
    setPlaying(!playing);
  } else if (e.code === "ArrowRight") {
    setPlaying(false);
    seekTo(time + 1 / FPS);
  } else if (e.code === "ArrowLeft") {
    setPlaying(false);
    seekTo(time - 1 / FPS);
  } else if (e.code === "Home") {
    setPlaying(false);
    seekTo(0);
  } else if (e.code === "End") {
    setPlaying(false);
    seekTo(DURATION);
  }
});

window.addEventListener("resize", fitStage);

/* expose deterministic seek for capture harness + console */
window.__seekTo = seekTo;
window.__film = { master, updaters, DURATION, FPS };

/* ================= boot ================= */

if (RENDER_MODE) {
  document.body.classList.add("render-mode");
  const t0 = Number(params.get("t") ?? "0");
  fitStage();
  seekTo(Number.isFinite(t0) ? t0 : 0);
  window.__filmReady = true;
} else {
  fitStage();
  seekTo(0);
  // give fonts a frame to settle, then mark ready
  document.fonts.ready.then(() => {
    seekTo(time);
    window.__filmReady = true;
  });
}