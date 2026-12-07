import React from "react";
import { DrawLine, DrawPath, DrawCircle, Dot, Label, Title, SubHeadings, Tex, M, MFONT, clamp01, circlePath, polygonPath } from "../../../math";
import { PI_DIGITS } from "../data/piDigits";
import { vt } from "../timeline";
import { useT, Window } from "../common";
import { Roti } from "../props";

const c = vt.cue;

/** A decimal that keeps typing toward the right edge and fades into it (it never finishes). */
const EndlessDecimal: React.FC<{ x: number; y: number; head: string; tail: (i: number) => string; t0: number; rate?: number; size?: number; color?: string; edge?: number }> = ({ x, y, head, tail, t0, rate = 14, size = 64, color = M.white, edge = 1800 }) => {
  const t = useT();
  if (t < t0) return null;
  const cw = size * 0.6;
  const room = Math.floor((edge - x) / cw) - head.length;
  const n = Math.min(room, Math.floor((t - t0) * rate));
  let s = "";
  for (let i = 0; i < n; i++) s += tail(i);
  const id = `fadeR-${Math.round(x)}-${Math.round(y)}`;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1={x} x2={edge} y1={0} y2={0} gradientUnits="userSpaceOnUse">
          <stop offset="0.72" stopColor={color} stopOpacity={1} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <text x={x} y={y} fontFamily={MFONT.mono} fontSize={size} fill={`url(#${id})`} xmlSpace="preserve" opacity={clamp01((t - t0) / 0.3)}>{head}{s}</text>
    </g>
  );
};

/** One third of the roti slides out along its bisector. */
const RotiPiece: React.FC<{ x: number; y: number; r: number; t0: number }> = ({ x, y, r, t0 }) => {
  const t = useT();
  if (t < t0) return null;
  const p = clamp01((t - t0) / 0.6), e = p * p * (3 - 2 * p);
  const a0 = -Math.PI / 2, a1 = Math.PI / 6, mid = (a0 + a1) / 2;
  const dx = Math.cos(mid) * 46 * e, dy = Math.sin(mid) * 46 * e;
  const d = `M${x} ${y} L${x + r * Math.cos(a0)} ${y + r * Math.sin(a0)} A${r} ${r} 0 0 1 ${x + r * Math.cos(a1)} ${y + r * Math.sin(a1)} Z`;
  return <path d={d} transform={`translate(${dx} ${dy})`} fill={M.amber} fillOpacity={0.28 * p} stroke={M.amber} strokeWidth={6} strokeLinejoin="round" opacity={p} />;
};

