// SOLIDS: the world's big structures as analytic shapes (world metres), built from the SAME deterministic layouts the zones render.
// Three uses:
//  1. camera clearance: `cameraHits(keys)` lists when a camera path flies through a mountain, mesa, tower, building or temple (map:check);
//  2. physics colliders: `solidSurfaces(x, z, r)` -> static cuboids for SceneDef.surfaces (debris/player collide with real structures);
//  3. destruction: `solidBodies(x, z, r, at)` turns destructible structures inside a blast radius into dynamic bodies (shatter, fall, pile up);
//     pair it with WorldMap `destroy={[{x, z, r, at}]}` so the static instanced copies vanish as the shockwave passes.
// Mountains and mesas are static solids (colliders, never destroyed). Buildings, houses, towers, huts and giant trees are destructible.
import type { BodyDef } from "../physics/sim";
import type { Surface } from "../physics/sim";
import { samplePath, type Key, type V3 } from "./path";
import { MAP } from "./zones/layout";
import { PEAKS } from "./zones/Mountains";
import { desertLayout } from "./zones/Desert";
import { cityLayout } from "./zones/City";
import { cityRingLayout } from "./zones/CityRing";
import { rainforestLayout } from "./zones/Rainforest";
import { TOWERS } from "./zones/Downtown";
import type { Inst } from "./zones/common";

export type Solid = { kind: "box" | "cone" | "cyl"; x: number; y: number; z: number; sx: number; sy: number; sz: number; ry: number; tag: string; destructible: boolean; color: string };
// box: centre (x,y,z), full size (sx,sy,sz), yaw ry. cone: base centre (x,0,z), radius sx, height sy. cyl: centre, radius sx, height sy.

let _all: Solid[] | null = null, _grid: Map<string, number[]> | null = null;
const CELL = 100, key = (i: number, j: number) => `${i}_${j}`;

const fromInst = (items: Inst[], c: V3, tag: string, destructible: boolean, kind: "box" | "cyl" = "box"): Solid[] =>
  items.map((it) => ({ kind, x: c[0] + it.p[0], y: it.p[1], z: c[2] + it.p[2], sx: kind === "cyl" ? it.s[0] : it.s[0], sy: it.s[1], sz: it.s[2], ry: it.ry ?? 0, tag, destructible, color: it.c }));

export function allSolids(): Solid[] {
  if (_all) return _all;
  const s: Solid[] = [];
  // mountains: faceted cones (6-sided; use the inscribed radius so the camera is never flagged inside empty air at the corners)
  for (const p of PEAKS) s.push({ kind: "cone", x: MAP.mountains[0] + p.x, y: 0, z: MAP.mountains[2] + p.z, sx: p.r * 0.87, sy: p.h, sz: p.r * 0.87, ry: 0, tag: "mountain", destructible: false, color: p.c });
  s.push(...fromInst(desertLayout().mesas, MAP.desert, "mesa", false), ...fromInst(desertLayout().huts, MAP.desert, "hut", true));
  s.push(...fromInst(cityLayout().bodies, MAP.downtown, "building", true));
  const ring = cityRingLayout();
  s.push(...fromInst(ring.bodies, MAP.downtown, "house", true), ...fromInst(ring.shops, MAP.downtown, "building", true));
  for (const tw of TOWERS) s.push({ kind: "box", x: MAP.downtown[0] + tw.x, y: tw.h / 2, z: MAP.downtown[2] + tw.z, sx: tw.w, sy: tw.h, sz: tw.d, ry: 0, tag: "tower", destructible: true, color: tw.c });
  s.push(...fromInst(rainforestLayout().giantT.filter((g) => g.s[1] > 10), MAP.rainforest, "giant-tree", true, "cyl"));
  // rainforest temple (stepped pyramid, 5 courses) at local (-120, 90)
  for (let k = 0; k < 5; k++) s.push({ kind: "box", x: MAP.rainforest[0] - 120, y: 2.2 + k * 4.4, z: MAP.rainforest[2] + 90, sx: 34 - k * 6, sy: 4.4, sz: 34 - k * 6, ry: 0, tag: "temple", destructible: false, color: "#8a9788" });
  // neighbourhood houses (rows every 30 m, four columns + outer pair), same spots as Neighbourhood.tsx
  const NB: [number, number][] = [[-24, -8], [26, -20], [-58, -4], [60, -16], [-96, -10], [98, -4]];
  for (let i = 0; i < 8; i++) for (const [hx, oz] of NB) { const z = 60 - i * 30 + oz; s.push({ kind: "box", x: hx, y: 2.6, z, sx: 9, sy: 5.2, sz: 7, ry: 0.1, tag: "house", destructible: true, color: "#d8c9a8" }); }
  _all = s;
  return s;
}

function grid() {
  if (_grid) return _grid;
  const g = new Map<string, number[]>(), all = allSolids();
  all.forEach((o, idx) => {
    const r = o.kind === "box" ? Math.hypot(o.sx, o.sz) / 2 : o.sx;
    for (let i = Math.floor((o.x - r) / CELL); i <= Math.floor((o.x + r) / CELL); i++) for (let j = Math.floor((o.z - r) / CELL); j <= Math.floor((o.z + r) / CELL); j++) { const k = key(i, j); (g.get(k) ?? g.set(k, []).get(k)!).push(idx); }
  });
  return (_grid = g);
}

