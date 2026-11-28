// POV rig maths (engine v3): player state from the baked physics, first-person camera (head bob, FOV by speed, look-down at take-off and
// landing, cinematic sweeps, camera-only impact shake), atmosphere by altitude, screen-overlay state. Pure functions of (sim, t).
import { impactScale, shakeOffset } from "../three/Impact";
import { PLAYER_STRIDE, type Baked, type V3 } from "../physics/sim";

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const bump = (t: number, a: number, b: number, c: number, d: number) => smooth((t - a) / (b - a)) * (1 - smooth((t - c) / (d - c)));

export type PovState = { p: V3; v: V3; grounded: boolean; dist: number; heading: number; slide: boolean; speed: number; hspeed: number; trav: number };

const travCache = new WeakMap<Baked, Float32Array>();
function travel(sim: Baked): Float32Array { // cumulative path length per frame (for speed streaks)
  if (!travCache.has(sim)) {
    const pl = sim.player!, a = new Float32Array(pl.frames); let s = 0;
    for (let f = 1; f < pl.frames; f++) { const o = f * PLAYER_STRIDE, q = o - PLAYER_STRIDE; s += Math.hypot(pl.data[o] - pl.data[q], pl.data[o + 1] - pl.data[q + 1], pl.data[o + 2] - pl.data[q + 2]); a[f] = s; }
    travCache.set(sim, a);
  }
  return travCache.get(sim)!;
}

/** Player state at time t (frame-accurate, linear between frames). Position p is the ball centre (feet = p.y - radius). */
export function playerAt(sim: Baked, t: number): PovState {
  const pl = sim.player!, fx = clamp(t * sim.fps, 0, pl.frames - 1), f0 = Math.floor(fx), f1 = Math.min(pl.frames - 1, f0 + 1), k = fx - f0, d = pl.data, tr = travel(sim);
  const g = (f: number, i: number) => d[f * PLAYER_STRIDE + i], m = (i: number) => lerp(g(f0, i), g(f1, i), k);
  const v: V3 = [m(3), m(4), m(5)];
  return { p: [m(0), m(1), m(2)], v, grounded: g(f0, 6) > 0.5, dist: m(7), heading: g(f0, 8), slide: g(f0, 9) > 0.5, speed: Math.hypot(...v), hspeed: Math.hypot(v[0], v[2]), trav: lerp(tr[f0], tr[f1], k) };
}

export type Sweep = { from: number; to: number; preset: "side" | "horizon" | "orbit" | "chase"; radius?: number; height?: number; spin?: number };
export type PovOpts = { eye?: number; baseFov?: number; fovKick?: number; bob?: number; sweeps?: Sweep[]; lookDown?: boolean; shake?: number; looks?: Look[] };
/** Head-turn keyframes (radians relative to the heading): the head eases between them. Use to "stand and look around". */
export type Look = { at: number; yaw?: number; pitch?: number };
function lookAt(keys: Look[] | undefined, t: number): [number, number] {
  if (!keys || !keys.length) return [0, 0];
  const ks = [...keys].sort((a, b) => a.at - b.at);
  if (t <= ks[0].at) return [ks[0].yaw ?? 0, ks[0].pitch ?? 0];
  for (let i = 1; i < ks.length; i++) if (t <= ks[i].at) { const a = ks[i - 1], b = ks[i], u = smooth((t - a.at) / (b.at - a.at)); return [lerp(a.yaw ?? 0, b.yaw ?? 0, u), lerp(a.pitch ?? 0, b.pitch ?? 0, u)]; }
  const l = ks[ks.length - 1]; return [l.yaw ?? 0, l.pitch ?? 0];
}
export type PovCam = { pos: V3; look: V3; fov: number; roll: number; shakeLevel: number };

