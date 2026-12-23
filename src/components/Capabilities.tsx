import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const CARDS = [
  {
    title: "Procedural Modeling",
    tag: "GEOMETRY",
    body: "Torus knots, instanced towers and faceted cores generated from math — no asset pipeline, no broken URLs.",
    diagram: (
      <svg viewBox="0 0 100 60" className="h-16 w-full">
        <circle cx="50" cy="30" r="22" fill="none" stroke="#E6B86A" strokeWidth="1" className="origin-center animate-[spin_9s_linear_infinite]" strokeDasharray="6 4" />
        <circle cx="50" cy="30" r="12" fill="none" stroke="#38BDF8" strokeWidth="1" strokeDasharray="3 5" />
        <circle cx="50" cy="30" r="3" fill="#E6B86A" />
      </svg>
    ),
  },
  {
    title: "Custom GLSL Shading",
    tag: "SHADERS",
    body: "Vertex-displaced terrain with glowing contour lines written by hand — uniforms live-tuned at 60fps.",
    diagram: (
      <svg viewBox="0 0 100 60" className="h-16 w-full">
        {[14, 24, 34, 44].map((y, i) => (
          <path key={y} d={`M8 ${y} Q 30 ${y - 8 - i * 2} 50 ${y} T 92 ${y}`} fill="none" stroke={i % 2 ? "#38BDF8" : "#E6B86A"} strokeWidth="1" opacity={0.8 - i * 0.15} />
        ))}
      </svg>
    ),
  },
  {
    title: "Kinetic Typography",
    tag: "MOTION",
    body: "Split-word reveals, scroll-scrubbed cameras and staggered ScrollTrigger timelines, cleaned by gsap.context().",
    diagram: (
      <svg viewBox="0 0 100 60" className="h-16 w-full">
        <rect x="10" y="16" width="8" height="28" fill="#F4F1EA" opacity="0.85" />
        <rect x="24" y="10" width="8" height="40" fill="#E6B86A" opacity="0.85" />
        <rect x="38" y="22" width="8" height="16" fill="#38BDF8" opacity="0.85" />
        <line x1="58" y1="30" x2="92" y2="30" stroke="#F4F1EA" strokeOpacity="0.3" strokeDasharray="2 3" />
        <circle cx="92" cy="30" r="3" fill="#E6B86A" />
      </svg>
    ),
  },
  {
    title: "WebGL Hygiene",
    tag: "PERFORMANCE",
    body: "DPR capped [1,2], damped orbit controls, graceful fallback boundary and clean dispose paths for every geometry.",
    diagram: (
      <svg viewBox="0 0 100 60" className="h-16 w-full">
        <polyline points="8,48 26,30 44,36 62,18 80,24 92,10" fill="none" stroke="#E6B86A" strokeWidth="1.4" />
        <line x1="8" y1="52" x2="92" y2="52" stroke="#F4F1EA" strokeOpacity="0.2" />
        <circle cx="62" cy="18" r="2.5" fill="#38BDF8" />
      </svg>
    ),
  },
];

export default function Capabilities() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;
      gsap.from("[data-cap-card]", {
        scrollTrigger: { trigger: root.current, start: "top 72%", toggleActions: "play none none reverse" },
        y: 64,
        opacity: 0,
        duration: 0.85,
        ease: "power3.out",
        stagger: 0.12,
      });
      gsap.from("[data-cap-head]", {
        scrollTrigger: { trigger: root.current, start: "top 78%", toggleActions: "play none none reverse" },
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="capabilities" ref={root} className="relative border-t hairline py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div data-cap-head>
          <p className="font-mono text-xs tracking-[0.4em] text-gold">04 — CAPABILITIES</p>
          <h2 className="mt-3 max-w-2xl font-display text-4xl font-bold md:text-6xl">
            The engineering <span className="text-cyan">behind the spectacle.</span>
          </h2>
        </div>
        <div className="mt-14 grid gap-5 sm:grid-cols-2">
          {CARDS.map((c) => (
            <article
              key={c.title}
              data-cap-card
              className="group relative overflow-hidden rounded-2xl border hairline bg-[#0A0C13] p-7 transition-all duration-500 hover:-translate-y-1.5 hover:border-gold/50 hover:shadow-[0_24px_60px_-24px_rgba(230,184,106,0.25)]"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] tracking-[0.35em] text-bone/40">{c.tag}</span>
                <span className="h-1.5 w-1.5 rotate-45 bg-cyan/60 transition-transform duration-500 group-hover:rotate-[225deg] group-hover:bg-gold" />
              </div>
              <div className="mt-5 opacity-70 transition-opacity duration-500 group-hover:opacity-100">{c.diagram}</div>
              <h3 className="mt-5 font-display text-xl font-bold">{c.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-bone/55">{c.body}</p>
              <div className="absolute inset-x-0 bottom-0 h-px scale-x-0 bg-gradient-to-r from-gold via-cyan to-transparent transition-transform duration-700 group-hover:scale-x-100" />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