// 4. It never ends, but we know it exactly (~40 s)
export const P4Exact: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const a18 = vt.at("L018"), a19 = vt.at("L019"), a20 = vt.at("L020"), a21 = vt.at("L021");
  const t = useT();
  const RX = 460, RY = 580, RR = 200;
  const cut = (deg: number) => [RX + RR * Math.cos((deg * Math.PI) / 180), RY + RR * Math.sin((deg * Math.PI) / 180)];
  // circle and square of the same area
  const CR = 140, SQ = CR * Math.sqrt(Math.PI);
  const cx = 620, sx = 1300, cy = 690;
  const sq = polygonPath([[sx - SQ / 2, cy - SQ / 2], [sx + SQ / 2, cy - SQ / 2], [sx + SQ / 2, cy + SQ / 2], [sx - SQ / 2, cy + SQ / 2]]);
  const xT = c("L021", "compass") + 0.4;
  return (
    <Window t0={start} t1={end}>
      <Title t0={start + 0.3}>Can we ever write it all down?</Title>
      <SubHeadings items={[
        { text: "Exact, but endless", t0: a19, t1: a21 - 0.2 },
        { text: "Not a fraction. Not even close.", t0: a21 },
      ]} />

      {/* L018: the digits run off the edge, the question hangs */}
      <Window t0={start + 0.2} t1={a19 - 0.1}>
        <EndlessDecimal x={200} y={560} head="3." tail={(i) => PI_DIGITS[i]} t0={start + 0.4} rate={22} size={60} />
        <Label x={960} y={760} t0={c("L018", "exactly") - 0.2} size={120} anchor="middle" color={M.amber}>?</Label>
      </Window>

      {/* L019: one third of a roti */}
      <Window t0={a19 - 0.1} t1={a20 + 0.3}>
        <Roti x={RX} y={RY} r={RR} t0={c("L019", "roti") - 0.3} />
        {[-90, 30, 150].map((deg, i) => {
          const [ex, ey] = cut(deg);
          return <DrawLine key={deg} x1={RX} y1={RY} x2={ex} y2={ey} t0={c("L019", "three") + i * 0.15} t1={c("L019", "three") + i * 0.15 + 0.3} color={M.white} width={5} sparks={false} />;
        })}
        <RotiPiece x={RX} y={RY} r={RR} t0={c("L019", "piece")} />
        <Tex tex={String.raw`\frac{1}{3}`} x={900} y={470} t0={c("L019", "piece") + 0.2} size={120} anchor="middle" color={M.amber} />
        <Label x={900} y={660} t0={c("L019", "exact")} size={34} anchor="middle" color={M.cyan}>exact</Label>
        <EndlessDecimal x={1010} y={492} head="= 0." tail={() => "3"} t0={c("L019", "decimal")} rate={9} size={64} />
        <Label x={1160} y={660} t0={c("L019", "ends")} size={34} color={M.dim}>never ends →</Label>
      </Window>

      {/* L020: pi is the same, one exact point on the line, endless decimals */}
      <Window t0={a20 - 0.05} t1={a21 - 0.1}>
        <Tex tex={String.raw`\pi`} x={300} y={470} t0={a20 + 0.1} size={150} anchor="middle" color={M.amber} />
        <EndlessDecimal x={400} y={492} head="= 3." tail={(i) => PI_DIGITS[i]} t0={a20 + 0.5} rate={12} size={64} />
        <DrawLine x1={300} y1={760} x2={1620} y2={760} t0={a20 + 0.4} t1={a20 + 1.2} color={M.dim} width={3} sparks={false} />
        {[3.14, 3.141, 3.142, 3.143].map((v, i) => {
          const X = 300 + ((v - 3.1395) / 0.004) * 1320;
          return <Label key={v} x={X} y={830} t0={a20 + 0.6 + i * 0.1} size={24} anchor="middle" color="#555" mono>{v.toFixed(3)}</Label>;
        })}
        <DrawLine x1={300 + ((Math.PI - 3.1395) / 0.004) * 1320} y1={700} x2={300 + ((Math.PI - 3.1395) / 0.004) * 1320} y2={820} t0={c("L020", "exact") - 0.2} t1={c("L020", "exact") + 0.2} color={M.amber} width={4} sparks={false} />
        <Dot x={300 + ((Math.PI - 3.1395) / 0.004) * 1320} y={760} t0={c("L020", "exact")} color={M.amber} r={11} />
        <Label x={300 + ((Math.PI - 3.1395) / 0.004) * 1320} y={680} t0={c("L020", "exact") + 0.2} size={34} anchor="middle" color={M.amber}>π: one exact point</Label>
      </Window>

      {/* L021: Lambert 1761, Lindemann 1882, no squaring the circle */}
      <Window t0={a21 - 0.1} t1={end}>
        <Tex tex={String.raw`\pi \neq \frac{p}{q}`} x={960} y={330} t0={a21 + 0.2} size={84} anchor="middle" />
        <Label x={660} y={450} t0={c("L021", "seventeen")} size={34} anchor="middle" color={M.cyan}>1761 · Lambert: not a fraction</Label>
        <Label x={1260} y={450} t0={c("L021", "century")} size={34} anchor="middle" color={M.amber}>1882 · Lindemann: transcendental</Label>

        <DrawCircle cx={cx} cy={cy} r={CR} t0={c("L021", "puzzle")} t1={c("L021", "puzzle") + 0.8} color={M.cyan} width={6} />
        <DrawPath d={sq} t0={c("L021", "square")} t1={c("L021", "square") + 0.8} color={M.white} width={6} />
        <Label x={cx} y={cy + CR + 60} t0={c("L021", "area")} size={28} anchor="middle" color={M.dim} mono>area A</Label>
        <Label x={sx} y={cy + CR + 60} t0={c("L021", "area")} size={28} anchor="middle" color={M.dim} mono>area A</Label>
        <DrawLine x1={cx + CR + 50} y1={cy} x2={sx - SQ / 2 - 50} y2={cy} t0={c("L021", "circle")} t1={c("L021", "circle") + 0.5} color={M.dim} width={4} sparks={false} />
        <DrawPath d={`M${sx - SQ / 2 - 72} ${cy - 16} L${sx - SQ / 2 - 50} ${cy} L${sx - SQ / 2 - 72} ${cy + 16}`} t0={c("L021", "circle") + 0.4} t1={c("L021", "circle") + 0.6} color={M.dim} width={4} sparks={false} silent />
        {/* ruler + compass icons above the arrow */}
        <DrawPath d={polygonPath([[860, 600], [1000, 600], [1000, 626], [860, 626]])} t0={c("L021", "ruler")} t1={c("L021", "ruler") + 0.4} color={M.white} width={3} sparks={false} silent />
        {[0, 1, 2, 3, 4, 5, 6].map((k) => <line key={k} x1={872 + k * 20} y1={600} x2={872 + k * 20} y2={k % 2 ? 610 : 616} stroke={M.white} strokeWidth={2} opacity={clamp01((t - c("L021", "ruler") - 0.3) / 0.3)} />)}
        <DrawPath d={`M1060 626 L1080 560 L1100 626 M1080 560 L1080 548`} t0={c("L021", "compass")} t1={c("L021", "compass") + 0.4} color={M.white} width={3} sparks={false} silent />
        {/* the X: it can't be done */}
        <DrawLine x1={900} y1={650} x2={1020} y2={730} t0={xT} t1={xT + 0.25} color={M.coral} width={9} sparks={false} />
        <DrawLine x1={1020} y1={650} x2={900} y2={730} t0={xT + 0.2} t1={xT + 0.45} color={M.coral} width={9} sparks={false} />
        <Label x={960} y={790} t0={xT + 0.5} size={30} anchor="middle" color={M.coral}>impossible</Label>
      </Window>
    </Window>
  );
};
