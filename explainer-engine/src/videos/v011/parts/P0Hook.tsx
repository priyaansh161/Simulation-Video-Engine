import React from "react";
import { random } from "remotion";
import { clamp01, easeOut, FLAT_TITLE as TITLE, useT, lerp, Defs, Scene, Svg, Pop, Txt, Draw, Sfx, CaseCard } from "../../../math";
import { vt, SFX } from "../timeline";

// §0 Hook: three case-file teases → the flat-then-vertical line → tape rewind to 1950.

const T = () => {
  const c1 = vt.at("L001"), c2 = vt.at("L002"), e2 = vt.end("L002");
  const l3 = vt.at("L003"), e3 = vt.end("L003"), l4 = vt.at("L004");
  const rw0 = vt.cue("L004", "here", 1, "end");
  const rw1 = vt.at("L005") - 1.3;
  return { c1, c2, e2, c3: e2 + 0.25, l3, e3, l4, rocketEnd: l4 + 0.3, rw0, rw1, end: rw1 + 0.8 };
};

const Y0 = 1950, Y1 = 2026.6, TAU = 6;
const cy = (yr: number) => 820 - 690 * ((Math.exp((yr - Y0) / TAU) - 1) / (Math.exp((2025 - Y0) / TAU) - 1));
const cx = (yr: number) => 220 + (yr - Y0) * (1480 / (2026 - Y0));
const yrAt = (t: number) => {
  const k = T();
  if (t <= k.l3) return Y0;
  if (t <= k.e3) return Y0 + (2008 - Y0) * (t - k.l3) / (k.e3 - k.l3);
  const p = clamp01((t - k.e3) / (k.rocketEnd - k.e3));
  return 2008 + (Y1 - 2008) * p * p;
};
const tAtYr = (yr: number) => {
  const k = T();
  if (yr <= 2008) return k.l3 + (yr - Y0) / (2008 - Y0) * (k.e3 - k.l3);
  return k.e3 + Math.sqrt((yr - 2008) / (Y1 - 2008)) * (k.rocketEnd - k.e3);
};

const RIDERS = [
  { yr: 1997, kind: "chess", dx: 0, y: 740 },
  { yr: 2016, kind: "go", dx: -80, y: 620 },
  { yr: 2022, kind: "chat", dx: -120, y: 420 },
  { yr: 2024, kind: "protein", dx: -150, y: 270 },
  { yr: 2025, kind: "medal", dx: -290, y: 170 },
] as const;

const RiderIcon: React.FC<{ kind: string }> = ({ kind }) => {
  if (kind === "chess") return <g><circle r={44} fill="#F2C14E" /><text y={20} fontSize={58} textAnchor="middle" fill="#1A1446">♞</text></g>;
  if (kind === "go") return <g><circle r={44} fill="#FFFFFF" /><circle cx={-12} cy={-6} r={20} fill="#16131F" /><circle cx={16} cy={10} r={20} fill="#F2F2F2" stroke="#16131F" strokeWidth={3} /></g>;
  if (kind === "chat") return <g><circle r={44} fill="#2EE6A6" /><path d="M-24 -16 h48 a8 8 0 0 1 8 8 v22 a8 8 0 0 1 -8 8 h-26 l-14 12 v-12 h-8 a8 8 0 0 1 -8 -8 v-22 a8 8 0 0 1 8 -8z" fill="#fff" /><circle cx={-10} cy={3} r={4} fill="#1A1446" /><circle cx={4} cy={3} r={4} fill="#1A1446" /><circle cx={18} cy={3} r={4} fill="#1A1446" /></g>;
  if (kind === "protein") return <g><circle r={44} fill="#FF7A3D" /><path d="M-26 -14 c10 -20 20 20 30 0 s20 -20 0 -6 s-24 26 -6 30 s24 -4 26 -10" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" /></g>;
  return <g><circle r={44} fill="#FF4FA3" /><path d="M-12 -34 l12 18 l12 -18" fill="none" stroke="#fff" strokeWidth={6} /><circle cy={6} r={20} fill="#FFD23F" /><text y={14} fontSize={22} textAnchor="middle" fontFamily={TITLE} fill="#8A4B00">1</text></g>;
};

/** Card 1 icon: a CAPTCHA grid being clicked square by square, plus a chat bubble. */
export const CaptchaIcon: React.FC<{ t0: number }> = ({ t0 }) => {
  const t = useT();
  const solved = (k: number) => t > t0 + 1.2 + k * 0.28;
  return (
    <g>
      <rect x={-70} y={-74} width={140} height={116} rx={12} fill="#DDE7FF" />
      {[0, 1, 2].map((i) => [0, 1, 2].map((j) => {
        const k = j * 3 + i;
        const on = [0, 4, 5, 7].includes(k) && solved([0, 4, 5, 7].indexOf(k));
        return <rect key={k} x={-62 + i * 42} y={-66 + j * 34} width={36} height={28} rx={4} fill={on ? "#2EE6A6" : (i + j) % 2 ? "#8FA8E8" : "#5C7BD6"} />;
      }))}
    </g>
  );
};

