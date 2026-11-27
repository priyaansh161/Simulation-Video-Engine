import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, glow } from "../theme";

/** Pop-in that lands exactly at `at` seconds: 0.9 → 1.05 → 1.0 with a glow flash (style guide, Motion). */
export function usePop(atSec: number) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - atSec * fps;
  const s = spring({ frame: f, fps, config: { damping: 11, stiffness: 180 } });
  const flash = interpolate(f, [0, 4, 14], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { visible: f >= 0, scale: 0.9 + 0.1 * s, opacity: Math.min(1, s * 1.4), flash };
}

export const Title: React.FC<{ children: React.ReactNode; size?: number; color?: string; at?: number; tilt?: number }> = ({
  children, size = 110, color = C.text, at = 0, tilt = 0,
}) => {
  const p = usePop(at);
  if (!p.visible) return null;
  return (
    <div style={{
      fontFamily: FONT.title, fontWeight: 900, fontSize: size, letterSpacing: size * 0.04, color,
      textTransform: "uppercase", lineHeight: 1.02, opacity: p.opacity,
      transform: `scale(${p.scale}) rotate(${tilt}deg)`,
      textShadow: `${glow(C.cyan, 0.6 + p.flash)}, 0 6px 0 rgba(6,26,60,.55)`,
    }}>{children}</div>
  );
};

/** Pill label for things the viewer passes, e.g. "> USAIN BOLT". */
export const Tag: React.FC<{ text: string; sub?: string; at: number; until?: number; tone?: "cyan" | "pink" | "danger" }> = ({
  text, sub, at, until, tone = "cyan",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = usePop(at);
  if (!p.visible) return null;
  const out = until ? interpolate(frame, [until * fps, until * fps + 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const bg = tone === "danger" ? C.danger : tone === "pink" ? C.pinkLight : C.cyanCore;
  return (
    <div style={{ display: "inline-flex", flexDirection: "column", gap: 4, opacity: p.opacity * out, transform: `scale(${p.scale})`, transformOrigin: "left center" }}>
      <div style={{
        fontFamily: FONT.title, fontSize: 34, letterSpacing: 3, color: C.outline, background: bg,
        padding: "8px 22px", borderRadius: 999, boxShadow: glow(bg, 0.8 + p.flash), whiteSpace: "nowrap",
      }}>{"> "}{text}</div>
      {sub && <div style={{ fontFamily: FONT.mono, fontSize: 24, color: C.textDim, paddingLeft: 22 }}>{sub}</div>}
    </div>
  );
};
