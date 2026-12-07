import React from "react";
import { DrawCircle, DrawPath, circlePath, M, MFONT, clamp01 } from "../../math";
import { useT } from "./common";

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

/** A decimal that keeps typing toward the right edge and fades into it (it never finishes). */
export const EndlessDecimal: React.FC<{ x: number; y: number; head: string; tail: (i: number) => string; t0: number; rate?: number; size?: number; color?: string; edge?: number }> = ({ x, y, head, tail, t0, rate = 14, size = 64, color = M.white, edge = 1800 }) => {
  const t = useT();
  if (t < t0) return null;
  const cw = size * 0.6;
  const room = Math.floor((edge - x) / cw) - head.length;
  const n = Math.min(room, Math.floor((t - t0) * rate));
  let s = "";
  for (let i = 0; i < n; i++) s += tail(i);
  const id = `fadeR-${Math.round(x)}-${Math.round(y)}`;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1={x} x2={edge} y1={0} y2={0} gradientUnits="userSpaceOnUse">
          <stop offset="0.72" stopColor={color} stopOpacity={1} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <text x={x} y={y} fontFamily={MFONT.mono} fontSize={size} fill={`url(#${id})`} xmlSpace="preserve" opacity={clamp01((t - t0) / 0.3)}>{head}{s}</text>
    </g>
  );
};

