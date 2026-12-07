import React from "react";
import { DrawLine, DrawPath, Label, Title, SubHeadings, KeyPoint, Tex, MorphPath, DigitStream, M, clamp01, polygonPath, regularPolygon } from "../../../math";
import { PI_DIGITS } from "../data/piDigits";
import { vt } from "../timeline";
import { useT, Window } from "../common";

const c = vt.cue;

/** Angle arc at a corner (from direction a1 to a2, radians), drawn after t0. */
const Corner: React.FC<{ x: number; y: number; a1: number; a2: number; r: number; t0: number; color: string }> = ({ x, y, a1, a2, r, t0, color }) => {
  const p1 = [x + r * Math.cos(a1), y + r * Math.sin(a1)], p2 = [x + r * Math.cos(a2), y + r * Math.sin(a2)];
  return <DrawPath d={`M${p1[0]} ${p1[1]} A${r} ${r} 0 0 ${a2 > a1 ? 1 : 0} ${p2[0]} ${p2[1]}`} t0={t0} t1={t0 + 0.35} color={color} width={6} sparks={false} />;
};

// 2. Why is this special? (~20 s)
export const P2Why: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const t = useT();
  const a9 = vt.at("L009"), a10 = vt.at("L010"), a11 = vt.at("L011");
  const sx = 420, sy = 400, s = 300; // square
  const sq = `M${sx} ${sy} L${sx + s} ${sy} L${sx + s} ${sy + s} L${sx} ${sy + s} Z`;
  const tri: [number, number][] = [[1200, 700], [1640, 700], [1330, 380]];
  const four = c("L009", "four");
  const bend = c("L010", "Bend"), curve = c("L010", "curve") + 0.4;
  const apart = c("L010", "falls");
  // digits that "spill": the decimal keeps typing and drifting right
  const spill = clamp01((t - apart) / 4);
  return (
    <Window t0={start} t1={end}>
      <Title t0={start + 0.3}>Why is this special?</Title>
      <SubHeadings items={[
        { text: "Straight lines give clean numbers", t0: a9, t1: a10 - 0.2 },
        { text: "Bend the line…", t0: a10, t1: a11 - 0.2 },
        { text: "…and the number never ends", t0: a11 },
      ]} />

      <Window t0={a9 - 0.2} t1={a10 + 0.2}>
        <DrawLine x1={560} y1={300} x2={1360} y2={300} t0={a9 - 0.2} t1={c("L009", "polite") + 0.3} color={M.dim} width={4} />
      </Window>

      {/* square: edge = 4 widths; then it bends into a circle */}
      <Window t0={c("L009", "square's") - 0.2} t1={a11 - 0.1}>
        {t < bend ? <DrawPath d={sq} t0={c("L009", "square's") - 0.2} t1={c("L009", "edge") + 0.3} color={M.cyan} /> :
          <MorphPath from={sq} to={polygonPath(regularPolygon(sx + s / 2, sy + s / 2, s * 0.62, 192, (-3 * Math.PI) / 4))} t0={bend} t1={curve} color={M.cyan} />}
        <Window t0={four - 0.4} t1={bend}>
          {[[sx + s / 2, sy - 22], [sx + s + 34, sy + s / 2 + 14], [sx + s / 2, sy + s + 50], [sx - 34, sy + s / 2 + 14]].map(([x, y], i) => (
            <Label key={i} x={x} y={y} t0={four - 0.4 + i * 0.12} size={44} anchor="middle" color={M.amber}>{String(i + 1)}</Label>
          ))}
        </Window>
        {t < apart ? <KeyPoint x={sx + s / 2} y={860} t0={c("L009", "widths")} t1={apart - 0.3} size={64}>edge = 4 × width</KeyPoint>
          : <Window t0={apart - 0.1} t1={a11 - 0.1}>
              <DigitStream x={sx - 120 - spill * 300} y={880} text={"edge = 3." + PI_DIGITS.slice(0, 90)} t0={apart} t1={apart + 9} size={56} color={M.amber} />
            </Window>}
      </Window>

      {/* triangle: corners add up to 180 */}
      <Window t0={c("L009", "triangle's") - 0.2} t1={bend + 0.3}>
        <DrawPath d={`M${tri[0][0]} ${tri[0][1]} L${tri[1][0]} ${tri[1][1]} L${tri[2][0]} ${tri[2][1]} Z`} t0={c("L009", "triangle's") - 0.2} t1={c("L009", "corners") + 0.2} color={M.coral} />
        <Corner x={1200} y={700} a1={-Math.atan2(320, 130)} a2={0} r={60} t0={c("L009", "add")} color={M.amber} />
        <Corner x={1640} y={700} a1={Math.PI} a2={Math.PI + Math.atan2(320, 310)} r={60} t0={c("L009", "add") + 0.15} color={M.amber} />
        <Corner x={1330} y={380} a1={Math.atan2(320, 310)} a2={Math.PI - Math.atan2(320, 130)} r={50} t0={c("L009", "up") + 0.1} color={M.amber} />
        <Tex tex={String.raw`a+b+c=180^\circ`} x={1420} y={830} t0={c("L009", "one-eighty") - 0.2} size={60} anchor="middle" color={M.amber} />
      </Window>

      {/* one small bend, and suddenly infinity */}
      <Window t0={a11 - 0.1} t1={end}>
        <MorphPath from="M460 560 L1460 560" to="M460 560 Q960 500 1460 560" t0={c("L011", "bend") - 0.2} t1={c("L011", "bend") + 0.6} color={M.cyan} width={6} samples={120} />
        <Tex tex={String.raw`\infty`} x={960} y={360} t0={c("L011", "infinity") - 0.1} t1={c("L011", "infinity") + 0.9} size={260} anchor="middle" color={M.amber} />
      </Window>
    </Window>
  );
};