/** Card 2 icon: a mini board whose pieces snap into a new position at "rewrote". */
export const BoardIcon: React.FC<{ tFlip: number }> = ({ tFlip }) => {
  const t = useT();
  const p = easeOut((t - tFlip) / 0.35);
  const pieces = [
    { g: "♚", a: [1, 0], b: [3, 3], c: "#E0263A" },
    { g: "♛", a: [3, 1], b: [0, 0], c: "#2C2A33" },
    { g: "♜", a: [0, 3], b: [2, 0], c: "#2C2A33" },
  ];
  return (
    <g>
      {Array.from({ length: 16 }, (_, k) => <rect key={k} x={-64 + (k % 4) * 32} y={-76 + Math.floor(k / 4) * 32} width={32} height={32} fill={(k + Math.floor(k / 4)) % 2 ? "#2C2A33" : "#F3E9D2"} />)}
      {pieces.map((pc, i) => {
        const x = lerp(pc.a[0], pc.b[0], p), y = lerp(pc.a[1], pc.b[1], p);
        return <text key={i} x={-48 + x * 32} y={-50 + y * 32} fontSize={28} textAnchor="middle" fill={pc.c} stroke="#fff" strokeWidth={0.8}>{pc.g}</text>;
      })}
      {t > tFlip && t < tFlip + 0.4 && <rect x={-70} y={-82} width={140} height={140} fill="#fff" opacity={0.6 * (1 - (t - tFlip) / 0.4)} />}
    </g>
  );
};

/** Card 3 icon: a locked box whose door swings open. */
export const BoxIcon: React.FC<{ tOpen: number }> = ({ tOpen }) => {
  const t = useT();
  const p = easeOut((t - tOpen) / 0.4);
  return (
    <g>
      <rect x={-60} y={-60} width={120} height={100} rx={8} fill="#3A2A99" />
      <circle cx={0} cy={-10} r={16} fill="#FFD23F" opacity={p} />
      <path d={`M-60 -60 L${-60 + 120 * (1 - p * 0.85)} ${-60 - 22 * p} L${-60 + 120 * (1 - p * 0.85)} ${40 + 22 * p} L-60 40 Z`} fill="#7C5CFF" stroke="#3A2A99" strokeWidth={4} />
    </g>
  );
};

/** A card that sits centred while its line plays, then slides away. */
const HookCard: React.FC<{ t0: number; t1: number; children: React.ReactNode }> = ({ t0, t1, children }) => {
  const t = useT();
  if (t < t0 || t > t1 + 0.35) return null;
  const out = easeOut((t - t1) / 0.35);
  const drift = (t - t0) * 6;
  return <g transform={`translate(${960 - out * 1400 - drift} ${500 + out * 60}) scale(1.5) rotate(${out * -12})`} opacity={1 - out}>{children}</g>;
};

