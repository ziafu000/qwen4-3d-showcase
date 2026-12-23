import { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import QuantumGyroCore from "../three/QuantumGyroCore";
import WebGlBoundary from "./WebGlBoundary";
import { useIsWebGL } from "../lib/hooks";

gsap.registerPlugin(ScrollTrigger);

const TITLE = ["AETHERIA", "SPATIAL KINETIC"];

function useFps() {
  const [fps, setFps] = useState(60);
  useEffect(() => {
    let frames = 0;
    let last = performance.now();
    let raf = 0;
    const loop = () => {
      frames++;
      const now = performance.now();
      if (now - last >= 1000) {
        setFps(Math.round((frames * 1000) / (now - last)));
        frames = 0;
        last = now;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return fps;
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const hasWebGL = useIsWebGL();
  const fps = useFps();

  useEffect(() => {
    const ctx = gsap.context(() => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        gsap.set("[data-hero-word]", { opacity: 1, y: 0 });
        gsap.set("[data-hero-fade]", { opacity: 1, y: 0 });
        return;
      }
      const tl = gsap.timeline({ delay: 2.05 });
      tl.fromTo(
        "[data-hero-word]",
        { yPercent: 110, rotate: 4, opacity: 0 },
        { yPercent: 0, rotate: 0, opacity: 1, duration: 0.9, ease: "power4.out", stagger: 0.14 },
      ).fromTo(
        "[data-hero-fade]",
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, ease: "power3.out", stagger: 0.12 },
        "-=0.5",
      );
      // scroll-linked camera/rotation choreography handled in the scene;
      // HUD de-scopes on scroll for depth
      gsap.to("[data-hero-hud]", {
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        y: -60,
        opacity: 0.2,
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="top" ref={root} className="relative flex min-h-screen flex-col overflow-hidden">
      {/* Full-bleed WebGL canvas */}
      <div className="absolute inset-0">
        <WebGlBoundary>
          {hasWebGL ? (
            <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 5.2], fov: 45 }}>
              <QuantumGyroCore />
              <fog attach="fog" args={["#06070B", 6, 14]} />
            </Canvas>
          ) : (
            <div className="flex h-full items-center justify-center">
              <p className="font-mono text-xs text-bone/40">WebGL unavailable — editorial mode.</p>
            </div>
          )}
        </WebGlBoundary>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/70 via-transparent to-obsidian" />
      </div>

      {/* Editorial overlay */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-6 pt-24">
        <p data-hero-fade className="font-mono text-xs tracking-[0.5em] text-gold opacity-0">
          01 — KINETIC IDENTITY / PROCEDURAL WEBGL
        </p>
        <h1 className="mt-6 font-display font-extrabold leading-[0.95]">
          {TITLE.map((line, li) => (
            <span key={line} className="block overflow-hidden">
              <span
                data-hero-word
                className={`block text-[clamp(2.25rem,7.2vw,6.75rem)] tracking-tight opacity-0 ${
                  li === 1 ? "text-outline" : ""
                }`}
              >
                {line}
              </span>
            </span>
          ))}
        </h1>
        <p data-hero-fade className="mt-8 max-w-md text-sm leading-relaxed text-bone/60 opacity-0">
          An editorial dark-luxury spatial studio benchmark — articulated gyroscopic cores,
          GLSL holography and GSAP-choreographed typography, rendered live in your browser.
        </p>
        <div data-hero-fade className="mt-10 flex gap-4 opacity-0">
          <a
            href="#lab"
            className="rounded-full border border-gold/70 bg-gold/10 px-6 py-3 font-mono text-xs tracking-widest text-gold transition-all hover:bg-gold hover:text-obsidian"
          >
            ENTER THE LAB ↓
          </a>
          <a
            href="#capabilities"
            className="rounded-full border hairline px-6 py-3 font-mono text-xs tracking-widest text-bone/70 transition-colors hover:border-bone/40"
          >
            CAPABILITIES
          </a>
        </div>
      </div>

      {/* Telemetry HUD */}
      <div
        data-hero-hud
        className="absolute bottom-8 right-6 z-10 rounded-lg border border-cyan/25 bg-obsidian/70 px-4 py-3 font-mono text-[10px] leading-relaxed text-cyan/90 backdrop-blur"
      >
        <p className="text-bone/50">TELEMETRY // AETHERIA-01</p>
        <p>RENDER&nbsp;&nbsp;: {hasWebGL ? "WEBGL LIVE" : "STATIC FALLBACK"}</p>
        <p>FRAME&nbsp;&nbsp;&nbsp;: {fps} FPS</p>
        <p>SCENE&nbsp;&nbsp;&nbsp;: GYROCORE v1 · SAT×3 · PTCL×900</p>
        <p>SHADER&nbsp;&nbsp;: GLSL ES 3.0 · DPR [1,2]</p>
      </div>

      {/* Scroll cue */}
      <div className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2">
        <div data-hero-fade className="flex flex-col items-center gap-2 opacity-0">
          <span className="font-mono text-[10px] tracking-[0.4em] text-bone/40">SCROLL</span>
          <span className="block h-10 w-px animate-pulse bg-gradient-to-b from-gold to-transparent" />
        </div>
      </div>
    </section>
  );
}
