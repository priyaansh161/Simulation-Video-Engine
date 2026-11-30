// SHARED PHYSICS LAYER (engine v3): deterministic rigid bodies (Rapier WASM) + energy-driven impacts.
// A video declares bodies and impacts in a `SceneDef`; `simulate()` bakes every body's transform per Remotion frame from frame 0
// with a fixed 1/120 s step (so every render tab produces identical frames, no flicker); components in Physics.tsx draw the result.
import RAPIER from "@dimforge/rapier3d-compat";
import { keyLerp, tornadoWind } from "./tornado";

export type V3 = [number, number, number];
export type Shape = { kind: "box"; size: V3 } | { kind: "ball"; r: number };
/** How a body is DRAWN (the collider is always a box/ball): houses stay houses, trees stay trees, building chunks keep their windows. */
export type BodyLook = { kind: "house" | "tree" | "car" | "facade"; wall?: string; roof?: string; crown?: string; trunkH?: number; crownR?: number; crownH?: number; flat?: boolean; tower?: boolean };
export type BodyDef = {
  id: string; shape: Shape; pos: V3; vel?: V3; angVel?: V3; mass: number;
  restitution?: number; friction?: number; spawnAt?: number; life?: number; color?: string; look?: BodyLook; yaw?: number;
};
/** A body hitting a surface: mass (kg) at speed (m/s) at contact time `at` (s) and place `pos`. Energy = 1/2 m v^2 drives everything. */
export type ImpactDef = { id: string; at: number; pos: V3; mass: number; speed: number; maxRadius?: number; color?: string };
/** First-person player (a capsule-like ball driven by commands). heading 0 = looking down -z; forward = (sin h, 0, -cos h). */
export type Cmd =
  | { at: number; kind: "run"; speed: number; heading?: number; accel?: number }
  | { at: number; kind: "stop"; brake?: number }
  | { at: number; kind: "jump"; vy: number; vfwd?: number }
  | { at: number; kind: "launch"; vel: V3 };
export type PlayerDef = { start: V3; heading?: number; mass?: number; radius?: number; restitution?: number; cmds: Cmd[]; craterMax?: number; craterColor?: string };
export type Surface = { id: string; pos: V3; size: V3 }; // fixed box (platform / roof); pos = centre
export type PlayerEvent = { kind: "land" | "takeoff" | "boom" | "skid"; at: number; pos: V3; speed: number; E: number };
export const PLAYER_STRIDE = 10; // x y z vx vy vz grounded dist heading slide
export type BakedPlayer = { frames: number; data: Float32Array; events: PlayerEvent[]; radius: number; mass: number };
/**
 * Force fields acting on live dynamic bodies (accelerations in m/s^2; real units so the HUD can quote them):
 *  - vortex: tornado following `path` (linear between points); swirl + inward pull + updraft, scaled by 1 - dist/radius.
 *  - attractor: point mass (black hole / star / planet). a = GM*d/(d^2+soft^2)^1.5 toward (x,y,z) (Plummer-softened inverse square, so tides
 *    come out for free). Bodies closer than `horizon` are swallowed (removed from that frame on). `GM` in m^3/s^2 (G*M).
 *  - wind: uniform acceleration (ax,ay,az) between `from` and `until`, optionally only inside a circle `area`.
 *  - blast: expanding shell from (x,y,z) at `at`, front speed `speed`, thickness `width`, peak outward acceleration `peak` (fades with distance).
 */
export type FieldDef =
  | { kind: "vortex"; path: { t: number; x: number; z: number }[]; radius: number; swirl: number; pull: number; lift: number }
  | { kind: "tornado"; path: { t: number; x: number; z: number }[]; vmax: number; strength?: { t: number; v: number }[]; core: number; coreKeys?: { t: number; v: number }[]; updraft?: number; inflow?: number; rho?: number; cd?: number }
  | { kind: "attractor"; x: number; y: number; z: number; GM: number; soft?: number; horizon?: number; from?: number; until?: number }
  | { kind: "wind"; from: number; until: number; ax: number; ay?: number; az: number; area?: { x: number; z: number; r: number } }
  | { kind: "blast"; x: number; y: number; z: number; at: number; speed: number; width: number; peak: number };
