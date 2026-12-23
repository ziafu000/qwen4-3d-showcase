/* Shared DOM helpers — deterministic, no randomness */

/** Wrap each character in an overflow-hidden-ready span for stagger slams. */
export function splitChars(lineEl, text) {
  lineEl.textContent = "";
  const out = [];
  for (const chr of text) {
    const s = document.createElement("span");
    s.className = "ch";
    s.textContent = chr === " " ? "\u00A0" : chr;
    lineEl.appendChild(s);
    out.push(s);
  }
  return out;
}

/** mulberry32 — seeded PRNG so every "random" choice is f(seed). */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a, b, k) => a + (b - a) * k;

/** smooth step */
export const ease = (x) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};