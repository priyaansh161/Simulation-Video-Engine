// AWKWARD SCALE 05 · HUD for Acts 3-4 (vt 181 -> 471): metric columns, tags under them, and three small comparison insets.
import React from "react";
import { AbsoluteFill } from "remotion";
import { MetricHud, type Metric } from "../../kit/Metrics";
import { Tag } from "../../kit/Text";
import { FF, fmtClock, fmtLen, fmtMass, halvings, massAt, sci, shrinkT, sizeAt, smooth } from "./data";

const big = (x: number) => (x >= 1e6 ? sci(x) : Math.round(x).toLocaleString("en-US"));
const PLANCK_VT = FF.f3;

const metrics: Metric[] = [
  { id: "h", label: "FRED'S HEIGHT", value: (t) => `${fmtLen(sizeAt(t)).v} ${fmtLen(sizeAt(t)).u}` },
  { id: "clock", label: "SHRINK CLOCK", value: (t) => fmtClock(shrinkT(t)),
    sub: (t) => (t > FF.f0 && t < PLANCK_VT ? "×10 FAST-FORWARD" : t >= PLANCK_VT ? "STOPPED AT THE PLANCK LENGTH" : "HALVES EVERY 6 s") },
  { id: "n", label: "HALVINGS", value: (t) => halvings(t).toFixed(1), unit: "/ 116.4" },
  { id: "m", label: "WEIGHT", value: (t) => `${fmtMass(massAt(t)).v} ${fmtMass(massAt(t)).u}`, to: 352 },
  { id: "light", label: "ONE VIOLET LIGHT WAVE", value: (t) => `×${big(400e-9 / sizeAt(t))}`, unit: "his height", from: 184, to: 205 },
  { id: "speed", label: "WATER MOLECULE SPEED", value: () => "2,518", unit: "km/h", sub: () => "at 80 °C", from: 205, to: 232, hot: (t) => t > 206 && t < 211.5 },
  { id: "light2", label: "ONE VIOLET LIGHT WAVE", value: (t) => `×${big(400e-9 / sizeAt(t))}`, unit: "his height", from: 232, to: 255 },
  { id: "p", label: "A PROTON IS", value: (t) => `1/${big(sizeAt(t) / 1.68e-15)}`, unit: "his height", from: 255, to: 350.9 },
  { id: "lim", label: "SMALLEST SIZE EVER MEASURED", from: 351, to: FF.f0,
    value: (t) => { const r = sizeAt(t) / 0.86e-18; return r >= 1 ? `1/${big(r)}` : `×${big(1 / r)}`; }, unit: "his height",
    hot: (t) => sizeAt(t) < 0.86e-18 },
  { id: "ff", label: "PLAYBACK", value: () => "×10", unit: "FAST-FORWARD", from: FF.f0, to: PLANCK_VT, hot: () => true },
  { id: "pl", label: "THE PLANCK LENGTH", value: () => "1.6×10⁻³⁵", unit: "m", sub: () => "theory: the smallest length that means anything", from: PLANCK_VT },
];

