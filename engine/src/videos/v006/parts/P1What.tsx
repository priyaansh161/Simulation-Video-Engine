import React from "react";
import {
  DrawCircle, DrawLine, DrawPath, Dot, Label, Title, SubHeadings, KeyPoint, Tex, MathCamera, M, clamp01, circlePath,
} from "../../../math";
import { vt } from "../timeline";
import { useT, Window } from "../common";

const c = vt.cue;

/** Rolling circle: rolls right along the floor, leaving its edge flat behind it. */
const RollingCircle: React.FC<{ x0: number; floor: number; r: number; t0: number; t1: number }> = ({ x0, floor, r, t0, t1 }) => {
  const t = useT();
  const s = clamp01((t - t0) / (t1 - t0));
  const e = s * s * (3 - 2 * s);
  const C = 2 * Math.PI * r, L = e * C;
  const cx = x0 + L, cy = floor - r;
  const n = 160, phiMax = 2 * Math.PI - L / r;
  const arc = Array.from({ length: n + 1 }, (_, i) => {
    const ph = (i / n) * phiMax;
    return `${(cx + r * Math.sin(ph)).toFixed(1)} ${(cy + r * Math.cos(ph)).toFixed(1)}`;
  });
  const rot = -L / r; // clockwise roll
  return (
    <g>
      {L > 0.5 && <line x1={x0} y1={floor} x2={x0 + L} y2={floor} stroke={M.cyan} strokeWidth={9} strokeLinecap="round" />}
      {phiMax > 0.01 && <path d={`M${arc.join(" L")}`} fill="none" stroke={M.cyan} strokeWidth={9} strokeLinecap="round" />}
      {s < 1 && <line x1={cx} y1={cy} x2={cx + r * Math.sin(rot)} y2={cy + r * Math.cos(rot)} stroke={M.dim} strokeWidth={3} />}
      {s < 1 && <circle cx={cx} cy={cy} r={6} fill={M.white} />}
      {s < 1 && <circle cx={x0 + L} cy={floor} r={8} fill="#fff" />}
    </g>
  );
};

/** Coin, roti and bus wheel as line drawings. */
const Coin: React.FC<{ x: number; y: number; r: number; t0: number }> = ({ x, y, r, t0 }) => (
  <g>
    <DrawCircle cx={x} cy={y} r={r} t0={t0} t1={t0 + 0.6} color={M.amber} />
    <DrawCircle cx={x} cy={y} r={r * 0.8} t0={t0 + 0.2} t1={t0 + 0.7} color={M.amber} width={3} sparks={false} silent />
    <Label x={x} y={y + r * 0.25} t0={t0 + 0.4} size={r * 0.75} anchor="middle" color={M.amber}>₹1</Label>
  </g>
);
const ROTI_SPOTS: [number, number, number][] = [[-0.4, -0.3, 0.09], [0.3, -0.45, 0.07], [0.1, 0.05, 0.11], [-0.25, 0.4, 0.08], [0.5, 0.25, 0.06], [-0.55, 0.1, 0.05], [0.25, 0.55, 0.05]];
const Roti: React.FC<{ x: number; y: number; r: number; t0: number }> = ({ x, y, r, t0 }) => (
  <g>
    <DrawPath d={circlePath(x, y, r)} t0={t0} t1={t0 + 0.6} color="#E8B77A" />
    {ROTI_SPOTS.map(([a, b, s], i) => (
      <DrawCircle key={i} cx={x + a * r} cy={y + b * r} r={s * r} t0={t0 + 0.35 + i * 0.05} t1={t0 + 0.6 + i * 0.05} color="#B9875A" width={4} sparks={false} silent />
    ))}
  </g>
);
const Wheel: React.FC<{ x: number; y: number; r: number; t0: number }> = ({ x, y, r, t0 }) => (
  <g>
    <DrawCircle cx={x} cy={y} r={r} t0={t0} t1={t0 + 0.6} color={M.white} width={14} />
    <DrawCircle cx={x} cy={y} r={r * 0.62} t0={t0 + 0.2} t1={t0 + 0.7} color={M.dim} width={5} sparks={false} silent />
    <DrawCircle cx={x} cy={y} r={r * 0.16} t0={t0 + 0.3} t1={t0 + 0.7} color={M.white} width={5} sparks={false} silent />
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * 2 * Math.PI;
      return <Dot key={i} x={x + r * 0.42 * Math.cos(a)} y={y + r * 0.42 * Math.sin(a)} t0={t0 + 0.5 + i * 0.03} r={6} color={M.dim} />;
    })}
  </g>
);

