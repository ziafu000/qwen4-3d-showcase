#!/usr/bin/env node
/* generate-audio.mjs — pure Node DSP → 24.0s stereo 48kHz WAV.
   Zero downloads, deterministic (seeded), <2s runtime, minimal RAM. */

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "public", "soundtrack.wav");

const SR = 48000;
const DUR = 24.0;
const N = Math.round(SR * DUR);
const L = new Float64Array(N);
const R = new Float64Array(N);

/* ---------- helpers ---------- */

const clamp = (x) => (x < -1 ? -1 : x > 1 ? 1 : x);
const mulberry = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const rnd = mulberry(0xC0FFEE);

/** add a tone with attack/decay envelope; pan in [-1,1] */
function tone(t0, freq, dur, { amp = 0.2, atk = 0.005, dec = null, pan = 0, shape = "sine" } = {}) {
  const s = Math.floor(t0 * SR);
  const n = Math.floor(dur * SR);
  const decay = dec ?? dur;
  for (let i = 0; i < n && s + i < N; i++) {
    const tt = i / SR;
    let v;
    switch (shape) {
      case "sine": v = Math.sin(2 * Math.PI * freq * tt); break;
      case "tri": { const x = (freq * tt) % 1; v = 4 * Math.abs(x - 0.5) - 1; break; }
      case "sqr": v = Math.sin(2 * Math.PI * freq * tt) > 0 ? 1 : -1; break;
      default: v = Math.sin(2 * Math.PI * freq * tt);
    }
    let env = 1;
    if (tt < atk) env = tt / atk;
    const rel = dur - tt;
    if (rel < decay) env *= Math.max(rel / decay, 0);
    const a = amp * env;
    L[s + i] += a * (pan <= 0 ? 1 : 1 - pan);
    R[s + i] += a * (pan >= 0 ? 1 : 1 + pan);
  }
}

/** noise burst through a one-pole lowpass, sweeping cutoff — whoosh */
function whoosh(t0, dur, { amp = 0.25, pan = 0, up = true, lp0 = 400, lp1 = 6000 } = {}) {
  const s = Math.floor(t0 * SR);
  const n = Math.floor(dur * SR);
  let y = 0;
  let prev = 0;
  for (let i = 0; i < n && s + i < N; i++) {
    const k = i / n;
    const env = up ? Math.pow(k, 1.6) * (1 - Math.pow(k, 6)) * 4 : (1 - k) * Math.pow(k, 0.4) * 2.2;
    const cut = up ? lp0 * Math.pow(lp1 / lp0, k) : lp1 * Math.pow(lp0 / lp1, k);
    const a = 1 - Math.exp(-2 * Math.PI * cut / SR);
    const x = rnd() * 2 - 1;
    y += a * (x - y);
    const v = amp * clamp(env) * (y - prev * 0.4);
    prev = y;
    L[s + i] += v * (pan <= 0 ? 1 : 1 - pan);
    R[s + i] += v * (pan >= 0 ? 1 : 1 + pan);
  }
}

/** sub-bass slam: pitch-dropping sine + click transient */
function subSlam(t0, { amp = 0.6, f0 = 95, f1 = 38, dur = 0.9 } = {}) {
  const s = Math.floor(t0 * SR);
  const n = Math.floor(dur * SR);
  for (let i = 0; i < n && s + i < N; i++) {
    const tt = i / SR;
    const f = f0 * Math.pow(f1 / f0, Math.min(tt / 0.28, 1));
    const env = Math.exp(-tt * 4.2) * (tt < 0.004 ? tt / 0.004 : 1);
    const click = tt < 0.012 ? (rnd() * 2 - 1) * 0.5 * (1 - tt / 0.012) : 0;
    const v = amp * (Math.sin(2 * Math.PI * f * tt) * env + click);
    L[s + i] += v;
    R[s + i] += v;
  }
}

/** chord pad: sum of sines with slow attack, stereo spread */
function pad(t0, dur, freqs, { amp = 0.09, atk = 0.8, rel = 1.6 } = {}) {
  const s = Math.floor(t0 * SR);
  const n = Math.floor(dur * SR);
  for (let i = 0; i < n && s + i < N; i++) {
    const tt = i / SR;
    let env = 1;
    if (tt < atk) env = tt / atk;
    const rem = dur - tt;
    if (rem < rel) env *= Math.max(rem / rel, 0);
    // subtle detune + tremolo for width
    const l = Math.sin(tt * 0.9) * 0.02;
    for (let fi = 0; fi < freqs.length; fi++) {
      const f = freqs[fi] * (1 + (fi % 2 ? 0.0012 : -0.0012));
      const v = Math.sin(2 * Math.PI * f * tt + fi) * amp * env * (0.9 + l);
      L[s + i] += v * (fi % 2 ? 0.85 : 1);
      R[s + i] += v * (fi % 2 ? 1 : 0.85);
    }
  }
}

/** tick — tiny square blip */
function tick(t0, { freq = 2400, amp = 0.07, pan = 0 } = {}) {
  tone(t0, freq, 0.02, { amp, atk: 0.001, dec: 0.018, pan, shape: "sqr" });
}

/* ---------- cue sheet ---------- */

