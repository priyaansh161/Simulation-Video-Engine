import React from "react";
import { random } from "remotion";
import { clamp01, easeOut, FLAT_TITLE as TITLE, FLAT_SERIF as SERIF, FLAT_TYPE as TYPE, useT, backOut, lerp, Defs, Grain, Scene, Svg, Pop, Txt, Chapter, Sfx } from "../../../math";
import { vt, SFX } from "../timeline";

// §1 "Can a machine think?" — sepia paper world: Turing's question, the 1956 name, one summer, the 1958 hype.

const INK = "#4A2E1A", RED = "#B0261C", BROWN = "#7A4B2A";
const LINE1 = "I propose to consider the question,";
const LINE2 = "“Can machines think?”";

const T = () => {
  const l5 = vt.at("L005"), l6 = vt.at("L006"), l7 = vt.at("L007"), l8 = vt.at("L008"), l9 = vt.at("L009");
  return {
    a: l5 - 1.3, b: vt.at("L010") - 0.9 + 0.8,
    l5, l6, l7, l8, l9,
    q1: vt.cue("L005", "question", 1, "end"), can: vt.cue("L005", "can"), think: vt.cue("L005", "think", 1, "end"),
    name: vt.cue("L006", "name"), summer: vt.cue("L006", "summer"),
    walk: vt.cue("L008", "walk"), talk: vt.cue("L008", "talk"), exist: vt.cue("L008", "exist"),
    left: vt.cue("L009", "left"), right: vt.cue("L009", "right"),
  };
};

const typed = (t: number, s: string, t0: number, t1: number) => s.slice(0, Math.max(0, Math.round(s.length * clamp01((t - t0) / (t1 - t0)))));

const Calendar: React.FC<{ k: ReturnType<typeof T> }> = ({ k }) => {
  const t = useT();
  const flip0 = k.l7 - 0.1, flip1 = k.l8 - 0.2;
  const n = 10;
  const idx = t < flip0 ? 0 : Math.min(n, Math.floor(((t - flip0) / (flip1 - flip0)) * n));
  const year = 1956 + idx;
  const flipPhase = t > flip0 && t < flip1 ? (((t - flip0) / (flip1 - flip0)) * n) % 1 : 0;
  return (
    <g filter="url(#sh-b)">
      <rect x={-260} y={-230} width={520} height={460} rx={16} fill="#FBF3DE" />
      <rect x={-260} y={-230} width={520} height={110} rx={16} fill={RED} />
      {[-150, 0, 150].map((x) => <circle key={x} cx={x} cy={-230} r={14} fill={INK} />)}
      <text y={-158} fontSize={52} fontFamily={TITLE} fill="#FBF3DE" textAnchor="middle">{idx === 0 ? "SUMMER" : "YEAR"}</text>
      <text y={60} fontSize={150} fontFamily={TITLE} fill={INK} textAnchor="middle">{year}</text>
      {idx === 0 && <g transform={`translate(0 150) rotate(${t * 30})`}>{Array.from({ length: 8 }, (_, i) => <rect key={i} x={-4} y={-46} width={8} height={18} rx={3} fill="#E8A21A" transform={`rotate(${i * 45})`} />)}<circle r={24} fill="#F2C14E" /></g>}
      {idx > 0 && <text y={170} fontSize={40} fontFamily={SERIF} fontWeight={700} fill={BROWN} textAnchor="middle">still not cracked</text>}
      {flipPhase > 0 && <path d={`M-260 -120 h520 v${340 * (1 - flipPhase)} h-520 z`} fill="#F4E6C6" opacity={0.9} />}
    </g>
  );
};

const Newspaper: React.FC<{ k: ReturnType<typeof T> }> = ({ k }) => {
  const t = useT();
  const p = clamp01((t - k.l8 + 0.1) / 0.7);
  if (p <= 0) return null;
  const s = easeOut(p), rot = (1 - easeOut(p)) * 720 - 3;
  return (
    <g transform={`translate(640 500) rotate(${rot}) scale(${s})`} filter="url(#sh-b)">
      <rect x={-420} y={-250} width={840} height={500} fill="#F1E6CC" />
      <text x={0} y={-188} fontSize={46} fontFamily={SERIF} fontWeight={700} fill={INK} textAnchor="middle">THE DAILY FUTURE</text>
      <line x1={-390} x2={390} y1={-168} y2={-168} stroke={INK} strokeWidth={3} />
      <text x={-390} y={-140} fontSize={20} fontFamily={SERIF} fill={BROWN}>1958</text>
      <text x={0} y={-80} fontSize={50} fontFamily={TITLE} fill={INK} textAnchor="middle">NEW MACHINE WILL</text>
      <text x={0} y={-24} fontSize={50} fontFamily={TITLE} fill={RED} textAnchor="middle">WALK, TALK, AND KNOW IT EXISTS</text>
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-390} y={20 + i * 30} width={i % 3 === 2 ? 220 : 340} height={12} fill="#D8C8A4" />)}
      {[
        { x: 170, tt: k.walk, icon: <g><circle cy={-38} r={12} fill={INK} /><path d="M0 -24 v34 M0 10 l-16 30 M0 10 l16 30 M0 -14 l-18 18 M0 -14 l18 14" stroke={INK} strokeWidth={8} strokeLinecap="round" fill="none" /></g> },
        { x: 270, tt: k.talk, icon: <g><path d="M-30 -30 h60 a10 10 0 0 1 10 10 v30 a10 10 0 0 1 -10 10 h-34 l-18 16 v-16 h-8 a10 10 0 0 1 -10 -10 v-30 a10 10 0 0 1 10 -10z" fill={RED} /></g> },
        { x: 370, tt: k.exist, icon: <g><circle r={34} fill="#F2C14E" /><circle r={14} fill={INK} /><circle cx={6} cy={-6} r={5} fill="#fff" /></g> },
      ].map((ic, i) => <Pop key={i} x={ic.x - 60} y={110} t0={ic.tt}>{ic.icon}</Pop>)}
    </g>
  );
};

