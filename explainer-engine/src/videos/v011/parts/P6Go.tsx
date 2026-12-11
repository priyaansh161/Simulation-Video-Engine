import React from "react";
import { random } from "remotion";
import { clamp01, easeOut, FLAT_TITLE as TITLE, FLAT_BODY, FLAT_SERIF, useT, lerp, backOut, Defs, Grain, Scene, Svg, Pop, Txt, Chapter, Sfx, Door, MathCamera } from "../../../math";
import { vt, SFX } from "../timeline";
import { CaseIntro } from "./CaseIntro";

// §6 "Can it be creative?" (shots 2.9-2.14, beats B9-B14).
// 2.9 calm wood board, the universe-sized number · 2.10 lights dim, 3 s silence, Move 37 lands (act peak)
// 2.11 warm gold: Lee Sedol's Move 78 · 2.12 dusk: retirement quote, the GO door slams next to CHESS
// 2.13 ice blue: AlphaZero, rules only, 4 hours · 2.14 case file: the door that rattled.

const T = () => ({
  a: vt.at("L023") - 0.6, b: vt.at("L031") + 0.2,
  l23: vt.at("L023"), safe: vt.cue("L023", "safe"), many: vt.cue("L023", "many"),
  l24: vt.at("L024"), y2016: vt.cue("L024", "2016"), best: vt.cue("L024", "best"), two: vt.cue("L024", "two"), move: vt.cue("L024", "move"), mistake: vt.cue("L024", "mistake"), e24: vt.end("L024"),
  l25: vt.at("L025"), wasnt: vt.cue("L025", "wasn't"), human25: vt.cue("L025", "human"), thousands: vt.cue("L025", "thousands"),
  l26: vt.at("L026"), four: vt.cue("L026", "four"), own: vt.cue("L026", "own"), won: vt.cue("L026", "won"), only: vt.cue("L026", "only"),
  l27: vt.at("L027"), retired: vt.cue("L027", "retired"), said: vt.cue("L027", "said"), beaten: vt.cue("L027", "beaten"), e27: vt.end("L027"),
  l28: vt.at("L028"), chess: vt.cue("L028", "chess"), rules: vt.cue("L028", "rules"), human28: vt.cue("L028", "human"), hours: vt.cue("L028", "hours"), strongest: vt.cue("L028", "strongest"), e28: vt.end("L028"),
  l29: vt.at("L029"), twist: vt.cue("L029", "twist"), amateur: vt.cue("L029", "amateur"), fourteen: vt.cue("L029", "fourteen"), fifteen: vt.cue("L029", "fifteen"),
  l30: vt.at("L030"), trick: vt.cue("L030", "trick"), another: vt.cue("L030", "another"), e30: vt.end("L030"),
});

const C = 36, GX = 636, GY = 236; // 19x19 lines
const gp = (c: number, r: number): [number, number] => [GX + c * C, GY + r * C];
const M37: [number, number] = [14, 9];
const M78: [number, number] = [10, 7];
// a believable mid-game: seeded stones on the left and bottom, keeping the right side open around Move 37
const GAME = Array.from({ length: 70 }, (_, i) => {
  const c = Math.floor(random(`gc-${i}`) * 19), r = Math.floor(random(`gr-${i}`) * 19);
  return { c, r, black: i % 2 === 0 };
}).filter((s, i, arr) => !(s.c >= 11 && s.c <= 17 && s.r >= 6 && s.r <= 12) && arr.findIndex((o) => o.c === s.c && o.r === s.r) === i && !(s.c === M78[0] && s.r === M78[1]));

const Stone: React.FC<{ x: number; y: number; black: boolean; s?: number; glow?: string }> = ({ x, y, black, s = 1, glow }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {glow && <circle r={30} fill={glow} opacity={0.45} />}
    <circle cy={3} r={16} fill="#000" opacity={0.25} />
    <circle r={16} fill={black ? "#1A1A1E" : "#F8F6F0"} stroke={black ? "#000" : "#BDB6A6"} strokeWidth={1.5} />
    <circle cx={-5} cy={-5} r={5} fill="#fff" opacity={black ? 0.18 : 0.7} />
  </g>
);

