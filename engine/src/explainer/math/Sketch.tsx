import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { M, clamp01 } from "./mathTheme";
import { SfxAt, useMathSounds } from "./Sound";

export type SketchData = { w: number; h: number; paths: string[] };

/** A traced line drawing (portrait) that draws itself stroke by stroke between t0 and t1.
 * `height` = on-screen height in px; (x, y) = top-left. One quiet pen sound for the whole sketch. */
export const LineSketch: React.FC<{ data: SketchData; x: number; y: number; height: number; t0: number; t1: number; out?: number; color?: string; width?: number }> = ({ data, x, y, height, t0, t1, out, color = M.white, width = 1.6 }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const snd = useMathSounds();
  const sfx = <SfxAt src={snd.draw} t0={t0} dur={(t1 - t0) * 0.85} volume={(snd.drawVolume ?? 0.25) * 0.7} loop />;
  if (t < t0) return sfx;
  const k = height / data.h, n = data.paths.length;
  const fade = out === undefined ? 1 : 1 - clamp01((t - out) / 0.4);
  if (fade <= 0) return null;
  const p = clamp01((t - t0) / (t1 - t0));
  return (
    <g opacity={fade}>
      {sfx}
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        {data.paths.map((d, i) => {
          const a = (i / n) * 0.75, q = clamp01((p - a) / 0.25);
          if (q <= 0) return null;
          return <path key={i} d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - q} fill="none" stroke={color} strokeWidth={width / k} strokeLinecap="round" strokeLinejoin="round" opacity={0.92} />;
        })}
      </g>
    </g>
  );
};