export type SceneDef = {
  player?: PlayerDef; surfaces?: Surface[];
  key: string;                 // cache key: change it when the definition changes
  duration: number; fps?: number; gravity?: number;
  ground?: { top: number; radius: number }; // flat landing surface (the deck/roof/ground); debris beyond `radius` falls off
  bodies?: BodyDef[]; impacts?: ImpactDef[]; fields?: FieldDef[];
};

export const impactEnergy = (mass: number, speed: number) => 0.5 * mass * speed * speed;

export type Crater = { R: number; depth: number; show: boolean; debris: number; debrisSpeed: number; shockR: number; dust: number };
/**
 * Scaling laws (visual, tuned for the flat style; crater radius ~ E^(1/4) like a real transient crater):
 *  - 5 ft hop (~1 kJ): small dust puff, no crater.  - 50 ft fall (~20 kJ): shallow dent + a few chunks.
 *  - Burj-spire landing at orbital speed (~3 GJ): crater at the surface limit (`maxRadius`), 40+ chunks, big shockwave.
 */
export function craterOf(E: number, maxRadius = 8): Crater {
  const lg = Math.log10(Math.max(10, E)), raw = 0.09 * Math.pow(Math.max(10, E), 0.25);
  const R = maxRadius * Math.tanh(raw / maxRadius);
  const depth = R * (0.15 + 0.25 * Math.min(1, Math.max(0, (lg - 4) / 5)));
  return {
    R, depth, show: E >= 1e4,
    debris: Math.max(0, Math.min(48, Math.round(4 + (lg - 3) * 6))),
    debrisSpeed: Math.min(9, 1.5 + (lg - 3) * 0.9), shockR: 1.5 * Math.min(4, Math.max(0.3, (lg - 2) / 2.2)), dust: Math.min(1, Math.max(0.15, (lg - 2.5) / 6)),
  };
}

export type BakedBody = { def: BodyDef; spawnFrame: number; frames: number; data: Float32Array }; // 7 floats/frame: x y z qx qy qz qw
export type ImpactInfo = { def: ImpactDef; E: number; crater: Crater };
export type Baked = { fps: number; bodies: BakedBody[]; impacts: ImpactInfo[]; player?: BakedPlayer };

function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

/** Debris chunks for one impact: sizes, speeds and directions come from the energy and a seeded RNG (deterministic). */
export function debrisFor(im: ImpactDef, c: Crater): BodyDef[] {
  const r = rng(hash(im.id)), out: BodyDef[] = [];
  for (let i = 0; i < c.debris; i++) {
    const a = r() * Math.PI * 2, sp = c.debrisSpeed * (0.5 + r() * 0.8), s = (0.05 + r() * 0.13) * (0.7 + c.R * 0.12);
    out.push({
      id: `${im.id}:d${i}`, shape: { kind: "box", size: [s * (0.7 + r() * 0.8), s * (0.6 + r() * 0.8), s * (0.7 + r() * 0.8)] },
      pos: [im.pos[0] + Math.cos(a) * c.R * 0.5, im.pos[1] + 0.12, im.pos[2] + Math.sin(a) * c.R * 0.5],
      vel: [Math.cos(a) * sp * 0.7, sp * (0.8 + r() * 0.9), Math.sin(a) * sp * 0.7], angVel: [(r() - 0.5) * 14, (r() - 0.5) * 14, (r() - 0.5) * 14],
      mass: 2 + s * 40, restitution: 0.25, friction: 0.7, spawnAt: im.at, life: 4, color: i % 3 ? (im.color ?? "#9aa7b4") : "#3d4756",
    });
  }
  return out;
}

