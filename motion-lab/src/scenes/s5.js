/* S5 (22–24s) — Iconic end-card lockup: volumetric glow, wordmark + tagline, clean tail-out. */

export function installS5({ stage, master, updaters }) {
  stage.innerHTML = `
    <div class="glow"></div>
    <div class="corner tl">K//Z — SEQ 05 END</div>
    <div class="corner br">24.00s · 720F · 1080P30</div>
    <div class="lockup">
      <div class="wordmark">KINETIC<em>//</em>ZERO</div>
      <div class="rule"></div>
      <div class="tagline">MOTION, ENGINEERED.</div>
    </div>
  `;

  const glow = stage.querySelector(".glow");
  const wordmark = stage.querySelector(".wordmark");
  const rule = stage.querySelector(".rule");
  const tagline = stage.querySelector(".tagline");

  /* lockup slam-in @ 22.05 */
  master.fromTo(wordmark, { opacity: 0, scale: 1.24, y: 26 },
    { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: "power4.out" }, 22.05);
  master.fromTo(glow, { opacity: 0, scale: 0.6 },
    { opacity: 1, scale: 1, duration: 0.7, ease: "power3.out" }, 22.05);
  master.fromTo(rule, { scaleX: 0 },
    { scaleX: 1, duration: 0.42, ease: "power4.inOut" }, 22.35);
  master.fromTo(tagline, { opacity: 0, y: 18, letterSpacing: "0.9em" },
    { opacity: 1, y: 0, letterSpacing: "0.52em", duration: 0.55, ease: "power3.out" }, 22.5);
  master.fromTo(".corner", { opacity: 0 },
    { opacity: 1, duration: 0.4 }, 22.4);

  /* tail-out 23.4 → 24.0: glow decay + gentle lift, crisp hold at end */
  master.to(glow, { opacity: 0.35, scale: 1.08, duration: 0.6, ease: "power2.inOut" }, 23.4);
  master.to(wordmark, { y: -10, duration: 0.6, ease: "power2.inOut" }, 23.4);
  master.to(tagline, { opacity: 0.55, duration: 0.6 }, 23.4);

  /* breathing glow — pure f(t) */
  updaters.push((t) => {
    const lt = t - 22.0;
    if (lt < -0.05) return;
    const breathe = 1 + 0.04 * Math.sin(lt * 2.4);
    glow.style.filter = `brightness(${breathe})`;
  });
}