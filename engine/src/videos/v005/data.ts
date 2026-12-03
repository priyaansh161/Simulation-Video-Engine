// AWKWARD SCALE 05 · "What If You Shrank by Half Every 6 Seconds?" — shared timeline + physics.
// All times are VIDEO seconds (0 = start of the hook). Numbers mirror videos/awkward-scale-05-shrink-by-half/numbers.py.
import * as THREE from "three";
import { handWorld, type PersonPose } from "../../three/BlockyPerson";

export type V3 = [number, number, number];

// ---------------- the rule ----------------
export const SHRINK_START = 45;      // video second when halving begins
export const HALF_LIFE = 6;          // seconds per halving
export const L0 = 1.75, M0 = 75;     // Fred, metres / kg
// ---------------- time warp: the splash is shown in SLOW MOTION (labelled). Physical time tau runs at rate k inside it,
// and EVERYTHING physical (world, splash, shrink clock) follows tau. Narration and camera moves follow video time.
export const SLOW = { w0: 139.6, w1: 139.9, w2: 146.0, w3: 146.8, k: 0.01 };
const rampInt = (x: number, x0: number, x1: number, r0: number, r1: number) => { const u = x - x0, L = x1 - x0; return r0 * u + ((r1 - r0) * u * u) / (2 * L); };
function tauSlow(vt: number) {
  const { w0, w1, w2, w3, k } = SLOW;
  if (vt <= w0) return vt;
  let t = w0;
  if (vt <= w1) return t + rampInt(vt, w0, w1, 1, k);
  t += rampInt(w1, w0, w1, 1, k);
  if (vt <= w2) return t + k * (vt - w1);
  t += k * (w2 - w1);
  if (vt <= w3) return t + rampInt(vt, w2, w3, k, 1);
  t += rampInt(w3, w2, w3, k, 1);
  return t + (vt - w3);
}
// ---------------- the DESERT (quark limit -> Planck, 55.6 halvings = 333 s) is shown in labelled ×10 FAST-FORWARD ----------------
export const PLANCK = 1.616255e-35;
export const T_PLANCK = SHRINK_START + HALF_LIFE * Math.log2(L0 / PLANCK);     // physical time Fred reaches the Planck length
export const FF = (() => {
  const f0 = 426.6, k = 10, r = 1, t0 = tauSlow(f0);
  const hold = (T_PLANCK - t0 - 2 * r * (1 + k) / 2) / k;          // so the ramp-down ends exactly at the Planck length
  return { f0, f1: f0 + r, f2: f0 + r + hold, f3: f0 + 2 * r + hold, k };
})();
export function tauOf(vt: number) {
  const { f0, f1, f2, f3, k } = FF;
  if (vt <= f0) return tauSlow(vt);
  let t = tauSlow(f0);
  if (vt <= f1) return t + rampInt(vt, f0, f1, 1, k);
  t += rampInt(f1, f0, f1, 1, k);
  if (vt <= f2) return t + k * (vt - f1);
  t += k * (f2 - f1);
  if (vt <= f3) return t + rampInt(vt, f2, f3, k, 1);
  return T_PLANCK;                                                      // he stops at the Planck length
}
/** Inverse of tauOf (bisection). */
export function vtOf(tau: number) { let a = 0, b = 2000; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (tauOf(m) < tau) a = m; else b = m; } return (a + b) / 2; }
export const slowK = (vt: number) => { const { w0, w1, w2, w3, k } = SLOW; return vt <= w0 || vt >= w3 ? 1 : vt < w1 ? lerp(1, k, (vt - w0) / (w1 - w0)) : vt < w2 ? k : lerp(k, 1, (vt - w2) / (w3 - w2)); };
export const shrinkT = (vt: number) => Math.max(0, tauOf(vt) - SHRINK_START);
export const halvings = (vt: number) => shrinkT(vt) / HALF_LIFE;
export const sizeAt = (vt: number) => L0 * Math.pow(2, -halvings(vt));        // Fred's height (m)
export const scaleAt = (vt: number) => Math.pow(2, halvings(vt));            // render units per native metre
export const massAt = (vt: number) => M0 * Math.pow(2, -3 * halvings(vt));

// ---------------- air drag (same model as numbers.py) ----------------
const G = 9.81, RHO_AIR = 1.2, MU_AIR = 1.81e-5;
function dragAccel(vt: number, v: number) {
  const s = sizeAt(vt) / L0, m = massAt(vt), A = 0.7 * s * s, w = 0.3 * s;
  return (0.5 * RHO_AIR * A * v * v + 3 * Math.PI * MU_AIR * w * v) / m;
}

// ---------------- counter fall (baked once, deterministic) ----------------
export const COUNTER_H = 0.9;
export const STEP_OFF = 82.4;                       // video s
export const FALL = (() => {
  const dt = 1 / 2400, ys: number[] = [], vs: number[] = [];
  let t = STEP_OFF, y = COUNTER_H, v = 0;
  while (y > 0) { ys.push(y); vs.push(v); v += (G - dragAccel(t, v)) * dt; y -= v * dt; t += dt; }
  return { dt, ys, vs, dur: ys.length * dt, landV: v, land: STEP_OFF + ys.length * dt };
})();
export function fallAt(vt: number) {
  if (vt <= STEP_OFF) return { y: COUNTER_H, v: 0 };
  const i = Math.min(FALL.ys.length - 1, Math.floor((vt - STEP_OFF) / FALL.dt));
  return vt >= FALL.land ? { y: 0, v: 0 } : { y: FALL.ys[i], v: FALL.vs[i] };
}

// ---------------- helpers ----------------
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** Piecewise keys with smoothstep easing between them. */
export function keys(t: number, k: [number, number][]) {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const [t0, v0] = k[i - 1], [t1, v1] = k[i]; return lerp(v0, v1, smooth(t0, t1, t)); }
  return k[k.length - 1][1];
}
export function keysV3(t: number, k: [number, V3][]): V3 {
  return [0, 1, 2].map((j) => keys(t, k.map(([tt, v]) => [tt, v[j]] as [number, number]))) as V3;
}
export const pulse = (t: number, at: number, dur = 0.6) => (t < at || t > at + dur ? 0 : Math.sin(((t - at) / dur) * Math.PI));

