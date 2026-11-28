// SHARED PHYSICS LAYER (engine v3): deterministic rigid bodies (Rapier WASM) + energy-driven impacts.
// A video declares bodies and impacts in a `SceneDef`; `simulate()` bakes every body's transform per Remotion frame from frame 0
// with a fixed 1/120 s step (so every render tab produces identical frames, no flicker); components in Physics.tsx draw the result.
import RAPIER from "@dimforge/rapier3d-compat";

export type V3 = [number, number, number];
export type Shape = { kind: "box"; size: V3 } | { kind: "ball"; r: number };
export type BodyDef = {
  id: string; shape: Shape; pos: V3; vel?: V3; angVel?: V3; mass: number;
  restitution?: number; friction?: number; spawnAt?: number; life?: number; color?: string;
};
/** A body hitting a surface: mass (kg) at speed (m/s) at contact time `at` (s) and place `pos`. Energy = 1/2 m v^2 drives everything. */
export type ImpactDef = { id: string; at: number; pos: V3; mass: number; speed: number; maxRadius?: number; color?: string };
export type SceneDef = {
  key: string;                 // cache key: change it when the definition changes
  duration: number; fps?: number; gravity?: number;
  ground?: { top: number; radius: number }; // flat landing surface (the deck/roof/ground); debris beyond `radius` falls off
  bodies?: BodyDef[]; impacts?: ImpactDef[];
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
export type Baked = { fps: number; bodies: BakedBody[]; impacts: ImpactInfo[] };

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
  if (def.ground) {
    const g = def.ground;
    world.createCollider(RAPIER.ColliderDesc.cuboid(g.radius, 1, g.radius).setTranslation(0, g.top - 1, 0).setFriction(0.8).setRestitution(0.2));
  }
  const impacts: ImpactInfo[] = (def.impacts ?? []).map((d) => { const E = impactEnergy(d.mass, d.speed); return { def: d, E, crater: craterOf(E, d.maxRadius) }; });
  const all: BodyDef[] = [...(def.bodies ?? []), ...impacts.flatMap((i) => debrisFor(i.def, i.crater))].sort((a, b) => (a.spawnAt ?? 0) - (b.spawnAt ?? 0) || (a.id < b.id ? -1 : 1));
  const baked: BakedBody[] = all.map((d) => { const frames = Math.min(total, Math.ceil((d.life ?? def.duration) * fps)); return { def: d, spawnFrame: Math.round((d.spawnAt ?? 0) * fps), frames, data: new Float32Array(frames * 7) }; });
  const live: { b: BakedBody; rb: RAPIER.RigidBody }[] = [];
  let next = 0;
  for (let f = 0; f < total; f++) {
    while (next < baked.length && baked[next].spawnFrame <= f) {
      const b = baked[next++], d = b.def;
      const rb = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(...d.pos).setLinvel(...(d.vel ?? [0, 0, 0])).setAngvel({ x: (d.angVel ?? [0, 0, 0])[0], y: (d.angVel ?? [0, 0, 0])[1], z: (d.angVel ?? [0, 0, 0])[2] }).setCcdEnabled(true));
      const cd = d.shape.kind === "box" ? RAPIER.ColliderDesc.cuboid(d.shape.size[0] / 2, d.shape.size[1] / 2, d.shape.size[2] / 2) : RAPIER.ColliderDesc.ball(d.shape.r);
      world.createCollider(cd.setMass(d.mass).setRestitution(d.restitution ?? 0.3).setFriction(d.friction ?? 0.6), rb);
      live.push({ b, rb });
    }
    for (let i = live.length - 1; i >= 0; i--) {
      const { b, rb } = live[i], k = f - b.spawnFrame;
      if (k >= b.frames) { world.removeRigidBody(rb); live.splice(i, 1); continue; }
      const p = rb.translation(), q = rb.rotation(), o = k * 7;
      b.data.set([p.x, p.y, p.z, q.x, q.y, q.z, q.w], o);
    }
    for (let s = 0; s < sub; s++) world.step();
  }
  world.free();
  return { fps, bodies: baked, impacts };
}