const GoBoard: React.FC<{ wood?: string }> = ({ wood = "#E3B566" }) => (
  <g>
    <rect x={GX - 34} y={GY - 34} width={18 * C + 68} height={18 * C + 68} rx={12} fill={wood} filter="url(#sh-g)" />
    {Array.from({ length: 19 }, (_, i) => (
      <g key={i}>
        <line x1={GX} x2={GX + 18 * C} y1={GY + i * C} y2={GY + i * C} stroke="#6B4A1E" strokeWidth={1.6} />
        <line y1={GY} y2={GY + 18 * C} x1={GX + i * C} x2={GX + i * C} stroke="#6B4A1E" strokeWidth={1.6} />
      </g>
    ))}
    {[3, 9, 15].flatMap((c) => [3, 9, 15].map((r) => { const [x, y] = gp(c, r); return <circle key={`${c}-${r}`} cx={x} cy={y} r={5} fill="#6B4A1E" />; }))}
  </g>
);

// the 2023 trick: a white group in the middle, black stones slowly circle it
const GROUP: [number, number][] = [[8, 8], [9, 8], [10, 8], [8, 9], [10, 9], [8, 10], [9, 10], [10, 10], [9, 11]];
const RING: [number, number][] = [[7, 7], [8, 7], [9, 7], [10, 7], [11, 7], [11, 8], [11, 9], [11, 10], [11, 11], [10, 11], [10, 12], [9, 12], [8, 11], [7, 11], [7, 10], [7, 9], [7, 8]];

const Robot: React.FC<{ wink: number }> = ({ wink }) => (
  <g filter="url(#sh-g)">
    <line x1={0} y1={-110} x2={0} y2={-80} stroke="#90A4AE" strokeWidth={6} />
    <circle cy={-114} r={10} fill="#FF5252" />
    <rect x={-80} y={-80} width={160} height={130} rx={26} fill="#CFD8DC" />
    <rect x={-62} y={-60} width={124} height={70} rx={14} fill="#263238" />
    <circle cx={-28} cy={-25} r={12} fill="#00E5FF" />
    {wink < 0.5 ? <circle cx={28} cy={-25} r={12} fill="#00E5FF" /> : <path d="M16 -25 h24" stroke="#00E5FF" strokeWidth={6} strokeLinecap="round" />}
    <path d="M-20 25 q20 14 40 0" stroke="#263238" strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);

