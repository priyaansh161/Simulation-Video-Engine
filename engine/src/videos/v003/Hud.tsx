// Standard Engine v3 HUD overlay for awkward-scale-03:
//  - Top-left & top-right MetricHud columns (always 4-6 active metrics)
//  - Benchmark Tags at top: HUD_FREE_TOP (560 px)
//  - Captions above PLAYER_SAFE_BOTTOM (bottom 150 px strictly empty)
import React from "react";
import { HUD_FREE_TOP, MetricHud, PLAYER_SAFE_BOTTOM, type Metric } from "../../kit/Metrics";
import { Tag } from "../../kit/Text";
import { C, FONT, glow } from "../../theme";
import {
  G0,
  HUMAN_MASS,
  SIM_START_S,
  adiabaticTempC,
  escapeVelKms,
  gravTimeDilationSPerYr,
  hillSphereMkm,
  kStepped,
  marianaGpa,
  maxMountainM,
  moonPerigeeKm,
  oceanDropM,
  rocheFluidKm,
  scaleHeightM,
  tickIndex,
  tickPulse,
} from "./physics";
import { captionAt } from "./voice";

type Phase = "cold" | "street" | "ocean" | "earth" | "moon" | "solar" | "callback";

function buildMetrics(phase: Phase, tVideo: number): Metric[] {
  const k = kStepped(tVideo);
  const pulse = tickPulse(tVideo) > 0.35;
  const hotSun = k >= 27.9;
  const gMs2 = k * G0;

  const subG = () => {
    if (k >= 27.9) return "274.0 m/s² · SUN SURFACE GRAVITY";
    if (k >= 2.5 && k < 2.75) return `${gMs2.toFixed(1)} m/s² · ≈ JUPITER`;
    const tk = tickIndex(tVideo);
    return tk >= 0 ? `${gMs2.toFixed(1)} m/s² · TICK ${tk} / 108` : `${gMs2.toFixed(1)} m/s² · NORMAL EARTH`;
  };

  const base: Metric[] = [
    {
      id: "grav",
      label: "EARTH GRAVITY",
      unit: "g",
      value: () => (k >= 27.9 && phase === "cold" ? "27.94" : k.toFixed(2)),
      sub: subG,
      hot: () => hotSun || pulse,
    },
  ];

  if (phase === "street" || phase === "callback") {
    return [
      ...base,
      {
        id: "weight",
        label: "75 KG PERSON FEELS",
        unit: "kg",
        value: () => Math.round(HUMAN_MASS * k).toLocaleString("en-US"),
        sub: () => (k >= 4 ? "BLACKOUT / PINNED FLAT" : k >= 2 ? "DROP TO KNEES" : k >= 1.5 ? "HEAVY LUGGAGE" : "NORMAL WEIGHT"),
        hot: () => k >= 4,
      },
      {
        id: "atm",
        label: "AIR PRESSURE",
        unit: "atm",
        value: () => k.toFixed(1),
        sub: () => (k >= 2 ? `≈ ${Math.round((k - 1) * 10)} m UNDERWATER` : "SEA LEVEL"),
        hot: () => k >= 4,
      },
      {
        id: "temp",
        label: "COMPRESSED AIR",
        unit: "°C",
        value: () => Math.round(adiabaticTempC(k)).toString(),
        sub: () => (k >= 5 ? "OVEN HEAT" : k >= 2.5 ? "BOILING POINT" : "RISING WITH PRESSURE"),
        hot: () => k >= 5,
      },
      {
        id: "bird",
        label: "FLIGHT POWER NEEDED",
        unit: "×",
        value: () => k.toFixed(1),
        sub: () => (k >= 2 ? "THICK AIR HELPS" : "STRAINING"),
      },
    ];
  }

  if (phase === "ocean") {
    return [
      ...base,
      {
        id: "mariana",
        label: "MARIANA TRENCH",
        unit: "GPa",
        value: () => marianaGpa(k).toFixed(2),
        sub: () => (marianaGpa(k) >= 1.0 ? "EXOTIC ICE VI FLOOR!" : "CRUSHING ABYSS"),
        hot: () => marianaGpa(k) >= 1.0,
      },
      {
        id: "sealevel",
        label: "SEA LEVEL DROP",
        unit: "m",
        value: () => `-${Math.round(oceanDropM(k))}`,
        sub: () => "SEAWATER COMPRESSION",
      },
      {
        id: "wave",
        label: "WAVE SPEED",
        unit: "×",
        value: () => Math.sqrt(k).toFixed(2),
        sub: () => "FLATTER, FASTER WAVES",
      },
      {
        id: "temp",
        label: "COMPRESSED AIR",
        unit: "°C",
        value: () => Math.round(adiabaticTempC(k)).toString(),
        sub: () => (adiabaticTempC(k) >= 233 ? "PAPER IGNITES (233°C)" : "SCORCHING"),
        hot: () => adiabaticTempC(k) >= 233,
      },
      {
        id: "weight",
        label: "75 KG PERSON FEELS",
        unit: "kg",
        value: () => Math.round(HUMAN_MASS * k).toLocaleString("en-US"),
      },
    ];
  }

  if (phase === "earth") {
    return [
      ...base,
      {
        id: "mass",
        label: "EFFECTIVE EARTH MASS",
        unit: "M⊕",
        value: () => k.toFixed(1),
        sub: () => (k >= 17.15 ? "> NEPTUNE (17.1 M⊕)" : k >= 14.54 ? "> URANUS (14.5 M⊕)" : "SUPER-EARTH"),
        hot: () => k >= 14.5,
      },
      {
        id: "mtn",
        label: "MAX MOUNTAIN HEIGHT",
        unit: "m",
        value: () => Math.round(maxMountainM(k)).toLocaleString("en-US"),
        sub: () => "EVEREST (8,849 m) SLUMPS",
        hot: () => true,
      },
      {
        id: "hatm",
        label: "SKY SCALE HEIGHT",
        unit: "m",
        value: () => Math.round(scaleHeightM(k)).toLocaleString("en-US"),
        sub: () => "COLD-AIR ESTIMATE · WAS 8,500 m",
      },
      {
        id: "vesc",
        label: "ESCAPE VELOCITY",
        unit: "km/s",
        value: () => escapeVelKms(k).toFixed(1),
        sub: () => "WAS 11.2 km/s AT 1 g",
      },
    ];
  }

  if (phase === "moon") {
    return [
      ...base,
      {
        id: "perigee",
        label: "MOON PERIGEE",
        unit: "km",
        value: () => Math.round(moonPerigeeKm(k)).toLocaleString("en-US"),
        sub: () => "WAS 384,400 km",
        hot: () => true,
      },
      {
        id: "roche",
        label: "EARTH ROCHE LIMIT",
        unit: "km",
        value: () => Math.round(rocheFluidKm(k)).toLocaleString("en-US"),
        sub: () => "SHATTER ZONE",
        hot: () => k >= 21.5,
      },
      {
        id: "hill",
        label: "HILL SPHERE RADIUS",
        unit: "M km",
        value: () => hillSphereMkm(k).toFixed(2),
        sub: () => "WAS 1.50 M km",
      },
      {
        id: "vesc",
        label: "ESCAPE VELOCITY",
        unit: "km/s",
        value: () => escapeVelKms(k).toFixed(1),
      },
    ];
  }

  // cold or solar
  return [
    ...base,
    {
      id: "mass",
      label: "EFFECTIVE EARTH MASS",
      unit: "M⊕",
      value: () => k.toFixed(1),
      sub: () => (k >= 27.9 ? "1.9× URANUS · 0.0084% SUN" : "INNER SYSTEM HEAVYWEIGHT"),
      hot: () => k >= 27.9,
    },
    {
      id: "vesc",
      label: "ESCAPE VELOCITY",
      unit: "km/s",
      value: () => escapeVelKms(k).toFixed(1),
      sub: () => (k >= 27.9 ? "≈ JUPITER (59.5 km/s)" : "NO ROCKET ESCAPES"),
      hot: () => k >= 27.9,
    },
    {
      id: "temp",
      label: "COMPRESSED AIR",
      unit: "°C",
      value: () => Math.round(adiabaticTempC(k)).toString(),
      sub: () => "HOTTER THAN VENUS (465°C)",
      hot: () => adiabaticTempC(k) >= 465,
    },
    {
      id: "floor",
      label: "MARIANA FLOOR",
      unit: "GPa",
      value: () => marianaGpa(k).toFixed(2),
      sub: () => (marianaGpa(k) >= 2.2 ? "EXOTIC ICE VII" : "ICE VI"),
      hot: () => true,
    },
    {
      id: "clock",
      label: "TIME DILATION",
      unit: "s/yr",
      value: () => `-${gravTimeDilationSPerYr(k).toFixed(2)}`,
      sub: () => "SLOWER THAN DEEP SPACE",
    },
  ];
}

