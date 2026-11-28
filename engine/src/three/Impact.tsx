// IMPACT KIT (engine v3): visible, energy-scaled landing effects in the flat style, plus a world shake that never moves the actor.
// All parts are flat primitives (faceted rings, boxes, low-poly blobs). Everything is a pure function of `k` (seconds since contact)
// and uses Remotion's random(), so frames are identical across render tabs. Put them inside the ThreeCanvas, NOT inside <WorldShake>.
import React from "react";
import * as THREE from "three";
import { random } from "remotion";
import { flatMat, PAL } from "./Flat";

/** Visual scale from impact energy in joules: stool hop ~ 0.3, Burj-spire landing at orbital speed -> 4. */
export const impactScale = (energyJ: number) => Math.min(4, Math.max(0.3, (Math.log10(Math.max(10, energyJ)) - 2) / 2.2));

/** Deterministic decaying shake offset (metres). amp is the peak at k = 0; use camera-distance-scaled amp so it reads on screen. */
export function shakeOffset(k: number, amp: number, life = 0.9, hz = 17): [number, number, number] {
  if (k < 0 || k > life) return [0, 0, 0];
  const d = Math.pow(1 - k / life, 2), ph = k * hz * Math.PI * 2;
  return [Math.sin(ph) * amp * d, Math.sin(ph * 1.3 + 1) * amp * 0.12 * d, Math.cos(ph * 0.83) * amp * 0.8 * d];
}

/**
 * Shake the WORLD (ground, buildings, props), never the actor: wrap the environment in this and keep <Actor> outside it.
 * Do not shake the camera or CSS-translate the frame, since the actor would shake with it (owner feedback, video 001 v2).
 */
export const WorldShake: React.FC<{ k: number; amp: number; life?: number; children: React.ReactNode }> = ({ k, amp, life, children }) => {
  const o = shakeOffset(k, amp, life);
  return <group position={o}>{children}</group>;
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (k: number) => 1 - Math.exp(-k);

const BasicMat: React.FC<{ c: string; o: number }> = ({ c, o }) => <meshBasicMaterial color={c} transparent opacity={o} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} fog={false} />;

/**
 * Landing impact at `origin` (the contact point on the surface, y up). k = seconds since contact (negative = nothing shown).
 * Parts: flash, double shockwave ring, dust puffs, debris chunks, persistent crater + cracks (big hits only).
 * `color` = surface/debris tint, `persist` keeps crater/cracks after the transient parts end.
 */
