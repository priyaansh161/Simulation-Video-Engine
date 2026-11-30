// Shared helpers for world-map zones: layered ground (no z-fight at distance), instanced props, flat house. Flat primitives only.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { PAL, flatMat } from "../../three/Flat";
import { facadeMaterial, type FacadeKind } from "./facade";

export type V3 = [number, number, number];
export const rnd = (seed: string) => random(seed);

const layerCache = new Map<string, THREE.Material>();
/** Flat ground-layer material with polygon offset so stacked ground layers never fight at distance. */
export const layerMat = (color: string, layer: number) => {
  const k = `${color}|${layer}`;
  if (!layerCache.has(k)) layerCache.set(k, new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -layer, polygonOffsetUnits: -layer }));
  return layerCache.get(k)!;
};

/** Axis-aligned ground rectangle at y (centre x,z; size w x d). `layer` stacks above lower layers. */
export const GroundRect: React.FC<{ x: number; z: number; w: number; d: number; color: string; layer?: number; y?: number }> = ({ x, z, w, d, color, layer = 1, y = 0 }) => (
  <mesh position={[x, y, z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={layerMat(color, layer)}><planeGeometry args={[w, d]} /></mesh>
);

/** Thin tilted slab used for beaches / quay skirts: slopes from y0 (at the edge nearest the land) down to y1 over `len` metres. */
export const Slope: React.FC<{ position: V3; w: number; len: number; drop: number; axis: "x+" | "x-" | "z-"; color?: string }> = ({ position, w, len, drop, axis, color = PAL.sand }) => {
  const a = Math.atan2(drop, len);
  const rot: V3 = axis === "z-" ? [-a, 0, 0] : axis === "x+" ? [0, 0, -a] : [0, 0, a];
  const size: V3 = axis === "z-" ? [w, 0.3, len + 0.2] : [len + 0.2, 0.3, w];
  return <mesh position={[position[0], position[1] - drop / 2, position[2]]} rotation={rot} receiveShadow material={flatMat(color)}><boxGeometry args={size} /></mesh>;
};

export type Inst = { p: V3; s: V3; c: string; ry?: number; meta?: string };
/** One draw call for many boxes (or 4-sided cones when kind="cone", scale = [radius, height, radius]). */
export const Instanced: React.FC<{ items: Inst[]; kind?: "box" | "cone" | "cyl"; facade?: FacadeKind; cls?: string }> = ({ items: allItems, kind = "box", facade, cls }) => {
  const items = useAliveItems(allItems, cls);
  const mesh = useMemo(() => {
    const geo = kind === "box" ? new THREE.BoxGeometry(1, 1, 1) : kind === "cone" ? new THREE.ConeGeometry(1, 1, 4) : new THREE.CylinderGeometry(1, 1, 1, 6);
    const im = new THREE.InstancedMesh(geo, facade ? facadeMaterial(facade) : new THREE.MeshStandardMaterial({ flatShading: true, roughness: 1 }), Math.max(1, items.length));
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    items.forEach((it, i) => {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), (it.ry ?? 0) + (kind === "cone" ? Math.PI / 4 : 0));
      m.compose(new THREE.Vector3(...it.p), q, new THREE.Vector3(...it.s)); im.setMatrixAt(i, m); im.setColorAt(i, c.set(it.c));
    });
    im.count = items.length; im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.instanceMatrix.needsUpdate = true;
    return im;
  }, [items, kind, facade]);
  return <primitive object={mesh} />;
};

const Box: React.FC<{ p: V3; s: V3; c: string; r?: V3 }> = ({ p, s, c, r }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow material={flatMat(c)}><boxGeometry args={s} /></mesh>
);
const WALLS = ["#e9e1d4", "#d8c9a8", "#c9d6e2", "#e6b9a0", "#c7d9b5", "#f0e2c6"], ROOFS = ["#8a3b32", "#4d5b73", "#6b4a35", "#5d3a55"];

/** Flat house: body, hip roof, door, windows. `roofLift`/`roofTilt`/`wallSquash` let a physics event cave it in (see neighbourhood). */
export const HouseP: React.FC<{ position: V3; yaw?: number; seed?: string; roofSink?: number; wallSquash?: number }> = ({ position, yaw = 0, seed = "h", roofSink = 0, wallSquash = 0 }) => {
  const wall = WALLS[Math.floor(rnd(seed + "w") * WALLS.length)], roof = ROOFS[Math.floor(rnd(seed + "r") * ROOFS.length)];
  const sq = 1 - 0.45 * wallSquash, H = 5.2 * sq;
  return (
    <group position={position} rotation={[0, yaw, 0]}>
      <group scale={[1 + wallSquash * 0.06, sq, 1 + wallSquash * 0.06]}>
        <mesh position={[0, 2.6, 0]} castShadow receiveShadow material={facadeMaterial("house", wall)}><boxGeometry args={[9, 5.2, 7]} /></mesh>
        <Box p={[0, 1.1, 3.55]} s={[1.3, 2.2, 0.12]} c="#5a3b2a" />
        {[-2.8, 2.8].map((x) => <Box key={x} p={[x, 3.0, 3.52]} s={[1.5, 1.4, 0.12]} c={PAL.navy} />)}
        {[-2.8, 2.8].map((x) => <Box key={`b${x}`} p={[x, 3.0, -3.52]} s={[1.5, 1.4, 0.12]} c={PAL.navy} />)}
      </group>
      <mesh position={[0, H + (1.6 - roofSink * 1.1) * (1 - 0.5 * roofSink), 0]} rotation={[roofSink * 0.28, Math.PI / 4, roofSink * 0.12]} scale={[1 + roofSink * 0.12, 1 - roofSink * 0.55, 1 + roofSink * 0.12]} castShadow receiveShadow material={flatMat(roof)}>
        <coneGeometry args={[6.9, 3.2, 4]} />
      </mesh>
    </group>
  );
};

