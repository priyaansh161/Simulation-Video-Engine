// LIVE HUD & MULTI-FRED LIVE-FEED SWITCH OVERLAY FOR AWKWARD SCALE 09:
// Binding rules:
//   - Top-left & top-right metric columns via MetricHud; tags at y >= 560; bottom 150 px completely empty!
//   - ZERO "Act N" labels; NO burned-in subtitles (.srt exported for YouTube CC).
//   - Top-center continuous 60-second master Gravity Clock + Fred Feed Locator Pill.
//   - Crisp 0.55 s intentional FeedSwitchOverlay whenever jumping between global Freds so transitions look deliberate & cohesive!
import React from "react";
import { AbsoluteFill } from "remotion";
import { MetricHud, HUD_FREE_TOP, type Metric } from "../../kit/Metrics";
import { Tag } from "../../kit/Text";
import { C, FONT, glow } from "../../theme";
import type { GravityHudSnapshot } from "./data";

export type HudTagDef = {
  id: string;
  text: string;
  sub?: string;
  at: number;
  until: number;
  tone?: "cyan" | "pink" | "danger";
};

function fmtClock(simT: number): string {
  if (simT < 0) return `T-${Math.abs(simT).toFixed(1).padStart(4, "0")}s`;
  if (simT >= 60) return `T+60.0s`;
  const s = Math.floor(simT);
  const tenths = Math.floor((simT - s) * 10);
  return `00:${String(s).padStart(2, "0")}.${tenths}`;
}

const GravityMasterClock: React.FC<{ snap: GravityHudSnapshot; opacity: number }> = ({ snap, opacity }) => {
  const isOff = snap.gravity < 0.1;
  const pct = snap.simT <= 0 ? 0 : Math.min(100, (snap.simT / 60) * 100);
  const isDanger = snap.simT >= 55 && snap.simT < 60.5;
  const accent = isDanger ? C.danger : isOff ? C.cyan : "#5ce68a";

  return (
    <div
      style={{
        position: "absolute",
        top: 40,
        left: "50%",
        transform: "translateX(-50%)",
        width: 650,
        background: "rgba(6, 18, 40, 0.74)",
        border: `2px solid ${accent}58`,
        borderRadius: 16,
        padding: "11px 22px 12px",
        backdropFilter: "blur(6px)",
        boxShadow: `0 0 28px ${accent}22`,
        opacity,
        pointerEvents: "none",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 18, marginBottom: 7 }}>
        <span style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: 13, letterSpacing: 1.4, color: C.textDim, whiteSpace: "nowrap" }}>
          {snap.feedLabel}
        </span>
        <span style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 16, color: accent, letterSpacing: 1.2, whiteSpace: "nowrap" }}>
          {isOff ? `ZERO-G · ${fmtClock(snap.simT)}` : snap.simT >= 60 ? "GRAVITY RESTORED" : `NORMAL · ${fmtClock(snap.simT)}`}
        </span>
      </div>
      <div style={{ position: "relative", height: 9, borderRadius: 99, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
        <div
          style={{
            width: `${pct}%`,
            height: "100%",
            borderRadius: 99,
            background: isDanger
              ? `linear-gradient(90deg, ${C.cyan}, #ffaa33 65%, ${C.danger})`
              : `linear-gradient(90deg, #4ec9ff, ${C.cyanCore})`,
            boxShadow: glow(accent, 0.7),
          }}
        />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 5, fontFamily: FONT.mono, fontSize: 12, color: C.textDim }}>
        <span>00s</span>
        <span>15s</span>
        <span>30s</span>
        <span>45s</span>
        <span style={{ color: isDanger ? C.danger : C.text }}>60s SNAP</span>
      </div>
      {snap.badge && (
        <div
          style={{
            marginTop: 7,
            textAlign: "center",
            fontFamily: FONT.mono,
            fontWeight: 800,
            fontSize: 13,
            letterSpacing: 2.2,
            color: snap.badge.includes("RESTORED") || snap.badge.includes("SNAP") ? C.danger : C.pink,
          }}
        >
          ● {snap.badge}
        </div>
      )}
    </div>
  );
};

