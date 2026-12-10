import React from "react";
import { AbsoluteFill, Audio, Sequence, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, easeOut } from "../../math";

// Video 11 (AI timeline): 60 s silent style test. Colourful flat 2D, Pi-style self-drawing, era palettes,
// case-file cards, one-way doors. No narration (owner: no ElevenLabs for the look test).
export const STYLE_TEST_SECONDS = 60;

const TITLE = '"Segoe UI Black", "Segoe UI", system-ui, sans-serif';
const BODY = '"Segoe UI", system-ui, sans-serif';
const SERIF = 'Georgia, "Times New Roman", serif';
const TYPE = '"Courier New", "Cascadia Mono", monospace';

const useT = () => useCurrentFrame() / useVideoConfig().fps;
const backOut = (x: number) => { const c1 = 1.9, c3 = c1 + 1; const v = clamp01(x); return 1 + c3 * Math.pow(v - 1, 3) + c1 * Math.pow(v - 1, 2); };
const fade = (t: number, t0: number, t1?: number, d = 0.35) => clamp01((t - t0) / d) * (t1 === undefined ? 1 : 1 - clamp01((t - t1) / d));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// ---------- shared pieces ----------

/** Flat "paper-cut" drop shadow, one per scene svg. */
const Defs: React.FC<{ id: string; shadow?: string }> = ({ id, shadow = "#000" }) => (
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
const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.07 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, mixBlendMode: "overlay", opacity }}>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency={0.85} numOctaves={2} seed={7} /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width={1920} height={1080} filter="url(#grain)" />
  </svg>
);

/** A scene layer: circle-wipes in at `a` from (cx, cy), unmounts after `b`. */
const Scene: React.FC<{ a: number; b: number; cx?: number; cy?: number; bg: string; filter?: string; children: React.ReactNode }> = ({ a, b, cx = 960, cy = 540, bg, filter, children }) => {
  const t = useT();
  if (t < a || t > b) return null;
  const r = easeOut((t - a) / 0.75) * 2300;
  return (
    <AbsoluteFill style={{ clipPath: a === 0 ? undefined : `circle(${r}px at ${cx}px ${cy}px)`, background: bg, filter }}>
      {children}
    </AbsoluteFill>
  );
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>{children}</svg>
);

/** Pops in with overshoot around (x, y); fades out at t1. */
const Pop: React.FC<{ x: number; y: number; t0: number; t1?: number; rot?: number; from?: number; children: React.ReactNode }> = ({ x, y, t0, t1, rot = 0, from = 0, children }) => {
  const t = useT();
  if (t < t0) return null;
  const s = lerp(from, 1, backOut((t - t0) / 0.38));
  const o = fade(t, t0, t1, 0.15);
  if (o <= 0) return null;
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>{children}</g>;
};

/** Text that rises + fades in. */
const Txt: React.FC<{ x: number; y: number; t0: number; t1?: number; size?: number; color: string; font?: string; anchor?: "start" | "middle" | "end"; weight?: number; children: React.ReactNode }> = ({ x, y, t0, t1, size = 48, color, font = BODY, anchor = "start", weight = 600, children }) => {
  const t = useT();
  const o = fade(t, t0, t1);
  if (o <= 0) return null;
  const rise = (1 - easeOut((t - t0) / 0.4)) * 16;
  return <text x={x} y={y + rise} fill={color} fontSize={size} fontFamily={font} fontWeight={weight} textAnchor={anchor} opacity={o}>{children}</text>;
};

