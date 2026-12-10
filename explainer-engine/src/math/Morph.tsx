import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { M, clamp01 } from "./mathTheme";
import { morphPath, samplePath } from "./pathMorph";

const smooth = (p: number) => { const x = clamp01(p); return x * x * (3 - 2 * x); };

/** A shape that smoothly turns into another between t0 and t1 (square → circle, hexagon → 96-gon). */
export const MorphPath: React.FC<{ from: string; to: string; t0: number; t1: number; color?: string; width?: number; fill?: string; samples?: number }> = ({ from, to, t0, t1, color = M.white, width = 9, fill = "none", samples = 240 }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const a = useMemo(() => samplePath(from, samples), [from, samples]);
  const b = useMemo(() => samplePath(to, samples), [to, samples]);
  return <path d={morphPath(a, b, smooth((t - t0) / (t1 - t0)))} fill={fill} stroke={color} strokeWidth={width} strokeLinejoin="round" />;
};
