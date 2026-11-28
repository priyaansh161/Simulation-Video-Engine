// HUD v2 (engine v2): always-populated, always-changing metrics, benchmark style.
//  - top-left  : THIS JUMP card (peak height + comparison + NEXT milestone)
//  - top-right : live ALTITUDE / DISTANCE ticker with the jump # and time in the air
//  - bottom bar: SPEED · IMPACT ENERGY · TIME IN AIR · GRAVITY · (any extra) as compact live tiles
//  - left side : HOW HIGH milestone checklist that ticks off
// All values are passed in by the composition (compute them from lib/units.ts so every number is sourced).
import React from "react";
import { C, FONT, glow } from "../theme";

export type Tile = { label: string; value: string; unit: string; hot?: boolean };
export type Milestone = { label: string; reached: boolean };

const card: React.CSSProperties = { background: "rgba(6,18,40,0.62)", border: `2px solid ${C.cyan}44`, borderRadius: 18, backdropFilter: "blur(6px)", boxShadow: `0 0 34px ${C.cyan}1f` };
const lab: React.CSSProperties = { fontFamily: FONT.body, fontWeight: 700, fontSize: 17, letterSpacing: 4, color: C.textDim, opacity: 0.8 };
const num = (hot?: boolean, size = 54): React.CSSProperties => ({ fontFamily: FONT.mono, fontWeight: 700, fontSize: size, color: hot ? C.danger : C.text, textShadow: glow(hot ? C.danger : C.cyan, 0.7), fontVariantNumeric: "tabular-nums", lineHeight: 1 });

export const HudV2: React.FC<{
  thisJump: { value: string; unit: string; compare?: string; next?: string; label?: string };
  altitude: { value: string; unit: string; label?: string; sub?: string };
  tiles: Tile[];
  milestones?: Milestone[];
  opacity?: number;
}> = ({ thisJump, altitude, tiles, milestones, opacity = 1 }) => (
  <div style={{ position: "absolute", inset: 0, opacity, pointerEvents: "none" }}>
    <div style={{ ...card, position: "absolute", left: 50, top: 44, padding: "18px 26px", minWidth: 380 }}>
      <div style={lab}>{thisJump.label ?? "THIS JUMP"}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 6 }}><span style={num(false, 64)}>{thisJump.value}</span><span style={{ fontFamily: FONT.title, fontSize: 26, color: C.cyan, letterSpacing: 2 }}>{thisJump.unit}</span></div>
      {thisJump.compare && <div style={{ fontFamily: FONT.mono, fontSize: 19, color: C.cyan, marginTop: 8, maxWidth: 440 }}>{thisJump.compare}</div>}
      {thisJump.next && <div style={{ ...lab, fontSize: 15, marginTop: 8 }}>NEXT · {thisJump.next}</div>}
    </div>
    <div style={{ ...card, position: "absolute", right: 50, top: 44, padding: "18px 26px", minWidth: 380, textAlign: "right" }}>
      <div style={lab}>{altitude.label ?? "ABOVE THE GROUND"}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 12, justifyContent: "flex-end", marginTop: 6 }}><span style={num(false, 64)}>{altitude.value}</span><span style={{ fontFamily: FONT.title, fontSize: 26, color: C.cyan, letterSpacing: 2 }}>{altitude.unit}</span></div>
      {altitude.sub && <div style={{ fontFamily: FONT.mono, fontSize: 19, color: C.textDim, marginTop: 8 }}>{altitude.sub}</div>}
    </div>
    {milestones && (
      <div style={{ ...card, position: "absolute", left: 50, top: 300, padding: "16px 22px" }}>
        <div style={lab}>HOW HIGH</div>
        {milestones.map((m) => (
          <div key={m.label} style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 10, fontFamily: FONT.body, fontWeight: 700, fontSize: 20, letterSpacing: 2, color: m.reached ? C.text : C.textDim, opacity: m.reached ? 1 : 0.5 }}>
            <span style={{ width: 14, height: 14, borderRadius: 7, background: m.reached ? C.cyan : "transparent", border: `2px solid ${C.cyan}`, boxShadow: m.reached ? glow(C.cyan, 0.8) : "none" }} />{m.label}
          </div>
        ))}
      </div>
    )}
    <div style={{ position: "absolute", left: 50, right: 50, bottom: 40, display: "flex", gap: 16 }}>
      {tiles.map((t) => (
        <div key={t.label} style={{ ...card, flex: 1, padding: "12px 20px", borderColor: t.hot ? `${C.danger}88` : undefined }}>
          <div style={{ ...lab, fontSize: 15 }}>{t.label}</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 4 }}><span style={num(t.hot, 40)}>{t.value}</span><span style={{ fontFamily: FONT.title, fontSize: 20, color: t.hot ? C.danger : C.cyan }}>{t.unit}</span></div>
        </div>
      ))}
    </div>
  </div>
);

/** Helpers so every composition formats the same way. */
export const fmtLen = (m: number) => (m < 1000 ? { value: m.toFixed(m < 10 ? 1 : 0), unit: "m" } : m < 1e7 ? { value: (m / 1000).toFixed(m < 1e5 ? 1 : 0), unit: "km" } : { value: Math.round(m / 1000).toLocaleString("en-US"), unit: "km" });
export const fmtSpeed = (ms: number) => ({ value: Math.round(ms * 3.6).toLocaleString("en-US"), unit: "km/h" });
