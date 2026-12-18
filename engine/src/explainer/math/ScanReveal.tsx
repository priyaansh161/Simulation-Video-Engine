import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01 } from "./mathTheme";

/**
 * Scan reveal (DESIGN_LANGUAGE.md, Dark Stage / Map Zoom): nothing is lit until a scan front passes.
 * Behind the front the content glows at full strength for `trail` px, then settles to `rest` opacity
 * (rest = 1: stays revealed; rest = 0.3: a fading radar echo).
 *
 * mode "linear": a straight front moving `dir` across the box (x, y, w, h).
 * mode "radial": a ring growing from (cx, cy) to radius `maxR` (radar ping from a city).
 * The front itself is drawn as a thin bright line/ring with a soft glow (`frontColor`, `frontWidth`).
 * Use `id` when two scans share one svg.
 */
export const ScanReveal: React.FC<{
  t0: number;
  dur: number;
  mode?: "linear" | "radial";
  // linear
  x?: number; y?: number; w?: number; h?: number;
  dir?: "right" | "left" | "down" | "up";
  // radial
  cx?: number; cy?: number; maxR?: number;
  trail?: number;
  rest?: number;
  soft?: number;
  frontColor?: string;
  frontWidth?: number;
  showFront?: boolean;
  id?: string;
  children: React.ReactNode;
}> = ({
  t0, dur, mode = "linear",
  x = 0, y = 0, w = 1920, h = 1080, dir = "right",
  cx = 960, cy = 540, maxR = 1200,
  trail = 260, rest = 1, soft = 10,
  frontColor = "#FFFFFF", frontWidth = 2.2, showFront = true,
  id, children,
}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const p = clamp01((t - t0) / dur);
  const mid = id ?? `scan-${mode}-${Math.round(t0 * 100)}-${Math.round(dur * 100)}`;
  if (p <= 0) return null;

  // Front position F (px along the scan) runs past the end by `trail`, so the last bit settles to `rest`.
  const L = mode === "radial" ? maxR : dir === "right" || dir === "left" ? w : h;
  const F = p * (L + trail);
  const frontAlpha = p >= 1 ? 0 : Math.min(1, (L + trail * 0.3 - F) / (trail * 0.5)) * Math.min(1, F / 40);

  let grad: React.ReactNode;
  let front: React.ReactNode = null;
  if (mode === "radial") {
    const R = F + soft;
    const s0 = Math.max(0, F - trail) / R;
    grad = (
      <radialGradient id={`${mid}-g`} gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={R}>
        <stop offset={0} stopColor="#fff" stopOpacity={rest} />
        <stop offset={s0} stopColor="#fff" stopOpacity={rest} />
        <stop offset={F / R} stopColor="#fff" stopOpacity={1} />
        <stop offset={1} stopColor="#fff" stopOpacity={0} />
      </radialGradient>
    );
    if (showFront && F <= maxR && frontAlpha > 0)
      front = (
        <g opacity={frontAlpha}>
          <circle cx={cx} cy={cy} r={F} fill="none" stroke={frontColor} strokeWidth={frontWidth * 6} strokeOpacity={0.12} />
          <circle cx={cx} cy={cy} r={F} fill="none" stroke={frontColor} strokeWidth={frontWidth} strokeOpacity={0.9} />
        </g>
      );
  } else {
    // u = distance along the scan direction from the start edge.
    const start = { right: [x, 0], left: [x + w, 0], down: [0, y], up: [0, y + h] }[dir];
    const sign = dir === "right" || dir === "down" ? 1 : -1;
    const horiz = dir === "right" || dir === "left";
    const at = (u: number) => (horiz ? start[0] : start[1]) + sign * u;
    const a = at(Math.max(0, F - trail) - 1), b = at(F + soft);
    const span = Math.max(1, F + soft - (Math.max(0, F - trail) - 1));
    const sF = (F - (Math.max(0, F - trail) - 1)) / span;
    grad = (
      <linearGradient id={`${mid}-g`} gradientUnits="userSpaceOnUse"
        x1={horiz ? a : 0} y1={horiz ? 0 : a} x2={horiz ? b : 0} y2={horiz ? 0 : b}>
        <stop offset={0} stopColor="#fff" stopOpacity={rest} />
        <stop offset={sF} stopColor="#fff" stopOpacity={1} />
        <stop offset={1} stopColor="#fff" stopOpacity={0} />
      </linearGradient>
    );
    const fx = at(F);
    if (showFront && F <= L && frontAlpha > 0)
      front = horiz ? (
        <g opacity={frontAlpha}>
          <rect x={fx - frontWidth * 4} y={y} width={frontWidth * 8} height={h} fill={frontColor} opacity={0.1} />
          <line x1={fx} y1={y} x2={fx} y2={y + h} stroke={frontColor} strokeWidth={frontWidth} strokeOpacity={0.9} />
        </g>
      ) : (
        <g opacity={frontAlpha}>
          <rect x={x} y={fx - frontWidth * 4} width={w} height={frontWidth * 8} fill={frontColor} opacity={0.1} />
          <line x1={x} y1={fx} x2={x + w} y2={fx} stroke={frontColor} strokeWidth={frontWidth} strokeOpacity={0.9} />
        </g>
      );
  }

  const box = mode === "radial" ? { x: cx - maxR - trail, y: cy - maxR - trail, w: (maxR + trail) * 2, h: (maxR + trail) * 2 } : { x, y, w, h };
  return (
    <g>
      <defs>
        {grad}
        <mask id={`${mid}-m`} maskUnits="userSpaceOnUse" x={box.x} y={box.y} width={box.w} height={box.h}>
          <rect x={box.x} y={box.y} width={box.w} height={box.h} fill={`url(#${mid}-g)`} />
        </mask>
      </defs>
      <g mask={`url(#${mid}-m)`}>{children}</g>
      {front}
    </g>
  );
};
