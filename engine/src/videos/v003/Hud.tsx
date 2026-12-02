// LIVE HUD, INFOGRAPHICS & WORD-SYNCED CAPTIONS FOR AWKWARD SCALE 03 (The Black Hole Experience):
// Strictly respects safe areas: top-left & top-right metric columns, tags/gauges at y >= 560,
// word-highlighted captions strictly above bottom 150 px, bottom 150 px empty (YouTube player bar).
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { MetricHud, HUD_FREE_TOP, PLAYER_SAFE_BOTTOM, type Metric } from "../../kit/Metrics";
import { Tag } from "../../kit/Text";
import { C, FONT, glow } from "../../theme";
import type { LinePlacement } from "../../lib/pacing";
import {
  VO_TRACKS,
  fmtG,
  fmtHorizon,
  fmtMass,
  fmtTemp,
  fmtUsd,
  type BlackHoleMetricsSnapshot,
} from "./data";

export type HudTagDef = {
  id: string;
  text: string;
  sub?: string;
  at: number;
  until: number;
  tone?: "cyan" | "pink" | "danger";
};

export type MiniGaugeDef = {
  title: string;
  leftLabel: string;
  rightLabel: string;
  fill: number;
  hot?: boolean;
};

function activeCaption(lines: LinePlacement[], t: number): { words: string[]; activeIdx: number } | null {
  const line = lines.find((l) => t >= l.start - 0.05 && t <= l.end + 0.18);
  if (!line) return null;
  const track = VO_TRACKS[line.id];
  if (!track?.words?.length) return null;
  const lt = t - line.start;
  let wi = 0;
  for (let i = 0; i < track.words.length; i++) {
    if (lt >= track.words[i].start - 0.03) wi = i;
  }
  const CHUNK = 7;
  const chunkIdx = Math.floor(wi / CHUNK);
  const start = chunkIdx * CHUNK;
  const slice = track.words.slice(start, start + CHUNK);
  return {
    words: slice.map((w) => w.w),
    activeIdx: wi - start,
  };
}

