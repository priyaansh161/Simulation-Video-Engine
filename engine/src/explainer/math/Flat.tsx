import { measureText } from "./TextFit";
import React from "react";
import { AbsoluteFill, Audio, Sequence, random, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, easeOut } from "./mathTheme";

// Colourful flat-2D layer for explainer videos (from video 11's approved style test, 2026-12-10).
// Everything is timed in absolute seconds (t0/t1), like the rest of the kit. Shapes live inside a
// 1920x1080 <Svg>; give each scene a <Defs id="x"> and pass that id to pieces that cast a paper shadow.
export const FLAT_TITLE = '"Segoe UI Black", "Segoe UI", system-ui, sans-serif';
export const FLAT_BODY = '"Segoe UI", system-ui, sans-serif';
export const FLAT_SERIF = 'Georgia, "Times New Roman", serif';
export const FLAT_TYPE = '"Courier New", "Cascadia Mono", monospace';

export const useT = () => useCurrentFrame() / useVideoConfig().fps;
export const backOut = (x: number) => { const c1 = 1.9, c3 = c1 + 1; const v = clamp01(x); return 1 + c3 * Math.pow(v - 1, 3) + c1 * Math.pow(v - 1, 2); };
export const fade = (t: number, t0: number, t1?: number, d = 0.35) => clamp01((t - t0) / d) * (t1 === undefined ? 1 : 1 - clamp01((t - t1) / d));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// ---------- shared pieces ----------

/** Flat "paper-cut" drop shadow, one per scene svg. */
export const Defs: React.FC<{ id: string; shadow?: string }> = ({ id, shadow = "#000" }) => (
  <defs>
    <filter id={`sh-${id}`} x="-20%" y="-20%" width="140%" height="160%">
      <feDropShadow dx={0} dy={9} stdDeviation={0} floodColor={shadow} floodOpacity={0.32} />
    </filter>
    <filter id={`glow-${id}`} x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation={10} result="b" />
      <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
  </defs>
);

/** Static paper grain over the whole frame (keeps flat colour from looking cheap). */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.07 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, mixBlendMode: "overlay", opacity }}>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency={0.85} numOctaves={2} seed={7} /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width={1920} height={1080} filter="url(#grain)" />
  </svg>
);

/** A scene layer: circle-wipes in at `a` from (cx, cy), unmounts after `b`.
 * `drift` = a slow camera sway of the contents (keeps held beats alive: motion check fails on >2 s still frames). */
export const Scene: React.FC<{ a: number; b: number; cx?: number; cy?: number; bg: string; filter?: string; drift?: boolean; children: React.ReactNode }> = ({ a, b, cx = 960, cy = 540, bg, filter, drift, children }) => {
  const t = useT();
  if (t < a || t > b) return null;
  const r = easeOut((t - a) / 0.75) * 2300;
  const k = 1.02 + 0.015 * Math.sin((2 * Math.PI * t) / 13);
  const dx = 10 * Math.sin((2 * Math.PI * t) / 21), dy = 7 * Math.sin((2 * Math.PI * t) / 17 + 1);
  return (
    <AbsoluteFill style={{ clipPath: a === 0 ? undefined : `circle(${r}px at ${cx}px ${cy}px)`, background: bg, filter }}>
      {drift ? <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${k})` }}>{children}</AbsoluteFill> : children}
    </AbsoluteFill>
  );
};

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>{children}</svg>
);

/** Pops in with overshoot around (x, y); fades out at t1. */
export const Pop: React.FC<{ x: number; y: number; t0: number; t1?: number; rot?: number; from?: number; children: React.ReactNode }> = ({ x, y, t0, t1, rot = 0, from = 0, children }) => {
  const t = useT();
  if (t < t0) return null;
  const s = lerp(from, 1, backOut((t - t0) / 0.38));
  const o = fade(t, t0, t1, 0.15);
  if (o <= 0) return null;
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>{children}</g>;
};

/** Text that rises + fades in. */
export const Txt: React.FC<{ x: number; y: number; t0: number; t1?: number; size?: number; color: string; font?: string; anchor?: "start" | "middle" | "end"; weight?: number; children: React.ReactNode }> = ({ x, y, t0, t1, size = 48, color, font = FLAT_BODY, anchor = "start", weight = 600, children }) => {
  const t = useT();
  const o = fade(t, t0, t1);
  if (o <= 0) return null;
  const rise = (1 - easeOut((t - t0) / 0.4)) * 16;
  return <text x={x} y={y + rise} fill={color} fontSize={size} fontFamily={font} fontWeight={weight} textAnchor={anchor} opacity={o}>{children}</text>;
};

/** A stroke that draws itself between t0 and t1 (pathLength trick, no measuring). */
export const Draw: React.FC<{ d: string; t0: number; t1: number; color: string; width?: number; dash?: string; fadeAt?: number }> = ({ d, t0, t1, color, width = 10, dash, fadeAt }) => {
  const t = useT();
  const p = easeOut((t - t0) / (t1 - t0));
  if (p <= 0) return null;
  const o = fadeAt === undefined ? 1 : 1 - clamp01((t - fadeAt) / 0.3);
  if (dash) {
    return (
      <g opacity={o}>
        <mask id={`m-${t0}`}><path d={d} pathLength={1} stroke="#fff" strokeWidth={width + 6} fill="none" strokeDasharray="1 1" strokeDashoffset={1 - p} /></mask>
        <path d={d} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeDasharray={dash} mask={`url(#m-${t0})`} />
      </g>
    );
  }
  return <path d={d} pathLength={1} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - p} opacity={o} />;
};

