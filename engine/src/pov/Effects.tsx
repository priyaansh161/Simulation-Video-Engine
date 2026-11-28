// POV effects that come automatically from the baked physics (flat low-poly shapes, all deterministic): speed streaks, sonic-boom
// condensation cone, skid dust, optional flat feet/legs, and the screen overlay (flash, vignette, heat, frost, speed edge).
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { flatMat, PAL } from "../three/Flat";
import { MachCone } from "../three/Impact";
import { PLAYER_STRIDE, type Baked, type V3 } from "../physics/sim";
import { overlayAt, playerAt } from "./rig";

/** Wind streaks around the player along the velocity: appear above ~12 m/s (running fast, falling), longer and denser with speed. */
export const SpeedStreaks: React.FC<{ sim: Baked; t: number; count?: number }> = ({ sim, t, count = 150 }) => {
  const ref = useRef<THREE.InstancedMesh>(null!), d = useMemo(() => new THREE.Object3D(), []);
  const st = playerAt(sim, t), sp = st.speed, op = Math.min(0.8, Math.max(0, (sp - 12) / 50));
  useLayoutEffect(() => {
    if (!ref.current) return;
    const dir = new THREE.Vector3(...st.v).normalize(), up = Math.abs(dir.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const u = new THREE.Vector3().crossVectors(dir, up).normalize(), w = new THREE.Vector3().crossVectors(dir, u), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
    const span = 60, len = Math.min(40, 0.6 + sp * 0.1);
    for (let i = 0; i < count; i++) {
      const a = random(`sk${i}a`) * Math.PI * 2, r = 1.6 + random(`sk${i}r`) * 8, s0 = random(`sk${i}s`) * span, along = ((((s0 - st.trav) % span) + span) % span) - span * 0.25;
      d.position.set(st.p[0] + u.x * Math.cos(a) * r + w.x * Math.sin(a) * r + dir.x * along, st.p[1] + 1.2 + u.y * Math.cos(a) * r + w.y * Math.sin(a) * r + dir.y * along, st.p[2] + u.z * Math.cos(a) * r + w.z * Math.sin(a) * r + dir.z * along);
      d.quaternion.copy(q); d.scale.set(1, 1, len * (0.5 + random(`sk${i}l`))); d.updateMatrix(); ref.current.setMatrixAt(i, d.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  });
  if (op <= 0.01) return null;
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry args={[0.03, 0.03, 1]} /><meshBasicMaterial color="#ffffff" transparent opacity={op} depthWrite={false} toneMapped={false} fog={false} />
    </instancedMesh>
  );
};

/** Sonic boom: a translucent condensation cone + rings around the path just ahead of the player, for ~1.5 s after the Mach 1 crossing. */
export const BoomCone: React.FC<{ sim: Baked; t: number }> = ({ sim, t }) => (
  <>
    {sim.player!.events.filter((e) => e.kind === "boom" && t >= e.at && t < e.at + 1.8).map((e, i) => {
      const st = playerAt(sim, t), dir = new THREE.Vector3(...st.v).normalize();
      return <MachCone key={i} origin={[st.p[0] + dir.x * 7, st.p[1] + 1.2 + dir.y * 7, st.p[2] + dir.z * 7]} dir={[dir.x, dir.y, dir.z]} k={t - e.at} size={1.6} />;
    })}
  </>
);

/** Skid / slide dust: flat grey puffs spawned behind the feet every other frame while sliding, growing and fading over 0.8 s. */
export const SkidDust: React.FC<{ sim: Baked; t: number }> = ({ sim, t }) => {
  const pl = sim.player!, f = Math.round(t * sim.fps), puffs: React.ReactNode[] = [];
  for (let g = Math.max(0, f - 24); g <= f; g++) {
    if (g % 2 || pl.data[g * PLAYER_STRIDE + 9] < 0.5) continue;
    const o = g * PLAYER_STRIDE, age = (f - g) / sim.fps, k = age / 0.8; if (k > 1) continue;
    const sd = (random(`sd${g}`) - 0.5) * 0.8;
    puffs.push(
      <mesh key={g} position={[pl.data[o] + sd, pl.data[o + 1] - pl.radius + 0.15 + age * 0.5, pl.data[o + 2] + (random(`sdz${g}`) - 0.5) * 0.8]} scale={0.25 + k * 0.9} rotation={[g, g * 2, 0]}>
        <icosahedronGeometry args={[0.5, 0]} /><meshStandardMaterial color="#d9d3c7" flatShading roughness={1} transparent opacity={0.7 * (1 - k)} depthWrite={false} />
      </mesh>,
    );
  }
  return <>{puffs}</>;
};

/** Optional flat feet + shorts legs from primitives (visible when looking down). Strides with distance run, tucks in the air. */
export const PovBody: React.FC<{ sim: Baked; t: number; shoe?: string; skin?: string; shorts?: string }> = ({ sim, t, shoe = PAL.white, skin = "#e8b890", shorts = PAL.blue }) => {
  const st = playerAt(sim, t), r = sim.player!.radius, run = st.grounded ? Math.min(1, st.hspeed / 6) : 0, ph = st.dist * 2.25;
  const footY = st.p[1] - r;
  const leg = (side: number) => {
    const s = Math.sin(ph + (side > 0 ? 0 : Math.PI)), fwdOff = st.grounded ? s * 0.4 * run : 0.25 * side + 0.2, lift = st.grounded ? Math.max(0, Math.cos(ph + (side > 0 ? 0 : Math.PI))) * 0.18 * run : 0.45;
    return (
      <group key={side} position={[side * 0.16, 0, 0]}>
        <mesh position={[0, footY + lift + 0.06, -fwdOff - 0.18]} castShadow material={flatMat(shoe)}><boxGeometry args={[0.14, 0.12, 0.34]} /></mesh>
        <mesh position={[0, footY + lift + 0.015, -fwdOff - 0.18]} material={flatMat(PAL.dark)}><boxGeometry args={[0.15, 0.03, 0.35]} /></mesh>
        <mesh position={[0, footY + lift + 0.4, -fwdOff * 0.55 - 0.08]} rotation={[-fwdOff * 0.5, 0, 0]} castShadow material={flatMat(skin)}><boxGeometry args={[0.11, 0.55, 0.11]} /></mesh>
        <mesh position={[0, footY + 0.88, -fwdOff * 0.25 - 0.04]} rotation={[-fwdOff * 0.35, 0, 0]} castShadow material={flatMat(shorts)}><boxGeometry args={[0.2, 0.42, 0.2]} /></mesh>
      </group>
    );
  };
  return <group position={[st.p[0], 0, st.p[2]]} rotation={[0, -st.heading, 0]}>{[1, -1].map(leg)}</group>;
};

/** Screen-space effects as DOM overlay: white flash + dark vignette (hard landing / boom), orange heat (re-entry), frost, speed edge. */
export const PovOverlay: React.FC<{ sim: Baked; t: number; groundTop?: number }> = ({ sim, t, groundTop = 0 }) => {
  const o = overlayAt(sim, t, groundTop);
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {o.edge > 0.02 && <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at center, rgba(255,255,255,0) 55%, rgba(255,255,255,${o.edge * 0.35}) 100%)` }} />}
      {o.frost > 0.02 && <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at center, rgba(220,240,255,0) 45%, rgba(220,240,255,${o.frost * 0.55}) 100%)` }} />}
      {o.heat > 0.02 && <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at center, rgba(255,120,30,0) 30%, rgba(255,110,20,${o.heat * 0.75}) 85%, rgba(255,230,160,${o.heat * 0.9}) 100%)` }} />}
      {o.vignette > 0.02 && <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 35%, rgba(5,10,25,${o.vignette}) 100%)` }} />}
      {o.flash > 0.01 && <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: o.flash }} />}
    </div>
  );
};

export type { V3 };
