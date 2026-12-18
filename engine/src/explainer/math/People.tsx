import React from "react";
import { clamp01, easeOut } from "./mathTheme";
import { useT } from "./Flat";

// Drawn people for explainers: crowds, never faces or likenesses (owner, 2026-12-13: "show people as
// crowds: students arriving with bags, protests, tents"). Simple flat figures; no facial features.

const SKINS = ["#8D5A3B", "#A86B45", "#C68A5E", "#6E4430", "#B97A52", "#D9A27A"];
const SHIRTS = ["#D9473B", "#E8B34A", "#3D7DC9", "#5E9E6E", "#C77DBA", "#E07A3A", "#4FA3A0"];
const BAGS = ["#5A4632", "#384C6B", "#6B3A3A", "#3D5A44", "#4A4A58"];
const HAIR = ["#1d1d1d", "#2b1d14", "#3a2a1e"];

export type PersonLook = { skin: string; shirt: string; bag: string; hair: string; suitcase: boolean; backpack: boolean; long: boolean };
export const lookFor = (i: number, opts: { suitcase?: boolean; backpack?: boolean; palette?: string[] } = {}): PersonLook => ({
  skin: SKINS[(i * 7) % SKINS.length],
  shirt: (opts.palette ?? SHIRTS)[(i * 3) % (opts.palette ?? SHIRTS).length],
  bag: BAGS[(i * 5) % BAGS.length],
  hair: HAIR[i % HAIR.length],
  suitcase: opts.suitcase ?? true,
  backpack: opts.backpack ?? i % 3 !== 1,
  long: i % 4 === 1,
});

/** One standing/walking figure, feet at (0, 0), about 140 px tall at s = 1. `walk` = stride phase (radians) or null. */
export const Person: React.FC<{ look: PersonLook; walk?: number | null; dir?: 1 | -1; sign?: string; sit?: boolean }> = ({ look, walk = null, dir = 1, sign, sit }) => {
  const sw = walk === null ? 0 : Math.sin(walk);
  const bob = walk === null ? 0 : Math.abs(Math.cos(walk)) * 4;
  if (sit) {
    return (
      <g>
        <path d="M-22 -8 L22 -8 L26 0 L-26 0 Z" fill="#2B2F3A" />
        <rect x={-16} y={-62} width={32} height={56} rx={12} fill={look.shirt} />
        <circle cy={-78} r={16} fill={look.skin} />
        <path d="M-16 -82 Q0 -100 16 -82 Q10 -92 0 -92 Q-10 -92 -16 -82Z" fill={look.hair} />
      </g>
    );
  }
  return (
    <g transform={`scale(${dir} 1) translate(0 ${-bob})`}>
      {look.suitcase ? (
        <g transform={`translate(26 ${-44 + bob})`}>
          <rect x={-4} y={0} width={34} height={44} rx={5} fill={look.bag} />
          <rect x={7} y={-8} width={12} height={9} rx={3} fill="none" stroke={look.bag} strokeWidth={3} />
          <circle cx={2} cy={46} r={4} fill="#222" /><circle cx={24} cy={46} r={4} fill="#222" />
        </g>
      ) : null}
      {look.backpack ? <rect x={-30} y={-112} width={18} height={40} rx={6} fill={look.bag} /> : null}
      <path d={`M-8 -58 L${-8 - 12 * sw} 0 M8 -58 L${8 + 12 * sw} 0`} stroke="#2B2F3A" strokeWidth={13} strokeLinecap="round" />
      <rect x={-17} y={-118} width={34} height={64} rx={13} fill={look.shirt} />
      <path d={`M14 -108 L${24 + 6 * sw} -70`} stroke={look.shirt} strokeWidth={10} strokeLinecap="round" />
      <circle cy={-134} r={17} fill={look.skin} />
      <path d={look.long ? "M-17 -136 Q0 -160 17 -136 L18 -116 Q14 -132 0 -138 Q-14 -132 -18 -116 Z" : "M-17 -138 Q0 -160 17 -138 Q10 -150 0 -150 Q-10 -150 -17 -138Z"} fill={look.hair} />
      {sign ? (
        <g transform="translate(-6 -150)">
          <line x1={0} y1={0} x2={0} y2={60} stroke="#6B4A2A" strokeWidth={5} />
          <rect x={-62} y={-64} width={124} height={64} fill="#FBF8F0" stroke="#2A2118" strokeWidth={3} />
          <text y={-24} fontSize={22} fontFamily='"Ink Free", "Segoe Print", cursive' fontWeight={700} textAnchor="middle" fill="#B3262B">{sign}</text>
        </g>
      ) : null}
    </g>
  );
};

