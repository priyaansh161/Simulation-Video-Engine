import React, { useMemo } from "react";
import { DrawPath, Label, LineSketch, Title, SubHeadings, Tex, M, MFONT, clamp01, helix, project, path3d } from "../../../math";
import type { V3 } from "../../../math";
import { SKETCH_EULER } from "../data/sketch_euler";
import { vt } from "../timeline";
import { useT, Window } from "../common";

const c = vt.cue;
const smooth = (p: number) => { const q = clamp01(p); return q * q * (3 - 2 * q); };

/** A dot spinning round the x axis while it travels: end-on it is a circle, side-on it is a wave. */
const Corkscrew: React.FC<{ t0: number; tTurn0: number; tTurn1: number }> = ({ t0, tTurn0, tTurn1 }) => {
  const t = useT();
  const pts = useMemo(() => helix(150, 4, 1500, -750, 640), []);
  if (t < t0) return null;
  const e = smooth((t - tTurn0) / (tTurn1 - tTurn0));
  const cam = { yaw: (1 - e) * (Math.PI / 2 - 0.04) + e * 0.32, pitch: 0.12 * e, dist: 2600, focal: 1500, cx: 960, cy: 600 };
  const prog = clamp01((t - t0) / (tTurn1 + 1.5 - t0));
  const n = Math.max(2, Math.floor(prog * (pts.length - 1)));
  const shown = pts.slice(0, n + 1);
  const head = project(shown[shown.length - 1], cam);
  const axisA = project([-800, 0, 0] as V3, cam), axisB = project([800, 0, 0] as V3, cam);
  return (
    <g opacity={clamp01((t - t0) / 0.4)}>
      <line x1={axisA[0]} y1={axisA[1]} x2={axisB[0]} y2={axisB[1]} stroke="#333" strokeWidth={2} strokeDasharray="8 10" />
      <path d={path3d(shown, cam)} fill="none" stroke={M.cyan} strokeWidth={5} strokeLinejoin="round" />
      <circle cx={head[0]} cy={head[1]} r={13} fill={M.amber} />
    </g>
  );
};

/** Flat version: dot on a circle; its height draws a wave to the right, one turn = one wave. */
const CircleWave: React.FC<{ t0: number; cx: number; cy: number; r: number; x0: number; period: number }> = ({ t0, cx, cy, r, x0, period }) => {
  const t = useT();
  if (t < t0) return null;
  const a = (t - t0) * 2.4; // radians so far
  const pts: string[] = [];
  const maxA = Math.min(a, (1720 - x0) / period * 2 * Math.PI);
  for (let k = 0; k <= 200; k++) {
    const aa = (k / 200) * maxA;
    pts.push(`${(x0 + (aa / (2 * Math.PI)) * period).toFixed(1)} ${(cy - r * Math.sin(aa)).toFixed(1)}`);
  }
  const dx = cx + r * Math.cos(a), dy = cy - r * Math.sin(a);
  const wx = x0 + (maxA / (2 * Math.PI)) * period, wy = cy - r * Math.sin(maxA);
  return (
    <g opacity={clamp01((t - t0) / 0.4)}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={M.dim} strokeWidth={4} />
      <line x1={cx} y1={cy} x2={dx} y2={dy} stroke={M.dim} strokeWidth={2} />
      <line x1={dx} y1={dy} x2={wx} y2={wy} stroke={M.amber} strokeWidth={2} strokeDasharray="6 8" opacity={0.7} />
      <path d={`M${pts.join(" L")}`} fill="none" stroke={M.cyan} strokeWidth={5} />
      <circle cx={dx} cy={dy} r={11} fill={M.amber} />
      <circle cx={wx} cy={wy} r={9} fill={M.cyan} />
    </g>
  );
};

/** Squares of area 1, 1/4, 1/9 ... laid side by side; their total creeps up to pi^2/6. */
const BaselSquares: React.FC<{ x: number; y: number; unit: number; t0: number; t1: number }> = ({ x, y, unit, t0, t1 }) => {
  const t = useT();
  if (t < t0) return null;
  const n = Math.max(1, Math.floor(1 + smooth((t - t0) / (t1 - t0)) * 39));
  let xx = x, sum = 0;
  const out: React.ReactNode[] = [];
  for (let k = 1; k <= n; k++) {
    const s = unit / k;
    sum += 1 / (k * k);
    out.push(<rect key={k} x={xx} y={y - s} width={s} height={s} fill={k === 1 ? "#1E3A4D" : "#16303F"} stroke={M.cyan} strokeWidth={k < 8 ? 3 : 1.5} />);
    xx += s + (k < 8 ? 6 : 2);
  }
  return (
    <g>
      {out}
      <text x={x} y={y + 64} fontFamily={MFONT.mono} fontSize={34} fill={M.white}>total = {sum.toFixed(5)}…</text>
      <text x={x} y={y + 108} fontFamily={MFONT.mono} fontSize={28} fill={M.amber} opacity={clamp01((t - t1) / 0.4)}>π²/6 = {(Math.PI ** 2 / 6).toFixed(5)}…</text>
    </g>
  );
};

