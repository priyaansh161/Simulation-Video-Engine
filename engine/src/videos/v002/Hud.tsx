// LIVE HUD, INFOGRAPHICS & WORD-SYNCED CAPTIONS FOR AWKWARD SCALE 02:
// Respects CLAUDE.md safe areas: top-left & top-right metric columns, tags/infographics at y >= 560,
// synced caption pill above the bottom 150 px, bottom 150 px strictly empty (YouTube player bar).
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { MetricHud, HUD_FREE_TOP, PLAYER_SAFE_BOTTOM, type Metric } from "../../kit/Metrics";
import { Tag } from "../../kit/Text";
import { C, FONT, glow } from "../../theme";
import type { LinePlacement } from "../../lib/pacing";
import {
  VO_TRACKS,
  fmtUsd,
  fmtWidth,
  fmtWind,
  type TornadoMetricsSnapshot,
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
  /** 0..1 progress bar fill */
  fill: number;
  hot?: boolean;
};

/** Chunk a spoken line's word timestamps into clean 6–8 word caption windows synced to the exact millisecond. */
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

/** Sleek top-center EF scale phase meter showing decimal progress from EF 0.0 -> EF 10.0. */
const EfScaleBar: React.FC<{ ef: number; chapter: string; opacity?: number }> = ({ ef, chapter, opacity = 1 }) => {
  const pct = Math.min(100, Math.max(0, (ef / 10) * 100));
  const offScale = ef > 5.0;
  const accent = offScale ? C.danger : C.cyan;
  return (
    <div style={{
      position: "absolute",
      top: 44,
      left: "50%",
      transform: "translateX(-50%)",
      width: 490,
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
        <span style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: 16, color: accent, letterSpacing: 1 }}>
          {offScale ? "BEYOND OFFICIAL EF5" : "ENHANCED FUJITA SCALE"}
        </span>
      </div>
      <div style={{ position: "relative", height: 10, borderRadius: 99, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
        {/* Official EF5 ceiling marker at 50% */}
        <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 2, background: "#ffffff66", zIndex: 2 }} />
        <div style={{
          width: `${pct}%`,
          height: "100%",
          borderRadius: 99,
          background: offScale
            ? `linear-gradient(90deg, ${C.cyan}, #ffaa33 50%, ${C.danger})`
            : `linear-gradient(90deg, #4ec9ff, ${C.cyanCore})`,
          boxShadow: glow(accent, 0.7),
        }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5, fontFamily: FONT.mono, fontSize: 12, color: C.textDim, opacity: 0.75 }}>
        <span>EF0</span>
        <span>EF2.5</span>
        <span style={{ color: offScale ? C.danger : C.text }}>EF5 MAX</span>
        <span>EF7.5</span>
        <span>EF10</span>
      </div>
    </div>
  );
};