let ready: Promise<void> | null = null;
const cache = new Map<string, Promise<Baked>>();

export function simulate(def: SceneDef): Promise<Baked> {
  if (!cache.has(def.key)) cache.set(def.key, run(def));
  return cache.get(def.key)!;
}

async function run(def: SceneDef): Promise<Baked> {
  if (!ready) ready = RAPIER.init();
  await ready;
  const fps = def.fps ?? 30, sub = Math.max(1, Math.round(120 / fps)), dt = 1 / (fps * sub), total = Math.ceil(def.duration * fps);
  const world = new RAPIER.World({ x: 0, y: -(def.gravity ?? 9.81), z: 0 });
  world.timestep = dt;
  addStatics(world, def);
  const player = def.player ? bakePlayer(def) : undefined;
  const landed: ImpactDef[] = player ? player.events.filter((e) => e.kind === "land" && e.E >= 300).map((e, i) => ({ id: `land${i}`, at: e.at, pos: e.pos, mass: player.mass, speed: e.speed, maxRadius: def.player!.craterMax ?? 4, color: def.player!.craterColor })) : [];
  const impacts: ImpactInfo[] = [...(def.impacts ?? []), ...landed].map((d) => { const E = impactEnergy(d.mass, d.speed); return { def: d, E, crater: craterOf(E, d.maxRadius) }; });
  const all: BodyDef[] = [...(def.bodies ?? []), ...impacts.flatMap((i) => debrisFor(i.def, i.crater))].sort((a, b) => (a.spawnAt ?? 0) - (b.spawnAt ?? 0) || (a.id < b.id ? -1 : 1));
  const baked: BakedBody[] = all.map((d) => { const frames = Math.min(total, Math.ceil((d.life ?? def.duration) * fps)); return { def: d, spawnFrame: Math.round((d.spawnAt ?? 0) * fps), frames, data: new Float32Array(frames * 7) }; });
  const live: { b: BakedBody; rb: RAPIER.RigidBody }[] = [];
  let next = 0;
  for (let f = 0; f < total; f++) {
    while (next < baked.length && baked[next].spawnFrame <= f) {
      const b = baked[next++], d = b.def;
      const rb = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(...d.pos).setRotation({ x: 0, y: Math.sin((d.yaw ?? 0) / 2), z: 0, w: Math.cos((d.yaw ?? 0) / 2) }).setLinvel(...(d.vel ?? [0, 0, 0])).setAngvel({ x: (d.angVel ?? [0, 0, 0])[0], y: (d.angVel ?? [0, 0, 0])[1], z: (d.angVel ?? [0, 0, 0])[2] }).setCcdEnabled(true));
      const cd = d.shape.kind === "box" ? RAPIER.ColliderDesc.cuboid(d.shape.size[0] / 2, d.shape.size[1] / 2, d.shape.size[2] / 2) : RAPIER.ColliderDesc.ball(d.shape.r);
      world.createCollider(cd.setMass(d.mass).setRestitution(d.restitution ?? 0.3).setRestitutionCombineRule(RAPIER.CoefficientCombineRule.Max).setFriction(d.friction ?? 0.6), rb);
      live.push({ b, rb });
    }
    for (let i = live.length - 1; i >= 0; i--) {
      const { b, rb } = live[i], k = f - b.spawnFrame;
      if (k >= b.frames) { world.removeRigidBody(rb); live.splice(i, 1); continue; }
      const p = rb.translation(), q = rb.rotation(), o = k * 7;
      b.data.set([p.x, p.y, p.z, q.x, q.y, q.z, q.w], o);
    }
    for (let s = 0; s < sub; s++) { applyFields(world, live, def.fields, (f + s / sub) / fps, dt, f); world.step(); }
  }
  world.free();
  return { fps, bodies: baked, impacts, player };
}