export const V009Hud: React.FC<{
  t: number;
  snap: (t: number) => GravityHudSnapshot;
  tags?: HudTagDef[];
  opacity?: number;
}> = ({ t, snap, tags = [], opacity = 1 }) => {
  const sNow = snap(t);

  const metrics: Metric[] = [
    {
      id: "grav",
      label: "SURFACE GRAVITY",
      unit: "m/s²",
      value: (tt) => snap(tt).gravity.toFixed(2),
      sub: (tt) => (snap(tt).gravity < 0.1 ? "WEIGHTLESSNESS ACTIVE" : "STANDARD EARTH 1.00 g"),
      hot: (tt) => snap(tt).gravity < 0.1 || snap(tt).simT >= 60,
    },
    {
      id: "press",
      label: "AIR PRESSURE",
      unit: "kPa",
      value: (tt) => snap(tt).pressureKpa.toFixed(1),
      sub: (tt) => {
        const p = snap(tt).pressureKpa;
        if (p > 96) return "SEA LEVEL · 100%";
        if (p > 52) return `${Math.round((p / 101.3) * 100)}% · EXPANDING UPWARD`;
        if (p > 34) return `${Math.round((p / 101.3) * 100)}% · EVEREST BASE CAMP`;
        return `${Math.round((p / 101.3) * 100)}% · ABOVE MT. EVEREST`;
      },
      hot: (tt) => snap(tt).pressureKpa <= 38,
    },
    {
      id: "eqalt",
      label: "EQUIV. ALTITUDE",
      unit: "m",
      value: (tt) => Math.round(snap(tt).eqAltM).toLocaleString("en-US"),
      sub: (tt) => {
        const a = snap(tt).eqAltM;
        if (a < 200) return "SEA LEVEL BREATHABLE";
        if (a < 3500) return "EARS POPPING · COOLING";
        if (a < 8848) return "SEVERE HYPOXIA ZONE";
        return "ABOVE MOUNT EVEREST (8,848 M)";
      },
      hot: (tt) => snap(tt).eqAltM >= 8848,
    },
    {
      id: "lift",
      label: "UNANCHORED LIFT",
      unit: "m",
      value: (tt) => snap(tt).liftM.toFixed(1),
      sub: () => "TANGENTIAL / ZERO-G DRIFT",
    },
    {
      id: "extra",
      label: sNow.extraLabel,
      unit: sNow.extraUnit,
      value: (tt) => snap(tt).extraVal,
      sub: (tt) => snap(tt).extraSub,
      hot: (tt) => Boolean(snap(tt).extraHot),
    },
  ];

  const activeTags = tags.filter((tg) => t >= tg.at && t <= tg.until);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      <MetricHud metrics={metrics} t={t} />
      <GravityMasterClock snap={sNow} opacity={opacity} />
      {/* Comparison milestone pills strictly in safe free zone (y >= 560, above bottom 150 px) */}
      <div
        style={{
          position: "absolute",
          top: HUD_FREE_TOP + 18,
          left: 48,
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        {activeTags.map((tg) => (
          <Tag key={tg.id} text={tg.text} sub={tg.sub} at={tg.at} tone={tg.tone ?? "cyan"} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Stylized 0.55 s intentional Live-Feed Switch between global Fred POVs:
 * Smooth cyan optical scan-ring + telemetry lock card (never an abrupt jump cut!).
 */
export const FeedSwitchOverlay: React.FC<{
  t: number;
  at: number;        // center timestamp of the switch (s)
  dur?: number;      // total duration (default 0.72 s with solid 0.28 s center lock for pixel-exact Act seams!)
  feedTitle: string; // e.g. "FRED-02 · WESTERN GHATS RAINFOREST"
  coords: string;    // e.g. "14.5°N · 74.3°E · ALT 420 M"
}> = ({ t, at, dur = 0.72, feedTitle, coords }) => {
  const half = dur / 2;
  const dt = Math.abs(t - at);
  if (dt > half) return null;
  const plateau = 0.14;
  const k = dt <= plateau ? 1.0 : Math.cos(((dt - plateau) / Math.max(0.01, half - plateau)) * (Math.PI / 2));
  const sweepY = ((t - (at - half)) / dur) * 100;

  return (
    <AbsoluteFill
      style={{
        background: `rgba(7, 22, 48, ${0.98 * k})`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      {/* Crisp cyan horizontal scan beam */}
      <div
        style={{
          position: "absolute",
          top: `${sweepY}%`,
          left: 0,
          right: 0,
          height: 4,
          background: C.cyanCore,
          boxShadow: glow(C.cyan, 1.4),
          opacity: k,
        }}
      />
      <div
        style={{
          padding: "20px 42px",
          borderRadius: 16,
          border: `2px solid ${C.cyan}`,
          background: "rgba(9, 28, 62, 0.92)",
          boxShadow: glow(C.cyan, 0.8),
          textAlign: "center",
          transform: `scale(${0.92 + 0.08 * k})`,
          opacity: k,
        }}
      >
        <div style={{ fontFamily: FONT.mono, fontSize: 14, letterSpacing: 3.5, color: C.cyan, marginBottom: 6 }}>
          SWITCHING GLOBAL POV FEED
        </div>
        <div style={{ fontFamily: FONT.title, fontSize: 30, letterSpacing: 2, color: C.text }}>
          {feedTitle}
        </div>
        <div style={{ fontFamily: FONT.mono, fontSize: 15, letterSpacing: 2, color: C.pink, marginTop: 6 }}>
          {coords}
        </div>
      </div>
    </AbsoluteFill>
  );
};
