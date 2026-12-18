import React from "react";
import { measureText } from "./TextFit";

/**
 * X-ray screening kit (v014 "Screened"; grammar from Lemo-Opuscar Security X-ray, rebuilt for Remotion SVG).
 * Everything is drawn in console coordinates (1920 x 1080). Material colours are reserved for matter:
 * organic orange, mixed green, metal blue, opaque black. Operator colours: amber review, red refused,
 * green cleared, pale grey "just intent", pale blue machine state.
 *
 * Put <XRayDefs id curtain/> once per svg, wrap scanned matter in <XRayImage id curtain>, which draws
 * the colour image left of the curtain (with the film look: density mottling, soft edges, halo, grain)
 * and a pale grey preview right of it.
 */

export const XR = {
  belt: "#070D17",
  beltHi: "#0B1524",
  slat: "#122036",
  chrome: "#8296B0",
  text: "#E8EEF5",
  machine: "#9CC8FF",
  amber: "#FFB23A",
  red: "#FF4A40",
  green: "#60E88C",
  intent: "#C3CCD8",
  plate: "#0A1320",
};
export const XR_MONO = "Consolas, 'Courier New', monospace";
export const XR_GROT = "Bahnschrift, 'Segoe UI', sans-serif";

/* ---------- time helpers (seconds) ---------- */
export const cl = (x: number) => Math.max(0, Math.min(1, x));
export const rr = (t: number, a: number, b: number) => cl((t - a) / (b - a));
export const eo = (x: number) => 1 - Math.pow(1 - cl(x), 3);
export const eio = (x: number) => {
  const v = cl(x);
  return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
};
export const back = (x: number, s = 1.6) => {
  const v = cl(x) - 1;
  return 1 + (s + 1) * v * v * v + s * v * v;
};
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** Belt travel with inertia: from a to b between t0 and t0+dur, decelerating, with a tiny settle. */
export const beltX = (t: number, t0: number, dur: number, a: number, b: number) => {
  const u = rr(t, t0, t0 + dur);
  const settle = u >= 1 ? Math.sin(rr(t, t0 + dur, t0 + dur + 0.25) * Math.PI) * 4 * Math.sign(a - b) * -1 : 0;
  return lerp(a, b, eo(u)) + settle;
};

/* ---------- materials ---------- */
export type XMat = "org" | "mix" | "met" | "opq";
const MAT: Record<string, string> = { org: "255,133,26", mix: "115,235,51", met: "46,122,255" };
const MATHI: Record<string, string> = { org: "255,196,130", mix: "196,255,160", met: "150,195,255" };
/** Fill/stroke props for X-ray matter. d = density 0..1 (thickness), sw = edge width (screen px). */
export const xs = (m: XMat, d = 0.5, sw = 2.4): any =>
  m === "opq"
    ? { fill: "#02050A", stroke: "rgb(80,150,255)", strokeWidth: sw + 1, vectorEffect: "non-scaling-stroke" }
    : {
        fill: `rgba(${MAT[m]},${0.03 + 0.62 * d})`,
        stroke: `rgba(${MATHI[m]},${0.5 + 0.45 * d})`,
        strokeWidth: sw,
        vectorEffect: "non-scaling-stroke",
        style: { mixBlendMode: "screen" },
      };
export const xline = (m: XMat, d = 0.6, sw = 3): any => ({
  fill: "none",
  stroke: m === "opq" ? "#02050A" : `rgba(${MATHI[m]},${0.45 + 0.5 * d})`,
  strokeWidth: sw,
  strokeLinecap: "round",
  vectorEffect: "non-scaling-stroke",
});

