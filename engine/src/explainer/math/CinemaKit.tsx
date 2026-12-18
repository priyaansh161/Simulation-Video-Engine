import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, easeOut } from "./mathTheme";
import { FLAT_TITLE, FLAT_BODY, backOut } from "./Flat";
import { TYPE } from "./Artefact";

/**
 * CinemaKit — Reusable tactile & keynote motion primitives inspired by Lemo-Opuscar
 * (Dark Tech Keynote + Visual Investigation + Editorial Documentary).
 * Built for zero dialogue boxes: real lighting, 48px architectural grids, glyph-noise numbers,
 * soft light sweeps, magnifying loupes, and clean editorial lower thirds.
 */

const GLYPHS = "0123456789ABCDEF#$%&";

/** Near-black Dark Tech Keynote stage: upper-center radial lift, off-center cool glow,
 *  55% corner vignette, and a 48px architectural hairline grid (3% / 6% every 4th line). */
export const KeynoteStage: React.FC<{
  accent?: string;
  showGrid?: boolean;
  glowX?: string;
  glowY?: string;
}> = ({ accent = "#38BDF8", showGrid = true, glowX = "76%", glowY = "24%" }) => (
  <g>
    <defs>
      <radialGradient id="ck-lift" cx="50%" cy="22%" r="72%">
        <stop offset="0%" stopColor="#141C2B" />
        <stop offset="55%" stopColor="#0A0E17" />
        <stop offset="100%" stopColor="#05070B" />
      </radialGradient>
      <radialGradient id="ck-accent-glow" cx={glowX} cy={glowY} r="46%">
        <stop offset="0%" stopColor={accent} stopOpacity={0.14} />
        <stop offset="100%" stopColor={accent} stopOpacity={0} />
      </radialGradient>
      <radialGradient id="ck-vignette" cx="50%" cy="50%" r="68%">
        <stop offset="55%" stopColor="#000000" stopOpacity={0} />
        <stop offset="100%" stopColor="#000000" stopOpacity={0.58} />
      </radialGradient>
      <pattern id="ck-grid-48" width={192} height={192} patternUnits="userSpaceOnUse">
        {/* 48px minor lines at 3% */}
        <path
          d="M48 0 V192 M96 0 V192 M144 0 V192 M0 48 H192 M0 96 H192 M0 144 H192"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity={0.032}
          strokeWidth={1}
        />
        {/* Every 4th line (192px) at 6% */}
        <path d="M192 0 V192 M0 192 H192" fill="none" stroke="#FFFFFF" strokeOpacity={0.068} strokeWidth={1.2} />
      </pattern>
    </defs>

    <rect width={1920} height={1080} fill="url(#ck-lift)" />
    <rect width={1920} height={1080} fill="url(#ck-accent-glow)" />
    {showGrid && <rect width={1920} height={1080} fill="url(#ck-grid-48)" />}
    <rect width={1920} height={1080} fill="url(#ck-vignette)" pointerEvents="none" />
  </g>
);

/** Lemo native move: Number from glyph noise — digits scramble and lock left-to-right with crisp bounce. */
export const GlyphNumber: React.FC<{
  x: number;
  y: number;
  value: string;
  t0: number;
  dur?: number;
  size?: number;
  color?: string;
  anchor?: "start" | "middle" | "end";
}> = ({ x, y, value, t0, dur = 0.9, size = 148, color = "#F8FAFC", anchor = "middle" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < t0) return null;

  const p = clamp01((t - t0) / dur);
  const lockedCount = Math.floor(p * value.length);
  let out = "";
  for (let i = 0; i < value.length; i++) {
    const ch = value[i];
    if (i < lockedCount || ch === " " || ch === "," || ch === "." || ch === "×" || ch === "%") {
      out += ch;
    } else {
      const idx = Math.abs(Math.floor(frame * 1.7 + i * 7)) % GLYPHS.length;
      out += GLYPHS[idx];
    }
  }
  const s = 0.92 + 0.08 * backOut(clamp01((t - t0) / 0.32));

  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={clamp01((t - t0) / 0.14)}>
      <text
        fontSize={size}
        fontFamily={FLAT_TITLE}
        fontWeight={800}
        letterSpacing={-size * 0.04}
        fill={color}
        textAnchor={anchor}
      >
        {out}
      </text>
    </g>
  );
};

/** Soft diagonal light sweep across the frame (glint <= 18% opacity, Lemo Dark Keynote rule). */
export const LightSweep: React.FC<{ t0: number; dur?: number; color?: string }> = ({
  t0,
  dur = 1.2,
  color = "#FFFFFF",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < t0 || t > t0 + dur) return null;
  const p = easeOut((t - t0) / dur);
  const x = -500 + p * 2900;
  return (
    <g opacity={Math.sin(p * Math.PI) * 0.16} pointerEvents="none">
      <defs>
        <linearGradient id="ck-sweep" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={color} stopOpacity={0} />
          <stop offset="50%" stopColor={color} stopOpacity={1} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={`${x},0 ${x + 360},0 ${x + 120},1080 ${x - 240},1080`} fill="url(#ck-sweep)" />
    </g>
  );
};

