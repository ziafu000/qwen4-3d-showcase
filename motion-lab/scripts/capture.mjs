#!/usr/bin/env node
/* capture.mjs — deterministic frame capture via puppeteer-core + system Chrome.
   Modes:
     node scripts/capture.mjs --times 2.5,8.5,14.5 --out <dir> [--prefix scene]
     node scripts/capture.mjs --full --out <dir> [--fps 30]
   One Chrome process + one page load total (frames are seeked in-page via
   window.__seekTo); closes when done. */

import puppeteerCore from "puppeteer-core";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const getArg = (name, dflt = null) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : dflt;
};

const FULL = args.includes("--full");
const FPS = Number(getArg("--fps", "30"));
const OUT = getArg("--out", "output/frames");
const PREFIX = getArg("--prefix", "scene");
const URL_BASE = getArg("--url", process.env.STUDIO_URL || "http://localhost:5174");

const times = FULL
  ? Array.from({ length: 24 * FPS }, (_, i) => i / FPS)
  : getArg("--times", "2.5,8.5,14.5").split(",").map(Number);

mkdirSync(OUT, { recursive: true });

const browser = await puppeteerCore.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome",
  headless: "new",
  args: [
    "--no-sandbox",
    "--disable-gpu",
    "--hide-scrollbars",
    "--force-color-profile=srgb",
    "--font-render-hinting=none",
  ],
});

const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });

// Load the film ONCE, then seek in-page for every frame (no per-frame reloads).
await page.goto(`${URL_BASE}/?render=1&t=0`, { waitUntil: "networkidle0" });
await page.waitForFunction("window.__filmReady === true", { timeout: 15000 });
// let fonts settle deterministically
await page.evaluate(() => document.fonts.ready);

let n = 0;
for (const t of times) {
  // seek the GSAP master timeline, then wait for the next paint so the
  // screenshot reflects the seeked state
  await page.evaluate(
    (tt) =>
      new Promise((resolve) => {
        window.__seekTo(tt);
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }),
    t,
  );
  const name = FULL
    ? join(OUT, `f${String(n).padStart(4, "0")}.png`)
    : join(OUT, `${PREFIX}${n + 1}.png`);
  await page.screenshot({ path: name, clip: { x: 0, y: 0, width: 1920, height: 1080 } });
  console.log(`captured ${name}  (t=${t.toFixed(3)}s)`);
  n++;
}

await browser.close();
console.log(`done: ${n} frames → ${OUT}`);