export const V002Hud: React.FC<{
  t: number;
  chapter: string;
  snap: (t: number) => TornadoMetricsSnapshot;
  lines: LinePlacement[];
  tags?: HudTagDef[];
  gauge?: (t: number) => MiniGaugeDef | null;
  opacity?: number;
}> = ({ t, chapter, snap, lines, tags = [], gauge, opacity = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sNow = snap(t);
  const wNow = fmtWind(sNow.windKmh);
  const wdNow = fmtWidth(sNow.widthM);
  const offScale = sNow.ef > 5.0;

  const metrics: Metric[] = [
    {
      id: "ef",
      label: "TORNADO SCALE",
      unit: offScale ? "OFF SCALE" : undefined,
      value: (tt) => `EF ${snap(tt).ef.toFixed(1)}`,
      sub: (tt) => {
        const ef = snap(tt).ef;
        if (ef < 1) return "LIGHT TO MODERATE GUST";
        if (ef < 2) return "ROOFS & STREET PROPS FAIL";
        if (ef < 3) return "VEHICLES LIFT · WALLS PEEL";
        if (ef < 4) return "SEVERE STRUCTURAL COLLAPSE";
        if (ef <= 5) return "CATASTROPHIC · EF5 CEILING";
        if (ef < 7) return "HYPOTHETICAL · MULTI-VORTEX";
        if (ef < 8.5) return "SUPERSONIC HYPER-VORTEX";
        return "PLANETARY ATMOSPHERE STRIP";
      },
      hot: (tt) => snap(tt).ef >= 5.0,
    },
    {
      id: "wind",
      label: "WIND SPEED",
      unit: wNow.unit,
      value: (tt) => fmtWind(snap(tt).windKmh).val,
      sub: (tt) => {
        const sn = snap(tt);
        return sn.mach >= 1 ? `${Math.round(sn.windKmh).toLocaleString("en-US")} km/h` : `MACH ${sn.mach.toFixed(2)}`;
      },
      hot: (tt) => snap(tt).mach >= 1.0,
    },
    {
      id: "dmg",
      label: "PROPERTY DAMAGE",
      value: (tt) => fmtUsd(snap(tt).damageUsd),
      sub: () => "PUBLIC INFRASTRUCTURE ONLY",
      hot: (tt) => snap(tt).damageUsd >= 1e9,
    },
    {
      id: "richter",
      label: "EARTHQUAKE EQUIV.",
      unit: "RICHTER",
      value: (tt) => `M ${snap(tt).richter.toFixed(1)}`,
      sub: () => "VORTEX KINETIC ENERGY",
      hot: (tt) => snap(tt).richter >= 7.0,
    },
    {
      id: "width",
      label: "FUNNEL WIDTH",
      unit: wdNow.unit,
      value: (tt) => fmtWidth(snap(tt).widthM).val,
      sub: (tt) => {
        const wm = snap(tt).widthM;
        if (wm >= 16350000) return "> JUPITER GREAT RED SPOT";
        if (wm >= 12742000) return "> EARTH DIAMETER";
        if (wm >= 4200) return "> EL RENO RECORD (4.2 KM)";
        return "CORE DEBRIS DIAMETER";
      },
    },
    {
      id: "env",
      label: sNow.showTemp ? "FRICTION CORE TEMP" : "CORE AIR PRESSURE",
      unit: sNow.showTemp ? "°C" : "hPa",
      value: (tt) => {
        const sn = snap(tt);
        return sn.showTemp
          ? Math.round(sn.tempC).toLocaleString("en-US")
          : Math.round(sn.pCoreHpa).toLocaleString("en-US");
      },
      sub: (tt) => {
        const sn = snap(tt);
        if (sn.showTemp) return sn.tempC >= 5500 ? "> SURFACE OF THE SUN" : sn.tempC >= 460 ? "≈ VENUS SURFACE (465 °C)" : "AERODYNAMIC HEATING";
        if (sn.pCoreHpa <= 337) return "< EVEREST SUMMIT (337 hPa)";
        if (sn.pCoreHpa <= 870) return "< TYPHOON TIP RECORD";
        return "SEA LEVEL: 1,013 hPa";
      },
      hot: (tt) => {
        const sn = snap(tt);
        return sn.showTemp ? sn.tempC >= 400 : sn.pCoreHpa <= 870;
      },
    },
  ];

  const cap = activeCaption(lines, t);
  const gNow = gauge?.(t) ?? null;

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity }}>
      <MetricHud metrics={metrics} t={t} min={6} />
      <EfScaleBar ef={sNow.ef} chapter={chapter} />

      {/* Milestone comparison tags below the top-left HUD column (y >= HUD_FREE_TOP = 560) — filter expired tags so active tags never drift down! */}
      <div style={{ position: "absolute", left: 50, top: HUD_FREE_TOP, display: "flex", flexDirection: "column", gap: 12 }}>
        {tags
          .filter((tg) => t >= tg.at - 0.05 && t <= tg.until + 0.4)
          .map((tg) => (
            <Tag key={tg.id} text={tg.text} sub={tg.sub} at={tg.at} until={tg.until} tone={tg.tone} />
          ))}
      </div>

      {/* Contextual mini-infographic card on lower-right safe band (y >= 560, above bottom 150 px) */}
      {gNow && (
        <div style={{
          position: "absolute",
          right: 50,
          top: HUD_FREE_TOP,
          width: 380,
          background: "rgba(6,18,40,0.72)",
          border: `2px solid ${(gNow.hot ? C.danger : C.cyan)}66`,
          borderRadius: 16,
          padding: "14px 20px",
          backdropFilter: "blur(6px)",
        }}>
          <div style={{ fontFamily: FONT.body, fontWeight: 700, fontSize: 14, letterSpacing: 3, color: gNow.hot ? C.danger : C.cyan }}>
            {gNow.title}
          </div>
          <div style={{ height: 12, borderRadius: 99, background: "rgba(255,255,255,0.14)", marginTop: 10, overflow: "hidden" }}>
            <div style={{
              width: `${Math.round(Math.min(1, Math.max(0, gNow.fill)) * 100)}%`,
              height: "100%",
              borderRadius: 99,
              background: gNow.hot ? C.danger : C.cyanCore,
              boxShadow: glow(gNow.hot ? C.danger : C.cyan, 0.7),
            }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontFamily: FONT.mono, fontSize: 15, color: C.textDim }}>
            <span>{gNow.leftLabel}</span>
            <span style={{ color: C.text, fontWeight: 700 }}>{gNow.rightLabel}</span>
          </div>
        </div>
      )}

      {/* Word-synced live caption pill strictly above PLAYER_SAFE_BOTTOM (150 px) */}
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
