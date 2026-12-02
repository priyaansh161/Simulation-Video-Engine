// CHOREOGRAPHED POV NEAR-MISS INTERACTIONS (engine v4 · Awkward Scale signature):
// Sends flat low-poly props (stop sign, sheared steel lamppost, windowed facade slab, steel girder,
// superheated stratospheric concrete chunk) whipping dangerously close across the POV camera lens
// and rocketing away into the vortex. Computed in camera space so every near-miss lands crisply
// regardless of continuous camera movement. Zero textures — 100% flat-shaded PAL primitives.
import React, { useMemo } from "react";
import * as THREE from "three";
import { PAL } from "./Flat";
import type { V3 } from "../physics/sim";

export type NearMissKind = "stopSign" | "lamppost" | "facadeWall" | "waterTankFacade" | "steelGirder" | "glowingSlab" | "mantleBoulder";

export type NearMissEvent = {
  id: string;
  kind: NearMissKind;
  /** Peak closest-approach time (seconds on the composition timeline). */
  at: number;
  /** Total flyby window duration (default 1.35 s). */
  dur?: number;
  /** +1 sweeps left-to-right, -1 sweeps right-to-left. */
  side?: 1 | -1;
};

/** Subtle camera air-buffet shudder amplitude (metres) right as a near-miss prop whips past the lens. */
export function nearMissBuffet(events: NearMissEvent[], t: number): number {
  let maxA = 0;
  for (const ev of events) {
    const dt = Math.abs(t - ev.at);
    if (dt < 0.35) {
      const k = 1 - dt / 0.35;
      maxA = Math.max(maxA, k * k * 0.16);
    }
  }
  return maxA;
}

const StopSignProp: React.FC = () => (
  <group>
    <mesh castShadow>
      <cylinderGeometry args={[0.045, 0.05, 2.8, 6]} />
      <meshStandardMaterial color={PAL.grey} flatShading roughness={1} />
    </mesh>
    <mesh position={[0, 1.18, 0.04]} rotation={[Math.PI / 2, Math.PI / 8, 0]} castShadow>
      <cylinderGeometry args={[0.42, 0.42, 0.05, 8]} />
      <meshStandardMaterial color={PAL.red} flatShading roughness={1} />
    </mesh>
    <mesh position={[0, 1.18, 0.072]} rotation={[Math.PI / 2, Math.PI / 8, 0]}>
      <cylinderGeometry args={[0.35, 0.35, 0.02, 8]} />
      <meshStandardMaterial color={PAL.white} flatShading roughness={1} />
    </mesh>
    <mesh position={[0, 1.18, 0.088]} rotation={[Math.PI / 2, Math.PI / 8, 0]}>
      <cylinderGeometry args={[0.31, 0.31, 0.02, 8]} />
      <meshStandardMaterial color={PAL.red} flatShading roughness={1} />
    </mesh>
  </group>
);

const LamppostProp: React.FC = () => (
  <group>
    {/* Bent sheared dark steel pole */}
    <mesh castShadow>
      <cylinderGeometry args={[0.065, 0.095, 4.8, 6]} />
      <meshStandardMaterial color={PAL.dark} flatShading roughness={1} />
    </mesh>
    {/* Mounting base plate ripped off curb */}
    <mesh position={[0, -2.35, 0]}>
      <boxGeometry args={[0.36, 0.12, 0.36]} />
      <meshStandardMaterial color={PAL.concrete} flatShading roughness={1} />
    </mesh>
    {/* Horizontal lamp arm */}
    <mesh position={[0.68, 2.28, 0]} rotation={[0, 0, -0.14]} castShadow>
      <boxGeometry args={[1.45, 0.09, 0.09]} />
      <meshStandardMaterial color={PAL.dark} flatShading roughness={1} />
    </mesh>
    {/* Lamp housing + bright warm bulb */}
    <mesh position={[1.32, 2.18, 0]} castShadow>
      <boxGeometry args={[0.48, 0.16, 0.24]} />
      <meshStandardMaterial color={PAL.grey} flatShading roughness={1} />
    </mesh>
    <mesh position={[1.32, 2.08, 0]}>
      <boxGeometry args={[0.38, 0.06, 0.18]} />
      <meshStandardMaterial color="#fff1b8" emissive="#ffe58f" emissiveIntensity={0.65} flatShading roughness={1} />
    </mesh>
  </group>
);

