import React from "react";
import { staticFile } from "remotion";
import { DrawCircle, DrawPath, DrawLine, Label, MorphPath, SfxAt, Title, SubHeadings, Tex, M, MFONT, clamp01, circlePath, polygonPath, regularPolygon } from "../../../math";
import { PI_DIGITS } from "../data/piDigits";
import { vt, CARD_T, OUTRO_T, UP_NEXT } from "../timeline";
import { useT, Window } from "../common";

const c = vt.cue;
const TAGLINE = "Simulations where reality gets pushed until it gets awkward.";
const hex = (x: number, y: number, r: number, a0 = 0) => polygonPath(regularPolygon(x, y, r, 6, a0));
/** Hexagon traced like circlePath (start at the left, run via the bottom) so the morph doesn't twist. */
const hexLikeCircle = (x: number, y: number, r: number) => { const p = regularPolygon(x, y, r, 6, Math.PI); return polygonPath([p[0], ...p.slice(1).reverse()]); };

/** A hexagon rolling on its corners: pivots on a vertex, lands flat, thumps. */
const rollHex = (theta: number, x0: number, ground: number, r: number) => {
  const step = Math.PI / 3;
  const k = Math.floor(theta / step);
  const phi = theta - k * step - step / 2; // -30°..+30° around the pivot vertex
  const cx = x0 + k * r + r * Math.sin(phi), cy = ground - r * Math.cos(phi);
  const verts: [number, number][] = Array.from({ length: 6 }, (_, j) => {
    const a = Math.PI / 2 + phi + j * step;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
  return { cx, cy, verts };
};

/** A cart on two hexagonal wheels thumping along the road. */
const HexCart: React.FC<{ t0: number; t1: number; ground: number }> = ({ t0, t1, ground }) => {
  const t = useT();
  const r = 70, gap = 300, x0 = -460, x1 = 2000;
  const steps = Math.floor((x1 - x0) / r);
  const theta = (tt: number) => clamp01((tt - t0) / (t1 - t0)) * steps * (Math.PI / 3);
  // one thump each time a wheel lands on its next side
  const thumps = Array.from({ length: steps }, (_, k) => t0 + ((k + 0.5) / steps) * (t1 - t0));
  const sfx = thumps.map((tt, k) => <SfxAt key={k} src={staticFile("sfx/v006_thump.mp3")} t0={tt} dur={0.35} volume={0.55} />);
  if (t < t0) return <>{sfx}</>;
  const th = theta(t);
  const back = rollHex(th, x0, ground, r), front = rollHex(th, x0 + gap, ground, r);
  const by = (back.cy + front.cy) / 2 - 150;
  return (
    <g>
      {sfx}
      <rect x={back.cx - 60} y={by} width={gap + 120} height={110} rx={10} fill="#141414" stroke={M.amber} strokeWidth={5} />
      <text x={back.cx + gap / 2} y={by + 72} textAnchor="middle" fontFamily={MFONT.serif} fontSize={48} fill={M.amber}>π = 3</text>
      <line x1={back.cx} y1={back.cy} x2={back.cx} y2={by + 110} stroke={M.dim} strokeWidth={5} />
      <line x1={front.cx} y1={front.cy} x2={front.cx} y2={by + 110} stroke={M.dim} strokeWidth={5} />
      {[back, front].map((w, i) => (
        <g key={i}>
          <path d={polygonPath(w.verts)} fill="#0B0B0B" stroke={M.white} strokeWidth={6} strokeLinejoin="round" />
          <circle cx={w.cx} cy={w.cy} r={10} fill={M.white} />
          {w.verts.map(([vx, vy], j) => <line key={j} x1={w.cx} y1={w.cy} x2={vx} y2={vy} stroke={M.dim} strokeWidth={2} />)}
        </g>
      ))}
    </g>
  );
};

/** Hexagonal roti (same spots as the round one, six sharp edges). */
const HexRoti: React.FC<{ x: number; y: number; r: number; t0: number }> = ({ x, y, r, t0 }) => (
  <g>
    <DrawPath d={hex(x, y, r, Math.PI / 6)} t0={t0} t1={t0 + 0.6} color="#E8B77A" width={7} />
    {[[-0.4, -0.3, 0.09], [0.3, -0.45, 0.07], [0.1, 0.05, 0.11], [-0.25, 0.4, 0.08], [0.5, 0.2, 0.06]].map(([a, b, s], i) => (
      <DrawCircle key={i} cx={x + a * r} cy={y + b * r} r={s * r} t0={t0 + 0.35 + i * 0.05} t1={t0 + 0.6 + i * 0.05} color="#B9875A" width={4} sparks={false} silent />
    ))}
  </g>
);

/** Hexagonal Moon with craters. */
const HexMoon: React.FC<{ x: number; y: number; r: number; t0: number }> = ({ x, y, r, t0 }) => (
  <g>
    <DrawPath d={hex(x, y, r)} t0={t0} t1={t0 + 0.6} color="#D8D8D8" width={6} />
    {[[-0.3, -0.25, 0.16], [0.28, 0.1, 0.22], [-0.1, 0.4, 0.1]].map(([a, b, s], i) => (
      <DrawCircle key={i} cx={x + a * r} cy={y + b * r} r={s * r} t0={t0 + 0.4 + i * 0.08} t1={t0 + 0.7 + i * 0.08} color="#8C8C8C" width={3} sparks={false} silent />
    ))}
  </g>
);

/** Digits of pi spiralling out of the last circle. */
const DigitSpiral: React.FC<{ cx: number; cy: number; r: number; t0: number }> = ({ cx, cy, r, t0 }) => {
  const t = useT();
  if (t < t0) return null;
  const n = Math.min(260, Math.floor((t - t0) * 90));
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    for (let arm = 0; arm < 3; arm++) {
      const a = i * 0.07 + (arm * 2 * Math.PI) / 3 + (t - t0) * 0.25;
      const rr = r + 18 + i * 3.2;
      const x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a) * 0.92;
      if (y > 910 || y < 220) continue;
      out.push(<text key={`${arm}-${i}`} x={x} y={y} textAnchor="middle" fontFamily={MFONT.mono} fontSize={Math.max(12, 30 - i * 0.07)} fill={arm === 0 ? M.amber : arm === 1 ? M.cyan : M.white} opacity={clamp01(1 - i / 280) * clamp01((n - i) / 6)}>{PI_DIGITS[(i * 3 + arm) % PI_DIGITS.length]}</text>);
    }
  }
  return <g>{out}</g>;
};

