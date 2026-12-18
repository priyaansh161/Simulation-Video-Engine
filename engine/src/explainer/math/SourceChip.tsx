import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01 } from "./mathTheme";
import { measureText } from "./TextFit";

export const CHIP_MONO = '"Cascadia Mono", Consolas, "Courier New", monospace';

/** What kind of claim the number is (DESIGN_LANGUAGE.md principle 3). */
export const CHIP_KIND = {
  source: { tag: "", color: "#C9CED6" },
  estimate: { tag: "ESTIMATE", color: "#F2C48D" },
  schematic: { tag: "SCHEMATIC", color: "#9FB4CC" },
  claim: { tag: "CLAIMED", color: "#F59E8B" },
} as const;

const easeOut = (p: number) => 1 - Math.pow(1 - clamp01(p), 3);

/**
 * A small mono source tag that lands with a number: `STATCAN · 2025`, optionally prefixed by a kind tag
 * (ESTIMATE / SCHEMATIC / CLAIMED). Boxless by default: a tick + text on a soft dark halo, so it sits on maps,
 * art or paper. `plate` gives it a thin plate for busy backgrounds.
 * Reveals left to right in 0.25 s (clip wipe, not a fade), leaves the same way at t1.
 * Keep text <= 36 characters; longer text logs a warning.
 */
export const SourceChip: React.FC<{
  x: number;
  y: number; // baseline
  t0: number;
  text: string;
  t1?: number;
  kind?: keyof typeof CHIP_KIND;
  size?: number;
  color?: string;
  accent?: string; // tick colour; default = kind colour
  anchor?: "start" | "end";
  plate?: boolean;
  paper?: boolean; // dark ink on pale backgrounds
}> = ({ x, y, t0, text, t1, kind = "source", size = 20, color, accent, anchor = "start", plate = false, paper = false }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  if (text.length > 36) console.warn(`[SourceChip] "${text}" is ${text.length} chars (keep <= 36)`);
  const inP = easeOut((t - t0) / 0.25);
  const outP = t1 === undefined ? 0 : easeOut((t - t1) / 0.25);
  if (inP <= 0 || outP >= 1) return null;

  const k = CHIP_KIND[kind];
  const label = (k.tag ? `${k.tag} · ` : "") + text.toUpperCase();
  const spacing = size * 0.09;
  const tw = measureText(label, size, CHIP_MONO, 600) + spacing * label.length;
  const tick = size * 0.5, gap = size * 0.55, padX = size * 0.6, padY = size * 0.45;
  const w = tick + gap + tw;
  const left = anchor === "start" ? x : x - w;
  const ink = color ?? (paper ? "#2A2118" : "#E8ECF1");
  const tickC = accent ?? (paper ? "#B3262B" : k.color);
  const clipId = `chip-${Math.round(x)}-${Math.round(y)}-${Math.round(t0 * 100)}`;
  // Wipe in from the left, wipe out to the right.
  const cx0 = left - padX + (w + padX * 2) * outP;
  const cw = (w + padX * 2) * (inP - outP);

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <rect x={cx0} y={y - size - padY} width={Math.max(0, cw)} height={size + padY * 2.2} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {plate && (
          <rect x={left - padX} y={y - size - padY * 0.6} width={w + padX * 2} height={size + padY * 1.9} rx={3}
            fill={paper ? "#FBF8F0" : "#0B0F17"} fillOpacity={0.78} stroke={tickC} strokeOpacity={0.5} strokeWidth={1} />
        )}
        <rect x={left} y={y - size * 0.72} width={tick * 0.32} height={size * 0.8} fill={tickC} />
        <text x={left + tick + gap} y={y} fontFamily={CHIP_MONO} fontSize={size} fontWeight={600} letterSpacing={spacing}
          fill={ink} paintOrder="stroke" stroke={plate ? "none" : paper ? "#FBF8F0" : "#05070B"}
          strokeWidth={plate ? 0 : size * 0.32} strokeOpacity={0.75} strokeLinejoin="round">
          {k.tag ? <tspan fill={tickC}>{k.tag} · </tspan> : null}
          {text.toUpperCase()}
        </text>
      </g>
    </g>
  );
};