export const XRayDefs: React.FC<{ id: string; curtain: number }> = ({ id, curtain }) => (
  <defs>
    {/* the film look: lumpy density, soft edge, halo; userSpace so it stays put under zoom */}
    <filter id={`${id}-film`} filterUnits="userSpaceOnUse" x={-400} y={-400} width={2720} height={1880} colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves="3" seed="3" result="lump" />
      <feDisplacementMap in="SourceGraphic" in2="lump" scale="4" xChannelSelector="R" yChannelSelector="G" result="wob" />
      <feColorMatrix in="lump" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="lumpg" />
      <feGaussianBlur in="wob" stdDeviation="0.8" result="soft" />
      <feComposite in="soft" in2="lumpg" operator="arithmetic" k1="0.95" k2="0.45" k3="0" k4="0" result="mott" />
      <feGaussianBlur in="wob" stdDeviation="7" result="halo" />
      <feComponentTransfer in="halo" result="halo2">
        <feFuncA type="linear" slope="0.45" />
      </feComponentTransfer>
      <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="11" result="gr" />
      <feColorMatrix in="gr" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.6 0 0 0 -0.32" result="grw" />
      <feComposite in="grw" in2="soft" operator="in" result="grain" />
      <feMerge>
        <feMergeNode in="halo2" />
        <feMergeNode in="mott" />
        <feMergeNode in="grain" />
      </feMerge>
    </filter>
    <filter id={`${id}-glow`} x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="3" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id={`${id}-bigglow`} x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="10" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <pattern id={`${id}-weave`} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
      <path d="M0 0 L9 0 M0 4.5 L9 4.5" stroke={`rgba(${MATHI.org},0.2)`} strokeWidth="1.1" />
    </pattern>
    <pattern id={`${id}-scan`} width="4" height="3" patternUnits="userSpaceOnUse">
      <rect width="4" height="1" fill="#000" opacity="0.28" />
    </pattern>
    <clipPath id={`${id}-L`}>
      <rect x={-2000} y={-2000} width={curtain + 2000} height={6000} />
    </clipPath>
    <clipPath id={`${id}-R`}>
      <rect x={curtain} y={-2000} width={6000} height={6000} />
    </clipPath>
  </defs>
);

/** Scanned matter: colour + film look left of the curtain, pale grey preview to the right.
 *  `clipSpace` children are in the same coordinates as the curtain (apply camera transforms inside via `inner`). */
export const XRayImage: React.FC<{ id: string; children: React.ReactNode; preview?: boolean; look?: boolean }> = ({ id, children, preview = true, look = true }) => (
  <g>
    <g clipPath={`url(#${id}-L)`}>
      <g filter={look ? `url(#${id}-film)` : undefined}>{children}</g>
    </g>
    {preview && (
      <g clipPath={`url(#${id}-R)`} style={{ filter: "grayscale(1) brightness(1.55)", opacity: 0.33 }}>
        {children}
      </g>
    )}
  </g>
);

/** Belt band: dark ground, moving slats, rails. `off` = belt travel in px (grows as the belt runs). */
export const Belt: React.FC<{ off: number; y?: number; h?: number; x0?: number; x1?: number; curtain?: number | null; id?: string; label?: boolean }> = ({
  off,
  y = 210,
  h = 720,
  x0 = -400,
  x1 = 2320,
  curtain = null,
  id = "xr",
  label = true,
}) => {
  const n = Math.ceil((x1 - x0) / 60) + 2;
  return (
    <g>
      <rect x={x0} y={y} width={x1 - x0} height={h} fill={XR.beltHi} />
      {Array.from({ length: n }, (_, i) => {
        const span = n * 60;
        const x = x0 + ((((i * 60 - off) % span) + span) % span);
        return <line key={i} x1={x} y1={y} x2={x} y2={y + h} stroke={XR.slat} strokeWidth={2} />;
      })}
      <line x1={x0} y1={y} x2={x1} y2={y} stroke="#1A2B44" strokeWidth={3} />
      <line x1={x0} y1={y + h} x2={x1} y2={y + h} stroke="#1A2B44" strokeWidth={3} />
      {curtain !== null && (
        <g>
          <line x1={curtain} y1={y - 30} x2={curtain} y2={y + h + 30} stroke={XR.machine} strokeOpacity={0.55} strokeWidth={2} filter={`url(#${id}-glow)`} />
          {label && (
            <text x={curtain + 12} y={y - 10} fontFamily={XR_MONO} fontSize={18} fill={XR.chrome} letterSpacing={2}>
              X-RAY
            </text>
          )}
        </g>
      )}
    </g>
  );
};

