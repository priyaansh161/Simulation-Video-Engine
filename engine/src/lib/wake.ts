// ENGINE v5.5 WAKE MODEL: what a fast-moving body does to the world beside its path, and what STAYS done.
// Benchmark lesson (BENCHMARK_INTENSITY.md): intensity comes from a damage ladder the viewer watches pile up in one known
// place: coffee knocked out of hands -> paper flying -> cars rocking -> windows bursting -> cars shoved -> cars flipped ->
// road cracked -> road melted. Damage never resets. This file turns "hero passed point P at speed v" into a load in Pa
// and a ladder stage. Pure functions; the 3D side is three/RaceKit.tsx.
//
// Model (rough estimate, say "about" on screen):
//  - Subsonic: the hero shoves air aside; gust speed at lateral distance d is u = v * min(1, a/d), a = 0.5 m body
//    half-width. Load = 1/2 rho u^2.
//  - Supersonic: the drag energy per metre E' = Q * CdA (J/m) behaves like a line explosion (the same theory used for
//    meteors and lightning). Characteristic radius R0 = sqrt(E'/p0). Side-on overpressure ~ p0 * 0.4 (R0/d)^(3/4)
//    (weak-shock far field of a cylindrical blast, the sonic-boom decay law), capped at the strong-shock value.
//  - Load = the larger of the two. Thresholds below are standard blast/wind damage figures.
import { C_SOUND, P_ATM, RHO_AIR, RUNNER_CDA, dynamicPressure, stagnationTempK } from "./race";

export const BODY_HALF_WIDTH = 0.5;

/** Load (Pa) felt at lateral distance d (m) from the path of a body moving at v (m/s). */
export function wakeLoad(v: number, d: number, cda = RUNNER_CDA): number {
  const dd = Math.max(0.3, d);
  const u = v * Math.min(1, BODY_HALF_WIDTH / dd);
  const gust = 0.5 * RHO_AIR * u * u;
  if (v < C_SOUND * 0.95) return gust;
  const ePerM = dynamicPressure(v) * cda;                 // J per metre of path
  const r0 = Math.sqrt(ePerM / P_ATM);
  const over = P_ATM * Math.min(10, 0.4 * Math.pow(r0 / dd, 0.75));
  return Math.max(gust, over);
}

/** The ladder. Each stage's `pa` = the load where it starts. Order matters: higher index = worse. */
export const WAKE_LADDER = [
  { id: "calm", pa: 0, say: "" },
  { id: "litter", pa: 40, say: "Paper and leaves lift off the street" },          // ~8 m/s gust
  { id: "spill", pa: 120, say: "Coffee knocked out of people's hands" },          // ~14 m/s gust
  { id: "stagger", pa: 250, say: "People stagger, bins tip over" },               // ~20 m/s gust
  { id: "rock", pa: 550, say: "Parked cars rock on their wheels" },               // ~30 m/s gust
  { id: "windows", pa: 3_000, say: "Windows burst" },                             // 3 kPa: typical window failure
  { id: "knockdown", pa: 7_000, say: "People knocked off their feet" },            // ~7 kPa
  { id: "shove", pa: 15_000, say: "Cars shoved out of their lanes" },
  { id: "flip", pa: 35_000, say: "Cars flipped off the road" },                   // ~35 kPa vehicle overturn
  { id: "facade", pa: 70_000, say: "Shopfronts and walls blown in" },             // ~70 kPa brick wall failure
] as const;
export type WakeStageId = (typeof WAKE_LADDER)[number]["id"];

export function wakeStage(loadPa: number): number {
  let s = 0;
  for (let i = 0; i < WAKE_LADDER.length; i++) if (loadPa >= WAKE_LADDER[i].pa) s = i;
  return s;
}
export const stageIndex = (id: WakeStageId) => WAKE_LADDER.findIndex((s) => s.id === id);

/** Road under the hero's own feet: cracks once each step lands like a hammer (boom loading), glows once the air at his
 *  feet is hot enough to soften asphalt, then glows visibly (incandescence starts ~800 K). */
export function roadState(v: number): { crack: boolean; soften: boolean; glow: number } {
  const T = stagnationTempK(v);
  return { crack: v >= C_SOUND * 1.2, soften: T >= 450, glow: Math.max(0, Math.min(1, (T - 800) / 1200)) };
}

/** What happened to a thing at lateral distance d beside path position s, as of time t. `passTime(s)` comes from the
 *  baked Track. `k` = seconds since the hero passed (negative = not yet). Persistent: stage never goes down. */
export function wakeAt(track: { passTime: (s: number) => number; v: (t: number) => number }, s: number, d: number, t: number) {
  const tp = track.passTime(s);
  if (!isFinite(tp) || t < tp) return { stage: 0, k: t - tp, load: 0, passT: tp, v: 0 };
  const v = track.v(tp);
  const load = wakeLoad(v, d);
  return { stage: wakeStage(load), k: t - tp, load, passT: tp, v };
}

/** First time each ladder stage happens at lateral distance d (s), for StageTag captions and script timing.
 *  Example: stageOnsets(track, 5.4) -> { rock: 9.8, windows: 14.1, ... } for parked cars at the kerb. */
export function stageOnsets(track: { v: (t: number) => number; duration: number }, d: number, dt = 1 / 30): Partial<Record<WakeStageId, number>> {
  const out: Partial<Record<WakeStageId, number>> = {};
  for (let t = 0; t <= track.duration; t += dt) {
    const s = wakeStage(wakeLoad(track.v(t), d));
    for (let i = 1; i <= s; i++) if (out[WAKE_LADDER[i].id] === undefined) out[WAKE_LADDER[i].id] = t;
  }
  return out;
}
