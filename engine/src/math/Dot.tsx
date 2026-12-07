import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { M, clamp01 } from "./mathTheme";
import { SfxAt, useMathSounds } from "./Sound";

/** A point that pops in with a little overshoot and a thin ripple ring. */
export const Dot: React.FC<{ x: number; y: number; t0: number; color?: string; r?: number }> = ({ x, y, t0, color = M.white, r = 18 }) => {
  const snd = useMathSounds();
  const t = useCurrentFrame() / useVideoConfig().fps;
  const sfx = <SfxAt src={snd.pop} t0={t0} dur={0.5} volume={snd.popVolume ?? 0.3} />;
  if (t < t0) return sfx;
  const p = clamp01((t - t0) / 0.3);
  const rr = p < 1 ? r * (1 + 0.4 * Math.sin(p * Math.PI)) * p : r;
  const age = t - t0, f = age / 0.45;
  return (
    <g>
      {sfx}
      <circle cx={x} cy={y} r={rr} fill={color} />
      {f < 1 && <circle cx={x} cy={y} r={r + f * 48} fill="none" stroke={color} strokeWidth={3} opacity={(1 - f) * 0.8} />}
    </g>
  );
};
