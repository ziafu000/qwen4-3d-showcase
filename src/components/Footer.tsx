import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function Footer() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const btn = root.current?.querySelector<HTMLButtonElement>("[data-backtop]");
    if (!btn) return;
    const onClick = () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    };
    btn.addEventListener("click", onClick);
    // magnetic micro-interaction
    const ctx = gsap.context(() => {
      const magnet = { x: 0, y: 0 };
      const onMove = (e: MouseEvent) => {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        gsap.to(magnet, {
          x: dx * 0.12,
          y: dy * 0.12,
          duration: 0.4,
          ease: "power2.out",
          onUpdate: () => gsap.set(btn, { x: magnet.x, y: magnet.y }),
        });
      };
      const onLeave = () => gsap.to(magnet, { x: 0, y: 0, duration: 0.5, onUpdate: () => gsap.set(btn, { x: magnet.x, y: magnet.y }) });
      btn.addEventListener("mousemove", onMove);
      btn.addEventListener("mouseleave", onLeave);
      return () => {
        btn.removeEventListener("click", onClick);
        btn.removeEventListener("mousemove", onMove);
        btn.removeEventListener("mouseleave", onLeave);
      };
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <footer ref={root} className="relative z-10 border-t hairline py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-wrap items-end justify-between gap-10">
          <div>
            <p className="font-display text-6xl font-extrabold leading-none md:text-8xl">
              AETHE<span className="text-outline">RIA</span>
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-bone/50">
              Spatial Kinetic Studio — a benchmark showcase of procedural WebGL, custom shaders
              and GSAP choreography. Built in code, rendered in your browser.
            </p>
          </div>
          <button
            data-backtop
            className="rounded-full border border-gold/60 px-7 py-3 font-mono text-xs tracking-[0.3em] text-gold transition-colors hover:bg-gold hover:text-obsidian"
          >
            ↑ BACK TO ORBIT
          </button>
        </div>
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t hairline pt-6 font-mono text-[10px] tracking-widest text-bone/35">
          <span>© 2026 AETHERIA STUDIO</span>
          <span>VITE · REACT 19 · R3F v9 · DREI v10 · GSAP · THREE</span>
          <span className="text-cyan/70">STATUS: LIVE RENDER</span>
        </div>
      </div>
    </footer>
  );
}