/** Ashoka Chakra: 24 spokes. */
const Chakra: React.FC<{ x: number; y: number; r: number; t0: number }> = ({ x, y, r, t0 }) => (
  <g>
    <DrawCircle cx={x} cy={y} r={r} t0={t0} t1={t0 + 0.6} color="#5B86FF" width={7} />
    <DrawCircle cx={x} cy={y} r={r * 0.14} t0={t0 + 0.2} t1={t0 + 0.5} color="#5B86FF" width={5} sparks={false} silent />
    {Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * 2 * Math.PI;
      return <DrawLine key={i} x1={x + r * 0.14 * Math.cos(a)} y1={y + r * 0.14 * Math.sin(a)} x2={x + r * 0.97 * Math.cos(a)} y2={y + r * 0.97 * Math.sin(a)}
        t0={t0 + 0.3 + i * 0.02} t1={t0 + 0.55 + i * 0.02} color="#5B86FF" width={3} sparks={false} silent />;
    })}
  </g>
);

// 1. What is pi? (~35 s)
export const P1What: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const a4 = vt.at("L004"), a5 = vt.at("L005"), a6 = vt.at("L006"), a7 = vt.at("L007"), a8 = vt.at("L008");
  const x0 = 260, floor = 690, r = 150, d = 2 * r;
  const rolled = c("L005", "three") - 0.1;
  const extraX = x0 + Math.PI * d;
  return (
    <Window t0={start} t1={end}>
      <Title t0={start + 0.3}>What is π?</Title>
      <SubHeadings items={[
        { text: "Every circle hides the same number", t0: a4, t1: a5 - 0.2 },
        { text: "Once around vs. straight across", t0: a5, t1: a6 - 0.2 },
        { text: "Any size", t0: a6, t1: a7 - 0.2 },
        { text: "The shape, and its number", t0: a7 },
      ]} />

      {/* L004: coin, roti, bus wheel */}
      <Window t0={a4 - 0.2} t1={c("L004", "coin") - 0.1} fade={0.35}>
        <DrawCircle cx={960} cy={540} r={210} t0={a4 - 0.2} t1={c("L004", "seen")} color={M.cyan} />
        <Label x={960} y={590} t0={c("L004", "number") - 0.1} size={160} anchor="middle" color={M.amber}>?</Label>
      </Window>
      <Window t0={c("L004", "coin") - 0.15} t1={a5 - 0.1}>
        <Coin x={480} y={540} r={130} t0={c("L004", "coin") - 0.1} />
        <Roti x={960} y={540} r={170} t0={c("L004", "roti") - 0.1} />
        <Wheel x={1440} y={540} r={170} t0={c("L004", "wheel") - 0.1} />
      </Window>

      {/* L005: once around vs straight across */}
      <Window t0={a5 - 0.1} t1={a6 - 0.1}>
        <MathCamera keys={[{ t: c("L005", "Never") - 0.2 }, { t: c("L005", "Never") + 1.0, x: extraX - 80, y: floor + 40, z: 2.0 }, { t: c("L005", "every") + 0.2, x: extraX - 80, y: floor + 40, z: 2.0 }, { t: a6 - 0.3, x: 960, y: 540, z: 1 }]}>
          <DrawLine x1={120} y1={floor} x2={1500} y2={floor} t0={a5 - 0.1} t1={a5 + 0.4} color="#333" width={3} sparks={false} silent />
          <RollingCircle x0={x0} floor={floor} r={r} t0={c("L005", "once")} t1={rolled} />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <DrawLine x1={x0 + i * d} y1={floor + 50} x2={x0 + (i + 1) * d} y2={floor + 50} t0={rolled + 0.15 + i * 0.4} t1={rolled + 0.5 + i * 0.4} color={M.amber} width={7} />
              <Label x={x0 + (i + 0.5) * d} y={floor + 110} t0={rolled + 0.4 + i * 0.4} size={46} anchor="middle" color={M.amber}>d</Label>
            </g>
          ))}
          <DrawCircle cx={x0} cy={floor - r} r={r} t0={c("L005", "distance") - 0.2} t1={c("L005", "straight")} color="#555" width={4} sparks={false} silent />
          <DrawLine x1={x0 - r} y1={floor - r} x2={x0 + r} y2={floor - r} t0={c("L005", "straight")} t1={c("L005", "across") + 0.3} color={M.amber} width={7} />
          <Label x={x0} y={floor - r - 24} t0={c("L005", "across")} size={46} anchor="middle" color={M.amber}>d</Label>
          <DrawLine x1={x0 + 3 * d} y1={floor + 50} x2={extraX} y2={floor + 50} t0={c("L005", "Not")} t1={c("L005", "Not") + 0.4} color={M.coral} width={7} />
          <Label x={extraX + 30} y={floor + 120} t0={c("L005", "extra")} size={40} color={M.coral}>+ 0.14159…</Label>
        </MathCamera>
        <Tex tex={String.raw`\frac{\text{around}}{\text{across}} = 3.14159\ldots`} x={1440} y={340} t0={c("L005", "Never") - 0.3} size={64} anchor="middle" />
      </Window>

      {/* L006: any size */}
      <Window t0={a6 - 0.1} t1={a7 - 0.1}>
        <Coin x={300} y={560} r={45} t0={c("L006", "coin") - 0.1} />
        <Label x={300} y={680} t0={c("L006", "coin")} size={34} anchor="middle" color={M.dim}>1 cm coin</Label>
        <Chakra x={720} y={540} r={150} t0={c("L006", "big") - 0.1} />
        <Label x={720} y={760} t0={c("L006", "big")} size={34} anchor="middle" color={M.dim}>Ashoka Chakra</Label>
        <DrawPath d={circlePath(1380, 520, 300)} t0={c("L006", "cricket") - 0.2} t1={c("L006", "stadium") + 0.4} color={M.cyan} width={6} />
        <DrawPath d={circlePath(1380, 520, 230)} t0={c("L006", "stadium") - 0.1} t1={c("L006", "stadium") + 0.5} color={M.cyan} width={2} sparks={false} silent />
        <Label x={1380} y={530} t0={c("L006", "stadium")} size={34} anchor="middle" color={M.dim}>cricket stadium</Label>
        {[300, 720, 1380].map((x, i) => (
          <Label key={x} x={x} y={i === 2 ? 900 : 840} t0={c("L006", "Same") - 0.1} size={44} anchor="middle" color={M.amber}>π</Label>
        ))}
      </Window>

      {/* L007: the circle is the shape, pi is the number */}
      <Window t0={a7 - 0.1} t1={a8 - 0.1}>
        <DrawCircle cx={560} cy={540} r={200} t0={a7 - 0.1} t1={c("L007", "shape")} color={M.cyan} />
        <Tex tex={String.raw`\pi`} x={1340} y={520} t0={c("L007", "Pi") - 0.1} t1={c("L007", "Pi") + 0.7} size={300} anchor="middle" color={M.amber} />
        <KeyPoint x={560} y={850} t0={c("L007", "shape")} size={56} color={M.cyan}>the shape</KeyPoint>
        <KeyPoint x={1340} y={850} t0={c("L007", "number")} size={56}>the number</KeyPoint>
      </Window>

      {/* L008: every circle, every size, every time */}
      <Window t0={a8 - 0.1} t1={end}>
        {RINGS.map(([x, y, rr, w], i) => (
          <g key={i}>
            <DrawCircle cx={x} cy={y} r={rr} t0={c("L008", ["circle", "size", "time"][w]) - 0.15 + (i % 4) * 0.08} t1={c("L008", ["circle", "size", "time"][w]) + 0.45 + (i % 4) * 0.08}
              color={[M.cyan, M.amber, M.coral][w]} width={4} sparks={false} silent={i % 4 !== 0} />
            <Label x={x} y={y + rr * 0.18} t0={c("L008", ["circle", "size", "time"][w]) + 0.3 + (i % 4) * 0.08} size={Math.max(22, rr * 0.5)} anchor="middle" color={M.dim}>π</Label>
          </g>
        ))}
      </Window>
    </Window>
  );
};

// [x, y, r, wave] scattered circles for the closing line (kept above the bottom 150 px)
const RINGS: [number, number, number, number][] = [
  [330, 420, 90, 0], [760, 650, 140, 0], [1250, 380, 60, 0], [1620, 640, 110, 0],
  [520, 760, 40, 1], [980, 360, 200, 1], [1460, 780, 50, 1], [200, 640, 30, 1],
  [1750, 360, 70, 2], [640, 320, 55, 2], [1150, 760, 95, 2], [380, 860, 25, 2],
];