export function fmtLen(m: number) {
  const u: [string, number][] = [["m", 1], ["cm", 1e-2], ["mm", 1e-3], ["µm", 1e-6], ["nm", 1e-9], ["pm", 1e-12], ["fm", 1e-15], ["am", 1e-18]];
  for (const [n, f] of u) if (m >= f * 0.9999) { const v = m / f; return { v: v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2), u: n }; }
  return { v: sci(m), u: "m" };
}
const SUP: Record<string, string> = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
/** 3.21×10⁻²⁴ (fixed width-ish, readable on a HUD) */
export const sci = (x: number) => { const e = Math.floor(Math.log10(x)), m = x / 10 ** e; return `${m.toFixed(1)}×10${String(e).split("").map((c) => SUP[c]).join("")}`; };
export function fmtMass(kg: number) {
  const u: [string, number][] = [["kg", 1], ["g", 1e-3], ["mg", 1e-6], ["µg", 1e-9], ["ng", 1e-12], ["pg", 1e-15], ["fg", 1e-18]];
  for (const [n, f] of u) if (kg >= f * 0.9999) { const v = kg / f; return { v: v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2), u: n }; }
  return { v: sci(kg), u: "kg" };
}
export const fmtClock = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;

// ---------------- the stall (native metres; Fred starts at the origin facing -z) ----------------
export const STALL = { counterFront: -0.6, counterBack: -1.2, counterX: 0.9, top: COUNTER_H };
export const GLASS_POS: V3 = [-0.1, COUNTER_H, -0.68];       // Fred's cutting chai
export const GLASS_H = 0.09, GLASS_R = 0.03;
export const FRED_START: V3 = [-0.02, 0, -0.17];
export const SET_DOWN: V3 = [-0.2, COUNTER_H, -0.645];        // on the counter, beside the glass
export const LANDING: V3 = [-0.2, 0, -0.588];
export const PUDDLE = { c: [-0.165, -0.53] as [number, number], rTop: 0.032, rBot: 0.045, h: 0.0015 };
export function puddleH(x: number, z: number) {
  const r = Math.hypot(x - PUDDLE.c[0], z - PUDDLE.c[1]);
  return r <= PUDDLE.rTop ? PUDDLE.h : r >= PUDDLE.rBot ? 0 : PUDDLE.h * (PUDDLE.rBot - r) / (PUDDLE.rBot - PUDDLE.rTop);
}
const toPuddle = (() => { const dx = PUDDLE.c[0] - LANDING[0], dz = PUDDLE.c[1] - LANDING[2], d = Math.hypot(dx, dz); return [dx / d, dz / d] as [number, number]; })();
export const FLOOR_YAW = Math.atan2(-toPuddle[0], -toPuddle[1]);     // forward = (-sin yaw, -cos yaw)
const along = (d: number): V3 => [LANDING[0] + toPuddle[0] * d, 0, LANDING[2] + toPuddle[1] * d];
export const PERP: [number, number] = [-toPuddle[1], toPuddle[0]];   // Fred's left->right across the path... (sign checked in Act1)

// ---------------- chai-wallah (behind the counter, facing +z) ----------------
export const WALLAH_POS: V3 = [0.05, 0, -1.42];
export const WALLAH_YAW = 0;
/** Where his LEFT palm carries Fred during the lift (59.5 -> 64.2). */
export function liftHand(vt: number): V3 {
  return keysV3(vt, [
    [59.6, [FRED_START[0] + 0.02, 1.25, FRED_START[2] - 0.05]],
    [60.8, [FRED_START[0] + 0.02, 0.05, FRED_START[2] + 0.02]],
    [61.4, [FRED_START[0] + 0.02, 0.05, FRED_START[2] + 0.02]],
    [62.6, [-0.12, 1.08, -0.5]],
    [63.6, [SET_DOWN[0], SET_DOWN[1] + 0.02, SET_DOWN[2]]],
    [64.2, [SET_DOWN[0] + 0.03, SET_DOWN[1] + 0.25, SET_DOWN[2] - 0.15]],
    [65.5, [0.15, 1.1, -0.95]],
  ]);
}
export const LIFT = { reach: 59.6, scoop: 61.0, putDown: 63.6, done: 64.2 };

/** Aim an arm at a world target: lean the torso until the target is within reach, then point the arm at it. */
export function aimArm(pose: PersonPose, side: "l" | "r", target: V3): PersonPose {
  let best = { ...pose };
  for (let lean = 0; lean <= 1.25; lean += 0.025) {
    const p: PersonPose = { ...pose, lean };
    const sh = shoulderWorld(p, side);
    const d = Math.hypot(target[0] - sh[0], target[1] - sh[1], target[2] - sh[2]);
    best = p;
    if (d <= 0.66) break;
  }
  const sh = shoulderWorld(best, side);
  const inv = torsoMatrix(best).invert();
  const dl = new THREE.Vector3(...target).sub(new THREE.Vector3(...sh)).transformDirection(inv);
  const arm = { pitch: Math.acos(Math.max(-1, Math.min(1, -dl.y))), yaw: Math.atan2(dl.x, dl.z) };
  return side === "l" ? { ...best, lArm: arm } : { ...best, rArm: arm };
}
function torsoMatrix(p: PersonPose) {
  return new THREE.Matrix4().makeTranslation(...WALLAH_POS).multiply(new THREE.Matrix4().makeRotationY(WALLAH_YAW))
    .multiply(new THREE.Matrix4().makeTranslation(0, 0.8, 0)).multiply(new THREE.Matrix4().makeRotationY(p.turn ?? 0)).multiply(new THREE.Matrix4().makeRotationX(p.lean ?? 0));
}
function shoulderWorld(p: PersonPose, side: "l" | "r"): V3 {
  const v = new THREE.Vector3(side === "l" ? -0.25 : 0.25, 0.58, 0).applyMatrix4(torsoMatrix(p));
  return [v.x, v.y, v.z];
}
export { handWorld };