/* ---------- operator overlays (console coordinates) ---------- */
export type PlateRow = { k: string; v?: string; t0: number; color?: string };
/** Reading panel; rows appear at their t0 behind a reveal line. Width grows to fit the longest row. */
export const Plate: React.FC<{ x: number; y: number; rows: PlateRow[]; t: number; title?: string; w?: number; size?: number; t1?: number }> = ({
  x,
  y,
  rows,
  t,
  title,
  w = 560,
  size = 30,
  t1,
}) => {
  const shown = rows.filter((rw) => t >= rw.t0);
  if (!shown.length) return null;
  const out = t1 === undefined ? 0 : rr(t, t1, t1 + 0.25);
  if (out >= 1) return null;
  const t0 = rows[0].t0;
  const reveal = eo(rr(t, t0, t0 + 0.3));
  const rowH = size * 1.75;
  const head = title ? size * 1.9 : size * 0.6;
  const need = Math.max(
    title ? measureText(title, size * 0.75, XR_MONO, 400) + 60 : 0,
    ...rows.map((rw) => (rw.v ? measureText(rw.k, size * 0.75, XR_MONO, 400) + measureText(rw.v, size * 1.05, XR_MONO, 700) + 90 : measureText(rw.k, size, XR_MONO, 700) + 60)),
  );
  const W = Math.max(w, need);
  const h = head + shown.length * rowH + size * 0.4;
  const cid = `pl-${Math.round(x)}-${Math.round(y)}`;
  return (
    <g transform={`translate(${x} ${y})`} fontFamily={XR_MONO} opacity={1 - out}>
      <clipPath id={cid}>
        <rect width={W * reveal} height={h} />
      </clipPath>
      <g clipPath={`url(#${cid})`}>
        <rect width={W} height={h} fill={XR.plate} opacity={0.94} stroke="#22344F" strokeWidth={2} />
        <rect width={5} height={h} fill={XR.machine} opacity={0.8} />
        {title && (
          <text x={26} y={size * 1.3} fontSize={size * 0.75} fill={XR.chrome} letterSpacing={3}>
            {title}
          </text>
        )}
        {shown.map((rw, i) => {
          const a = eo(rr(t, rw.t0, rw.t0 + 0.25));
          const yy = head + i * rowH + size * 1.15;
          return (
            <g key={rw.k + i} opacity={a} transform={`translate(${(1 - a) * 20} 0)`}>
              <text x={26} y={yy} fontSize={rw.v ? size * 0.75 : size} fill={rw.v ? XR.chrome : rw.color ?? XR.text} letterSpacing={1.5} fontWeight={rw.v ? 400 : 700}>
                {rw.k}
              </text>
              {rw.v && (
                <text x={W - 26} y={yy} fontSize={size * 1.05} fill={rw.color ?? XR.text} textAnchor="end" fontWeight={700} letterSpacing={1}>
                  {rw.v}
                </text>
              )}
            </g>
          );
        })}
      </g>
    </g>
  );
};

