import React from "react";
import { clamp01, easeOut } from "./mathTheme";
import { useT, backOut } from "./Flat";
import { measureText, FitText, fitText } from "./TextFit";

// Artefacts for the Timeline Zoom format (VISUAL_FORMATS.md #1), first built for v013 (case file on a desk).
// Real-looking objects that land on the word that names them: papers, letters, stamps, sticky notes,
// handwriting, headline cards, paperclips, pins. All SVG, all time-driven (t in seconds via useT).
// Put <ArtefactDefs /> once inside the <svg> that uses them (filters: rough ink, paper shadow).

export const CREAM = "#F5F1E8";
export const PAPER = "#FBF8F0";
export const INK = "#2A2118";
export const RED_INK = "#B3262B";
export const BLUE_INK = "#1F4E9A";
export const HAND = '"Ink Free", "Segoe Print", "Comic Sans MS", cursive';
export const TYPE = '"Courier New", Courier, monospace';
export const SERIF = 'Georgia, "Times New Roman", serif';
/** Stamp colours by evidence kind (VISUAL_FORMATS #1: the viewer sees what kind of evidence it is). */
export const EVIDENCE = { OFFICIAL: "#1F4E9A", REPORTED: "#2E7D4F", "INSIDERS SAY": "#7A3FA0", "OUR READ": "#B3262B" } as const;

export const ArtefactDefs: React.FC = () => (
  <defs>
    <filter id="af-rough" x="-10%" y="-20%" width="120%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={4} />
    </filter>
    <filter id="af-shadow" x="-20%" y="-20%" width="150%" height="160%">
      <feDropShadow dx={7} dy={11} stdDeviation={9} floodColor="#000" floodOpacity={0.45} />
    </filter>
    <filter id="af-soft" x="-20%" y="-20%" width="150%" height="160%">
      <feDropShadow dx={3} dy={5} stdDeviation={4} floodColor="#000" floodOpacity={0.35} />
    </filter>
    <pattern id="af-rule" width={40} height={40} patternUnits="userSpaceOnUse">
      <line x1={0} y1={39} x2={40} y2={39} stroke="#9DB4D0" strokeWidth={1.2} opacity={0.45} />
    </pattern>
  </defs>
);

type From = "left" | "right" | "top" | "bottom" | "drop" | "none";
const OFF: Record<From, [number, number]> = { left: [-1500, 60], right: [1500, -40], top: [80, -1100], bottom: [-60, 1100], drop: [0, 0], none: [0, 0] };

/** A sheet that slides (or drops) onto the page at t0 and settles; optional slide-out at t1.
 * Children are drawn in sheet-local coordinates (0..w, 0..h). */
export const Paper: React.FC<{
  x: number; y: number; w: number; h: number; t0: number; t1?: number; rot?: number; from?: From;
  bg?: string; ruled?: boolean; shadow?: boolean; children?: React.ReactNode;
}> = ({ x, y, w, h, t0, t1, rot = 0, from = "right", bg = PAPER, ruled, shadow = true, children }) => {
  const t = useT();
  if (t < t0 - 0.05 || (t1 !== undefined && t > t1 + 0.7)) return null;
  const p = easeOut((t - t0) / 0.55);
  const out = t1 === undefined ? 0 : clamp01((t - t1) / 0.6) ** 2;
  const [ox, oy] = OFF[from];
  let dx = ox * (1 - p) - ox * out, dy = oy * (1 - p) - oy * out, s = 1, op = 1;
  if (from === "drop") { s = 1.25 - 0.25 * backOut(clamp01((t - t0) / 0.4)); op = clamp01((t - t0) / 0.15); }
  if (from === "none") op = clamp01((t - t0) / 0.3);
  const settle = rot + (from === "drop" || from === "none" ? 0 : (1 - p) * (from === "left" ? -8 : 8));
  return (
    <g transform={`translate(${x + dx + w / 2} ${y + dy + h / 2}) rotate(${settle}) scale(${s}) translate(${-w / 2} ${-h / 2})`} opacity={op * (1 - out)}>
      <rect width={w} height={h} fill={bg} filter={shadow ? "url(#af-shadow)" : undefined} />
      {ruled ? <rect width={w} height={h} fill="url(#af-rule)" /> : null}
      {children}
    </g>
  );
};

