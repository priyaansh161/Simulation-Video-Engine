// Tornado physics helpers shared by the sim (wind field) and the world (which structures fail where).
// Wind profile: Rankine vortex. Tangential speed rises linearly to vmax at the core radius, then falls as 1/r. A mild height factor makes
// the wind stronger above the ground. All speeds in m/s. The EF scale is NWS' Enhanced Fujita scale (damage-based; ranges are 3-second gusts).

export const tornadoWind = (r: number, vmax: number, core: number, y = 8) =>
  (r < core ? vmax * (r / core) : vmax * (core / r)) * Math.min(1.35, Math.pow(Math.max(y, 3) / 10, 0.2));

/** Enhanced Fujita scale: wind range (m/s) and typical damage, from the NWS definition. */
export const EF_SCALE = [
  { ef: 0, lo: 29, hi: 38, mid: 33, damage: "Light: branches broken, shallow-rooted trees pushed over, some roof shingles and gutters damaged." },
  { ef: 1, lo: 38, hi: 49, mid: 44, damage: "Moderate: roof surfaces peeled off, mobile homes overturned, moving cars pushed off roads." },
  { ef: 2, lo: 50, hi: 60, mid: 55, damage: "Considerable: roofs torn off well-built houses, large trees snapped, light objects become missiles." },
  { ef: 3, lo: 61, hi: 74, mid: 67, damage: "Severe: roofs and some walls torn off well-built houses, trains overturned, cars lifted off the ground." },
  { ef: 4, lo: 75, hi: 89, mid: 82, damage: "Devastating: well-built houses leveled, cars thrown, large missiles generated." },
  { ef: 5, lo: 90, hi: 140, mid: 100, damage: "Incredible: strong frame houses swept off foundations, steel-reinforced concrete badly damaged, cars flung hundreds of metres." },
] as const;
export const efOf = (vmax: number) => { let best = -1; for (const e of EF_SCALE) if (vmax >= e.lo) best = e.ef; return best; }; // -1 = below EF0

/** Peak wind (m/s) at which each kind of thing stops resisting and becomes loose debris (engineering-judgement thresholds in the EF spirit). */
export const FAIL_WIND: Record<string, number> = { tree: 38, car: 30, fence: 36, house: 50, hut: 45, "giant-tree": 58, building: 62, tower: 85 };
/** Distance from the tornado centre inside which the peak wind is at least `thr` (m/s), ignoring the height factor. 0 if vmax < thr. */
export const failRadius = (thr: number, vmax: number, core: number) => (vmax < thr ? 0 : core * Math.max(1, vmax / thr));

/** Linear interpolation of keyframes {t, v} (clamped at both ends): used for a tornado whose peak wind changes over time. */
export const keyLerp = (keys: { t: number; v: number }[], t: number) => {
  if (t <= keys[0].t) return keys[0].v;
  for (let i = 0; i + 1 < keys.length; i++) if (t <= keys[i + 1].t) return keys[i].v + (keys[i + 1].v - keys[i].v) * ((t - keys[i].t) / (keys[i + 1].t - keys[i].t || 1));
  return keys[keys.length - 1].v;
};
