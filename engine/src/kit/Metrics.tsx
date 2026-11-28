// Metric-driven HUD (engine v2). Every video declares the metrics relevant to its own simulation; the HUD shows every
// metric active at time t, and never fewer than `min` (default 3): if too few are active, filler metrics are pulled in.
// Style = the boxed HUD from video 001. No cap on the number of metrics over the runtime.
import React from "react";
import { C, FONT, glow } from "../theme";

export type Metric = {
  id: string; label: string; unit?: string;
  value: (t: number) => string;           // already formatted; compute from lib/units.ts so numbers are sourced
  from?: number; to?: number;             // seconds on screen (omit = always)
  sub?: (t: number) => string | undefined; // small comparison line ("HIGHER THAN A CAR")
  hot?: (t: number) => boolean;           // flash red (for example a fresh impact)
  filler?: boolean;                       // may be pulled in when fewer than `min` are active
};
const on = (m: Metric, t: number) => t >= (m.from ?? -1e9) && t < (m.to ?? 1e9);

export function activeMetrics(all: Metric[], t: number, min = 3) {
  const act = all.filter((m) => !m.filler && on(m, t));
  if (act.length < min) for (const m of all) { if (act.length >= min) break; if (m.filler && !act.includes(m)) act.push(m); }
  return act;
}
/** Build-time check: time ranges (s) where fewer than `min` metrics are visible. Call it from the composition file or a script. */
export function coverageGaps(all: Metric[], duration: number, min = 3, step = 0.25) {
  const gaps: [number, number][] = []; let s = -1;
  for (let t = 0; t < duration; t += step) { const bad = activeMetrics(all, t, min).length < min; if (bad && s < 0) s = t; if (!bad && s >= 0) { gaps.push([s, t]); s = -1; } }
  if (s >= 0) gaps.push([s, duration]);
  return gaps;
}

const card: React.CSSProperties = { background: "rgba(6,18,40,0.62)", border: `2px solid ${C.cyan}44`, borderRadius: 18, backdropFilter: "blur(6px)", boxShadow: `0 0 34px ${C.cyan}1f` };
const lab: React.CSSProperties = { fontFamily: FONT.body, fontWeight: 700, fontSize: 16, letterSpacing: 4, color: C.textDim, opacity: 0.8 };

export const MetricHud: React.FC<{ metrics: Metric[]; t: number; min?: number; opacity?: number }> = ({ metrics, t, min = 3, opacity = 1 }) => {
  const act = activeMetrics(metrics, t, min);
  const big = act.slice(0, 2), rest = act.slice(2);
  return (
    <div style={{ position: "absolute", inset: 0, opacity, pointerEvents: "none" }}>
      {big.map((m, i) => (
        <div key={m.id} style={{ ...card, position: "absolute", top: 44, padding: "18px 26px", minWidth: 380, ...(i === 0 ? { left: 50 } : { right: 50, textAlign: "right" as const }) }}>
          <div style={lab}>{m.label}</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 6, justifyContent: i ? "flex-end" : "flex-start" }}>
            <span style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: 64, lineHeight: 1, color: m.hot?.(t) ? C.danger : C.text, textShadow: glow(m.hot?.(t) ? C.danger : C.cyan, 0.7), fontVariantNumeric: "tabular-nums" }}>{m.value(t)}</span>
            {m.unit && <span style={{ fontFamily: FONT.title, fontSize: 26, color: C.cyan, letterSpacing: 2 }}>{m.unit}</span>}
          </div>
          {m.sub?.(t) && <div style={{ fontFamily: FONT.mono, fontSize: 19, color: C.cyan, marginTop: 8, maxWidth: 440 }}>{m.sub(t)}</div>}
        </div>
      ))}
      <div style={{ position: "absolute", left: 50, right: 50, bottom: 40, display: "flex", gap: 16 }}>
        {rest.map((m) => (
          <div key={m.id} style={{ ...card, flex: 1, padding: "12px 20px", borderColor: m.hot?.(t) ? `${C.danger}88` : undefined }}>
            <div style={{ ...lab, fontSize: 15 }}>{m.label}</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 4 }}>
              <span style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: 40, lineHeight: 1, color: m.hot?.(t) ? C.danger : C.text, textShadow: glow(m.hot?.(t) ? C.danger : C.cyan, 0.7), fontVariantNumeric: "tabular-nums" }}>{m.value(t)}</span>
              {m.unit && <span style={{ fontFamily: FONT.title, fontSize: 20, color: m.hot?.(t) ? C.danger : C.cyan }}>{m.unit}</span>}
            </div>
            {m.sub?.(t) && <div style={{ fontFamily: FONT.mono, fontSize: 14, color: C.textDim, marginTop: 4 }}>{m.sub(t)}</div>}
          </div>
        ))}
      </div>
    </div>
  );
};
