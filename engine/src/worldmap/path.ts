// Camera/Fred flight path: keyframes -> smooth position, look target and fov (Catmull-Rom, deterministic in t).
export type V3 = [number, number, number];
export type Key = { t: number; pos: V3; look: V3; fov?: number; roll?: number };
export type CamState = { pos: V3; look: V3; fov: number; roll: number; speed: number };

const cr = (p0: number, p1: number, p2: number, p3: number, u: number) =>
  0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
const v3 = (a: V3, b: V3, c: V3, d: V3, u: number): V3 => [cr(a[0], b[0], c[0], d[0], u), cr(a[1], b[1], c[1], d[1], u), cr(a[2], b[2], c[2], d[2], u)];

function raw(keys: Key[], t: number) {
  const n = keys.length;
  if (t <= keys[0].t) return { i: 0, u: 0 };
  if (t >= keys[n - 1].t) return { i: n - 2, u: 1 };
  let i = 0;
  while (i < n - 2 && t > keys[i + 1].t) i++;
  const u = (t - keys[i].t) / (keys[i + 1].t - keys[i].t);
  return { i, u };
}
/** Smooth camera state at time t (seconds). Ease in/out is baked into the key spacing: add more keys to slow down/speed up. */
export function samplePath(keys: Key[], t: number): CamState {
  const n = keys.length, { i, u } = raw(keys, t);
  const k = (j: number) => keys[Math.max(0, Math.min(n - 1, j))];
  const pos = v3(k(i - 1).pos, k(i).pos, k(i + 1).pos, k(i + 2).pos, u);
  const look = v3(k(i - 1).look, k(i).look, k(i + 1).look, k(i + 2).look, u);
  const f = (a?: number, b?: number, d = 0) => (a ?? d) + ((b ?? d) - (a ?? d)) * u;
  const dt = 1 / 30, p2 = (() => { const r = raw(keys, t + dt); const kk = (j: number) => k(j); return v3(kk(r.i - 1).pos, kk(r.i).pos, kk(r.i + 1).pos, kk(r.i + 2).pos, r.u); })();
  const speed = Math.hypot(p2[0] - pos[0], p2[1] - pos[1], p2[2] - pos[2]) / dt;
  return { pos, look, fov: f(k(i).fov, k(i + 1).fov, 62), roll: f(k(i).roll, k(i + 1).roll, 0), speed };
}
