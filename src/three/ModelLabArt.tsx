import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export interface LabProps {
  wireframe: boolean;
  speed: number;
  mood: "gold" | "cyan" | "solar";
}

const MOOD_COLORS: Record<LabProps["mood"], { key: string; rim: string; fill: string }> = {
  gold: { key: "#FFF0D4", rim: "#E6B86A", fill: "#E6B86A" },
  cyan: { key: "#E0F4FF", rim: "#38BDF8", fill: "#38BDF8" },
  solar: { key: "#FFE9C7", rim: "#FF9D5C", fill: "#FFC24B" },
};

export function MoodLights({ mood }: { mood: LabProps["mood"] }) {
  const c = MOOD_COLORS[mood];
  return (
    <>
      <ambientLight intensity={0.3} color={c.fill} />
      <directionalLight position={[5, 7, 4]} intensity={2.4} color={c.key} />
      <pointLight position={[-6, -2, -4]} intensity={16} color={c.rim} />
      <pointLight position={[6, 2, -5]} intensity={10} color={c.fill} />
    </>
  );
}

/* 1 — Kinetic Torus Sculpture */
export function KineticTorusSculpture({ wireframe, speed, mood }: LabProps) {
  const knot = useRef<THREE.Mesh>(null!);
  const rings = useRef<THREE.Group>(null!);

  const geo = useMemo(() => new THREE.TorusKnotGeometry(1, 0.32, 220, 36, 2, 3), []);
  const mat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#C9A25E",
        metalness: 1,
        roughness: 0.18,
        clearcoat: 0.6,
        clearcoatRoughness: 0.25,
        envMapIntensity: 1.6,
      }),
    [],
  );
  mat.wireframe = wireframe;

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    if (knot.current) {
      knot.current.rotation.x += delta * 0.25 * speed;
      knot.current.rotation.y += delta * 0.35 * speed;
    }
    rings.current?.children.forEach((ring, i) => {
      ring.rotation.z = t * (0.4 + i * 0.2) * speed;
      ring.rotation.x = t * 0.2 * (i + 1) * speed;
    });
  });

  return (
    <group>
      <mesh ref={knot} geometry={geo} material={mat} />
      <group ref={rings}>
        {[1.9, 2.25].map((r, i) => (
          <mesh key={i} rotation-x={i * 0.7}>
            <torusGeometry args={[r, 0.012, 12, 160]} />
            <meshBasicMaterial color={MOOD_COLORS[mood].rim} transparent opacity={0.7} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* 2 — Helix Architecture Tower */
export function HelixTower({ wireframe, speed }: LabProps) {
  const floors = useRef<THREE.Group>(null!);

  useFrame(({ clock }, delta) => {
    if (floors.current) floors.current.rotation.y += delta * 0.18 * speed;
    const t = clock.elapsedTime;
    floors.current?.children.forEach((f, i) => {
      f.rotation.y = t * speed * 0.3 * ((i % 7) - 3) * 0.15;
    });
  });

  const floorGeo = useMemo(() => new THREE.BoxGeometry(2.2, 0.06, 2.2), []);
  const floorMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#3A3F4D", metalness: 0.85, roughness: 0.35 }),
    [],
  );
  const glassMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#9ED7F5",
        metalness: 0,
        roughness: 0.08,
        transmission: 0.85,
        thickness: 0.6,
        transparent: true,
        opacity: 0.85,
      }),
    [],
  );

  const FLOORS = 26;
  return (
    <group position={[0, -1.6, 0]}>
      <mesh>
        <cylinderGeometry args={[0.28, 0.28, 4.4, 24]} />
        <primitive object={glassMat} attach="material" />
      </mesh>
      <group ref={floors}>
        {Array.from({ length: FLOORS }, (_, i) => {
          const y = i * 0.17;
          const scale = 1 - i * 0.018;
          const twist = i * 0.12;
          return (
            <mesh
              key={i}
              geometry={floorGeo}
              material={wireframe ? undefined : floorMat}
              position={[0, y, 0]}
              rotation-y={twist}
              scale={[scale, 1, scale]}
            >
              {wireframe && <meshStandardMaterial wireframe color="#E6B86A" />}
            </mesh>
          );
        })}
      </group>
      {/* spire */}
      <mesh position={[0, 4.7, 0]}>
        <coneGeometry args={[0.08, 0.8, 12]} />
        <meshStandardMaterial color="#E6B86A" metalness={1} roughness={0.2} emissive="#E6B86A" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
}

/* 3 — Holographic Wave Terrain (custom GLSL) */
const WAVE_VERT = /* glsl */ `
  uniform float uTime;
  varying float vHeight;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    float h = sin(p.x * 2.1 + uTime * 1.4) * 0.24
            + sin(p.y * 3.0 - uTime * 1.1) * 0.18
            + sin((p.x + p.y) * 1.6 + uTime * 0.8) * 0.12;
    p.z += h;
    vHeight = h;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const WAVE_FRAG = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying float vHeight;
  varying vec2 vUv;
  void main() {
    float lines = smoothstep(0.46, 0.5, abs(fract(vHeight * 5.0 + 0.5) - 0.5));
    vec3 col = mix(uColorA, uColorB, smoothstep(-0.4, 0.45, vHeight));
    col += lines * uColorB * 1.6;
    float grid = smoothstep(0.02, 0.0, abs(fract(vUv.x * 40.0) - 0.5) - 0.47)
               + smoothstep(0.02, 0.0, abs(fract(vUv.y * 40.0) - 0.5) - 0.47);
    col += grid * 0.12;
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function WaveTerrain({ wireframe, speed, mood }: LabProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null!);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color("#0B1E33") },
      uColorB: { value: new THREE.Color(mood === "gold" ? "#E6B86A" : "#38BDF8") },
    }),
    [],
  );

  useFrame((_, delta) => {
    if (matRef.current) matRef.current.uniforms.uTime.value += delta * speed;
  });

  const cA = mood === "solar" ? "#2A1608" : mood === "gold" ? "#131709" : "#0B1E33";
  const cB = mood === "solar" ? "#FFC24B" : mood === "gold" ? "#E6B86A" : "#38BDF8";
  uniforms.uColorA.value.set(cA);
  uniforms.uColorB.value.set(cB);

  return (
    <mesh rotation-x={-Math.PI / 2.35} position={[0, -0.3, 0]}>
      <planeGeometry args={[5.4, 5.4, 110, 110]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={WAVE_VERT}
        fragmentShader={WAVE_FRAG}
        uniforms={uniforms}
        wireframe={wireframe}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
