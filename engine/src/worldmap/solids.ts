// SOLIDS: the world's big structures as analytic shapes (world metres), built from the SAME deterministic layouts the zones render.
// Uses:
//  1. camera clearance: `cameraHits(keys)` lists when a camera path flies through a mountain, mesa, tower, building, tree or car (map:check);
//  2. physics colliders: `solidSurfaces(x, z, r)` -> static cuboids for SceneDef.surfaces;
//  3. destruction: `solidBodies(...)` (blast) and `tornadoPlan(...)` (EF tornado) turn destructible things into dynamic bodies that KEEP THEIR LOOK
//     (houses stay houses, trees stay trees, cars stay cars, building chunks keep windows). Mountains and mesas are static, never destroyed.
// Destruction is physical: a thing only fails if the peak wind where it stands reaches its failure wind (tornado.ts FAIL_WIND), so a weak
// tornado strips trees and moves cars while a strong one levels houses and breaks buildings; damage width and EF damage fall out of the physics.
import type { BodyDef, BodyLook, FieldDef, Surface } from "../physics/sim";
import { EF_SCALE, FAIL_WIND, efOf, failRadius, keyLerp } from "../physics/tornado";
import { samplePath, type Key, type V3 } from "./path";
import { MAP } from "./zones/layout";
import { PEAKS } from "./zones/Mountains";
import { desertLayout } from "./zones/Desert";
import { cityLayout } from "./zones/City";
import { cityRingLayout } from "./zones/CityRing";
import { rainforestLayout } from "./zones/Rainforest";
import { suburbLayout } from "./zones/Suburb";
import { countrysideLayout } from "./zones/Countryside";
import { mountainsLayout } from "./zones/Mountains";
import { TOWERS } from "./zones/Downtown";
import type { DestroyEvent, Inst } from "./zones/common";

export type Solid = {
  kind: "box" | "cone" | "cyl"; x: number; y: number; z: number; sx: number; sy: number; sz: number; ry: number;
  tag: string; destructible: boolean; color: string; meta?: string;
};
// box: centre (x,y,z), full size (sx,sy,sz), yaw ry. cone: base centre (x,y,z), radius sx, height sy. cyl: centre, radius sx, height sy.
// tags: mountain, mesa, tower, building, house, hut, car, tree (a crown: becomes a whole tree body), trunk / leaf (parts, no body of their own),
//       giant-tree, temple.

let _all: Solid[] | null = null, _grid: Map<string, number[]> | null = null;
const CELL = 100, key = (i: number, j: number) => `${i}_${j}`;

const fromInst = (items: Inst[], c: V3, tag: string, destructible: boolean, kind: "box" | "cyl" = "box"): Solid[] =>
  items.map((it) => ({ kind, x: c[0] + it.p[0], y: it.p[1], z: c[2] + it.p[2], sx: it.s[0], sy: it.s[1], sz: it.s[2], ry: it.ry ?? 0, tag, destructible, color: it.c, meta: it.meta }));