// 9. What if pi were 3? (~40 s) + end card
export const P9Three: React.FC<{ start: number; end: number }> = ({ start }) => {
  const t = useT();
  const a49 = vt.at("L049"), a50 = vt.at("L050"), a51 = vt.at("L051"), a52 = vt.at("L052");
  const tW = c("L050", "Wheels") + 0.3, tHex = c("L050", "circle");
  const C0 = { x: 960, y: 560, r: 200 };
  return (
    <Window t0={start} t1={OUTRO_T}>
      <Window t0={start} t1={CARD_T - 0.2}>
        <Title t0={start + 0.3}>What if π were 3?</Title>
        <SubHeadings items={[
          { text: "Every circle a hexagon", t0: a50, t1: a51 - 0.2 },
          { text: "Indiana, 1897", t0: a51, t1: a52 - 0.2 },
        ]} />
      </Window>

      {/* L049-L050a: circle becomes a hexagon */}
      <Window t0={a49 - 0.1} t1={tW}>
        <g opacity={t < tHex ? 1 : 0}><DrawCircle cx={C0.x} cy={C0.y} r={C0.r} t0={a49 + 0.2} t1={a49 + 1.0} color={M.cyan} width={7} /></g>
        <Tex tex={String.raw`\pi = 3\,?`} x={C0.x} y={C0.y} t0={c("L049", "three")} t1={c("L049", "three") + 0.6} size={96} anchor="middle" out={tHex - 0.1} />
        <g opacity={t >= tHex ? 1 : 0}>
          <MorphPath from={circlePath(C0.x, C0.y, C0.r)} to={hexLikeCircle(C0.x, C0.y, C0.r)} t0={tHex} t1={tHex + 0.8} color={M.cyan} width={7} />
        </g>
        <Tex tex={String.raw`\text{rim} = 6r = 3d`} x={C0.x} y={840} t0={tHex + 0.6} t1={tHex + 1.3} size={52} anchor="middle" color={M.amber} />
      </Window>

      {/* L050b + 3 s pause: hexagon wheels thump down the road; hexagonal Moon; six-cornered roti */}
      <Window t0={tW} t1={a51 - 0.1}>
        <DrawLine x1={0} y1={860} x2={1920} y2={860} t0={tW} t1={tW + 0.6} color="#555" width={4} sparks={false} silent />
        <HexCart t0={tW + 0.2} t1={a51 - 0.2} ground={860} />
        <HexMoon x={1620} y={340} r={95} t0={c("L050", "Moon") - 0.1} />
        <HexRoti x={330} y={370} r={105} t0={c("L050", "roti") - 0.1} />
      </Window>

      {/* L051: Indiana Pi Bill */}
      <Window t0={a51 - 0.1} t1={a52 - 0.1}>
        <DrawPath d={polygonPath([[300, 300], [760, 300], [760, 880], [300, 880]])} t0={a51} t1={a51 + 0.7} color={M.white} width={4} sparks={false} />
        <Label x={530} y={370} t0={a51 + 0.4} size={30} anchor="middle" mono>HOUSE BILL No. 246</Label>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => (
          <DrawLine key={k} x1={350} y1={440 + k * 46} x2={350 + (k % 3 === 2 ? 220 : 360)} y2={440 + k * 46} t0={a51 + 0.6 + k * 0.08} t1={a51 + 0.9 + k * 0.08} color="#666" width={3} sparks={false} silent />
        ))}
        <Label x={900} y={420} t0={c("L051", "eighteen")} size={40} color={M.dim}>Indiana, 1897</Label>
        <Label x={900} y={530} t0={c("L051", "sixty-seven")} size={64} color={M.amber}>House: 67 – 0</Label>
        <Label x={900} y={600} t0={c("L051", "changed")} size={30} color={M.dim}>its maths implied π = 3.2</Label>
        <Label x={900} y={730} t0={c("L051", "Senate")} size={52} color={M.coral}>Senate: postponed</Label>
        <Label x={900} y={790} t0={c("L051", "dropped")} size={34} color={M.coral}>indefinitely</Label>
      </Window>

      {/* L052 + held beat: one last circle, digits pour out of it */}
      <Window t0={a52 - 0.1} t1={CARD_T - 0.1} fade={0.8}>
        <DrawCircle cx={960} cy={560} r={190} t0={c("L052", "circle")} t1={c("L052", "compute")} color={M.white} width={6} />
        <Tex tex={String.raw`\pi`} x={960} y={560} t0={c("L052", "wheel")} size={170} anchor="middle" color={M.amber} />
        <DigitSpiral cx={960} cy={560} r={190} t0={c("L052", "last") - 0.2} />
      </Window>

      {/* end card: tagline + Up Next (bottom 150 px stays empty) */}
      <Window t0={CARD_T} t1={OUTRO_T} fade={0.6}>
        <Label x={960} y={470} t0={CARD_T + 0.2} size={54} anchor="middle" color={M.white}>{TAGLINE}</Label>
        <Label x={960} y={610} t0={CARD_T + 1.0} size={34} anchor="middle" color={M.amber} mono>UP NEXT</Label>
        <Label x={960} y={690} t0={CARD_T + 1.3} size={58} anchor="middle" color={M.cyan}>{UP_NEXT}</Label>
      </Window>
    </Window>
  );
};