/** A rubber stamp that slams down at t0 (overshoot scale, ink texture). Centred on (x, y). */
export const Stamp: React.FC<{ x: number; y: number; t0: number; text: string; color?: string; size?: number; rot?: number; t1?: number }> = ({ x, y, t0, text, color = RED_INK, size = 64, rot = -8, t1 }) => {
  const t = useT();
  if (t < t0 || (t1 !== undefined && t > t1 + 0.4)) return null;
  const p = clamp01((t - t0) / 0.13);
  const s = 1.9 - 0.9 * p;
  const op = (0.35 + 0.5 * p) * (t1 === undefined ? 1 : 1 - clamp01((t - t1) / 0.4));
  // box from the MEASURED text (+ letter spacing) with padding on every side, never from the character count
  const w = measureText(text, size, TYPE, "bold") + size * 0.08 * text.length + size * 0.9, h = size * 1.5;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={op} filter="url(#af-rough)">
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={size * 0.12} fill="none" stroke={color} strokeWidth={size * 0.11} />
      <text y={size * 0.36} fontSize={size} fontFamily={TYPE} fontWeight="bold" letterSpacing={size * 0.08} fill={color} textAnchor="middle">{text}</text>
    </g>
  );
};

/** A push pin that drops in at t0 (shadow first, then the head). */
export const Pin: React.FC<{ x: number; y: number; t0: number; color?: string; r?: number }> = ({ x, y, t0, color = "#D9473B", r = 11 }) => {
  const t = useT();
  if (t < t0) return null;
  const p = backOut(clamp01((t - t0) / 0.25));
  return (
    <g transform={`translate(${x} ${y}) scale(${0.4 + 0.6 * p})`} opacity={clamp01((t - t0) / 0.1)}>
      <ellipse cx={r * 0.5} cy={r * 0.7} rx={r} ry={r * 0.6} fill="#000" opacity={0.35} />
      <circle r={r} fill={color} />
      <circle r={r * 0.62} fill="#000" opacity={0.18} />
      <circle cx={-r * 0.35} cy={-r * 0.35} r={r * 0.3} fill="#fff" opacity={0.6} />
    </g>
  );
};

/** A paperclip (top-left of a sheet), clips on at t0. */
export const Paperclip: React.FC<{ x: number; y: number; t0: number; rot?: number; s?: number }> = ({ x, y, t0, rot = -12, s = 1 }) => {
  const t = useT();
  if (t < t0) return null;
  const p = easeOut((t - t0) / 0.3);
  return (
    <g transform={`translate(${x} ${y - 30 * (1 - p)}) rotate(${rot}) scale(${s})`} opacity={p}>
      <path d="M0 0 V70 a14 14 0 0 0 28 0 V12 a9 9 0 0 0 -18 0 V60" fill="none" stroke="#8C949E" strokeWidth={4.5} strokeLinecap="round" />
    </g>
  );
};

/** Handwriting: the line is revealed left to right over dur seconds (a pen writing). */
export const HandText: React.FC<{ x: number; y: number; t0: number; text: string; dur?: number; size?: number; color?: string; rot?: number; anchor?: "start" | "middle"; t1?: number; weight?: number }> = ({ x, y, t0, text, dur, size = 40, color = RED_INK, rot = -2, anchor = "start", t1, weight = 600 }) => {
  const t = useT();
  const id = React.useId().replace(/:/g, "");
  if (t < t0 || (t1 !== undefined && t > t1 + 0.4)) return null;
  const w = measureText(text, size, HAND, weight);
  const d = dur ?? Math.max(0.5, text.length * 0.045);
  const p = clamp01((t - t0) / d);
  const x0 = anchor === "middle" ? -w / 2 : 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={t1 === undefined ? 1 : 1 - clamp01((t - t1) / 0.4)}>
      <clipPath id={`hw${id}`}><rect x={x0 - 10} y={-size * 1.2} width={(w + 30) * p} height={size * 1.8} /></clipPath>
      <text clipPath={`url(#hw${id})`} x={x0} fontSize={size} fontFamily={HAND} fontWeight={weight} fill={color}>{text}</text>
    </g>
  );
};

