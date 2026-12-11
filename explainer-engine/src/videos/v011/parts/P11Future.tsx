import React from "react";
import { random } from "remotion";
import { clamp01, easeOut, FLAT_TITLE as TITLE, FLAT_BODY, useT, lerp, backOut, Defs, Grain, Scene, Svg, Pop, Txt, Draw, Chapter, Sfx, Door, MathCamera } from "../../../math";
import { vt, SFX, ACT4_START, CARD_T, OUTRO_T, TAGLINE, UP_NEXT } from "../timeline";

// §11-13 + end card (shots 4.1-4.6, beats B30-B36).
// 4.1 log chart of task length (METR) · 4.2 dive into the line: corridor of doors, 4 s of slams
// 4.3 three futures + expert guess moving · 4.4 pull out to the whole ribbon, the channel joins it
// 4.5 one door creaks half open · 4.6 tagline + Up Next card (the brand outro follows in AiTimeline).

const T = () => ({
  a: ACT4_START, b2: vt.at("L069") - 0.6,
  l60: vt.at("L060"), times: vt.cue("L061", "times"), expert: vt.cue("L061", "expert"), e61: vt.end("L061"),
  secs: vt.cue("L062", "seconds"), hour: vt.cue("L062", "hour"), five: vt.cue("L062", "five"),
  seven: vt.cue("L063", "seven"), three: vt.cue("L063", "three"), e63: vt.end("L063"),
  l64: vt.at("L064"), push: vt.cue("L064", "push"), doubling: vt.cue("L064", "doubling"),
  l65: vt.at("L065"), day: vt.cue("L065", "day"), now: vt.cue("L065", "now"), week: vt.cue("L065", "week"), month: vt.cue("L065", "monthlong"), e65: vt.end("L065"),
  l66: vt.at("L066"), never: vt.cue("L066", "never"), e66: vt.end("L066"),
  l67: vt.at("L067"), slow: vt.cue("L067", "slow"), elec: vt.cue("L067", "electricity"), words: vt.cue("L067", "words"), speed: vt.cue("L067", "speed"), e67: vt.end("L067"),
  l68: vt.at("L068"), guess: vt.cue("L068", "guess"), everything: vt.cue("L068", "everything"), thirteen: vt.cue("L068", "thirteen"), single: vt.cue("L068", "single"), e68: vt.end("L068"),
  l69: vt.at("L069"), awkward: vt.cue("L069", "awkward"),
  l70: vt.at("L070"), scripted: vt.cue("L070", "scripted"), voiced: vt.cue("L070", "voiced"), animated: vt.cue("L070", "animated"), e70: vt.end("L070"),
  l71: vt.at("L071"), drawn: vt.cue("L071", "drawn"), tracking: vt.cue("L071", "tracking"), e71: vt.end("L071"),
  l72: vt.at("L072"), door72: vt.cue("L072", "door"), tell: vt.cue("L072", "tell"), e72: vt.end("L072"),
  card: CARD_T, outro: OUTRO_T,
});

// ---------- log chart geometry ----------
const X = (yr: number) => 260 + (yr - 2019) * 130;
const Y = (sec: number) => 860 - Math.log10(sec) * 82.7;
const PTS: [number, number, string, string][] = [
  [2019.2, 3, "a few seconds", "2019"],
  [2025.2, 3600, "about an hour", "early 2025"],
  [2026.08, 19200, "more than 5 hours", "Jan 2026"],
];
// IF the trend holds: doubling every ~7 months from 5.3 h (Jan 2026)
const futureSec = (yr: number) => 19200 * Math.pow(2, ((yr - 2026.08) * 12) / 7);
const GRID: [number, string][] = [[1, "1 sec"], [60, "1 min"], [3600, "1 hour"], [86400, "1 day"], [604800, "1 week"], [2.63e6, "1 month"], [3.15e7, "1 year"]];

const DOORS = [
  { s: 1.0, side: -1, label: "A DAY'S WORK", year: "≈ now", color: "#FFD23F" },
  { s: 0.72, side: 1, label: "A WEEK", year: "~2027-28", color: "#2EE6A6" },
  { s: 0.52, side: -1, label: "A MONTH", year: "~2029", color: "#5EC8FF" },
  { s: 0.38, side: 1, label: "A YEAR", year: "?", color: "#FF4FA3" },
  { s: 0.28, side: -1, label: "?", year: "", color: "#FFFFFF" },
];
const slamAt = (k: ReturnType<typeof T>) => [0.5, 1.45, 2.25, 2.9, 3.4].map((d) => k.e65 + d);