export const P1Sepia: React.FC = () => {
  const t = useT();
  const k = T();
  const sheetIn = easeOut((t - (k.l5 - 0.5)) / 0.8);
  const sheetOut = easeOut((t - (k.summer - 0.35)) / 0.5);
  const l1 = typed(t, LINE1, k.l5 + 0.1, k.q1);
  const l2 = typed(t, LINE2, k.can - 0.05, k.think);
  const caret = Math.floor(t * 2.5) % 2 === 0 && t < k.think + 1;
  const calIn = backOut((t - (k.summer - 0.1)) / 0.45);
  const calOut = clamp01((t - (k.l8 - 0.2)) / 0.3);
  const reel = (t - k.l6) * 200;
  const cardX = lerp(-1600, 240, easeOut((t - (k.l9 - 0.4)) / 0.9));
  return (
    <Scene drift a={k.a} b={k.b} cx={960} cy={540} bg="radial-gradient(circle at 45% 40%, #F4E6C6 0%, #E6CFA0 60%, #C9A979 100%)">
      <Svg>
        <Defs id="b" shadow="#6B4A26" />
        <Chapter id="b" t0={k.a + 0.5} bg={BROWN} fg="#FBF3DE">Can a machine think?</Chapter>
        <Txt x={120} y={215} t0={k.l5} t1={k.l6 - 0.1} size={38} color={BROWN} font={SERIF} weight={700}>1950 · a British mathematician</Txt>
        <Txt x={120} y={215} t0={k.l6} t1={k.l8 - 0.1} size={38} color={BROWN} font={SERIF} weight={700}>1956 · the field gets a name</Txt>
        <Txt x={120} y={215} t0={k.l8} size={38} color={BROWN} font={SERIF} weight={700}>1958 · the first learning machine</Txt>

        {/* Turing's sheet */}
        {sheetOut < 1 && (
          <g transform={`translate(${-sheetOut * 200} ${lerp(700, 0, sheetIn) + sheetOut * 800}) rotate(-2 640 520)`} filter="url(#sh-b)">
            <rect x={170} y={290} width={960} height={420} fill="#FBF3DE" />
            {Array.from({ length: 7 }, (_, i) => <line key={i} x1={210} x2={1090} y1={380 + i * 48} y2={380 + i * 48} stroke="#E2CFA6" strokeWidth={2} />)}
            <text x={230} y={420} fontSize={42} fontFamily={TYPE} fontWeight={700} fill={INK}>{l1}{caret && l2 === "" ? "▌" : ""}</text>
            <text x={230} y={500} fontSize={58} fontFamily={TYPE} fontWeight={700} fill={RED}>{l2}{caret && l2 !== "" ? "▌" : ""}</text>
            <Txt x={1090} y={680} t0={k.think} size={30} color={BROWN} font={SERIF} anchor="end">A. M. Turing, 1950</Txt>
          </g>
        )}

        {/* one summer → years */}
        {t > k.summer - 0.1 && calOut < 1 && <g transform={`translate(640 520) scale(${calIn}) rotate(-3)`} opacity={1 - calOut}><Calendar k={k} /></g>}

        <Newspaper k={k} />

        {/* the machine */}
        <Pop x={1540} y={470} t0={k.l6 - 0.1}>
          <g filter="url(#sh-b)">
            <rect x={-230} y={-250} width={460} height={500} rx={18} fill="#2F6F73" />
            <rect x={-200} y={-220} width={400} height={170} rx={10} fill="#1F4D50" />
            {[-100, 100].map((x) => (
              <g key={x} transform={`translate(${x} -135)`}>
                <circle r={62} fill="#E9D7A8" />
                <g transform={`rotate(${reel})`}>{[0, 120, 240].map((a) => <circle key={a} cx={34 * Math.cos((a * Math.PI) / 180)} cy={34 * Math.sin((a * Math.PI) / 180)} r={13} fill="#1F4D50" />)}</g>
                <circle r={12} fill={BROWN} />
              </g>
            ))}
            {Array.from({ length: 12 }, (_, i) => {
              const on = random(`lamp-${i}-${Math.floor(t * 4)}`) > 0.45;
              return <circle key={i} cx={-165 + (i % 6) * 66} cy={10 + Math.floor(i / 6) * 56} r={17} fill={on ? (i % 3 ? "#FFC857" : "#FF6B4A") : "#174043"} />;
            })}
            <rect x={-200} y={140} width={400} height={80} rx={8} fill="#1F4D50" />
            {/* the "eye": points left, then right */}
            {t > k.left - 0.1 && (
              <g transform="translate(0 180)">
                <text x={-90} y={16} fontSize={48} fontFamily={TITLE} textAnchor="middle" fill={t > k.left - 0.1 && t < k.right ? "#FFC857" : "#3C6E70"}>◀</text>
                <text x={90} y={16} fontSize={48} fontFamily={TITLE} textAnchor="middle" fill={t >= k.right ? "#FFC857" : "#3C6E70"}>▶</text>
              </g>
            )}
            {t <= k.left - 0.1 && Array.from({ length: 8 }, (_, i) => <rect key={i} x={-185 + i * 48} y={160} width={30} height={40} rx={4} fill="#E9D7A8" />)}
          </g>
        </Pop>

        {/* 1956 stamp */}
        {t > k.name && (() => {
          const p = clamp01((t - k.name) / 0.18);
          return (
            <g transform={`translate(1540 300) rotate(-10) scale(${lerp(2.2, 1, p)})`} opacity={p}>
              <rect x={-250} y={-50} width={500} height={100} rx={8} fill="#FBF3DE" opacity={0.85} />
              <rect x={-250} y={-50} width={500} height={100} rx={8} fill="none" stroke={RED} strokeWidth={6} />
              <text y={18} fontSize={46} fontFamily={TITLE} fill={RED} textAnchor="middle">ARTIFICIAL INTELLIGENCE</text>
            </g>
          );
        })()}

        {/* punch card: left or right */}
        <g transform={`translate(${cardX} 0)`} filter="url(#sh-b)">
          <path d="M0 770 h1440 v150 h-1410 l-30 -30z" fill="#F1E2B8" />
          {Array.from({ length: 20 }, (_, i) => {
            const on = t > k.l9 + 0.3 + i * 0.06 && random(`h-${i}`) > 0.3;
            return <rect key={i} x={60 + i * 56} y={800 + (i % 3) * 30} width={20} height={34} rx={3} fill={on ? INK : "#E2CFA6"} />;
          })}
          <text x={1420} y={835} fontSize={32} fontFamily={TYPE} fontWeight={700} fill={BROWN} textAnchor="end">LEFT</text>
          <text x={1420} y={885} fontSize={32} fontFamily={TYPE} fontWeight={700} fill={RED} textAnchor="end">OR RIGHT?</text>
        </g>
      </Svg>
      <Grain opacity={0.12} />
    </Scene>
  );
};

