// AWKWARD SCALE 05 · ACT 2 (video 1:55 -> ~3:01): dust and hair, the breeze lifts him, the slow-motion splash,
// inside a chai droplet, Brownian kicks. Same continuous take and Scene as Act 1 (world scaled around Fred).
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { MetricHud, type Metric } from "../../kit/Metrics";
import { Tag } from "../../kit/Text";
import { FOG } from "./TapriDetail";
import { AudioTrack, Scene, type Act1Props } from "./Act1";
import { brownAt, brownPerSec, tauOf, fmtClock, fmtLen, fmtMass, halvings, LIFTOFF, massAt, shrinkT, sinkSpeed, sizeAt, SLOW, smooth } from "./data";

export const ACT2_START = 115, ACT2_END = 181;
export const ACT2_DURATION = ACT2_END - ACT2_START;

const metrics: Metric[] = [
  { id: "h", label: "FRED'S HEIGHT", value: (t) => `${fmtLen(sizeAt(t)).v} ${fmtLen(sizeAt(t)).u}` },
  { id: "clock", label: "SHRINK CLOCK", value: (t) => fmtClock(shrinkT(t)),
    sub: (t) => (t > SLOW.w0 && t < SLOW.w3 ? "SLOWED WITH THE SPLASH" : "HALVES EVERY 6 s") },
  { id: "n", label: "HALVINGS", value: (t) => halvings(t).toFixed(1), unit: "/ 116.4" },
  { id: "m", label: "WEIGHT", value: (t) => `${fmtMass(massAt(t)).v} ${fmtMass(massAt(t)).u}` },
  { id: "sink", label: "SINKING SPEED IN AIR", value: (t) => (sinkSpeed(t) * 100).toFixed(1), unit: "cm/s", from: 128.6, to: 146 },
  { id: "kick", label: "BROWNIAN KICKS", value: (t) => `×${(brownPerSec(sizeAt(t)) / sizeAt(t)).toFixed(1)}`, unit: "his height /s", from: 163.2,
    hot: (t) => t > 176.5 },
];

/** Top view of Fred's real (seeded) random walk inside the chai, drawn live, with his current height as a scale bar. */
const PATH_T0 = 163.4;
const PathPanel: React.FC<{ vt: number }> = ({ vt }) => {
  const W = 320, pad = 26, op = smooth(PATH_T0, PATH_T0 + 0.6, vt);
  const pts: [number, number][] = [];
  const o = brownAt(tauOf(PATH_T0)).d;
  for (let t = PATH_T0; t <= vt + 1e-6; t += 1 / 30) { const d = brownAt(tauOf(t)).d; pts.push([d[0] - o[0], d[2] - o[2]]); }
  let ext = 1e-9; for (const [x, z] of pts) ext = Math.max(ext, Math.abs(x), Math.abs(z));
  const L = sizeAt(vt), half = Math.max(ext * 1.25, L * 1.5), k = (W / 2 - pad) / half;
  const P = (x: number, z: number) => `${(W / 2 + x * k).toFixed(1)},${(W / 2 + z * k).toFixed(1)}`;
  const last = pts[pts.length - 1] ?? [0, 0];
  const bar = L * k;
  return (
    <div style={{ position: "absolute", right: 56, top: 560, width: W, opacity: op, fontFamily: "JetBrains Mono, monospace" }}>
      <div style={{ color: "#bfe9ff", fontSize: 17, letterSpacing: 2, marginBottom: 8, textShadow: "0 1px 3px #000a" }}>FRED'S PATH · TOP VIEW</div>
      <svg width={W} height={W} style={{ background: "rgba(8,20,36,0.55)", borderRadius: 14, border: "1px solid rgba(160,220,255,0.35)" }}>
        <polyline points={pts.map(([x, z]) => P(x, z)).join(" ")} fill="none" stroke="#7ff3ff" strokeWidth={2.6} strokeLinejoin="round" opacity={0.9} />
        <circle cx={W / 2} cy={W / 2} r={4} fill="#ffffff" opacity={0.6} />
        <circle cx={W / 2 + last[0] * k} cy={W / 2 + last[1] * k} r={7} fill="#ff6fb1" />
        <line x1={pad} x2={pad + bar} y1={W - 18} y2={W - 18} stroke="#ffffff" strokeWidth={4} />
        <text x={pad + Math.max(bar, 2) + 8} y={W - 13} fill="#ffffff" fontSize={14}>= Fred's height</text>
      </svg>
    </div>
  );
};