/** Typewriter text: characters appear at cps (chars per second). */
export const TypeText: React.FC<{ x: number; y: number; t0: number; text: string; cps?: number; size?: number; color?: string; anchor?: "start" | "middle"; weight?: string | number; spacing?: number }> = ({ x, y, t0, text, cps = 28, size = 30, color = INK, anchor = "start", weight = "normal", spacing = 0 }) => {
  const t = useT();
  if (t < t0) return null;
  const n = Math.min(text.length, Math.floor((t - t0) * cps) + 1);
  return <text x={x} y={y} fontSize={size} fontFamily={TYPE} fill={color} textAnchor={anchor} fontWeight={weight} letterSpacing={spacing}>{text.slice(0, n)}</text>;
};

/** A yellow sticky note that peels on at t0 (unrolls from its top edge). Children in note coords. */
export const Sticky: React.FC<{ x: number; y: number; w?: number; h?: number; t0: number; rot?: number; color?: string; lines?: string[]; size?: number; t1?: number; children?: React.ReactNode }> = ({ x, y, w = 300, h = 220, t0, rot = -4, color = "#FFE97A", lines = [], size = 36, t1, children }) => {
  const t = useT();
  if (t < t0 || (t1 !== undefined && t > t1 + 0.4)) return null;
  const p = backOut(clamp01((t - t0) / 0.35));
  const op = t1 === undefined ? 1 : 1 - clamp01((t - t1) / 0.4);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={op}>
      <g transform={`scale(1 ${0.05 + 0.95 * p})`}>
        <rect width={w} height={h} fill={color} filter="url(#af-soft)" />
        <rect width={w} height={h * 0.16} fill="#000" opacity={0.05} />
        {lines.length ? <FitText x={w * 0.09} y={h * 0.2} w={w * 0.82} h={h * 0.72} text={lines.join("|")} family={HAND} weight={600} color="#333" maxSize={size} /> : null}
        {children}
      </g>
    </g>
  );
};

/** Letterhead body for an official document (press release, notice). Recreated, no crests or logos. */
export const Letterhead: React.FC<{ w: number; org: string; kind?: string; date?: string; t0: number; body?: string[]; big?: string; bigColor?: string; size?: number }> = ({ w, org, kind = "NEWS RELEASE", date, t0, body = [], big, bigColor = INK, size = 26 }) => (
  <g>
    <text x={44} y={64} fontSize={size * 0.9} fontFamily={TYPE} letterSpacing={3} fill="#555">{org}</text>
    <rect x={44} y={80} width={w - 88} height={3} fill={INK} opacity={0.6} />
    <text x={44} y={120} fontSize={size * 0.8} fontFamily={TYPE} fontWeight="bold" letterSpacing={2} fill={INK}>{kind}</text>
    {date ? <text x={w - 44} y={120} fontSize={size * 0.8} fontFamily={TYPE} fill="#555" textAnchor="end">{date}</text> : null}
    {big ? <TypeText x={w / 2} y={250} t0={t0 + 0.4} text={big} cps={14} size={fitText(big, w - 120, size * 3.4 * 1.2, TYPE, { maxSize: size * 3.4, weight: "bold" }).size} color={bigColor} anchor="middle" weight="bold" /> : null}
    {body.map((l, i) => <TypeText key={i} x={44} y={(big ? 330 : 180) + i * size * 1.5} t0={t0 + 0.4 + i * 0.25} text={l} size={size} cps={60} />)}
  </g>
);