type T = { at: number; until: number; text: string; sub?: string; tone?: "cyan" | "pink" | "danger" };
const TAGS: T[] = [
  { at: 182.4, until: 189.6, text: "SMALLER THAN VIOLET LIGHT", sub: "400 nm · no colour down here", tone: "pink" },
  { at: 190.2, until: 195.0, text: "CASEIN MICELLE", sub: "milk protein clump · 150 nm" },
  { at: 195.5, until: 201.5, text: "WHY MILK IS WHITE", sub: "casein scatters light" },
  { at: 206.0, until: 211.4, text: "WATER MOLECULES", sub: "racing at 80 °C" },
  { at: 211.8, until: 217.0, text: "HEAT = MOLECULE SPEED", tone: "pink" },
  { at: 219.6, until: 226.0, text: "≈ ONE PROTEIN MOLECULE", sub: "haemoglobin · 6 nm" },
  { at: 224.5, until: 231.5, text: "WATER MOLECULES, TRUE SIZE", sub: "0.28 nm · motion slowed down" },
  { at: 232.6, until: 240.5, text: "SUGAR CRYSTAL", sub: "sucrose molecules · 1 nm each" },
  { at: 237.8, until: 242.0, text: "LIGHTER THAN 1 WATER MOLECULE", tone: "pink" },
  { at: 241.7, until: 249.5, text: "DISSOLVING", sub: "water pulls one sugar molecule free" },
  { at: 250.3, until: 256.0, text: "HYDROGEN ATOM", sub: "part of one water molecule" },
  { at: 255.6, until: 262.0, text: "INSIDE THE ATOM" },
  { at: 262.5, until: 272.5, text: "ELECTRON CLOUD", sub: "where the electron might be" },
  { at: 273.5, until: 286.5, text: "ATOM = NARENDRA MODI STADIUM", sub: "proton = a 2.4 mm mustard seed" },
  { at: 288.5, until: 296.5, text: "99.9999999999996 % EMPTY", tone: "pink" },
  { at: 297.5, until: 306.5, text: "ALL 8 BILLION HUMANS ≈ 2 cm³", sub: "empty space squeezed out" },
  { at: 308.5, until: 317.5, text: "SOLID = ELECTRONS PUSHING", sub: "electrons repel electrons" },
  { at: 322.0, until: 332.0, text: "FALLING THROUGH NOTHING", sub: "60,000× his own size to go" },
  { at: 338.5, until: 346.0, text: "THE PROTON", sub: "1.68 fm across" },
  { at: 351.6, until: 358.0, text: "INSIDE A PROTON" },
  { at: 352.5, until: 360.0, text: "3 QUARKS + GLUONS", sub: "the strong force" },
  { at: 359.6, until: 368.5, text: "QUARK–ANTIQUARK PAIRS", sub: "appear, then vanish" },
  { at: 369.6, until: 380.5, text: "QUARKS ≈ 1 % OF THE MASS", sub: "the rest: gluon field energy" },
  { at: 381.2, until: 394.0, text: "QUARKS CAN'T BE PULLED OUT", sub: "the string snaps into new quarks", tone: "pink" },
  { at: 399.8, until: 408.0, text: "SHRINKING INSIDE THE PROTON" },
  { at: 410.4, until: 418.0, text: "SMALLEST SIZE EVER MEASURED", sub: "quark radius < 0.43 am · ZEUS, 2016" },
  { at: 417.4, until: 425.5, text: "NOBODY KNOWS", sub: "if quarks have any size at all", tone: "pink" },
  { at: 426.6, until: 433.0, text: "×10 FAST-FORWARD", tone: "pink" },
  { at: 430.6, until: 445.0, text: "NO EXPERIMENT REACHES HERE", sub: "colliders see down to ~10⁻¹⁹ m" },
  { at: 446.0, until: 452.5, text: "REAL TIME: 5.5 MIN", sub: "shown in 33 s" },
  { at: 460.5, until: 470.6, text: "PLANCK LENGTH", sub: "1.6 × 10⁻³⁵ m · theory", tone: "pink" },
];

