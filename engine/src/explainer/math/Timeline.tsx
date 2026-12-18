import React from "react";
import { clamp01 } from "./mathTheme";
import { useT } from "./Flat";
import { CamKey } from "./Camera";
import { PAPER, INK, TYPE, Pin } from "./Artefact";

// Timeline Zoom (VISUAL_FORMATS.md #1), first built for v013 as red string across a case file.
// One continuous world: index cards pinned along a string. The camera (MathCamera) travels along the
// string, then zooms INTO a card until the card fills the frame: the card face becomes that year's page
// (drawn in normal 1920x1080 page coordinates via <DotPage>). Zoom out leaves a residue on the card.
// Cards are 16:9 (w = 1920 / zoom), so at full zoom the page fits the frame exactly.

export type TNode = { x: number; y: number; w: number; rot: number; year: string; label?: string; accent: string; icon?: React.ReactNode; tPin: number };
export const cardH = (n: TNode) => (n.w * 9) / 16;
export const fullZoom = (n: TNode) => 1920 / n.w;
/** Where the string is pinned on a card (top centre). */
export const pinPoint = (n: TNode): [number, number] => [n.x, n.y - cardH(n) / 2 + n.w * 0.06];

const smooth = (p: number) => { const x = clamp01(p); return x * x * (3 - 2 * x); };

/** How open a card is (0 = face on the line, 1 = its page fills the frame), from [inStart, inEnd, outStart, outEnd] windows. */
export const openAt = (t: number, wins: [number, number, number, number][]) => {
  for (const [a, b, c, d] of wins) if (t >= a && t <= d) return t < b ? smooth((t - a) / (b - a)) : t <= c ? 1 : 1 - smooth((t - c) / (d - c));
  return 0;
};

/** The red string: drawn from left to right between t0 and t1, through every card's pin point, sagging slightly. */
export const RedString: React.FC<{ nodes: TNode[]; t0: number; t1: number; color?: string; width?: number; start?: [number, number]; end?: [number, number] }> = ({ nodes, t0, t1, color = "#B3262B", width = 4, start, end }) => {
  const t = useT();
  if (t < t0) return null;
  const pts = [...(start ? [start] : []), ...nodes.map(pinPoint), ...(end ? [end] : [])];
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
    d += ` Q${(ax + bx) / 2} ${Math.max(ay, by) + 26} ${bx} ${by}`;
  }
  const L = pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]) * 1.08, 0);
  const p = smooth((t - t0) / (t1 - t0));
  return (
    <g>
      <path d={d} fill="none" stroke="#000" strokeOpacity={0.25} strokeWidth={width} transform="translate(3 6)" strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
    </g>
  );
};

/** One index card on the line. `open` 0..1 straightens it and fades its face out as its page takes over. */
export const IndexCard: React.FC<{ n: TNode; open: number; page?: React.ReactNode; children?: React.ReactNode }> = ({ n, open, page, children }) => {
  const t = useT();
  if (t < n.tPin - 0.05) return null;
  const h = cardH(n);
  const drop = clamp01((t - n.tPin) / 0.3);
  const s = 1.3 - 0.3 * smooth(drop);
  const rot = n.rot * (1 - open);
  const k = n.w / 1920; // page units -> world units
  const face = 1 - smooth(clamp01((open - 0.15) / 0.5));
  return (
    <g transform={`translate(${n.x} ${n.y}) rotate(${rot}) scale(${s})`} opacity={clamp01(drop * 4)}>
      <rect x={-n.w / 2} y={-h / 2} width={n.w} height={h} fill={PAPER} filter={open > 0.6 ? undefined : "url(#af-soft)"} />
      {open > 0.02 && page ? (
        <g transform={`translate(${-n.w / 2} ${-h / 2}) scale(${k})`}>
          <clipPath id={`page-${n.year}-${n.x}`}><rect width={1920} height={1080} /></clipPath>
          <g clipPath={`url(#page-${n.year}-${n.x})`} opacity={smooth(clamp01((open - 0.1) / 0.5))}>{page}</g>
        </g>
      ) : null}
      {face > 0.01 ? (
        <g opacity={face}>
          <rect x={-n.w / 2} y={-h / 2} width={n.w} height={h * 0.12} fill={n.accent} opacity={0.85} />
          <text x={-n.w / 2 + n.w * 0.07} y={-h / 2 + h * 0.36} fontSize={n.w * 0.15} fontFamily={TYPE} fontWeight="bold" fill={INK}>{n.year}</text>
          {n.icon ? <g transform={`translate(${n.w * 0.26} ${-h * 0.05}) scale(${n.w / 192})`}>{n.icon}</g> : null}
          {n.label ? <text x={-n.w / 2 + n.w * 0.07} y={h * 0.34} fontSize={n.w * 0.1} fontFamily={TYPE} fontWeight="bold" fill={n.accent}>{n.label}</text> : null}
        </g>
      ) : null}
      {children}
      {face > 0.01 ? <g opacity={face}><Pin x={0} y={-h / 2 + n.w * 0.06} t0={n.tPin + 0.12} r={n.w * 0.045} /></g> : null}
    </g>
  );
};

/** A small object that clips onto a card after its page closes (residue). Drawn at (dx, dy) from the card centre. */
export const Residue: React.FC<{ n: TNode; t0: number; dx?: number; dy?: number; s?: number; rot?: number; children: React.ReactNode }> = ({ n, t0, dx, dy, s = 1, rot = 8, children }) => {
  const t = useT();
  if (t < t0) return null;
  const p = clamp01((t - t0) / 0.45);
  const sc = s * (1.8 - 0.8 * (1 - Math.pow(1 - p, 3)));
  return (
    <g transform={`translate(${n.x + (dx ?? n.w * 0.42)} ${n.y + (dy ?? -cardH(n) * 0.42)}) rotate(${rot}) scale(${sc})`} opacity={clamp01(p * 3)}>
      {children}
    </g>
  );
};

/** Camera helpers: a key looking at a card at a given zoom ("travel" ~2.6, "in" = fullZoom). */
export const camOn = (n: TNode, t: number, z: number, dx = 0, dy = 0): CamKey => ({ t, x: n.x + dx, y: n.y + dy, z });
/** Keys for one dot: travel to the card, zoom in, hold (inside), zoom out. */
export const dotKeys = (n: TNode, w: { travel: number; in0: number; in1: number; out0: number; out1: number }, travelZ = 2.6): CamKey[] => [
  camOn(n, w.in0, travelZ),
  camOn(n, w.in1, fullZoom(n)),
  camOn(n, w.out0, fullZoom(n)),
  camOn(n, w.out1, travelZ),
];
