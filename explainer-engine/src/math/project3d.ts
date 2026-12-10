// Pseudo-3D for the black-screen lane: project 3D points to the 2D stage (still pure SVG, no 3D stack).
export type V3 = [number, number, number];
export type Cam3 = { yaw: number; pitch: number; dist: number; focal?: number; cx?: number; cy?: number; scale?: number };

/** Perspective projection. World: x right, y up, z toward viewer. yaw/pitch in radians. Returns [x, y, depth]. */
export const project = ([x, y, z]: V3, c: Cam3): [number, number, number] => {
  const { yaw, pitch, dist, focal = 1100, cx = 960, cy = 540, scale = 1 } = c;
  const x1 = x * Math.cos(yaw) + z * Math.sin(yaw);
  const z1 = -x * Math.sin(yaw) + z * Math.cos(yaw);
  const y2 = y * Math.cos(pitch) - z1 * Math.sin(pitch);
  const z2 = y * Math.sin(pitch) + z1 * Math.cos(pitch);
  const k = (focal / (dist - z2)) * scale;
  return [cx + x1 * k, cy - y2 * k, z2];
};

/** Polyline path through projected points. */
export const path3d = (pts: V3[], c: Cam3): string =>
  `M${pts.map((p) => { const [x, y] = project(p, c); return `${x.toFixed(1)} ${y.toFixed(1)}`; }).join(" L")}`;

/** Helix around the x axis (circle-to-wave beat): radius r, `turns` turns over length L, starting at x0. */
export const helix = (r: number, turns: number, L: number, x0 = 0, n = 400): V3[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / n) * turns * 2 * Math.PI;
    return [x0 + (i / n) * L, r * Math.sin(a), r * Math.cos(a)] as V3;
  });