// ---------------- insets (right column, under the HUD) ----------------
const box: React.CSSProperties = { background: "rgba(8,20,36,0.62)", borderRadius: 14, border: "1px solid rgba(160,220,255,0.35)" };
const cap: React.CSSProperties = { color: "#bfe9ff", fontSize: 17, letterSpacing: 2, marginBottom: 8, textShadow: "0 1px 3px #000a" };
const Inset: React.FC<{ vt: number; a: number; b: number; title: string; children: React.ReactNode }> = ({ vt, a, b, title, children }) => {
  if (vt < a || vt > b) return null;
  const op = smooth(a, a + 0.5, vt) * (1 - smooth(b - 0.5, b, vt));
  return (
    <div style={{ position: "absolute", right: 56, top: 600, width: 340, opacity: op, fontFamily: "JetBrains Mono, monospace", transform: `translateY(${(1 - op) * 12}px)` }}>
      <div style={cap}>{title}</div>
      <svg width={340} height={240} style={box}>{children}</svg>
    </div>
  );
};
const Stadium: React.FC<{ vt: number }> = ({ vt }) => {
  const zoom = smooth(278, 281, vt);
  return (
    <Inset vt={vt} a={274} b={287} title="IF THE ATOM WERE A STADIUM">
      <ellipse cx={170} cy={118} rx={150} ry={96} fill="#2b3b4f" stroke="#9fb7cc" strokeWidth={3} />
      <ellipse cx={170} cy={118} rx={122} ry={74} fill="#355a3a" stroke="#c9d7e3" strokeWidth={1.5} />
      {Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * Math.PI * 2; return <line key={i} x1={170 + Math.cos(a) * 124} y1={118 + Math.sin(a) * 76} x2={170 + Math.cos(a) * 148} y2={118 + Math.sin(a) * 94} stroke="#6f8aa3" strokeWidth={1} />; })}
      <rect x={160} y={100} width={20} height={36} fill="#c8b07a" />
      <circle cx={170} cy={118} r={1.4 + zoom * 2.2} fill="#ffd24a" />
      <circle cx={170} cy={118} r={8 + zoom * 6} fill="none" stroke="#ffd24a" strokeWidth={1.5} opacity={0.9} />
      <text x={170} y={226} fill="#ffe7a3" fontSize={14} textAnchor="middle">proton = mustard seed on the pitch</text>
    </Inset>
  );
};
const Cube: React.FC<{ vt: number }> = ({ vt }) => {
  const fill = smooth(299, 303, vt);
  return (
    <Inset vt={vt} a={298} b={307} title="8 BILLION PEOPLE, NO EMPTY SPACE">
      {Array.from({ length: 60 }, (_, i) => { const x = 22 + (i % 12) * 9, y = 30 + Math.floor(i / 12) * 18, k = clampK(fill * 1.4 - i / 60);
        return <g key={i} opacity={1 - k} transform={`translate(${x + (190 - x) * k},${y + (140 - y) * k}) scale(${1 - k * 0.8})`}><circle cx={0} cy={0} r={2.6} fill="#ffd9b0" /><rect x={-2.4} y={3} width={4.8} height={8} rx={1.5} fill="#7fe9ff" /></g>; })}
      <g transform="translate(222,95)">
        <polygon points="0,20 40,0 80,20 40,40" fill="#ffffff" />
        <polygon points="0,20 40,40 40,86 0,66" fill="#e3e7ec" />
        <polygon points="80,20 40,40 40,86 80,66" fill="#c9cfd6" />
      </g>
      <text x={262} y={210} fill="#ffffff" fontSize={14} textAnchor="middle">one sugar cube</text>
      <text x={80} y={210} fill="#bfe9ff" fontSize={14} textAnchor="middle">everyone on Earth</text>
    </Inset>
  );
};
const clampK = (x: number) => Math.min(1, Math.max(0, x));
const Push: React.FC<{ vt: number }> = ({ vt }) => {
  const w = Math.sin(vt * 3) * 4;
  return (
    <Inset vt={vt} a={309} b={318} title="WHY YOU DON'T SINK INTO A CHAIR">
      <defs><radialGradient id="ec"><stop offset="0" stopColor="#7fc8ff" stopOpacity={0.9} /><stop offset="1" stopColor="#7fc8ff" stopOpacity={0} /></radialGradient></defs>
      <circle cx={95 - w} cy={110} r={62} fill="url(#ec)" /><circle cx={95 - w} cy={110} r={3} fill="#ffd2a0" />
      <circle cx={245 + w} cy={110} r={62} fill="url(#ec)" /><circle cx={245 + w} cy={110} r={3} fill="#ffd2a0" />
      <path d={`M ${150 - w} 110 l -24 -10 m 24 10 l -24 10`} stroke="#ff6fb1" strokeWidth={4} fill="none" />
      <path d={`M ${190 + w} 110 l 24 -10 m -24 10 l 24 10`} stroke="#ff6fb1" strokeWidth={4} fill="none" />
      <text x={95} y={206} fill="#bfe9ff" fontSize={15} textAnchor="middle">your atoms</text>
      <text x={245} y={206} fill="#bfe9ff" fontSize={15} textAnchor="middle">chair atoms</text>
    </Inset>
  );
};

/** HUD for vt 181-471. `base` = vt at composition second 0 (Tag pops run on composition time). */
export const DeepHud: React.FC<{ vt: number; base: number; noTags?: boolean }> = ({ vt, base, noTags }) => {
  const at = (v: number) => v - base;
  const live = noTags ? [] : TAGS.filter((g) => vt >= g.at && vt < g.until + 0.4);
  const model = vt > 186.5 && vt < PLANCK_VT ? "MODEL VIEW" : vt >= PLANCK_VT ? "THEORY · NOBODY HAS SEEN THIS" : null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <MetricHud metrics={metrics} t={vt} min={3} />
      <div style={{ position: "absolute", left: 56, top: 580, display: "flex", flexDirection: "column", gap: 14 }}>
        {live.map((g) => <Tag key={g.text} text={g.text} sub={g.sub} at={at(g.at)} until={at(g.until)} tone={g.tone} />)}
      </div>
      {model && (
        <div style={{ position: "absolute", right: 56, top: 560, fontFamily: "JetBrains Mono, monospace", fontSize: 15, letterSpacing: 3, color: "#ffd2f0",
          opacity: 0.85 * smooth(186.5, 187.5, vt), textShadow: "0 1px 4px #000c" }}>{model}</div>
      )}
      {!noTags && <><Stadium vt={vt} /><Cube vt={vt} /><Push vt={vt} /></>}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, transparent 62%, rgba(5,15,35,0.32) 100%)" }} />
    </AbsoluteFill>
  );
};
