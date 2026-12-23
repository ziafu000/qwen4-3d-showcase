import { useEffect, useRef } from "react";
import gsap from "gsap";

const LINKS = [
  { href: "#lab", label: "Model Lab" },
  { href: "#reel", label: "Motion Reel" },
  { href: "#capabilities", label: "Capabilities" },
  { href: "#process", label: "Process" },
];

export default function Header() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(root.current, { y: -40, opacity: 0, duration: 0.8, delay: 2.1, ease: "power3.out" });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <header
      ref={root}
      className="fixed inset-x-0 top-0 z-50 border-b hairline bg-obsidian/70 backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <a href="#top" className="flex items-center gap-3 group">
          <span className="block h-2 w-2 rotate-45 bg-gold transition-transform duration-500 group-hover:rotate-[225deg]" />
          <span className="font-display text-lg font-bold tracking-[0.25em]">AETHERIA</span>
          <span className="hidden font-mono text-[10px] tracking-widest text-bone/40 sm:block">
            SPATIAL KINETIC STUDIO
          </span>
        </a>
        <nav className="flex items-center gap-6">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="hidden font-mono text-xs tracking-widest text-bone/60 transition-colors hover:text-gold md:block"
            >
              {l.label}
            </a>
          ))}
          <span className="font-mono text-[10px] text-cyan/80">v1.0 · WEBGL LIVE</span>
        </nav>
      </div>
    </header>
  );
}