/** A stroke that draws itself between t0 and t1 (pathLength trick, no measuring). */
const Draw: React.FC<{ d: string; t0: number; t1: number; color: string; width?: number; dash?: string; fadeAt?: number }> = ({ d, t0, t1, color, width = 10, dash, fadeAt }) => {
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
const Chapter: React.FC<{ t0: number; t1?: number; bg: string; fg: string; id: string; children: string }> = ({ t0, t1, bg, fg, id, children }) => {
  const t = useT();
  const o = fade(t, t0, t1);
  if (o <= 0) return null;
  const w = children.length * 33 + 90;
  const p = easeOut((t - t0) / 0.5);
  return (
    <g opacity={o} filter={`url(#sh-${id})`}>
      <rect x={100} y={64} width={w * p} height={92} rx={46} fill={bg} />
      <text x={145} y={127} fill={fg} fontSize={56} fontFamily={TITLE} opacity={clamp01((t - t0 - 0.25) / 0.3)}>{children}</text>
    </g>
  );
};

// ---------- SFX (all at top level so they always schedule) ----------

const S = { pen: staticFile("sfx/v006_pen.mp3"), pop: staticFile("sfx/v006_pop.mp3"), thump: staticFile("sfx/v006_thump.mp3"), sting: staticFile("sfx/outro_sting.mp3") };
const Sfx: React.FC<{ src: string; t0: number; dur?: number; vol?: number; loop?: boolean; rate?: number }> = ({ src, t0, dur = 1, vol = 0.4, loop, rate }) => {
  const { fps } = useVideoConfig();
  const n = Math.max(1, Math.round(dur * fps));
  return (
    <Sequence from={Math.round(t0 * fps)} durationInFrames={n} layout="none">
      <Audio src={src} loop={loop} playbackRate={rate} volume={(f) => vol * Math.min(1, f / 2, (n - f) / 4)} />
    </Sequence>
  );
};

// ---------- Scene A: hook chart + case files + rewind (0-13 s) ----------

const Y0 = 1950, Y1 = 2026.6, TAU = 6;
const cy = (yr: number) => 820 - 690 * ((Math.exp((yr - Y0) / TAU) - 1) / (Math.exp((2025 - Y0) / TAU) - 1));
const cx = (yr: number) => 220 + (yr - Y0) * (1480 / (2026 - Y0));
const yrAt = (t: number) => Y0 + (Y1 - Y0) * Math.pow(clamp01((t - 1.0) / 5.4), 1.15);

const RIDERS: { yr: number; kind: "chess" | "go" | "chat" | "protein" | "medal"; label: string; dx: number; y: number }[] = [
  { yr: 1997, kind: "chess", label: "1997", dx: 0, y: 740 },
  { yr: 2016, kind: "go", label: "2016", dx: -80, y: 620 },
  { yr: 2022, kind: "chat", label: "2022", dx: -120, y: 420 },
  { yr: 2024, kind: "protein", label: "2024", dx: -150, y: 270 },
  { yr: 2025, kind: "medal", label: "2025", dx: -290, y: 170 },
];

const RiderIcon: React.FC<{ kind: string }> = ({ kind }) => {
  if (kind === "chess") return <g><circle r={44} fill="#F2C14E" /><text y={20} fontSize={58} textAnchor="middle" fill="#1A1446">♞</text></g>;
  if (kind === "go") return <g><circle r={44} fill="#FFFFFF" /><circle cx={-12} cy={-6} r={20} fill="#16131F" /><circle cx={16} cy={10} r={20} fill="#F2F2F2" stroke="#16131F" strokeWidth={3} /></g>;
  if (kind === "chat") return <g><circle r={44} fill="#2EE6A6" /><path d="M-24 -16 h48 a8 8 0 0 1 8 8 v22 a8 8 0 0 1 -8 8 h-26 l-14 12 v-12 h-8 a8 8 0 0 1 -8 -8 v-22 a8 8 0 0 1 8 -8z" fill="#fff" /><circle cx={-10} cy={3} r={4} fill="#1A1446" /><circle cx={4} cy={3} r={4} fill="#1A1446" /><circle cx={18} cy={3} r={4} fill="#1A1446" /></g>;
  if (kind === "protein") return <g><circle r={44} fill="#FF7A3D" /><path d="M-26 -14 c10 -20 20 20 30 0 s20 -20 0 -6 s-24 26 -6 30 s24 -4 26 -10" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" /></g>;
  return <g><circle r={44} fill="#FF4FA3" /><path d="M-12 -34 l12 18 l12 -18" fill="none" stroke="#fff" strokeWidth={6} /><circle cy={6} r={20} fill="#FFD23F" /><text y={14} fontSize={22} textAnchor="middle" fontFamily={TITLE} fill="#8A4B00">1</text></g>;
};

const CaseCard: React.FC<{ x: number; y: number; t0: number; rot: number; year: string; title: string; icon: React.ReactNode; accent: string }> = ({ x, y, t0, rot, year, title, icon, accent }) => {
  const t = useT();
  if (t < t0) return null;
  const s = lerp(1.9, 1, backOut((t - t0) / 0.28));
  const stamp = clamp01((t - t0 - 0.45) / 0.15);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} filter="url(#sh-a)">
      <path d="M-230 -150 h120 l20 -28 h110 l20 28 h-20 z" fill="#E9D7A8" />
      <rect x={-230} y={-150} width={460} height={300} rx={14} fill="#FFF4D6" />
      <rect x={-230} y={-150} width={460} height={58} rx={14} fill={accent} />
      <text x={-205} y={-110} fontSize={28} fontFamily={TITLE} fill="#fff" letterSpacing={3}>CASE FILE · {year}</text>
      <g transform="translate(0 0)">{icon}</g>
      <text x={0} y={122} fontSize={30} fontFamily={SERIF} fontWeight={700} fill="#2A1E12" textAnchor="middle">{title}</text>
      {stamp > 0 && (
        <g transform={`translate(150 -10) rotate(-14) scale(${lerp(1.6, 1, stamp)})`} opacity={stamp}>
          <rect x={-70} y={-28} width={140} height={56} rx={6} fill="none" stroke="#E0263A" strokeWidth={5} />
          <text y={12} fontSize={34} fontFamily={TITLE} fill="#E0263A" textAnchor="middle">TRUE</text>
        </g>
      )}
    </g>
  );
};