const Lock: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-16 -6 v-14 a16 16 0 0 1 32 0 v14" stroke="#ECEFF1" strokeWidth={7} fill="none" />
    <rect x={-24} y={-8} width={48} height={40} rx={7} fill="#FFD23F" stroke="#7A5A10" strokeWidth={3} />
    <circle cy={10} r={5} fill="#7A5A10" />
  </g>
);

const Stopwatch: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const a = Math.max(0, t - t0) * 240;
  return (
    <g filter="url(#sh-f)">
      <rect x={-14} y={-118} width={28} height={22} rx={5} fill="#FFD23F" />
      <circle r={96} fill="#FFFFFF" stroke="#FFD23F" strokeWidth={12} />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={-80} x2={0} y2={-68} stroke="#3B0F6E" strokeWidth={4} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={0} x2={0} y2={-70} stroke="#FF4FA3" strokeWidth={6} strokeLinecap="round" transform={`rotate(${a})`} />
      <circle r={9} fill="#3B0F6E" />
    </g>
  );
};

// ---------- the whole-timeline ribbon (4.4) ----------
const RX = (yr: number) => 200 + (yr - 1950) * 20.6; // 1950 → 200, 2026 → 1766
const ERAS: [number, number, string][] = [
  [1950, 1966, "#C8A46A"], [1966, 1974, "#7FB3A8"], [1974, 1997, "#6C7A92"], [1997, 2012, "#3B6FB6"],
  [2012, 2016, "#2EE6A6"], [2016, 2020, "#FFB347"], [2020, 2022, "#B06CFF"], [2022, 2026.1, "#FF4FA3"],
];
const MARKS: [number, string, string][] = [
  [1950, "can it think?", "#C8A46A"], [1966, "ELIZA", "#7FB3A8"], [1974, "winter", "#9FB4D0"], [1997, "CHESS", "#9AA6B5"],
  [2012, "seeing", "#2EE6A6"], [2016, "GO", "#FFB347"], [2020, "PROTEIN", "#B06CFF"], [2022, "chat", "#FF4FA3"], [2025, "MATHS", "#FFD23F"],
];