export const Impact: React.FC<{ origin: THREE.Vector3Tuple; k: number; energyJ: number; color?: string; persist?: boolean; life?: number; debris?: boolean }> = ({ origin, k, energyJ, color = PAL.grey, persist = true, life = 2.4, debris = true }) => {
  if (k < 0) return null;
  const s = impactScale(energyJ), big = s > 1.4;
  const live = k < life, f = Math.min(1, k / life);
  const R = 1.5 * s, dz = 0.4 + 0.25 * s; // outer ring radius (m)
  return (
    <group position={origin} >
      {live && (
        <>
          {/* flash: bright faceted disc, gone in 0.25 s */}
          {k < 0.25 && <mesh position={[0, 0.15, 0]} scale={[(1 + k * 10) * dz, 1, (1 + k * 10) * dz]}><cylinderGeometry args={[1.3, 1.3, 0.05, 8]} /><BasicMat c="#ffffff" o={1 - k / 0.25} /></mesh>}
          {/* double shockwave ring */}
          {[0, 0.12].map((d, i) => { const kk = Math.max(0, k - d), r = R * 1.6 * ease(kk * 3.2) + 0.2, o = Math.max(0, 1 - kk / (life * 0.7)) * (i ? 0.7 : 1); return kk > 0 || i === 0 ? (
            <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06 + i * 0.02, 0]}><ringGeometry args={[r * 0.82, r, 24]} /><BasicMat c={i ? "#7fe9ff" : "#ffffff"} o={o} /></mesh>) : null; })}
          {/* upright shock disc: a flat translucent cylinder wall that races outward */}
          <mesh position={[0, 0.3 + k * 0.3, 0]}><cylinderGeometry args={[R * 1.2 * ease(k * 3), R * 1.2 * ease(k * 3) * 0.9, 0.5 + k * 0.4, 12, 1, true]} /><BasicMat c="#f4fbff" o={Math.max(0, 0.45 * (1 - k / 1.1))} /></mesh>
          {/* dust puffs */}
          {Array.from({ length: big ? 14 : 8 }, (_, i) => {
            const a = (i / (big ? 14 : 8)) * 6.283 + random(`dpa${i}`) * 0.5, sp = 1.2 + random(`dps${i}`) * 1.4, up = 0.8 + random(`dpu${i}`) * 1.2;
            const e = ease(k * 1.6), sz = lerp(0.35, 1.2 + random(`dpz${i}`) * 0.6, e) * dz;
            return <mesh key={i} position={[Math.cos(a) * sp * R * 0.5 * e * 1.6, 0.3 + up * k * 0.8, Math.sin(a) * sp * R * 0.5 * e * 1.6]} scale={sz} rotation={[i, i * 2, 0]}>
              <icosahedronGeometry args={[0.5, 0]} /><meshStandardMaterial color={i % 2 ? "#d9d3c7" : "#bdb5a6"} flatShading roughness={1} transparent opacity={Math.max(0, 0.85 * (1 - f * f))} depthWrite={false} />
            </mesh>;
          })}
          {/* debris chunks, ballistic */}
          {debris && Array.from({ length: big ? 30 : 14 }, (_, i) => {
            const a = random(`dba${i}`) * 6.283, sp = (1.5 + random(`dbs${i}`) * 3) * (0.6 + 0.2 * s), vy = (2.5 + random(`dbv${i}`) * 4) * (0.7 + 0.15 * s), sz = 0.05 + random(`dbz${i}`) * 0.12;
            const y = vy * k - 0.5 * 9 * k * k; if (y < 0 && k > 0.2) return null;
            return <mesh key={i} position={[Math.cos(a) * sp * k, Math.max(0, y) + 0.1, Math.sin(a) * sp * k]} rotation={[k * (3 + i), k * (2 + i * 0.3), 0]} scale={Math.max(0, 1 - Math.max(0, k - life * 0.7) / (life * 0.3)) * sz * (1 + 0.5 * s)} castShadow material={flatMat(i % 3 ? color : PAL.dark)}>
              <boxGeometry args={[1, 1, 1]} />
            </mesh>;
          })}
        </>
      )}
      {/* crater + cracks stay: a dark faceted pit and jagged radial cracks */}
      {persist && (big || k > 0) && (
        <group scale={ease(k * 7)}>
          <mesh position={[0, 0.02, 0]} receiveShadow material={flatMat(PAL.black)}><cylinderGeometry args={[0.5 * s * 0.9, 0.5 * s * 0.9, 0.04, 8]} /></mesh>
          <mesh position={[0, 0.045, 0]} material={flatMat(PAL.dark)}><cylinderGeometry args={[0.32 * s * 0.9, 0.32 * s * 0.9, 0.04, 8]} /></mesh>
          {Array.from({ length: big ? 9 : 5 }, (_, i) => {
            const a = (i / (big ? 9 : 5)) * 6.283 + random(`ck${i}`) * 0.5, L = (0.7 + random(`cl${i}`) * 1.1) * s, r0 = 0.5 * s * 0.8;
            return <mesh key={i} position={[Math.cos(a) * (r0 + L / 2), 0.03, Math.sin(a) * (r0 + L / 2)]} rotation={[0, -a, 0]} material={flatMat(PAL.black)}><boxGeometry args={[L, 0.03, 0.05 + 0.05 * s]} /></mesh>;
          })}
        </group>
      )}
    </group>
  );
};

/**
 * Sonic boom visual (Mach cone + condensation rings) trailing behind a body moving along `dir` (unit vector).
 * k = seconds since the boom, `size` ~ body scale (m). Flat translucent cone, faceted rings.
 */
export const MachCone: React.FC<{ origin: THREE.Vector3Tuple; dir?: THREE.Vector3Tuple; k: number; size?: number; life?: number }> = ({ origin, dir = [0, 1, 0], k, size = 1, life = 1.8 }) => {
  if (k < 0 || k > life) return null;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dir).normalize());
  const f = k / life, o = Math.sin(Math.min(1, f) * Math.PI) * 0.5, L = size * (5 + 18 * ease(k * 3));
  return (
    <group position={origin} quaternion={q}>
      {/* cone: tip at the body, opening backwards (-y in local space) */}
      <mesh position={[0, -L / 2, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[L * 0.55, L, 12, 1, true]} /><BasicMat c="#dff6ff" o={o * 0.55} /></mesh>
      {[0.25, 0.45, 0.65, 0.85].map((p, i) => (
        <mesh key={i} position={[0, -L * p, 0]} rotation={[Math.PI / 2, 0, 0]}><ringGeometry args={[L * 0.55 * p * 0.9, L * 0.55 * p, 16]} /><BasicMat c={i % 2 ? "#7fe9ff" : "#ffffff"} o={o * (1 - i * 0.15)} /></mesh>
      ))}
    </group>
  );
};
