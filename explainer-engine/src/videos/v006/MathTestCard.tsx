import React from "react";
import { MathStage, DrawCircle, DrawLine, Dot, Label, Title, SubHeadings, KeyPoint, M } from "../../math";

export const MATH_TEST_SECONDS = 10;

// Test card for the abstract math lane: "What is pi?" unroll-the-circle beat (mock x3).
export const MathTestCard: React.FC = () => {
  const cx = 450, cy = 405, r = 180, d = 360;
  const yL = 735, x0 = 270;
  return (
    <MathStage>
      <Title>What is π?</Title>
      <SubHeadings items={[
        { text: "Take any circle", t0: 0.3, t1: 1.9 },
        { text: "Measure straight across: the diameter", t0: 2.2, t1: 3.4 },
        { text: "Now unroll the edge and compare", t0: 3.7, t1: 6.4 },
        { text: "Always 3.14 diameters, for every circle", t0: 6.7 },
      ]} />

      <DrawCircle cx={cx} cy={cy} r={r} t0={0.4} t1={1.9} />
      <DrawLine x1={x0} y1={cy} x2={x0 + d} y2={cy} t0={2.2} t1={3} color={M.amber} />
      <Dot x={x0} y={cy} t0={2.2} color={M.amber} />
      <Dot x={x0 + d} y={cy} t0={2.9} color={M.amber} />
      <Label x={cx} y={cy - 36} t0={3} size={48} color={M.amber} anchor="middle">d</Label>

      <DrawLine x1={x0} y1={yL} x2={x0 + d} y2={yL} t0={3.8} t1={4.5} color={M.cyan} />
      <DrawLine x1={x0 + d} y1={yL} x2={x0 + 2 * d} y2={yL} t0={4.5} t1={5.2} color={M.cyan} />
      <DrawLine x1={x0 + 2 * d} y1={yL} x2={x0 + 3 * d} y2={yL} t0={5.2} t1={5.9} color={M.cyan} />
      <DrawLine x1={x0 + 3 * d} y1={yL} x2={x0 + Math.PI * d} y2={yL} t0={5.9} t1={6.3} color={M.coral} />
      {[0, 1, 2, 3].map((i) => <Dot key={i} x={x0 + i * d} y={yL} t0={[3.8, 4.5, 5.2, 5.9][i]} color={M.cyan} />)}
      <Dot x={x0 + Math.PI * d} y={yL} t0={6.3} color={M.coral} />
      {[0, 1, 2].map((i) => <Label key={i} x={x0 + (i + 0.5) * d} y={yL + 66} t0={4.5 + i * 0.7} size={45} color={M.cyan} anchor="middle">d</Label>)}
      <Label x={x0 + 3.07 * d} y={yL + 66} t0={6.5} size={39} color={M.coral} anchor="middle">0.14d</Label>

      <Label x={1680} y={360} t0={3.8} size={42} anchor="middle">circumference</Label>
      <KeyPoint x={1680} y={450} t0={6.8} size={84}>= π × d</KeyPoint>
      <Label x={1680} y={534} t0={7.4} size={45} anchor="middle">π ≈ 3.14159…</Label>
    </MathStage>
  );
};