const FacadeWallProp: React.FC = () => (
  <group>
    <mesh castShadow>
      <boxGeometry args={[4.4, 2.7, 0.36]} />
      <meshStandardMaterial color="#8fb3d1" flatShading roughness={1} />
    </mesh>
    {[-1.35, 0, 1.35].map((x, i) => (
      <mesh key={i} position={[x, 0.08, 0.2]}>
        <boxGeometry args={[0.85, 1.35, 0.08]} />
        <meshStandardMaterial color={i === 1 ? "#ffe9a6" : "#3a5f8a"} flatShading roughness={1} />
      </mesh>
    ))}
    {/* Bent red rooftop antenna tangled with the facade slab */}
    <mesh position={[1.5, 2.1, -0.1]} rotation={[0.2, 0, -0.35]}>
      <boxGeometry args={[0.12, 2.4, 0.12]} />
      <meshStandardMaterial color={PAL.red} flatShading roughness={1} />
    </mesh>
  </group>
);

const SteelGirderProp: React.FC = () => (
  <group>
    {/* I-beam web + two flanges */}
    <mesh castShadow>
      <boxGeometry args={[5.2, 0.32, 0.08]} />
      <meshStandardMaterial color="#4b5563" flatShading roughness={1} />
    </mesh>
    <mesh position={[0, 0.18, 0]}>
      <boxGeometry args={[5.2, 0.07, 0.32]} />
      <meshStandardMaterial color="#6b7280" flatShading roughness={1} />
    </mesh>
    <mesh position={[0, -0.18, 0]}>
      <boxGeometry args={[5.2, 0.07, 0.32]} />
      <meshStandardMaterial color="#6b7280" flatShading roughness={1} />
    </mesh>
    {/* Shattered blue glass window frame hooked onto girder */}
    <mesh position={[0.9, 0.65, 0.25]} rotation={[0.4, 0.3, -0.25]}>
      <boxGeometry args={[1.4, 1.1, 0.08]} />
      <meshStandardMaterial color="#5889ba" flatShading roughness={0.6} transparent opacity={0.85} />
    </mesh>
  </group>
);

const GlowingSlabProp: React.FC = () => (
  <group>
    <mesh>
      <dodecahedronGeometry args={[1.05, 0]} />
      <meshStandardMaterial color="#6e5a4b" emissive="#ff5e1a" emissiveIntensity={1.35} flatShading roughness={1} />
    </mesh>
    {/* Glowing superheated rebar spikes */}
    <mesh position={[0.9, 0.2, 0.1]} rotation={[0, 0, -0.4]}>
      <boxGeometry args={[1.8, 0.08, 0.08]} />
      <meshStandardMaterial color="#ff9d3b" emissive="#ff6b1a" emissiveIntensity={2.0} flatShading />
    </mesh>
    <mesh position={[-0.7, -0.4, -0.2]} rotation={[0.3, 0.2, 0.5]}>
      <boxGeometry args={[1.5, 0.07, 0.07]} />
      <meshStandardMaterial color="#ff9d3b" emissive="#ff6b1a" emissiveIntensity={2.0} flatShading />
    </mesh>
    {/* Trailing glowing low-poly sparks */}
    {[[-1.4, 0.3, -0.4, 0.24], [-2.1, -0.15, -0.8, 0.18], [-2.8, 0.2, -1.2, 0.13]].map(([x, y, z, s], i) => (
      <mesh key={i} position={[x, y, z]}>
        <icosahedronGeometry args={[s, 0]} />
        <meshStandardMaterial color="#ffd26a" emissive="#ff7b1a" emissiveIntensity={2.4} flatShading />
      </mesh>
    ))}
  </group>
);

const WaterTankFacadeProp: React.FC = () => (
  <group>
    <FacadeWallProp />
    {/* Iconic black Sintex rooftop water tank tumbling alongside the facade slab */}
    <mesh position={[-1.4, 1.9, 0.2]} rotation={[0.3, 0, 0.4]} castShadow>
      <cylinderGeometry args={[0.68, 0.68, 1.35, 8]} />
      <meshStandardMaterial color="#1f2630" flatShading roughness={1} />
    </mesh>
    <mesh position={[-1.4, 2.6, 0.2]} rotation={[0.3, 0, 0.4]}>
      <cylinderGeometry args={[0.32, 0.32, 0.16, 8]} />
      <meshStandardMaterial color="#3d4756" flatShading roughness={1} />
    </mesh>
  </group>
);

