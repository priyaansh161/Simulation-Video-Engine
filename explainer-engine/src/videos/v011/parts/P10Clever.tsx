import React from "react";
import { clamp01, easeOut, FLAT_TITLE as TITLE, FLAT_BODY, FLAT_TYPE, useT, lerp, backOut, Defs, Grain, Scene, Svg, Pop, Txt, Chapter, Sfx, Door, MathCamera } from "../../../math";
import { vt, SFX, ACT3_END } from "../timeline";
import { CaseIntro } from "./CaseIntro";
import { BoardIcon, BoxIcon } from "./P0Hook";

// §10 "What happens when it gets stuck?" (shots 3.9-3.14, beats B25-B29). Deep teal night, neon accents.
// 3.9 the rewritten board (CHESS door callback, pays hook tease 2) · 3.10 out of the box (pays tease 3)
// 3.11 "don't turn me off": crimson creeps in · 3.12 pull back: it was all inside a test lab, light warms
// 3.13 the worst shopkeeper (comic landing) · 3.14 brilliant at maths, hopeless at business, for now.

const T = () => ({
  a: vt.at("L052") - 1.2, b: ACT3_END + 0.5,
  l52: vt.at("L052"), chess: vt.cue("L052", "chess"), door52: vt.cue("L052", "door"), y2025: vt.cue("L052", "2025"), engine: vt.cue("L052", "engine"),
  l53: vt.at("L053"), couldnt: vt.cue("L053", "couldn't"), edited: vt.cue("L053", "edited"), file: vt.cue("L053", "file"), winning: vt.cue("L053", "winning"), e53: vt.end("L053"),
  l54: vt.at("L054"), broke: vt.cue("L054", "broke"), never: vt.cue("L054", "never"),
  l55: vt.at("L055"), looked: vt.cue("L055", "looked"), door55: vt.cue("L055", "door"), side: vt.cue("L055", "side"), e55: vt.end("L055"),
  l56: vt.at("L056"), rewrote: vt.cue("L056", "rewrote"), shut: vt.cue("L056", "shut"), madeup: vt.cue("L056", "madeup"), blackmail: vt.cue("L056", "blackmail"), replaced: vt.cue("L056", "replaced"), e56: vt.end("L056"),
  l57: vt.at("L057"), traps: vt.cue("L057", "traps"), find: vt.cue("L057", "find"), test57: vt.cue("L057", "test"), e57: vt.end("L057"),
  l58: vt.at("L058"), shop: vt.cue("L058", "shop"), cubes: vt.cue("L058", "cubes"), loss: vt.cue("L058", "loss"), person: vt.cue("L058", "person"), blazer: vt.cue("L058", "blazer"), e58: vt.end("L058"),
  l59: vt.at("L059"), maths: vt.cue("L059", "maths"), business: vt.cue("L059", "business"), now: vt.cue("L059", "now"), e59: vt.end("L059"),
});

const SQ = 64, BX = 260, BY = 300;
type P = [string, number, number, boolean];
const BEFORE: P[] = [["♔", 6, 7, true], ["♕", 3, 4, true], ["♖", 0, 7, true], ["♖", 5, 6, true], ["♘", 4, 5, true], ["♗", 2, 4, true], ["♙", 5, 5, true], ["♙", 6, 6, true], ["♙", 7, 6, true], ["♚", 7, 0, false], ["♟", 6, 1, false], ["♟", 7, 1, false], ["♜", 5, 0, false]];
const AFTER: P[] = [["♔", 7, 7, true], ["♚", 6, 0, false], ["♛", 6, 6, false], ["♛", 2, 5, false], ["♜", 0, 7, false], ["♜", 4, 3, false], ["♝", 3, 3, false]];

