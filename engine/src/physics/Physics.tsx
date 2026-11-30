// Rendering side of the shared physics layer: hook + flat-style components. See physics/sim.ts and engine/README.md.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { continueRender, delayRender } from "remotion";
import { flatMat, PAL } from "../three/Flat";
import { Impact } from "../three/Impact";
import { simulate, type Baked, type BodyDef, type SceneDef, type V3 } from "./sim";
import { facadeMaterial } from "../worldmap/zones/facade";

/** Bake (or reuse) the simulation for `def`. Holds the render until it is ready. Returns null while loading. */
export function usePhysics(def: SceneDef): Baked | null {
  const [sim, setSim] = useState<Baked | null>(null);
  const [handle] = useState(() => delayRender(`physics ${def.key}`, { timeoutInMilliseconds: 120000 }));
  useEffect(() => { simulate(def).then((b) => { setSim(b); continueRender(handle); }); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [def.key]);
  return sim;
}

/** Transform of a body at scene time t (seconds), or null if it has not spawned / has expired. */
export function bodyAt(sim: Baked, idx: number, t: number): { p: V3; q: [number, number, number, number]; k: number } | null {
  const b = sim.bodies[idx], k = Math.round(t * sim.fps) - b.spawnFrame;
  if (k < 0 || k >= b.frames) return null;
  const o = k * 7, d = b.data;
  return { p: [d[o], d[o + 1], d[o + 2]], q: [d[o + 3], d[o + 4], d[o + 5], d[o + 6]], k };
}

const roofGeo = new THREE.ConeGeometry(1, 1, 4), cylGeo = new THREE.CylinderGeometry(1, 1, 1, 7), coneGeo = new THREE.ConeGeometry(1, 1, 5);
/** Draws one baked body by its `look` (house / tree / car / building chunk with windows); plain boxes and blobs otherwise. */
const BodyShape: React.FC<{ def: BodyDef }> = ({ def }) => {
  const lk = def.look, sz = def.shape.kind === "box" ? def.shape.size : [def.shape.r * 2, def.shape.r * 2, def.shape.r * 2] as V3;
  if (lk?.kind === "house") return (
    <group>
      <mesh castShadow receiveShadow material={facadeMaterial("house", lk.wall ?? "#d8c9a8")}><boxGeometry args={sz} /></mesh>
      <mesh position={[0, sz[1] / 2 + 1.5, 0]} rotation={[0, Math.PI / 4, 0]} scale={[sz[0] * 0.78, 3, sz[2] * 0.88]} castShadow geometry={roofGeo} material={flatMat(lk.roof ?? "#8a3b32")} />
    </group>
  );
  if (lk?.kind === "tree") {
    const th = lk.trunkH ?? 3, ch = lk.crownH ?? 4, cr = lk.crownR ?? 2, tot = th + ch, y0 = -tot / 2;
    return (
      <group>
        <mesh position={[0, y0 + th / 2, 0]} scale={[0.4, th, 0.4]} castShadow geometry={cylGeo} material={flatMat("#5b4632")} />
        {lk.flat
          ? <mesh position={[0, y0 + th + ch / 2, 0]} scale={[cr, ch, cr]} castShadow geometry={cylGeo} material={flatMat(lk.crown ?? "#2f7a38")} />
          : <mesh position={[0, y0 + th + ch / 2, 0]} rotation={[0, Math.PI / 4, 0]} scale={[cr, ch, cr]} castShadow geometry={coneGeo} material={flatMat(lk.crown ?? "#2f7a38")} />}
      </group>
    );
  }
  if (lk?.kind === "car") return (
    <group>
      <mesh castShadow receiveShadow material={flatMat(def.color ?? PAL.red)}><boxGeometry args={sz} /></mesh>
      <mesh position={[0, sz[1] * 0.75, -sz[2] * 0.05]} castShadow material={flatMat("#2a3440")}><boxGeometry args={[sz[0] * 0.9, sz[1] * 0.55, sz[2] * 0.5]} /></mesh>
    </group>
  );
  if (lk?.kind === "facade") return <mesh castShadow receiveShadow material={facadeMaterial(lk.tower === false ? "house" : "tower", def.color ?? PAL.grey)}><boxGeometry args={sz} /></mesh>;
  return def.shape.kind === "box"
    ? <mesh castShadow receiveShadow material={flatMat(def.color ?? PAL.grey)}><boxGeometry args={def.shape.size} /></mesh>
    : <mesh castShadow receiveShadow material={flatMat(def.color ?? PAL.grey)}><icosahedronGeometry args={[def.shape.r, 0]} /></mesh>;
};

/** Draws every baked body as a flat box/blob. Debris shrinks away over its last 0.5 s. Skips `hide(id)` bodies if given. */
export const PhysBodies: React.FC<{ sim: Baked; t: number; hide?: (id: string) => boolean }> = ({ sim, t, hide }) => (
  <>
    {sim.bodies.map((b, i) => {
      if (hide?.(b.def.id)) return null;
      const s = bodyAt(sim, i, t); if (!s) return null;
      const left = (b.frames - s.k) / sim.fps, sc = Math.max(0.001, Math.min(1, left / 0.5));
      return (
        <group key={b.def.id} position={s.p} quaternion={s.q} scale={sc}>
          <BodyShape def={b.def} />
        </group>
      );
    })}
  </>
);

export type SlabCrater = { x: number; z: number; R: number; depth: number; k: number };
const RINGS = 14, SEGS = 28, BANDS = ["#b8c0c8", "#a2abb5", "#8b95a1", "#6c7682", "#4a5361", "#2f3641"];

/**
 * Deformable landing surface: a flat low-poly slab (deck / roof / ground patch) whose top is displaced by crater bowls and rims.
 * Craters grow over ~0.2 s after contact and persist; overlapping craters take the deepest bowl. Top sits at y = 0 of its group.
 */
export const DeformableSlab: React.FC<{ radius: number; thickness?: number; craters: SlabCrater[]; color?: string; position?: V3 }> = ({ radius, thickness = 2, craters, color = PAL.concrete, position = [0, 0, 0] }) => {
  const key = craters.map((c) => `${c.x.toFixed(2)},${c.z.toFixed(2)},${c.R.toFixed(2)},${c.depth.toFixed(2)},${Math.min(1, c.k * 5).toFixed(2)}`).join("|");
  const top = useMemo(() => {
    const prof = (cr: SlabCrater, x: number, z: number) => {
      const g = 1 - Math.exp(-Math.max(0, cr.k) * 14), u = Math.hypot(x - cr.x, z - cr.z) / Math.max(1e-3, cr.R);
      if (u < 1) return { h: -cr.depth * g * Math.pow(1 - u * u, 1.2), band: Math.min(5, Math.floor((1 - u) * 6)) };
      if (u < 1.5) { const w = 1 - (u - 1) / 0.5; return { h: cr.depth * 0.18 * g * w * w, band: 1 }; }
      return { h: 0, band: 0 };
    };
    const at = (x: number, z: number) => {
      let lo = 0, hi = 0, band = 0;
      for (const c of craters) { const p = prof(c, x, z); if (p.h < lo) { lo = p.h; band = p.band; } if (p.h > hi) hi = p.h; }
      return { y: Math.max(lo, -thickness * 0.9) + hi, band };
    };
    const rad = (i: number) => radius * (0.5 * (i / RINGS) + 0.5 * (i / RINGS) ** 2);
    const pos: number[] = [], col: number[] = [], c = new THREE.Color();
    type Pt = { x: number; z: number; y: number; band: number };
    const P = (i: number, j: number): Pt => { const a = (j / SEGS) * Math.PI * 2, r = rad(i), x = Math.cos(a) * r, z = Math.sin(a) * r; return { x, z, ...at(x, z) }; };
    const tri = (a: Pt, b: Pt, d: Pt) => {
      const bd = Math.max(a.band, b.band, d.band);
      c.set(bd === 0 ? color : BANDS[bd]);
      for (const v of [a, b, d]) { pos.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); }
    };
    for (let i = 0; i < RINGS; i++) for (let j = 0; j < SEGS; j++) {
      const a = P(i, j), b = P(i, j + 1), d = P(i + 1, j), e = P(i + 1, j + 1);
      if (i === 0) tri(a, e, d); else { tri(a, b, e); tri(a, e, d); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }, [key, radius, thickness, color]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group position={position}>
      <mesh geometry={top} castShadow receiveShadow><meshStandardMaterial vertexColors flatShading roughness={1} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, -thickness / 2, 0]} castShadow receiveShadow material={flatMat("#8d98a4")}><cylinderGeometry args={[radius, radius * 0.97, thickness, SEGS, 1, true]} /></mesh>
      <mesh position={[0, -thickness, 0]} rotation={[Math.PI / 2, 0, 0]} material={flatMat("#6c7682")}><circleGeometry args={[radius, SEGS]} /></mesh>
    </group>
  );
};