const BlackHoleScaleBar: React.FC<{ progress: number; chapter: string; hot?: boolean; opacity?: number }> = ({
  progress, chapter, hot = false, opacity = 1,
}) => {
  const pct = Math.min(100, Math.max(0, progress * 100));
  const accent = hot ? C.danger : C.cyan;
  return (
    <div style={{
      position: "absolute",
      top: 44,
      left: "50%",
      transform: "translateX(-50%)",
      width: 500,
      background: "rgba(6,18,40,0.68)",
      border: `2px solid ${accent}55`,
      borderRadius: 16,
      padding: "12px 22px",
      backdropFilter: "blur(6px)",
      boxShadow: `0 0 28px ${accent}24`,
      opacity,
      pointerEvents: "none",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <span style={{ fontFamily: FONT.body, fontWeight: 700, fontSize: 15, letterSpacing: 3, color: C.textDim }}>
          {chapter}
        </span>
        <span style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: 15, color: accent, letterSpacing: 1 }}>
          SCHWARZSCHILD SCALE
        </span>
      </div>
      <div style={{ position: "relative", height: 10, borderRadius: 99, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
        <div style={{
          width: `${pct}%`,
          height: "100%",
          borderRadius: 99,
          background: hot
            ? `linear-gradient(90deg, ${C.cyan}, #ffaa33 55%, ${C.danger})`
            : `linear-gradient(90deg, #4ec9ff, ${C.cyanCore})`,
          boxShadow: glow(accent, 0.7),
        }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5, fontFamily: FONT.mono, fontSize: 11, color: C.textDim, opacity: 0.78 }}>
        <span>STREET</span>
        <span>DOWNTOWN</span>
        <span>CRUST</span>
        <span style={{ color: hot ? C.danger : C.text }}>1 COIN (M⊕)</span>
        <span>SOLAR SYS</span>
      </div>
    </div>
  );
};

export const V003Hud: React.FC<{
  t: number;
  chapter: string;
  snap: (t: number) => BlackHoleMetricsSnapshot;
  lines: LinePlacement[];
  tags?: HudTagDef[];
  gauge?: (t: number) => MiniGaugeDef | null;
  opacity?: number;
}> = ({ t, chapter, snap, lines, tags = [], gauge, opacity = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sNow = snap(t);
  const hNow = fmtHorizon(sNow.dsMeters);
  const gNowFmt = fmtG(sNow.gPull);
  const mNow = fmtMass(sNow.massKg);
  const tNow = fmtTemp(sNow.tempC);
  const coinHot = sNow.dsMeters >= 0.017;

  const metrics: Metric[] = [
    {
      id: "horizon",
      label: "EVENT HORIZON",
      unit: hNow.unit,
      value: (tt) => fmtHorizon(snap(tt).dsMeters).val,
      sub: (tt) => {
        const ds = snap(tt).dsMeters;
        if (ds >= 1.496e11 * 10) return "SWALLOWS NEPTUNE ORBIT";
        if (ds >= 1e9) return "= SUN DIAMETER (1.39M km)";
        if (ds >= 5000) return "CITY-WIDE (1 SOLAR MASS)";
        if (ds >= 5) return "CITY-BUS WIDE (1 JUPITER)";
        if (ds >= 0.021) return "= 1 INDIAN ₹1 COIN (22 mm)";
        if (ds >= 0.017) return "= 1 EARTH MASS (17.7 mm)";
        if (ds >= 2e-4) return "GRAIN OF SAND (1 MOON)";
        if (ds >= 1e-8) return "SMALLER THAN A VIRUS";
        return "SUBATOMIC CORE · r_s = 2GM/c²";
      },
      hot: (tt) => snap(tt).dsMeters >= 0.017,
    },
    {
      id: "grav",
      label: "GRAVITY PULL",
      unit: gNowFmt.unit,
      value: (tt) => fmtG(snap(tt).gPull).val,
      sub: (tt) => snap(tt).gaugeLabel,
      hot: (tt) => snap(tt).gPull >= 500,
    },
    {
      id: "dmg",
      label: "PUBLIC PROPERTY DAMAGE",
      value: (tt) => fmtUsd(snap(tt).damageUsd),
      sub: () => "PUBLIC INFRASTRUCTURE ONLY",
      hot: (tt) => snap(tt).damageUsd >= 1e9,
    },
    {
      id: "richter",
      label: "EARTHQUAKE EQUIV.",
      unit: "RICHTER",
      value: (tt) => `M ${snap(tt).richter.toFixed(1)}`,
      sub: () => "GRAVITATIONAL ENERGY",
      hot: (tt) => snap(tt).richter >= 8.0,
    },
    {
      id: "mass",
      label: "SINGULARITY MASS",
      unit: mNow.unit,
      value: (tt) => fmtMass(snap(tt).massKg).val,
      sub: (tt) => fmtMass(snap(tt).massKg).sub,
      hot: (tt) => snap(tt).massKg >= 5e24,
    },
    {
      id: "temp",
      label: "ACCRETION TEMP",
      unit: tNow.unit,
      value: (tt) => fmtTemp(snap(tt).tempC).val,
      sub: (tt) => {
        const sn = snap(tt);
        if (sn.hawkingNote) return sn.hawkingNote;
        if (sn.tempC >= 15_000_000) return "> CORE OF THE SUN (15M °C)";
        if (sn.tempC >= 5500) return "> SURFACE OF THE SUN";
        if (sn.tempC >= 1500) return "> MOLTEN STEEL (1,500 °C)";
        return "DISK FRICTION HEATING";
      },
      hot: (tt) => snap(tt).tempC >= 1500,
    },
  ];

  const cap = activeCaption(lines, t);
  const gCard = gauge?.(t) ?? null;

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity }}>
      <MetricHud metrics={metrics} t={t} min={6} />
      <BlackHoleScaleBar progress={sNow.scaleProgress} chapter={chapter} hot={coinHot} />

      {/* Lower-left comparison tags strictly at y >= HUD_FREE_TOP (560) */}
      <div style={{ position: "absolute", left: 50, top: HUD_FREE_TOP, display: "flex", flexDirection: "column", gap: 12 }}>
        {tags
          .filter((tg) => t >= tg.at - 0.05 && t <= tg.until + 0.4)
          .map((tg) => (
            <Tag key={tg.id} text={tg.text} sub={tg.sub} at={tg.at} until={tg.until} tone={tg.tone} />
          ))}
      </div>

      {/* Lower-right contextual mini-gauge at y >= 560 */}
      {gCard && (
        <div style={{
          position: "absolute",
          right: 50,
          top: HUD_FREE_TOP,
          width: 390,
          background: "rgba(6,18,40,0.74)",
          border: `2px solid ${(gCard.hot ? C.danger : C.cyan)}66`,
          borderRadius: 16,
          padding: "14px 20px",
          backdropFilter: "blur(6px)",
        }}>
          <div style={{ fontFamily: FONT.body, fontWeight: 700, fontSize: 14, letterSpacing: 3, color: gCard.hot ? C.danger : C.cyan }}>
            {gCard.title}
          </div>
          <div style={{ height: 12, borderRadius: 99, background: "rgba(255,255,255,0.14)", marginTop: 10, overflow: "hidden" }}>
            <div style={{
              width: `${Math.round(Math.min(1, Math.max(0, gCard.fill)) * 100)}%`,
              height: "100%",
              borderRadius: 99,
              background: gCard.hot ? C.danger : C.cyanCore,
              boxShadow: glow(gCard.hot ? C.danger : C.cyan, 0.7),
            }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontFamily: FONT.mono, fontSize: 15, color: C.textDim }}>
            <span>{gCard.leftLabel}</span>
            <span style={{ color: C.text, fontWeight: 700 }}>{gCard.rightLabel}</span>
          </div>
        </div>
      )}

      {/* Word-highlighted captions strictly above PLAYER_SAFE_BOTTOM (150 px) */}
      {cap && (
        <div style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: PLAYER_SAFE_BOTTOM + 24,
          display: "flex",
          justifyContent: "center",
        }}>
          <div style={{
            background: "rgba(6,18,40,0.74)",
            border: `2px solid ${C.cyan}44`,
            borderRadius: 18,
            padding: "12px 32px",
            backdropFilter: "blur(6px)",
            maxWidth: 1260,
            textAlign: "center",
            opacity: interpolate(frame, [0, fps * 0.2], [0, 1], { extrapolateRight: "clamp" }),
          }}>
            {cap.words.map((w, i) => (
              <span
                key={`${i}-${w}`}
                style={{
                  fontFamily: FONT.body,
                  fontWeight: 800,
                  fontSize: 34,
                  marginRight: i < cap.words.length - 1 ? 12 : 0,
                  color: i === cap.activeIdx ? C.cyanCore : C.text,
                  textShadow: i === cap.activeIdx ? glow(C.cyan, 0.75) : "0 2px 6px rgba(0,0,0,0.7)",
                }}
              >
                {w}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
