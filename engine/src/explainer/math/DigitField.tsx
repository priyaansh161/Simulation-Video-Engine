import { measureText } from "./TextFit";
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { M, MFONT, clamp01 } from "./mathTheme";

export type DigitMark = { pos: number; len: number; color?: string; label?: string; below?: boolean; t0: number; t1?: number };

/**
 * A wall of digits read from a precomputed string (pi decimals or binary). Only the visible window is
 * rendered. `first` = position (1-based) of the top-left digit; animate it to scroll. Marks draw a box
 * around a run of digits (e.g. 999999 at 762) and can carry a label.
 */
export const DigitField: React.FC<{
  digits: string; first: number | ((t: number) => number); cols?: number; rows?: number;
  x?: number; y?: number; size?: number; color?: string; marks?: DigitMark[]; dimOthers?: number;
}> = ({ digits, first, cols = 60, rows = 14, x = 120, y = 260, size = 30, color = M.dim, marks = [], dimOthers = 1 }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const f0 = typeof first === "function" ? first(t) : first;
  const row0 = Math.floor((f0 - 1) / cols);
  const frac = (f0 - 1) / cols - row0; // smooth sub-row scrolling
  const cw = size * 0.62, lh = size * 1.25;
  const active = marks.filter((m) => t >= m.t0 && (m.t1 === undefined || t < m.t1 + 0.3));
  const inMark = (p: number) => active.find((m) => p >= m.pos && p < m.pos + m.len);
  const out: React.ReactNode[] = [];
  for (let r = 0; r < rows + 1; r++) {
    const yy = y + (r - frac) * lh;
    const edge = Math.min(clamp01((r - frac + 1) / 1.5), clamp01((rows - (r - frac)) / 1.5)); // soft top/bottom fade
    for (let c = 0; c < cols; c++) {
      const p = (row0 + r) * cols + c + 1;
      if (p > digits.length) break;
      const mk = inMark(p);
      out.push(
        <text key={p} x={x + c * cw} y={yy} fontFamily={MFONT.mono} fontSize={size} fill={mk ? mk.color ?? M.amber : color}
          opacity={edge * (mk ? 1 : active.length ? dimOthers : 1)}>{digits[p - 1]}</text>,
      );
    }
  }
  // boxes + labels for marks whose run is on screen (single-row runs)
  for (const m of active) {
    const r = Math.floor((m.pos - 1) / cols) - row0, c = (m.pos - 1) % cols;
    if (r < 0 || r > rows) continue;
    const o = clamp01((t - m.t0) / 0.3) * (m.t1 !== undefined ? 1 - clamp01((t - m.t1) / 0.3) : 1);
    const bx = x + c * cw - 4, by = y + (r - frac) * lh - size * 0.92, bw = Math.min(m.len, cols - c) * cw + 8;
    out.push(<rect key={`b${m.pos}`} x={bx} y={by} width={bw} height={size * 1.2} rx={6} fill="none" stroke={m.color ?? M.amber} strokeWidth={3} opacity={o} />);
    const ly = m.below ? by + size * 1.2 + size * 1.25 : by - 14;
    if (m.label) out.push(<rect key={`lb${m.pos}`} x={bx - 8} y={ly - size * 1.1} width={measureText(m.label, size * 1.1, MFONT.serif) + 16} height={size * 1.4} fill={M.bg} opacity={o * 0.9} />);
    if (m.label) out.push(<text key={`l${m.pos}`} x={bx} y={ly} fontFamily={MFONT.serif} fontSize={size * 1.1} fill={m.color ?? M.amber} opacity={o}>{m.label}</text>);
  }
  return <g>{out}</g>;
};