/** Verdict stamp: icon + word in a measured plate; slams from 1.5x in 0.16 s. */
export const Verdict: React.FC<{ x: number; y: number; t: number; t0: number; word: string; color: string; icon: "tick" | "cross" | "bang" | "dash"; size?: number; rot?: number; t1?: number }> = ({
  x,
  y,
  t,
  t0,
  word,
  color,
  icon,
  size = 40,
  rot = -3,
  t1,
}) => {
  if (t < t0) return null;
  const out = t1 === undefined ? 0 : rr(t, t1, t1 + 0.25);
  if (out >= 1) return null;
  const p = rr(t, t0, t0 + 0.16);
  const s = 1.5 - 0.5 * eo(p);
  const tw = measureText(word, size, XR_MONO, 700) + word.length * size * 0.075;
  const w = tw + size * 3;
  const h = size * 2.1;
  const ic = size * 0.45;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`} opacity={(0.3 + 0.7 * p) * (1 - out)} fontFamily={XR_MONO}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={XR.plate} fillOpacity={0.9} stroke={color} strokeWidth={size * 0.12} />
      <g transform={`translate(${-w / 2 + size * 1.25} 0)`} stroke={color} strokeWidth={size * 0.17} fill="none" strokeLinecap="round">
        {icon === "tick" && <path d={`M${-ic},${ic * 0.1} L${-ic * 0.2},${ic * 0.8} L${ic * 1.1},${-ic * 0.8}`} />}
        {icon === "cross" && <path d={`M${-ic},${-ic} L${ic},${ic} M${ic},${-ic} L${-ic},${ic}`} />}
        {icon === "bang" && (
          <g>
            <path d={`M0,${-ic * 1.1} L0,${ic * 0.35}`} />
            <circle cx={0} cy={ic * 0.95} r={size * 0.06} fill={color} />
          </g>
        )}
        {icon === "dash" && <path d={`M${-ic},0 L${ic},0`} />}
      </g>
      <text x={-w / 2 + size * 2.3} y={size * 0.35} fontSize={size} fontWeight={700} fill={color} letterSpacing={size * 0.075}>
        {word}
      </text>
    </g>
  );
};

/** Operator box: corners drag open in 0.28 s; the rest of the image dims. */
export const OpBox: React.FC<{ x: number; y: number; w: number; h: number; t: number; t0: number; t1?: number; color?: string; dim?: boolean }> = ({
  x,
  y,
  w,
  h,
  t,
  t0,
  t1,
  color = XR.amber,
  dim = true,
}) => {
  if (t < t0) return null;
  const out = t1 === undefined ? 0 : rr(t, t1, t1 + 0.2);
  if (out >= 1) return null;
  const p = eo(rr(t, t0, t0 + 0.28));
  const ww = w * p;
  const hh = h * p;
  const k = Math.min(30, w * 0.2, h * 0.2);
  return (
    <g opacity={1 - out}>
      {dim && <path d={`M-4000,-4000 H6000 V6000 H-4000 Z M${x},${y} V${y + hh} H${x + ww} V${y} Z`} fill="#000" opacity={0.42 * p} fillRule="evenodd" />}
      <g stroke={color} strokeWidth={4} fill="none" vectorEffect="non-scaling-stroke">
        <rect x={x} y={y} width={ww} height={hh} strokeOpacity={0.35} strokeWidth={2} vectorEffect="non-scaling-stroke" />
        <path vectorEffect="non-scaling-stroke" d={`M${x},${y + k} V${y} H${x + k} M${x + ww - k},${y} H${x + ww} V${y + k} M${x + ww},${y + hh - k} V${y + hh} H${x + ww - k} M${x + k},${y + hh} H${x} V${y + hh - k}`} />
      </g>
    </g>
  );
};

/** Leader label (boxless): dot on the object, hairline, mono text. */
export const Tag: React.FC<{ x: number; y: number; tx: number; ty: number; t: number; t0: number; t1?: number; text: string; sub?: string; color?: string; size?: number; anchor?: "start" | "end" }> = ({
  x,
  y,
  tx,
  ty,
  t,
  t0,
  t1,
  text,
  sub,
  color = XR.text,
  size = 28,
  anchor = "start",
}) => {
  if (t < t0) return null;
  const out = t1 === undefined ? 0 : rr(t, t1, t1 + 0.25);
  if (out >= 1) return null;
  const p = eo(rr(t, t0, t0 + 0.35));
  const ex = lerp(x, tx, p);
  const ey = lerp(y, ty, p);
  return (
    <g opacity={1 - out} fontFamily={XR_MONO}>
      <circle cx={x} cy={y} r={5} fill={color} />
      <line x1={x} y1={y} x2={ex} y2={ey} stroke={color} strokeWidth={2} opacity={0.8} />
      <g opacity={rr(t, t0 + 0.2, t0 + 0.45)}>
        <text x={tx + (anchor === "start" ? 10 : -10)} y={ty - 6} fontSize={size} fontWeight={700} fill={color} letterSpacing={2} textAnchor={anchor}>
          {text}
        </text>
        {sub && (
          <text x={tx + (anchor === "start" ? 10 : -10)} y={ty + size * 0.95} fontSize={size * 0.68} fill={XR.chrome} letterSpacing={2} textAnchor={anchor}>
            {sub}
          </text>
        )}
      </g>
    </g>
  );
};

/* ---------- props (all centred on 0,0; scale with transform) ---------- */
type P = { x: number; y: number; s?: number; rot?: number; children?: React.ReactNode };
const G: React.FC<P> = ({ x, y, s = 1, rot = 0, children }) => <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>{children}</g>;

export const Suitcase: React.FC<P & { w?: number; h?: number; dense?: number; mat?: XMat }> = ({ w = 360, h = 250, dense = 0.12, mat = "org", children, ...p }) => (
  <G {...p}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={24} {...xs(mat, dense, 4)} />
    <rect x={-w / 2 + 10} y={-h / 2 + 10} width={w - 20} height={h - 20} rx={18} {...xs("org", 0.06, 1)} />
    {/* zip teeth */}
    <path d={`M${-w / 2 + 14},${-h / 2 + 6} H${w / 2 - 14}`} {...xline("met", 0.7, 2)} strokeDasharray="3 4" />
    <rect x={-w / 2 + 22} y={-h / 2 + 18} width={10} height={h - 36} {...xs("met", 0.6, 1.5)} />
    <rect x={-w / 2 + 44} y={-h / 2 + 18} width={10} height={h - 36} {...xs("met", 0.6, 1.5)} />
    <rect x={-46} y={-h / 2 - 24} width={92} height={26} rx={8} {...xline("met", 0.7, 3)} />
    <circle cx={-w / 2 + 36} cy={h / 2 - 6} r={14} {...xs("met", 0.8)} />
    <circle cx={w / 2 - 36} cy={h / 2 - 6} r={14} {...xs("met", 0.8)} />
    {children}
  </G>
);

export const Pouch: React.FC<P & { w?: number; h?: number; id?: string; d?: number }> = ({ w = 420, h = 280, id = "xr", d = 0.22, children, ...p }) => {
  const path = `M${-w / 2 + 30},${-h / 2} H${w / 2 - 30} Q${w / 2},${-h / 2} ${w / 2},${-h / 2 + 30} V${h / 2 - 30} Q${w / 2},${h / 2} ${w / 2 - 30},${h / 2} H${-w / 2 + 30} Q${-w / 2},${h / 2} ${-w / 2},${h / 2 - 30} V${-h / 2 + 30} Q${-w / 2},${-h / 2} ${-w / 2 + 30},${-h / 2} Z`;
  return (
    <G {...p}>
      <path d={path} {...xs("org", d, 3)} />
      <path d={path} fill={`url(#${id}-weave)`} />
      {Array.from({ length: Math.floor((w - 40) / 30) }, (_, i) => (
        <rect key={i} x={-w / 2 + 20 + i * 30} y={-h / 2 - 7} width={16} height={12} {...xs("met", 0.8, 1)} />
      ))}
      <path d={`M${-w / 2 + 40},${-h / 2 - 10} Q0,${-h / 2 - 60} ${w / 2 - 40},${-h / 2 - 10}`} {...xline("org", 0.6, 6)} />
      {children}
    </G>
  );
};