export function allSolids(): Solid[] {
  if (_all) return _all;
  const s: Solid[] = [];
  for (const p of PEAKS) s.push({ kind: "cone", x: MAP.mountains[0] + p.x, y: 0, z: MAP.mountains[2] + p.z, sx: p.r * 0.87, sy: p.h, sz: p.r * 0.87, ry: 0, tag: "mountain", destructible: false, color: p.c });
  s.push(...fromInst(desertLayout().mesas, MAP.desert, "mesa", false), ...fromInst(desertLayout().huts, MAP.desert, "hut", true));
  s.push(...fromInst(cityLayout().bodies, MAP.downtown, "building", true));
  const ring = cityRingLayout();
  s.push(...fromInst(ring.bodies, MAP.downtown, "house", true), ...fromInst(ring.shops, MAP.downtown, "building", true));
  for (const tw of TOWERS) s.push({ kind: "box", x: MAP.downtown[0] + tw.x, y: tw.h / 2, z: MAP.downtown[2] + tw.z, sx: tw.w, sy: tw.h, sz: tw.d, ry: 0, tag: "tower", destructible: true, color: tw.c });
  s.push(...fromInst(rainforestLayout().giantT.filter((g) => g.s[1] > 10), MAP.rainforest, "trunk", true, "cyl"));
  for (let k = 0; k < 5; k++) s.push({ kind: "box", x: MAP.rainforest[0] - 120, y: 2.2 + k * 4.4, z: MAP.rainforest[2] + 90, sx: 34 - k * 6, sy: 4.4, sz: 34 - k * 6, ry: 0, tag: "temple", destructible: false, color: "#8a9788" });
  const NB: [number, number][] = [[-24, -8], [26, -20], [-58, -4], [60, -16], [-96, -10], [98, -4]];
  for (let i = 0; i < 8; i++) for (const [hx, oz] of NB) s.push({ kind: "box", x: hx, y: 2.6, z: 60 - i * 30 + oz, sx: 9, sy: 5.2, sz: 7, ry: 0.1, tag: "house", destructible: true, color: "#d8c9a8", meta: "#8a3b32" });
  // trees (trunks and crowns), cars. A "tree" solid is a crown; its body is drawn as trunk + crown, so trunks/secondary leaf layers have no body.
  const trees = (c: V3, trunks: Inst[], crowns: Inst[], crownKind: "cone" | "cyl", crownTag = "tree") => {
    s.push(...fromInst(trunks, c, "trunk", true, "cyl"));
    for (const it of crowns) s.push(crownKind === "cone"
      ? { kind: "cone", x: c[0] + it.p[0], y: it.p[1] - it.s[1] / 2, z: c[2] + it.p[2], sx: it.s[0] * 0.7, sy: it.s[1], sz: it.s[2] * 0.7, ry: 0, tag: crownTag, destructible: true, color: it.c }
      : { kind: "cyl", x: c[0] + it.p[0], y: it.p[1], z: c[2] + it.p[2], sx: it.s[0], sy: it.s[1], sz: it.s[2], ry: 0, tag: crownTag, destructible: true, color: it.c });
  };
  const cityL = cityLayout(), ringL = cityRingLayout(), rain = rainforestLayout(), mtn = mountainsLayout(), sub = suburbLayout(), cs = countrysideLayout();
  trees(MAP.downtown, cityL.trunks, cityL.crowns, "cone"); s.push(...fromInst(cityL.cars, MAP.downtown, "car", true));
  trees(MAP.downtown, ringL.trunks, ringL.crowns, "cone"); s.push(...fromInst(ringL.cars, MAP.downtown, "car", true));
  trees(MAP.rainforest, rain.trunks, rain.crowns, "cyl"); trees(MAP.rainforest, [], rain.crowns2, "cyl", "leaf"); trees(MAP.rainforest, [], rain.giantC, "cyl");
  trees(MAP.mountains, mtn.trunks, mtn.low, "cone");
  trees(MAP.suburb, sub.trunks, sub.crowns, "cone"); s.push(...fromInst(sub.cars, MAP.suburb, "car", true), ...fromInst(sub.bodies, MAP.suburb, "house", true));
  trees([0, 0, 0], cs.trunks, cs.crowns, "cone"); s.push(...fromInst(cs.bodies, [0, 0, 0], "house", true));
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

const SMALL = new Set(["tree", "trunk", "leaf", "car"]);
/** Is the point inside a solid (grown by `margin` metres; small things like trees and cars use at most 1 m)? Returns the solid or null. */
export function pointInSolid(x: number, y: number, z: number, margin = 0): Solid | null {
  for (const o of solidsNear(x, z, 4)) {
    const m = SMALL.has(o.tag) ? Math.min(margin, 1) : margin;
    if (o.kind === "box") {
      const c = Math.cos(o.ry), s = Math.sin(o.ry), dx = x - o.x, dz = z - o.z, lx = dx * c - dz * s, lz = dx * s + dz * c;
      if (Math.abs(lx) <= o.sx / 2 + m && Math.abs(lz) <= o.sz / 2 + m && Math.abs(y - o.y) <= o.sy / 2 + m) return o;
    } else if (o.kind === "cone") {
      const d = Math.hypot(x - o.x, z - o.z);
      if (d <= o.sx + m && y >= o.y - m && y <= o.y + o.sy * Math.max(0, 1 - d / o.sx) + m) return o;
    } else if (Math.hypot(x - o.x, z - o.z) <= o.sx + m && Math.abs(y - o.y) <= o.sy / 2 + m) return o;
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

/** Static colliders for SceneDef.surfaces: every solid within r of (x,z). Boxes become AABBs, cones 6 stacked slabs, cylinders boxes. */
export function solidSurfaces(x: number, z: number, r: number, maxCount = 600): Surface[] {
  const out: Surface[] = [];
  for (const o of solidsNear(x, z, r).filter((q) => !SMALL.has(q.tag)).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))) {
    if (out.length >= maxCount) break;
    const id = `sol${out.length}`;
    if (o.kind === "cone") for (let k = 0; k < 6; k++) { const f = 1 - (k + 0.5) / 6, w = o.sx * f * 1.7, h = o.sy / 6; out.push({ id: `${id}_${k}`, pos: [o.x, h * (k + 0.5), o.z], size: [w, h, w] }); }
    else if (o.kind === "cyl") out.push({ id, pos: [o.x, o.y, o.z], size: [o.sx * 2, o.sy, o.sx * 2] });
    else { const c = Math.abs(Math.cos(o.ry)), s = Math.abs(Math.sin(o.ry)); out.push({ id, pos: [o.x, o.y, o.z], size: [o.sx * c + o.sz * s, o.sy, o.sx * s + o.sz * c] }); }
  }
  return out;
}

/** Dynamic bodies for ONE destructible solid, keeping its look. Buildings split into storey chunks (2x2 columns when wide); houses, cars and trees are single bodies. */
function bodiesFor(o: Solid, spawn: number, nextId: () => string, vel: V3 = [0, 0, 0]): BodyDef[] {
  const base = { restitution: 0.1, friction: 0.8, spawnAt: spawn, yaw: o.ry, vel, life: 40 };
  if (o.tag === "house" || o.tag === "hut") {
    const look: BodyLook = { kind: "house", wall: o.color, roof: o.meta ?? "#8a3b32" };
    return [{ ...base, id: nextId(), shape: { kind: "box", size: [o.sx, o.sy, o.sz] }, pos: [o.x, o.y, o.z], mass: Math.min(60000, o.sx * o.sy * o.sz * 60), color: o.color, look }];
  }
  if (o.tag === "car") return [{ ...base, id: nextId(), shape: { kind: "box", size: [o.sx, o.sy, o.sz] }, pos: [o.x, o.y, o.z], mass: 1500, color: o.color, look: { kind: "car" } }];
  if (o.tag === "tree" || o.tag === "giant-tree") {
    const flat = o.kind === "cyl", cr = o.sx, ch = o.sy, th = flat ? o.y - o.sy / 2 : o.y, tot = th + ch, w = Math.max(1, cr * 1.1);
    const mass = Math.min(60000, Math.PI * 0.16 * th * 600 + (flat ? Math.PI * cr * cr * ch : Math.PI * cr * cr * ch / 3) * 40);
    return [{ ...base, id: nextId(), shape: { kind: "box", size: [w, tot, w] }, pos: [o.x, tot / 2, o.z], mass, color: o.color, look: { kind: "tree", crown: o.color, trunkH: th, crownR: cr, crownH: ch, flat } }];
  }
  if (o.tag === "trunk" || o.tag === "leaf") return [];
  // building / tower: split into chunks (storeys, and 2x2 columns when the footprint is wide) that keep their windows
  const w = o.kind === "cyl" ? o.sx * 2 : o.sx, dd = o.kind === "cyl" ? o.sx * 2 : o.sz, nx = w > 16 ? 2 : 1, nz = dd > 16 ? 2 : 1, nv = Math.max(1, Math.ceil(o.sy / 8)), ch = o.sy / nv, cw = w / nx, cd = dd / nz;
  const c = Math.cos(o.ry), s = Math.sin(o.ry), out: BodyDef[] = [];
  for (let v = 0; v < nv; v++) for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) {
    const lx = (a - (nx - 1) / 2) * cw, lz = (b - (nz - 1) / 2) * cd;
    out.push({ ...base, id: nextId(), shape: { kind: "box", size: [cw, ch, cd] }, pos: [o.x + lx * c + lz * s, o.y - o.sy / 2 + ch * (v + 0.5), o.z - lx * s + lz * c], mass: Math.min(60000, cw * ch * cd * (o.tag === "tower" ? 120 : 60)), color: o.color, look: { kind: "facade", tower: o.tag !== "hut" } });
  }
  return out;
}