export const P0Hook: React.FC = () => {
  const t = useT();
  const k = T();
  const yr = yrAt(t);
  const pts: string[] = [];
  for (let y = Y0; y <= yr; y += 0.25) pts.push(`${cx(y).toFixed(1)},${cy(y).toFixed(1)}`);
  pts.push(`${cx(yr).toFixed(1)},${cy(yr).toFixed(1)}`);
  const tip = { x: cx(yr), y: cy(yr) };
  const chartO = clamp01((t - (k.l3 - 0.3)) / 0.4);
  const rw = clamp01((t - k.rw0) / (k.rw1 - k.rw0));
  const yearShown = t < k.rw0 ? Math.min(2026, Math.floor(yr)) : Math.round(lerp(2026, 1950, easeOut(rw)));
  const push = clamp01((t - k.e3) / (k.rocketEnd - k.e3));
  const cam = 1 + 0.08 * easeOut(push) - 0.08 * easeOut(rw);
  return (
    <Scene drift a={0} b={k.end} bg="linear-gradient(160deg,#241A5E 0%,#1A1446 55%,#120E33 100%)" filter={rw > 0 ? `sepia(${rw}) saturate(${1 - rw * 0.4})` : undefined}>
      <Svg>
        <Defs id="a" shadow="#07051A" />
        <circle cx={1500 + 30 * Math.sin(t * 0.3)} cy={220} r={380} fill="#FF4FA3" opacity={0.12} />
        <circle cx={300} cy={900 + 20 * Math.sin(t * 0.4)} r={420} fill="#2EE6A6" opacity={0.08} />

        {/* case-file teases */}
        <HookCard t0={k.c1 - 0.05} t1={k.c2 - 0.15}>
          <CaseCard x={0} y={0} t0={k.c1 - 0.05} rot={-3} year="2023" accent="#2EE6A6" title={"“I have a vision impairment.”"} icon={<CaptchaIcon t0={k.c1} />} />
        </HookCard>
        <HookCard t0={k.c2 - 0.05} t1={k.e2 + 0.1}>
          <CaseCard x={0} y={0} t0={k.c2 - 0.05} rot={2} year="2025" accent="#F2C14E" title="It rewrote the chess board." icon={<BoardIcon tFlip={vt.cue("L002", "rewrote")} />} />
        </HookCard>
        <HookCard t0={k.c3} t1={k.l3 - 0.45}>
          <CaseCard x={0} y={0} t0={k.c3} rot={-2} year="2024" accent="#FF4FA3" title="It slipped out of the test." icon={<BoxIcon tOpen={k.c3 + 0.35} />} />
        </HookCard>

        {/* the line */}
        <g opacity={chartO} transform={`translate(1500 420) scale(${cam}) translate(-1500 -420)`}>
          <Draw d="M220 820 H1720" t0={k.l3 - 0.3} t1={k.l3 + 0.4} color="#8C84D9" width={5} />
          <Draw d="M220 820 V140" t0={k.l3 - 0.3} t1={k.l3 + 0.4} color="#8C84D9" width={5} />
          {[1950, 1970, 1990, 2010, 2025].map((y, i) => (
            <Txt key={y} x={cx(y)} y={872} t0={k.l3 + i * 0.1} size={32} color="#B8B2F0" anchor="middle">{y}</Txt>
          ))}
          <Txt x={250} y={180} t0={k.l3 + 0.3} size={30} color="#B8B2F0">what AI can do on its own</Txt>
          {t > k.l3 && <polyline points={pts.join(" ")} fill="none" stroke="#FF4FA3" strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" opacity={0.25} />}
          {t > k.l3 && <polyline points={pts.join(" ")} fill="none" stroke="#FF4FA3" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />}
          {t > k.l3 && t < k.rocketEnd + 0.2 && <g><circle cx={tip.x} cy={tip.y} r={22} fill="#FFD23F" opacity={0.35} /><circle cx={tip.x} cy={tip.y} r={10} fill="#fff" /></g>}
          {RIDERS.map((r) => (
            <Pop key={r.yr} x={cx(r.yr) + r.dx} y={r.y} t0={tAtYr(r.yr)}>
              <g filter="url(#sh-a)"><RiderIcon kind={r.kind} /></g>
              <text y={-58} fontSize={26} fontFamily={TITLE} fill="#fff" textAnchor="middle">{r.yr}</text>
            </Pop>
          ))}
          <text x={700} y={420} fontSize={170} fontFamily={TITLE} fill="#fff" textAnchor="middle" opacity={t > k.l3 && rw === 0 ? 0.22 : 0}>{yearShown}</text>
        </g>

        {/* tape rewind */}
        {rw > 0 && rw < 1 && Array.from({ length: 7 }, (_, i) => {
          const y = random(`tape-${i}-${Math.floor(t * 30)}`) * 1080;
          return <rect key={i} x={0} y={y} width={1920} height={4 + random(`th-${i}-${Math.floor(t * 30)}`) * 10} fill="#fff" opacity={0.18} />;
        })}
        {rw > 0 && <rect width={1920} height={1080} fill="#0B0820" opacity={0.45 * clamp01(rw * 3)} />}
        {rw > 0 && <text x={960} y={590} fontSize={220} fontFamily={TITLE} fill="#fff" textAnchor="middle" opacity={clamp01(rw * 3)}>{yearShown}</text>}
        {rw > 0 && rw < 1 && <text x={960} y={680} fontSize={44} fontFamily={TITLE} fill="#fff" textAnchor="middle" opacity={clamp01(rw * 3) * 0.8} letterSpacing={10}>◀◀ REWIND</text>}
      </Svg>
    </Scene>
  );
};

export const P0Sfx: React.FC = () => {
  const k = T();
  return (
    <>
      <Sfx src={SFX.thump} t0={k.c1 - 0.02} dur={0.8} vol={0.55} />
      {[0, 1, 2, 3].map((i) => <Sfx key={i} src={SFX.pop} t0={k.c1 + 1.2 + i * 0.28} dur={0.25} vol={0.18} rate={1.6} />)}
      <Sfx src={SFX.thump} t0={k.c2 - 0.02} dur={0.8} vol={0.55} />
      <Sfx src={SFX.pop} t0={k.c2 + 0.45} dur={0.4} vol={0.35} rate={0.7} />
      <Sfx src={SFX.pop} t0={vt.cue("L002", "rewrote")} dur={0.4} vol={0.4} rate={0.6} />
      <Sfx src={SFX.thump} t0={k.c3} dur={0.8} vol={0.55} />
      <Sfx src={SFX.pop} t0={k.c3 + 0.35} dur={0.4} vol={0.3} rate={1.2} />
      <Sfx src={SFX.pen} t0={k.l3 - 0.3} dur={0.7} vol={0.15} loop />
      <Sfx src={SFX.pen} t0={k.l3} dur={k.rocketEnd - k.l3} vol={0.16} loop />
      {RIDERS.map((r) => <Sfx key={r.yr} src={SFX.pop} t0={tAtYr(r.yr)} dur={0.5} vol={0.4} />)}
      <Sfx src={SFX.pen} t0={k.rw0} dur={k.rw1 - k.rw0} vol={0.28} loop rate={2.2} />
    </>
  );
};

export const HOOK_END = () => T().end;
