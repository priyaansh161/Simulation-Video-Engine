// TornadoRise: ONE tornado at ONE spot whose power keeps climbing from a harmless whirl to record strength (about 135 m/s), growing wider as it goes.
import { tornadoPlan } from "../../worldmap/solids";
import type { SceneDef } from "../../physics/sim";
import type { Key, V3 } from "../../worldmap/path";

export const RISE_POS = { x: 690, z: -460 }; // city edge: downtown blocks and towers on the west side, a few ring houses on the east side
export const RISE_DURATION = 48;
// peak wind (m/s) over time: EF0 at 8 s, EF1 14 s, EF2 20 s, EF3 26 s, EF4 32 s, EF5 38 s, record-class 135 m/s at 48 s
export const RISE_STRENGTH = [{ t: 0, v: 0 }, { t: 4, v: 20 }, { t: 8, v: 33 }, { t: 14, v: 44 }, { t: 20, v: 55 }, { t: 26, v: 67 }, { t: 32, v: 82 }, { t: 38, v: 100 }, { t: 48, v: 135 }];
export const RISE_CORE = [{ t: 0, v: 8 }, { t: 8, v: 14 }, { t: 20, v: 24 }, { t: 32, v: 38 }, { t: 48, v: 60 }]; // radius of maximum wind (m)
export const RISE_PLAN = tornadoPlan([{ t: 0, x: RISE_POS.x, z: RISE_POS.z }, { t: RISE_DURATION, x: RISE_POS.x, z: RISE_POS.z }], 135, 60, { strength: RISE_STRENGTH, coreKeys: RISE_CORE, budget: { structures: 900, cars: 200, trees: 300, debris: 1100 } });
export const RISE_DEF: SceneDef = { key: "tornado-rise-v2", duration: RISE_DURATION + 4, ground: { top: 0, radius: 20000 }, bodies: RISE_PLAN.bodies, fields: [RISE_PLAN.field] };

// Camera: eased dolly. Starts 165 m away, pushes in to 135 m while the tornado is small, then eases back to 215 m as it grows (ease-in-out cubic),
// with a slight deterministic handheld sway (two slow sines). Keys every 2 s so the Catmull-Rom path stays smooth.
const ease = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const distAt = (t: number) => (t < 10 ? lerp(165, 135, ease(t / 10)) : lerp(135, 215, ease((t - 10) / 42)));
const heightAt = (t: number) => lerp(24, 52, ease(Math.min(1, t / 52)));
const lookYAt = (t: number) => lerp(22, 46, ease(Math.min(1, t / 40)));
export const RISE_KEYS: Key[] = Array.from({ length: 28 }, (_, i) => {
  const t = i * 2, d = distAt(t), sx = Math.sin(t * 0.7) * 1.6 + Math.sin(t * 1.9) * 0.5, sy = Math.sin(t * 0.9 + 1) * 0.7;
  const pos: V3 = [RISE_POS.x + 10 + sx + (t / 52) * 14, heightAt(t) + sy, RISE_POS.z + d];
  const look: V3 = [RISE_POS.x + Math.sin(t * 0.5) * 1.2, lookYAt(t), RISE_POS.z];
  return { t, pos, look, fov: lerp(60, 66, ease(Math.min(1, t / 52))) };
});

// Sound-design cues from the physics: the moments real buildings/houses/cars become flying bodies (spaced out, heaviest first at each moment).
export const RISE_CRASHES: { at: number; kind: "huge" | "medium" | "small" }[] = (() => {
  const out: { at: number; kind: "huge" | "medium" | "small" }[] = []; let last = -9;
  const spawns = RISE_PLAN.bodies.filter((b) => b.spawnAt !== undefined).map((b) => ({ at: b.spawnAt as number, m: b.mass })).sort((a, b) => a.at - b.at);
  for (const s of spawns) { if (s.at - last < 1.1) continue; last = s.at; out.push({ at: s.at, kind: s.m > 4e5 ? "huge" : s.m > 2e4 ? "medium" : "small" }); }
  return out.slice(0, 26);
})();
