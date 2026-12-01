// SHARED PHYSICS LAYER (engine v3): deterministic rigid bodies (Rapier WASM) + energy-driven impacts.
// A video declares bodies and impacts in a `SceneDef`; `simulate()` bakes every body's transform per Remotion frame from frame 0
// with a fixed 1/120 s step (so every render tab produces identical frames, no flicker); components in Physics.tsx draw the result.
import RAPIER from "@dimforge/rapier3d-compat";
import type { ForceField } from "./fields";

export type V3 = [number, number, number];
export type Shape = { kind: "box"; size: V3 } | { kind: "ball"; r: number };
export type PieceShape =
  | { kind: "box"; size: V3 }
  | { kind: "ball"; r: number }
  | { kind: "cyl"; r: number; r2?: number; h: number; seg?: number }
  | { kind: "cone"; r: number; h: number; seg?: number };

/** Extra visual flat primitive attached to a single rigid piece (e.g., car wheels/cab, window panes on a wall slab, lamp arm). */
export type PieceSubPart = {
  shape: PieceShape;
  pos: V3;
  rot?: V3;
  color: string;
  glow?: boolean;
};

/**
 * Modular destructible piece (engine v4): stays static/asleep until local ForceField stress >= breakForce
 * (or until its supportId breaks, which drops its breakForce by 80% for chain collapse), then wakes into Rapier.
 */
export type DestructiblePieceDef = {
  id: string;
  groupId: string;
  shape: PieceShape;
  pos: V3;
  rot?: V3;
  /** Optional exact initial quaternion [qx, qy, qz, qw] (overrides rot if given). */
  quat?: [number, number, number, number];
  mass: number;
  /** Aerodynamic cross-section (m^2); auto-estimated from shape if omitted. */
  area?: number;
  /** Threshold force (Newtons) needed to tear this piece loose from its anchor. */
  breakForce: number;
  /** Optional parent piece id: if parent detaches, this piece loses 80% of its anchor strength. */
  supportId?: string;
  color: string;
  glow?: boolean;
  /** Optional compound flat sub-meshes moving rigidly with this piece (e.g. a complete car, wall + inset windows). */
  subParts?: PieceSubPart[];
  /** Visual pre-break wind rattle/lean multiplier (0 = rigid, 1 = strong flex like trees/signs). */
  swayAmp?: number;
  restitution?: number;
  friction?: number;
  linearDamping?: number;
  angularDamping?: number;
  /** Optional flag: when true, the root shape is only used for physics collider and only subParts are drawn. */
  colliderOnly?: boolean;
};