/** Blast: destructible solids within r of (x,z) become bodies when the shockwave (speed v) reaches them, pushed outward. Pair with WorldMap destroy. */
export function solidBodies(x: number, z: number, r: number, at: number, opts: { v?: number; push?: number; maxBodies?: number } = {}): BodyDef[] {
  const { v = 400, push = 14, maxBodies = 500 } = opts, out: BodyDef[] = [];
  let n = 0; const id = () => `sb${n++}`;
  for (const o of solidsNear(x, z, r).filter((q) => q.destructible).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))) {
    const dx = o.x - x, dz = o.z - z, d = Math.hypot(dx, dz);
    if (d > r) continue;
    const strength = push * Math.max(0.15, 1 - d / r);
    for (const b of bodiesFor(o, at + d / v, id, [(dx / (d || 1)) * strength, 2, (dz / (d || 1)) * strength])) { if (out.length >= maxBodies) return out; out.push(b); }
  }
  return out;
}

export type TornadoStats = { vmax: number; ef: number; efDamage: string; converted: Record<string, number>; swath: Record<string, number>; widthM: number };
/**
 * EF TORNADO plan. vmax = peak wind (m/s, see EF_SCALE), core = radius of maximum wind (m), path = {t,x,z} points (linear).
 * Each destructible thing fails only if the peak wind where it stands reaches its failure wind (FAIL_WIND): at a given distance r from the path the
 * wind is the Rankine profile, so the damage swath of each class has a real width. Failed things become bodies that KEEP THEIR LOOK just before
 * the wind reaches them; the force field (SceneDef.fields) then carries them by aerodynamic drag (light things fly, heavy things slide or stay).
 * Returns bodies for SceneDef.bodies, field for SceneDef.fields, destroy events (per class) for <WorldMap destroy>, and stats for the HUD.
 */
