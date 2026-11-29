// Awkward Scale 02 (Fred): timeline + physics model. Everything is a smooth function of the continuous "step" s:
//   s < 27 : v = 2 * 2^s                      (speed doubles every step, as a continuous exponential)
//   s >= 27: gap = (1 - 2^28/c) * 2^-(s-27)   (each step halves the gap to light speed), v = c (1 - gap)
// The video time -> s map is piecewise-linear through anchors tied to spoken words (so numbers land on the word).
import layout from "./layout.json";

export type Line = { id: string; start: number; end: number; text: string; words: { w: string; s: number; e: number }[] };
export const LINES = layout.lines as Line[];
export const TOTAL = layout.total as number;
export const OUTRO_AT = layout.outroAt as number;
const byId: Record<string, Line> = Object.fromEntries(LINES.map((l) => [l.id, l]));
export const L = (id: string) => byId[id];
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9\-']/g, "");
/** Start time (s) of the n-th occurrence of `word` in line `id`. */
export function W(id: string, word: string, n = 1) {
  const ws = byId[id].words.filter((x) => norm(x.w) === word);
  if (ws.length < n) throw new Error(`word "${word}" x${n} not found in ${id}`);
  return ws[n - 1].s;
}

export const C_LIGHT = 299_792_458, MASS = 70, SOUND = 340.3, T0 = 288.15, CP = 1005, STEP_S = 4;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const GAP27 = 1 - 2 ** 28 / C_LIGHT;

/** Speed (m/s) at continuous step s (s < 0 = standing). */
export const vOf = (s: number) => (s < 27 ? 2 * 2 ** s : C_LIGHT * (1 - GAP27 * 2 ** -(s - 27)));
export const betaOf = (s: number) => vOf(s) / C_LIGHT;
export const gammaOf = (s: number) => 1 / Math.sqrt(Math.max(1e-12, 1 - betaOf(s) ** 2));
/** Kinetic energy in joules (relativistic when it matters). */
export const keOf = (v: number) => { const b = v / C_LIGHT; return b < 0.05 ? 0.5 * MASS * v * v : (1 / Math.sqrt(1 - b * b) - 1) * MASS * C_LIGHT * C_LIGHT; };
/** Stagnation temperature of the air at the nose (visual guide only): T0 + v^2 / (2 cp). */
export const noseT = (v: number) => T0 + (v * v) / (2 * CP);

// ---- anchors: (video time, step) --------------------------------------------------------------------------------------------------------
/** 99.99% of light speed exactly (gap 1e-4): the narration's 'ninety-nine point nine nine percent', gamma 70.7. */
export const S_FINAL = 27 + Math.log2(GAP27 / 1e-4);
const A: [number, number][] = [
  [W("L009", "two"), 0], [W("L009", "four"), 1], [W("L009", "eight"), 2], [W("L009", "sixteen"), 3],
  [W("L011", "thirty-two"), 4], [W("L012", "ahead"), 4.47], [W("L013", "sixty-four"), 5], [W("L013", "twenty-eight"), 6], [W("L014", "fifty-six"), 7],
  [L("L015").end + 0.5, 7.41],                       // Mach 1 (340 m/s) falls in the silence after L015: the boom
  [L("L016").start, 8], [W("L021", "three"), 9], [W("L021", "six"), 10], [W("L021", "twelve"), 10.9], [W("L022", "twelve"), 11.0],
  [W("L024", "twelve"), 12], [W("L025", "thirteen"), 13],
  [W("L026", "thirty-two"), 14], [W("L026", "sixty-five"), 15], [W("L026", "thirty-one"), 16], [L("L026").end, 16.6],
  [W("L027", "thousand"), 20], [L("L028").end, 20.5], [L("L029").end, 20.7], [L("L030").end, 20.95],
  [W("L031", "one"), 21], [W("L031", "three"), 22], [W("L031", "six"), 23], [W("L031", "eleven"), 24], [W("L031", "twenty-two"), 25],
  [L("L032").end, 25.4], [W("L033", "forty-five"), 26], [L("L034").end, 26.8],
  [W("L035", "eighty-nine"), 27], [L("L037").end, 27.1],
  [W("L038", "ninety-five"), 28], [W("L038", "ninety-seven"), 29], [W("L038", "ninety-nine"), 30],
  [L("L039").start + 1, 30.1], [L("L040").start, 31.5], [L("L041").end, 33], [L("L042").end, 34.6], [L("L043").end, 36], [L("L044").end, 36.6],
  [L("L045").start, 36.8], [L("L045").end, S_FINAL], [L("L051").end, S_FINAL + 0.06], [TOTAL, S_FINAL + 0.06],
];
/** Street -> lake: a mist rises as Fred reaches the shore (Mach 0.13, 44 m/s), the scene swaps inside the mist, then it clears over the water. */
export const T_SWAP = W("L012", "lake");   // Fred reaches the shoreline (the dock starts) on the word "lake"
export const T_STREET = L("L003").end + 0.6;       // smash cut from the cold open to the road at dawn
export const T_RUN0 = W("L009", "two");            // step 0 reached
const T_RAMP0 = L("L008").end - 0.3;               // Fred starts walking: v 0 -> 2 m/s
export const COLD_END = T_STREET;