/** Orbits looping round a central pi. */
const Loops: React.FC<{ t0: number }> = ({ t0 }) => {
  const t = useT();
  if (t < t0) return null;
  return (
    <g>
      {[0, 36, 72, 108, 144].map((rot, i) => {
        const o = clamp01((t - t0 - i * 0.18) / 0.4);
        const a = (t - t0) * (1.6 + i * 0.25) + i;
        const rx = 380, ry = 120;
        const px = rx * Math.cos(a), py = ry * Math.sin(a);
        const r = (rot * Math.PI) / 180;
        return (
          <g key={rot} opacity={o}>
            <ellipse cx={960} cy={590} rx={rx} ry={ry} fill="none" stroke={i % 2 ? M.cyan : M.amber} strokeWidth={2.5} opacity={0.6} transform={`rotate(${rot} 960 590)`} />
            <circle cx={960 + px * Math.cos(r) - py * Math.sin(r)} cy={590 + px * Math.sin(r) + py * Math.cos(r)} r={8} fill={i % 2 ? M.cyan : M.amber} />
          </g>
        );
      })}
    </g>
  );
};

// 8. Pi escapes the circle (~28 s)
export const P8Escape: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const a45 = vt.at("L045"), a46 = vt.at("L046"), a47 = vt.at("L047"), a48 = vt.at("L048");
  const tBell = c("L047", "bell") - 0.2, tSum = c("L047", "sum") - 0.3;
  // bell curve y = e^{-x^2}
  const bell = useMemo(() => {
    const p: string[] = [];
    for (let i = 0; i <= 160; i++) { const x = -3 + (6 * i) / 160; p.push(`${(960 + x * 210).toFixed(1)} ${(760 - 320 * Math.exp(-x * x)).toFixed(1)}`); }
    return `M${p.join(" L")}`;
  }, []);
  return (
    <Window t0={start} t1={end}>
      <Title t0={start + 0.3}>π escapes the circle</Title>
      <SubHeadings items={[
        { text: "Turn a circle sideways", t0: a45, t1: a47 - 0.2 },
        { text: "Far from any circle", t0: a47, t1: a48 - 0.2 },
      ]} />

      {/* L045: the corkscrew turns from circle to wave */}
      <Window t0={a45 - 0.2} t1={a46 - 0.1}>
        <Corkscrew t0={a45} tTurn0={c("L045", "spins")} tTurn1={c("L045", "repeats") + 0.6} />
      </Window>

      {/* L046: one turn = one wave; radio tuning */}
      <Window t0={a46 - 0.1} t1={a47 - 0.1}>
        <CircleWave t0={a46} cx={360} cy={520} r={130} x0={560} period={520} />
        <g opacity={clamp01((useT() - c("L046", "wave")) / 0.3)}>
          <line x1={560} y1={690} x2={1080} y2={690} stroke={M.amber} strokeWidth={3} />
          <line x1={560} y1={676} x2={560} y2={704} stroke={M.amber} strokeWidth={3} />
          <line x1={1080} y1={676} x2={1080} y2={704} stroke={M.amber} strokeWidth={3} />
        </g>
        <Label x={820} y={746} t0={c("L046", "wave")} size={34} anchor="middle" color={M.amber}>one turn = one wave = 2π</Label>
        <Label x={360} y={746} t0={c("L046", "circle")} size={30} anchor="middle" color={M.dim}>one trip around</Label>
        <Tex tex={String.raw`f=\frac{1}{2\pi\sqrt{LC}}`} x={1400} y={800} t0={c("L046", "radio") - 0.2} size={56} anchor="middle" color={M.white} />
        <Label x={1400} y={920} t0={c("L046", "radio")} size={24} anchor="middle" color={M.dim}>the tuning of every radio circuit</Label>
      </Window>

      {/* L047a: the bell curve */}
      <Window t0={tBell - 0.1} t1={tSum}>
        <DrawPath d={bell} t0={tBell} t1={tBell + 1.0} color={M.amber} width={6} />
        <line x1={300} y1={760} x2={1620} y2={760} stroke="#444" strokeWidth={2} />
        <Tex tex={String.raw`\int_{-\infty}^{\infty} e^{-x^{2}}\,dx=\sqrt{\pi}`} x={960} y={860} t0={tBell + 0.5} size={56} anchor="middle" />
      </Window>

      {/* L047b: 1 + 1/4 + 1/9 + ... = pi^2/6, Euler */}
      <Window t0={tSum} t1={a48 - 0.5}>
        <Tex tex={String.raw`1+\frac{1}{4}+\frac{1}{9}+\frac{1}{16}+\cdots=\frac{\pi^{2}}{6}`} x={200} y={380} t0={tSum + 0.1} size={64} anchor="start" />
        <BaselSquares x={200} y={760} unit={220} t0={c("L047", "fractions")} t1={c("L047", "all") + 0.3} />
        <LineSketch data={SKETCH_EULER} x={1420} y={300} height={400} t0={tSum + 0.2} t1={tSum + 2.4} />
        <Label x={1596} y={750} t0={tSum + 0.8} size={30} anchor="middle" color={M.white}>Leonhard Euler · solved it in 1734</Label>
        <Label x={1596} y={790} t0={tSum + 1.0} size={22} anchor="middle" color={M.dim}>portrait by Jakob Emanuel Handmann, 1753</Label>
      </Window>

      {/* L048: the loops */}
      <Window t0={a48 - 0.25} t1={end}>
        <Loops t0={a48 - 0.2} />
        <Tex tex={String.raw`\pi`} x={960} y={590} t0={a48} size={170} anchor="middle" color={M.white} />
      </Window>
    </Window>
  );
};
