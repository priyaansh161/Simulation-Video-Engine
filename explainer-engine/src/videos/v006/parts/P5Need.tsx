import React, { useMemo } from "react";
import { getLength, getPointAtLength } from "@remotion/paths";
import { DrawLine, DrawPath, DrawCircle, Dot, Label, Title, SubHeadings, M, MFONT, clamp01, circlePath, polygonPath } from "../../../math";
import { PI_DIGITS } from "../data/piDigits";
import { vt } from "../timeline";
import { useT, Window } from "../common";

const c = vt.cue;
const ROW = { x: 340, y: 330, size: 44 };
const CW = ROW.size * 0.6;
const chx = (i: number) => ROW.x + i * CW;

/** "3." + 45 decimals typed in, then coloured: first 15 cyan, up to 40 amber. */
const DigitRow: React.FC<{ t0: number; t15: number; t40: number }> = ({ t0, t15, t40 }) => {
  const t = useT();
  const s = "3." + PI_DIGITS.slice(0, 45);
  const n = Math.floor(clamp01((t - t0) / 1.4) * s.length);
  return (
    <g fontFamily={MFONT.mono} fontSize={ROW.size}>
      {s.slice(0, n).split("").map((ch, i) => {
        const col = i < 17 && t >= t15 ? M.cyan : i < 42 && t >= t40 ? M.amber : M.white;
        const dim = (t >= t15 && i >= 17 && t < t40) || (t >= t40 && i >= 42);
        return <text key={i} x={chx(i)} y={ROW.y} fill={col} opacity={dim ? 0.35 : 1}>{ch}</text>;
      })}
    </g>
  );
};

/** Bracket under characters [i0, i1) with a label. */
const Bracket: React.FC<{ i0: number; i1: number; t0: number; color: string; label: string }> = ({ i0, i1, t0, color, label }) => {
  const x0 = chx(i0) + 2, x1 = chx(i1) - 4, y = ROW.y + 22;
  return (
    <g>
      <DrawPath d={`M${x0} ${y} L${x0} ${y + 14} L${x1} ${y + 14} L${x1} ${y}`} t0={t0} t1={t0 + 0.4} color={color} width={3} sparks={false} silent />
      <Label x={(x0 + x1) / 2} y={y + 62} t0={t0 + 0.2} size={30} anchor="middle" color={color}>{label}</Label>
    </g>
  );
};

/** A craft dot travelling along a transfer arc. */
const Craft: React.FC<{ d: string; t0: number; t1: number }> = ({ d, t0, t1 }) => {
  const t = useT();
  const len = useMemo(() => getLength(d), [d]);
  if (t < t0) return null;
  const p = clamp01((t - t0) / (t1 - t0));
  const pt = getPointAtLength(d, len * p)!;
  return <circle cx={pt.x} cy={pt.y} r={9} fill={M.white} />;
};

