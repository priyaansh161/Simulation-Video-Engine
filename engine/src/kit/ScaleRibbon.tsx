// SCALE RIBBON (engine v4.7, idea from brand/INSPIRATION_LEMO_OPUSCAR.md): a small logarithmic size track for any
// video where the scale changes (shrink, grow, zoom out to space). Stops mark familiar sizes; a glowing marker shows the
// current size, the stretch already travelled fills in, and each stop lights up as it is passed.
//   <ScaleRibbon size={fredHeight(t)} from={1.75} min={1e-9} max={10} stops={[{ m: 1.75, label: "FRED" }, { m: 5e-3, label: "ANT" }]} t={t} />
// Layout rule (CLAUDE.md): it lives in the free zone under the metric columns (y >= 560) and above the bottom 150 px.
import React from "react";
import { C, FONT, glow } from "../theme";

export type ScaleStop = { m: number; label: string };

/** Size in metres -> short readout with a sensible unit (km … nm). */
export function sizeLabel(m: number): { v: string; u: string } {
  const a = Math.abs(m);
  const pick = (d: number, u: string) => { const x = m / d; return { v: x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2), u }; };
  if (a >= 1e3) return pick(1e3, "km");
  if (a >= 1) return pick(1, "m");
  if (a >= 1e-2) return pick(1e-2, "cm");
  if (a >= 1e-3) return pick(1e-3, "mm");
  if (a >= 1e-6) return pick(1e-6, "µm");
  if (a >= 1e-9) return pick(1e-9, "nm");
  return pick(1e-12, "pm");
}

export const ScaleRibbon: React.FC<{
  size: number;            // current size (m)
  min: number; max: number; // ends of the track (m)
  stops?: ScaleStop[];
  from?: number;           // starting size: the track between `from` and `size` is filled
  t?: number;              // seconds, only for the soft pulse on the marker
  x?: number; y?: number; width?: number;
  title?: string;
  readout?: string;        // override the big number (e.g. a rolled() value)
  opacity?: number;
}> = ({ size, min, max, stops = [], from, t = 0, x = 50, y = 780, width = 640, title = "SCALE", readout, opacity = 1 }) => {
  const lmin = Math.log10(min), lmax = Math.log10(max);
  const pos = (m: number) => Math.max(0, Math.min(1, (Math.log10(Math.max(m, 1e-30)) - lmin) / (lmax - lmin))) * width;
  const cur = pos(size), start = from !== undefined ? pos(from) : cur;
  const [a, b] = [Math.min(cur, start), Math.max(cur, start)];
  const lab = sizeLabel(size);
  const passed = (s: ScaleStop) => from !== undefined && (from >= size ? s.m >= size && s.m <= from : s.m <= size && s.m >= from);
  const decades: number[] = [];
  for (let d = Math.ceil(lmin); d <= Math.floor(lmax); d++) decades.push(d);
  const H = 130, trackY = 74;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: width + 40, height: H, opacity, pointerEvents: "none",
      background: "rgba(6,18,40,0.62)", border: `2px solid ${C.cyan}44`, borderRadius: 16, boxShadow: `0 0 30px ${C.cyan}1f` }}>
      <div style={{ position: "absolute", left: 20, top: 12, display: "flex", alignItems: "baseline", gap: 14 }}>
        <span style={{ fontFamily: FONT.body, fontWeight: 700, fontSize: 14, letterSpacing: 4, color: C.textDim, opacity: 0.8 }}>{title}</span>
        <span style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: 30, color: C.text, textShadow: glow(C.cyan, 0.6), fontVariantNumeric: "tabular-nums" }}>{readout ?? lab.v}</span>
        <span style={{ fontFamily: FONT.title, fontSize: 18, color: C.cyan }}>{lab.u}</span>
      </div>
      <svg width={width + 40} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <g transform={`translate(20 ${trackY})`}>
          <line x1={0} x2={width} y1={0} y2={0} stroke={`${C.cyan}55`} strokeWidth={3} strokeLinecap="round" />
          {decades.map((d) => { const px = ((d - lmin) / (lmax - lmin)) * width; return <line key={d} x1={px} x2={px} y1={-4} y2={4} stroke={`${C.cyan}66`} strokeWidth={1.5} />; })}
          {b > a && <line x1={a} x2={b} y1={0} y2={0} stroke={C.cyan} strokeWidth={5} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 6px ${C.cyan})` }} />}
          {stops.map((s, i) => {
            const px = pos(s.m), lit = passed(s), up = i % 2 === 0;
            return (
              <g key={s.label + i} transform={`translate(${px} 0)`}>
                <circle r={lit ? 6 : 5} fill={lit ? C.cyanCore : "#0b2240"} stroke={lit ? C.cyan : `${C.cyan}88`} strokeWidth={2} style={lit ? { filter: `drop-shadow(0 0 5px ${C.cyan})` } : undefined} />
                <text y={up ? -14 : 26} textAnchor="middle" fontFamily={FONT.body} fontWeight={700} fontSize={12} letterSpacing={1.5} fill={lit ? C.text : C.textDim} opacity={lit ? 1 : 0.65}>{s.label}</text>
              </g>
            );
          })}
          <g transform={`translate(${cur} 0)`}>
            <circle r={13 + Math.sin(t * 5) * 2} fill="none" stroke={C.pink} strokeWidth={2} opacity={0.6} />
            <circle r={7} fill={C.pinkLight} style={{ filter: `drop-shadow(0 0 8px ${C.pink})` }} />
          </g>
        </g>
      </svg>
    </div>
  );
};