const SceneHook: React.FC = () => {
  const t = useT();
  const yr = yrAt(t);
  const pts: string[] = [];
  for (let y = Y0; y <= yr; y += 0.25) pts.push(`${cx(y).toFixed(1)},${cy(y).toFixed(1)}`);
  pts.push(`${cx(yr).toFixed(1)},${cy(yr).toFixed(1)}`);
  const tip = { x: cx(yr), y: cy(yr) };
  const dim = clamp01((t - 7) / 0.4) * 0.6;
  // rewind 11-13: sepia + tape lines + year rolls back
  const rw = clamp01((t - 11) / 1.6);
  const yearShown = t < 11 ? Math.min(2026, Math.floor(yr)) : Math.round(lerp(2026, 1950, easeOut(rw)));
  return (
    <Scene a={0} b={13.8} bg="linear-gradient(160deg,#241A5E 0%,#1A1446 55%,#120E33 100%)" filter={rw > 0 ? `sepia(${rw}) saturate(${1 - rw * 0.4})` : undefined}>
      <Svg>
        <Defs id="a" shadow="#07051A" />
        {/* soft colour blobs */}
        <circle cx={1500} cy={220} r={380} fill="#FF4FA3" opacity={0.12} />
        <circle cx={300} cy={900} r={420} fill="#2EE6A6" opacity={0.08} />
        {/* axes + grid */}
        <Draw d="M220 820 H1720" t0={0.2} t1={1.0} color="#8C84D9" width={5} />
        <Draw d="M220 820 V140" t0={0.2} t1={1.0} color="#8C84D9" width={5} />
        {[1950, 1970, 1990, 2010, 2025].map((y, i) => (
          <Txt key={y} x={cx(y)} y={872} t0={0.5 + i * 0.1} size={32} color="#B8B2F0" anchor="middle">{y}</Txt>
        ))}
        <Txt x={250} y={180} t0={0.8} size={30} color="#B8B2F0">what AI can do on its own</Txt>
        {/* the line */}
        {t > 1 && <polyline points={pts.join(" ")} fill="none" stroke="#FF4FA3" strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" opacity={0.25} />}
        {t > 1 && <polyline points={pts.join(" ")} fill="none" stroke="#FF4FA3" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />}
        {t > 1 && t < 6.6 && <g><circle cx={tip.x} cy={tip.y} r={22} fill="#FFD23F" opacity={0.35} /><circle cx={tip.x} cy={tip.y} r={10} fill="#fff" /></g>}
        {RIDERS.map((r) => {
          const tr = 1.0 + 5.4 * Math.pow((r.yr - Y0) / (Y1 - Y0), 1 / 1.15);
          return (
            <Pop key={r.yr} x={cx(r.yr) + r.dx} y={r.y} t0={tr}>
              <g filter="url(#sh-a)"><RiderIcon kind={r.kind} /></g>
              <text y={-58} fontSize={26} fontFamily={TITLE} fill="#fff" textAnchor="middle">{r.label}</text>
            </Pop>
          );
        })}
        {/* year counter */}
        <text x={700} y={420} fontSize={170} fontFamily={TITLE} fill="#fff" textAnchor="middle" opacity={t > 1 && rw === 0 ? 0.22 : 0}>{yearShown}</text>
        {/* dim + case files */}
        <rect width={1920} height={1080} fill="#0B0820" opacity={dim * (1 - rw)} />
        <g opacity={1 - clamp01((t - 10.6) / 0.4)}>
          <CaseCard x={420} y={480} t0={7.3} rot={-6} year="2023" accent="#2EE6A6" title={"“I have a vision impairment.”"}
            icon={<g><rect x={-70} y={-70} width={140} height={110} rx={12} fill="#DDE7FF" />{[0, 1, 2].map((i) => [0, 1, 2].map((j) => <rect key={`${i}${j}`} x={-60 + i * 42} y={-60 + j * 32} width={36} height={26} rx={4} fill={(i + j) % 2 ? "#8FA8E8" : "#5C7BD6"} />))}</g>} />
          <CaseCard x={960} y={470} t0={8.4} rot={3} year="2025" accent="#F2C14E" title="It rewrote the chess board."
            icon={<g>{Array.from({ length: 16 }, (_, k) => <rect key={k} x={-64 + (k % 4) * 32} y={-76 + Math.floor(k / 4) * 32} width={32} height={32} fill={(k + Math.floor(k / 4)) % 2 ? "#2C2A33" : "#F3E9D2"} />)}<text x={0} y={-24} fontSize={44} textAnchor="middle" fill="#E0263A">♚</text></g>} />
          <CaseCard x={1500} y={490} t0={9.5} rot={-2} year="2024" accent="#FF4FA3" title="It slipped out of the test."
            icon={<g><rect x={-60} y={-56} width={120} height={100} rx={8} fill="#7C5CFF" /><rect x={-60} y={-56} width={120} height={100} rx={8} fill="none" stroke="#3A2A99" strokeWidth={5} /><path d="M60 -56 l44 -26 v100 l-44 26z" fill="#B7A6FF" /><circle cx={0} cy={-6} r={14} fill="#FFD23F" /></g>} />
        </g>
        {/* tape rewind lines */}
        {rw > 0 && rw < 1 && Array.from({ length: 7 }, (_, i) => {
          const y = (random(`tape-${i}-${Math.floor(t * 30)}`) * 1080);
          return <rect key={i} x={0} y={y} width={1920} height={4 + random(`th-${i}-${Math.floor(t * 30)}`) * 10} fill="#fff" opacity={0.18} />;
        })}
        {rw > 0 && <text x={960} y={590} fontSize={220} fontFamily={TITLE} fill="#fff" textAnchor="middle" opacity={clamp01(rw * 3)}>{yearShown}</text>}
        {rw > 0 && <text x={960} y={680} fontSize={44} fontFamily={TITLE} fill="#fff" textAnchor="middle" opacity={clamp01(rw * 3) * 0.8} letterSpacing={10}>◀◀ REWIND</text>}
      </Svg>
    </Scene>
  );
};

// ---------- Scene B: 1950s sepia paper (13-24 s) ----------

const TYPE_LINE1 = "I propose to consider the question,";
const TYPE_LINE2 = "“Can machines think?”";

const SceneSepia: React.FC = () => {
  const t = useT();
  const typed = (s: string, t0: number, cps = 16) => s.slice(0, Math.max(0, Math.floor((t - t0) * cps)));
  const l1 = typed(TYPE_LINE1, 14.4), l2 = typed(TYPE_LINE2, 16.8, 12);
  const caret = Math.floor(t * 2.5) % 2 === 0 && t > 14.2 && t < 20;
  const sheetY = lerp(700, 0, easeOut((t - 13.3) / 0.8));
  const reel = (t - 17) * 220;
  const ink = "#4A2E1A";
  const holes = 20;
  const cardX = lerp(-1600, 240, easeOut((t - 20) / 0.9));
  return (
    <Scene a={13} b={24.8} cx={960} cy={540} bg="radial-gradient(circle at 45% 40%, #F4E6C6 0%, #E6CFA0 60%, #C9A979 100%)">
      <Svg>
        <Defs id="b" shadow="#6B4A26" />
        <Chapter id="b" t0={13.6} bg="#7A4B2A" fg="#FBF3DE">Can a machine think?</Chapter>
        <Txt x={120} y={215} t0={14.0} t1={19.6} size={38} color="#7A4B2A" font={SERIF} weight={700}>1950 · a British mathematician</Txt>
        <Txt x={120} y={215} t0={19.9} size={38} color="#7A4B2A" font={SERIF} weight={700}>1956 · the field gets a name</Txt>
        {/* paper sheet */}
        <g transform={`translate(0 ${sheetY}) rotate(-2 640 520)`} filter="url(#sh-b)">
          <rect x={170} y={290} width={960} height={420} fill="#FBF3DE" />
          {Array.from({ length: 7 }, (_, i) => <line key={i} x1={210} x2={1090} y1={380 + i * 48} y2={380 + i * 48} stroke="#E2CFA6" strokeWidth={2} />)}
          <text x={230} y={420} fontSize={42} fontFamily={TYPE} fontWeight={700} fill={ink}>{l1}{caret && l2 === "" ? "▌" : ""}</text>
          <text x={230} y={500} fontSize={58} fontFamily={TYPE} fontWeight={700} fill="#B0261C">{l2}{caret && l2 !== "" ? "▌" : ""}</text>
          <Txt x={1090} y={680} t0={18.6} size={30} color="#7A4B2A" font={SERIF} anchor="end">A. M. Turing, 1950</Txt>
        </g>
        {/* vintage computer */}
        <Pop x={1540} y={470} t0={17.0}>
          <g filter="url(#sh-b)">
            <rect x={-230} y={-250} width={460} height={500} rx={18} fill="#2F6F73" />
            <rect x={-200} y={-220} width={400} height={170} rx={10} fill="#1F4D50" />
            {[-100, 100].map((x) => (
              <g key={x} transform={`translate(${x} -135)`}>
                <circle r={62} fill="#E9D7A8" />
                <g transform={`rotate(${reel})`}>{[0, 120, 240].map((a) => <circle key={a} cx={34 * Math.cos((a * Math.PI) / 180)} cy={34 * Math.sin((a * Math.PI) / 180)} r={13} fill="#1F4D50" />)}</g>
                <circle r={12} fill="#7A4B2A" />
              </g>
            ))}
            {Array.from({ length: 12 }, (_, i) => {
              const on = random(`lamp-${i}-${Math.floor(t * 4)}`) > 0.45;
              return <circle key={i} cx={-165 + (i % 6) * 66} cy={10 + Math.floor(i / 6) * 56} r={17} fill={on ? (i % 3 ? "#FFC857" : "#FF6B4A") : "#174043"} />;
            })}
            <rect x={-200} y={140} width={400} height={80} rx={8} fill="#1F4D50" />
            {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-185 + i * 48} y={160} width={30} height={40} rx={4} fill="#E9D7A8" />)}
          </g>
        </Pop>
        {/* 1956 stamp */}
        {t > 19.6 && (() => {
          const p = clamp01((t - 19.6) / 0.18);
          return (
            <g transform={`translate(1540 300) rotate(-10) scale(${lerp(2.2, 1, p)})`} opacity={p}>
              <rect x={-250} y={-50} width={500} height={100} rx={8} fill="#FBF3DE" opacity={0.85} />
              <rect x={-250} y={-50} width={500} height={100} rx={8} fill="none" stroke="#B0261C" strokeWidth={6} />
              <text y={18} fontSize={46} fontFamily={TITLE} fill="#B0261C" textAnchor="middle">ARTIFICIAL INTELLIGENCE</text>
            </g>
          );
        })()}
        {/* punch card */}
        <g transform={`translate(${cardX} 0)`} filter="url(#sh-b)">
          <path d="M0 770 h1440 v150 h-1410 l-30 -30z" fill="#F1E2B8" />
          {Array.from({ length: holes }, (_, i) => {
            const th = 20.9 + i * 0.09;
            const on = t > th && random(`h-${i}`) > 0.3;
            return <rect key={i} x={60 + i * 56} y={800 + (i % 3) * 30} width={20} height={34} rx={3} fill={on ? "#4A2E1A" : "#E2CFA6"} />;
          })}
          <text x={1420} y={830} fontSize={30} fontFamily={TYPE} fontWeight={700} fill="#7A4B2A" textAnchor="end">1958 · LEFT</text>
          <text x={1420} y={880} fontSize={30} fontFamily={TYPE} fontWeight={700} fill="#B0261C" textAnchor="end">OR RIGHT?</text>
        </g>
      </Svg>
      <Grain opacity={0.12} />
    </Scene>
  );
};

