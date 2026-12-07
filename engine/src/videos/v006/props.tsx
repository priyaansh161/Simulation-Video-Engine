import React from "react";
import { DrawCircle, DrawPath, circlePath } from "../../math";

// Shared line-drawn props for video 06.
const ROTI_SPOTS: [number, number, number][] = [[-0.4, -0.3, 0.09], [0.3, -0.45, 0.07], [0.1, 0.05, 0.11], [-0.25, 0.4, 0.08], [0.5, 0.25, 0.06], [-0.55, 0.1, 0.05], [0.25, 0.55, 0.05]];
export const Roti: React.FC<{ x: number; y: number; r: number; t0: number }> = ({ x, y, r, t0 }) => (
  <g>
    <DrawPath d={circlePath(x, y, r)} t0={t0} t1={t0 + 0.6} color="#E8B77A" />
    {ROTI_SPOTS.map(([a, b, s], i) => (
      <DrawCircle key={i} cx={x + a * r} cy={y + b * r} r={s * r} t0={t0 + 0.35 + i * 0.05} t1={t0 + 0.6 + i * 0.05} color="#B9875A" width={4} sparks={false} silent />
    ))}
  </g>
);