const Logo: React.FC<{ t: number; s?: number }> = ({ t, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <circle r={70} fill="#2EE6E6" opacity={0.18} />
    {[0, 60, 120].map((r, i) => (
      <g key={i} transform={`rotate(${r + t * 30})`}>
        <ellipse rx={62} ry={22} fill="none" stroke="#7FFFF4" strokeWidth={4} />
        <circle cx={62 * Math.cos(t * 3 + i * 2)} cy={22 * Math.sin(t * 3 + i * 2)} r={6} fill="#FFFFFF" />
      </g>
    ))}
    <circle r={18} fill="#FFFFFF" />
  </g>
);

export const P11Future: React.FC = () => {
  const t = useT();
  const k = T();
  const slams = slamAt(k);
  const chartO = 1 - clamp01((t - (k.l65 - 0.6)) / 0.3);
  const corrO = clamp01((t - (k.l65 - 0.6)) / 0.3) * (1 - clamp01((t - (k.l67 - 0.3)) / 0.4));
  const futO = clamp01((t - (k.l67 - 0.3)) / 0.4);
  const tipX = X(2026.08), tipY = Y(19200);
  const futP = clamp01((t - (k.doubling - 0.6)) / 1.6);
  return (
    <Scene drift a={k.a} b={k.b2} cx={960} cy={540} bg="#22093F">
      <Svg>
        <Defs id="f" shadow="#12041F" />
        <rect width={1920} height={1080} fill="url(#dusk-f)" />
        <defs>
          <linearGradient id="dusk-f" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#22093F" /><stop offset="1" stopColor="#4A1563" />
          </linearGradient>
          <linearGradient id="sun-f" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3B0F6E" /><stop offset="0.45" stopColor="#8A1F8F" /><stop offset="1" stopColor="#FF6A3D" />
          </linearGradient>
        </defs>

        {/* 4.1 the chart */}
        {chartO > 0 && (
          <g opacity={chartO}>
            <MathCamera keys={[
              { t: k.a, x: 960, y: 540, z: 1.0 }, { t: k.secs - 0.3, x: 960, y: 540, z: 1.0 },
              { t: k.five + 0.4, x: 1000, y: 520, z: 1.12 }, { t: k.three, x: 1060, y: 480, z: 1.3 },
              { t: k.e63 + 0.6, x: 1060, y: 470, z: 1.35 }, { t: k.push, x: 1100, y: 450, z: 1.2 },
              { t: k.doubling + 1.4, x: 1300, y: 300, z: 1.25 }, { t: k.l65 - 0.3, x: X(2028.2), y: Y(futureSec(2028.2)), z: 6 },
            ]}>
              {/* stopwatch + the task, timed by a human expert */}
              <g opacity={1 - clamp01((t - (k.secs - 0.4)) / 0.4)}>
                <Pop x={640} y={520} t0={k.times - 0.3}><g transform="scale(1.4)"><Stopwatch t={t} t0={k.times} /></g></Pop>
                <Pop x={1220} y={520} t0={k.expert - 0.3} rot={3}>
                  <g transform="scale(1.3)"><rect x={-230} y={-150} width={460} height={300} rx={20} fill="#FFFFFF" filter="url(#sh-f)" />
                  <text x={-200} y={-96} fontSize={30} fontFamily={TITLE} fill="#3B0F6E">TASK</text>
                  {[0, 1, 2].map((i) => <rect key={i} x={-200} y={-66 + i * 40} width={[380, 320, 250][i]} height={18} rx={9} fill="#E1D5EE" />)}
                  <text x={-200} y={110} fontSize={28} fontFamily={FLAT_BODY} fontWeight={700} fill="#8A1F8F">timed by a human expert</text></g>
                </Pop>
                <Txt x={960} y={850} t0={k.e61 - 1.5} size={36} color="#FFE9C4" font={TITLE} anchor="middle">…can an AI finish it alone?</Txt>
              </g>
              <g opacity={clamp01((t - (k.secs - 0.4)) / 0.4)}>
                {GRID.map(([s, l]) => (
                  <g key={l}>
                    <line x1={X(2019)} x2={X(2030.5)} y1={Y(s)} y2={Y(s)} stroke="#FFFFFF" strokeOpacity={0.12} strokeWidth={2} />
                    <text x={X(2019) - 20} y={Y(s) + 9} fontSize={26} fontFamily={TITLE} fill="#CDB8E8" textAnchor="end">{l}</text>
                  </g>
                ))}
                {[2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
                  <text key={y} x={X(y)} y={Y(1) + 44} fontSize={24} fontFamily={TITLE} fill="#CDB8E8" textAnchor="middle" opacity={y > 2026 ? futP : 1}>{y}</text>
                ))}
                {/* slow grey reference: chips double every ~2 years */}
                <Draw d={`M${X(2019)} ${Y(3)} L${X(2030)} ${Y(3 * Math.pow(2, 5.5))}`} t0={k.secs} t1={k.five + 0.5} color="#8E8AA0" width={4} dash="10 10" />
                <Txt x={X(2027.4)} y={Y(3 * Math.pow(2, 4.2)) + 40} t0={k.five} size={24} color="#A8A3BC" font={TITLE}>computer chips: ×2 every ~2 years</Txt>
                {/* the real line, dot by dot */}
                <Draw d={`M${X(PTS[0][0])} ${Y(PTS[0][1])} L${X(PTS[1][0])} ${Y(PTS[1][1])}`} t0={k.secs + 0.3} t1={k.hour} color="#FFD23F" width={10} />
                <Draw d={`M${X(PTS[1][0])} ${Y(PTS[1][1])} L${X(PTS[2][0])} ${Y(PTS[2][1])}`} t0={k.hour + 0.4} t1={k.five} color={t > k.three - 0.2 ? "#FF4FA3" : "#FFD23F"} width={t > k.three - 0.2 ? 14 : 10} />
                {PTS.map(([yr, s, lab, when], i) => (
                  <Pop key={i} x={X(yr)} y={Y(s)} t0={[k.secs, k.hour, k.five][i] - 0.15}>
                    <circle r={16} fill="#FFFFFF" stroke="#FFD23F" strokeWidth={6} />
                    <g transform={`translate(${i === 2 ? -30 : 24} ${i === 1 ? 76 : -44})`}>
                      <text fontSize={30} fontFamily={TITLE} fill="#FFFFFF" textAnchor={i === 2 ? "end" : "start"}>{lab}</text>
                      <text y={-34} fontSize={22} fontFamily={TITLE} fill="#CDB8E8" textAnchor={i === 2 ? "end" : "start"}>{when}</text>
                    </g>
                  </Pop>
                ))}
                <Pop x={X(2021.6)} y={Y(400)} t0={k.seven - 0.2} rot={-4}>
                  <rect x={-200} y={-34} width={400} height={68} rx={34} fill="#FFD23F" />
                  <text y={11} fontSize={30} fontFamily={TITLE} fill="#3B0F6E" textAnchor="middle">×2 every ~7 months</text>
                </Pop>
                <Pop x={X(2026.6)} y={Y(40)} t0={k.three - 0.2} rot={-6}>
                  <rect x={-170} y={-34} width={340} height={68} rx={34} fill="#FF4FA3" />
                  <text y={11} fontSize={30} fontFamily={TITLE} fill="#FFFFFF" textAnchor="middle">lately: ~3 months</text>
                </Pop>
                {/* IF the trend holds: the line runs on, dotted */}
                {futP > 0 && (
                  <g>
                    <path d={`M${tipX} ${tipY} ${Array.from({ length: 40 }, (_, i) => { const yr = 2026.08 + (i + 1) * 0.1 * futP; return `L${X(yr)} ${Y(futureSec(yr))}`; }).join(" ")}`} stroke="#FFFFFF" strokeWidth={10} strokeDasharray="2 24" strokeLinecap="round" fill="none" />
                    <Pop x={X(2027.5)} y={Y(2e6)} t0={k.doubling} rot={-3}>
                      <rect x={-190} y={-38} width={380} height={76} rx={38} fill="#14082A" opacity={0.9} />
                      <text y={12} fontSize={34} fontFamily={TITLE} fill="#FFD23F" textAnchor="middle">IF the trend holds</text>
                    </Pop>
                  </g>
                )}
              </g>
            </MathCamera>
            <Chapter id="f" t0={k.l60 - 0.1} t1={k.l64 - 0.4} bg="#FFD23F" fg="#3B0F6E">How fast is this going?</Chapter>
            <Txt x={1840} y={60} t0={k.secs} t1={k.l64 - 0.4} size={24} color="#CDB8E8" font={TITLE} anchor="end">length of task an AI finishes alone, half the time · METR</Txt>
          </g>
        )}

        {/* 4.2 the corridor */}
        {corrO > 0 && (() => {
          const vx = 960, vy = 400;
          const doll = clamp01((t - (k.l65 - 0.6)) / (k.l67 - k.l65));
          return (
            <g opacity={corrO}>
              <rect width={1920} height={1080} fill="url(#sun-f)" />
              <g transform={`translate(${vx} ${vy}) scale(${1 + 0.08 * doll}) translate(${-vx} ${-vy})`}>
                <circle cx={vx} cy={vy} r={240 + 20 * Math.sin(t * 1.3)} fill="#FFD23F" opacity={0.18} />
                <circle cx={vx} cy={vy} r={110} fill="#FFE98A" opacity={0.35} />
                {[-1100, -700, -350, 0, 350, 700, 1100].map((dx, i) => <line key={i} x1={vx} y1={vy} x2={vx + dx * 1.6} y2={1080} stroke="#FFB0E0" strokeWidth={2} opacity={0.6} />)}
                {/* floor lines rushing towards us: we are moving */}
                {[0, 1, 2, 3, 4].map((i) => {
                  const f = ((i / 5 + (t - k.l65) * (t > k.e65 ? 0.7 : 0.25)) % 1);
                  const y = vy + (1080 - vy) * f * f;
                  return <line key={`f${i}`} x1={0} x2={1920} y1={y} y2={y} stroke="#FFB0E0" strokeWidth={2} opacity={0.4 * f} />;
                })}
                <line x1={vx} y1={1000} x2={vx} y2={vy + 30} stroke="#FFFFFF" strokeWidth={10} strokeDasharray="2 26" strokeLinecap="round" />
                {[...DOORS].reverse().map((d, ri) => {
                  const i = DOORS.length - 1 - ri;
                  const appear = [k.day, k.week, k.month, slams[3] - 0.9, slams[4] - 0.8][i] - 0.2;
                  const w = 230 * d.s, h = 400 * d.s;
                  const x = vx + d.side * (260 + 520 * d.s) - w / 2;
                  const yb = vy + 470 * d.s;
                  if (t < appear) return null;
                  return (
                    <g key={i} opacity={clamp01((t - appear) / 0.3)}>
                      <Door id="f" x={x} y={yb - h} w={w} h={h} tClose={slams[i]} label={d.label} color={d.color} frame="#3B0F6E" fontSize={Math.max(12, Math.min(30 * d.s, (w * 0.6) / (d.label.length * 0.66)))} />
                      {/* name it while it is still open */}
                      {t < slams[i] - 0.3 && <text x={Math.min(1700, Math.max(240, x + w / 2))} y={yb - h - 26 * d.s} fontSize={Math.max(20, 40 * d.s)} fontFamily={TITLE} fill={d.color} textAnchor="middle">{d.label}</text>}
                      {d.year && <Txt x={x + w / 2} y={yb - h - 30 * d.s - 10} t0={slams[i]} size={Math.max(18, 38 * d.s)} color="#fff" anchor="middle" font={TITLE}>{d.year}</Txt>}
                      {i < 4 && t > k.never - 0.2 + i * 0.15 && (
                        <g transform={`translate(${x + w * 0.5} ${yb - h * 0.45}) scale(${backOut((t - (k.never - 0.2 + i * 0.15)) / 0.3) * d.s})`}><Lock s={1.6} /></g>
                      )}
                    </g>
                  );
                })}
              </g>
              <Pop x={330} y={225} t0={k.l65 - 0.4} rot={-3}>
                <rect x={-200} y={-40} width={400} height={80} rx={40} fill="#14082A" opacity={0.85} />
                <text y={13} fontSize={36} fontFamily={TITLE} fill="#FFD23F" textAnchor="middle">IF the trend holds</text>
              </Pop>
              <Chapter id="f" t0={k.l65 - 0.5} t1={k.l67 - 0.4} bg="#FFFFFF" fg="#5A137A">Which door is next?</Chapter>
            </g>
          );
        })()}

        {/* 4.3 three futures + the moving guess */}
        {futO > 0 && (
          <g opacity={futO}>
            <rect width={1920} height={1080} fill="url(#sun-f)" />
            <MathCamera keys={[{ t: k.l67 - 0.3, x: 960, y: 600, z: 1.15 }, { t: k.speed + 0.6, x: 960, y: 540, z: 1.0 }, { t: k.guess, x: 960, y: 540, z: 1.0 }, { t: k.thirteen, x: 1250, y: 540, z: 1.12 }, { t: k.e68 + 1, x: 1270, y: 540, z: 1.16 }]}>
              <g opacity={1 - 0.65 * clamp01((t - (k.guess - 0.3)) / 0.5)}>
                {["M960 1000 C 960 860, 760 800, 520 790", "M960 1000 L1000 520", "M960 1000 C 1020 900, 1320 760, 1560 140"].map((d, i) => <path key={i} d={d} stroke="#FFFFFF" strokeOpacity={0.22} strokeWidth={8} strokeDasharray="4 18" strokeLinecap="round" fill="none" />)}
                <Draw d="M960 1000 C 960 860, 760 800, 520 790" t0={k.slow - 0.2} t1={k.slow + 0.8} color="#5EC8FF" width={16} />
                <Draw d="M960 1000 L1000 520" t0={k.e67 - 2.2} t1={k.e67 - 1.4} color="#FF9A3D" width={16} />
                <Draw d="M960 1000 C 1020 900, 1320 760, 1560 140" t0={k.speed - 0.2} t1={k.speed + 0.8} color="#FFFFFF" width={18} />
                {t > k.speed + 0.6 && <path d="M960 1000 C 1020 900, 1320 760, 1560 140" stroke="#FFF3C4" strokeWidth={40} fill="none" opacity={0.25 + 0.1 * Math.sin(t * 8)} filter="url(#glow-f)" />}
                <Txt x={520} y={850} t0={k.slow + 0.4} size={36} color="#9FDCFF" anchor="middle" font={TITLE}>slows down</Txt>
                <Txt x={1030} y={505} t0={k.e67 - 1.4} size={34} color="#FFC48A" font={TITLE}>steady</Txt>
                <Txt x={1590} y={150} t0={k.speed + 0.6} size={36} color="#FFFFFF" font={TITLE}>speeds up</Txt>
                <Pop x={330} y={560} t0={k.elec - 0.2} rot={-3}>
                  <rect x={-210} y={-110} width={420} height={220} rx={20} fill="#FFFFFF" filter="url(#sh-f)" />
                  <path d="M-150 -40 h40 v-30 h20 v30 h20 v-30 h20 v30 h40 v40 a60 60 0 0 1 -60 60 v40 h-20 v-40 a60 60 0 0 1 -60 -60 z" fill="#3B6FB6" transform="translate(-10 0) scale(0.75)" />
                  <text x={-40} y={-20} fontSize={30} fontFamily={TITLE} fill="#3B0F6E">AI data centres</text>
                  <text x={-40} y={20} fontSize={26} fontFamily={FLAT_BODY} fontWeight={700} fill="#5A137A">by 2030 ≈ all of</text>
                  <text x={-40} y={58} fontSize={26} fontFamily={FLAT_BODY} fontWeight={700} fill="#5A137A">Japan's electricity</text>
                </Pop>
                <Pop x={330} y={330} t0={k.words - 0.2} rot={2}>
                  <rect x={-210} y={-90} width={420} height={180} rx={20} fill="#FFFFFF" filter="url(#sh-f)" />
                  {Array.from({ length: 9 }, (_, i) => {
                    const gone = t > k.words + 0.2 + i * 0.12;
                    return <rect key={i} x={-180 + i * 22} y={-60} width={16} height={70} fill={["#E57373", "#64B5F6", "#FFD54F", "#81C784"][i % 4]} opacity={gone ? 0.12 : 1} />;
                  })}
                  <text x={20} y={-22} fontSize={26} fontFamily={TITLE} fill="#3B0F6E">running out of</text>
                  <text x={20} y={14} fontSize={26} fontFamily={TITLE} fill="#3B0F6E">human words</text>
                  <rect x={-190} y={14} width={190} height={8} fill="#8D6E63" />
                </Pop>
              </g>
              {/* the experts' guess moves */}
              <Pop x={1260} y={520} t0={k.guess - 0.2} rot={2}>
                <rect x={-320} y={-260} width={640} height={520} rx={26} fill="#FFFFFF" filter="url(#sh-f)" />
                <text y={-200} fontSize={30} fontFamily={TITLE} fill="#5A137A" textAnchor="middle">When will machines match us</text>
                <text y={-160} fontSize={30} fontFamily={TITLE} fill="#5A137A" textAnchor="middle">at everything? (experts' 50/50 guess)</text>
                {(() => {
                  const p = easeOut((t - (k.thirteen - 0.2)) / 0.9);
                  const yr = Math.round(lerp(2060, 2047, p));
                  return (
                    <g>
                      <rect x={-170} y={-120} width={340} height={210} rx={18} fill={p > 0.5 ? "#FF4FA3" : "#3B6FB6"} />
                      <rect x={-170} y={-120} width={340} height={50} rx={18} fill="#14082A" opacity={0.25} />
                      <text y={-84} fontSize={26} fontFamily={TITLE} fill="#FFFFFF" textAnchor="middle">{p > 0.5 ? "asked in 2023" : "asked in 2022"}</text>
                      <text y={50} fontSize={110} fontFamily={TITLE} fill="#FFFFFF" textAnchor="middle">{yr}</text>
                    </g>
                  );
                })()}
                <Txt x={0} y={170} t0={k.single - 0.3} size={40} color="#FF4FA3" font={TITLE} anchor="middle">13 years closer</Txt>
                <Txt x={0} y={218} t0={k.single} size={30} color="#5A137A" font={TITLE} anchor="middle">in a single year</Txt>
              </Pop>
            </MathCamera>
            <Txt x={1810} y={930} t0={k.guess} size={24} color="#FFE9C4" font={TITLE} anchor="end">surveys of ~2,700 AI researchers · 2022 and 2023</Txt>
          </g>
        )}
      </Svg>
      <Grain opacity={0.06} />
    </Scene>
  );
};

/** 4.4-4.6: the whole ribbon, the channel joins it, the next door, the end card. */
export const P12Awkward: React.FC = () => {
  const t = useT();
  const k = T();
  const a = k.b2 - 0.2;
  const pull = easeOut((t - (k.l69 - 0.5)) / 2.2);
  const tipYr = 2026.1 + clamp01((t - k.drawn) / 3) * 0.6; // the ribbon keeps being drawn
  const toDoor = easeOut((t - (k.e71 + 0.3)) / 2.4);
  const cardO = clamp01((t - (k.card - 0.6)) / 0.6);
  const creak = clamp01((t - (k.l72 - 2.4)) / 2.2);
  const doorX = RX(2026.1) + 300;
  return (
    <Scene drift a={a} b={k.outro + 0.3} cx={960} cy={540} bg="#14082A">
      <Svg>
        <Defs id="g" shadow="#05010C" />
        <rect width={1920} height={1080} fill="#14082A" />
        {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={random(`sx${i}`) * 1920} cy={random(`sy${i}`) * 1080} r={1 + random(`sr${i}`) * 2} fill="#FFFFFF" opacity={0.2 + 0.3 * Math.abs(Math.sin(t * 0.8 + i))} />)}
        <MathCamera keys={[
          { t: a, x: RX(2026), y: 540, z: 3.0 }, { t: k.l69 - 0.5, x: RX(2025.5), y: 540, z: 2.8 },
          { t: k.l69 + 1.7, x: 980, y: 540, z: 1.0 }, { t: k.drawn - 0.2, x: 1000, y: 540, z: 1.0 },
          { t: k.e71 + 0.3, x: RX(2026), y: 530, z: 2.0 }, { t: k.e71 + 2.7, x: doorX, y: 530, z: 2.2 },
          { t: k.e72 + 0.5, x: doorX + 20, y: 530, z: 2.6 },
        ]}>
          <g opacity={1 - 0.8 * toDoor}>
          {/* the ribbon: every era so far */}
          {ERAS.map(([y0, y1, c], i) => {
            const e = Math.min(y1, tipYr);
            if (e <= y0) return null;
            return <rect key={i} x={RX(y0)} y={510} width={RX(e) - RX(y0)} height={60} fill={c} />;
          })}
          <rect x={RX(2026.1)} y={510} width={Math.max(0, RX(tipYr) - RX(2026.1))} height={60} fill="#7FFFF4" />
          {[1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020].map((y) => <text key={y} x={RX(y)} y={612} fontSize={26} fontFamily={TITLE} fill="#B9A9D6" textAnchor="middle">{y}</text>)}
          {MARKS.map(([y, l, c], i) => {
            const up = i % 2 === 0;
            return (
              <g key={l} transform={`translate(${RX(y)} ${up ? 510 : 570})`}>
                <line y2={up ? -80 : 80} stroke={c} strokeWidth={4} />
                <rect x={-30} y={up ? -164 : 80} width={60} height={84} rx={5} fill={c} stroke="#14082A" strokeWidth={3} />
                <text y={up ? -180 : 200} fontSize={30} fontFamily={TITLE} fill={c} textAnchor="middle">{l}</text>
              </g>
            );
          })}
          {/* case-file badges along the ribbon */}
          {[1966, 2016, 2018, 2022, 2023, 2024, 2025, 2025.5].map((y, i) => (
            <g key={`c${i}`} transform={`translate(${RX(y) + (i % 3) * 6} ${i % 2 ? 470 : 610}) rotate(${i % 2 ? -8 : 6})`}>
              <rect x={-14} y={-10} width={28} height={20} rx={3} fill="#F2C14E" /><rect x={-14} y={-14} width={12} height={6} rx={2} fill="#F2C14E" />
            </g>
          ))}
          {/* the channel joins the timeline */}
          <g transform={`translate(${RX(2026.1) + 70} 380)`}>
            {t > k.scripted - 0.2 && <><line x1={-70} y1={130} x2={0} y2={0} stroke="#7FFFF4" strokeWidth={4} strokeDasharray="6 8" /><g transform={`scale(${backOut((t - (k.scripted - 0.2)) / 0.45) * 0.9})`}><Logo t={t} /></g></>}
          </g>
          <Pop x={RX(2026.1) + 70} y={290} t0={k.scripted}>
            <text fontSize={30} fontFamily={TITLE} fill="#7FFFF4" textAnchor="middle">this video</text>
          </Pop>
          {/* the pen drawing the tip, held by a robot hand */}
          {t > k.drawn - 0.4 && (
            <g transform={`translate(${RX(tipYr)} 540)`} opacity={clamp01((t - (k.drawn - 0.4)) / 0.3)}>
              <g transform="rotate(-35)">
                <rect x={-6} y={-120} width={12} height={100} rx={3} fill="#FFD23F" />
                <path d="M-6 -20 L0 0 L6 -20 Z" fill="#14082A" />
                <rect x={-26} y={-150} width={52} height={46} rx={14} fill="#CFD8DC" />
                <rect x={-34} y={-160} width={20} height={34} rx={8} fill="#B0BEC5" />
                <circle cx={14} cy={-128} r={5} fill="#00E5FF" />
              </g>
            </g>
          )}
          </g>
          {/* 4.5 past "now": one door in the dark, creaking */}
          <g transform={`translate(${doorX} 540)`} opacity={toDoor}>
            <rect x={-80} y={-150} width={160} height={260} fill="#0B0A10" stroke="#3B0F6E" strokeWidth={10} />
            <path d={`M-80 -150 L${-80 + 160 * (1 - 0.42 * creak)} ${-150 + 18 * creak} L${-80 + 160 * (1 - 0.42 * creak)} ${110 - 18 * creak} L-80 110 Z`} fill="#5A3A8A" />
            <rect x={-80 + 160 * (1 - 0.42 * creak)} y={-150} width={160 * 0.42 * creak} height={260} fill="#FFF3C4" opacity={0.9} />
            <path d={`M${80 - 160 * 0.42 * creak} 110 L${80 + 260 * creak} 260 L${80 + 40 * creak} 110 Z`} fill="#FFF3C4" opacity={0.35 * creak} />
          </g>
        </MathCamera>
        <Txt x={960} y={150} t0={k.awkward + 0.1} t1={k.scripted + 0.6} size={52} color="#FFFFFF" font={TITLE} anchor="middle">Here's the awkward part.</Txt>
        <Pop x={960} y={820} t0={k.scripted - 0.1} t1={k.e71 + 0.3}>
          <rect x={-520} y={-46} width={1040} height={92} rx={46} fill="#7FFFF4" />
          <text y={14} fontSize={36} fontFamily={TITLE} fill="#14082A" textAnchor="middle">
            This video: {t > k.scripted ? "written" : ""}{t > k.voiced ? ", voiced" : ""}{t > k.animated ? " and animated" : ""}{t > k.animated + 0.3 ? " with AI." : ""}
          </text>
        </Pop>
        <Txt x={960} y={110} t0={k.door72 - 0.3} t1={k.card - 0.6} size={56} color="#FFF3C4" font={TITLE} anchor="middle">Which door is next?</Txt>
        <Pop x={1500} y={760} t0={k.tell} t1={k.card - 0.6} rot={-3}>
          <rect x={-250} y={-44} width={500} height={88} rx={44} fill="#14082A" stroke="#FFF3C4" strokeWidth={4} />
          <text y={13} fontSize={36} fontFamily={TITLE} fill="#FFF3C4" textAnchor="middle">tell me in the comments</text>
        </Pop>
        {/* 4.6 the light fills the frame → end card */}
        {cardO > 0 && (
          <g opacity={cardO}>
            <defs>
              <linearGradient id="card-g" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#3B0F6E" /><stop offset="0.55" stopColor="#8A1F8F" /><stop offset="1" stopColor="#FF6A3D" />
              </linearGradient>
            </defs>
            <rect width={1920} height={1080} fill="url(#card-g)" />
            <circle cx={960} cy={420} r={200 + 10 * Math.sin(t * 2)} fill="#FFD23F" opacity={0.16} />
            <Txt x={960} y={400} t0={k.card + 0.2} size={54} color="#FFFFFF" font={TITLE} anchor="middle">{TAGLINE}</Txt>
            <Txt x={960} y={560} t0={k.card + 1.0} size={34} color="#FFD23F" font={TITLE} anchor="middle">UP NEXT</Txt>
            <Txt x={960} y={650} t0={k.card + 1.3} size={60} color="#FFFFFF" font={TITLE} anchor="middle">{UP_NEXT}</Txt>
            <g transform={`translate(960 760) scale(${0.5 + 0.03 * Math.sin(t * 3)})`}><Logo t={t} /></g>
          </g>
        )}
      </Svg>
      <Grain opacity={0.06} />
    </Scene>
  );
};