export const V003Hud: React.FC<{
  tVideo: number;
  actT: number;
  phase: Phase;
  tag?: { text: string; sub?: string; tone?: "cyan" | "pink" | "danger"; at: number; until?: number };
  topBanner?: { text: string; tone?: "cyan" | "danger" };
}> = ({ tVideo, actT, phase, tag, topBanner }) => {
  const metrics = buildMetrics(phase, tVideo);
  const cap = captionAt(tVideo);
  const pulse = tickPulse(tVideo);

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <MetricHud metrics={metrics} t={actT} min={4} />

      {/* Optional top-centre banner (kept compact so it never touches the top-left/top-right MetricHud cards) */}
      {topBanner && (
        <div style={{ position: "absolute", left: 480, right: 480, top: 44, display: "flex", justifyContent: "center" }}>
          <div
            style={{
              background: topBanner.tone === "danger" ? "rgba(255,90,110,0.24)" : "rgba(6,18,40,0.76)",
              border: `2px solid ${topBanner.tone === "danger" ? C.danger : C.cyan}`,
              borderRadius: 999,
              padding: "8px 22px",
              fontFamily: FONT.title,
              fontSize: 19,
              letterSpacing: 2,
              whiteSpace: "nowrap",
              color: topBanner.tone === "danger" ? C.danger : C.cyanCore,
              boxShadow: glow(topBanner.tone === "danger" ? C.danger : C.cyan, 0.55),
            }}
          >
            {topBanner.text}
          </div>
        </div>
      )}

      {/* Subtle top-centre arithmetic progression bar during active simulation */}
      {!topBanner && tVideo >= SIM_START_S && tVideo <= 488 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 44, display: "flex", justifyContent: "center" }}>
          <div
            style={{
              background: "rgba(6,18,40,0.62)",
              border: `2px solid ${pulse > 0.2 ? C.danger : `${C.cyan}44`}`,
              borderRadius: 999,
              padding: "8px 24px",
              fontFamily: FONT.mono,
              fontWeight: 700,
              fontSize: 20,
              letterSpacing: 2,
              color: pulse > 0.2 ? C.danger : C.text,
              boxShadow: pulse > 0.2 ? glow(C.danger, 0.7) : "none",
            }}
          >
            +0.25 g EVERY 4 s · TARGET: 27.94 g (SUN)
          </div>
        </div>
      )}

      {/* Tags below the HUD columns (y >= HUD_FREE_TOP = 560 px) */}
      {tag && (
        <div style={{ position: "absolute", left: 50, top: HUD_FREE_TOP }}>
          <Tag text={tag.text} sub={tag.sub} at={tag.at} until={tag.until} tone={tag.tone ?? "cyan"} />
        </div>
      )}

      {/* Caption bar strictly above the bottom 150 px YouTube player bar safe zone */}
      {cap && (
        <div style={{ position: "absolute", left: 160, right: 160, bottom: PLAYER_SAFE_BOTTOM + 24, display: "flex", justifyContent: "center" }}>
          <div
            style={{
              background: "rgba(6,18,40,0.72)",
              border: `2px solid ${C.cyan}44`,
              borderRadius: 18,
              padding: "12px 30px",
              fontFamily: FONT.body,
              fontWeight: 700,
              fontSize: 30,
              lineHeight: 1.25,
              textAlign: "center",
              color: C.text,
              textShadow: "0 2px 8px rgba(0,0,0,0.6)",
            }}
          >
            {cap}
          </div>
        </div>
      )}
    </div>
  );
};