export function stepAt(t: number): number {
  if (t < T_RUN0) return -1;
  for (let i = 1; i < A.length; i++) if (t <= A[i][0]) { const [t0, s0] = A[i - 1], [t1, s1] = A[i]; return lerp(s0, s1, clamp((t - t0) / Math.max(1e-6, t1 - t0))); }
  return A[A.length - 1][1];
}
/** Speed at video time t: standing, a short walk-up ramp (0 -> 2 m/s), then the exponential. Cold open is frozen at step 38. */
export function speedAt(t: number): number {
  if (t < COLD_END) return vOf(S_FINAL);
  if (t < T_RAMP0) return 0;
  if (t < T_RUN0) return 2 * smooth((t - T_RAMP0) / (T_RUN0 - T_RAMP0));
  return vOf(stepAt(t));
}

// ---- per-frame tables (deterministic): distance, Fred's clock, Earth's clock ----------------------------------------------------------------
const FPS_ = 30, N = Math.ceil(TOTAL * FPS_) + 2;
const flow = new Float64Array(N), dist = new Float64Array(N), distE = new Float64Array(N), tauF = new Float64Array(N), tauE = new Float64Array(N);
{
  let d = 0, f = 0, e = 0, de = 0, fl = 0;
  for (let i = 1; i < N; i++) {
    const t = i / FPS_;
    if (t < COLD_END) continue;
    const s0 = stepAt(t - 1 / FPS_), s1 = stepAt(t), v = speedAt(t);
    d += v / FPS_; fl += 250 * Math.tanh(v / 250) / FPS_;                                            // Fred-frame distance travelled (m), v(t) integrated
    if (s1 > 0) { const ds = Math.max(0, s1 - Math.max(0, s0)); f += STEP_S * ds; const g = gammaOf((s0 + s1) / 2); e += STEP_S * ds * g; de += vOf((s0 + s1) / 2) * g * STEP_S * ds; }
    flow[i] = fl; dist[i] = d; distE[i] = de; tauF[i] = f; tauE[i] = e;
  }
}
const at = (a: Float64Array, t: number) => { const x = clamp(t * FPS_, 0, N - 2), i = Math.floor(x); return lerp(a[i], a[i + 1], x - i); };
/** Earth-frame distance Fred has run: sum of v * gamma * dtau (his clock ticks 4 s per step). */
/** Streak flow distance: speed saturates at ~250 m/s so streaks never alias. */
export const flowAt = (t: number) => at(flow, t);
export const roadAt = (t: number) => at(dist, t);          // scenery motion (video-time integral of v)
/** Inverse of roadAt: the video time at which Fred had run `d` metres of road (binary search over the monotone table). */
export function tAtRoad(d: number) { let lo = 0, hi = N - 2; while (lo < hi) { const m = (lo + hi) >> 1; if (dist[m] < d) lo = m + 1; else hi = m; } const i = Math.max(1, lo); return (i - 1 + clamp((d - dist[i - 1]) / Math.max(1e-9, dist[i] - dist[i - 1]))) / FPS_; }
export const distAt = (t: number) => (t < COLD_END ? at(distE, 1e9) : at(distE, t)); // Earth-frame distance (HUD)
export const fredClockAt = (t: number) => (t < COLD_END ? STEP_S * S_FINAL : at(tauF, t));
export const earthClockAt = (t: number) => (t < COLD_END ? at(tauE, 1e9) : at(tauE, t));
export const EARTH_AT_END = at(tauE, 1e9);

export type State = { t: number; s: number; v: number; beta: number; gamma: number; mach: number; ke: number; T: number; dist: number; fred: number; earth: number; cold: boolean };
export function stateAt(t: number): State {
  const cold = t < COLD_END, v = speedAt(t), s = cold ? S_FINAL : stepAt(t), beta = v / C_LIGHT;
  return { t, s, v, beta, gamma: 1 / Math.sqrt(Math.max(1e-12, 1 - beta * beta)), mach: v / SOUND, ke: keOf(v), T: noseT(v), dist: distAt(t), fred: cold ? STEP_S * S_FINAL : fredClockAt(t), earth: cold ? EARTH_AT_END : earthClockAt(t), cold };
}

