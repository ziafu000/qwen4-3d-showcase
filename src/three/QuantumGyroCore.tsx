import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { usePrefersReducedMotion } from "../lib/hooks";

/** Volumetric particle field drifting around the core. */
function ParticleField() {
  const ref = useRef<THREE.Points>(null!);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const n = 900;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = 2.2 + Math.random() * 4.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.6;
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.02,
        color: new THREE.Color("#E6B86A"),
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.03;
  });

  return <points ref={ref} geometry={geo} material={mat} />;
}

/** Orbiting kinetic satellites on tilted elliptical paths. */
function Satellites() {
  const group = useRef<THREE.Group>(null!);
  const sats = useMemo(
    () =>
      [0, 1, 2].map((i) => ({
        radius: 1.9 + i * 0.55,
        speed: 0.5 + i * 0.22,
        tilt: 0.35 + i * 0.5,
        phase: i * 2.1,
        color: i % 2 === 0 ? "#38BDF8" : "#E6B86A",
      })),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    group.current?.children.forEach((sat, i) => {
      const s = sats[i];
      sat.position.set(
        Math.cos(t * s.speed + s.phase) * s.radius,
        Math.sin(t * s.speed * 0.8 + s.phase) * Math.sin(s.tilt) * 1.4,
        Math.sin(t * s.speed + s.phase) * s.radius,
      );
    });
  });

  return (
    <group ref={group}>
      {sats.map((s, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshStandardMaterial
            color={s.color}
            emissive={s.color}
            emissiveIntensity={2.2}
            roughness={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Articulated multi-ring metallic gyroscope + iridescent faceted core. */
export default function QuantumGyroCore() {
  const root = useRef<THREE.Group>(null!);
  const ringA = useRef<THREE.Mesh>(null!);
  const ringB = useRef<THREE.Mesh>(null!);
  const ringC = useRef<THREE.Mesh>(null!);
  const core = useRef<THREE.Mesh>(null!);
  const parallax = useRef({ x: 0, y: 0 });
  const scroll = useRef(0);
  const reduced = usePrefersReducedMotion();

  const metal = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#8a7a5c",
        metalness: 1,
        roughness: 0.22,
        envMapIntensity: 1.4,
      }),
    [],
  );

  const coreMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#cfd8e3",
        metalness: 0.9,
        roughness: 0.12,
        iridescence: 1,
        iridescenceIOR: 1.6,
        flatShading: true,
        envMapIntensity: 2,
      }),
    [],
  );

  useFrame(({ clock, pointer }) => {
    const t = clock.elapsedTime;
    if (root.current) {
      // mouse-reactive parallax + scroll-linked choreography
      parallax.current.x += (pointer.x * 0.35 - parallax.current.x) * 0.05;
      parallax.current.y += (pointer.y * 0.25 - parallax.current.y) * 0.05;
      const targetRotY = parallax.current.x + scroll.current * Math.PI * 0.6;
      const targetRotX = -parallax.current.y + scroll.current * 0.4;
      root.current.rotation.y += (targetRotY - root.current.rotation.y) * 0.04;
      root.current.rotation.x += (targetRotX - root.current.rotation.x) * 0.04;
      root.current.position.y = Math.sin(t * 0.6) * 0.08;
    }
    if (reduced) return;
    const sp = 1 + scroll.current * 1.5;
    ringA.current?.rotation.set(0, 0, t * 0.7 * sp);
    ringB.current?.rotation.set(t * 0.55 * sp, 0, Math.PI / 2.4);
    ringC.current?.rotation.set(0, -t * 0.9 * sp, Math.PI / 3);
    core.current?.rotation.set(t * 0.25, t * 0.4 * sp, 0);
  });

  // capture scroll progress on the page
  useFrame(() => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scroll.current = Math.min(1, window.scrollY / max);
  });

  return (
    <group>
      <group ref={root}>
        <group>
          <mesh ref={ringA} material={metal}>
            <torusGeometry args={[1.45, 0.035, 24, 128]} />
          </mesh>
          <mesh ref={ringB} rotation-x={Math.PI / 2.4} material={metal}>
            <torusGeometry args={[1.15, 0.03, 24, 128]} />
          </mesh>
          <mesh ref={ringC} rotation-y={Math.PI / 3} material={metal}>
            <torusGeometry args={[0.85, 0.025, 24, 128]} />
          </mesh>
        </group>
        <mesh ref={core} material={coreMat}>
          <icosahedronGeometry args={[0.52, 0]} />
        </mesh>
        <mesh scale={0.62}>
          <icosahedronGeometry args={[0.52, 1]} />
          <meshBasicMaterial color="#E6B86A" wireframe transparent opacity={0.25} />
        </mesh>
      </group>
      <Satellites />
      <ParticleField />
      {/* Studio rig */}
      <ambientLight intensity={0.25} />
      <directionalLight position={[4, 6, 4]} intensity={2.2} color="#FFF3DD" />
      <pointLight position={[-5, -2, -3]} intensity={12} color="#38BDF8" />
      <pointLight position={[5, 1, -4]} intensity={8} color="#E6B86A" />
      <StudioEnvironment />
    </group>
  );
}

/** Self-contained studio environment — no network fetch, no broken URLs. */
export function StudioEnvironment() {
  return (
    <Environment resolution={128}>
      <Lightformer intensity={4} position={[0, 5, -9]} scale={[10, 10, 1]} color="#FFF3DD" />
      <Lightformer intensity={2} position={[-5, 1, -1]} scale={[10, 2, 1]} color="#38BDF8" />
      <Lightformer intensity={2.5} position={[5, 1, -1]} scale={[10, 2, 1]} color="#E6B86A" />
      <Lightformer intensity={1.5} position={[0, -5, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} color="#F4F1EA" />
    </Environment>
  );
}