export function tornadoPlan(path: { t: number; x: number; z: number }[], vmax: number, core = 22, opts: { budget?: { structures: number; cars: number; trees: number; debris: number }; lead?: number; strength?: { t: number; v: number }[]; coreKeys?: { t: number; v: number }[] } = {}): { bodies: BodyDef[]; destroy: DestroyEvent[]; field: FieldDef; stats: TornadoStats } {
  const { budget = { structures: 700, cars: 150, trees: 250, debris: 900 }, lead = 0.3 } = opts, used = { structures: 0, cars: 0, trees: 0, debris: 0 };
  const t0 = path[0].t, t1 = path[path.length - 1].t, samples: { t: number; x: number; z: number }[] = [];
  for (let t = t0; t <= t1 + 1e-6; t += 0.5) { let i = 0; while (i < path.length - 2 && t > path[i + 1].t) i++; const u = Math.max(0, Math.min(1, (t - path[i].t) / (path[i + 1].t - path[i].t || 1))); samples.push({ t, x: path[i].x + (path[i + 1].x - path[i].x) * u, z: path[i].z + (path[i + 1].z - path[i].z) * u }); }
  const clsOf = (tag: string) => (tag === "trunk" || tag === "leaf" || tag === "tree" ? "tree" : tag);
  const strengthKeys = opts.strength, vmaxAt = (t: number) => (strengthKeys ? keyLerp(strengthKeys, t) : vmax);
  const peak = strengthKeys ? Math.max(...strengthKeys.map((k) => k.v)) : vmax;
  const coreAt = (t: number) => (opts.coreKeys ? keyLerp(opts.coreKeys, t) : core), peakCore = opts.coreKeys ? Math.max(...opts.coreKeys.map((k) => k.v)) : core;
  const rFailAt = (vm: number, c = peakCore): Record<string, number> => { const r: Record<string, number> = {}; for (const [k, thr] of Object.entries(FAIL_WIND)) r[k] = failRadius(thr, vm, c); return r; };
  const rFail = rFailAt(peak);
  // Instanced "cls" groups used by the zones: tree, car, house, building. Events per class and sample; the radius follows the wind at that moment.
  const classes = ["tree", "car", "house", "building"], destroy: DestroyEvent[] = [];
  const rOf = (R: Record<string, number>, cls: string) => (cls === "house" ? Math.min(R.house, R.hut) || 0 : R[cls] || 0);
  for (const sm of samples) { const R = rFailAt(vmaxAt(sm.t), coreAt(sm.t)); for (const cls of classes) { const r = rOf(R, cls); if (r > 0) destroy.push({ x: sm.x, z: sm.z, r, at: sm.t - lead, v: 1e5, cls }); } }
  const cand = new Map<Solid, number>(), maxR = Math.max(0, ...Object.values(rFail)) + 20, converted: Record<string, number> = {};
  for (const sm of samples) {
    const R = rFailAt(vmaxAt(sm.t), coreAt(sm.t));
    for (const o of solidsNear(sm.x, sm.z, maxR)) {
      if (!o.destructible || cand.has(o)) continue;
      const cls = o.tag === "trunk" || o.tag === "leaf" ? "tree" : o.tag, r = R[cls] ?? 0;
      if (r > 0 && Math.hypot(o.x - sm.x, o.z - sm.z) < r) cand.set(o, sm.t - lead);
    }
  }
  let n = 0; const id = () => `tb${n++}`, bodies: BodyDef[] = [];
  for (const [o, spawn] of [...cand.entries()].sort((a, b) => a[1] - b[1])) {
    const cls = o.tag === "car" ? "cars" : o.tag === "tree" || o.tag === "giant-tree" ? "trees" : "structures";
    for (const b of bodiesFor(o, spawn, id)) {
      if (used[cls] >= budget[cls]) break; // over budget: simply blown away (static copy vanishes, no debris body)
      used[cls]++; b.life = Math.max(1, t1 + 8 - spawn); bodies.push(b);
      const k = clsOf(o.tag); converted[k] = (converted[k] ?? 0) + 1;
    }
    if (cls === "structures" && (o.tag === "house" || o.tag === "hut" || o.tag === "building" || o.tag === "tower")) { // flying planks/panels from every failed structure
      for (const b of debrisFor(o, spawn, id, o.tag === "house" || o.tag === "hut" ? 6 : Math.min(14, Math.ceil(o.sy / 10) * 3))) { if (used.debris >= budget.debris) break; used.debris++; b.life = Math.max(1, t1 + 8 - spawn); bodies.push(b); converted.debris = (converted.debris ?? 0) + 1; }
    }
  }
  const ef = efOf(peak);
  const swath: Record<string, number> = {}; for (const [k, r] of Object.entries(rFail)) swath[k] = Math.round(r * 2);
  return { bodies, destroy, field: { kind: "tornado", path, vmax: peak, strength: strengthKeys, core, coreKeys: opts.coreKeys }, stats: { vmax: peak, ef, efDamage: ef >= 0 ? EF_SCALE[ef].damage : "Below EF0: no structural damage.", converted, swath, widthM: Math.round(failRadius(FAIL_WIND.tree, peak, peakCore) * 2) } };
}