export function povCamera(sim: Baked, t: number, o: PovOpts = {}): PovCam {
  const st = playerAt(sim, t), r = sim.player!.radius, eyeH = (o.eye ?? 1.6) - r, ev = sim.player!.events;
  const fwd: V3 = [Math.sin(st.heading), 0, -Math.cos(st.heading)], right: V3 = [Math.cos(st.heading), 0, Math.sin(st.heading)];
  // look-down at take-off and landing
  let pitch = -0.02;
  if (o.lookDown !== false) {
    for (const e of ev) {
      if (e.kind === "takeoff" && e.speed > 3) pitch = Math.min(pitch, -0.95 * bump(t, e.at - 0.3, e.at - 0.05, e.at + 0.5, e.at + 1.0));
      if (e.kind === "land" && e.speed > 3) pitch = Math.min(pitch, -0.8 * bump(t, e.at - 0.5, e.at - 0.15, e.at + 0.5, e.at + 1.1));
    }
  }
  // head bob (running on the ground only)
  const run = st.grounded ? clamp(st.hspeed / 6) : 0, ph = st.dist * 2.25, bob = o.bob ?? 1;
  const bobY = Math.abs(Math.sin(ph)) * 0.07 * run * bob, bobX = Math.sin(ph) * 0.035 * run * bob;
  let roll = Math.sin(ph) * 0.012 * run * bob;
  // camera-only shake from impacts and booms
  let sx = 0, sy = 0, sz = 0, level = 0;
  for (const e of ev) {
    if (e.kind !== "land" && e.kind !== "boom") continue;
    const k = t - e.at; if (k < 0 || k > 1.4) continue;
    const amp = (e.kind === "land" ? Math.min(0.4, 0.06 * impactScale(e.E)) : 0.12) * (o.shake ?? 1), life = e.kind === "land" ? 0.9 : 1.3;
    const so = shakeOffset(k, amp, life); sx += so[0]; sy += so[1]; sz += so[2]; roll += so[0] * 0.18; level = Math.max(level, amp * (1 - k / life));
  }
  const [ly, lp] = lookAt(o.looks, t); pitch += lp;
  const yaw = st.heading + ly;
  const dir = (y: number, p: number): V3 => [Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p)];
  const eye: V3 = [st.p[0] + right[0] * bobX + sx, st.p[1] + eyeH + bobY + sy, st.p[2] + right[2] * bobX + sz];
  const d0 = dir(yaw, pitch);
  let pos = eye, look: V3 = [eye[0] + d0[0] * 10, eye[1] + d0[1] * 10, eye[2] + d0[2] * 10];
  // cinematic sweeps (blend in/out over 0.5 s)
  for (const s of o.sweeps ?? []) {
    const w = bump(t, s.from, s.from + 0.5, s.to - 0.5, s.to); if (w <= 0) continue;
    const u = clamp((t - s.from) / Math.max(0.1, s.to - s.from)), c: V3 = [st.p[0], st.p[1] + 0.9, st.p[2]], rad = s.radius ?? 3.5, h = s.height ?? 1.2;
    let sp: V3, sl: V3;
    if (s.preset === "side") { sp = [c[0] + right[0] * rad, c[1] + h, c[2] + right[2] * rad]; sl = [c[0] + fwd[0] * (1 + st.hspeed * 0.15), c[1], c[2] + fwd[2] * (1 + st.hspeed * 0.15)]; }
    else if (s.preset === "chase") { sp = [c[0] - fwd[0] * rad, c[1] + h + 0.8, c[2] - fwd[2] * rad]; sl = [c[0] + fwd[0] * 4, c[1], c[2] + fwd[2] * 4]; }
    else if (s.preset === "orbit") { const a = st.heading + Math.PI + (t - s.from) * (s.spin ?? 0.5); sp = [c[0] + Math.sin(a) * rad, c[1] + h, c[2] - Math.cos(a) * rad]; sl = c; }
    else { const y = yaw + Math.sin(u * Math.PI * 2) * 1.0, d = dir(y, 0.06); sp = eye; sl = [eye[0] + d[0] * 10, eye[1] + d[1] * 10, eye[2] + d[2] * 10]; }
    pos = [lerp(pos[0], sp[0], w), lerp(pos[1], sp[1], w), lerp(pos[2], sp[2], w)]; look = [lerp(look[0], sl[0], w), lerp(look[1], sl[1], w), lerp(look[2], sl[2], w)];
  }
  const fov = (o.baseFov ?? 70) + (o.fovKick ?? 32) * (1 - Math.exp(-st.speed / 45));
  return { pos, look, fov, roll, shakeLevel: level };
}

function mix(a: string, b: string, k: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return "#" + pa.map((x, i) => Math.round(lerp(x, pb[i], k)).toString(16).padStart(2, "0")).join("");
}
/** Sky, fog and star strength by altitude above the ground (m): Earth-like air thins out to black space. */
export function atmosphere(alt: number) {
  return { top: mix("#3f8fe0", "#02040a", smooth((alt - 9000) / 90000)), horizon: mix("#d9efff", "#0b1630", smooth((alt - 20000) / 80000)), stars: smooth((alt - 40000) / 60000), density: Math.exp(-alt / 8500), fogFar: lerp(2500, 60000, smooth(alt / 30000)) };
}

/** Screen overlay strengths: brief flash/vignette on hard landings and booms, speed edge, re-entry heat, frost. */
export function overlayAt(sim: Baked, t: number, groundTop = 0) {
  const st = playerAt(sim, t), alt = st.p[1] - groundTop;
  let flash = 0, vignette = 0;
  for (const e of sim.player!.events) {
    const k = t - e.at; if (k < 0 || k > 1.2) continue;
    if (e.kind === "land" && e.E > 2e4) { const s = clamp(impactScale(e.E) / 4); flash = Math.max(flash, 0.7 * s * Math.exp(-k * 12)); vignette = Math.max(vignette, (0.25 + 0.6 * s) * Math.exp(-k * 2.2)); }
    if (e.kind === "boom") { flash = Math.max(flash, 0.5 * Math.exp(-k * 9)); vignette = Math.max(vignette, 0.5 * Math.exp(-k * 2)); }
  }
  const heat = clamp((st.speed - 1500) / 4000) * clamp(Math.exp(-(alt - 30000) / 25000)) * (alt < 140000 ? 1 : 0);
  const frost = smooth((alt - 9000) / 15000) * (1 - smooth((alt - 90000) / 20000)) * (1 - heat) * (1 - clamp(st.speed / 600));
  return { flash, vignette, heat, frost, edge: clamp((st.speed - 25) / 120) * 0.5, alt, speed: st.speed };
}