export const Sheet: React.FC<P & { w?: number; h?: number; d?: number; lines?: number }> = ({ w = 150, h = 200, d = 0.14, lines = 5, ...p }) => (
  <G {...p}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} {...xs("org", d, 1.6)} />
    {Array.from({ length: lines }, (_, i) => (
      <rect key={i} x={-w / 2 + w * 0.12} y={-h / 2 + h * 0.15 + i * (h * 0.7) / lines} width={w * 0.76 - (i === lines - 1 ? w * 0.25 : 0)} height={Math.max(2, h * 0.02)} {...xs("org", d + 0.14, 0.8)} />
    ))}
  </G>
);

export const Envelope: React.FC<P & { w?: number; h?: number; d?: number }> = ({ w = 200, h = 130, d = 0.16, children, ...p }) => (
  <G {...p}>
    {children}
    <path d={`M${-w / 2},${-h / 2} H${w / 2} V${h / 2} H${-w / 2} Z`} {...xs("org", d, 2.2)} />
    <path d={`M${-w / 2},${-h / 2} L0,${h * 0.08} L${w / 2},${-h / 2}`} {...xline("org", 0.6, 2)} />
  </G>
);

export const Binder: React.FC<P & { w?: number; h?: number }> = ({ w = 170, h = 220, ...p }) => (
  <G {...p}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} {...xs("org", 0.62, 3)} />
    {Array.from({ length: 9 }, (_, i) => (
      <line key={i} x1={-w / 2 + 30} y1={-h / 2 + 18 + i * ((h - 36) / 8)} x2={w / 2 - 10} y2={-h / 2 + 18 + i * ((h - 36) / 8)} {...xline("org", 0.8, 1)} />
    ))}
    {[-0.3, 0, 0.3].map((f) => (
      <circle key={f} cx={-w / 2 + 16} cy={f * h} r={10} {...xline("met", 0.9, 4)} />
    ))}
  </G>
);

export const Badge: React.FC<P> = (p) => (
  <G {...p}>
    <path d="M-20,-92 Q0,-130 20,-92" {...xline("org", 0.3, 2)} />
    <rect x={-48} y={-70} width={96} height={140} rx={8} {...xs("org", 0.3)} />
    <rect x={-14} y={-86} width={28} height={20} rx={3} {...xs("met", 0.85)} />
    <rect x={-30} y={-46} width={60} height={56} rx={4} {...xs("org", 0.55)} />
    <rect x={-32} y={26} width={64} height={6} {...xs("org", 0.4, 1)} />
    <rect x={-32} y={42} width={44} height={6} {...xs("org", 0.4, 1)} />
    <rect x={20} y={40} width={14} height={10} {...xs("mix", 0.7, 1.5)} />
  </G>
);

