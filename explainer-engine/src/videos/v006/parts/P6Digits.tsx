import React from "react";
import { DigitField, Label, Title, SubHeadings, M, MFONT, clamp01 } from "../../../math";
import { PI_DIGITS } from "../data/piDigits";
import { vt } from "../timeline";
import { useT, Window } from "../common";

const c = vt.cue;
// 25 columns: runs 60-69, 61-70, 153, 177, 601 and 762-767 each sit on one row
const F = { cols: 25, rows: 9, x: 170, y: 330, size: 52 };
const D = (p: number, n: number) => PI_DIGITS.slice(p - 1, p - 1 + n);

/** 1,200 dots; one lights up. */
const OneIn: React.FC<{ x: number; y: number; t0: number; tHit: number }> = ({ x, y, t0, tHit }) => {
  const t = useT();
  if (t < t0) return null;
  const COLS = 40, ROWS = 30, g = 7.4;
  const hit = 19 * COLS + 27;
  const dots: React.ReactNode[] = [];
  for (let i = 0; i < COLS * ROWS; i++) {
    const o = clamp01((t - t0 - (i / (COLS * ROWS)) * 0.8) / 0.2);
    const lit = i === hit && t >= tHit;
    dots.push(<circle key={i} cx={x + (i % COLS) * g} cy={y + Math.floor(i / COLS) * g} r={lit ? 6 : 1.5} fill={lit ? M.amber : "#7A7A7A"} opacity={o} />);
  }
  return <g>{dots}</g>;
};

// 6. Inside the digits (~25 s)
export const P6Digits: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const a25 = vt.at("L025"), a26 = vt.at("L026"), a27 = vt.at("L027"), a28 = vt.at("L028");
  const s0 = c("L027", "at"), s1 = c("L027", "sixty-two") + 0.3;
  const first = (t: number) => {
    const p = clamp01((t - s0) / (s1 - s0)), e = p * p * (3 - 2 * p);
    return 1 + e * 23 * F.cols; // rows 23..31: 000 at 601 and 999999 at 762 both on screen
  };
  const tMove = c("L026", "Move"), tStep = c("L026", "step");
  const t6 = c("L027", "six");
  const RX = 1130;
  const t = useT();
  return (
    <Window t0={start} t1={end}>
      <Title t0={start + 0.3}>Inside the digits</Title>
      <SubHeadings items={[
        { text: "Patterns that look planned", t0: a25, t1: a27 - 0.2 },
        { text: "The Feynman point", t0: a27 },
      ]} />

      <DigitField digits={PI_DIGITS} first={first} cols={F.cols} rows={F.rows} x={F.x} y={F.y} size={F.size} dimOthers={0.3} marks={[
        { pos: 153, len: 3, color: M.cyan, t0: c("L025", "playing"), t1: a26 - 0.1 },
        { pos: 177, len: 3, color: M.cyan, t0: c("L025", "tricks"), t1: a26 - 0.1 },
        { pos: 60, len: 10, color: M.amber, t0: c("L026", "sixty"), t1: tMove },
        { pos: 61, len: 10, color: M.coral, t0: tStep, t1: a27 - 0.1 },
        { pos: 601, len: 3, color: M.cyan, t0: s1 - 0.4, t1: t6 - 0.1 },
        { pos: 762, len: 6, color: M.amber, t0: t6 },
      ]} />

      {/* right panel: what just lit up */}
      <Window t0={c("L025", "playing")} t1={a26 - 0.1} fade={0.3}>
        <Label x={RX} y={420} t0={c("L025", "playing")} size={40} color={M.cyan} mono>153 → 111</Label>
        <Label x={RX} y={490} t0={c("L025", "tricks")} size={40} color={M.cyan} mono>177 → 555</Label>
      </Window>
      <Window t0={c("L026", "sixty")} t1={a27 - 0.1} fade={0.3}>
        <Label x={RX} y={420} t0={c("L026", "sixty")} size={30} color={M.dim}>digits 60–69</Label>
        <Label x={RX} y={490} t0={c("L026", "sixty-nine")} size={56} color={M.amber} mono>{D(60, 10)}</Label>
        <Label x={RX} y={548} t0={c("L026", "once")} size={30} color={M.amber}>0 to 9, each once</Label>
        <Label x={RX} y={660} t0={tStep} size={30} color={M.dim}>digits 61–70</Label>
        <Label x={RX} y={730} t0={tStep + 0.2} size={56} color={M.coral} mono>{D(61, 10)}</Label>
        <Label x={RX} y={788} t0={c("L026", "again")} size={30} color={M.coral}>again</Label>
      </Window>
      <Window t0={s1 - 0.4} t1={end}>
        <Label x={RX} y={400} t0={s1 - 0.4} t1={t6} size={30} color={M.cyan} mono>601 → 000</Label>
        <Label x={RX} y={470} t0={t6} size={30} color={M.dim}>digit 762</Label>
        <text x={RX} y={570} fontFamily={MFONT.mono} fontSize={110} fill={M.amber} opacity={clamp01((t - t6) / 0.4)}>
          {D(762, 6)}
        </text>
        <Label x={RX} y={630} t0={c("L027", "Feynman")} size={30} color={M.white}>after physicist Richard Feynman</Label>
        <OneIn x={RX + 4} y={700} t0={a28 + 0.1} tHit={c("L028", "one")} />
        <Label x={RX + 330} y={800} t0={c("L028", "twelve")} size={40} color={M.amber}>≈ 1 in 1,200</Label>
      </Window>
    </Window>
  );
};
