import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

/** Two soft pools, half a cycle apart, always drifting across the frame, so held beats never read as a
 * frozen player (check_motion; LESSONS v011/v012/v013).
 * mode "screen": a faint light, for dark scenes. mode "multiply": a faint warm shade, for pale/paper scenes,
 * where a light pool is invisible. */
export const DriftLight: React.FC<{ mode?: "screen" | "multiply"; opacity?: number; color?: string; speed?: number }> = ({
  mode = "screen", opacity, color, speed = 420,
}) => {
  const t = useCurrentFrame() / 30;
  const c = color ?? (mode === "screen" ? "220,230,255" : "120,80,40");
  const o = opacity ?? (mode === "screen" ? 0.16 : 0.14);
  const x1 = ((t * speed) % 2600) - 340, x2 = ((t * speed + 1300) % 2600) - 340;
  const y1 = 540 + 220 * Math.sin(t * 0.3), y2 = 540 - 200 * Math.sin(t * 0.37);
  const pool = (x: number, y: number) => `radial-gradient(circle 560px at ${x}px ${y}px, rgba(${c},1), rgba(${c},0) 70%)`;
  return <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: mode, opacity: o, background: `${pool(x1, y1)}, ${pool(x2, y2)}` }} />;
};
