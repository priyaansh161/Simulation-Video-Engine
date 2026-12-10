import React from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../theme";

/** Brand background: gradient + soft light blooms + drifting parallax particles + film grain. */
export const Background: React.FC<{
  drift?: number; // how fast particles drift (px/frame at the nearest layer); speed scenes push this up
  hue?: "day" | "night";
  bloomX?: number;
  bloomY?: number;
  /** In-page SVG grain. Off by default since engine v4.7: grain is added once at the end by scripts/assemble.py (--grain),
   *  which is faster and compresses better. Published video 05 pins grain on. */
  grain?: boolean;
}> = ({ drift = 0.25, hue = "day", bloomX = 0.3, bloomY = 0.3, grain = false }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const top = hue === "day" ? C.bgLight : C.bgMid;
  const bottom = hue === "day" ? C.bgDark : C.ink;

  const layers = [
    { n: 70, size: 1.6, speed: 0.25, alpha: 0.35, blur: 0.6 },
    { n: 40, size: 2.6, speed: 0.55, alpha: 0.5, blur: 0.3 },
    { n: 16, size: 4.2, speed: 1.0, alpha: 0.65, blur: 0 },
  ];

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(160deg, ${top} 0%, ${C.bgMid} 48%, ${bottom} 100%)` }} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(${width * 0.55}px ${height * 0.65}px at ${bloomX * 100}% ${bloomY * 100}%, ${C.cyan}33 0%, transparent 70%),
                       radial-gradient(${width * 0.5}px ${height * 0.5}px at 85% 85%, ${C.lavender}1f 0%, transparent 70%)`,
        }}
      />
      <svg width={width} height={height} style={{ position: "absolute" }}>
        {layers.map((L, li) =>
          Array.from({ length: L.n }).map((_, i) => {
            const seed = `p${li}-${i}`;
            const x0 = random(seed + "x") * width;
            const y = random(seed + "y") * height;
            const x = (((x0 - frame * drift * L.speed * 4) % width) + width) % width;
            const tw = 0.6 + 0.4 * Math.sin(frame / 18 + random(seed) * 6.28);
            const col = random(seed + "c") > 0.75 ? C.pinkLight : C.cyanCore;
            const streak = Math.min(60, drift * L.speed * 6);
            return streak > 3 ? (
              <line key={seed} x1={x} y1={y} x2={x + streak} y2={y} stroke={col} strokeWidth={L.size * 0.7}
                strokeLinecap="round" opacity={L.alpha * tw} />
            ) : (
              <circle key={seed} cx={x} cy={y} r={L.size} fill={col} opacity={L.alpha * tw}
                style={{ filter: L.blur ? `blur(${L.blur}px)` : undefined }} />
            );
          }),
        )}
      </svg>
      {grain && <Grain />}
    </AbsoluteFill>
  );
};

/** Animated film grain so flat colour never looks sterile. */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.07 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <svg width={width} height={height} style={{ position: "absolute", mixBlendMode: "overlay" }}>
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 6} stitchTiles="stitch" />
        <feColorMatrix values={`0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 ${opacity * 3} 0`} />
      </filter>
      <rect width={width} height={height} filter="url(#grain)" />
    </svg>
  );
};