// 5. How much pi do we need? (~20 s)
export const P5Need: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const t = useT();
  const a22 = vt.at("L022"), a23 = vt.at("L023"), a24 = vt.at("L024");
  const t15 = c("L023", "fifteen"), t40 = c("L023", "forty");
  const arc = "M612 690 C 800 470, 1150 470, 1318 622";
  const U = { x: 960, y: 690, r: 210 };
  const H = { x: 1470, y: 790, r: 80 };
  const BAR = { x0: 260, x1: 1660 };
  const tTr = c("L024", "trillions");
  const grow = clamp01((t - tTr) / 0.9);
  return (
    <Window t0={start} t1={end}>
      <Title t0={start + 0.3}>How much π do we need?</Title>
      <SubHeadings items={[{ text: "Spacecraft, the universe, and the rest", t0: a23 }]} />

      <DigitRow t0={a22 + 0.2} t15={t15} t40={t40} />
      <Bracket i0={2} i1={17} t0={t15} color={M.cyan} label="15 · NASA navigation" />
      <Bracket i0={17} i1={42} t0={t40} color={M.amber} label="40 · the whole universe" />

      {/* spacecraft: Earth → a ringed planet */}
      <Window t0={a23} t1={t40 + 0.4}>
        <DrawCircle cx={560} cy={690} r={46} t0={a23 + 0.1} t1={a23 + 0.6} color={M.cyan} width={5} sparks={false} />
        <DrawCircle cx={1360} cy={640} r={38} t0={a23 + 0.3} t1={a23 + 0.8} color={M.amber} width={5} sparks={false} />
        <g opacity={clamp01((t - a23 - 0.7) / 0.3)}>
          <ellipse cx={1360} cy={640} rx={72} ry={16} fill="none" stroke={M.amber} strokeWidth={3} transform="rotate(-18 1360 640)" />
        </g>
        <g strokeDasharray="10 12">
          <DrawPath d={arc} t0={a23 + 0.5} t1={t15} color={M.dim} width={3} sparks={false} silent />
        </g>
        <Craft d={arc} t0={a23 + 0.5} t1={t15} />
      </Window>

      {/* a circle the size of the observable universe, off by less than a hydrogen atom */}
      <Window t0={t40 + 0.2} t1={a24 - 0.1}>
        <DrawCircle cx={U.x} cy={U.y} r={U.r} t0={c("L023", "circle") - 0.2} t1={c("L023", "circle") + 1.0} color={M.amber} width={5} />
        {Array.from({ length: 60 }, (_, i) => {
          const a = i * 2.39996, rr = U.r * Math.sqrt((i + 0.5) / 60) * 0.92;
          return <circle key={i} cx={U.x + rr * Math.cos(a)} cy={U.y + rr * Math.sin(a)} r={1.8 + (i % 3)} fill={M.white} opacity={0.5 * clamp01((t - c("L023", "universe") - i * 0.01) / 0.4)} />;
        })}
        <Label x={1220} y={560} t0={c("L023", "universe")} size={34} color={M.amber}>observable universe</Label>
        <Label x={1220} y={604} t0={c("L023", "universe") + 0.2} size={26} color={M.dim}>~93 billion light-years across</Label>
        <DrawCircle cx={U.x + U.r} cy={U.y} r={18} t0={c("L023", "hydrogen") - 0.4} t1={c("L023", "hydrogen")} color={M.white} width={3} sparks={false} silent />
        <DrawLine x1={U.x + U.r + 14} y1={U.y + 12} x2={H.x - H.r * 0.75} y2={H.y - H.r * 0.65} t0={c("L023", "hydrogen")} t1={c("L023", "hydrogen") + 0.3} color={M.dim} width={2} sparks={false} silent />
        <DrawCircle cx={H.x} cy={H.y} r={H.r} t0={c("L023", "hydrogen") + 0.2} t1={c("L023", "hydrogen") + 0.6} color={M.white} width={3} sparks={false} silent />
        <Dot x={H.x} y={H.y} t0={c("L023", "atom")} color={M.coral} r={7} />
        <g opacity={clamp01((t - c("L023", "atom") - 0.1) / 0.3)}>
          <circle cx={H.x} cy={H.y} r={46} fill="none" stroke={M.cyan} strokeWidth={2} strokeDasharray="4 6" />
          <circle cx={H.x + 46 * Math.cos(t * 3)} cy={H.y + 46 * Math.sin(t * 3)} r={6} fill={M.cyan} />
        </g>
        <Label x={H.x} y={H.y + H.r + 46} t0={c("L023", "atom") + 0.2} size={28} anchor="middle" color={M.dim}>error: under one hydrogen atom</Label>
      </Window>

      {/* the other trillions: computed vs needed */}
      <Window t0={a24 - 0.1} t1={end}>
        <Label x={BAR.x0} y={580} t0={tTr} size={30} color={M.amber} mono>computed: 314,000,000,000,000 digits</Label>
        <rect x={BAR.x0} y={600} width={(BAR.x1 - BAR.x0) * grow} height={44} fill={M.amber} opacity={0.85 * clamp01((t - tTr) / 0.2)} />
        <Label x={BAR.x0} y={730} t0={tTr + 0.6} size={30} color={M.cyan} mono>needed: ~40</Label>
        <rect x={BAR.x0} y={750} width={3} height={44} fill={M.cyan} opacity={clamp01((t - tTr - 0.6) / 0.2)} />
        {/* a chip on the test bench */}
        <g opacity={clamp01((t - c("L024", "supercomputers")) / 0.3)}>
          <DrawPath d={polygonPath([[1530, 800], [1630, 800], [1630, 900], [1530, 900]])} t0={c("L024", "supercomputers")} t1={c("L024", "supercomputers") + 0.5} color={M.white} width={4} sparks={false} />
          {[0, 1, 2, 3].map((k) => (
            <g key={k} stroke={M.white} strokeWidth={4}>
              <line x1={1546 + k * 23} y1={800} x2={1546 + k * 23} y2={782} />
              <line x1={1546 + k * 23} y1={900} x2={1546 + k * 23} y2={918} />
              <line x1={1530} y1={816 + k * 23} x2={1512} y2={816 + k * 23} />
              <line x1={1630} y1={816 + k * 23} x2={1648} y2={816 + k * 23} />
            </g>
          ))}
          <text x={1580} y={862} textAnchor="middle" fontFamily={MFONT.mono} fontSize={30} fill={M.amber}>π</text>
        </g>
        <Label x={1490} y={866} t0={c("L024", "supercomputers") + 0.3} size={26} anchor="end" color={M.dim}>a stress test for new machines</Label>
      </Window>
    </Window>
  );
};
