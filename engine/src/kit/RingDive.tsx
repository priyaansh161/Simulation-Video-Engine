// RING DIVE (engine v4.7, idea from brand/INSPIRATION_LEMO_OPUSCAR.md): a continuous change of scale with no hard cut.
// A ring marks the next thing; the outer world zooms into it while the ring grows to fill the frame, and the next level
// grows inside the ring until it IS the frame. Both levels are ordinary React layers (2D cards or <ThreeCanvas> scenes).
//   <RingDive p={dive(t)} ringIn={ringIn(t)} target={[1210, 640]} r0={70} label="INSIDE THE DROP"
//     outer={<StreetScene/>} inner={<DropScene/>} />
// p: 0 = ring sits on the target, 1 = the inner level fills the frame. ringIn: 0..1 draws the ring + label before the dive.
// Keep both levels' cameras steady during the dive (the dive IS the camera move). Deterministic: pure function of p.
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { C, FONT } from "../theme";

const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

export const RingDive: React.FC<{
  p: number;
  ringIn?: number;
  target: [number, number]; // ring centre on screen (px), on the thing we dive into
  r0?: number;              // ring radius before the dive (px)
  label?: string; sub?: string;
  outer: React.ReactNode; inner: React.ReactNode;
  color?: string;
}> = ({ p, ringIn = 1, target, r0 = 70, label, sub, outer, inner, color = C.cyan }) => {
  const { width: W, height: H } = useVideoConfig();
  const e = ease(p);
  const rMax = Math.hypot(W / 2, H / 2) * 1.04;
  const R = r0 * Math.pow(rMax / r0, e);             // exponential growth = steady-feeling zoom
  const k = (R - r0) / (rMax - r0);                  // 0..1 how far the ring has grown (fades the ring out near the end)
  // The ring reaches the frame centre by the time it is as tall as the frame; from then on the inner level is shown at
  // full size, so the ring is always filled edge to edge (no black corners inside it).
  const kd = ease(Math.min(1, (R - r0) / (H / 2 - r0)));
  const cx = target[0] + (W / 2 - target[0]) * kd, cy = target[1] + (H / 2 - target[1]) * kd;
  const s = R / r0;                                  // outer zoom keeps the target glued inside the ring
  const innerScale = Math.min(1, R / (H / 2));       // inner frame's half-height = ring radius until it is full size
  const outerFade = 1 - ease((k - 0.85) / 0.15);     // outer world stays until the ring has nearly covered the frame
  const showRing = ringIn > 0 && p < 1;
  const dash = 2 * Math.PI * (r0 + 16);
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
      {p < 1 && (
        <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${cx}px, ${cy}px) scale(${s}) translate(${-target[0]}px, ${-target[1]}px)`, opacity: outerFade }}>
          {outer}
        </AbsoluteFill>
      )}
      {p > 0 && (
        <AbsoluteFill style={{ clipPath: p >= 1 ? undefined : `circle(${R}px at ${cx}px ${cy}px)` }}>
          <AbsoluteFill style={{ transformOrigin: "0 0", transform: p >= 1 ? undefined : `translate(${cx}px, ${cy}px) scale(${innerScale}) translate(${-W / 2}px, ${-H / 2}px)` }}>
            {inner}
          </AbsoluteFill>
        </AbsoluteFill>
      )}
      {showRing && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: 1 - ease((k - 0.75) / 0.25) }}>
          <circle cx={cx} cy={cy} r={R} fill="none" stroke={color} strokeWidth={5} style={{ filter: `drop-shadow(0 0 10px ${color})` }}
            strokeDasharray={2 * Math.PI * R} strokeDashoffset={2 * Math.PI * R * (1 - ease(ringIn))} transform={`rotate(-90 ${cx} ${cy})`} />
          {p <= 0.02 && <circle cx={cx} cy={cy} r={r0 + 16} fill="none" stroke={`${color}99`} strokeWidth={2} strokeDasharray="10 10"
            strokeDashoffset={dash * (1 - ease(ringIn))} />}
          {label && p < 0.15 && (
            <g opacity={ease(ringIn * 1.5 - 0.5) * (1 - p / 0.15)}>
              <line x1={cx + (r0 + 16) * 0.7} y1={cy - (r0 + 16) * 0.7} x2={cx + r0 + 70} y2={cy - r0 - 50} stroke={color} strokeWidth={2} />
              <text x={cx + r0 + 78} y={cy - r0 - 50} fontFamily={FONT.title} fontSize={26} letterSpacing={2} fill={C.text} style={{ filter: `drop-shadow(0 0 6px ${color})` }}>{label}</text>
              {sub && <text x={cx + r0 + 78} y={cy - r0 - 22} fontFamily={FONT.mono} fontSize={17} fill={color}>{sub}</text>}
            </g>
          )}
        </svg>
      )}
    </AbsoluteFill>
  );
};