/** A recreated newspaper-style headline card (outlet + headline + grey column lines). Paraphrase or a quote under 15 words. */
export const Headline: React.FC<{ w: number; h: number; outlet: string; lines: string[]; size?: number; date?: string }> = ({ w, h, outlet, lines, size = 44, date }) => (
  <g>
    <text x={w / 2} y={62} fontSize={36} fontFamily={SERIF} fontWeight="bold" textAnchor="middle" fill={INK}>{outlet}</text>
    {date ? <text x={w / 2} y={92} fontSize={18} fontFamily={TYPE} textAnchor="middle" fill="#666">{date}</text> : null}
    <rect x={30} y={104} width={w - 60} height={2} fill={INK} />
    <FitText x={36} y={118} w={w - 72} h={Math.min(h - 150, lines.length * size * 1.2 + 10)} text={lines.join("|")} family={SERIF} weight="bold" color={INK} maxSize={size} valign="top" />
    {Array.from({ length: Math.max(0, Math.floor((h - (190 + lines.length * size * 1.15)) / 22)) }, (_, i) => (
      <rect key={i} x={36 + (i % 2) * ((w - 72) / 2 + 8)} y={190 + lines.length * size * 1.15 + Math.floor(i / 2) * 44} width={(w - 88) / 2} height={9} fill="#BDB6A8" />
    ))}
  </g>
);

/** Red margin note in the channel's own hand, signed "our read" (opinion shown as opinion). */
export const OurRead: React.FC<{ x: number; y: number; t0: number; lines: string[]; size?: number; rot?: number; sign?: boolean }> = ({ x, y, t0, lines, size = 40, rot = -3, sign = true }) => {
  let tt = t0;
  return (
    <g>
      {lines.map((l, i) => {
        const el = <HandText key={i} x={x} y={y + i * size * 1.25} t0={tt} text={l} size={size} rot={rot} />;
        tt += Math.max(0.5, l.length * 0.045) + 0.1;
        return el;
      })}
      {sign ? <HandText x={x + 20} y={y + lines.length * size * 1.25 + 8} t0={tt + 0.1} text="— our read" size={size * 0.7} rot={rot} /> : null}
    </g>
  );
};

/** Circle-scribble around a spot, drawn by hand at t0. */
export const Scribble: React.FC<{ cx: number; cy: number; rx: number; ry: number; t0: number; color?: string; width?: number; dur?: number }> = ({ cx, cy, rx, ry, t0, color = RED_INK, width = 5, dur = 0.5 }) => {
  const t = useT();
  if (t < t0) return null;
  const p = clamp01((t - t0) / dur);
  const d = `M${cx + rx} ${cy} A${rx} ${ry} 0 1 1 ${cx + rx * 0.98} ${cy - ry * 0.12} L${cx + rx * 1.05} ${cy - ry * 0.25}`;
  const L = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2) + 40;
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} transform={`rotate(-6 ${cx} ${cy})`} />;
};

/** A brass dial (gauge) whose needle moves from `from` to `to` (fractions 0..1 of the arc) between t0 and t1. */
export const Dial: React.FC<{ x: number; y: number; r?: number; t0: number; t1: number; from: number; to: number; label?: string; value?: string; t2?: number; from2?: number; to2?: number }> = ({ x, y, r = 150, t0, t1, from, to, label, value, t2, from2, to2 }) => {
  const t = useT();
  let v = from + (to - from) * easeOut((t - t0) / Math.max(0.05, t1 - t0));
  if (t2 !== undefined && from2 !== undefined && to2 !== undefined && t > t2) v = from2 + (to2 - from2) * easeOut((t - t2) / 0.9);
  const ang = (-200 + 220 * v) * (Math.PI / 180);
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 16} fill="#8A6A2E" filter="url(#af-soft)" />
      <circle r={r + 6} fill="#C9A35A" />
      <circle r={r} fill={PAPER} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (-200 + (220 * i) / 11) * (Math.PI / 180);
        return <line key={i} x1={Math.cos(a) * r * 0.82} y1={Math.sin(a) * r * 0.82} x2={Math.cos(a) * r * 0.95} y2={Math.sin(a) * r * 0.95} stroke={INK} strokeWidth={i % 5 === 0 ? 5 : 3} />;
      })}
      {label ? <text y={r * 0.42} fontSize={r * 0.17} fontFamily={TYPE} fill="#555" textAnchor="middle">{label}</text> : null}
      {value ? <text y={r * 0.7} fontSize={r * 0.27} fontFamily={TYPE} fontWeight="bold" fill={RED_INK} textAnchor="middle">{value}</text> : null}
      <line x1={0} y1={0} x2={Math.cos(ang) * r * 0.78} y2={Math.sin(ang) * r * 0.78} stroke={RED_INK} strokeWidth={8} strokeLinecap="round" />
      <circle r={14} fill={INK} />
    </g>
  );
};