/**
 * "Impacts for free": give it the baked scene and the time; it draws, for every declared impact, the flash / shockwave / dust
 * (energy-scaled), the debris bodies from the physics sim, and a persistent crater in a DeformableSlab for impacts on the slab.
 * `slab` = the surface (radius / thickness / position); omit it for impacts on ground you draw yourself (then only FX + debris).
 */
export const PhysicsImpacts: React.FC<{ sim: Baked; t: number; slab?: { radius: number; thickness?: number; position?: V3; color?: string }; fx?: boolean }> = ({ sim, t, slab, fx = true }) => {
  const craters: SlabCrater[] = slab ? sim.impacts.filter((i) => i.crater.show && t >= i.def.at).map((i) => ({ x: i.def.pos[0] - (slab.position?.[0] ?? 0), z: i.def.pos[2] - (slab.position?.[2] ?? 0), R: i.crater.R, depth: i.crater.depth, k: t - i.def.at })) : [];
  return (
    <>
      {slab && <DeformableSlab radius={slab.radius} thickness={slab.thickness} craters={craters} color={slab.color} position={slab.position} />}
      <PhysBodies sim={sim} t={t} />
      {fx && sim.impacts.map((i) => <Impact key={i.def.id} origin={i.def.pos} k={t - i.def.at} energyJ={i.E} color={i.def.color} life={2.4} persist={false} debris={false} />)}
    </>
  );
};