/** A heading in a coloured pill (the "chapter question"), top-left. */
export const Chapter: React.FC<{ t0: number; t1?: number; bg: string; fg: string; id: string; children: string }> = ({ t0, t1, bg, fg, id, children }) => {
  const t = useT();
  const o = fade(t, t0, t1);
  if (o <= 0) return null;
  const w = measureText(children, 56, FLAT_TITLE) + 90; // measured, never guessed from the character count
  const p = easeOut((t - t0) / 0.5);
  return (
    <g opacity={o} filter={`url(#sh-${id})`}>
      <rect x={100} y={64} width={w * p} height={92} rx={46} fill={bg} />
      <text x={145} y={127} fill={fg} fontSize={56} fontFamily={FLAT_TITLE} opacity={clamp01((t - t0 - 0.25) / 0.3)}>{children}</text>
    </g>
  );
};

export const Sfx: React.FC<{ src: string; t0: number; dur?: number; vol?: number; loop?: boolean; rate?: number }> = ({ src, t0, dur = 1, vol = 0.4, loop, rate }) => {
  const { fps } = useVideoConfig();
  const n = Math.max(1, Math.round(dur * fps));
  return (
    <Sequence from={Math.round(t0 * fps)} durationInFrames={n} layout="none">
      <Audio src={src} loop={loop} playbackRate={rate} volume={(f) => vol * Math.min(1, f / 2, (n - f) / 4)} />
    </Sequence>
  );
};

export const CaseCard: React.FC<{ x: number; y: number; t0: number; rot: number; year: string; title: string; icon: React.ReactNode; accent: string; sh?: string; stamp?: string; stampAt?: number }> = ({ x, y, t0, rot, year, title, icon, accent, sh = "a", stamp: stampText = "TRUE", stampAt }) => {
  const t = useT();
  if (t < t0) return null;
  const s = lerp(1.9, 1, backOut((t - t0) / 0.28));
  const stamp = clamp01((t - (stampAt ?? t0 + 0.45)) / 0.15);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} filter={`url(#sh-${sh})`}>
      <path d="M-230 -150 h120 l20 -28 h110 l20 28 h-20 z" fill="#E9D7A8" />
      <rect x={-230} y={-150} width={460} height={300} rx={14} fill="#FFF4D6" />
      <rect x={-230} y={-150} width={460} height={58} rx={14} fill={accent} />
      <text x={-205} y={-110} fontSize={28} fontFamily={FLAT_TITLE} fill="#fff" letterSpacing={3}>CASE FILE · {year}</text>
      <g transform="translate(0 0)">{icon}</g>
      <text x={0} y={122} fontSize={30} fontFamily={FLAT_SERIF} fontWeight={700} fill="#2A1E12" textAnchor="middle">{title}</text>
      {stamp > 0 && (
        <g transform={`translate(150 -10) rotate(-14) scale(${lerp(1.6, 1, stamp)})`} opacity={stamp}>
          <rect x={-70} y={-28} width={140} height={56} rx={6} fill="none" stroke="#E0263A" strokeWidth={5} />
          <text y={12} fontSize={34} fontFamily={FLAT_TITLE} fill="#E0263A" textAnchor="middle">{stampText}</text>
        </g>
      )}
    </g>
  );
};