/** Loose debris from a failing structure: planks, shingles and panels (small boxes in its wall and roof colours) that the wind throws highest. */
function debrisFor(o: Solid, spawn: number, nextId: () => string, n: number): BodyDef[] {
  const out: BodyDef[] = [], w = o.kind === "cyl" ? o.sx * 2 : o.sx, d = o.kind === "cyl" ? o.sx * 2 : o.sz;
  const rr = (k: number) => { const x = Math.sin((o.x * 12.9898 + o.z * 78.233 + k * 37.7) * 1.7) * 43758.5453; return x - Math.floor(x); };
  for (let k = 0; k < n; k++) {
    const a = rr(k) * 1.2 + 0.3, b = rr(k + 50) * 1.8 + 0.3, c = 0.15 + rr(k + 90) * 0.3;
    out.push({ id: nextId(), shape: { kind: "box", size: k % 3 === 0 ? [a * 2, c, b * 2] : [a, c * 2, b * 2.5] }, pos: [o.x + (rr(k + 7) - 0.5) * w, Math.max(0.5, o.y - o.sy / 2 + rr(k + 11) * o.sy), o.z + (rr(k + 13) - 0.5) * d], yaw: rr(k + 3) * 6, mass: 25 + rr(k + 17) * 90, restitution: 0.2, friction: 0.7, spawnAt: spawn, life: 40, color: k % 2 ? (o.meta ?? "#8a3b32") : o.color });
  }
  return out;
}