export const P6Go: React.FC = () => {
  const t = useT();
  const k = T();
  const tLand = k.l25 - 1.3; // Move 37 lands in the silence
  const dim = clamp01((t - (k.e24 + 0.2)) / 0.8) * (1 - clamp01((t - (k.l26 - 0.4)) / 0.6));
  const warm = clamp01((t - (k.l26 - 0.3)) / 0.6) * (1 - clamp01((t - (k.l27 - 0.2)) / 0.5));
  const dusk = clamp01((t - (k.l27 - 0.3)) / 0.6) * (1 - clamp01((t - (k.l28 - 0.4)) / 0.4));
  const ice = clamp01((t - (k.l28 - 0.4)) / 0.4) * (1 - clamp01((t - (k.l29 - 1.0)) / 0.3));
  const caseO = clamp01((t - (k.l29 - 1.0)) / 0.2);
  const goO = 1 - clamp01((t - (k.l27 - 0.3)) / 0.5);
  const doorsO = clamp01((t - (k.l27 - 0.2)) / 0.4) * (1 - clamp01((t - (k.l28 - 0.4)) / 0.3));
  const bg = caseO > 0 ? "#1E2A3A" : ice > 0 ? "#DDF3FF" : dusk > 0 ? "#3B2547" : "#F3E2C0";
  const capture = clamp01((t - k.fourteen) / 0.4);
  return (
    <Scene drift a={k.a} b={k.b} cx={960} cy={540} bg={bg}>
      <Svg>
        <Defs id="g" shadow="#3A2410" />
        <rect width={1920} height={1080} fill={bg} />
        {dusk > 0 && <rect width={1920} height={1080} fill="url(#duskG)" opacity={dusk} />}
        <defs>
          <linearGradient id="duskG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3B2547" /><stop offset="1" stopColor="#E0703A" /></linearGradient>
          <radialGradient id="spot" cx={gp(...M37)[0]} cy={gp(...M37)[1]} r={260} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="0.55" stopColor="#000" stopOpacity={0.2} /><stop offset="1" stopColor="#000" stopOpacity={0.88} />
          </radialGradient>
        </defs>

        {/* 2.9-2.11 the Go board, one continuous camera */}
        {goO > 0 && (
          <g opacity={goO}>
            <MathCamera keys={[
              { t: k.a, x: 960, y: 560, z: 0.9 }, { t: k.l24, x: 960, y: 560, z: 0.96 },
              { t: k.e24 + 0.2, x: 1000, y: 560, z: 1.02 }, { t: tLand - 0.1, x: gp(...M37)[0], y: gp(...M37)[1], z: 2.1 },
              { t: k.thousands + 0.5, x: gp(...M37)[0], y: gp(...M37)[1], z: 2.2 },
              { t: k.l26 + 0.2, x: 960, y: 540, z: 1.05 }, { t: k.own, x: gp(...M78)[0], y: gp(...M78)[1], z: 1.5 },
              { t: k.only, x: 960, y: 560, z: 1.0 },
            ]}>
              <GoBoard />
              {GAME.map((s, i) => {
                const t0 = k.l24 + 0.3 + i * 0.09;
                if (t < t0) return null;
                const [x, y] = gp(s.c, s.r);
                return <Stone key={i} x={x} y={y} black={s.black} s={backOut((t - t0) / 0.25)} />;
              })}
              {/* Move 37 */}
              {t > tLand && (
                <g>
                  <circle cx={gp(...M37)[0]} cy={gp(...M37)[1]} r={20 + 120 * easeOut((t - tLand) / 1.2)} fill="none" stroke="#FFD23F" strokeWidth={4} opacity={1 - clamp01((t - tLand) / 1.2)} />
                  <Stone x={gp(...M37)[0]} y={gp(...M37)[1]} black s={lerp(2.2, 1, easeOut((t - tLand) / 0.18))} glow={t < k.l26 ? "#FFD23F" : undefined} />
                </g>
              )}
              <rect x={0} y={0} width={1920} height={1080} fill="url(#spot)" opacity={dim} />
              {/* Move 78: Lee Sedol's own impossible move */}
              {t > k.own - 0.1 && <Stone x={gp(...M78)[0]} y={gp(...M78)[1]} black={false} s={lerp(2, 1, easeOut((t - (k.own - 0.1)) / 0.18))} glow="#FFC447" />}
            </MathCamera>
            {/* the universe-sized number */}
            <g opacity={1 - clamp01((t - (k.l24 - 0.2)) / 0.3)}>
              <Txt x={110} y={360} t0={k.many - 0.1} size={30} color="#7A5320" font={TITLE}>atoms in the universe</Txt>
              <Txt x={110} y={430} t0={k.many} size={60} color="#7A5320" font={TITLE}>≈ 10⁸⁰</Txt>
              <Txt x={110} y={560} t0={k.many + 0.6} size={30} color="#B3261E" font={TITLE}>possible Go positions</Txt>
              <Txt x={110} y={690} t0={k.many + 0.7} size={130} color="#B3261E" font={TITLE}>10¹⁷⁰</Txt>
            </g>
            {/* name plates */}
            <g opacity={clamp01((t - (k.y2016 - 0.1)) / 0.3) * (1 - dim)}>
              <rect x={100} y={420} width={340} height={110} rx={18} fill="#1A1A1E" filter="url(#sh-g)" />
              <text x={270} y={490} fontSize={44} fontFamily={TITLE} fill="#fff" textAnchor="middle">AlphaGo</text>
              <rect x={1480} y={420} width={340} height={110} rx={18} fill="#F8F6F0" filter="url(#sh-g)" />
              <text x={1650} y={490} fontSize={44} fontFamily={TITLE} fill="#1A1A1E" textAnchor="middle">Lee Sedol</text>
              <text x={960} y={190} fontSize={30} fontFamily={TITLE} fill="#7A5320" textAnchor="middle" opacity={1 - warm}>Seoul · 2016 · game {t < k.four ? "two" : "four"}</text>
            </g>
            {/* the experts */}
            {["a mistake?", "huh?!", "??"].map((w, i) => (
              <Pop key={w} x={1560 + (i % 2) * 120} y={640 + i * 95} t0={k.mistake - 0.2 + i * 0.18} t1={k.e24 + 0.6} rot={i % 2 ? 4 : -4}>
                <rect x={-110} y={-36} width={220} height={72} rx={36} fill="#fff" filter="url(#sh-g)" />
                <text y={12} fontSize={32} fontFamily={TITLE} fill="#B3261E" textAnchor="middle">{w}</text>
              </Pop>
            ))}
            {/* after the silence: what it was */}
            <Pop x={960} y={190} t0={k.wasnt} t1={k.l26 - 0.4}>
              <rect x={-150} y={-46} width={300} height={92} rx={46} fill="#FFD23F" />
              <text y={18} fontSize={52} fontFamily={TITLE} fill="#1A1A1E" textAnchor="middle">Move 37</text>
            </Pop>
            <Txt x={960} y={900} t0={k.human25} t1={k.l26 - 0.4} size={40} color="#FFE9A8" font={TITLE} anchor="middle">chance a human plays it: 1 in 10,000</Txt>
            {/* game four, warm */}
            <rect width={1920} height={1080} fill="#FFB347" opacity={0.16 * warm} />
            <Pop x={gp(...M78)[0] + 10} y={180} t0={k.own + 0.1} t1={k.only - 0.3}>
              <rect x={-150} y={-44} width={300} height={88} rx={44} fill="#FFC447" />
              <text y={16} fontSize={48} fontFamily={TITLE} fill="#5A3A10" textAnchor="middle">Move 78</text>
            </Pop>
            <Pop x={960} y={140} t0={k.only - 0.2}>
              <rect x={-400} y={-56} width={800} height={112} rx={24} fill="#1A1A1E" filter="url(#sh-g)" />
              <text x={-40} y={20} fontSize={52} fontFamily={TITLE} fill="#fff" textAnchor="end">AlphaGo 4</text>
              <text x={0} y={20} fontSize={52} fontFamily={TITLE} fill="#888" textAnchor="middle">–</text>
              <text x={40} y={20} fontSize={52} fontFamily={TITLE} fill="#FFC447" filter="url(#glow-g)">1</text>
              <text x={100} y={20} fontSize={52} fontFamily={TITLE} fill="#fff">Lee Sedol</text>
            </Pop>
          </g>
        )}

        {/* 2.12 dusk: two doors now */}
        {doorsO > 0 && (
          <g opacity={doorsO}>
            <MathCamera keys={[{ t: k.l27 - 0.2, x: 760, y: 540, z: 1.0 }, { t: k.beaten, x: 760, y: 540, z: 1.0 }, { t: k.beaten + 1.4, x: 700, y: 540, z: 0.92 }]}>
              <Door x={330} y={300} w={260} h={440} tClose={0} label="CHESS" color="#3B4656" frame="#9AA6B5" id="g" fontSize={36} />
              <Door x={720} y={300} w={260} h={440} tClose={k.beaten} label="GO" color="#3A2410" frame="#E3B566" id="g" fontSize={44} />
              <text x={460} y={800} fontSize={28} fontFamily={TITLE} fill="#C9B6D8" textAnchor="middle">1997</text>
              <text x={850} y={800} fontSize={28} fontFamily={TITLE} fill="#FFD6B0" textAnchor="middle">2016</text>
            </MathCamera>
            <Pop x={1510} y={430} t0={k.said - 0.2} rot={2}>
              <g transform="scale(0.9)">
              <rect x={-330} y={-150} width={660} height={300} rx={18} fill="#FFF4D6" filter="url(#sh-g)" />
              <text x={-290} y={-80} fontSize={90} fontFamily={FLAT_SERIF} fill="#E0703A">“</text>
              <text x={0} y={-30} fontSize={38} fontFamily={FLAT_SERIF} fontStyle="italic" fill="#2A1E12" textAnchor="middle">…there is an entity</text>
              <text x={0} y={25} fontSize={38} fontFamily={FLAT_SERIF} fontStyle="italic" fill="#2A1E12" textAnchor="middle">that cannot be defeated.</text>
              <text x={0} y={100} fontSize={26} fontFamily={FLAT_BODY} fontWeight={700} fill="#7A5A3A" textAnchor="middle">Lee Sedol, retiring in 2019 (translated)</text>
              </g>
            </Pop>
          </g>
        )}

        {/* 2.13 ice: AlphaZero, rules only, four hours */}
        {ice > 0 && (
          <g opacity={ice}>
            <MathCamera keys={[{ t: k.l28 - 0.4, x: 960, y: 540, z: 0.96 }, { t: k.hours - 0.3, x: 900, y: 540, z: 1.1 }, { t: k.hours + 0.5, x: 1320, y: 520, z: 1.35 }, { t: k.strongest, x: 1100, y: 540, z: 1.1 }]}>
              <g transform="translate(560 560) scale(1.3)">
                <rect x={-200} y={-200} width={400} height={400} rx={14} fill="#1E3A5F" filter="url(#sh-g)" />
                {Array.from({ length: 64 }, (_, i) => <rect key={i} x={-180 + (i % 8) * 45} y={-180 + Math.floor(i / 8) * 45} width={45} height={45} fill={(i + Math.floor(i / 8)) % 2 ? "#3D6A99" : "#E6F4FF"} />)}
                <Pop x={0} y={-250} t0={k.strongest - 0.1} from={2.2}>
                  <path d="M-80 30 L-90 -40 L-45 -5 L0 -60 L45 -5 L90 -40 L80 30 Z" fill="#FFD23F" stroke="#B8860B" strokeWidth={5} filter="url(#glow-g)" />
                </Pop>
              </g>
              {/* only the rules */}
              <Pop x={1010} y={330} t0={k.rules - 0.25} rot={-4}>
                <g transform="scale(1.3)">
                <rect x={-110} y={-70} width={220} height={140} rx={10} fill="#FFFFFF" filter="url(#sh-g)" />
                {Array.from({ length: 4 }, (_, i) => <rect key={i} x={-80} y={-40 + i * 22} width={i === 3 ? 90 : 160} height={8} fill="#9EC9EA" />)}
                <text y={-90} fontSize={30} fontFamily={TITLE} fill="#1E3A5F" textAnchor="middle">RULES ONLY</text>
                </g>
              </Pop>
              {/* no human games */}
              <Pop x={1010} y={700} t0={k.human28 - 0.2}>
                <g transform="scale(1.25)">
                {[0, 1, 2].map((i) => <rect key={i} x={-90 + i * 10} y={-70 + i * 18} width={180} height={34} rx={6} fill={["#B0BEC5", "#90A4AE", "#78909C"][i]} />)}
                <path d="M-110 -80 L120 60 M120 -80 L-110 60" stroke="#E0263A" strokeWidth={12} strokeLinecap="round" opacity={clamp01((t - k.human28) / 0.2)} />
                <text y={110} fontSize={28} fontFamily={TITLE} fill="#1E3A5F" textAnchor="middle">human games: 0</text>
                </g>
              </Pop>
              {/* the clock */}
              <g transform="translate(1440 520)" opacity={clamp01((t - (k.hours - 0.6)) / 0.3)}>
                <circle r={150} fill="#FFFFFF" stroke="#1E3A5F" strokeWidth={12} filter="url(#sh-g)" />
                {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={-128} x2={0} y2={-110} stroke="#1E3A5F" strokeWidth={6} transform={`rotate(${i * 30})`} />)}
                {(() => {
                  const spin = clamp01((t - (k.hours - 0.6)) / 2.2);
                  return (
                    <>
                      <line x1={0} y1={0} x2={0} y2={-80} stroke="#1E3A5F" strokeWidth={10} strokeLinecap="round" transform={`rotate(${spin * 120})`} />
                      <line x1={0} y1={0} x2={0} y2={-118} stroke="#E0263A" strokeWidth={6} strokeLinecap="round" transform={`rotate(${spin * 1440})`} />
                    </>
                  );
                })()}
                <circle r={12} fill="#1E3A5F" />
                <text y={210} fontSize={52} fontFamily={TITLE} fill="#1E3A5F" textAnchor="middle">4 hours</text>
              </g>
            </MathCamera>
            <Txt x={1810} y={150} t0={k.l28} size={40} color="#1E3A5F" font={TITLE} anchor="end">2017 · AlphaZero</Txt>
          </g>
        )}

        {/* 2.14 case file: the door that rattled */}
        {caseO > 0 && (
          <g opacity={caseO}>
            <MathCamera keys={[{ t: k.l29, x: 960, y: 560, z: 0.95 }, { t: k.fourteen, x: gp(9, 9)[0], y: gp(9, 9)[1], z: 1.45 }, { t: k.l30, x: 1060, y: 560, z: 1.0 }]}>
              <GoBoard wood="#C9A26A" />
              {GROUP.map(([c, r], i) => {
                const [x, y] = gp(c, r);
                return <g key={i} opacity={1 - capture}><Stone x={x} y={y} black={false} s={1 - 0.3 * capture} /></g>;
              })}
              {RING.map(([c, r], i) => {
                const t0 = k.amateur - 0.2 + i * ((k.fourteen - k.amateur) / RING.length);
                if (t < t0) return null;
                const [x, y] = gp(c, r);
                return <Stone key={i} x={x} y={y} black s={backOut((t - t0) / 0.25)} />;
              })}
              {/* the circle the AI never noticed */}
              <path d={`M${gp(7, 7)[0] - 24} ${gp(7, 7)[1] - 24} H${gp(11, 7)[0] + 24} V${gp(10, 12)[1] + 24} H${gp(7, 11)[0] - 24} Z`} fill="none" stroke="#FF5252" strokeWidth={5} strokeDasharray="14 10" opacity={clamp01((t - (k.fourteen - 0.6)) / 0.3) * (1 - clamp01((t - k.l30) / 0.3))} />
            </MathCamera>
            {/* score: 14 of 15 */}
            <g transform="translate(1340 860)" opacity={clamp01((t - (k.fourteen - 0.1)) / 0.2)}>
              {Array.from({ length: 15 }, (_, i) => {
                const on = t > k.fourteen + i * 0.05;
                return <rect key={i} x={i * 34} y={-26} width={28} height={40} rx={5} fill={on ? (i < 14 ? "#2EE6A6" : "#FF5252") : "#3A4A5E"} />;
              })}
              <text x={250} y={-52} fontSize={30} fontFamily={TITLE} fill="#FFFFFF" textAnchor="middle">amateur wins 14 of 15</text>
            </g>
            <Pop x={1560} y={480} t0={k.another - 0.15}>
              <Robot wink={clamp01((t - (k.another + 0.7)) / 0.1) * (t < k.another + 1.4 ? 1 : 0)} />
              <text y={110} fontSize={30} fontFamily={TITLE} fill="#FFFFFF" textAnchor="middle">trick found by</text>
              <text y={150} fontSize={30} fontFamily={TITLE} fill="#00E5FF" textAnchor="middle">another AI</text>
            </Pop>
            <Txt x={1340} y={200} t0={k.l29 + 0.2} size={30} color="#9FB4CC" font={TITLE}>2023 · an amateur vs KataGo</Txt>
            <CaseIntro t0={k.l29 - 1.0} hold={1.3} year="2023" title="The door that rattled." accent="#E0703A" sh="g" stampAt={k.another + 0.2}
              icon={<g><rect x={-60} y={-60} width={120} height={120} rx={8} fill="#E3B566" />{[0, 1, 2].map((i) => <circle key={i} cx={-30 + i * 30} cy={0} r={13} fill={i === 1 ? "#F8F6F0" : "#1A1A1E"} />)}</g>} />
          </g>
        )}

        {goO > 0 && <Chapter id="g" t0={k.a + 0.5} t1={k.l25 - 3.6} bg="#7A5320" fg="#FFF4D6">Can it be creative?</Chapter>}
      </Svg>
      <Grain opacity={0.06} />
    </Scene>
  );
};