/** Visual Investigation native move: clockwise red ring + crisp leader line + minimal tag (no box!). */
export const ForensicsRing: React.FC<{
  cx: number;
  cy: number;
  r: number;
  t0: number;
  label: string;
  color?: string;
  dx?: number;
  dy?: number;
}> = ({ cx, cy, r, t0, label, color = "#FF4A2E", dx = 115, dy = -68 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < t0) return null;

  const p = easeOut((t - t0) / 0.5);
  const L = 2 * Math.PI * r;
  const lp = easeOut((t - (t0 + 0.32)) / 0.35);

  const ex = cx + dx;
  const ey = cy + dy;
  const anchor = dx >= 0 ? "start" : "end";

  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={3.2}
        strokeDasharray={L}
        strokeDashoffset={L * (1 - p)}
        transform={`rotate(-90 ${cx} ${cy})`}
      />
      {lp > 0.01 && (
        <g opacity={lp}>
          <polyline
            points={`${cx + (dx >= 0 ? r * 0.72 : -r * 0.72)},${cy + (dy >= 0 ? r * 0.72 : -r * 0.72)} ${ex},${ey} ${ex + (dx >= 0 ? 48 : -48)},${ey}`}
            fill="none"
            stroke={color}
            strokeWidth={2.2}
          />
          <text
            x={ex + (dx >= 0 ? 58 : -58)}
            y={ey + 7}
            fill="#F8FAFC"
            fontFamily={TYPE}
            fontSize={22}
            fontWeight="bold"
            textAnchor={anchor}
            stroke="#05070B"
            strokeWidth={5}
            paintOrder="stroke"
          >
            {label}
          </text>
        </g>
      )}
    </g>
  );
};

/** Editorial Lower-Third Pin (Visual Investigation grammar: 1 accent bar + bold place + 1 mono line, ZERO boxes). */
export const EditorialLowerThird: React.FC<{
  x?: number;
  y?: number;
  t0: number;
  t1?: number;
  title: string;
  sub: string;
  accent?: string;
}> = ({ x = 96, y = 790, t0, t1, title, sub, accent = "#FF4A2E" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < t0 || (t1 !== undefined && t > t1 + 0.4)) return null;

  const pIn = easeOut((t - t0) / 0.38);
  const pOut = t1 === undefined ? 1 : 1 - clamp01((t - t1) / 0.35);
  const op = pIn * pOut;

  return (
    <g transform={`translate(${x} ${y + (1 - pIn) * 18})`} opacity={op}>
      <rect x={0} y={0} width={7} height={92 * pIn} fill={accent} />
      <text
        x={28}
        y={42}
        fill="#F8FAFC"
        fontFamily={FLAT_TITLE}
        fontSize={44}
        fontWeight={800}
        stroke="#04070D"
        strokeWidth={6}
        paintOrder="stroke"
      >
        {title}
      </text>
      <text
        x={28}
        y={82}
        fill="#CBD5E1"
        fontFamily={TYPE}
        fontSize={22}
        fontWeight="bold"
        letterSpacing={1.5}
        stroke="#04070D"
        strokeWidth={5}
        paintOrder="stroke"
      >
        {sub}
      </text>
    </g>
  );
};

/** Subtle animated organic film grain (rotates seed every frame for living cinema texture). */
export const LiveFilmGrain: React.FC<{ opacity?: number }> = ({ opacity = 0.085 }) => {
  const frame = useCurrentFrame();
  const seed = (frame % 6) + 1;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, mixBlendMode: "overlay", opacity, pointerEvents: "none" }}>
      <filter id={`ck-grain-${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency={0.78} numOctaves={2} seed={seed} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width={1920} height={1080} filter={`url(#ck-grain-${seed})`} />
    </svg>
  );
};

/** Minimal raised dark glass rail node (1px border ~8% white, 1px top highlight — Dark Tech Keynote surface). */
export const GlassChip: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  accent: string;
  active?: boolean;
  children?: React.ReactNode;
}> = ({ x, y, w, h, accent, active = false, children }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect
      width={w}
      height={h}
      rx={14}
      fill={active ? "#131C2E" : "#0D121D"}
      fillOpacity={active ? 0.92 : 0.78}
      stroke={active ? accent : "#FFFFFF"}
      strokeOpacity={active ? 0.85 : 0.09}
      strokeWidth={active ? 1.8 : 1}
    />
    {/* 1px specular top-edge highlight */}
    <line x1={16} y1={1} x2={w - 16} y2={1} stroke="#FFFFFF" strokeOpacity={active ? 0.32 : 0.14} strokeWidth={1.2} />
    {children}
  </g>
);