export const Door: React.FC<{ x: number; y: number; w: number; h: number; tClose: number; label: string; color: string; frame: string; id: string; fontSize?: number }> = ({ x, y, w, h, tClose, label, color, frame, id, fontSize }) => {
  const t = useT();
  // door swings from open (thin, angled) to shut, with a little bounce
  const p = t < tClose - 0.55 ? 0 : backOut((t - (tClose - 0.55)) / 0.55);
  const open = 1 - Math.min(1, p);
  const ww = w * lerp(1, 0.16, open);
  const skew = h * 0.08 * open;
  const shake = t > tClose && t < tClose + 0.25 ? Math.sin((t - tClose) * 90) * 5 * (1 - (t - tClose) / 0.25) : 0;
  return (
    <g transform={`translate(${shake} 0)`}>
      <rect x={x - 16} y={y - 16} width={w + 32} height={h + 16} rx={6} fill={frame} />
      <rect x={x} y={y} width={w} height={h} fill="#0B0A10" />
      {/* light spilling through while open */}
      <rect x={x + ww} y={y} width={Math.max(0, w - ww)} height={h} fill="#FFF3C4" opacity={0.85 * open} />
      <path d={`M${x} ${y} L${x + ww} ${y + skew} L${x + ww} ${y + h - skew} L${x} ${y + h} Z`} fill={color} filter={`url(#sh-${id})`} />
      {open < 0.5 && (
        <g opacity={1 - open * 2}>
          <rect x={x + w * 0.18} y={y + h * 0.3} width={w * 0.64} height={fontSize ? fontSize * 1.6 : 64} rx={8} fill={frame} />
          <text x={x + w / 2} y={y + h * 0.3 + (fontSize ? fontSize * 1.15 : 46)} fontSize={fontSize ?? 40} fontFamily={FLAT_TITLE} fill={color} textAnchor="middle">{label}</text>
          <circle cx={x + w * 0.82} cy={y + h * 0.58} r={Math.max(4, w * 0.04)} fill={frame} />
        </g>
      )}
      {/* dust puff on close */}
      {t > tClose && t < tClose + 0.6 && Array.from({ length: 8 }, (_, i) => {
        const a = t - tClose, sx = random(`d-${label}-${i}`) > 0.5 ? 1 : -1;
        return <circle key={i} cx={x + w / 2 + sx * (w / 2 + a * 120 * random(`dv-${label}-${i}`))} cy={y + h - a * 40 * random(`dy-${label}-${i}`)} r={6 + a * 30} fill="#fff" opacity={0.35 * (1 - a / 0.6)} />;
      })}
    </g>
  );
};

export const Bar: React.FC<{ x: number; base: number; h: number; t0: number; color: string; label: string; value: string; icon?: React.ReactNode; sh?: string }> = ({ x, base, h, t0, color, label, value, icon, sh = "c" }) => {
  const t = useT();
  const p = easeOut((t - t0) / 0.9);
  if (p <= 0) return null;
  const hh = h * p;
  return (
    <g>
      <rect x={x} y={base - hh} width={130} height={hh} rx={10} fill={color} filter={`url(#sh-${sh})`} />
      <text x={x + 65} y={base - hh - 20} fontSize={36} fontFamily={FLAT_TITLE} fill="#fff" textAnchor="middle" opacity={clamp01((t - t0 - 0.6) / 0.3)}>{value}</text>
      <text x={x + 65} y={base + 44} fontSize={23} fontFamily={FLAT_BODY} fontWeight={700} fill="#D9D3C2" textAnchor="middle" opacity={clamp01((t - t0) / 0.3)}>{label}</text>
      {icon && <g transform={`translate(${x + 65} ${base - hh / 2})`} opacity={clamp01((t - t0 - 0.5) / 0.3)}>{icon}</g>}
    </g>
  );
};