/** Straight street along z between z0 (near) and z1 (far, more negative): sidewalk + asphalt + dashed centre line (instanced). */
export const Street: React.FC<{ x?: number; z0: number; z1: number; roadW?: number; walkW?: number }> = ({ x = 3, z0, z1, roadW = 11.6, walkW = 14.8 }) => {
  const len = z0 - z1, mid = (z0 + z1) / 2;
  const dashes = useMemo(() => Array.from({ length: Math.floor(len / 9) }, (_, i) => ({ p: [x, 0.04, z0 - 4 - i * 9] as V3, s: [0.25, 0.04, 4] as V3, c: PAL.yellow })), [len, x, z0]);
  return (
    <>
      <GroundRect x={x} z={mid} w={walkW} d={len} color="#b9b4a8" layer={1} y={0.01} />
      <GroundRect x={x} z={mid} w={roadW} d={len} color="#5b6470" layer={2} y={0.02} />
      <Instanced items={dashes} />
    </>
  );
};

/** Cross street along x at depth z. */
export const CrossStreet: React.FC<{ z: number; x0: number; x1: number; w?: number }> = ({ z, x0, x1, w = 9 }) => (
  <>
    <GroundRect x={(x0 + x1) / 2} z={z} w={x1 - x0} d={w + 3} color="#b9b4a8" layer={1} y={0.012} />
    <GroundRect x={(x0 + x1) / 2} z={z} w={x1 - x0} d={w} color="#5b6470" layer={2} y={0.022} />
  </>
);

/** Organic outline radius at angle `a` for a ground blob of base radius `base` (no straight edges, no square footprint). */
export const blobR = (base: number, seed: number, a: number) => base * (1 + 0.1 * Math.sin(3 * a + seed) + 0.07 * Math.sin(5 * a + 2 * seed) + 0.05 * Math.sin(9 * a + 3 * seed));
export const inBlob = (x: number, z: number, base: number, seed: number, margin = 0) => Math.hypot(x, z) + margin < blobR(base, seed, Math.atan2(z, x));

/**
 * Natural-edged ground patch (replaces a square GroundRect): overlapping discs along a noisy outline, in `colors` from the outer
 * fringe (blends with the surrounding grass) to the core. Stacked layers use polygon offset so nothing fights at distance.
 */
export const GroundBlob: React.FC<{ base: number; seed?: number; colors: string[]; layer?: number; y?: number }> = ({ base, seed = 1, colors, layer = 1, y = 0.02 }) => {
  const discs = useMemo(() => {
    const out: { x: number; z: number; r: number; c: string; l: number }[] = [];
    colors.forEach((c, k) => {
      const f = 1 - k * (0.5 / colors.length), n = Math.round(26 * f + 10);
      out.push({ x: 0, z: 0, r: base * 0.55 * f, c, l: layer + k * 2 });
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rnd(`gb${seed}${k}${i}`) * 0.08, R = blobR(base, seed, a) * f, r = Math.max(14, R * 0.2 * (0.75 + rnd(`gr${seed}${k}${i}`) * 0.5));
        out.push({ x: Math.cos(a) * (R - r * 0.6), z: Math.sin(a) * (R - r * 0.6), r, c, l: layer + k * 2 });
      }
    });
    return out;
  }, [base, seed, colors.join(","), layer]);
  return <group>{discs.map((d, i) => <mesh key={i} position={[d.x, y, d.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={layerMat(d.c, d.l)}><circleGeometry args={[d.r, 12]} /></mesh>)}</group>;
};

/** Zone centre (world metres) for the zone being drawn: lets shared helpers (Instanced) turn local item positions into world positions. */
export const ZoneCtx = React.createContext<V3>([0, 0, 0]);
/** Destruction events: a shockwave from (x,z) of radius r starting at time `at` (s), expanding at `v` m/s (default 400). Instanced items it passes vanish. */
export type DestroyEvent = { x: number; z: number; r: number; at: number; v?: number; cls?: string }; // cls: only Instanced groups with the same `cls` are affected (none = all)
export const DestroyCtx = React.createContext<DestroyEvent[]>([]);

/** Drops instanced items that a destruction shockwave has already passed (see DestroyCtx). No events = the same array, zero cost. */
function useAliveItems(items: Inst[], cls?: string): Inst[] {
  const ev = React.useContext(DestroyCtx).filter((e) => e.cls === undefined || e.cls === cls), zc = React.useContext(ZoneCtx);
  const frame = useCurrentFrame(), { fps } = useVideoConfig(), t = frame / fps;
  const radii = ev.map((e) => (t >= e.at ? Math.min(e.r, (e.v ?? 400) * (t - e.at)) : -1));
  const key = radii.map((r) => Math.round(r / 6)).join(",");
  return useMemo(() => {
    if (ev.length === 0 || radii.every((r) => r < 0)) return items;
    return items.filter((it) => !ev.some((e, i) => radii[i] >= 0 && Math.hypot(zc[0] + it.p[0] - e.x, zc[2] + it.p[2] - e.z) < radii[i]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, key, ev, zc]);
}