/** Boom (Mach 1 crossing) time and other event times derived from the model (for audio cues and tags). */
export function timeWhere(pred: (s: State) => boolean, from = T_RUN0, to = TOTAL, dt = 1 / 30) {
  for (let t = from; t < to; t += dt) if (pred(stateAt(t))) return t;
  return to;
}
export const T_BOOM = timeWhere((s) => s.v >= SOUND);
export const T_ORBIT = timeWhere((s) => s.v >= 7905), T_ESCAPE = timeWhere((s) => s.v >= 11186);

// ---- formatting ---------------------------------------------------------------------------------------------------------------------------
const fmtInt = (x: number) => Math.round(x).toLocaleString("en-US");
export function fmtSpeed(v: number) {
  if (v < 1000) return `${v < 10 ? v.toFixed(1) : fmtInt(v)} m/s`;
  if (v < 1e6) return `${v < 1e4 ? (v / 1000).toFixed(2) : (v / 1000).toFixed(1)} km/s`;
  return `${(v / 1000).toLocaleString("en-US", { maximumFractionDigits: 0 })} km/s`;
}
export function fmtVs(st: State) { // Mach until 1% of light, then % of light speed
  if (st.beta < 0.01) return st.mach < 0.1 ? `${(st.v * 3.6).toFixed(0)} km/h` : `Mach ${st.mach < 10 ? st.mach.toFixed(2) : fmtInt(st.mach)}`;
  const p = st.beta * 100; return `${p < 99.99 ? p.toFixed(p < 99 ? 2 : 3) : p.toFixed(4)}% light`;
}
export function fmtEnergy(j: number) {
  const tnt = j / 4.184e9;                                   // tons of TNT
  if (tnt < 1e-6) return j < 1e3 ? `${j.toFixed(0)} J` : j < 1e6 ? `${(j / 1e3).toFixed(1)} kJ` : `${(j / 1e6).toFixed(2)} MJ`;
  if (tnt < 1) return `${(tnt * 1000).toFixed(tnt < 0.01 ? 1 : 0)} kg TNT`;
  if (tnt < 1e3) return `${tnt.toFixed(tnt < 10 ? 1 : 0)} t TNT`;
  if (tnt < 1e6) return `${(tnt / 1e3).toFixed(tnt < 1e4 ? 1 : 0)} kt TNT`;
  if (tnt < 1e9) return `${(tnt / 1e6).toFixed(tnt < 1e7 ? 1 : 0)} Mt TNT`;
  return `${(tnt / 1e9).toFixed(1)} Gt TNT`;
}
export function fmtTemp(T: number) {
  if (T < 1e5) return `${fmtInt(T)} K`;
  const e = Math.floor(Math.log10(T)); return `${(T / 10 ** e).toFixed(1)}e${e} K`;
}
export function fmtDist(m: number) {
  if (m < 1e4) return `${fmtInt(m)} m`;
  if (m < 1e9) return `${fmtInt(m / 1000)} km`;
  return `${(m / 1.496e11).toFixed(m < 1.496e11 * 0.1 ? 3 : 2)} AU`;
}
export const fmtClock = (s: number) => { const t = Math.max(0, Math.round(s)), m = Math.floor(t / 60); return `${m}:${String(t % 60).padStart(2, "0")}`; };

/** Footfalls (video-time grid) while the road is still a road: energy = 1/2 m v^2 (relativity irrelevant here). Craters and shake follow from E. */
export const FOOT_DT = 0.42;
export const FOOTS: { t: number; road: number; v: number; E: number; i: number }[] = [];
{ for (let t = Math.ceil(T_RUN0 / FOOT_DT) * FOOT_DT, i = 0; t < timeWhere((x) => x.s >= 13.3); t += FOOT_DT, i++) { const v = speedAt(t); if (v > 12) FOOTS.push({ t, road: roadAt(t), v, E: 0.5 * MASS * v * v, i }); } }
/** Times when the step counter ticks to a new integer (for HUD tick sounds). */
export const TICKS: number[] = []; { let last = -1; for (let t = T_RUN0; t < TOTAL; t += 1 / 30) { const k = Math.floor(stepAt(t)); if (k > last) { TICKS.push(t); last = k; } } }

/** The shoreline sits where Fred is when he says "lake"; the dock runs 110 m out over the water. Both are in road metres from his start. */
export const SHORE = roadAt(T_SWAP), PIER_L = 110;