function addStatics(world: RAPIER.World, def: SceneDef) {
  const g = def.ground ?? { top: 0, radius: 20000 };
  world.createCollider(RAPIER.ColliderDesc.cuboid(g.radius, 1, g.radius).setTranslation(0, g.top - 1, 0).setFriction(0.8).setRestitution(0));
  for (const sf of def.surfaces ?? []) world.createCollider(RAPIER.ColliderDesc.cuboid(sf.size[0] / 2, sf.size[1] / 2, sf.size[2] / 2).setTranslation(...sf.pos).setFriction(0.8).setRestitution(0));
}

/** Bake the first-person player: commands -> motion with real contacts. Events (land / takeoff / boom / skid) come out of the physics. */
function bakePlayer(def: SceneDef): BakedPlayer {
  const pd = def.player!, fps = def.fps ?? 30, sub = Math.max(1, Math.round(120 / fps)), dt = 1 / (fps * sub), total = Math.ceil(def.duration * fps);
  const r = pd.radius ?? 0.4, mass = pd.mass ?? 75, MACH = 343;
  const world = new RAPIER.World({ x: 0, y: -(def.gravity ?? 9.81), z: 0 });
  world.timestep = dt; addStatics(world, def);
  const rb = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(...pd.start).setCcdEnabled(true).lockRotations());
  world.createCollider(RAPIER.ColliderDesc.ball(r).setMass(mass).setFriction(0).setRestitution(pd.restitution ?? 0).setRestitutionCombineRule(RAPIER.CoefficientCombineRule.Max), rb);
  const data = new Float32Array(total * PLAYER_STRIDE), events: PlayerEvent[] = [];
  const cmds = [...pd.cmds].sort((a, b) => a.at - b.at);
  let ci = 0, heading = pd.heading ?? 0, target = 0, accel = 25, brake = 18, dist = 0, grounded = false, slide = false, boomed = false, tAbs = 0;
  const isGrounded = () => { const p = rb.translation(), hit = world.castRay(new RAPIER.Ray({ x: p.x, y: p.y, z: p.z }, { x: 0, y: -1, z: 0 }), r + 0.3, true, undefined, undefined, undefined, rb); return !!hit && hit.timeOfImpact <= r + 0.07; };
  const pos = (): V3 => { const p = rb.translation(); return [p.x, p.y - r, p.z]; };
  for (let f = 0; f < total; f++) {
    const t = f / fps;
    while (ci < cmds.length && cmds[ci].at <= t + 1e-9) {
      const c = cmds[ci++], v = rb.linvel();
      if (c.kind === "run") { target = c.speed; heading = c.heading ?? heading; accel = c.accel ?? 25; }
      else if (c.kind === "stop") { target = 0; brake = c.brake ?? 18; }
      else if (c.kind === "jump") { const fw = [Math.sin(heading), -Math.cos(heading)]; rb.setLinvel({ x: v.x + fw[0] * (c.vfwd ?? 0), y: c.vy, z: v.z + fw[1] * (c.vfwd ?? 0) }, true); }
      else rb.setLinvel({ x: c.vel[0], y: c.vel[1], z: c.vel[2] }, true);
    }
    const p = rb.translation(), v = rb.linvel(), sp = Math.hypot(v.x, v.y, v.z);
    data.set([p.x, p.y, p.z, v.x, v.y, v.z, grounded ? 1 : 0, dist, heading, slide ? 1 : 0], f * PLAYER_STRIDE);
    for (let s = 0; s < sub; s++) {
      tAbs = f / fps + (s * dt);
      const v0 = rb.linvel(), gr = isGrounded();
      if (gr && !grounded && v0.y < -1.0) { const E = 0.5 * mass * v0.y * v0.y; events.push({ kind: "land", at: tAbs, pos: pos(), speed: Math.abs(v0.y), E }); }
      if (!gr && grounded && v0.y > 1.0) events.push({ kind: "takeoff", at: tAbs, pos: pos(), speed: v0.y, E: 0.5 * mass * v0.y * v0.y });
      grounded = gr;
      const spd = Math.hypot(v0.x, v0.y, v0.z);
      if (!boomed && spd >= MACH) { boomed = true; events.push({ kind: "boom", at: tAbs, pos: pos(), speed: spd, E: 0.5 * mass * spd * spd }); } else if (boomed && spd < MACH * 0.95) boomed = false;
      if (grounded) { // run control on the ground: accelerate toward target velocity, brake otherwise
        const tv = [Math.sin(heading) * target, -Math.cos(heading) * target], dx = tv[0] - v0.x, dz = tv[1] - v0.z, d = Math.hypot(dx, dz), a = (target > 0 ? accel : brake) * dt;
        const k = d > a ? a / d : 1, nvx = v0.x + dx * k, nvz = v0.z + dz * k, hs = Math.hypot(nvx, nvz);
        const was = slide; slide = target === 0 && hs > 2.5; if (slide && !was) events.push({ kind: "skid", at: tAbs, pos: pos(), speed: hs, E: 0 });
        rb.setLinvel({ x: nvx, y: v0.y, z: nvz }, true); dist += hs * dt;
      } else slide = false;
      world.step();
    }
  }
  world.free();
  return { frames: total, data, events, radius: r, mass };
}

