import { Suspense, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { StudioEnvironment } from "../three/QuantumGyroCore";
import WebGlBoundary from "./WebGlBoundary";
import { useIsWebGL } from "../lib/hooks";
import {
  HelixTower,
  KineticTorusSculpture,
  MoodLights,
  WaveTerrain,
  type LabProps,
} from "../three/ModelLabArt";

type ModelKey = "torus" | "tower" | "wave";
type Mood = LabProps["mood"];

const MODELS: { key: ModelKey; label: string; index: string; note: string }[] = [
  { key: "torus", label: "Kinetic Torus Sculpture", index: "01", note: "Procedural torus knot · physical metal · orbiting light rings" },
  { key: "tower", label: "Helix Architecture Tower", index: "02", note: "26 instanced twisting floors · glass transmission core" },
  { key: "wave", label: "Holographic Wave Terrain", index: "03", note: "Custom GLSL vertex/fragment shader · glowing contour lines" },
];

const MOODS: { key: Mood; label: string }[] = [
  { key: "gold", label: "Obsidian Gold" },
  { key: "cyan", label: "Cyber Cyan" },
  { key: "solar", label: "Solar Flare" },
];

const STAGE: Record<ModelKey, React.ComponentType<LabProps>> = {
  torus: KineticTorusSculpture,
  tower: HelixTower,
  wave: WaveTerrain,
};

export default function ModelLab() {
  const [model, setModel] = useState<ModelKey>("torus");
  const [mood, setMood] = useState<Mood>("gold");
  const [wireframe, setWireframe] = useState(false);
  const [speed, setSpeed] = useState(1);
  const hasWebGL = useIsWebGL();

  const active = MODELS.find((m) => m.key === model)!;
  const Stage = STAGE[model];

  const switchModel = (key: ModelKey) => {
    if (key === model) return;
    setModel(key);
  };

  return (
    <section id="lab" className="relative border-t hairline py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono text-xs tracking-[0.4em] text-cyan">02 — MODEL LAB</p>
            <h2 className="mt-3 font-display text-4xl font-bold md:text-6xl">
              A live procedural
              <br />
              <span className="text-gold">studio stage.</span>
            </h2>
          </div>
          <p className="max-w-sm font-mono text-xs leading-relaxed text-bone/50">
            Three artworks generated entirely in code — zero external model files. Drag to orbit,
            scroll to zoom, retune the rig in real time.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_320px]">
          {/* Stage */}
          <div className="relative h-[420px] overflow-hidden rounded-2xl border hairline bg-[#090B12] md:h-[560px]">
            <WebGlBoundary fallback={null}>
              {hasWebGL ? (
                <Canvas dpr={[1, 2]} camera={{ position: [4.2, 2.4, 4.2], fov: 42 }}>
                  <Suspense fallback={null}>
                    <MoodLights mood={mood} />
                    <Stage wireframe={wireframe} speed={speed} mood={mood} />
                    <ContactShadows position={[0, -1.9, 0]} opacity={0.5} blur={2.4} scale={10} />
                    <StudioEnvironment />
                    <OrbitControls
                      makeDefault
                      enablePan={false}
                      minDistance={3}
                      maxDistance={12}
                      dampingFactor={0.08}
                    />
                  </Suspense>
                </Canvas>
              ) : (
                <div className="flex h-full items-center justify-center">
                  <p className="font-mono text-xs text-bone/40">WebGL unavailable — static stage.</p>
                </div>
              )}
            </WebGlBoundary>
            <div className="pointer-events-none absolute left-4 top-4 rounded border border-cyan/30 bg-obsidian/70 px-2 py-1 font-mono text-[10px] tracking-widest text-cyan backdrop-blur">
              LIVE · {active.index}/03
            </div>
          </div>

          {/* Inspector */}
          <aside className="flex flex-col gap-5 rounded-2xl border hairline bg-[#0A0C13] p-5">
            <p className="font-mono text-[10px] tracking-[0.35em] text-bone/40">MODEL SELECT</p>
            <div className="flex flex-col gap-2">
              {MODELS.map((m) => (
                <button
                  key={m.key}
                  onClick={() => switchModel(m.key)}
                  aria-pressed={m.key === model}
                  className={`group rounded-lg border px-3 py-2.5 text-left transition-all duration-300 ${
                    m.key === model
                      ? "border-gold/70 bg-gold/10"
                      : "hairline hover:border-bone/30"
                  }`}
                >
                  <span className="flex items-center justify-between">
                    <span className="text-sm font-medium">{m.label}</span>
                    <span className="font-mono text-[10px] text-bone/40 group-hover:text-gold">
                      {m.index}
                    </span>
                  </span>
                  <span className="mt-0.5 block font-mono text-[10px] text-bone/40">{m.note}</span>
                </button>
              ))}
            </div>

            <p className="font-mono text-[10px] tracking-[0.35em] text-bone/40">LIGHTING MOOD</p>
            <div className="grid grid-cols-3 gap-2">
              {MOODS.map((m) => (
                <button
                  key={m.key}
                  onClick={() => setMood(m.key)}
                  aria-pressed={mood === m.key}
                  className={`rounded-md border px-1 py-2 font-mono text-[10px] transition-colors ${
                    mood === m.key
                      ? "border-cyan/70 bg-cyan/10 text-cyan"
                      : "hairline text-bone/50 hover:border-bone/30"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <label className="flex items-center justify-between gap-3 text-sm">
              <span className="text-bone/70">Wireframe</span>
              <button
                onClick={() => setWireframe((w) => !w)}
                aria-pressed={wireframe}
                className={`relative h-6 w-11 rounded-full border transition-colors ${
                  wireframe ? "border-gold/70 bg-gold/30" : "hairline bg-bone/5"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-bone transition-transform ${
                    wireframe ? "translate-x-[22px]" : "translate-x-0.5"
                  }`}
                />
              </button>
            </label>

            <label className="block">
              <span className="flex justify-between text-sm text-bone/70">
                <span>Rotation speed</span>
                <span className="font-mono text-xs text-gold">{speed.toFixed(2)}×</span>
              </span>
              <input
                type="range"
                min={0}
                max={2.5}
                step={0.05}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="mt-2 w-full accent-[#E6B86A]"
              />
            </label>

            <div className="mt-auto border-t hairline pt-4 font-mono text-[10px] leading-relaxed text-bone/40">
              R3F v9 · drei v10 · dpr cap [1,2]
              <br />
              geometries disposed on unmount · OrbitControls damped
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
