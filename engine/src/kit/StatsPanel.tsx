import React from "react";
import { C, FONT, glow } from "../theme";

export type Stat = { label: string; value: string; unit: string; sub?: string; hot?: boolean };

/** HUD panel (top-left by default) with live readouts. Values come from lib/units.ts. */
export const StatsPanel: React.FC<{ stats: Stat[]; x?: number; y?: number; opacity?: number }> = ({ stats, x = 70, y = 60, opacity = 1 }) => (
  <div style={{
    position: "absolute", left: x, top: y, opacity, padding: "22px 30px", borderRadius: 22,
    background: "rgba(7,26,58,0.55)", border: `2px solid ${C.cyan}55`, backdropFilter: "blur(6px)",
    boxShadow: `0 0 40px ${C.cyan}22`, display: "flex", flexDirection: "column", gap: 14, minWidth: 420,
  }}>
    {stats.map((s) => (
      <div key={s.label}>
        <div style={{ fontFamily: FONT.body, fontWeight: 700, fontSize: 20, letterSpacing: 4, color: C.textDim, opacity: 0.8 }}>{s.label}</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
          <span style={{
            fontFamily: FONT.mono, fontWeight: 700, fontSize: 62, color: s.hot ? C.danger : C.text,
            textShadow: glow(s.hot ? C.danger : C.cyan, 0.7), fontVariantNumeric: "tabular-nums",
          }}>{s.value}</span>
          <span style={{ fontFamily: FONT.title, fontSize: 26, letterSpacing: 2, color: s.hot ? C.danger : C.cyan }}>{s.unit}</span>
        </div>
        {s.sub && <div style={{ fontFamily: FONT.mono, fontSize: 20, color: C.textDim, opacity: 0.75 }}>{s.sub}</div>}
      </div>
    ))}
  </div>
);