export const P11Sfx: React.FC = () => {
  const k = T();
  const slams = slamAt(k);
  return (
    <>
      <Sfx src={SFX.pen} t0={k.times} dur={1.6} vol={0.18} loop rate={2.4} />
      <Sfx src={SFX.pop} t0={k.expert - 0.3} dur={0.3} vol={0.25} />
      <Sfx src={SFX.pen} t0={k.secs + 0.3} dur={k.five - k.secs} vol={0.18} loop />
      {[k.secs, k.hour, k.five].map((x, i) => <Sfx key={i} src={SFX.pop} t0={x - 0.15} dur={0.4} vol={0.35} rate={0.9 + i * 0.2} />)}
      <Sfx src={SFX.pop} t0={k.seven - 0.2} dur={0.3} vol={0.25} />
      <Sfx src={SFX.pop} t0={k.three - 0.2} dur={0.3} vol={0.3} rate={1.3} />
      <Sfx src={SFX.pen} t0={k.doubling - 0.6} dur={1.6} vol={0.2} loop rate={1.6} />
      {[k.day, k.week, k.month].map((x, i) => <Sfx key={`a${i}`} src={SFX.pop} t0={x - 0.2} dur={0.3} vol={0.25} rate={0.8 + i * 0.2} />)}
      {/* the 4 s of slams, rising */}
      {slams.map((x, i) => <Sfx key={`s${i}`} src={SFX.thump} t0={x} dur={0.9} vol={0.85 - i * 0.08} rate={0.85 + i * 0.14} />)}
      {[0, 1, 2, 3].map((i) => <Sfx key={`l${i}`} src={SFX.pop} t0={k.never - 0.2 + i * 0.15} dur={0.25} vol={0.3} rate={1.8} />)}
      <Sfx src={SFX.pen} t0={k.slow - 0.2} dur={1.0} vol={0.2} loop />
      <Sfx src={SFX.pop} t0={k.elec - 0.2} dur={0.3} vol={0.25} />
      <Sfx src={SFX.pop} t0={k.words - 0.2} dur={0.3} vol={0.25} />
      <Sfx src={SFX.pen} t0={k.speed - 0.2} dur={1.0} vol={0.25} loop rate={1.5} />
      <Sfx src={SFX.pop} t0={k.guess - 0.2} dur={0.4} vol={0.3} rate={0.8} />
      {Array.from({ length: 6 }, (_, i) => <Sfx key={`y${i}`} src={SFX.pop} t0={k.thirteen - 0.2 + i * 0.15} dur={0.15} vol={0.18} rate={2} />)}
      <Sfx src={SFX.thump} t0={k.single - 0.3} dur={0.6} vol={0.4} rate={1.2} />
      {/* 4.4 */}
      <Sfx src={SFX.pop} t0={k.scripted - 0.2} dur={0.5} vol={0.4} rate={0.7} />
      <Sfx src={SFX.pen} t0={k.drawn - 0.4} dur={2.4} vol={0.22} loop />
      {/* the creak: low slow pen scrape, alone */}
      <Sfx src={SFX.pen} t0={k.l72 - 2.4} dur={2.2} vol={0.35} rate={0.35} />
      <Sfx src={SFX.pop} t0={k.card + 1.0} dur={0.4} vol={0.25} />
    </>
  );
};