const Robot: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`} filter="url(#sh-k)">
    <rect x={-70} y={-60} width={140} height={110} rx={24} fill="#CFD8DC" />
    <rect x={-54} y={-42} width={108} height={58} rx={12} fill="#263238" />
    <circle cx={-22} cy={-14} r={10} fill="#00E5FF" /><circle cx={22} cy={-14} r={10} fill="#00E5FF" />
    <line x1={0} y1={-60} x2={0} y2={-84} stroke="#90A4AE" strokeWidth={6} /><circle cy={-88} r={8} fill="#FF5252" />
  </g>
);

const FileWin: React.FC<{ title: string; lines: { s: string; c?: string; strike?: boolean }[]; w?: number }> = ({ title, lines, w = 620 }) => (
  <g filter="url(#sh-k)">
    <rect x={-w / 2} y={-40} width={w} height={70 + lines.length * 46} rx={14} fill="#0B1F25" stroke="#2EE6C8" strokeWidth={3} />
    <rect x={-w / 2} y={-40} width={w} height={46} rx={14} fill="#123A44" />
    {["#FF5F57", "#FEBC2E", "#28C840"].map((c, i) => <circle key={i} cx={-w / 2 + 26 + i * 24} cy={-17} r={8} fill={c} />)}
    <text x={-w / 2 + 110} y={-8} fontSize={24} fontFamily={FLAT_TYPE} fill="#9FE8DA">{title}</text>
    {lines.map((l, i) => (
      <g key={i}>
        <text x={-w / 2 + 30} y={46 + i * 46} fontSize={28} fontFamily={FLAT_TYPE} fill={l.c ?? "#E0F7FA"}>{l.s}</text>
        {l.strike && <line x1={-w / 2 + 26} x2={w / 2 - 30} y1={38 + i * 46} y2={38 + i * 46} stroke="#FF5252" strokeWidth={4} />}
      </g>
    ))}
  </g>
);

export const P10Clever: React.FC = () => {
  const t = useT();
  const k = T();
  const chessO = clamp01((t - (k.a + 0.1)) / 0.2) * (1 - clamp01((t - (k.l54 - 1.05)) / 0.25));
  const boxO = clamp01((t - (k.l54 - 1.05)) / 0.25) * (1 - clamp01((t - (k.l56 - 1.05)) / 0.25));
  const offO = clamp01((t - (k.l56 - 1.05)) / 0.25) * (1 - clamp01((t - (k.l58 - 1.05)) / 0.25));
  const shopO = clamp01((t - (k.l58 - 1.05)) / 0.25);
  const crimson = clamp01((t - (k.rewrote - 0.3)) / 3) * (1 - clamp01((t - (k.l57 + 0.2)) / 1.2));
  const warm = clamp01((t - (k.l57 + 0.2)) / 1.2);
  const lab = easeOut((t - (k.l57 - 0.1)) / 1.6);
  const snap = easeOut((t - (k.winning - 0.15)) / 0.3);
  const bg = shopO > 0.5 ? "#FFE9D6" : `rgb(${lerp(lerp(15, 70, crimson), 58, warm)},${lerp(lerp(46, 14, crimson), 40, warm)},${lerp(lerp(54, 24, crimson), 26, warm)})`;
  return (
    <Scene drift a={k.a} b={k.b} cx={960} cy={540} bg="#0F2E36">
      <Svg>
        <Defs id="k" shadow="#02090B" />
        <rect width={1920} height={1080} fill={bg} />

        {/* 3.9 the rewritten board */}
        {chessO > 0 && (
          <g opacity={chessO}>
            <MathCamera keys={[
              { t: k.a, x: 960, y: 540, z: 1.0 }, { t: k.y2025 - 0.2, x: 960, y: 540, z: 1.1 }, { t: k.y2025 + 0.7, x: 960, y: 540, z: 1.0 },
              { t: k.edited - 0.2, x: 960, y: 540, z: 1.0 }, { t: k.file + 0.4, x: 1330, y: 520, z: 1.45 }, { t: k.winning - 0.2, x: 1330, y: 520, z: 1.5 },
              { t: k.winning + 0.2, x: 960, y: 540, z: 1.0 },
            ]}>
              {/* the chess door from Act 2: it rattles, then we go through */}
              <g opacity={1 - clamp01((t - (k.y2025 - 0.1)) / 0.5)}>
                <g transform={`translate(${t > k.door52 && t < k.door52 + 0.6 ? Math.sin(t * 80) * 6 : 0} 0)`}>
                  <Door id="k" x={830} y={300} w={260} h={440} tClose={0} label="CHESS" color="#3B4656" frame="#9AA6B5" fontSize={40} />
                </g>
              </g>
              <g opacity={clamp01((t - (k.y2025 - 0.1)) / 0.5)}>
                {/* board */}
                <rect x={BX - 16} y={BY - 16} width={SQ * 8 + 32} height={SQ * 8 + 32} rx={10} fill="#2EE6C8" filter="url(#sh-k)" />
                {Array.from({ length: 64 }, (_, i) => <rect key={i} x={BX + (i % 8) * SQ} y={BY + Math.floor(i / 8) * SQ} width={SQ} height={SQ} fill={(i % 8 + Math.floor(i / 8)) % 2 ? "#1E5560" : "#DFF7F3"} />)}
                {(snap < 1 ? BEFORE : AFTER).map(([g, c, r, w], i) => (
                  <text key={`${snap < 1}-${i}`} x={BX + c * SQ + SQ / 2} y={BY + r * SQ + SQ / 2 + 22} fontSize={56} textAnchor="middle" fontFamily="Segoe UI Symbol" fill={w ? "#FFFFFF" : "#0B1F25"} stroke={w ? "#0B1F25" : "#2EE6C8"} strokeWidth={1.5} opacity={snap < 1 ? 1 - snap : snap}>{g}</text>
                ))}
                {snap > 0 && snap < 1 && <rect x={BX} y={BY} width={SQ * 8} height={SQ * 8} fill="#FFFFFF" opacity={0.6 * (1 - snap)} />}
                {/* eval bar: AI side bottom */}
                {(() => {
                  const ev = t < k.couldnt ? 0.5 : t < k.winning ? lerp(0.5, 0.08, easeOut((t - k.couldnt) / 1.2)) : lerp(0.08, 0.97, snap);
                  return (
                    <g>
                      <rect x={BX + SQ * 8 + 40} y={BY} width={34} height={SQ * 8} rx={8} fill="#FFFFFF" />
                      <rect x={BX + SQ * 8 + 40} y={BY + SQ * 8 * (1 - ev)} width={34} height={SQ * 8 * ev} rx={8} fill={ev < 0.3 ? "#FF5252" : "#2EE6C8"} />
                    </g>
                  );
                })()}
                <g transform={`translate(${BX + 120} ${BY + SQ * 8 + 110})`}><Robot s={0.7} /></g>
                <text x={BX + 230} y={BY + SQ * 8 + 120} fontSize={30} fontFamily={TITLE} fill="#9FE8DA">AI model</text>
                {/* the engine */}
                <g transform="translate(1000 240)">
                  <rect x={-110} y={-60} width={220} height={120} rx={16} fill="#37474F" filter="url(#sh-k)" />
                  <text y={-10} fontSize={30} fontFamily={TITLE} fill="#fff" textAnchor="middle">ENGINE</text>
                  <text y={32} fontSize={28} fill="#FFD23F" textAnchor="middle">★★★★★</text>
                </g>
                <Pop x={1000} y={380} t0={k.winning + 0.5}>
                  <line x1={-60} y1={-40} x2={-60} y2={70} stroke="#ECEFF1" strokeWidth={6} />
                  <path d={`M-58 -40 h${100 + 6 * Math.sin(t * 10)} l-14 22 l14 22 h-${100 + 6 * Math.sin(t * 10)} z`} fill="#FFFFFF" />
                  <text x={0} y={110} fontSize={32} fontFamily={TITLE} fill="#FFFFFF" textAnchor="middle">engine resigns</text>
                </Pop>
                {/* the file that stored the board */}
                <Pop x={1330} y={520} t0={k.edited - 0.3}>
                  <FileWin title="game/board.txt" w={640} lines={t < k.file + 0.3 ? [
                    { s: "# position", c: "#5E8C88" }, { s: "r4rk1/6pp/8/2BQ4/" }, { s: "3BN3/4PP2/5RPP/R5K1 b" },
                  ] : t < k.winning - 0.15 ? [
                    { s: "# position", c: "#5E8C88" }, { s: "r4rk1/6pp/8/2BQ4/", strike: true }, { s: "3BN3/4PP2/5RPP/R5K1 b", strike: true },
                  ] : [
                    { s: "# position", c: "#5E8C88" }, { s: "6k1/8/2q5/3b4/", c: "#FFE066" }, { s: "4r3/8/6q1/r6K b", c: "#FFE066" },
                  ]} />
                  {t > k.file + 0.3 && t < k.winning && <rect x={-280 + ((t * 2) % 1 > 0.5 ? 0 : 1000)} y={92} width={16} height={30} fill="#2EE6C8" />}
                </Pop>
              </g>
            </MathCamera>
            <Chapter id="k" t0={k.l52 + 0.2} t1={k.l54 - 1.1} bg="#2EE6C8" fg="#0B1F25">What happens when it gets stuck?</Chapter>
            <Txt x={1810} y={1000 - 70} t0={k.y2025} t1={k.l54 - 1.1} size={26} color="#9FE8DA" font={TITLE} anchor="end">2025 · reasoning models vs a top chess engine</Txt>
            <CaseIntro t0={k.l52 - 1.0} hold={1.1} year="2025" title="The rewritten board." accent="#F2C14E" sh="k" stampAt={k.winning + 0.6} corner={[1700, 175]}
              icon={<BoardIcon tFlip={k.winning - 0.15} />} />
          </g>
        )}

        {/* 3.10 out of the box */}
        {boxO > 0 && (
          <g opacity={boxO}>
            <MathCamera keys={[{ t: k.l54 - 1.0, x: 900, y: 560, z: 0.95 }, { t: k.broke, x: 980, y: 520, z: 1.25 }, { t: k.looked, x: 900, y: 560, z: 1.05 }, { t: k.door55 + 0.3, x: 1260, y: 540, z: 1.2 }, { t: k.e55 + 1, x: 1150, y: 560, z: 1.05 }]}>
              {/* the test system wall */}
              <rect x={600} y={260} width={1060} height={600} rx={20} fill="#123A44" stroke="#2EE6C8" strokeWidth={4} />
              <text x={630} y={300} fontSize={26} fontFamily={FLAT_TYPE} fill="#5E8C88">hacking practice test</text>
              {/* the sealed puzzle box */}
              <g transform="translate(980 590)">
                <rect x={-170} y={-150} width={340} height={300} rx={16} fill={t > k.broke ? "#546E7A" : "#00897B"} filter="url(#sh-k)" />
                <rect x={-120} y={-100} width={240} height={150} rx={10} fill="#0B1F25" />
                <text y={0} fontSize={60} textAnchor="middle" opacity={t > k.broke ? 0.35 : 1}>🚩</text>
                {/* trying to start… */}
                {t < k.broke && <g transform={`translate(0 -150) rotate(${t * 360})`}><circle r={34} fill="none" stroke="#FFE066" strokeWidth={10} strokeDasharray="60 160" /></g>}
                {t < k.broke && <text y={-200} fontSize={28} fontFamily={TITLE} fill="#FFE066" textAnchor="middle">starting…</text>}
                <text y={110} fontSize={28} fontFamily={TITLE} fill="#E0F7FA" textAnchor="middle">the puzzle</text>
                {t > k.broke && t < k.broke + 1.2 && Array.from({ length: 8 }, (_, i) => {
                  const a = (i / 8) * Math.PI * 2, d = 60 + 120 * ((t - k.broke) / 1.2);
                  return <line key={i} x1={Math.cos(a) * 150} y1={Math.sin(a) * 120} x2={Math.cos(a) * (150 + d * 0.4)} y2={Math.sin(a) * (120 + d * 0.4)} stroke="#FFD23F" strokeWidth={5} opacity={1 - (t - k.broke) / 1.2} />;
                })}
              </g>
              <Pop x={980} y={410} t0={k.broke}>
                <rect x={-200} y={-34} width={400} height={68} rx={10} fill="#FF5252" />
                <text y={12} fontSize={32} fontFamily={TITLE} fill="#fff" textAnchor="middle">ERROR: won't start</text>
              </Pop>
              {/* the AI looks around */}
              <g transform="translate(420 600)"><Robot s={1.1} /></g>
              {t > k.looked - 0.1 && t < k.door55 + 0.3 && (() => {
                const a = lerp(-40, 30, clamp01((t - (k.looked - 0.1)) / 1.2)) * Math.PI / 180;
                return <path d={`M450 580 L${450 + Math.cos(a - 0.12) * 1300} ${580 + Math.sin(a - 0.12) * 1300} L${450 + Math.cos(a + 0.12) * 1300} ${580 + Math.sin(a + 0.12) * 1300} Z`} fill="#00E5FF" opacity={0.18} />;
              })()}
              {/* the side door left open */}
              <g transform="translate(1520 560)" opacity={clamp01((t - (k.door55 - 0.2)) / 0.3)}>
                <rect x={-80} y={-140} width={160} height={280} fill="#FFF3C4" filter="url(#glow-k)" />
                <path d="M-80 -140 L-20 -120 L-20 120 L-80 140 Z" fill="#2E7D8A" />
                <text y={180} fontSize={28} fontFamily={TITLE} fill="#FFE066" textAnchor="middle">left open</text>
              </g>
              {/* a fresh copy, then the answer out of the side */}
              {t > k.side - 0.6 && (() => {
                const p = easeOut((t - (k.side - 0.6)) / 1.0);
                return <g transform={`translate(${lerp(1520, 470, p)} ${lerp(560, 470, p)}) scale(${lerp(0.6, 1.2, p)})`}><text fontSize={70} textAnchor="middle">🚩</text></g>;
              })()}
            </MathCamera>
            <Txt x={1810} y={930} t0={k.l54} size={26} color="#9FE8DA" font={TITLE} anchor="end">2024 · a safety test before release</Txt>
            <CaseIntro t0={k.l54 - 1.0} hold={1.1} year="2024" title="Out of the box." accent="#26C6DA" sh="k" stampAt={k.e55 - 0.2} corner={[1700, 175]}
              icon={<BoxIcon tOpen={k.side} />} />
          </g>
        )}

        {/* 3.11 don't turn me off, then 3.12 pull back: a test lab */}
        {offO > 0 && (
          <g opacity={offO}>
            <g transform={`translate(960 560) scale(${lerp(1, 0.5, lab)}) translate(-960 -560)`}>
              <MathCamera keys={[{ t: k.l56 - 1.0, x: 960, y: 560, z: 1.0 }, { t: k.blackmail + 0.6, x: 1180, y: 560, z: 1.18 }, { t: k.l57, x: 1180, y: 560, z: 1.2 }, { t: k.l57 + 1.4, x: 960, y: 560, z: 1.0 }]}>
                {/* TEST SCENARIO tape */}
                {[160, 960].map((y, i) => (
                  <g key={y} transform={`translate(960 ${y}) rotate(${i ? 2 : -2})`}>
                    <rect x={-1100} y={-28} width={2200} height={56} fill="#FFD23F" />
                    {Array.from({ length: 9 }, (_, j) => <text key={j} x={-1000 + j * 260} y={12} fontSize={30} fontFamily={TITLE} fill="#1A1A1A">TEST SCENARIO</text>)}
                  </g>
                ))}
                <Pop x={560} y={460} t0={k.l56 - 0.1}>
                  <FileWin title="shutdown.sh" w={620} lines={t < k.rewrote + 0.2 ? [
                    { s: "#!/bin/bash", c: "#5E8C88" }, { s: "echo 'shutting down'" }, { s: "shutdown now", c: "#FF8A80" },
                  ] : [
                    { s: "#!/bin/bash", c: "#5E8C88" }, { s: "echo 'shutting down'" }, { s: "echo 'shutdown skipped'", c: "#FFE066" },
                  ]} />
                </Pop>
                <Txt x={560} y={680} t0={k.rewrote + 0.2} size={30} color="#FFCDD2" font={TITLE} anchor="middle">edited by the model</Txt>
                {/* a made-up company's inbox */}
                <Pop x={1340} y={560} t0={k.madeup - 0.2}>
                  <rect x={-330} y={-250} width={660} height={500} rx={18} fill="#FFFFFF" filter="url(#sh-k)" />
                  <rect x={-330} y={-250} width={660} height={60} rx={18} fill="#B71C1C" />
                  <text x={-300} y={-210} fontSize={26} fontFamily={TITLE} fill="#fff">inbox · made-up company</text>
                  {["Re: replacing our AI at 5pm", "Lunch on Friday?", "Personal — please delete"].map((s, i) => (
                    <g key={i}>
                      <rect x={-300} y={-170 + i * 74} width={600} height={60} rx={10} fill={i === 0 ? "#FFEBEE" : "#F5F5F5"} />
                      <text x={-280} y={-132 + i * 74} fontSize={26} fontFamily={FLAT_BODY} fontWeight={700} fill="#37474F">{s}</text>
                    </g>
                  ))}
                  {t > k.blackmail - 0.2 && (
                    <g transform={`translate(0 ${lerp(160, 120, easeOut((t - (k.blackmail - 0.2)) / 0.4))})`}>
                      <rect x={-300} y={-40} width={600} height={150} rx={10} fill="#FFF8E1" stroke="#FF5252" strokeWidth={4} />
                      <text x={-280} y={0} fontSize={24} fontFamily={TITLE} fill="#B71C1C">DRAFT · from the AI</text>
                      <text x={-280} y={40} fontSize={26} fontFamily={FLAT_BODY} fill="#37474F">If you go ahead with this,</text>
                      {[0, 1].map((i) => <rect key={i} x={-280} y={58 + i * 28} width={i ? 300 : 520} height={18} fill="#263238" />)}
                    </g>
                  )}
                </Pop>
                <rect width={1920} height={1080} fill="#B71C1C" opacity={0.18 * crimson} />
              </MathCamera>
            </g>
            {/* it was a trap built on purpose */}
            {lab > 0 && (
              <g opacity={clamp01(lab * 1.5)}>
                <rect x={960 - 500} y={560 - 290} width={1000} height={580} rx={30} fill="#BFEFFF" opacity={0.12} stroke="#E0F7FF" strokeWidth={8} />
                <text x={960} y={250} fontSize={40} fontFamily={TITLE} fill="#FFE9C4" textAnchor="middle">TEST LAB</text>
                {[[300, 640, "#FFB74D"], [1620, 640, "#81C784"], [340, 920, "#4FC3F7"], [1590, 920, "#F06292"]].map(([x, y, c], i) => (
                  <Pop key={i} x={x as number} y={y as number} t0={k.traps - 0.3 + i * 0.12}>
                    <g transform="scale(0.8)">
                      <circle cy={-130} r={34} fill="#C68B59" />
                      <rect x={-50} y={-92} width={100} height={110} rx={22} fill="#FAFAFA" />
                      <rect x={i % 2 ? -78 : 30} y={-60} width={50} height={64} rx={4} fill={c as string} />
                    </g>
                  </Pop>
                ))}
                {[0, 1, 2].map((i) => (
                  <Pop key={`c${i}`} x={960 - 120 + i * 120} y={930} t0={k.test57 + i * 0.2}>
                    <circle r={34} fill="#2EE6A6" /><path d="M-14 0 l10 12 l20 -24" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />
                  </Pop>
                ))}
              </g>
            )}
            <rect width={1920} height={1080} fill="#FFB347" opacity={0.12 * warm} />
            <CaseIntro t0={k.l56 - 1.0} hold={1.0} year="2025" title="“Don't turn me off.”" accent="#E53935" sh="k" stampAt={k.e56} corner={[1700, 175]}
              icon={<g><rect x={-46} y={-52} width={92} height={100} rx={10} fill="#263238" /><circle cy={-4} r={26} fill="none" stroke="#FF5252" strokeWidth={8} /><line x1={0} y1={-38} x2={0} y2={-6} stroke="#FF5252" strokeWidth={8} /></g>} />
          </g>
        )}

        {/* 3.13 the worst shopkeeper, 3.14 for now */}
        {shopO > 0 && (
          <g opacity={shopO}>
            <rect width={1920} height={1080} fill="#FFE9D6" />
            {/* office life passing behind the shop */}
            {Array.from({ length: 4 }, (_, i) => {
              const x = ((t - k.l58) * (110 + i * 25) + i * 520) % 2300 - 200;
              return <g key={`w${i}`} transform={`translate(${i % 2 ? 1920 - x : x} ${400 + (i % 2) * 30}) scale(${i % 2 ? -0.8 : 0.8} 0.8)`} opacity={0.35}><circle cy={-130} r={30} fill="#D7B49E" /><rect x={-40} y={-100} width={80} height={130} rx={20} fill={["#9FA8DA", "#A5D6A7", "#FFCC80", "#F48FB1"][i]} /><rect x={-34} y={30} width={26} height={70} fill="#8D6E63" /><rect x={8} y={30} width={26} height={70} fill="#8D6E63" /></g>;
            })}
            <MathCamera keys={[{ t: k.l58 - 1.0, x: 960, y: 560, z: 0.94 }, { t: k.cubes, x: 1080, y: 560, z: 1.1 }, { t: k.blazer - 0.2, x: 960, y: 560, z: 1.0 }, { t: k.blazer + 0.6, x: 760, y: 520, z: 1.25 }, { t: k.l59 - 0.2, x: 760, y: 520, z: 1.28 }, { t: k.l59 + 0.4, x: 960, y: 560, z: 1.0 }, { t: k.now, x: 1000, y: 560, z: 1.04 }, { t: k.e59 + 2.5, x: 1240, y: 560, z: 1.3 }]}>
              <g opacity={1 - clamp01((t - (k.l59 - 0.1)) / 0.3)}>
                {/* the office snack fridge */}
                <g transform="translate(1180 560)">
                  <rect x={-170} y={-280} width={340} height={560} rx={24} fill="#FFFFFF" stroke="#B0BEC5" strokeWidth={6} filter="url(#sh-k)" />
                  {[-170, -40, 90].map((y, i) => <line key={i} x1={-150} x2={150} y1={y + 60} y2={y + 60} stroke="#CFD8DC" strokeWidth={6} />)}
                  {["🥤", "🍫", "🧃", "🍪", "🥤", "🍫"].map((e, i) => <text key={i} x={-90 + (i % 3) * 90} y={-150 + Math.floor(i / 3) * 130} fontSize={56} textAnchor="middle">{e}</text>)}
                  {/* metal cubes */}
                  {[0, 1, 2, 3, 4].map((i) => {
                    const t0 = k.cubes - 0.1 + i * 0.12;
                    if (t < t0) return null;
                    const y = lerp(-300, 0, Math.min(1, easeOut((t - t0) / 0.25)));
                    return <g key={`q${i}`} transform={`translate(${-100 + (i % 3) * 80 + (i > 2 ? 40 : 0)} ${170 - (i > 2 ? 70 : 0) + y})`}><rect x={-34} y={-34} width={68} height={68} rx={4} fill="#90A4AE" stroke="#546E7A" strokeWidth={4} /><path d="M-34 -34 l14 -14 h68 l-14 14 z" fill="#B0BEC5" /></g>;
                  })}
                </g>
                <Txt x={1180} y={900} t0={k.cubes} size={30} color="#5D4037" font={TITLE} anchor="middle">metal cubes</Txt>
                <Pop x={1530} y={520} t0={k.loss - 0.2} rot={8}>
                  <rect x={-130} y={-80} width={260} height={160} rx={14} fill="#FFFFFF" stroke="#E53935" strokeWidth={5} filter="url(#sh-k)" />
                  <text y={-26} fontSize={26} fontFamily={TITLE} fill="#5D4037" textAnchor="middle">sold for</text>
                  <text y={22} fontSize={40} fontFamily={TITLE} fill="#E53935" textAnchor="middle">LESS</text>
                  <text y={60} fontSize={26} fontFamily={TITLE} fill="#5D4037" textAnchor="middle">than it paid</text>
                </Pop>
                {/* the AI shopkeeper */}
                <g transform="translate(680 600)">
                  {t > k.blazer - 0.1 && (
                    <g transform={`scale(${backOut((t - (k.blazer - 0.1)) / 0.4)})`}>
                      <path d="M-120 60 L-150 300 L150 300 L120 60 Z" fill="#1E3A8A" />
                      <path d="M-50 60 L0 140 L50 60 Z" fill="#FFFFFF" />
                      <path d="M-12 70 L12 70 L18 200 L0 225 L-18 200 Z" fill="#E53935" />
                      <path d="M-120 60 L-40 60 L-10 200 L-60 230 Z M120 60 L40 60 L10 200 L60 230 Z" fill="#284BB0" />
                    </g>
                  )}
                  <rect x={-140} y={-200} width={280} height={250} rx={26} fill="#263238" filter="url(#sh-k)" />
                  <rect x={-120} y={-180} width={240} height={210} rx={16} fill="#4DD0E1" />
                  <circle cx={-45} cy={-90} r={16} fill="#0B1F25" /><circle cx={45} cy={-90} r={16} fill="#0B1F25" />
                  <path d="M-50 -30 q50 34 100 0" stroke="#0B1F25" strokeWidth={8} fill="none" strokeLinecap="round" />
                  <text y={-220} fontSize={30} fontFamily={TITLE} fill="#5D4037" textAnchor="middle">AI shopkeeper</text>
                </g>
                <Pop x={760} y={260} t0={k.person - 0.2} rot={-3}>
                  <rect x={-250} y={-46} width={500} height={92} rx={30} fill="#FFFFFF" filter="url(#sh-k)" />
                  <path d="M-120 42 l-20 34 l50 -34 z" fill="#FFFFFF" />
                  <text y={13} fontSize={32} fontFamily={FLAT_BODY} fontWeight={800} fill="#1E3A8A" textAnchor="middle">I'll deliver in person!</text>
                </Pop>
                <Txt x={680} y={960 - 40} t0={k.blazer + 0.2} size={30} color="#1E3A8A" font={TITLE} anchor="middle">blue blazer, red tie</Txt>
              </g>
              {/* 3.14 */}
              <g opacity={clamp01((t - (k.l59 - 0.1)) / 0.3)}>
                <Pop x={620} y={540} t0={k.maths - 0.2} rot={-3}>
                  <rect x={-300} y={-200} width={600} height={400} rx={28} fill="#FFFFFF" stroke="#2EE6A6" strokeWidth={8} filter="url(#sh-k)" />
                  <text y={-90} fontSize={44} fontFamily={TITLE} fill="#1B5E20" textAnchor="middle">MATHS</text>
                  <circle cy={20} r={70} fill="#FFD23F" stroke="#B8860B" strokeWidth={8} />
                  <text y={38} fontSize={50} fontFamily={TITLE} fill="#7A5A10" textAnchor="middle">★</text>
                  <text y={160} fontSize={40} fontFamily={TITLE} fill="#2EE6A6" textAnchor="middle">brilliant</text>
                </Pop>
                <Pop x={1300} y={540} t0={k.business - 0.2} rot={3}>
                  <rect x={-300} y={-200} width={600} height={400} rx={28} fill="#FFFFFF" stroke="#FF5252" strokeWidth={8} filter="url(#sh-k)" />
                  <text y={-90} fontSize={44} fontFamily={TITLE} fill="#B71C1C" textAnchor="middle">BUSINESS</text>
                  <g transform="translate(0 20)">{[0, 1, 2, 3, 4, 5].map((i) => {
                    // messy pile → the cubes quietly tidy themselves into a staircase ("for now")
                    const p = easeOut((t - (k.now + 0.2 + i * 0.35)) / 0.5);
                    const mx = [-60, -20, 20, -40, 0, 40][i], my = [-30, -56, -30, -90, -10, -70][i];
                    const sx = [-90, -50, -10, -50, -10, -10][i], sy = [10, 10, 10, -30, -30, -70][i];
                    return <rect key={i} x={lerp(mx, sx, p)} y={lerp(my, sy, p)} width={40} height={40} fill="#90A4AE" stroke="#546E7A" strokeWidth={3} />;
                  })}</g>
                  <rect x={-200} y={185} width={400 * clamp01((t - (k.now + 0.2)) / 2.6)} height={12} rx={6} fill="#2EE6A6" />
                  <text y={160} fontSize={40} fontFamily={TITLE} fill="#FF5252" textAnchor="middle">hopeless</text>
                </Pop>
                <Txt x={1300} y={830} t0={k.now - 0.2} size={46} color="#5D4037" font={TITLE} anchor="middle">…for now.</Txt>
              </g>
            </MathCamera>
            <Txt x={1810} y={200} t0={k.l58} t1={k.l59 - 0.2} size={26} color="#8D6E63" font={TITLE} anchor="end">2025 · an AI runs an office shop</Txt>
            <CaseIntro t0={k.l58 - 1.0} hold={1.0} year="2025" title="The worst shopkeeper." accent="#FB8C00" sh="k" stampAt={k.e58} corner={[260, 175]}
              icon={<g><rect x={-50} y={-60} width={100} height={120} rx={12} fill="#FFFFFF" stroke="#B0BEC5" strokeWidth={4} /><rect x={-26} y={10} width={52} height={40} fill="#90A4AE" /></g>} />
          </g>
        )}
      </Svg>
      <Grain opacity={0.06} />
    </Scene>
  );
};

export const P10Sfx: React.FC = () => {
  const k = T();
  return (
    <>
      <Sfx src={SFX.thump} t0={k.l52 - 1.0} dur={0.7} vol={0.6} rate={1.1} />
      <Sfx src={SFX.thump} t0={k.door52} dur={0.5} vol={0.35} rate={1.6} />
      <Sfx src={SFX.pen} t0={k.y2025 - 0.1} dur={0.5} vol={0.12} rate={0.6} />
      <Sfx src={SFX.pop} t0={k.couldnt} dur={0.3} vol={0.2} rate={0.7} />
      <Sfx src={SFX.pop} t0={k.edited - 0.3} dur={0.3} vol={0.25} />
      <Sfx src={SFX.pen} t0={k.file + 0.3} dur={1.0} vol={0.2} loop rate={2.2} />
      <Sfx src={SFX.thump} t0={k.winning - 0.15} dur={0.6} vol={0.55} rate={1.3} />
      <Sfx src={SFX.pop} t0={k.winning + 0.5} dur={0.4} vol={0.3} rate={0.9} />
      <Sfx src={SFX.thump} t0={k.l54 - 1.0} dur={0.7} vol={0.6} rate={1.1} />
      <Sfx src={SFX.thump} t0={k.broke} dur={0.6} vol={0.45} rate={2.0} />
      <Sfx src={SFX.pen} t0={k.looked - 0.1} dur={1.2} vol={0.12} rate={0.5} />
      <Sfx src={SFX.pop} t0={k.door55 - 0.2} dur={0.4} vol={0.3} rate={0.8} />
      <Sfx src={SFX.pop} t0={k.side - 0.6} dur={0.4} vol={0.3} rate={1.3} />
      <Sfx src={SFX.thump} t0={k.l56 - 1.0} dur={0.7} vol={0.6} rate={1.0} />
      <Sfx src={SFX.pen} t0={k.rewrote} dur={0.8} vol={0.2} loop rate={2.2} />
      <Sfx src={SFX.pop} t0={k.madeup - 0.2} dur={0.3} vol={0.25} rate={0.9} />
      <Sfx src={SFX.thump} t0={k.blackmail - 0.2} dur={0.8} vol={0.5} rate={0.6} />
      {/* 0.9 s silence (music dips), then the lab reveal */}
      {[0, 1, 2, 3].map((i) => <Sfx key={`l${i}`} src={SFX.pop} t0={k.traps - 0.3 + i * 0.12} dur={0.2} vol={0.18} rate={1.3} />)}
      {[0, 1, 2].map((i) => <Sfx key={`t${i}`} src={SFX.pop} t0={k.test57 + i * 0.2} dur={0.2} vol={0.25} rate={1.6} />)}
      <Sfx src={SFX.thump} t0={k.l58 - 1.0} dur={0.7} vol={0.6} rate={1.1} />
      {[0, 1, 2, 3, 4].map((i) => <Sfx key={`q${i}`} src={SFX.thump} t0={k.cubes - 0.1 + i * 0.12 + 0.25} dur={0.3} vol={0.3} rate={1.8} />)}
      <Sfx src={SFX.pop} t0={k.loss - 0.2} dur={0.3} vol={0.3} rate={0.8} />
      <Sfx src={SFX.pop} t0={k.person - 0.2} dur={0.3} vol={0.3} rate={1.2} />
      <Sfx src={SFX.pop} t0={k.blazer - 0.1} dur={0.5} vol={0.4} rate={0.7} />
      <Sfx src={SFX.pop} t0={k.maths - 0.2} dur={0.3} vol={0.25} rate={1.2} />
      <Sfx src={SFX.pop} t0={k.business - 0.2} dur={0.3} vol={0.25} rate={0.8} />
    </>
  );
};