// ---------------- the pours, the spill, the drips (FluidFX, Gita 3d) ----------------
export const OTHER_GLASS: V3 = [0.32, COUNTER_H, -0.78];
export const POUR_A = { t0: 20.25, t1: 25.9 }, POUR_B = { t0: 36.75, t1: 39.6 };
/** where the kettle hand is during the pours */
export function pourHand(vt: number): V3 {
  if (vt < 30) return keysV3(vt, [[20, [0.42, 1.3, -1.02]], [26.4, [0.42, 1.3, -1.02]]]);
  return keysV3(vt, [[36.2, [0.12, 1.25, -1.05]], [36.7, [0.04, 1.36, -1.02]], [37.6, [0.02, 1.72, -0.98]], [39.3, [0.02, 1.72, -0.98]], [40.1, [0.12, 1.3, -1.05]]]);
}
/** the spout is just ahead of the hand, on the glass side */
export const spoutAt = (vt: number): V3 => { const h = pourHand(vt); return [h[0] - 0.05, h[1] - 0.03, h[2] + 0.11]; };
export const glassFill = (vt: number) => 0.5 * smooth(POUR_B.t0 + 0.35, POUR_B.t1 + 0.35, vt) - 0.04 * smooth(38.1, 38.7, vt) * (1 - smooth(38.7, 39.6, vt));
export const otherFill = (vt: number) => 0.5 * smooth(POUR_A.t0 + 0.3, POUR_A.t1 + 0.3, vt);
// the spill: lifting the kettle too high, the stream overshoots the glass for half a second and lands on the counter
// (same path as Act 2's rivulet, so the drip Fred sees in Act 2 is this spill's last drop)
export const SPILL = { a: 38.1, b: 38.7, at: [-0.122, COUNTER_H + 0.0006, -0.645] as V3 };
export const EDGE: V3 = [-0.165, 0.862, -0.541];                        // where the run-off leaves the counter front edge
export const SPILL_PATH: V3[] = [SPILL.at, [-0.14, 0.9005, -0.6], [-0.162, 0.9005, -0.548], [-0.165, 0.884, -0.5395], EDGE];
export const RUNOFF = { t0: 38.75, t1: 39.95 };                        // thin stream off the edge onto the floor
export const DRIP_EDGE = { t0: 40.3, t1: 112, period: 2.6 };            // then it drips, all through Act 1 (Act 2's big drip is the last)
/** floor puddle growth: the run-off makes most of it, the drips top it up */
export const puddleFill = (vt: number) => 0.8 * smooth(RUNOFF.t0 + 0.42, RUNOFF.t1 + 0.6, vt) + 0.2 * smooth(40.5, 70, vt);

export function wallahPose(vt: number): { pose: PersonPose; kettle: "none" | "right"; pouring: number } {
  const pourA = vt >= 20 && vt < 26.5, pourB = vt >= 36.2 && vt < 40.2;
  const base: PersonPose = {
    lean: keys(vt, [[20, 0.2], [27, 0.05], [36, 0.15], [41, 0.05], [47, 0.1], [56, 0.45], [58.5, 0.5]]),
    headPitch: keys(vt, [[20, 0.45], [27, 0.15], [36, 0.45], [41, 0.25], [48, 0.5], [57, 0.75]]),
    headYaw: keys(vt, [[27, 0], [30, 0.3], [34, -0.2], [36, 0]]),
    rArm: { pitch: pourA || pourB ? 1.25 : keys(vt, [[26.5, 1.2], [27.5, 0.35], [36, 0.35], [36.6, 1.2], [40.2, 1.2], [41, 0.1]]), yaw: -0.25 },
    lArm: { pitch: keys(vt, [[20, 0.6], [27, 0.6], [30, 0.95], [33, 0.6], [44, 0.6], [48, 0.2]]), yaw: 0.2 },
  };
  let pose = base;
  // pours: the right hand (kettle) goes where the pour needs it; pour B is the classic HIGH tapri pour
  if (pourA || pourB) pose = aimArm(pose, "r", pourHand(vt));
  if (vt >= LIFT.reach && vt < 65.5) pose = aimArm({ ...base, headPitch: 0.8 }, "l", liftHand(vt));
  const pouring = pourA ? smooth(20, 20.6, vt) * (1 - smooth(25.8, 26.4, vt)) : pourB ? smooth(36.6, 37.2, vt) * (1 - smooth(39.4, 40.0, vt)) : 0;
  return { pose, kettle: vt < 41 || vt > 66 ? "right" : "none", pouring };
}