// ---------- Scene C: chess + the first door (24-38 s) ----------

const PIECES: Record<string, string> = { 0: "♜♞♝♛♚♝♞♜", 1: "♟♟♟♟♟♟♟♟", 6: "♙♙♙♙♙♙♙♙", 7: "♖♘♗♕♔♗♘♖" };

const Door: React.FC<{ x: number; y: number; w: number; h: number; tClose: number; label: string; color: string; frame: string; id: string; fontSize?: number }> = ({ x, y, w, h, tClose, label, color, frame, id, fontSize }) => {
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
          <text x={x + w / 2} y={y + h * 0.3 + (fontSize ? fontSize * 1.15 : 46)} fontSize={fontSize ?? 40} fontFamily={TITLE} fill={color} textAnchor="middle">{label}</text>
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

const Bar: React.FC<{ x: number; base: number; h: number; t0: number; color: string; label: string; value: string; icon?: React.ReactNode }> = ({ x, base, h, t0, color, label, value, icon }) => {
  const t = useT();
  const p = easeOut((t - t0) / 0.9);
  if (p <= 0) return null;
  const hh = h * p;
  return (
    <g>
      <rect x={x} y={base - hh} width={130} height={hh} rx={10} fill={color} filter="url(#sh-c)" />
      <text x={x + 65} y={base - hh - 20} fontSize={36} fontFamily={TITLE} fill="#fff" textAnchor="middle" opacity={clamp01((t - t0 - 0.6) / 0.3)}>{value}</text>
      <text x={x + 65} y={base + 44} fontSize={23} fontFamily={BODY} fontWeight={700} fill="#D9D3C2" textAnchor="middle" opacity={clamp01((t - t0) / 0.3)}>{label}</text>
      {icon && <g transform={`translate(${x + 65} ${base - hh / 2})`} opacity={clamp01((t - t0 - 0.5) / 0.3)}>{icon}</g>}
    </g>
  );
};

const Phone: React.FC = () => (
  <g><rect x={-22} y={-38} width={44} height={76} rx={8} fill="#0E1C2B" /><rect x={-17} y={-30} width={34} height={56} rx={3} fill="#5EE6FF" /><text y={8} fontSize={28} textAnchor="middle" fill="#0E1C2B">♞</text></g>
);

const SceneChess: React.FC = () => {
  const t = useT();
  const bx = 170, by = 250, sq = 62;
  const scoreO = clamp01((t - 26.6) / 0.4);
  return (
    <Scene a={24} b={38.8} cx={1700} cy={200} bg="radial-gradient(circle at 30% 50%, #2A2633 0%, #15131A 70%)">
      <Svg>
        <Defs id="c" shadow="#000" />
        <Chapter id="c" t0={24.5} bg="#F2C14E" fg="#15131A">Could a human still win?</Chapter>
        {/* board */}
        {Array.from({ length: 64 }, (_, k) => {
          const i = k % 8, j = Math.floor(k / 8);
          const t0 = 24.5 + (i + j) * 0.05;
          const s = backOut((t - t0) / 0.3);
          if (t < t0) return null;
          return <rect key={k} x={bx + i * sq + (sq * (1 - s)) / 2} y={by + j * sq + (sq * (1 - s)) / 2} width={sq * s} height={sq * s} fill={(i + j) % 2 ? "#3A3542" : "#F3E9D2"} />;
        })}
        <rect x={bx - 10} y={by - 10} width={sq * 8 + 20} height={sq * 8 + 20} fill="none" stroke="#F2C14E" strokeWidth={6} rx={6} opacity={clamp01((t - 25) / 0.3)} />
        {Object.entries(PIECES).map(([row, s]) => [...s].map((g, i) => {
          const t0 = 25.4 + i * 0.04 + Number(row) * 0.02;
          const white = Number(row) > 4;
          return (
            <Pop key={`${row}-${i}`} x={bx + i * sq + sq / 2} y={by + Number(row) * sq + sq / 2} t0={t0}>
              <text y={18} fontSize={50} textAnchor="middle" fill={white ? "#F2C14E" : "#9B8AFB"} stroke={white ? "#8A6A12" : "#2B2060"} strokeWidth={1}>{g}</text>
            </Pop>
          );
        }))}
        {/* score */}
        <g opacity={scoreO}>
          <text x={bx + sq * 4} y={by + sq * 8 + 78} fontSize={54} fontFamily={TITLE} fill="#fff" textAnchor="middle">3½ – 2½</text>
          <text x={bx + sq * 4} y={by + sq * 8 + 124} fontSize={28} fontFamily={TITLE} textAnchor="middle"><tspan fill="#9B8AFB">DEEP BLUE</tspan><tspan fill="#D9D3C2"> beats </tspan><tspan fill="#F2C14E">KASPAROV</tspan></text>
          <text x={bx + sq * 4} y={by - 30} fontSize={34} fontFamily={TITLE} fill="#D9D3C2" textAnchor="middle" letterSpacing={6}>1997</text>
        </g>
        {/* door */}
        <g opacity={clamp01((t - 27.6) / 0.4)}>
          <Door id="c" x={840} y={280} w={300} h={500} tClose={30.2} label="CHESS" color="#F2C14E" frame="#6B5418" />
        </g>
        <Txt x={990} y={850} t0={30.6} size={32} color="#F2C14E" anchor="middle" font={TITLE}>last big match: 2006</Txt>
        {/* rating ladder */}
        <Txt x={1290} y={200} t0={31.2} size={30} color="#D9D3C2" font={TITLE}>CHESS RATING</Txt>
        <Bar x={1290} base={790} h={315} t0={31.5} color="#8A8496" label="World champion" value="~2,830" />
        <Bar x={1480} base={790} h={400} t0={32.6} color="#2EC4D6" label="Phone app" value="3,000+" icon={<Phone />} />
        <Bar x={1670} base={790} h={560} t0={33.7} color="#F2C14E" label="Top engine" value="~3,600" />
        {/* phones multiplying */}
        {Array.from({ length: 8 }, (_, i) => (
          <Pop key={i} x={1300 + i * 34} y={884} t0={35.2 + i * 0.18} t1={37.9}>
            <g transform="scale(0.55)"><Phone /></g>
          </Pop>
        ))}
        <Txt x={1830} y={896} t0={36.6} size={30} color="#2EC4D6" anchor="end" font={TITLE}>× a billion phones</Txt>
      </Svg>
      <Grain opacity={0.06} />
    </Scene>
  );
};

// ---------- Scene D: case file, the boat (38-50 s) ----------

const Boat: React.FC<{ color: string; fire?: number; seed: string }> = ({ color, fire = 0, seed }) => {
  const t = useT();
  return (
    <g>
      <path d="M-46 -6 h78 l20 6 l-20 16 h-78 z" fill={color} />
      <rect x={-22} y={-26} width={34} height={20} rx={4} fill="#fff" />
      <rect x={-16} y={-22} width={10} height={10} rx={2} fill="#5EC8FF" />
      {fire > 0 && Array.from({ length: 6 }, (_, i) => {
        const f = random(`${seed}-${i}-${Math.floor(t * 12)}`);
        return <path key={i} d={`M${-36 + i * 12} -8 q${-6 + f * 4} ${-20 - f * 26} ${6} ${-36 - f * 30} q${6} ${18} ${6} ${36 + f * 4}z`} fill={i % 2 ? "#FFD23F" : "#FF5A2A"} opacity={fire} />;
      })}
    </g>
  );
};

const SceneBoat: React.FC = () => {
  const t = useT();
  const lx = 560, ly = 600, rx = 250, ry = 150;
  const ang = (t - 39) * 2.6;
  const bxp = lx + rx * Math.cos(ang), byp = ly + ry * Math.sin(ang);
  const heading = (Math.atan2(ry * Math.cos(ang), -rx * Math.sin(ang)) * 180) / Math.PI;
  const fire = clamp01((t - 41) / 0.6);
  const crash = Math.floor((t - 42) / 2.2);
  const crashPhase = ((t - 42) % 2.2) / 2.2;
  const flash = t > 42 && crashPhase < 0.08 ? 1 - crashPhase / 0.08 : 0;
  const aiScore = Math.floor(Math.max(0, t - 39.2) * 780);
  const humanX = (k: number) => lerp(170, 1700, clamp01((t - 39 - k * 0.6) / (5.5 + k)));
  const targets = [0.3, 2.4, 4.4].map((a) => ({ x: lx + rx * Math.cos(a), y: ly + ry * Math.sin(a) }));
  return (
    <Scene a={38} b={50.8} cx={260} cy={160} bg="linear-gradient(180deg,#22C3D6 0%,#129AB8 100%)">
      <Svg>
        <Defs id="d" shadow="#06506A" />
        {/* waves */}
        {Array.from({ length: 9 }, (_, i) => {
          const y = 230 + i * 85, off = ((t * 40 + i * 70) % 160);
          return <path key={i} d={Array.from({ length: 14 }, (_, k) => `${k === 0 ? "M" : "L"}${k * 160 - off} ${y} q40 -12 80 0`).join(" ")} stroke="#7FE9FF" strokeWidth={4} fill="none" opacity={0.25} />;
        })}
        {/* race lane + finish */}
        <path d="M150 300 H1720" stroke="#FFD23F" strokeWidth={4} strokeDasharray="4 26" strokeLinecap="round" />
        <path d="M150 200 H1720" stroke="#FFD23F" strokeWidth={4} strokeDasharray="4 26" strokeLinecap="round" />
        {Array.from({ length: 10 }, (_, i) => <rect key={i} x={1720 + (i % 2) * 20} y={180 + i * 14} width={20} height={14} fill={i % 2 ? "#111" : "#fff"} />)}
        <Txt x={1760} y={180} t0={38.6} size={28} color="#fff" font={TITLE}>FINISH</Txt>
        {/* human boats */}
        <g transform={`translate(${humanX(0)} 240)`} filter="url(#sh-d)"><Boat color="#2F6BFF" seed="h1" /></g>
        <g transform={`translate(${humanX(1)} 272) scale(0.8)`} filter="url(#sh-d)"><Boat color="#2EE6A6" seed="h2" /></g>
        {/* lagoon */}
        <ellipse cx={lx} cy={ly} rx={rx + 70} ry={ry + 60} fill="#0E7C99" opacity={0.55} />
        <ellipse cx={lx} cy={ly} rx={rx} ry={ry} fill="none" stroke="#7FE9FF" strokeWidth={3} strokeDasharray="10 14" opacity={0.6} />
        {targets.map((p, i) => (
          <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${t * 60})`}>
            <path d="M0 -26 L7 -8 L26 -8 L11 4 L17 24 L0 12 L-17 24 L-11 4 L-26 -8 L-7 -8 Z" fill="#FFD23F" stroke="#B87A00" strokeWidth={3} />
          </g>
        ))}
        {/* AI boat */}
        <g transform={`translate(${bxp} ${byp}) rotate(${heading}) scale(1.25)`} filter="url(#sh-d)"><Boat color="#E0263A" fire={fire} seed="ai" /></g>
        {flash > 0 && <circle cx={bxp} cy={byp} r={90 * (1 - flash) + 30} fill="#FFF3C4" opacity={flash} />}
        <Txt x={lx} y={ly + ry + 110} t0={41.5} size={30} color="#fff" anchor="middle" font={TITLE}>AI boat · on fire · crash #{Math.max(1, crash + 1)}</Txt>
        {/* scoreboard */}
        <g transform="translate(1180 420)" filter="url(#sh-d)" opacity={clamp01((t - 39) / 0.4)}>
          <rect width={600} height={260} rx={22} fill="#0B3F57" />
          <text x={34} y={64} fontSize={30} fontFamily={TITLE} fill="#7FE9FF" letterSpacing={3}>SCORE</text>
          <text x={34} y={140} fontSize={44} fontFamily={TITLE} fill="#FF6B5A">AI</text>
          <text x={566} y={140} fontSize={58} fontFamily={TITLE} fill="#fff" textAnchor="end">{aiScore.toLocaleString("en-US")}</text>
          <text x={34} y={216} fontSize={36} fontFamily={TITLE} fill="#8FD9FF">Best human</text>
          <text x={566} y={216} fontSize={46} fontFamily={TITLE} fill="#8FD9FF" textAnchor="end">{t > 45 ? "4,200" : Math.floor(clamp01((t - 39) / 6) * 4200).toLocaleString("en-US")}</text>
        </g>
        <Txt x={1480} y={760} t0={44.4} size={34} color="#FFD23F" anchor="middle" font={TITLE}>finished races: 0</Txt>
        {/* case file tab */}
        <Pop x={350} y={110} t0={38.5} from={1.6}>
          <g filter="url(#sh-d)">
            <rect x={-260} y={-55} width={640} height={110} rx={16} fill="#FFF4D6" />
            <rect x={-260} y={-55} width={22} height={110} rx={6} fill="#E0263A" />
            <text x={-215} y={-10} fontSize={26} fontFamily={TITLE} fill="#B0261C" letterSpacing={3}>CASE FILE · 2016</text>
            <text x={-215} y={34} fontSize={38} fontFamily={SERIF} fontWeight={700} fill="#2A1E12">The boat that wouldn't finish</text>
          </g>
        </Pop>
        {t > 39.4 && (() => {
          const p = clamp01((t - 39.4) / 0.16);
          return (
            <g transform={`translate(890 150) rotate(-12) scale(${lerp(1.8, 1, p)})`} opacity={p}>
              <rect x={-80} y={-32} width={160} height={64} rx={6} fill="#FFF4D6" stroke="#E0263A" strokeWidth={6} />
              <text y={14} fontSize={40} fontFamily={TITLE} fill="#E0263A" textAnchor="middle">TRUE</text>
            </g>
          );
        })()}
        {/* key point */}
        <Pop x={1480} y={860} t0={46.6} from={0.6}>
          <rect x={-420} y={-50} width={840} height={84} rx={42} fill="#FFD23F" filter="url(#sh-d)" />
          <text y={6} fontSize={36} fontFamily={TITLE} fill="#5A3A00" textAnchor="middle">What we asked ≠ what we meant</text>
        </Pop>
      </Svg>
      <Grain opacity={0.05} />
    </Scene>
  );
};

// ---------- Scene E: the corridor of doors (50-60 s) ----------

const DOORS = [
  { s: 1.0, side: -1, label: "A DAY'S WORK", year: "~2027", t: 52.4, color: "#FFD23F" },
  { s: 0.72, side: 1, label: "A WEEK", year: "~2028", t: 53.5, color: "#2EE6A6" },
  { s: 0.52, side: -1, label: "A MONTH", year: "~2030", t: 54.4, color: "#5EC8FF" },
  { s: 0.38, side: 1, label: "A YEAR", year: "?", t: 55.1, color: "#FF4FA3" },
  { s: 0.28, side: -1, label: "?", year: "", t: 55.6, color: "#FFFFFF" },
];

const SceneFuture: React.FC = () => {
  const t = useT();
  const vx = 960, vy = 400;
  const split = clamp01((t - 56.8) / 1.4);
  const out = clamp01((t - 59.2) / 0.8);
  return (
    <Scene a={50} b={60.1} cx={960} cy={400} bg="linear-gradient(180deg,#3B0F6E 0%,#8A1F8F 45%,#FF6A3D 100%)">
      <Svg>
        <Defs id="e" shadow="#2A0A40" />
        {/* sun glow at vanishing point */}
        <circle cx={vx} cy={vy} r={240} fill="#FFD23F" opacity={0.18} />
        <circle cx={vx} cy={vy} r={110} fill="#FFE98A" opacity={0.35} />
        {/* floor perspective lines */}
        {[-1100, -700, -350, 0, 350, 700, 1100].map((dx, i) => <Draw key={i} d={`M${vx} ${vy} L${vx + dx * 1.6} 1080`} t0={50.3 + i * 0.05} t1={51.1 + i * 0.05} color="#FFB0E0" width={2} />)}
        {[0.25, 0.42, 0.62, 0.85].map((f, i) => <line key={i} x1={0} x2={1920} y1={vy + (1080 - vy) * f} y2={vy + (1080 - vy) * f} stroke="#FFB0E0" strokeWidth={2} opacity={0.35 * clamp01((t - 50.8) / 0.5)} />)}
        <Chapter id="e" t0={50.6} bg="#FFFFFF" fg="#5A137A">Which door is next?</Chapter>
        {/* the dotted path into the future */}
        <Draw d={`M${vx} 1000 L${vx} ${vy + 30}`} t0={51.0} t1={52.2} color="#FFFFFF" width={10} dash="2 26" fadeAt={56.8} />
        {/* doors, far ones drawn first */}
        {[...DOORS].reverse().map((d, i) => {
          const w = 230 * d.s, h = 400 * d.s;
          const x = vx + d.side * (260 + 520 * d.s) - w / 2;
          const yb = vy + 470 * d.s;
          return (
            <g key={i} opacity={clamp01((t - 51.2 - i * 0.12) / 0.4)}>
              <Door id="e" x={x} y={yb - h} w={w} h={h} tClose={d.t} label={d.label} color={d.color} frame="#3B0F6E" fontSize={Math.max(12, Math.min(30 * d.s, (w * 0.6) / (d.label.length * 0.66)))} />
              {d.year && <Txt x={x + w / 2} y={yb - h - 30 * d.s - 10} t0={d.t} size={Math.max(18, 38 * d.s)} color="#fff" anchor="middle" font={TITLE}>{d.year}</Txt>}
            </g>
          );
        })}
        {/* IF label */}
        <Pop x={330} y={225} t0={51.4} rot={-3}>
          <rect x={-200} y={-40} width={400} height={80} rx={40} fill="#14082A" opacity={0.85} />
          <text y={13} fontSize={36} fontFamily={TITLE} fill="#FFD23F" textAnchor="middle">IF the trend holds</text>
        </Pop>
        {/* three futures */}
        {split > 0 && (
          <g>
            <Draw d={`M${vx} 1000 C ${vx} 860, ${vx - 200} 800, ${vx - 420} 790`} t0={56.8} t1={58} color="#5EC8FF" width={14} />
            <Draw d={`M${vx} 1000 L${vx + 40} 520`} t0={56.95} t1={58.1} color="#FF9A3D" width={14} />
            <Draw d={`M${vx} 1000 C ${vx + 60} 900, ${vx + 360} 760, ${vx + 600} 120`} t0={57.1} t1={58.2} color="#FFFFFF" width={14} />
            <Txt x={vx - 420} y={850} t0={58} size={34} color="#5EC8FF" anchor="middle" font={TITLE}>slows down</Txt>
            <Txt x={vx + 70} y={510} t0={58.1} size={34} color="#FFB36B" font={TITLE}>steady</Txt>
            <Txt x={vx + 630} y={150} t0={58.2} size={34} color="#FFFFFF" font={TITLE}>speeds up</Txt>
          </g>
        )}
        <rect width={1920} height={1080} fill="#000" opacity={out} />
      </Svg>
      <Grain opacity={0.06} />
    </Scene>
  );
};

// ---------- the whole test ----------

export const StyleTest: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <SceneHook />
    <SceneSepia />
    <SceneChess />
    <SceneBoat />
    <SceneFuture />

    {/* placeholder music bed (Pi bed, quiet) */}
    <Audio src={staticFile("music/v006_bed_a.mp3")} volume={(f) => 0.16 * Math.min(1, f / 30, (1800 - f) / 45)} loop />
    {/* hook */}
    <Sfx src={S.pen} t0={0.2} dur={0.8} vol={0.2} loop />
    <Sfx src={S.pen} t0={1.0} dur={5.4} vol={0.22} loop />
    {[1997, 2016, 2022, 2024, 2025].map((y) => <Sfx key={y} src={S.pop} t0={1.0 + 5.4 * Math.pow((y - Y0) / (Y1 - Y0), 1 / 1.15)} dur={0.5} vol={0.45} />)}
    {[7.3, 8.4, 9.5].map((x) => <Sfx key={x} src={S.thump} t0={x + 0.05} dur={0.8} vol={0.6} />)}
    {[7.8, 8.9, 10.0].map((x) => <Sfx key={x} src={S.pop} t0={x} dur={0.5} vol={0.5} rate={0.7} />)}
    <Sfx src={S.pen} t0={11} dur={1.8} vol={0.35} loop rate={2.2} />
    {/* sepia */}
    <Sfx src={S.pen} t0={14.4} dur={4.0} vol={0.18} loop rate={1.8} />
    <Sfx src={S.pop} t0={17.0} dur={0.5} vol={0.45} />
    <Sfx src={S.thump} t0={19.65} dur={0.8} vol={0.6} />
    {Array.from({ length: 12 }, (_, i) => <Sfx key={i} src={S.pop} t0={20.9 + i * 0.18} dur={0.3} vol={0.2} rate={1.4} />)}
    {/* chess */}
    <Sfx src={S.pen} t0={24.5} dur={1.0} vol={0.2} loop />
    {Array.from({ length: 8 }, (_, i) => <Sfx key={i} src={S.pop} t0={25.4 + i * 0.08} dur={0.3} vol={0.25} />)}
    <Sfx src={S.thump} t0={30.2} dur={1.0} vol={0.9} rate={0.8} />
    {[31.5, 32.6, 33.7].map((x) => <Sfx key={x} src={S.pen} t0={x} dur={0.9} vol={0.2} loop />)}
    {Array.from({ length: 6 }, (_, i) => <Sfx key={i} src={S.pop} t0={35.2 + i * 0.27} dur={0.3} vol={0.25} rate={1.3} />)}
    {/* boat */}
    <Sfx src={S.thump} t0={38.5} dur={0.8} vol={0.5} />
    <Sfx src={S.thump} t0={39.42} dur={0.8} vol={0.6} />
    {Array.from({ length: 4 }, (_, i) => <Sfx key={i} src={S.thump} t0={42 + i * 2.2} dur={0.8} vol={0.45} rate={1.3} />)}
    {Array.from({ length: 14 }, (_, i) => <Sfx key={i} src={S.pop} t0={39.6 + i * 0.6} dur={0.3} vol={0.18} rate={1.6} />)}
    <Sfx src={S.pop} t0={46.6} dur={0.5} vol={0.45} />
    {/* future */}
    <Sfx src={S.pen} t0={50.3} dur={1.9} vol={0.2} loop />
    {DOORS.map((d, i) => <Sfx key={i} src={S.thump} t0={d.t} dur={0.9} vol={0.8 - i * 0.1} rate={0.85 + i * 0.12} />)}
    <Sfx src={S.pen} t0={56.8} dur={1.4} vol={0.3} loop />
    <Sfx src={S.sting} t0={58.2} dur={1.8} vol={0.4} />
  </AbsoluteFill>
);
