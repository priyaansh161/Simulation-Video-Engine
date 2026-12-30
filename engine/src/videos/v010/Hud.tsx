// V010 v2 HUD (owner pick 2026-12-10, "option 2"): one clean block, top-left only.
//   PUNCH 7                      <- small label
//   100 MJ                       <- big energy, counts up on each hit
//   FIST SPEED   Mach 24.2       <- smaller rows, count up too
//   BLAST RADIUS 13 m
// Right side of the frame stays clear. Numbers come from numbers.json (single source of truth).
import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "../../theme";
import numbersData from "../../../../videos/10-Punch-32-Was-Four-Times-Stronger-Than-Earth/numbers.json";

export type PunchRecord = (typeof numbersData.punches)[number];

export const PUNCHES: PunchRecord[] = numbersData.punches;

export function getPunch(n: number): PunchRecord {
  const idx = Math.max(0, Math.min(PUNCHES.length - 1, Math.round(n) - 1));
  return PUNCHES[idx];
}

const COUNT_UP_S = 0.55;
const easeOut = (u: number) => 1 - Math.pow(1 - u, 3);

const SI = ["", "k", "M", "G", "T", "P", "E", "Z", "Y", "R", "Q"];
function fmtJoules(j: number): string {
  if (j < 1) return "0 J";
  let e = Math.floor(Math.log10(j) / 3);
  e = Math.max(0, Math.min(SI.length - 1, e));
  const v = j / Math.pow(1000, e);
  const s = v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(0) : v.toFixed(1).replace(/\.0$/, "");
  return `${s} ${SI[e]}J`;
}

function fmtMeters(m: number): string {
  if (m < 1) return `${m.toFixed(1)} m`;
  if (m < 1000) return `${m.toFixed(0)} m`;
  const km = m / 1000;
  return km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km).toLocaleString("en-US")} km`;
}

/** Speed from beta (fraction of light speed). Below 0.1c reads as km/h or Mach; above, as % of c. */
function fmtSpeed(beta: number): string {
  const vms = beta * 299_792_458;
  const mach = vms / 343;
  if (mach < 1) return `${Math.round(vms * 3.6)} km/h`;
  if (beta < 0.01) return `Mach ${mach < 100 ? mach.toFixed(1) : Math.round(mach).toLocaleString("en-US")}`;
  const pct = beta * 100;
  if (pct < 99.9) return `${pct.toFixed(1)}% light speed`;
  return "99.99…% light speed";
}

/** Log-scale interpolation (each punch is ×10, so a linear count-up would sit at the old value). */
const logLerp = (a: number, b: number, u: number) =>
  a <= 0 ? b * u : Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * u);

export const V010Hud: React.FC<{
  /** Active punch number 1..32 (0 = before the first punch: HUD hidden). */
  punchNum: number;
  /** Seconds since this punch landed; drives the count-up and the hit flash. Omit = settled. */
  sinceHit?: number;
  /** Kept for older call sites; unused in v2. */
  accent?: string;
  accentColor?: string;
  opacity?: number;
}> = ({ punchNum, sinceHit = 99, opacity = 1 }) => {
  if (opacity <= 0.01 || punchNum <= 0) return null;
  const p = getPunch(punchNum);
  const prev = punchNum > 1 ? getPunch(punchNum - 1) : null;
  const u = easeOut(Math.max(0, Math.min(1, sinceHit / COUNT_UP_S)));
  const counting = u < 1;

  const energy = counting ? fmtJoules(logLerp(prev?.energy_j ?? 0, p.energy_j, u)) : p.energy_si;
  const beta = counting ? logLerp(prev?.speed.beta ?? 0, p.speed.beta, u) : p.speed.beta;
  const blast = counting ? logLerp(prev?.blast_radius_m ?? 0, p.blast_radius_m, u) : p.blast_radius_m;
  const flash = sinceHit >= 0 && sinceHit < 0.7 ? 1 - sinceHit / 0.7 : 0;
  const energyColor = `rgb(255, ${Math.round(255 - 120 * flash)}, ${Math.round(255 - 150 * flash)})`;

  const shadow = "0 2px 10px rgba(0, 0, 0, 0.72), 0 1px 2px rgba(0, 0, 0, 0.9)";
  const row = (label: string, value: string) => (
    <div style={{ display: "flex", gap: 14, alignItems: "baseline", marginTop: 3 }}>
      <span style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: 15, letterSpacing: 1.4, color: "rgba(200, 228, 255, 0.85)", width: 132 }}>
        {label}
      </span>
      <span style={{ fontFamily: FONT.body, fontWeight: 700, fontSize: 24, color: "#ffffff", fontVariantNumeric: "tabular-nums" }}>
        {value}
      </span>
    </div>
  );

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      <div
        style={{
          position: "absolute",
          top: 38,
          left: 48,
          padding: "12px 20px 14px",
          borderRadius: 12,
          background: "rgba(8, 16, 30, 0.38)",
          backdropFilter: "blur(4px)",
          textShadow: shadow,
          minWidth: 300,
        }}
      >
        <div style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: 17, letterSpacing: 2, color: "rgba(200, 228, 255, 0.9)" }}>
          PUNCH {p.punch}
        </div>
        <div
          style={{
            fontFamily: FONT.title,
            fontSize: 56,
            lineHeight: 1.0,
            marginTop: 2,
            color: energyColor,
            fontVariantNumeric: "tabular-nums",
            transform: `scale(${1 + 0.06 * flash})`,
            transformOrigin: "left center",
          }}
        >
          {energy}
        </div>
        <div style={{ marginTop: 6 }}>
          {row("FIST SPEED", fmtSpeed(beta))}
          {row("BLAST RADIUS", fmtMeters(blast))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