export const Passport: React.FC<P> = (p) => (
  <G {...p}>
    <rect x={-46} y={-64} width={92} height={128} rx={8} {...xs("org", 0.55)} />
    <circle cx={0} cy={-12} r={20} {...xline("org", 0.9, 2)} />
    <rect x={-26} y={26} width={52} height={6} {...xs("org", 0.8, 1)} />
    <rect x={24} y={40} width={14} height={10} {...xs("mix", 0.8, 1.5)} />
  </G>
);
export const Briefcase: React.FC<P> = (p) => (
  <G {...p}>
    <rect x={-70} y={-40} width={140} height={90} rx={10} {...xs("org", 0.4, 2.5)} />
    <path d="M-24,-40 V-58 H24 V-40" {...xline("met", 0.8, 5)} />
    <rect x={-8} y={-10} width={16} height={12} {...xs("met", 0.9, 1)} />
  </G>
);
export const IdCard: React.FC<P> = (p) => (
  <G {...p}>
    <rect x={-70} y={-44} width={140} height={88} rx={10} {...xs("org", 0.35, 2)} />
    <rect x={-56} y={-26} width={44} height={52} rx={4} {...xs("org", 0.6, 1)} />
    <rect x={2} y={-20} width={54} height={6} {...xs("org", 0.6, 1)} />
    <rect x={2} y={-4} width={40} height={6} {...xs("org", 0.6, 1)} />
    <rect x={30} y={14} width={20} height={16} rx={3} {...xs("mix", 0.85, 1)} />
  </G>
);
export const Coin: React.FC<P & { r?: number }> = ({ r = 34, ...p }) => (
  <G {...p}>
    <ellipse rx={r} ry={r * 0.32} {...xs("met", 0.85, 2)} />
    <ellipse rx={r * 0.7} ry={r * 0.2} {...xline("met", 0.9, 1)} />
  </G>
);
export const Shirt: React.FC<P & { id?: string }> = ({ id = "xr", ...p }) => (
  <G {...p}>
    <path d="M-40,-38 L-15,-45 Q0,-35 15,-45 L40,-38 L60,-12 L38,-2 L38,48 L-38,48 L-38,-2 L-60,-12 Z" {...xs("org", 0.42)} />
    <path d="M-40,-38 L-15,-45 Q0,-35 15,-45 L40,-38 L60,-12 L38,-2 L38,48 L-38,48 L-38,-2 L-60,-12 Z" fill={`url(#${id}-weave)`} />
  </G>
);
export const Bottle: React.FC<P> = (p) => (
  <G {...p}>
    <rect x={-24} y={-34} width={48} height={74} rx={10} {...xs("org", 0.35)} />
    <rect x={-18} y={-50} width={36} height={18} rx={4} {...xs("mix", 0.6)} />
    {[-10, 4, 18].map((yy, i) => (
      <rect key={i} x={-12 + (i % 2) * 6} y={yy - 6} width={22} height={10} rx={5} {...xs("mix", 0.55, 1.2)} />
    ))}
  </G>
);
export const Gem: React.FC<P> = (p) => (
  <G {...p}>
    <path d="M-22,-8 L-10,-22 L10,-22 L22,-8 L0,24 Z" {...xs("mix", 0.75)} />
    <path d="M-22,-8 H22 M-10,-22 L-4,-8 L0,24 M10,-22 L4,-8" {...xline("mix", 0.7, 1.2)} />
  </G>
);
export const SteelBeam: React.FC<P & { w?: number }> = ({ w = 300, ...p }) => (
  <G {...p}>
    <rect x={-w / 2} y={-18} width={w} height={36} {...xs("met", 0.75)} />
    <rect x={-w / 2} y={-6} width={w} height={12} {...xs("met", 0.95, 1)} />
  </G>
);
export const Sack: React.FC<P> = (p) => (
  <G {...p}>
    <path d="M-52,-46 Q0,-62 52,-46 Q66,0 50,48 Q0,62 -50,48 Q-66,0 -52,-46 Z" {...xs("org", 0.62)} />
    {Array.from({ length: 14 }, (_, i) => (
      <circle key={i} cx={-34 + (i % 5) * 17} cy={-26 + Math.floor(i / 5) * 24} r={5} {...xs("org", 0.8, 1)} />
    ))}
  </G>
);
/** open = 0 shut, 1 shackle up and swung. */
export const Padlock: React.FC<P & { open?: number }> = ({ open = 1, ...p }) => (
  <G {...p}>
    <g transform={`translate(${-14 * open} ${-30 * open}) rotate(${-18 * open} 24 -10)`}>
      <path d="M-24,-10 V-38 A24,24 0 0 1 24,-38 V-10" fill="none" stroke="rgba(150,195,255,0.95)" strokeWidth={12} />
      <path d="M-24,-10 V-38 A24,24 0 0 1 24,-38 V-10" fill="none" stroke="#02050A" strokeWidth={5} />
    </g>
    <rect x={-40} y={-12} width={80} height={70} rx={10} {...xs("opq", 1)} />
    <circle cx={0} cy={16} r={8} fill="rgba(46,122,255,0.7)" />
  </G>
);
export const Canister: React.FC<P> = (p) => (
  <G {...p}>
    <rect x={-140} y={-230} width={280} height={460} rx={26} {...xs("met", 0.85, 4)} />
    <rect x={-96} y={-180} width={192} height={360} rx={14} {...xs("opq", 1)} />
    {[-200, 200].map((yy) => (
      <rect key={yy} x={-150} y={yy - 12} width={300} height={24} rx={6} {...xs("met", 0.95, 2)} />
    ))}
    {Array.from({ length: 8 }, (_, i) => (
      <circle key={i} cx={-120 + i * 34} cy={-200} r={5} fill="rgba(150,195,255,0.9)" />
    ))}
    <path d="M-50,-232 Q0,-290 50,-232" {...xline("met", 0.9, 10)} />
  </G>
);
export const Camera: React.FC<P> = (p) => (
  <G {...p}>
    <rect x={-70} y={-40} width={140} height={86} rx={10} {...xs("met", 0.6, 2.5)} />
    <rect x={-40} y={-58} width={50} height={20} rx={4} {...xs("met", 0.7, 1.5)} />
    <circle cx={0} cy={4} r={32} {...xs("mix", 0.65, 2)} />
    <circle cx={0} cy={4} r={18} {...xs("opq", 1)} />
  </G>
);
export const Drum: React.FC<P> = (p) => (
  <G {...p}>
    <ellipse cx={0} cy={-34} rx={60} ry={18} {...xs("org", 0.45, 2)} />
    <path d="M-60,-34 L-48,40 Q0,56 48,40 L60,-34" {...xs("org", 0.35, 2)} />
    {[-40, -14, 14, 40].map((x) => (
      <line key={x} x1={x} y1={-20} x2={x * 0.8} y2={44} {...xline("org", 0.8, 2)} />
    ))}
  </G>
);
export const Ticket: React.FC<P> = (p) => (
  <G {...p}>
    <path d="M-60,-28 H60 V-10 A12,12 0 0 0 60,14 V30 H-60 V14 A12,12 0 0 0 -60,-10 Z" {...xs("org", 0.3, 2)} />
    <path d="M14,-28 V30" {...xline("org", 0.7, 2)} strokeDasharray="5 6" />
  </G>
);
export const Mic: React.FC<P> = (p) => (
  <G {...p}>
    <rect x={-16} y={-60} width={32} height={56} rx={16} {...xs("met", 0.7, 2)} />
    <path d="M-28,-24 Q-28,14 0,14 Q28,14 28,-24 M0,14 V60 M-30,60 H30" {...xline("met", 0.8, 5)} />
  </G>
);
export const Calendar: React.FC<P> = (p) => (
  <G {...p}>
    <rect x={-50} y={-50} width={100} height={100} rx={6} {...xs("org", 0.28, 2)} />
    <rect x={-50} y={-50} width={100} height={26} rx={6} {...xs("org", 0.55, 1)} />
    {Array.from({ length: 12 }, (_, i) => (
      <rect key={i} x={-40 + (i % 4) * 22} y={-16 + Math.floor(i / 4) * 20} width={14} height={12} {...xs("org", 0.45, 0.8)} />
    ))}
  </G>
);
export const Satellite: React.FC<P> = (p) => (
  <G {...p}>
    <rect x={-26} y={-30} width={52} height={60} rx={6} {...xs("met", 0.8, 2)} />
    {[-1, 1].map((sd) => (
      <g key={sd}>
        <line x1={sd * 26} y1={0} x2={sd * 44} y2={0} {...xline("met", 0.9, 4)} />
        <rect x={sd > 0 ? 44 : -120} y={-24} width={76} height={48} {...xs("mix", 0.45, 1.5)} />
        {[1, 2, 3].map((k) => (
          <line key={k} x1={sd > 0 ? 44 + k * 19 : -120 + k * 19} y1={-24} x2={sd > 0 ? 44 + k * 19 : -120 + k * 19} y2={24} {...xline("mix", 0.8, 1)} />
        ))}
      </g>
    ))}
    <path d="M0,-30 L0,-52 M-14,-62 Q0,-44 14,-62" {...xline("met", 0.9, 3)} />
  </G>
);
export const GradCap: React.FC<P> = (p) => (
  <G {...p}>
    <path d="M-62,-8 L0,-38 L62,-8 L0,22 Z" {...xs("org", 0.5, 2)} />
    <path d="M-34,6 V32 C-12,46 12,46 34,32 V6" {...xs("org", 0.4, 2)} />
    <path d="M50,-4 V30" {...xline("org", 0.8, 3)} />
  </G>
);
export const Wrench: React.FC<P> = (p) => (
  <G {...p}>
    <path d="M-70,-8 H40 A22,22 0 1 1 40,8 H-70 Z" {...xs("met", 0.85, 2)} />
    <circle cx={56} cy={0} r={9} fill="#02050A" />
  </G>
);
/** Two hands clasped (organic). */
export const Handshake: React.FC<P> = (p) => (
  <G {...p}>
    <path d="M-110,-10 L-40,-24 Q-10,-30 10,-16 L30,-4 Q40,6 30,14 L-10,20 L-110,26 Z" {...xs("org", 0.5, 2)} />
    <path d="M110,-14 L46,-26 Q20,-30 -4,-12 L-24,6 Q-30,18 -16,22 L24,24 L110,30 Z" {...xs("org", 0.45, 2)} />
    {[-8, 4, 16].map((y) => (
      <path key={y} d={`M-18,${y} Q-4,${y - 6} 12,${y}`} {...xline("org", 0.8, 1.5)} />
    ))}
  </G>
);
export const LuggageTag: React.FC<P & { w?: number; h?: number; d?: number }> = ({ w = 220, h = 84, d = 0.32, children, ...p }) => (
  <G {...p}>
    <path d={`M0,0 Q${-w * 0.1},${-h * 0.6} 0,${-h * 1.1}`} {...xline("org", 0.5, 2)} />
    <path d={`M${-w / 2 + 22},${h * 0.1} H${w / 2} V${h * 1.1} H${-w / 2 + 22} L${-w / 2},${h * 0.6} Z`} {...xs("org", d, 2)} />
    <circle cx={-w / 2 + 26} cy={h * 0.6} r={7} {...xs("met", 0.9, 1)} />
    {children}
  </G>
);
/** A human figure as a body scanner would see it (organic). */
export const Figure: React.FC<P> = (p) => (
  <G {...p}>
    <circle cx={0} cy={-46} r={14} {...xs("org", 0.5, 1.5)} />
    <path d="M-20,-28 Q0,-36 20,-28 L24,20 L14,20 L12,58 L-12,58 L-14,20 L-24,20 Z" {...xs("org", 0.38, 1.5)} />
  </G>
);
export const Laptop: React.FC<P> = (p) => (
  <G {...p}>
    <rect x={-70} y={-56} width={140} height={92} rx={6} {...xs("met", 0.45, 2)} />
    <rect x={-60} y={-46} width={120} height={72} {...xs("mix", 0.3, 1)} />
    <path d="M-90,40 H90 L80,54 H-80 Z" {...xs("met", 0.7, 2)} />
  </G>
);
/** Airliner seen from above: aluminium skin (light metal), engines and spars dense. */
export const Aircraft: React.FC<P> = (p) => (
  <G {...p}>
    <path d="M-260,0 Q-250,-22 -200,-24 H200 Q260,-20 280,0 Q260,20 200,24 H-200 Q-250,22 -260,0 Z" {...xs("met", 0.3, 2.5)} />
    <path d="M-20,-22 L-90,-190 L-50,-190 L90,-22 Z M-20,22 L-90,190 L-50,190 L90,22 Z" {...xs("met", 0.25, 2)} />
    <path d="M-230,-14 L-270,-80 L-246,-80 L-190,-14 Z M-230,14 L-270,80 L-246,80 L-190,14 Z" {...xs("met", 0.25, 2)} />
    {[-1, 1].map((sd) => (
      <rect key={sd} x={-20} y={sd * 84 - 12} width={56} height={24} rx={10} {...xs("met", 0.85, 2)} />
    ))}
    <line x1={-200} y1={0} x2={220} y2={0} {...xline("met", 0.8, 2)} />
    {Array.from({ length: 14 }, (_, i) => (
      <circle key={i} cx={-170 + i * 26} cy={-14} r={3} fill="rgba(150,195,255,0.6)" />
    ))}
  </G>
);
/** Shipping container shell (corrugated steel); children in local coords, origin at centre. */
export const Container: React.FC<P & { w?: number; h?: number; d?: number }> = ({ w = 1200, h = 420, d = 0.1, children, ...p }) => (
  <G {...p}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} {...xs("met", d, 4)} />
    {Array.from({ length: Math.floor(w / 34) }, (_, i) => (
      <line key={i} x1={-w / 2 + 17 + i * 34} y1={-h / 2} x2={-w / 2 + 17 + i * 34} y2={-h / 2 + 14} {...xline("met", 0.5, 1.5)} />
    ))}
    <rect x={-w / 2} y={-h / 2} width={22} height={h} {...xs("met", 0.6, 1.5)} />
    <rect x={w / 2 - 22} y={-h / 2} width={22} height={h} {...xs("met", 0.6, 1.5)} />
    {children}
  </G>
);
/** Rubber stamp (handle + block), seen from the side; origin at the stamp face. */
export const RubberStamp: React.FC<{ x: number; y: number; s?: number; rot?: number; ink?: string }> = ({ x, y, s = 1, rot = 0, ink = "#B8730C" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-46} y={-14} width={92} height={14} rx={2} fill={ink} />
    <rect x={-52} y={-40} width={104} height={28} rx={4} fill="#3A2A1D" />
    <rect x={-12} y={-100} width={24} height={62} rx={6} fill="#5A4030" />
    <ellipse cx={0} cy={-112} rx={34} ry={24} fill="#6B4A35" />
    <ellipse cx={-8} cy={-118} rx={12} ry={7} fill="#8A6A52" opacity={0.6} />
  </g>
);
