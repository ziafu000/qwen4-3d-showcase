import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const counter = { v: 0 };
      gsap.to(counter, {
        v: 100,
        duration: 1.6,
        ease: "power2.inOut",
        onUpdate: () => setPct(Math.round(counter.v)),
      });
      gsap.to(root, { opacity: 0, duration: 0.5, delay: 1.9, ease: "power2.out" });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-obsidian"
      aria-hidden="true"
    >
      <p className="font-mono text-xs tracking-[0.5em] text-gold/70">AETHERIA</p>
      <div className="mt-8 h-px w-56 overflow-hidden bg-bone/10">
        <div
          className="h-full bg-gradient-to-r from-gold to-cyan transition-[width] duration-100"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-4 font-mono text-[10px] tracking-widest text-bone/40">
        CALIBRATING SPATIAL FIELD — {pct}%
      </p>
    </div>
  );
}
