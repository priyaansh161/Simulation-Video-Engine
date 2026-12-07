import { getLength, getPointAtLength } from "@remotion/paths";

export type Pt = [number, number];

/** n evenly spaced points along a path (closed shapes: start where the path starts). */
export const samplePath = (d: string, n = 240): Pt[] => {
  const len = getLength(d);
  return Array.from({ length: n }, (_, i) => {
    const p = getPointAtLength(d, (len * i) / n)!;
    return [p.x, p.y] as Pt;
  });
};

/** Blend two point lists (same length) and return a closed path. */
export const morphPath = (a: Pt[], b: Pt[], p: number, closed = true): string => {
  const pts = a.map(([x, y], i) => [x + (b[i][0] - x) * p, y + (b[i][1] - y) * p] as Pt);
  return `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L")}${closed ? " Z" : ""}`;
};

/** Regular polygon with `sides` sides inscribed in a circle (first vertex at angle a0, radians). */
export const regularPolygon = (cx: number, cy: number, r: number, sides: number, a0 = -Math.PI / 2): Pt[] =>
  Array.from({ length: sides }, (_, i) => [cx + r * Math.cos(a0 + (i * 2 * Math.PI) / sides), cy + r * Math.sin(a0 + (i * 2 * Math.PI) / sides)] as Pt);