// S1 (0–5): sub slams on title hits, rising noise bed, sparse 2Hz pulse
subSlam(0.42, { amp: 0.55 });
subSlam(0.95, { amp: 0.5, f0: 80 });
for (let i = 0; i < 10; i++) tick(0.2 + i * 0.42, { freq: 1800 + (i % 3) * 300, amp: 0.05, pan: i % 2 ? 0.4 : -0.4 });
whoosh(0.0, 4.4, { amp: 0.12, up: true, lp0: 200, lp1: 2600 }); // rising bed
for (let i = 0; i < 9; i++) tone(i * 0.5 + 0.25, 55, 0.2, { amp: 0.1, atk: 0.01, dec: 0.18 }); // 2Hz pulse

// transition @ 5.0
whoosh(4.55, 0.7, { amp: 0.34, up: true, lp0: 500, lp1: 9000 });
subSlam(5.0, { amp: 0.62, f0: 110, f1: 34, dur: 1.2 });

// S2 (5–11): warm pad A-minor add9 + 2.5Hz pulse + beat thumps
pad(5.0, 6.4, [110, 164.81, 220, 246.94], { amp: 0.075, atk: 1.1, rel: 1.4 });
for (let i = 0; i < 15; i++) tone(5.2 + i * 0.4, 55, 0.16, { amp: 0.08, atk: 0.008, dec: 0.14 });
subSlam(8.0, { amp: 0.42, f0: 70, f1: 36, dur: 0.7 });
subSlam(10.0, { amp: 0.42, f0: 70, f1: 36, dur: 0.7 });

// transition @ 11.0
whoosh(10.6, 0.6, { amp: 0.3, up: true, lp0: 600, lp1: 8000 });
subSlam(11.0, { amp: 0.5, f0: 100, f1: 40 });
for (let i = 0; i < 6; i++) tick(11.05 + i * 0.09, { freq: 3000 - i * 200, amp: 0.06 });

// S3 (11–17): data blips on metric ticks, pulse continues
pad(11.0, 6.2, [110, 164.81, 220, 329.63], { amp: 0.055, atk: 0.9, rel: 1.3 });
const blipT = [11.8, 12.35, 12.9, 13.45, 14.0, 14.55, 15.1, 15.65, 16.2];
blipT.forEach((bt, i) => tone(bt, 880 + (i % 4) * 220, 0.06, { amp: 0.05, atk: 0.002, dec: 0.05, pan: i % 2 ? 0.5 : -0.5 }));
for (let i = 0; i < 14; i++) tone(11.2 + i * 0.4, 55, 0.14, { amp: 0.06, atk: 0.008, dec: 0.12 });

// transition @ 17.0 — double whoosh
whoosh(16.6, 0.5, { amp: 0.32, up: true, lp0: 500, lp1: 9000 });
whoosh(16.85, 0.4, { amp: 0.24, up: true, lp0: 900, lp1: 11000 });

// S4 (17–22): cut stabs on each split cut
[17.0, 18.5, 20.0, 21.5].forEach((ct, i) => {
  subSlam(ct + 0.01, { amp: 0.46, f0: 90 + i * 8, f1: 40, dur: 0.55 });
  whoosh(ct - 0.18, 0.22, { amp: 0.2, up: true, lp0: 1200, lp1: 10000 });
});
// morph shimmer 21.5–22
whoosh(21.5, 0.5, { amp: 0.16, up: true, lp0: 2000, lp1: 12000 });

// S5 (22–24): final slam + shimmer tail chord, tail-out
subSlam(22.02, { amp: 0.66, f0: 120, f1: 33, dur: 1.4 });
pad(22.0, 2.0, [110, 220, 277.18, 329.63, 440], { amp: 0.08, atk: 0.25, rel: 1.5 });
whoosh(22.0, 1.2, { amp: 0.1, up: false, lp0: 8000, lp1: 700 });

/* ---------- master: soft clip, normalize, tail fade ---------- */

let peak = 0;
for (let i = 0; i < N; i++) {
  L[i] = Math.tanh(L[i] * 1.1);
  R[i] = Math.tanh(R[i] * 1.1);
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const gain = peak > 0 ? 0.89 / peak : 1;

// fade last 0.2s to silence
const fadeN = Math.floor(0.2 * SR);

mkdirSync(dirname(OUT), { recursive: true });
const buf = Buffer.alloc(44 + N * 4);
buf.write("RIFF", 0);
buf.writeUInt32LE(36 + N * 4, 4);
buf.write("WAVE", 8);
buf.write("fmt ", 12);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20); // PCM
buf.writeUInt16LE(2, 22); // stereo
buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32);
buf.writeUInt16LE(16, 34);
buf.write("data", 36);
buf.writeUInt32LE(N * 4, 40);

let o = 44;
for (let i = 0; i < N; i++) {
  const fade = i > N - fadeN ? (N - i) / fadeN : 1;
  buf.writeInt16LE(Math.round(clamp(L[i] * gain * fade) * 32767), o);
  buf.writeInt16LE(Math.round(clamp(R[i] * gain * fade) * 32767), o + 2);
  o += 4;
}
writeFileSync(OUT, buf);
console.log(`wrote ${OUT} — ${(N / SR).toFixed(2)}s stereo ${SR}Hz 16-bit PCM`);