/* S3 (11–17s) — Motion data & telemetry bento.
   SVG splines via dash offsets, radial gauges, ticking metrics, punch-in. */

import { clamp01, ease, lerp } from "../lib/dom.js";

export function installS3({ stage, master, updaters }) {
  stage.innerHTML = `
    <div class="bento">
      <div class="cell wide" id="s3-spline-cell">
        <div class="cell-label"><i></i>LATENCY — SPATIAL QUERY BUS (ms)</div>
        <svg class="spline" viewBox="0 0 760 300" preserveAspectRatio="none">
          <g stroke="#1a1e24" stroke-width="1">
            ${[0, 1, 2, 3, 4].map((i) => `<line x1="0" y1="${i * 75}" x2="760" y2="${i * 75}"/>`).join("")}
            ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<line x1="${i * 126.6}" y1="0" x2="${i * 126.6}" y2="300"/>`).join("")}
          </g>
          <path id="s3-area" fill="rgba(232,255,60,0.07)" stroke="none" d=""/>
          <path id="s3-curve" fill="none" stroke="#e8ff3c" stroke-width="2.5" d=""/>
          <path id="s3-curve2" fill="none" stroke="#ff5c29" stroke-width="1.6" stroke-dasharray="4 5" d=""/>
          <circle id="s3-head" r="5" fill="#e8ff3c" cx="0" cy="0"/>
        </svg>
        <div class="cell-label mono" style="position:absolute;bottom:24px;left:30px;color:#3a4048;">
          t−6s ◄──────────── WINDOW 6.0s ────────────► NOW
        </div>
      </div>
      <div class="cell" id="s3-gauge-cell">
        <div class="cell-label"><i></i>ENGINE LOAD</div>
        <div class="gauge-wrap">
          <svg class="gauge" viewBox="0 0 190 190">
            <circle cx="95" cy="95" r="78" fill="none" stroke="#1c2027" stroke-width="10"/>
            <circle id="s3-gauge-arc" cx="95" cy="95" r="78" fill="none" stroke="#e8ff3c"
              stroke-width="10" stroke-linecap="butt"
              stroke-dasharray="490" stroke-dashoffset="490"
              transform="rotate(-90 95 95)"/>
            <text id="s3-gauge-num" x="95" y="104" text-anchor="middle"
              font-family="Space Grotesk" font-size="42" font-weight="700" fill="#f2f0ea">0</text>
            <text x="95" y="134" text-anchor="middle"
              font-family="IBM Plex Mono" font-size="12" letter-spacing="3" fill="#4c535e">PERCENT</text>
          </svg>
          <div class="gauge-note">CORES <b id="s3-cores">8/8</b><br/>THERMAL <b id="s3-thermal">41°C</b><br/>CLOCK <b id="s3-clock">0.00</b></div>
        </div>
      </div>
      <div class="cell" id="s3-metric-cell">
        <div class="cell-label"><i></i>FRAMES COMMITTED</div>
        <div class="big-num" style="margin-top:26px;" id="s3-frames">0<small> / 720</small></div>
        <div class="log-lines" style="margin-top:34px;">
          <div>SEEK&nbsp;&nbsp;<b id="s3-log-seek">IDLE</b></div>
          <div>AUDIO&nbsp;<b id="s3-log-audio">SYNC</b></div>
          <div>OUTPUT <b>motion-film.mp4</b></div>
        </div>
      </div>
      <div class="cell" id="s3-cell4" style="grid-column:2 / 4;">
        <div class="cell-label"><i></i>PIPELINE — DETERMINISTIC CAPTURE</div>
        <div class="gauge-wrap">
          <svg class="gauge" viewBox="0 0 190 190" style="width:150px;height:150px;">
            <circle cx="95" cy="95" r="78" fill="none" stroke="#1c2027" stroke-width="10"/>
            <circle id="s3-gauge2" cx="95" cy="95" r="78" fill="none" stroke="#ff5c29"
              stroke-width="10" stroke-dasharray="490" stroke-dashoffset="490"
              transform="rotate(-90 95 95)"/>
            <text id="s3-gauge2-num" x="95" y="104" text-anchor="middle"
              font-family="Space Grotesk" font-size="38" font-weight="700" fill="#f2f0ea">0</text>
            <text x="95" y="134" text-anchor="middle"
              font-family="IBM Plex Mono" font-size="12" letter-spacing="3" fill="#4c535e">FPS×30</text>
          </svg>
          <div class="gauge-note">CAPTURE&nbsp;<b>CHROMIUM / CDP</b><br/>CODEC&nbsp;&nbsp;<b>libx264 CRF18</b><br/>MUX&nbsp;&nbsp;&nbsp;&nbsp;<b>AAC 48kHz</b></div>
        </div>
      </div>
    </div>
  `;

  const $ = (sel) => stage.querySelector(sel);
  const curve = $("#s3-curve");
  const curve2 = $("#s3-curve2");
  const area = $("#s3-area");
  const head = $("#s3-head");
  const gArc = $("#s3-gauge-arc");
  const gNum = $("#s3-gauge-num");
  const g2 = $("#s3-gauge2");
  const g2Num = $("#s3-gauge2-num");
  const framesEl = $("#s3-frames");
  const logSeek = $("#s3-log-seek");
  const logAudio = $("#s3-log-audio");
  const thermal = $("#s3-thermal");
  const clock = $("#s3-clock");

  const C = 2 * Math.PI * 78; // ≈ 490

  // deterministic signal: sum of sines, quantized
  function sig(tau, seed) {
    return (
      0.5 +
      0.22 * Math.sin(tau * 1.9 + seed) +
      0.16 * Math.sin(tau * 4.3 + seed * 2.1) +
      0.1 * Math.sin(tau * 9.1 + seed * 0.7)
    );
  }

  function pathFor(fn, t0, t1, n, yOf) {
    let d = "";
    for (let i = 0; i <= n; i++) {
      const tau = lerp(t0, t1, i / n);
      const x = (i / n) * 760;
      const y = yOf(fn(tau));
      d += (i === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1);
    }
    return d;
  }

  /* entrance choreography */
  const cells = stage.querySelectorAll(".cell");
  master.fromTo(cells, { opacity: 0, y: 46, scale: 0.985 },
    { opacity: 1, y: 0, scale: 1, duration: 0.55, stagger: 0.12, ease: "power3.out" }, 11.15);

  // camera punch-in on the whole bento
  const bento = stage.querySelector(".bento");
  master.fromTo(bento, { scale: 1 },
    { scale: 1.015, duration: 0.5, ease: "power2.inOut", yoyo: true, repeat: 1 }, 13.4);
  master.fromTo(bento, { scale: 1 },
    { scale: 1.045, duration: 0.9, ease: "power3.in" }, 16.0);
  master.to(bento, { opacity: 0, duration: 0.35 }, 16.6);

  /* pure f(t) painters */
  updaters.push((t) => {
    const lt = t - 11.0;
    if (lt < -0.1 || lt > 6.2) return;
    const reveal = ease(lt / 1.6); // spline draws in over 1.6s

    const yOf = (v) => 300 - clamp01(v) * 280 - 10;
    const d1 = pathFor((tau) => sig(tau + 4, 1.3), lt - 6 + 6 * reveal, lt, 140, yOf);
    const d2 = pathFor((tau) => sig(tau + 9, 4.7) * 0.8 + 0.1, lt - 6 + 6 * reveal, lt, 140, yOf);
    curve.setAttribute("d", d1);
    curve2.setAttribute("d", d2);
    area.setAttribute("d", d1 + `L760 300 L0 300 Z`);

    // head dot at curve end
    const lastTau = lt;
    head.setAttribute("cx", "760");
    head.setAttribute("cy", String(yOf(sig(lastTau + 4, 1.3))));

    // gauges — deterministic load curves
    const load = clamp01(0.42 + 0.3 * Math.sin(lt * 1.1) + 0.14 * Math.sin(lt * 3.7));
    gArc.setAttribute("stroke-dashoffset", String(C * (1 - load * reveal)));
    gNum.textContent = String(Math.round(load * 100));
    const load2 = clamp01(0.55 + 0.25 * Math.sin(lt * 0.8 + 2) + 0.1 * Math.sin(lt * 5.1));
    g2.setAttribute("stroke-dashoffset", String(C * (1 - load2 * reveal)));
    g2Num.textContent = String(Math.round(load2 * 100));

    // ticking metrics
    const frames = Math.min(720, Math.round(lerp(0, 720, ease(lt / 5.4))));
    framesEl.innerHTML = `${frames}<small> / 720</small>`;
    clock.textContent = Math.max(0, lt).toFixed(2);
    thermal.textContent = `${Math.round(39 + 6 * sig(lt, 2.2))}°C`;
    logSeek.textContent = "LOCKED";
    logAudio.textContent = lt > 0.2 ? "SYNC" : "WARM";
  });
}