export const Act2Hud: React.FC<{ vt: number; base?: number; noTags?: boolean }> = ({ vt, base = ACT2_START, noTags }) => {
  const at = (v: number) => v - base;
  const tags: { at: number; until: number; text: string; sub?: string; tone?: "cyan" | "pink" | "danger" }[] = [
    { at: 116.2, until: 120.4, text: "SUGAR GRAIN", sub: "0.5 mm" },
    { at: 118.0, until: 121.2, text: "DUST MITE", sub: "0.3 mm" },
    { at: 121.0, until: 126.5, text: "HUMAN HAIR", sub: "70 µm wide" },
    { at: 125.3, until: 131.5, text: "AIR FEELS THICK", sub: "like honey, for something this light" },
    { at: LIFTOFF, until: 137.0, text: "AIR CURRENT > SINKING SPEED", tone: "pink" },
    { at: 134.3, until: 137.2, text: "THE HUMAN HAIR, FROM ABOVE", sub: "floating cotton fibres around him" },
    { at: 137.4, until: 139.5, text: "DRIP FORMING", sub: "86 cm above him" },
    { at: SLOW.w0, until: SLOW.w3, text: "SLOW MOTION ×100", sub: "a real splash lasts 1/50 s", tone: "pink" },
    { at: 141.0, until: 145.6, text: "FALLING DROP", sub: "4 mm · 2.6 m/s" },
    { at: 143.8, until: 148.5, text: "SPRAY DROPLET", sub: "0.3 mm" },
    { at: 151.0, until: 156.0, text: "TEA LEAF SPECK" },
    { at: 154.4, until: 159.0, text: "MILK FAT GLOBULE", sub: "≈ 3 µm" },
    { at: 159.3, until: 163.0, text: "HOT CHAI · 80 °C", sub: "molecules racing" },
    { at: 159.8, until: 181.0, text: "WATER MOLECULES", sub: "model view · drawn ~1000× too big" },
    { at: 163.6, until: 172.0, text: "BROWNIAN MOTION", sub: "more hits on one side = a shove", tone: "pink" },
    { at: 176.6, until: 180.8, text: "×3 HIS HEIGHT PER SECOND", sub: "at 1 µm" },
  ];
  const live = noTags ? [] : tags.filter((g) => vt >= g.at && vt < g.until + 0.4);
  // underwater grade inside the droplet: warm amber edges
  const inside = smooth(145.6, 146.4, vt);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <MetricHud metrics={metrics} t={vt} min={4} />
      <div style={{ position: "absolute", left: 56, top: 580, display: "flex", flexDirection: "column", gap: 14 }}>
        {live.map((g) => <Tag key={g.text} text={g.text} sub={g.sub} at={at(g.at)} until={at(g.until)} tone={g.tone} />)}
      </div>
      {!noTags && vt > 163.4 && <PathPanel vt={vt} />}
      <div style={{ position: "absolute", inset: 0, opacity: inside, background: "radial-gradient(ellipse at center, transparent 45%, rgba(90,45,12,0.45) 100%)" }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, transparent 62%, rgba(5,15,35,0.32) 100%)" }} />
    </AbsoluteFill>
  );
};

export const V005Act2: React.FC<Act1Props> = (dbg) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const vt = ACT2_START + frame / fps;
  return (
    <AbsoluteFill style={{ background: FOG }}>
      <ThreeCanvas linear={false} shadows gl={{ logarithmicDepthBuffer: true, antialias: true }} width={1920} height={1080}>
        <Scene vt={vt} dbg={dbg ?? {}} />
      </ThreeCanvas>
      <AbsoluteFill style={{ pointerEvents: "none", background: "linear-gradient(180deg, rgba(255,214,160,0.10) 0%, rgba(255,190,120,0.04) 55%, rgba(40,70,120,0.06) 100%)", mixBlendMode: "soft-light" }} />
      <Act2Hud vt={vt} />
      <AudioTrack start={ACT2_START} end={ACT2_END} />
    </AbsoluteFill>
  );
};