// ---------------- Fred: feet position (native), body yaw, head, pose ----------------
export type FredState = { p: V3; yaw: number; headYaw: number; pitch: number; pose: "idle" | "lookDown" | "reach" | "float" | "brace"; walk: number; hold?: "sugar" };
export function fredAt(vt: number): FredState {
  // body yaw: facing the stall (-z), on the counter facing the glass (+x), at the edge facing the street (+z), on the floor facing the puddle
  const yaw = keys(vt, [[59, 0], [62.4, 0], [63.8, -Math.PI / 2], [79.6, -Math.PI / 2], [80.6, -Math.PI], [86.0, -Math.PI], [88.5, FLOOR_YAW]]);
  let p: V3;
  if (vt < LIFT.scoop) p = FRED_START;
  else if (vt < LIFT.putDown) { const h = liftHand(vt); p = [h[0], h[1] + 0.09, h[2]]; }   // standing on top of the palm
  else if (vt < 80.2) p = keysV3(vt, [[LIFT.putDown, SET_DOWN], [64.6, SET_DOWN]]);
  else if (vt < STEP_OFF) p = keysV3(vt, [[80.2, SET_DOWN], [STEP_OFF, [SET_DOWN[0], COUNTER_H, STALL.counterFront + 0.004]]]);
  else if (vt < FALL.land) { const f = fallAt(vt); p = [SET_DOWN[0], f.y, lerp(STALL.counterFront + 0.004, LANDING[2], clamp01((vt - STEP_OFF) / FALL.dur))]; }
  else {
    const d = keys(vt, [[FALL.land, 0], [88.5, 0], [95, 0.006], [100.5, 0.009], [103.2, 0.0105], [106.5, 0.0215], [115, 0.031]]);
    p = along(d);
    p = [p[0], puddleH(p[0], p[2]), p[2]];
  }
  const walking = (vt > 80.2 && vt < STEP_OFF) || (vt > 88.5 && vt < 100.5) || (vt > 103.2 && vt < 109.5) || (vt > 111 && vt < 115);
  const pose: FredState["pose"] = vt >= LIFT.scoop && vt < 64.0 ? "float" : vt >= STEP_OFF && vt < FALL.land + 0.2 ? "float" : vt >= 41.2 && vt < 44.6 ? "reach" : vt >= 100.6 && vt < 103.4 ? "reach" : vt >= 33.2 && vt < 35.8 ? "lookDown" : "idle";
  // 20-22.4: Fred watches the first pour (Gita 3d: frame the action); 36.4-40.3: his own pour, the spill, the run-off to the floor
  const headYaw = keys(vt, [[20, -0.46], [22.4, -0.46], [24.6, -2.3], [27.2, -2.3], [28.8, 0], [36.2, 0], [37.2, 0.12], [38.3, 0.15], [39.0, 0.6], [40.4, 0.6], [41.2, 0], [46, 0], [50, -0.35], [56, -0.3], [58.5, 0], [72.6, 0], [73.6, 0.5], [75.4, -0.7], [76.6, 0.25], [79.2, 0], [84.2, 0], [85.4, 0.45], [87.6, 0.45], [88.6, 0], [94.0, 0], [95.4, -0.55], [99.2, 0.05], [100.6, 0.2], [102.2, 0.0], [110.4, 0], [111.8, 0.7], [113.6, -0.4], [115, -0.2]]);
  const pitch = keys(vt, [[20, -0.52], [22.4, -0.52], [23.2, 0.02], [28.8, -0.18], [32.8, -0.2], [33.6, -1.45], [35.4, -1.45], [36.1, 0.12], [36.8, 0.18],
    [37.5, -0.72], [38.3, -0.78], [38.9, -1.05], [39.4, -1.3], [40.4, -1.3], [41.1, -0.45], [44.6, -0.25], [46.5, -0.05], [50, 0.3], [57, 0.6], [59.4, 0.72], [60.6, 0.85], [62.0, 0.7], [62.9, 0.1], [63.6, -0.25], [65.5, 0.0], [70.7, 0.08], [73, 0.05], [75, -0.1], [77, 0.25], [79.2, 0.05], [81.4, -0.75], [STEP_OFF + 0.05, -1.25], [FALL.land + 0.25, -0.55], [84.2, -0.2], [85.6, 0.75], [87.6, 0.75], [88.8, -0.15], [95.4, -0.12], [99.4, -0.08], [100.8, -0.2], [101.6, 0.4], [103.4, -0.25], [105.8, -0.5], [107.0, -0.85], [109.4, -0.8], [110.4, -0.3], [111.8, 0.15], [115, 0.05]]);
  return { p, yaw, headYaw, pitch, pose, walk: walking ? 1 : 0, hold: vt >= 101.2 && vt < 103.6 ? "sugar" : undefined };
}

// ---------------- ant (5 mm) crossing in front of Fred on the floor ----------------
export const ANT_LEN = 0.005;
export function antAt(vt: number) {
  // crosses Fred's path from his right to his left, ~2 of his body lengths ahead, and glances at him on the way
  const F = along(0.0075), fwd = [-Math.sin(FLOOR_YAW), -Math.cos(FLOOR_YAW)], right = [Math.cos(FLOOR_YAW), -Math.sin(FLOOR_YAW)];
  const u = keys(vt, [[93.5, 0.03], [103.5, -0.03]]), ahead = 0.0072;
  const head = vt > 98.2 && vt < 100.2 ? pulse(vt, 98.2, 2.0) * 0.9 : 0;
  const yaw = Math.atan2(-right[0], -right[1]);   // walking towards Fred's left
  return { p: [F[0] + fwd[0] * ahead + right[0] * u, 0, F[2] + fwd[1] * ahead + right[1] * u] as V3, yaw, head, on: vt > 93 && vt < 105 };
}

// =====================================================================================
// ACT 2 (video 115 -> 181): floating sugar, a mite on a floating hair, the breeze, the drip + splash (slow motion),
// swallowed by a droplet, the chai ocean, Brownian motion.
// =====================================================================================
const RIGHT2: [number, number] = [-toPuddle[1], toPuddle[0]];
/** Fred's spot on the chai skin at the end of Act 1. */
export const P0: V3 = (() => { const a = along(0.031); return [a[0], puddleH(a[0], a[2]), a[2]]; })();
/** Point at (fw, up, rt) metres in Fred's Act-2 frame (fw = towards the puddle centre, rt = his right). */
export const local2 = (fw: number, up: number, rt: number): V3 => [P0[0] + toPuddle[0] * fw + RIGHT2[0] * rt, P0[1] + up, P0[2] + toPuddle[1] * fw + RIGHT2[1] * rt];
export const FWD2 = toPuddle, RT2 = RIGHT2;
/** Surface point of the chai/floor at (fw, rt) in the Act-2 frame. */
export const surf2 = (fw: number, rt: number, lift = 0): V3 => { const q = local2(fw, 0, rt); return [q[0], puddleH(q[0], q[2]) + lift, q[2]]; };

