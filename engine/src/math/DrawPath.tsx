import React, { useMemo } from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { evolvePath, getLength, getPointAtLength } from "@remotion/paths";
import { M, clamp01, easeOut } from "./mathTheme";
import { SfxAt, useMathSounds } from "./Sound";

const SPARK_EVERY = 0.05; // seconds between spark chances while drawing
const SPARK_CHANCE = 0.6;

type Spark = { x: number; y: number; o: number; c: string };

/** A stroke that traces itself between t0 and t1 (seconds). Pen tip + sparse sparks (kept subtle on purpose). */
export const DrawPath: React.FC<{
  d: string; t0: number; t1: number; color?: string; width?: number; sparks?: boolean; seed?: string; silent?: boolean;
}> = ({ d, t0, t1, color = M.white, width = 9, sparks = true, seed, silent }) => {
  const snd = useMathSounds();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const len = useMemo(() => getLength(d), [d]);
  const p = easeOut((t - t0) / (t1 - t0));
  if (t < t0) return silent || !snd.draw ? null : <SfxAt src={snd.draw} t0={t0} dur={(t1 - t0) * 0.85} volume={snd.drawVolume ?? 0.25} loop />;
  const evo = evolvePath(p, d);
  const sfx = silent ? null : <SfxAt src={snd.draw} t0={t0} dur={(t1 - t0) * 0.85} volume={snd.drawVolume ?? 0.25} loop />;
  const sd = seed ?? `${d.length}-${t0}`;

  const sp: Spark[] = [];
  if (sparks) {
    const lifeMax = 0.45;
    const nMax = Math.floor((Math.min(t, t1) - t0) / SPARK_EVERY);
    const nMin = Math.max(0, Math.floor((t - t0 - lifeMax) / SPARK_EVERY));
    for (let n = nMin; n <= nMax; n++) {
      if (random(`${sd}-c${n}`) > SPARK_CHANCE) continue;
      const ts = t0 + n * SPARK_EVERY;
      const life = 0.2 + 0.25 * random(`${sd}-l${n}`);
      const age = t - ts;
      if (age < 0 || age > life) continue;
      const pt = getPointAtLength(d, len * easeOut((ts - t0) / (t1 - t0)))!;
      const a = random(`${sd}-a${n}`) * Math.PI * 2;
      const v = 42 + 78 * random(`${sd}-v${n}`);
      sp.push({ x: pt.x + Math.cos(a) * v * age, y: pt.y + Math.sin(a) * v * age - 18 * age + 180 * age * age, o: 1 - age / life, c: random(`${sd}-k${n}`) < 0.5 ? "#fff" : color });
    }
    // finish puff
    const ageB = t - t1;
    if (ageB > 0 && ageB < 0.5) {
      const end = getPointAtLength(d, len)!;
      for (let j = 0; j < 4; j++) {
        const life = 0.2 + 0.3 * random(`${sd}-bl${j}`);
        if (ageB > life) continue;
        const a = random(`${sd}-ba${j}`) * Math.PI * 2;
        const v = 90 + 135 * random(`${sd}-bv${j}`);
        sp.push({ x: end.x + Math.cos(a) * v * ageB, y: end.y + Math.sin(a) * v * ageB + 180 * ageB * ageB, o: 1 - ageB / life, c: j % 2 ? "#fff" : color });
      }
    }
  }

  const drawing = t >= t0 && t < t1;
  const tip = drawing ? getPointAtLength(d, len * p) : null;

  return (
    <g>
      {sfx}
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={evo.strokeDasharray} strokeDashoffset={evo.strokeDashoffset} />
      {sp.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={3.3} fill={s.c} opacity={clamp01(s.o)} />)}
      {tip && (<>
        <circle cx={tip.x} cy={tip.y} r={14} fill={color} opacity={0.2} />
        <circle cx={tip.x} cy={tip.y} r={7} fill="#fff" />
      </>)}
    </g>
  );
};

export const DrawLine: React.FC<{ x1: number; y1: number; x2: number; y2: number; t0: number; t1: number; color?: string; width?: number; sparks?: boolean; silent?: boolean }> = ({ x1, y1, x2, y2, ...rest }) => (
  <DrawPath d={`M${x1} ${y1} L${x2} ${y2}`} {...rest} />
);

export const circlePath = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;

export const DrawCircle: React.FC<{ cx: number; cy: number; r: number; t0: number; t1: number; color?: string; width?: number; sparks?: boolean; silent?: boolean }> = ({ cx, cy, r, ...rest }) => (
  <DrawPath d={circlePath(cx, cy, r)} {...rest} />
);

export const polygonPath = (pts: [number, number][]) => `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L")} Z`;