export function solidsNear(x: number, z: number, r: number): Solid[] {
  const g = grid(), all = allSolids(), seen = new Set<number>(), out: Solid[] = [];
  for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) for (const idx of g.get(key(i, j)) ?? []) if (!seen.has(idx)) { seen.add(idx); const o = all[idx]; if (Math.hypot(o.x - x, o.z - z) <= r + Math.max(o.sx, o.sz)) out.push(o); }
  return out;
}

/** Is the point inside a solid (grown by `margin` metres)? Returns the solid or null. */
export function pointInSolid(x: number, y: number, z: number, margin = 0): Solid | null {
  for (const o of solidsNear(x, z, 4)) {
    if (o.kind === "box") {
      const c = Math.cos(o.ry), s = Math.sin(o.ry), dx = x - o.x, dz = z - o.z, lx = dx * c - dz * s, lz = dx * s + dz * c;
      if (Math.abs(lx) <= o.sx / 2 + margin && Math.abs(lz) <= o.sz / 2 + margin && Math.abs(y - o.y) <= o.sy / 2 + margin) return o;
    } else if (o.kind === "cone") {
      const d = Math.hypot(x - o.x, z - o.z);
      if (d <= o.sx + margin && y >= -margin && y <= o.sy * Math.max(0, 1 - d / o.sx) + margin) return o;
    } else if (Math.hypot(x - o.x, z - o.z) <= o.sx + margin && Math.abs(y - o.y) <= o.sy / 2 + margin) return o;
  }
  return null;
}

export type Hit = { from: number; to: number; tag: string; x: number; y: number; z: number };
/** Camera clearance: time ranges where the camera path is inside a solid (or within `margin` m of one). Empty = the path is clear. */
export function cameraHits(keys: Key[], margin = 3, step = 0.1): Hit[] {
  const hits: Hit[] = [], t1 = keys[keys.length - 1].t;
  let open: Hit | null = null;
  for (let t = keys[0].t; t <= t1; t += step) {
    const c = samplePath(keys, t), o = pointInSolid(c.pos[0], c.pos[1], c.pos[2], margin);
    if (o && !open) open = { from: t, to: t, tag: o.tag, x: Math.round(c.pos[0]), y: Math.round(c.pos[1]), z: Math.round(c.pos[2]) };
    else if (o && open) open.to = t;
    else if (!o && open) { hits.push(open); open = null; }
  }
  if (open) hits.push(open);
  return hits;
}

/** Static colliders for SceneDef.surfaces: every solid within r of (x,z). Boxes become AABBs, cones become 6 stacked slabs, cylinders boxes. */
export function solidSurfaces(x: number, z: number, r: number, maxCount = 600): Surface[] {
  const out: Surface[] = [];
  for (const o of solidsNear(x, z, r).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))) {
    if (out.length >= maxCount) break;
    const id = `sol${out.length}`;
    if (o.kind === "cone") for (let k = 0; k < 6; k++) { const f = 1 - (k + 0.5) / 6, w = o.sx * f * 1.7, h = o.sy / 6; out.push({ id: `${id}_${k}`, pos: [o.x, h * (k + 0.5), o.z], size: [w, h, w] }); }
    else if (o.kind === "cyl") out.push({ id, pos: [o.x, o.y, o.z], size: [o.sx * 2, o.sy, o.sx * 2] });
    else { const c = Math.abs(Math.cos(o.ry)), s = Math.abs(Math.sin(o.ry)); out.push({ id, pos: [o.x, o.y, o.z], size: [o.sx * c + o.sz * s, o.sy, o.sx * s + o.sz * c] }); }
  }
  return out;
}

/**
 * Destruction: destructible solids within r of (x,z) become dynamic bodies when the shockwave (speed v) reaches them at time at + dist/v.
 * Tall boxes are sliced into chunks (<= 12 m) that tumble and pile up. Capped at maxBodies (nearest first). Add the result to the
 * video's SceneDef.bodies and pass the same event to WorldMap `destroy` so the static copies disappear.
 */
export function solidBodies(x: number, z: number, r: number, at: number, opts: { v?: number; push?: number; maxBodies?: number } = {}): BodyDef[] {
  const { v = 400, push = 14, maxBodies = 500 } = opts, out: BodyDef[] = [];
  for (const o of solidsNear(x, z, r).filter((q) => q.destructible).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))) {
    const dx = o.x - x, dz = o.z - z, d = Math.hypot(dx, dz);
    if (d > r) continue;
    const nx = dx / (d || 1), nz = dz / (d || 1), spawn = at + d / v, strength = push * Math.max(0.15, 1 - d / r);
    const w = o.kind === "cyl" ? o.sx * 2 : o.sx, dd = o.kind === "cyl" ? o.sx * 2 : o.sz, chunks = Math.max(1, Math.ceil(o.sy / 12)), ch = o.sy / chunks;
    for (let k = 0; k < chunks; k++) {
      if (out.length >= maxBodies) return out;
      const y0 = o.y - o.sy / 2 + ch * (k + 0.5);
      out.push({
        id: `sb${out.length}`, shape: { kind: "box", size: [w, ch, dd] }, pos: [o.x, y0, o.z],
        vel: [nx * strength + (k % 2 ? 1 : -1), 2 + k, nz * strength], angVel: [(k % 3) - 1, 0.6, (k % 2) - 0.5],
        mass: Math.min(80000, w * ch * dd * 300), restitution: 0.1, friction: 0.8, spawnAt: spawn + k * 0.08, life: 20, color: o.color,
      });
    }
  }
  return out;
}