// the drip: a drop gathers under the counter slab's front edge, lets go, falls 0.86 m, splashes into the puddle
export const DRIP = { x: -0.165, z: -0.545, yEdge: 0.86, r: 0.002, grow0: 124 };
export const IMPACT: V3 = [DRIP.x, PUDDLE.h, DRIP.z];
const DROP_FALL = (() => {   // real fall of a 4 mm chai drop with quadratic drag
  const r = DRIP.r, m = 1000 * (4 / 3) * Math.PI * r ** 3, A = Math.PI * r * r, dt = 1e-4, ys: number[] = [];
  let y = DRIP.yEdge - r, v = 0;
  while (y > PUDDLE.h + r) { ys.push(y); v += (G - (0.5 * RHO_AIR * 0.47 * A * v * v) / m) * dt; y -= v * dt; }
  return { dt, ys, T: ys.length * dt, V: v };
})();
export const T_IMPACT = tauOf(139.88);                  // physical time of impact ("...and splashes")
export const T_DETACH = T_IMPACT - DROP_FALL.T;
export const IMPACT_V = DROP_FALL.V;
/** Falling drop centre height at physical time tau (null before detach / after impact). */
export function dropY(tau: number) {
  if (tau < T_DETACH || tau >= T_IMPACT) return null;
  return DROP_FALL.ys[Math.min(DROP_FALL.ys.length - 1, Math.floor((tau - T_DETACH) / DROP_FALL.dt))];
}

// Fred carried by the breeze (physical time): lifts off the chai skin at "lifts him away"
export const LIFTOFF = 132.3;
export function airPath(tau: number): V3 {
  return keysV3(tau, [
    [LIFTOFF, local2(0, 0, 0)], [133.6, local2(-0.0001, 0.00028, 0.0002)], [136.2, local2(-0.0008, 0.0018, 0.0012)],
    [139.6, local2(-0.0013, 0.003, 0.0024)], [141, local2(-0.00135, 0.0031, 0.0025)],
  ]);
}
// the droplet that swallows him: thrown off the crown rim, slowed by air, reaches Fred's head at video 145.4
export const T_ENGULF = tauOf(145.4), T_INSIDE = tauOf(146.0), DSTAR_R = 0.00015;
export function dstarAt(tau: number): V3 | null {
  const t0 = T_IMPACT + 0.006;
  if (tau < t0) return null;
  const f = airPath(T_ENGULF), L = L0 * Math.pow(2, -(T_ENGULF - SHRINK_START) / HALF_LIFE), eye: V3 = [f[0], f[1] + 0.886 * L, f[2]];
  const dx = eye[0] - IMPACT[0], dz = eye[2] - IMPACT[2], d = Math.hypot(dx, dz);
  const q0: V3 = [IMPACT[0] + (dx / d) * 0.0065, IMPACT[1] + 0.0072, IMPACT[2] + (dz / d) * 0.0065];
  if (tau >= T_ENGULF) return eye;
  const x = clamp01((tau - t0) / (T_ENGULF - t0)), u = 1 - (1 - x) * (1 - x);   // decelerating (air drag)
  const mid: V3 = [(q0[0] + eye[0]) / 2, Math.max(q0[1], eye[1]) + 0.004, (q0[2] + eye[2]) / 2];
  return [0, 1, 2].map((j) => (1 - u) * (1 - u) * q0[j] + 2 * (1 - u) * u * mid[j] + u * u * eye[j]) as V3;
}

// Brownian motion inside the chai: seeded random walk, physical D = kT / (6 pi eta r), hot chai (80 C)
const KT = 1.380649e-23 * 353, ETA = 0.35e-3;
export const diffT = (L: number) => KT / (6 * Math.PI * ETA * (L / 2));          // m^2/s
export const diffR = (L: number) => KT / (8 * Math.PI * ETA * (L / 2) ** 3);     // rad^2/s
export const brownPerSec = (L: number) => Math.sqrt(6 * diffT(L));               // 3D rms displacement in 1 s (m)
const BROWN = (() => {
  let s = 0x5eed05 >>> 0;
  const rnd = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
  const dt = 1 / 240, n = Math.ceil((200 - T_INSIDE) / dt), pos = new Float64Array(n * 3), rot = new Float64Array(n * 3);
  let x = 0, y = 0, z = 0, a = 0, b = 0, c = 0;
  for (let i = 0; i < n; i++) {
    const tau = T_INSIDE + i * dt, L = L0 * Math.pow(2, -(tau - SHRINK_START) / HALF_LIFE);
    const st = Math.sqrt(2 * diffT(L) * dt), sr = Math.sqrt(2 * diffR(L) * dt);
    x += gauss() * st; y += gauss() * st; z += gauss() * st; a += gauss() * sr; b += gauss() * sr; c += gauss() * sr;
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; rot[i * 3] = a; rot[i * 3 + 1] = b; rot[i * 3 + 2] = c;
  }
  return { dt, n, pos, rot };
})();
export function brownAt(tau: number): { d: V3; r: V3 } {
  if (tau <= T_INSIDE) return { d: [0, 0, 0], r: [0, 0, 0] };
  const i = Math.min(BROWN.n - 1, Math.floor((tau - T_INSIDE) / BROWN.dt));
  return { d: [BROWN.pos[i * 3], BROWN.pos[i * 3 + 1], BROWN.pos[i * 3 + 2]], r: [BROWN.rot[i * 3], BROWN.rot[i * 3 + 1], BROWN.rot[i * 3 + 2]] };
}
// The raw walk is fractal: sampled at 30 fps it jitters ~0.3 of his height EVERY frame at 1 µm, which reads as a broken
// render. The camera follows the walk low-passed over ~0.3 s (the coarse path); the fine kicks are shown as discrete,
// labelled molecule hits + a short jolt (see KICKS). Same physics, readable picture (Gita 3d).
const BROWN_SUM = (() => {
  const s = new Float64Array((BROWN.n + 1) * 3);
  for (let i = 0; i < BROWN.n; i++) for (let k = 0; k < 3; k++) s[(i + 1) * 3 + k] = s[i * 3 + k] + BROWN.pos[i * 3 + k];
  return s;
})();
export function brownSmooth(tau: number, win = 0.15): V3 {
  if (tau <= T_INSIDE) return [0, 0, 0];
  const i0 = Math.max(0, Math.floor((tau - win - T_INSIDE) / BROWN.dt)), i1 = Math.min(BROWN.n, Math.max(i0 + 1, Math.floor((tau + win - T_INSIDE) / BROWN.dt)));
  const ramp = clamp01((tau - T_INSIDE) / (2 * win));
  return [0, 1, 2].map((k) => ((BROWN_SUM[i1 * 3 + k] - BROWN_SUM[i0 * 3 + k]) / (i1 - i0)) * ramp) as V3;
}
/** Discrete "kick" beats (video s) for the model-view molecule hits: direction = where the walk actually goes next. */
export const KICKS: { at: number; dir: V3; k: number }[] = (() => {
  const out: { at: number; dir: V3; k: number }[] = [];
  let t = 159.4, i = 0;
  while (t < 181) {
    const tau = tauOf(t), a = brownSmooth(tau, 0.05), b = brownSmooth(tau + 0.3, 0.05);
    let d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const m = Math.hypot(...d) || 1; d = [d[0] / m, d[1] / m, d[2] / m];
    const L = sizeAt(t);
    out.push({ at: t, dir: d, k: Math.min(1, m / L) });
    i++;
    t += lerp(1.0, 0.38, clamp01((t - 159) / 20)) * (0.75 + 0.5 * (((i * 7919) % 97) / 97));
  }
  return out;
})();
export function kickJolt(vt: number): V3 {
  let x = 0, y = 0, z = 0;
  for (const kk of KICKS) {
    const age = vt - kk.at;
    if (age < 0 || age > 0.6) continue;
    const e = Math.exp(-age / 0.11) * Math.sin(Math.min(age * 34, Math.PI * 3)) * (0.25 + 0.75 * kk.k);
    x += kk.dir[0] * e; y += kk.dir[1] * e; z += kk.dir[2] * e;
  }
  return [x, y, z];
}
/** Terminal sinking speed in air at Fred's current size (same drag model as the counter fall). */
export function sinkSpeed(vt: number) { let lo = 0, hi = 60; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (dragAccel(vt, m) < G) lo = m; else hi = m; } return lo; }