export const P6Sfx: React.FC = () => {
  const k = T();
  const tLand = k.l25 - 1.3;
  return (
    <>
      {GAME.map((_, i) => (i % 3 === 0 ? <Sfx key={i} src={SFX.pop} t0={k.l24 + 0.3 + i * 0.09} dur={0.15} vol={0.1} rate={2.0} /> : null))}
      {[0, 1, 2].map((i) => <Sfx key={`x${i}`} src={SFX.pop} t0={k.mistake - 0.2 + i * 0.18} dur={0.3} vol={0.2} rate={1.1 + i * 0.1} />)}
      {/* 3 s of silence (music dips), then one stone */}
      <Sfx src={SFX.thump} t0={tLand} dur={1.2} vol={0.7} rate={1.8} />
      <Sfx src={SFX.pop} t0={tLand} dur={0.4} vol={0.4} rate={0.7} />
      <Sfx src={SFX.pop} t0={k.wasnt} dur={0.4} vol={0.25} />
      <Sfx src={SFX.thump} t0={k.own - 0.1} dur={0.8} vol={0.45} rate={1.6} />
      <Sfx src={SFX.sting} t0={k.only - 0.2} dur={1.4} vol={0.12} />
      <Sfx src={SFX.pop} t0={k.said - 0.2} dur={0.4} vol={0.25} rate={0.8} />
      <Sfx src={SFX.thump} t0={k.beaten} dur={1.0} vol={0.7} rate={0.7} />
      <Sfx src={SFX.pop} t0={k.rules - 0.25} dur={0.3} vol={0.25} />
      <Sfx src={SFX.thump} t0={k.human28} dur={0.4} vol={0.35} rate={1.6} />
      <Sfx src={SFX.pen} t0={k.hours - 0.6} dur={2.2} vol={0.2} loop rate={2.2} />
      <Sfx src={SFX.pop} t0={k.strongest - 0.1} dur={0.5} vol={0.4} rate={0.9} />
      <Sfx src={SFX.thump} t0={k.l29 - 1.0} dur={0.7} vol={0.6} rate={1.1} />
      {Array.from({ length: 17 }, (_, i) => <Sfx key={`r${i}`} src={SFX.pop} t0={k.amateur - 0.2 + i * ((k.fourteen - k.amateur) / 17)} dur={0.15} vol={0.12} rate={1.9} />)}
      <Sfx src={SFX.thump} t0={k.fourteen} dur={0.6} vol={0.45} rate={1.3} />
      <Sfx src={SFX.pop} t0={k.another - 0.15} dur={0.4} vol={0.35} rate={1.2} />
      <Sfx src={SFX.thump} t0={k.another + 0.2} dur={0.5} vol={0.4} rate={1.5} />
    </>
  );
};
