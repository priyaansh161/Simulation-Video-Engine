import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01 } from "./mathTheme";

/** Camera key: at time t (s) the frame centre looks at (x, y) with zoom z (1 = whole 1920x1080 stage). */
export type CamKey = { t: number; x?: number; y?: number; z?: number };

const smooth = (p: number) => { const x = clamp01(p); return x * x * (3 - 2 * x); };

/** Eased pan/zoom of everything inside (SVG group). No hard cuts: keys blend with smoothstep. */
export const MathCamera: React.FC<{ keys: CamKey[]; children: React.ReactNode }> = ({ keys, children }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  let x = 960, y = 540, z = 1;
  const full = keys.map((k) => ({ t: k.t, x: k.x ?? 960, y: k.y ?? 540, z: k.z ?? 1 }));
  if (full.length) {
    const i = full.findIndex((k) => k.t > t);
    if (i === -1) ({ x, y, z } = full[full.length - 1]);
    else if (i === 0) ({ x, y, z } = full[0]);
    else {
      const a = full[i - 1], b = full[i], p = smooth((t - a.t) / (b.t - a.t));
      x = a.x + (b.x - a.x) * p; y = a.y + (b.y - a.y) * p;
      z = Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * p); // zoom feels even in log space
    }
  }
  return <g transform={`translate(960 540) scale(${z}) translate(${-x} ${-y})`}>{children}</g>;
};