const dirYaw = (from: V3, to: V3) => Math.atan2(-(to[0] - from[0]), -(to[2] - from[2]));
const dirPitch = (from: V3, to: V3) => Math.atan2(to[1] - from[1], Math.hypot(to[0] - from[0], to[2] - from[2]));
/** Act 2 Fred: position follows PHYSICAL time; where he looks follows video time (narration). */
export function fred2(vt: number): FredState & { inside: number } {
  const tau = tauOf(vt);
  const P_E = airPath(T_ENGULF);
  let p: V3;
  if (tau < LIFTOFF) p = P0;
  else if (tau < T_INSIDE) p = airPath(Math.min(tau, T_ENGULF));
  else { const b = brownSmooth(tau); p = [P_E[0] + b[0], P_E[1] + b[1], P_E[2] + b[2]]; }
  const toImp = dirYaw(P_E, IMPACT), upDrip = 1.3;
  const lookYaw = keys(vt, [
    [115, FLOOR_YAW - 0.2], [116.0, FLOOR_YAW + 0.25], [117.2, FLOOR_YAW + 0.25], [117.8, FLOOR_YAW - 0.45], [120.0, FLOOR_YAW + 0.3],
    [120.6, FLOOR_YAW - 0.75], [122.7, FLOOR_YAW + 0.7], [124.5, FLOOR_YAW + 0.2], [130, FLOOR_YAW - 0.3], [133.5, FLOOR_YAW + 0.1],
    [136.4, toImp - 0.5], [137.4, toImp], [139.9, toImp], [143.6, toImp + 0.05], [145.4, toImp], [150, toImp + 0.7], [157, toImp + 1.6],
    [163, toImp + 1.1], [171, toImp + 2.0], [181, toImp + 2.4],
  ]);
  const pitch = keys(vt, [
    [115, 0.05], [116.0, -0.38], [117.2, -0.35], [117.8, -0.28], [120.0, -0.28], [120.6, -0.12], [122.7, -0.12], [124.5, 0.12], [130, 0.18],
    [131.6, 0.0], [134.0, -0.95], [136.4, -0.35], [137.4, upDrip], [139.3, upDrip], [139.75, -0.18], [141.5, 0.08], [143.6, 0.06], [145.4, 0.02],
    [150, -0.25], [157, 0.2], [163, -0.1], [171, 0.25], [181, 0.05],
  ]);
  const inside = smooth(145.45, 146.05, vt);
  if (vt > 181) {             // Acts 3-4: the deep-zoom frame (Deep.tsx places everything relative to DEEP_YAW)
    const d = deepLook(vt);
    return { p, yaw: DEEP_YAW, headYaw: d.yaw, pitch: d.pitch, pose: "float", walk: 0, inside };
  }
  const yaw = tau < LIFTOFF ? FLOOR_YAW : lookYaw;
  return { p, yaw, headYaw: lookYaw - yaw, pitch, pose: tau < LIFTOFF ? "idle" : "float", walk: 0, inside };
}
export const DEEP_YAW = dirYaw(airPath(T_ENGULF), IMPACT) + 2.4;
/** where Fred looks in Acts 3-4, relative to DEEP_YAW (+yaw = to his left) */
export function deepLook(vt: number) {
  const yaw = keys(vt, [
    [181, 0], [189, -0.25], [197, -0.55], [203, -0.2], [214, 0.1], [224, 0.25], [236, 0.3], [242, 0.15], [246.5, -0.45], [249.5, -0.2], [253, 0],
    [275, 0], [290, 0.12], [320, -0.1], [345, 0], [352, 0], [372, 0.08], [381, 0], [384, -0.42], [389, -0.5], [394, -0.1], [405, 0], [460, 0],
    [463, 0.35], [467, -0.3], [471, 0],
  ]);
  const pitch = keys(vt, [
    [181, 0.05], [190, 0.12], [200, -0.05], [214, 0.08], [226, 0.0], [236, -0.08], [250, 0.0], [260, 0.02], [320, 0.0], [352, 0.0], [384, -0.05],
    [460, 0], [464, 0.25], [468, -0.15], [471, 0],
  ]);
  return { yaw, pitch };
}
export { dirYaw, dirPitch };

