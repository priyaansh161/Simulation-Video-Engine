import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../theme";

/** Glowing orbit ellipses with electrons, the logo motif. */
export const Orbits: React.FC<{ cx: number; cy: number; r: number; speed?: number; opacity?: number }> = ({ cx, cy, r, speed = 1, opacity = 1 }) => {
  const frame = useCurrentFrame();
  const rings = [
    { rot: 0, col: C.cyanCore, rx: r, ry: r * 0.34 },
    { rot: 60, col: C.pinkLight, rx: r, ry: r * 0.34 },
    { rot: -60, col: C.lavender, rx: r, ry: r * 0.34 },
  ];
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity }} width={1} height={1}>
      <defs>
        <filter id="og" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <g filter="url(#og)">
        {rings.map((g, i) => {
          const a = (frame * 0.035 * speed + i * 2.1) % (Math.PI * 2);
          const ex = Math.cos(a) * g.rx, ey = Math.sin(a) * g.ry;
          const rad = (g.rot * Math.PI) / 180;
          return (
            <g key={i}>
              <ellipse cx={cx} cy={cy} rx={g.rx} ry={g.ry} transform={`rotate(${g.rot} ${cx} ${cy})`} fill="none" stroke={g.col} strokeWidth={3} opacity={0.85} />
              <circle cx={cx + ex * Math.cos(rad) - ey * Math.sin(rad)} cy={cy + ex * Math.sin(rad) + ey * Math.cos(rad)} r={7} fill={g.col} />
            </g>
          );
        })}
        <circle cx={cx} cy={cy} r={r * 0.09} fill={C.peach} />
        <circle cx={cx} cy={cy} r={r * 0.2} fill={C.cyanCore} opacity={0.25} />
      </g>
    </svg>
  );
};

/** A ruler that scrolls past: tick spacing is fixed, scroll speed shows how fast we're going. */
export const ScrollingRuler: React.FC<{ y: number; offsetPx: number; opacity?: number }> = ({ y, offsetPx, opacity = 1 }) => {
  const { width } = useVideoConfig();
  const spacing = 40;
  const shift = ((offsetPx % (spacing * 10)) + spacing * 10) % (spacing * 10);
  const ticks = [];
  for (let i = -10; i < width / spacing + 12; i++) {
    const x = i * spacing - shift;
    const major = ((i % 10) + 10) % 10 === 0;
    ticks.push(<line key={i} x1={x} y1={y} x2={x} y2={y - (major ? 46 : i % 5 === 0 ? 30 : 18)} stroke={C.cyanCore} strokeWidth={major ? 4 : 2} />);
  }
  return (
    <svg width={width} height={y + 10} style={{ position: "absolute", left: 0, top: 0, opacity }}>
      <line x1={0} y1={y} x2={width} y2={y} stroke={C.cyanCore} strokeWidth={3} />
      <g style={{ filter: `drop-shadow(0 0 6px ${C.cyan})` }}>{ticks}</g>
    </svg>
  );
};

/** Camera shake for impact moments. Returns a CSS transform. */
export function shake(frame: number, startF: number, durF = 18, amp = 18) {
  const f = frame - startF;
  if (f < 0 || f > durF) return "none";
  const k = (1 - f / durF) * amp;
  return `translate(${Math.sin(f * 2.7) * k}px, ${Math.cos(f * 3.3) * k}px)`;
}
