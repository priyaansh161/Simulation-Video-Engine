// ENGINE v5.4 MINIMAL CINEMATIC HUD (DIRECTION_GITA §5):
// Clean 2-line plain-text corner telemetry (no heavy dashboard boxes, borders, or glowing card clutter).
// Keeps 97% of the screen pure cinema while still giving viewers a crisp anchor for time & scale.
// Detailed data belongs DIEGETICALLY inside the 3D world (`three/DiegeticScreen.tsx`).
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { FONT } from "../theme";

export type MinimalHudProps = {
  /** Primary top line, e.g. "TIME PASSED 30:25" or "PUNCH #7" */
  primary: string;
  /** Secondary line directly underneath, e.g. "RADIATION × 78 MILLION" or "ENERGY 100 MJ" */
  secondary?: string;
  /** Optional subtle third accent line (only when genuinely needed, e.g. speed or alert) */
  accent?: string;
  accentColor?: string;
  /** Optional subtle top-left corner scrim for ultra-bright sky shots (never a heavy bordered box!) */
  scrim?: boolean;
  /** Corner placement (default top-left, cleanly clear of bottom 150 px YouTube bar) */
  corner?: "top-left" | "top-right";
  opacity?: number;
};

export const MinimalHud: React.FC<MinimalHudProps> = ({
  primary,
  secondary,
  accent,
  accentColor = "#7fe9ff",
  scrim = false,
  corner = "top-left",
  opacity = 1,
}) => {
  const isRight = corner === "top-right";
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      <div
        style={{
          position: "absolute",
          top: 38,
          ...(isRight ? { right: 48, textAlign: "right" } : { left: 48, textAlign: "left" }),
          padding: scrim ? "10px 18px" : "2px 4px",
          borderRadius: scrim ? 10 : 0,
          background: scrim ? "rgba(8, 16, 30, 0.34)" : "transparent",
          backdropFilter: scrim ? "blur(4px)" : undefined,
        }}
      >
        <div
          style={{
            fontFamily: FONT.body,
            fontWeight: 800,
            fontSize: 34,
            lineHeight: 1.08,
            letterSpacing: 0.4,
            color: "#ffffff",
            fontVariantNumeric: "tabular-nums",
            textShadow: "0 2px 10px rgba(0, 0, 0, 0.72), 0 1px 2px rgba(0, 0, 0, 0.9)",
          }}
        >
          {primary}
        </div>
        {secondary && (
          <div
            style={{
              marginTop: 4,
              fontFamily: FONT.body,
              fontWeight: 600,
              fontSize: 22,
              lineHeight: 1.15,
              letterSpacing: 0.35,
              color: "rgba(244, 250, 255, 0.94)",
              fontVariantNumeric: "tabular-nums",
              textShadow: "0 2px 8px rgba(0, 0, 0, 0.78), 0 1px 2px rgba(0, 0, 0, 0.92)",
            }}
          >
            {secondary}
          </div>
        )}
        {accent && (
          <div
            style={{
              marginTop: 5,
              fontFamily: FONT.mono,
              fontWeight: 700,
              fontSize: 16,
              letterSpacing: 1.1,
              color: accentColor,
              textShadow: "0 2px 8px rgba(0, 0, 0, 0.85)",
            }}
          >
            {accent}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Clean cinematic opening / chapter title card overlaid straight onto live moving footage
 * (no dark opaque wall or noisy neon template).
 */
export const CinemaTitleOverlay: React.FC<{
  title: string;
  subtitle?: string;
  t: number;
  from: number;
  to: number;
}> = ({ title, subtitle, t, from, to }) => {
  if (t < from || t > to) return null;
  const fadeIn = interpolate(t, [from, from + 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fadeOut = interpolate(t, [to - 0.45, to], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const op = Math.min(fadeIn, fadeOut);
  const rise = (1 - fadeIn) * 14;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        justifyContent: "center",
        alignItems: "center",
        background: `rgba(6, 12, 22, ${0.26 * op})`,
        opacity: op,
      }}
    >
      <div
        style={{
          transform: `translateY(${rise}px)`,
          textAlign: "center",
          maxWidth: 1280,
          padding: "0 48px",
        }}
      >
        <div
          style={{
            fontFamily: FONT.title,
            fontWeight: 800,
            fontSize: 66,
            lineHeight: 1.12,
            letterSpacing: -0.6,
            color: "#ffffff",
            textShadow: "0 4px 28px rgba(0, 0, 0, 0.72)",
          }}
        >
          {title}
        </div>
        {subtitle && (
          <div
            style={{
              marginTop: 14,
              fontFamily: FONT.body,
              fontWeight: 600,
              fontSize: 28,
              color: "rgba(236, 245, 255, 0.92)",
              textShadow: "0 2px 16px rgba(0, 0, 0, 0.8)",
            }}
          >
            {subtitle}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