// ---------------- narration (ids from SCRIPT.md, start = video s) ----------------
export const VO: { id: string; at: number }[] = [
  { id: "L001", at: 0.8 }, { id: "L002", at: 7.2 },
  { id: "L003", at: 20.6 }, { id: "L004", at: 26.9 }, { id: "L005", at: 30.3 },
  { id: "L006", at: 50.95 }, { id: "L007", at: 56.95 }, { id: "L008", at: 66.0 }, { id: "L009", at: 71.9 },
  { id: "L010", at: 80.6 }, { id: "L011", at: 82.7 }, { id: "L012", at: 95.6 }, { id: "L013", at: 104.0 },
  { id: "L014", at: 115.4 }, { id: "L015", at: 120.4 }, { id: "L016", at: 122.8 }, { id: "L017", at: 137.0 }, { id: "L018", at: 145.0 },
  { id: "L019", at: 149.0 }, { id: "L020", at: 158.6 }, { id: "L021", at: 163.2 }, { id: "L022", at: 175.4 },
  // ---- Act 3 (timed to the real sizes: 400 nm 184.0, casein 150 nm 192.4, protein ~6 nm 220.3, 1 nm 235.8, H atom 255.2) ----
  { id: "L023", at: 181.5 }, { id: "L024", at: 190.0 }, { id: "L025", at: 195.2 }, { id: "L028", at: 206.0 }, { id: "L029", at: 211.8 },
  { id: "X1", at: 219.4 }, { id: "L026", at: 232.6 }, { id: "L030", at: 237.8 }, { id: "L027", at: 241.7 }, { id: "L031", at: 250.3 },
  // ---- Act 4 (proton 1.68 fm 350.9, 1 am 415.2, quark limit 416.5, Planck 459.8) ----
  { id: "L032", at: 255.2 }, { id: "L033", at: 262.5 }, { id: "L034", at: 273.5 }, { id: "L035", at: 288.5 }, { id: "L036", at: 297.5 },
  { id: "L037", at: 308.5 }, { id: "L038", at: 322.0 }, { id: "L039", at: 338.5 },
  { id: "L040", at: 351.6 }, { id: "L041", at: 359.6 }, { id: "L042", at: 369.6 }, { id: "L043", at: 381.2 }, { id: "X2", at: 399.8 },
  { id: "L044", at: 410.4 }, { id: "L045", at: 417.4 },
  { id: "L046", at: 422.6 }, { id: "L047", at: 430.6 }, { id: "L048", at: 446.0 }, { id: "L049", at: 460.5 },
  { id: "L050", at: 471.6 }, { id: "L051", at: 483.2 },
];
/** audio file for a VO id (X* = the extra lines narrated later, voice/v005x) */
export const voSrc = (id: string) => (id.startsWith("X") ? `voice/v005x/L00${id.slice(1)}.mp3` : `voice/v005/${id}.mp3`);
export const VO_DUR: Record<string, number> = {
  L001: 5.39, L002: 2.4, L003: 5.86, L004: 2.87, L005: 10.74, L006: 2.97, L007: 2.43, L008: 5.58, L009: 8.4, L010: 1.75, L011: 12.53, L012: 8.0, L013: 6.27,
  L014: 4.79, L015: 2.14, L016: 11.78, L017: 7.92, L018: 1.54, L019: 8.9, L020: 3.92, L021: 8.23, L022: 5.21,
  L023: 8.36, L024: 4.61, L025: 5.8, L026: 4.79, L027: 7.95, L028: 5.17, L029: 4.49, L030: 3.48, L031: 2.62, L032: 3.44, L033: 5.07,
  L034: 7.59, L035: 4.32, L036: 6.72, L037: 7.37, L038: 3.24, L039: 3.31, L040: 5.88, L041: 5.15, L042: 8.32, L043: 7.4, L044: 6.4,
  L045: 4.65, L046: 5.99, L047: 5.7, L048: 3.02, L049: 4.77, L050: 4.38, L051: 2.53, X1: 6.46, X2: 4.61,
};
export const speaking = (vt: number) => VO.some((v) => vt >= v.at - 0.1 && vt <= v.at + (VO_DUR[v.id] ?? 4) + 0.15);