export const P1Sfx: React.FC = () => {
  const k = T();
  const keys = (t0: number, t1: number, n: number) => Array.from({ length: n }, (_, i) => t0 + ((t1 - t0) * i) / n);
  return (
    <>
      {keys(k.l5 + 0.1, k.q1, 14).map((x, i) => <Sfx key={`a${i}`} src={SFX.pop} t0={x} dur={0.12} vol={0.12} rate={2.4} />)}
      {keys(k.can - 0.05, k.think, 8).map((x, i) => <Sfx key={`b${i}`} src={SFX.pop} t0={x} dur={0.12} vol={0.14} rate={2.2} />)}
      <Sfx src={SFX.pop} t0={k.l6 - 0.1} dur={0.5} vol={0.4} />
      <Sfx src={SFX.thump} t0={k.name} dur={0.8} vol={0.6} />
      <Sfx src={SFX.pop} t0={k.summer - 0.1} dur={0.4} vol={0.35} rate={0.8} />
      {Array.from({ length: 10 }, (_, i) => <Sfx key={`f${i}`} src={SFX.pen} t0={k.l7 - 0.1 + i * ((k.l8 - 0.2 - (k.l7 - 0.1)) / 10)} dur={0.12} vol={0.25} rate={2.5} />)}
      <Sfx src={SFX.pen} t0={k.l8 - 0.1} dur={0.7} vol={0.3} loop rate={1.6} />
      <Sfx src={SFX.thump} t0={k.l8 + 0.55} dur={0.7} vol={0.45} rate={1.2} />
      {[k.walk, k.talk, k.exist].map((x, i) => <Sfx key={`i${i}`} src={SFX.pop} t0={x} dur={0.4} vol={0.35} />)}
      <Sfx src={SFX.pop} t0={k.left - 0.1} dur={0.3} vol={0.3} rate={1.3} />
      <Sfx src={SFX.pop} t0={k.right} dur={0.3} vol={0.3} rate={1.5} />
      {Array.from({ length: 8 }, (_, i) => <Sfx key={`h${i}`} src={SFX.pop} t0={k.l9 + 0.3 + i * 0.15} dur={0.2} vol={0.15} rate={1.4} />)}
    </>
  );
};