/** Apply force fields to the live bodies for one substep. Deterministic: depends only on time and body state. */
function applyFields(world: RAPIER.World, live: { b: BakedBody; rb: RAPIER.RigidBody }[], fields: FieldDef[] | undefined, t: number, dt: number, f: number) {
  if (!fields || live.length === 0) return;
  for (const fl of fields) {
    if (fl.kind === "vortex") {
      const P = fl.path;
      if (P.length < 2 || t < P[0].t || t > P[P.length - 1].t + 4) continue;
      let i = 0; while (i < P.length - 2 && t > P[i + 1].t) i++;
      const u = Math.max(0, Math.min(1, (t - P[i].t) / (P[i + 1].t - P[i].t || 1))), cx = P[i].x + (P[i + 1].x - P[i].x) * u, cz = P[i].z + (P[i + 1].z - P[i].z) * u;
      const fade = t > P[P.length - 1].t ? Math.max(0, 1 - (t - P[P.length - 1].t) / 4) : 1;
      for (const { rb } of live) {
        const p = rb.translation(), dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
        if (d > fl.radius) continue;
        const fo = (1 - d / fl.radius) * fade, m = rb.mass(), nx = dx / (d || 1), nz = dz / (d || 1);
        const ax = (-nz * fl.swirl - nx * fl.pull) * fo, az = (nx * fl.swirl - nz * fl.pull) * fo, ay = fl.lift * fo * (p.y < 60 ? 1 : 0.2);
        rb.applyImpulse({ x: ax * m * dt, y: ay * m * dt, z: az * m * dt }, true);
      }
    } else if (fl.kind === "tornado") {
      // Rankine-style vortex wind + aerodynamic drag, so what moves depends on wind speed vs. mass and area (an EF-scale tornado).
      // Tangential wind: vmax * r/core inside the core, vmax * core/r outside (counter-clockwise seen from above, as in the northern hemisphere).
      // Plus inflow toward the core and an updraft in the core. Force on a body: F = 1/2 rho Cd A |u - v| (u - v), a = F/m (capped so a step never overshoots).
      const P = fl.path;
      if (P.length < 2 || t < P[0].t || t > P[P.length - 1].t + 3) continue;
      let i = 0; while (i < P.length - 2 && t > P[i + 1].t) i++;
      const u = Math.max(0, Math.min(1, (t - P[i].t) / (P[i + 1].t - P[i].t || 1))), cx = P[i].x + (P[i + 1].x - P[i].x) * u, cz = P[i].z + (P[i + 1].z - P[i].z) * u;
      const vm = fl.strength ? keyLerp(fl.strength, t) : fl.vmax, cr = fl.coreKeys ? keyLerp(fl.coreKeys, t) : fl.core;
      const fade = t > P[P.length - 1].t ? Math.max(0, 1 - (t - P[P.length - 1].t) / 3) : 1, rho = fl.rho ?? 1.2, cd = fl.cd ?? 1.1, infl = fl.inflow ?? 0.35, upd = fl.updraft ?? 0.5, rmax = cr * 7;
      for (const { b, rb } of live) {
        const p = rb.translation(), dx = p.x - cx, dz = p.z - cz, r = Math.hypot(dx, dz);
        if (r > rmax) continue;
        const nx = dx / (r || 1), nz = dz / (r || 1), vt = tornadoWind(r, vm, cr, 10) * fade, hf = Math.min(1.35, Math.pow(Math.max(p.y, 3) / 10, 0.2));
        const wx = (nz * vt - nx * vt * infl) * hf, wz = (-nx * vt - nz * vt * infl) * hf, wy = vm * upd * Math.exp(-((r / cr) ** 2)) * fade * Math.max(0, 1 - p.y / (cr * 12));
        const v = rb.linvel(), rx = wx - v.x, ry = wy - v.y, rz = wz - v.z, sp = Math.hypot(rx, ry, rz);
        if (sp < 1e-3) continue;
        const sh = b.def.shape, A = sh.kind === "box" ? (sh.size[0] * sh.size[1] + sh.size[1] * sh.size[2] + sh.size[0] * sh.size[2]) / 2 : Math.PI * sh.r * sh.r;
        const m = rb.mass(), k = Math.min(0.9 / sp, (0.5 * rho * cd * A * sp / m) * dt); // fraction of the relative velocity closed this step
        rb.applyImpulse({ x: rx * k * m, y: ry * k * m, z: rz * k * m }, true);
      }
    } else if (fl.kind === "attractor") {
      if ((fl.from !== undefined && t < fl.from) || (fl.until !== undefined && t > fl.until)) continue;
      const s2 = (fl.soft ?? 0.5) ** 2;
      for (let i = live.length - 1; i >= 0; i--) {
        const { b, rb } = live[i], p = rb.translation(), dx = fl.x - p.x, dy = fl.y - p.y, dz = fl.z - p.z, d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2);
        if (fl.horizon !== undefined && d < fl.horizon) { b.frames = Math.max(1, f - b.spawnFrame); world.removeRigidBody(rb); live.splice(i, 1); continue; } // swallowed
        const a = fl.GM / Math.pow(d2 + s2, 1.5), m = rb.mass();
        rb.applyImpulse({ x: dx * a * m * dt, y: dy * a * m * dt, z: dz * a * m * dt }, true);
      }
    } else if (fl.kind === "wind") {
      if (t < fl.from || t > fl.until) continue;
      for (const { rb } of live) {
        const p = rb.translation();
        if (fl.area && Math.hypot(p.x - fl.area.x, p.z - fl.area.z) > fl.area.r) continue;
        const m = rb.mass();
        rb.applyImpulse({ x: fl.ax * m * dt, y: (fl.ay ?? 0) * m * dt, z: fl.az * m * dt }, true);
      }
    } else if (fl.kind === "blast") {
      const age = t - fl.at;
      if (age < 0 || age > 8) continue;
      const front = fl.speed * age;
      for (const { rb } of live) {
        const p = rb.translation(), dx = p.x - fl.x, dy = p.y - fl.y, dz = p.z - fl.z, d = Math.hypot(dx, dy, dz) || 1, e = (d - front) / fl.width;
        if (Math.abs(e) > 3) continue;
        const a = fl.peak * Math.exp(-e * e) / (1 + d / 60), m = rb.mass();
        rb.applyImpulse({ x: (dx / d) * a * m * dt, y: (dy / d + 0.3) * a * m * dt, z: (dz / d) * a * m * dt }, true);
      }
    }
  }
}
