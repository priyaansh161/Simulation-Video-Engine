// Coverage check for a camera path over the zone map: per shot, metres covered, speed, and any stretch where the camera has no zone
// nearby (empty grass/ocean). Run before any render: `npm run map:check` (see scripts_map_check.ts). Distances are metres.
import { samplePath, type Key } from "./path";
import type { ZoneDef } from "./WorldMap";

/** Fred reach, metres per second (use for shot-list maths: metres = speed x seconds). */
export const REACH = { walk: 1.4, jog: 3.5, dolly: 2, car: 15, flight: 40, fast: 90 } as const;

export type Gap = { from: number; to: number; metres: number };
export type CoverageReport = { shots: { t0: number; t1: number; metres: number; avgSpeed: number; maxSpeed: number }[]; gaps: Gap[]; totalMetres: number };

/**
 * `reach` = how far (m) from a zone's edge still counts as "filled". Scales with altitude (you see farther from up high):
 * reach + alt * altFactor. Land and any zone with radius >= 50000 are ignored (they are ground, not content).
 */
export function coverage(keys: Key[], zones: ZoneDef[], opts: { reach?: number; altFactor?: number; step?: number } = {}): CoverageReport {
  const { reach = 250, altFactor = 2, step = 0.25 } = opts;
  const content = zones.filter((z) => z.radius < 50000);
  const t1 = keys[keys.length - 1].t, shots: CoverageReport["shots"] = [], gaps: Gap[] = [];
  let open: number | null = null, prev = samplePath(keys, keys[0].t).pos, total = 0;
  for (let i = 0; i + 1 < keys.length; i++) {
    let m = 0, mx = 0;
    for (let t = keys[i].t; t < keys[i + 1].t - 1e-6; t += step) {
      const c = samplePath(keys, t), len = Math.hypot(c.pos[0] - prev[0], c.pos[1] - prev[1], c.pos[2] - prev[2]);
      if (t > keys[0].t) m += len; prev = c.pos; mx = Math.max(mx, c.speed);
    }
    const dt = keys[i + 1].t - keys[i].t; total += m;
    shots.push({ t0: keys[i].t, t1: keys[i + 1].t, metres: Math.round(m), avgSpeed: +(m / dt).toFixed(1), maxSpeed: +mx.toFixed(1) });
  }
  for (let t = keys[0].t; t <= t1; t += step) {
    const c = samplePath(keys, t), lim = reach + c.pos[1] * altFactor;
    const near = content.some((z) => Math.hypot(c.pos[0] - (z.center[0]), c.pos[2] - z.center[2]) - z.radius < lim);
    if (!near && open === null) open = t;
    if (near && open !== null) { gaps.push({ from: open, to: t, metres: 0 }); open = null; }
  }
  if (open !== null) gaps.push({ from: open, to: t1, metres: 0 });
  for (const g of gaps) { const a = samplePath(keys, g.from).pos, b = samplePath(keys, g.to).pos; g.metres = Math.round(Math.hypot(a[0] - b[0], a[2] - b[2])); }
  return { shots, gaps, totalMetres: Math.round(total) };
}