export type BodyDef = {
  id: string; shape: Shape; pos: V3; vel?: V3; angVel?: V3; mass: number;
  restitution?: number; friction?: number; spawnAt?: number; life?: number; color?: string;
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
export type SceneDef = {
  player?: PlayerDef; surfaces?: Surface[];
  key: string;                 // cache key: change it when the definition changes
  duration: number; fps?: number; gravity?: number; substeps?: number;
  ground?: { top: number; radius: number }; // flat landing surface (the deck/roof/ground); debris beyond `radius` falls off
  bodies?: BodyDef[]; impacts?: ImpactDef[];
  /** Engine v4: modular wake-on-stress destructible pieces and spatial force fields. */
  pieces?: DestructiblePieceDef[];
  fields?: ForceField[];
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
export type BakedPiece = {
  def: DestructiblePieceDef;
  restQuat: [number, number, number, number];
  /** Frame when piece detached from anchor (-1 if intact throughout the entire clip). */
  breakFrame: number;
  /** Number of baked dynamic frames starting at breakFrame. */
  frames: number;
  /** 7 floats/frame (x y z qx qy qz qw) for frames [breakFrame .. breakFrame + frames - 1]. */
  data: Float32Array | null;
  /** Per-frame normalized pre-break stress (0..255) for wind sway / rattle before detachment. */
  stress: Uint8Array;
};
export type ImpactInfo = { def: ImpactDef; E: number; crater: Crater };
export type Baked = { fps: number; bodies: BakedBody[]; impacts: ImpactInfo[]; player?: BakedPlayer; pieces?: BakedPiece[] };

/** Standard XYZ Euler (radians) to quaternion [qx, qy, qz, qw] (matches THREE.Quaternion.setFromEuler XYZ). */
function eulerToQuat(rot?: V3): [number, number, number, number] {
  if (!rot || (rot[0] === 0 && rot[1] === 0 && rot[2] === 0)) return [0, 0, 0, 1];
  const c1 = Math.cos(rot[0] / 2), s1 = Math.sin(rot[0] / 2);
  const c2 = Math.cos(rot[1] / 2), s2 = Math.sin(rot[1] / 2);
  const c3 = Math.cos(rot[2] / 2), s3 = Math.sin(rot[2] / 2);
  return [
    s1 * c2 * c3 + c1 * s2 * s3,
    c1 * s2 * c3 - s1 * c2 * s3,
    c1 * c2 * s3 + s1 * s2 * c3,
    c1 * c2 * c3 - s1 * s2 * s3,
  ];
}

function estimateArea(shape: PieceShape): number {
  if (shape.kind === "box") return Math.max(0.08, 0.45 * (shape.size[0] * shape.size[1] + shape.size[1] * shape.size[2] + shape.size[0] * shape.size[2]));
  if (shape.kind === "ball") return Math.max(0.08, Math.PI * shape.r * shape.r);
  if (shape.kind === "cyl") return Math.max(0.08, 2 * Math.max(shape.r, shape.r2 ?? shape.r) * shape.h);
  return Math.max(0.08, shape.r * shape.h);
}

function pieceCollider(shape: PieceShape): RAPIER.ColliderDesc {
  if (shape.kind === "box") return RAPIER.ColliderDesc.cuboid(Math.max(0.04, shape.size[0] / 2), Math.max(0.04, shape.size[1] / 2), Math.max(0.04, shape.size[2] / 2));
  if (shape.kind === "ball") return RAPIER.ColliderDesc.ball(Math.max(0.05, shape.r));
  if (shape.kind === "cyl") return RAPIER.ColliderDesc.cylinder(Math.max(0.05, shape.h / 2), Math.max(0.05, Math.max(shape.r, shape.r2 ?? shape.r)));
  return RAPIER.ColliderDesc.cone(Math.max(0.05, shape.h / 2), Math.max(0.05, shape.r));
}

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

const GROUND_GROUPS = (0x0001 << 16) | 0xffff;
const PIECE_GROUPS = (0x0002 << 16) | 0x0001; // pieces collide with ground & static surfaces, preventing flush-block explosion on wake

async function run(def: SceneDef): Promise<Baked> {
  if (!ready) ready = RAPIER.init();
  await ready;
  const fps = def.fps ?? 30, sub = def.substeps ?? Math.max(1, Math.round(120 / fps)), dt = 1 / (fps * sub), total = Math.ceil(def.duration * fps);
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

  // Engine v4: wake-on-stress destructible pieces + spatial force fields
  const fields = def.fields ?? [];
  type PieceState = {
    out: BakedPiece;
    area: number;
    rb: RAPIER.RigidBody | null;
    seed: number;
  };
  const pieceStates: PieceState[] = (def.pieces ?? []).map((p) => ({
    out: { def: p, restQuat: p.quat ?? eulerToQuat(p.rot), breakFrame: -1, frames: 0, data: null, stress: new Uint8Array(total) },
    area: p.area ?? estimateArea(p.shape),
    rb: null,
    seed: hash(p.id),
  }));
  const brokenIds = new Set<string>();
  const activePieces: PieceState[] = [];

  for (let f = 0; f < total; f++) {
    const t = f / fps;
    while (next < baked.length && baked[next].spawnFrame <= f) {
      const b = baked[next++], d = b.def;
      const rb = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(...d.pos).setLinvel(...(d.vel ?? [0, 0, 0])).setAngvel({ x: (d.angVel ?? [0, 0, 0])[0], y: (d.angVel ?? [0, 0, 0])[1], z: (d.angVel ?? [0, 0, 0])[2] }).setCcdEnabled(true));
      const cd = d.shape.kind === "box" ? RAPIER.ColliderDesc.cuboid(d.shape.size[0] / 2, d.shape.size[1] / 2, d.shape.size[2] / 2) : RAPIER.ColliderDesc.ball(d.shape.r);
      world.createCollider(cd.setMass(d.mass).setRestitution(d.restitution ?? 0.3).setRestitutionCombineRule(RAPIER.CoefficientCombineRule.Max).setFriction(d.friction ?? 0.6), rb);
      live.push({ b, rb });
    }

    // Wake sleeping destructible pieces whose local field stress crosses their breakForce
    if (fields.length > 0 && pieceStates.length > 0) {
      for (let i = 0; i < pieceStates.length; i++) {
        const ps = pieceStates[i];
        if (ps.rb) continue;
        const d = ps.out.def;
        let totalStress = 0, dx = 0, dy = 0, dz = 0;
        for (let fi = 0; fi < fields.length; fi++) {
          const smp = fields[fi].sample(d.pos, [0, 0, 0], d.mass, ps.area, t);
          totalStress += smp.stress;
          dx += smp.dir[0] * smp.stress;
          dy += smp.dir[1] * smp.stress;
          dz += smp.dir[2] * smp.stress;
        }
        const supportBroken = d.supportId ? brokenIds.has(d.supportId) : false;
        const effBreak = supportBroken ? d.breakForce * 0.22 : d.breakForce;
        ps.out.stress[f] = Math.min(255, Math.round((totalStress / Math.max(1, effBreak)) * 255));

        if (totalStress >= effBreak || (supportBroken && totalStress >= effBreak * 0.45)) {
          const r = rng(ps.seed ^ f);
          const rem = total - f;
          ps.out.breakFrame = f;
          ps.out.frames = rem;
          ps.out.data = new Float32Array(rem * 7);
          const q = ps.out.restQuat;
          const dm = Math.hypot(dx, dy, dz) || 1;
          const kick = Math.min(8, 0.8 + (totalStress / Math.max(1, d.mass)) * 0.06);
          const rb = world.createRigidBody(
            RAPIER.RigidBodyDesc.dynamic()
              .setTranslation(d.pos[0], d.pos[1], d.pos[2])
              .setRotation({ x: q[0], y: q[1], z: q[2], w: q[3] })
              .setLinvel((dx / dm) * kick, Math.max(0.4, (dy / dm) * kick + 0.6), (dz / dm) * kick)
              .setAngvel({ x: (r() - 0.5) * 2.4, y: (r() - 0.5) * 2.4, z: (r() - 0.5) * 2.4 })
              .setLinearDamping(d.linearDamping ?? 0.24)
              .setAngularDamping(d.angularDamping ?? 0.42),
          );
          const cd = pieceCollider(d.shape)
            .setMass(d.mass)
            .setRestitution(d.restitution ?? 0.22)
            .setFriction(d.friction ?? 0.65)
            .setCollisionGroups(PIECE_GROUPS);
          world.createCollider(cd, rb);
          ps.rb = rb;
          brokenIds.add(d.id);
          activePieces.push(ps);
        }
      }
    }

    for (let i = live.length - 1; i >= 0; i--) {
      const { b, rb } = live[i], k = f - b.spawnFrame;
      if (k >= b.frames) { world.removeRigidBody(rb); live.splice(i, 1); continue; }
      const p = rb.translation(), q = rb.rotation(), o = k * 7;
      b.data.set([p.x, p.y, p.z, q.x, q.y, q.z, q.w], o);
    }

    for (let i = 0; i < activePieces.length; i++) {
      const ps = activePieces[i], rb = ps.rb!;
      const k = f - ps.out.breakFrame;
      const p = rb.translation(), q = rb.rotation(), o = k * 7;
      ps.out.data!.set([p.x, p.y, p.z, q.x, q.y, q.z, q.w], o);
    }

    for (let s = 0; s < sub; s++) {
      if (fields.length > 0 && activePieces.length > 0) {
        const ts = t + s * dt;
        for (let i = 0; i < activePieces.length; i++) {
          const ps = activePieces[i], rb = ps.rb!, d = ps.out.def;
          const p = rb.translation(), v = rb.linvel();
          let fx = 0, fy = 0, fz = 0, tx = 0, ty = 0, tz = 0;
          for (let fi = 0; fi < fields.length; fi++) {
            const smp = fields[fi].sample([p.x, p.y, p.z], [v.x, v.y, v.z], d.mass, ps.area, ts);
            fx += smp.force[0]; fy += smp.force[1]; fz += smp.force[2];
            if (smp.torque) { tx += smp.torque[0]; ty += smp.torque[1]; tz += smp.torque[2]; }
          }
          rb.resetForces(true);
          rb.resetTorques(true);
          rb.addForce({ x: fx, y: fy, z: fz }, true);
          if (tx !== 0 || ty !== 0 || tz !== 0) rb.addTorque({ x: tx, y: ty, z: tz }, true);
        }
      }
      world.step();
    }
  }
  world.free();
  return {
    fps,
    bodies: baked,
    impacts,
    player,
    pieces: pieceStates.length > 0 ? pieceStates.map((ps) => ps.out) : undefined,
  };
}

function addStatics(world: RAPIER.World, def: SceneDef) {
  const g = def.ground ?? { top: 0, radius: 20000 };
  world.createCollider(RAPIER.ColliderDesc.cuboid(g.radius, 1, g.radius).setTranslation(0, g.top - 1, 0).setFriction(0.8).setRestitution(0).setCollisionGroups(GROUND_GROUPS));
  for (const sf of def.surfaces ?? []) world.createCollider(RAPIER.ColliderDesc.cuboid(sf.size[0] / 2, sf.size[1] / 2, sf.size[2] / 2).setTranslation(...sf.pos).setFriction(0.8).setRestitution(0).setCollisionGroups(GROUND_GROUPS));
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
