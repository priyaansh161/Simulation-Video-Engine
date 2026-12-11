import React from "react";
import { AbsoluteFill } from "remotion";
import { FLAT_TITLE as TITLE, Defs, Door } from "../../math";

// Thumbnail: the corridor of doors AI already shut (padlocked), the next one half open with light.
// One bold header line (RULES Part B). 1280x720.
const SHUT: [string, string, string][] = [["CHESS", "1997", "#9AA6B5"], ["GO", "2016", "#FFB347"], ["PROTEIN", "2020", "#B06CFF"], ["MATHS", "2025", "#2EE6A6"]];

export const V011Thumb: React.FC = () => (
  <AbsoluteFill>
    <svg viewBox="0 0 1920 1080" width="100%" height="100%">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A0B52" /><stop offset="0.5" stopColor="#8A1F8F" /><stop offset="1" stopColor="#FF6A3D" />
        </linearGradient>
      </defs>
      <Defs id="th" shadow="#14052A" />
      <rect width={1920} height={1080} fill="url(#sky)" />
      {/* floor lines to the vanishing point */}
      {[-1100, -600, -250, 250, 600, 1100].map((dx, i) => <line key={i} x1={1380} y1={560} x2={1380 + dx * 1.8} y2={1080} stroke="#FFB0E0" strokeWidth={3} opacity={0.5} />)}
      {/* shut, padlocked doors */}
      {SHUT.map(([l, y, c], i) => {
        const s = 1 - i * 0.14, w = 220 * s, h = 420 * s, x = 90 + i * 250 * (1 - i * 0.05), top = 1000 - h - i * 40;
        return (
          <g key={l}>
            <Door id="th" x={x} y={top} w={w} h={h} tClose={-1} label={l} color={c} frame="#2A0B52" fontSize={Math.min(34 * s, (w * 0.6) / (l.length * 0.62))} />
            <g transform={`translate(${x + w / 2} ${top + h * 0.62}) scale(${1.3 * s})`}>
              <path d="M-16 -6 v-14 a16 16 0 0 1 32 0 v14" stroke="#ECEFF1" strokeWidth={7} fill="none" />
              <rect x={-24} y={-8} width={48} height={40} rx={7} fill="#FFD23F" stroke="#7A5A10" strokeWidth={3} />
            </g>
            <text x={x + w / 2} y={top - 18} fontSize={34 * s} fontFamily={TITLE} fill="#FFFFFF" textAnchor="middle">{y}</text>
          </g>
        );
      })}
      {/* the next door: half open, light pouring out */}
      <g transform="translate(1380 560)">
        <path d="M-60 250 L-420 520 L420 520 L80 250 Z" fill="#FFF3C4" opacity={0.35} />
        <rect x={-150} y={-230} width={300} height={480} fill="#FFF3C4" stroke="#2A0B52" strokeWidth={16} filter="url(#glow-th)" />
        <path d="M-150 -230 L-20 -200 L-20 220 L-150 250 Z" fill="#5A3A8A" />
        <text x={70} y={60} fontSize={220} fontFamily={TITLE} fill="#8A1F8F" textAnchor="middle" opacity={0.85}>?</text>
      </g>
      {/* header */}
      <rect x={60} y={50} width={1800} height={170} rx={30} fill="#14052A" opacity={0.82} />
      <text x={960} y={172} fontSize={112} fontFamily={TITLE} fill="#FFD23F" textAnchor="middle">WHICH DOOR IS NEXT?</text>
    </svg>
  </AbsoluteFill>
);