/** A self-drawing ink line chart (points in chart coords: x 0..1, y 0..1, drawn between t0 and t1). */
export const InkLine: React.FC<{ pts: [number, number][]; x: number; y: number; w: number; h: number; t0: number; t1: number; color: string; width?: number; label?: string; labelSize?: number }> = ({ pts, x, y, w, h, t0, t1, color, width = 7, label, labelSize = 40 }) => {
  const t = useT();
  if (t < t0) return null;
  const p = clamp01((t - t0) / (t1 - t0));
  const P = pts.map(([a, b]) => [x + a * w, y + h - b * h] as [number, number]);
  // cut the polyline at fraction p of its length
  const seg = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1]));
  const L = seg.reduce((a, b) => a + b, 0);
  let rem = p * L; const out: [number, number][] = [P[0]];
  for (let i = 0; i < seg.length; i++) {
    if (rem >= seg[i]) { out.push(P[i + 1]); rem -= seg[i]; }
    else { const f = rem / seg[i]; out.push([P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]); break; }
  }
  const tip = out[out.length - 1];
  return (
    <g>
      <polyline points={out.map((q) => q.join(",")).join(" ")} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={tip[0]} cy={tip[1]} r={width * 1.3} fill={color} />
      {label && p > 0.98 ? <text x={tip[0] + 18} y={tip[1] + labelSize * 0.35} fontSize={labelSize} fontFamily={TYPE} fontWeight="bold" fill={color}>{label}</text> : null}
    </g>
  );
};

/** Things that fall onto the page from above and pile up (falling papers, coins): one item per entry. */
export const Rain: React.FC<{ items: { x: number; y: number; t0: number; rot?: number }[]; fall?: number; children: (i: number) => React.ReactNode }> = ({ items, fall = 0.6, children }) => {
  const t = useT();
  return (
    <g>
      {items.map((it, i) => {
        if (t < it.t0) return null;
        const p = clamp01((t - it.t0) / fall);
        const yy = it.y - 1200 * (1 - p * p);
        const spin = (it.rot ?? 0) + (1 - p) * 120;
        return <g key={i} transform={`translate(${it.x} ${yy}) rotate(${spin})`}>{children(i)}</g>;
      })}
    </g>
  );
};

/** Handwritten words with a hand-drawn circle around them. The circle is sized from the MEASURED text plus
 * padding, so the words always sit inside it (owner, 2026-12-13). (x, y) = centre of the text. */
export const CircledText: React.FC<{ x: number; y: number; t0: number; text: string; size?: number; color?: string; rot?: number; padX?: number; padY?: number; circleAt?: number }> = ({ x, y, t0, text, size = 44, color = RED_INK, rot = -4, padX, padY, circleAt }) => {
  const w = measureText(text, size, HAND, 600);
  // an ellipse only contains a box if it is wider than the box: rx = 1.2 x half-width (+ padding)
  const rx = (w / 2) * 1.2 + (padX ?? size * 0.45), ry = size * 0.6 + (padY ?? size * 0.75);
  return (
    <g transform={`rotate(${rot} ${x} ${y})`}>
      <HandText x={x} y={y + size * 0.32} t0={t0} text={text} size={size} color={color} rot={0} anchor="middle" />
      <Scribble cx={x} cy={y} rx={rx} ry={ry} t0={circleAt ?? t0 + Math.max(0.5, text.length * 0.045) + 0.1} color={color} />
    </g>
  );
};
