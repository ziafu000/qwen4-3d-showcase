import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  { n: "01", title: "Field Calibration", body: "Scene graph, camera choreography and reduced-motion contracts defined before a single mesh exists." },
  { n: "02", title: "Procedural Forging", body: "Geometry authored in math: torus knots, twisting floor stacks, GLSL-displaced terrain." },
  { n: "03", title: "Kinetic Choreography", body: "GSAP timelines, ScrollTrigger scrubs and split-word reveals staged against the render loop." },
  { n: "04", title: "Hygiene & Launch", body: "DPR capping, dispose passes, tsc + Vite builds at zero errors, headless verification." },
];

const COUNTERS = [
  { label: "PROCEDURAL MODELS", value: 3, suffix: "" },
  { label: "DRAW-CALL BUDGET", value: 60, suffix: "/s" },
  { label: "EXTERNAL ASSETS", value: 0, suffix: "" },
];

export default function Process() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // scroll-driven progress rail
      gsap.fromTo(
        "[data-rail-fill]",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: "[data-rail]", start: "top 70%", end: "bottom 60%", scrub: reduced ? false : 0.4 },
        },
      );
      if (reduced) return;
      gsap.from("[data-step]", {
        scrollTrigger: { trigger: root.current, start: "top 70%", toggleActions: "play none none reverse" },
        x: -40,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.15,
      });
      // animated counters
      document.querySelectorAll<HTMLElement>("[data-counter]").forEach((el) => {
        const target = Number(el.dataset.counter);
        const obj = { v: 0 };
        gsap.to(obj, {
          v: target,
          duration: 1.6,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
          onUpdate: () => {
            el.textContent = String(Math.round(obj.v));
          },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="process" ref={root} className="relative border-t hairline py-24">
      <div className="mx-auto max-w-7xl px-6">
        <p className="font-mono text-xs tracking-[0.4em] text-cyan">04 — PROCESS</p>
        <h2 className="mt-3 font-display text-4xl font-bold md:text-6xl">
          From void to <span className="text-gold">orbit.</span>
        </h2>

        <div className="mt-16 grid gap-14 lg:grid-cols-[280px_1fr]">
          {/* Progress rail */}
          <div data-rail className="relative hidden h-full min-h-[420px] pl-6 lg:block">
            <div className="absolute left-0 top-0 h-full w-px bg-bone/10" />
            <div
              data-rail-fill
              className="absolute left-0 top-0 h-full w-px origin-top bg-gradient-to-b from-gold to-cyan"
            />
            <div className="sticky top-24">
              <p className="font-mono text-[10px] tracking-[0.35em] text-bone/40">SCROLL PROGRESS</p>
              <p className="mt-2 font-mono text-xs text-gold">RAIL.SCRUB // ACTIVE</p>
            </div>
          </div>

          {/* Steps */}
          <ol className="space-y-10">
            {STEPS.map((s) => (
              <li key={s.n} data-step className="group flex gap-6 border-l hairline pl-8 transition-colors hover:border-gold/60">
                <span className="font-mono text-sm text-gold/80">{s.n}</span>
                <div>
                  <h3 className="font-display text-xl font-bold transition-colors group-hover:text-gold">
                    {s.title}
                  </h3>
                  <p className="mt-2 max-w-lg text-sm leading-relaxed text-bone/55">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Counters */}
        <div className="mt-20 grid gap-6 border-t hairline pt-12 sm:grid-cols-3">
          {COUNTERS.map((c) => (
            <div key={c.label} className="text-center sm:text-left">
              <p className="font-display text-5xl font-extrabold text-bone">
                <span data-counter={c.value}>0</span>
                <span className="text-gold">{c.suffix}</span>
              </p>
              <p className="mt-2 font-mono text-[10px] tracking-[0.3em] text-bone/40">{c.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
