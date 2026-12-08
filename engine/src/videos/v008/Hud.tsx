// LIVE HUD FOR AWKWARD SCALE 08 (Tornado Remake on Engine v4.9-5.0):
// Strictly respects safe areas: top-left & top-right metric columns, tags & mini-gauges at y >= 560,
// bottom 150 px completely empty, zero "Act N" labels, and NO burned-in subtitles (.srt exported instead).
import React from "react";
import { MetricHud, HUD_FREE_TOP, type Metric } from "../../kit/Metrics";
import { Tag } from "../../kit/Text";
import { C, FONT, glow } from "../../theme";
import {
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
  fill: number;
  hot?: boolean;
};

/** Top-center EF scale phase meter (zero "Act N" labels). */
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
      width: 540,
      background: "rgba(6,18,40,0.72)",
      border: `2px solid ${accent}55`,
      borderRadius: 16,
      padding: "12px 22px",
      backdropFilter: "blur(6px)",
      boxShadow: `0 0 28px ${accent}24`,
      opacity,
      pointerEvents: "none",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, marginBottom: 8 }}>
        <span style={{ fontFamily: FONT.body, fontWeight: 700, fontSize: 15, letterSpacing: 2.5, color: C.textDim, whiteSpace: "nowrap" }}>
          {chapter}
        </span>
        <span style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: 14, color: accent, letterSpacing: 1, whiteSpace: "nowrap" }}>
          {offScale ? "BEYOND OFFICIAL EF5" : "ENHANCED FUJITA SCALE"}
        </span>
      </div>
      <div style={{ position: "relative", height: 10, borderRadius: 99, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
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
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5, fontFamily: FONT.mono, fontSize: 12, color: C.textDim, opacity: 0.78 }}>
        <span>EF0</span>
        <span>EF2.5</span>
        <span style={{ color: offScale ? C.danger : C.text }}>EF5 MAX</span>
        <span>EF7.5</span>
        <span>EF10</span>
      </div>
    </div>
  );
};

export const V008Hud: React.FC<{
  t: number;
  chapter: string;
  snap: (t: number) => TornadoMetricsSnapshot;
  tags?: HudTagDef[];
  gauge?: (t: number) => MiniGaugeDef | null;
  opacity?: number;
}> = ({ t, chapter, snap, tags = [], gauge, opacity = 1 }) => {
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

  const gNow = gauge?.(t) ?? null;

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity }}>
      <MetricHud metrics={metrics} t={t} min={6} />
      <EfScaleBar ef={sNow.ef} chapter={chapter} />

      {/* Lower-left comparison tags strictly at y >= HUD_FREE_TOP (560) */}
      <div style={{ position: "absolute", left: 50, top: HUD_FREE_TOP, display: "flex", flexDirection: "column", gap: 12 }}>
        {tags
          .filter((tg) => t >= tg.at - 0.05 && t <= tg.until + 0.35)
          .map((tg) => (
            <Tag key={tg.id} text={tg.text} sub={tg.sub} at={tg.at} until={tg.until} tone={tg.tone} />
          ))}
      </div>

      {/* Lower-right contextual mini-gauge strictly at y >= 560 */}
      {gNow && (
        <div style={{
          position: "absolute",
          right: 50,
          top: HUD_FREE_TOP,
          width: 390,
          background: "rgba(6,18,40,0.74)",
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
    </div>
  );
};