// ---------------- sound effects (video s) ----------------
export type Sfx = { src: string; at: number; dur: number; vol: number; loop?: boolean };
export const SFX: Sfx[] = [
  { src: "sfx/v005_mumbai_street.mp3", at: 20, dur: 41, vol: 0.32, loop: true },
  { src: "sfx/v005_stove_kettle.mp3", at: 20, dur: 46, vol: 0.18, loop: true },
  { src: "sfx/v005_chai_pour.mp3", at: 20.2, dur: 4, vol: 0.55 },
  { src: "sfx/v005_local_train.mp3", at: 23.0, dur: 8, vol: 0.5 },
  { src: "sfx/v005_local_train.mp3", at: 84.6, dur: 9, vol: 0.3 },
  { src: "sfx/v005_chai_pour.mp3", at: 36.6, dur: 4, vol: 0.6 },
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => ({ src: "sfx/v005_shrink_pulse.mp3", at: SHRINK_START + k * HALF_LIFE - 0.4, dur: 1.5, vol: 0.32 })),
  { src: "sfx/v005_giant_hand.mp3", at: 59.4, dur: 3, vol: 0.75 },
  { src: "sfx/v005_spill_splat.mp3", at: 38.2, dur: 1.4, vol: 0.7 },
  { src: "sfx/v005_runoff_patter.mp3", at: 39.15, dur: 1.6, vol: 0.6 },
  // edge drips are heard only while Fred is near the edge / on the floor below it
  ...Array.from({ length: 28 }, (_, k) => 40.3 + (k + 1) * 2.6 + Math.sqrt((2 * 0.862) / 9.81)).filter((t) => (t > 79 && t < 112)).map((t) => ({ src: "sfx/v005_drip_plink.mp3", at: t - 0.02, dur: 0.7, vol: 0.5 })),
  { src: "sfx/v005_sugar_bounce.mp3", at: 73.6, dur: 2.5, vol: 0.8 },
  { src: "sfx/v005_near_whoosh.mp3", at: 74.6, dur: 1.2, vol: 0.85 },
  { src: "sfx/v001_pigeon.mp3", at: 76.2, dur: 3, vol: 0.7 },
  { src: "sfx/v005_tiny_steps.mp3", at: 80.2, dur: 2.2, vol: 0.5, loop: true },
  { src: "sfx/v005_fall_wind.mp3", at: STEP_OFF, dur: 1.5, vol: 0.8 },
  { src: "sfx/v005_mumbai_street.mp3", at: 61, dur: 54, vol: 0.14, loop: true },
  { src: "sfx/v005_tiny_steps.mp3", at: 88.5, dur: 12, vol: 0.35, loop: true },
  { src: "sfx/v005_ant_click.mp3", at: 94.5, dur: 6, vol: 0.7 },
  { src: "sfx/v005_near_whoosh.mp3", at: 98.6, dur: 1.2, vol: 0.7 },
  { src: "sfx/v005_tiny_steps.mp3", at: 103.2, dur: 6.3, vol: 0.35, loop: true },
  { src: "sfx/v005_water_ripple.mp3", at: 105.8, dur: 9.2, vol: 0.6, loop: true },
  // ---- Act 2 ----
  ...[12, 13, 14, 15, 16, 17, 18, 19, 20, 21].map((k) => ({ src: "sfx/v005_shrink_pulse.mp3", at: vtOf(SHRINK_START + k * HALF_LIFE) - 0.4, dur: 1.5, vol: 0.26 })),
  { src: "sfx/v005_mumbai_street.mp3", at: 115, dur: 31, vol: 0.1, loop: true },
  { src: "sfx/v005_water_ripple.mp3", at: 115, dur: 17.5, vol: 0.35, loop: true },
  { src: "sfx/v005_ant_click.mp3", at: 117.4, dur: 5, vol: 0.35 },
  { src: "sfx/v005_breeze.mp3", at: 131.6, dur: 8, vol: 0.6 },
  { src: "sfx/v005_drip_stretch.mp3", at: 137.2, dur: 3, vol: 0.75 },
  { src: "sfx/v005_near_whoosh.mp3", at: 139.35, dur: 1.2, vol: 0.6 },
  { src: "sfx/v005_slowmo_splash.mp3", at: 139.8, dur: 7, vol: 0.95 },
  { src: "sfx/v005_near_whoosh.mp3", at: 142.1, dur: 1.2, vol: 0.45 },
  { src: "sfx/v005_near_whoosh.mp3", at: 143.5, dur: 1.2, vol: 0.5 },
  { src: "sfx/v005_engulf.mp3", at: 145.3, dur: 3, vol: 0.85 },
  { src: "sfx/v005_underwater.mp3", at: 146.0, dur: 35, vol: 0.42, loop: true },
  { src: "sfx/v005_brownian_kicks.mp3", at: 163.4, dur: 12, vol: 0.2 },
  { src: "sfx/v005_brownian_kicks.mp3", at: 171.4, dur: 9.6, vol: 0.3 },
  // one thump per visible molecule hit (sound has its picture, Gita 3d)
  ...KICKS.map((k) => ({ src: "sfx/v005_kick_thud.mp3", at: k.at - 0.02, dur: 0.6, vol: 0.35 + 0.45 * k.k })),
  // ---- Acts 3-4 ----
  ...Array.from({ length: 70 }, (_, i) => vtOf(SHRINK_START + (22 + i) * HALF_LIFE)).filter((t) => t > 181 && t < 425).map((t) => ({ src: "sfx/v005_shrink_pulse.mp3", at: t - 0.4, dur: 1.5, vol: 0.17 })),
  { src: "sfx/v005_colour_drain.mp3", at: 181.3, dur: 4.5, vol: 0.75 },
  { src: "sfx/v005_underwater.mp3", at: 181, dur: 50, vol: 0.24, loop: true },
  { src: "sfx/v005_near_whoosh.mp3", at: 204.3, dur: 1.2, vol: 0.7 },
  { src: "sfx/v005_molecule_zip.mp3", at: 205.6, dur: 26, vol: 0.4, loop: true },
  { src: "sfx/v005_crystal_creak.mp3", at: 225.5, dur: 3, vol: 0.55 },
  { src: "sfx/v005_crystal_creak.mp3", at: 239.6, dur: 3, vol: 0.7 },
  { src: "sfx/v005_pluck_pop.mp3", at: 242.6, dur: 1, vol: 0.85 },
  { src: "sfx/v005_atom_hum.mp3", at: 247, dur: 98, vol: 0.32, loop: true },
  { src: "sfx/v005_bloom_flash.mp3", at: 254.8, dur: 2, vol: 0.6 },
  ...Array.from({ length: 34 }, (_, i) => 258 + i * 2.4).filter((t) => t < 340).map((t) => ({ src: "sfx/v005_electron_sparkle.mp3", at: t, dur: 0.8, vol: 0.22 })),
  { src: "sfx/v005_proton_hum.mp3", at: 338, dur: 90, vol: 0.36, loop: true },
  { src: "sfx/v005_bloom_flash.mp3", at: 351.2, dur: 2, vol: 0.75 },
  ...Array.from({ length: 34 }, (_, i) => 356.3 + i * 2.1).filter((t) => t < 425 && (t < 381 || t > 395)).map((t) => ({ src: "sfx/v005_pair_pop.mp3", at: t, dur: 1, vol: 0.24 })),
  { src: "sfx/v005_string_snap.mp3", at: 387.35, dur: 2, vol: 0.95 },
  { src: "sfx/v005_near_whoosh.mp3", at: 388.0, dur: 1.2, vol: 0.6 },
  { src: "sfx/v005_bloom_flash.mp3", at: 410.6, dur: 2, vol: 0.4 },
  { src: "sfx/v005_ff_rush.mp3", at: 426.4, dur: 33.6, vol: 0.45, loop: true },
  { src: "sfx/v005_bloom_flash.mp3", at: 459.5, dur: 2, vol: 0.75 },
  { src: "sfx/v005_foam_bubble.mp3", at: 459.8, dur: 11.4, vol: 0.5, loop: true },
];