/** A crowd walking from x0 to x1 along a ground line y, each person starting at its own time.
 * Back rows are smaller and higher (depth). People stop at their destination and idle (no frozen frames). */
export const WalkingCrowd: React.FC<{
  n: number; x0: number; x1: number; y: number; t0: number; stagger?: number; speed?: number; s?: number; depth?: number;
  spread?: number; queueAt?: number; seed?: number; opts?: Parameters<typeof lookFor>[1]; signs?: string[];
}> = ({ n, x0, x1, y, t0, stagger = 0.18, speed = 260, s = 1, depth = 60, spread = 520, queueAt, seed = 3, opts, signs }) => {
  const t = useT();
  let r = seed;
  const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
  const ppl = Array.from({ length: n }, (_, i) => {
    const row = rnd(), jitter = rnd();
    const dest = queueAt !== undefined ? queueAt - i * (52 * s) * (0.8 + 0.4 * jitter) : x1 - spread * (i / Math.max(1, n - 1)) - jitter * 30;
    const start = t0 + i * stagger;
    const dist = Math.abs(dest - x0);
    const p = clamp01((t - start) / Math.max(0.2, dist / speed));
    const x = x0 + (dest - x0) * easeOut(p);
    const walking = t >= start && p < 1;
    return { i, row, x, y: y - row * depth, sc: s * (1 - row * 0.28), walking, visible: t >= start, ph: (t - start) * 9 + i };
  });
  return (
    <g>
      {ppl.filter((q) => q.visible).sort((a, b) => b.row - a.row).map((q) => (
        <g key={q.i} transform={`translate(${q.x} ${q.y}) scale(${q.sc})`}>
          <Person look={lookFor(q.i + seed, opts)} walk={q.walking ? q.ph : null} dir={x1 >= x0 ? 1 : -1} sign={signs ? signs[q.i % signs.length] || undefined : undefined} />
        </g>
      ))}
    </g>
  );
};

/** A row of tents (a protest camp) with flapping doors, banners and seated people. */
export const TentCamp: React.FC<{ x: number; y: number; n?: number; s?: number; seed?: number }> = ({ x, y, n = 5, s = 1, seed = 2 }) => {
  const t = useT();
  const cols = ["#3D7DC9", "#5E9E6E", "#E07A3A", "#8A8F99", "#C9A35A"];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({ length: n }, (_, i) => {
        const tx = i * 230 + (i % 2) * 30, ty = (i % 2) * -40;
        const flap = Math.sin(t * 3.2 + i * 1.7) * 8;
        return (
          <g key={i} transform={`translate(${tx} ${ty})`}>
            <path d="M-110 0 L0 -130 L110 0 Z" fill={cols[(i + seed) % cols.length]} stroke="#2A2118" strokeWidth={4} />
            <path d={`M0 -130 L${-26 + flap} 0 L${26 + flap * 0.4} 0 Z`} fill="#1E2430" />
            <line x1={0} y1={-130} x2={0} y2={-150} stroke="#2A2118" strokeWidth={4} />
            {i % 2 === 0 ? <g transform="translate(140 0) scale(0.8)"><Person look={lookFor(i + seed)} sit /></g> : null}
          </g>
        );
      })}
    </g>
  );
};