const MantleBoulderProp: React.FC = () => (
  <group scale={0.42}>
    <mesh>
      <dodecahedronGeometry args={[0.95, 0]} />
      <meshStandardMaterial color="#2a1d19" emissive="#d94412" emissiveIntensity={0.85} flatShading roughness={1} />
    </mesh>
    <mesh position={[0.45, 0.35, 0.45]}>
      <icosahedronGeometry args={[0.65, 0]} />
      <meshBasicMaterial color="#ffd26a" toneMapped={false} />
    </mesh>
    {[[-1.5, 0.25, -0.5, 0.28], [-2.3, -0.2, -1.0, 0.22], [-3.2, 0.15, -1.5, 0.15]].map(([x, y, z, s], i) => (
      <mesh key={i} position={[x, y, z]}>
        <boxGeometry args={[s, s, s * 2.4]} />
        <meshBasicMaterial color={i === 0 ? "#fff4b8" : "#ff6b1a"} toneMapped={false} />
      </mesh>
    ))}
  </group>
);

export const NearMissLayer: React.FC<{
  events: NearMissEvent[];
  camPos: V3;
  camLook: V3;
  t: number;
}> = ({ events, camPos, camLook, t }) => {
  const basis = useMemo(() => {
    const cp = new THREE.Vector3(...camPos);
    const cl = new THREE.Vector3(...camLook);
    const fwd = cl.clone().sub(cp).normalize();
    const worldUp = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3().crossVectors(fwd, worldUp).normalize();
    const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
    return { cp, fwd, right, up };
  }, [camPos[0], camPos[1], camPos[2], camLook[0], camLook[1], camLook[2]]);

  return (
    <group>
      {events.map((ev) => {
        const dur = ev.dur ?? 1.4;
        const half = dur / 2;
        if (t < ev.at - half || t > ev.at + half) return null;
        // u in [-1, +1], 0 = peak closest approach right in front of the lens!
        const u = (t - ev.at) / half;
        const side = ev.side ?? 1;

        // Distance ahead of lens: sweeps from 24 m ahead -> 2.6 m (dramatic near-miss!) -> whips off to side/behind
        const nearZ = ev.kind === "facadeWall" ? 4.4 : ev.kind === "lamppost" ? 3.2 : 2.5;
        const distFwd = u < 0
          ? nearZ + (-u) * (-u) * 24
          : nearZ - u * 4.8;
        // Sweeps aggressively across the frame from one side toward the opposite edge
        const lat = side * (u * 5.8 + 0.55 * (1 - u * u));
        // Slight rising arc as tornado updraft pulls it skyward after passing the lens
        const vert = -0.35 + u * 1.45 + Math.sin(u * Math.PI) * 0.25;

        const worldPos = basis.cp.clone()
          .addScaledVector(basis.fwd, distFwd)
          .addScaledVector(basis.right, lat)
          .addScaledVector(basis.up, vert);

        // High-energy deterministic 3D tumble
        const spinT = (t - (ev.at - half)) * 6.8;
        const rot: V3 = [
          spinT * 0.9 + (ev.kind === "lamppost" ? 1.1 : 0.4),
          spinT * 1.25 * side,
          spinT * 0.75 + (ev.kind === "lamppost" ? 0.8 : 0.2),
        ];

        return (
          <group key={ev.id} position={[worldPos.x, worldPos.y, worldPos.z]} rotation={rot}>
            {ev.kind === "stopSign" && <StopSignProp />}
            {ev.kind === "lamppost" && <LamppostProp />}
            {ev.kind === "facadeWall" && <FacadeWallProp />}
            {ev.kind === "waterTankFacade" && <WaterTankFacadeProp />}
            {ev.kind === "steelGirder" && <SteelGirderProp />}
            {ev.kind === "glowingSlab" && <GlowingSlabProp />}
            {ev.kind === "mantleBoulder" && <MantleBoulderProp />}
          </group>
        );
      })}
    </group>
  );
};
