// ENGINE v5.4 CINEMATIC SHOT DIRECTOR (DIRECTION_GITA §2):
// Deterministic, Remotion-safe multi-angle camera sequencer that keeps world progression 100% continuous
// while making cinematic film angles effortless:
//   - "pov": weighted human head-turn & subtle breathing/walking motion
//   - "insert": tight macro close-up on a diegetic prop / gauge / phone / character beat (auto focusBlur!)
//   - "reverse": 3rd-person observational framing with foreground depth anchor
//   - "dolly": smooth lateral / push-in / pull-back tracking shot
//   - "topDown": God's-eye overhead diagram shot (pairs cleanly with <PerimeterRing />)
//   - "orbit": slow sweeping aerial arc around the hero focal point
// v5.5 (race kit, benchmark study 2026-12-11) adds shots that work on a MOVING hero:
//   - "witness": locked-off camera in the world that pans to follow the subject (the street sees the event hit it)
//   - "beside": camera travels level with the subject, side-on (two-shot with a rival)
//   - "chase": camera travels behind/above the subject
//   - "overShoulder": tight behind the subject's shoulder, looking where he runs
// Give `follow` (pos/look become offsets from the subject) or `aim` (fixed camera, looks at the subject).
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../physics/sim";

export type ShotKind = "pov" | "insert" | "reverse" | "dolly" | "topDown" | "orbit" | "witness" | "beside" | "chase" | "overShoulder";

export type DirectorShot = {
  id: string;
  kind: ShotKind;
  from: number;
  to: number;
  pos: V3;
  posEnd?: V3;
  look: V3;
  lookEnd?: V3;
  fov?: number;
  fovEnd?: number;
  roll?: number;
  /** Subtle organic camera handheld/breathing drift (0 = locked, 1 = human POV feel). */
  handheld?: number;
  /** Subtle edge focus softness for tight macro insert shots (0..1). */
  focusBlur?: number;
  /** Orbit helper for kind === "orbit" */
  orbit?: { center: V3; radius: number; height: number; startAngle: number; endAngle: number };
  /** v5.5: subject position at time t. pos/posEnd/look/lookEnd become OFFSETS from it (travelling camera). */
  follow?: (t: number) => V3;
  /** v5.5: subject position at time t. The camera stays at world `pos`; it looks at aim(t) + look (offset). */
  aim?: (t: number) => V3;
};

export type ResolvedShot = {
  id: string;
  kind: ShotKind;
  localT: number;
  progress: number;
  pos: V3;
  look: V3;
  fov: number;
  roll: number;
  focusBlur: number;
};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const easeInOut = (u: number) => {
  const c = clamp01(u);
  return c * c * (3 - 2 * c);
};
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

/**
 * Resolves the active camera state at global video time `t` from an ordered shot list.
 * All shots share the EXACT same global world `t`, guaranteeing zero progression/lighting pops across angle cuts!
 */
export function resolveDirectorShot(shots: DirectorShot[], t: number): ResolvedShot {
  const s = shots.find((sh) => t >= sh.from && t < sh.to) ?? shots[shots.length - 1];
  const dur = Math.max(0.001, s.to - s.from);
  const localT = Math.max(0, t - s.from);
  const u = clamp01(localT / dur);
  const e = s.kind === "dolly" || s.kind === "orbit" ? u * 0.4 + easeInOut(u) * 0.6 : easeInOut(u);

  let pos: V3;
  let look: V3;
  if (s.kind === "orbit" && s.orbit) {
    const o = s.orbit;
    const ang = lerp(o.startAngle, o.endAngle, e);
    pos = [o.center[0] + Math.cos(ang) * o.radius, o.center[1] + o.height, o.center[2] + Math.sin(ang) * o.radius];
    look = s.lookEnd ? lerp3(s.look, s.lookEnd, e) : [...o.center];
  } else {
    pos = s.posEnd ? lerp3(s.pos, s.posEnd, e) : [...s.pos];
    look = s.lookEnd ? lerp3(s.look, s.lookEnd, e) : [...s.look];
  }
  if (s.follow) {
    const p = s.follow(t);
    pos = [pos[0] + p[0], pos[1] + p[1], pos[2] + p[2]];
    look = [look[0] + p[0], look[1] + p[1], look[2] + p[2]];
  } else if (s.aim) {
    const p = s.aim(t);
    look = [look[0] + p[0], look[1] + p[1], look[2] + p[2]];
  }

  // Organic weighted human micro-drift (two prime frequencies — never robotic sine oscillation!)
  const hh = s.handheld ?? (s.kind === "pov" ? 0.65 : s.kind === "insert" ? 0.25 : s.kind === "witness" ? 0.35 : s.kind === "overShoulder" ? 0.4 : 0.12);
  if (hh > 0.001) {
    const amp = s.kind === "insert" ? 0.005 * hh : 0.028 * hh;
    pos[0] += Math.sin(t * 1.13) * amp + Math.cos(t * 2.41) * amp * 0.35;
    pos[1] += Math.cos(t * 0.87) * amp * 0.8 + Math.sin(t * 1.93) * amp * 0.25;
    look[0] += Math.sin(t * 0.71) * amp * 1.4;
    look[1] += Math.cos(t * 0.97) * amp * 1.1;
  }

  const defaultFov = s.kind === "insert" ? 36 : s.kind === "topDown" ? 44 : s.kind === "reverse" ? 46 : s.kind === "witness" ? 40 : s.kind === "beside" ? 48 : s.kind === "overShoulder" ? 58 : 52;
  const fov = s.fovEnd !== undefined ? lerp(s.fov ?? defaultFov, s.fovEnd, e) : (s.fov ?? defaultFov);
  const defaultBlur = s.kind === "insert" ? 0.85 : 0;

  return {
    id: s.id,
    kind: s.kind,
    localT,
    progress: u,
    pos,
    look,
    fov,
    roll: s.roll ?? 0,
    focusBlur: s.focusBlur ?? defaultBlur,
  };
}

/**
 * v5.5 shot audit (benchmark: one cut every 6-8 s; our video 02 held one setup for 8 minutes).
 * Returns plain-language warnings: a single setup held longer than `maxHold` s, the same kind three times in a row,
 * an average shot longer than `maxAvg` s, and no "witness" shot at all in a video with a moving hero.
 */
export function directorAudit(shots: DirectorShot[], opts?: { maxHold?: number; maxAvg?: number; needWitness?: boolean }): string[] {
  const maxHold = opts?.maxHold ?? 40, maxAvg = opts?.maxAvg ?? 9;
  const out: string[] = [];
  shots.forEach((s, i) => {
    if (s.to - s.from > maxHold) out.push(`Shot "${s.id}" holds ${(s.to - s.from).toFixed(1)} s (over ${maxHold} s): cut to another setup.`);
    if (i >= 2 && shots[i - 1].kind === s.kind && shots[i - 2].kind === s.kind) out.push(`Three "${s.kind}" shots in a row ending at "${s.id}": vary the setup.`);
  });
  if (shots.length) {
    const avg = (shots[shots.length - 1].to - shots[0].from) / shots.length;
    if (avg > maxAvg) out.push(`Average shot is ${avg.toFixed(1)} s (aim for ${maxAvg} s or less in escalation beats).`);
  }
  if ((opts?.needWitness ?? shots.some((s) => s.follow)) && !shots.some((s) => s.kind === "witness"))
    out.push("No witness shot: show the event hitting the world from a fixed outside camera at least once per rung.");
  return out;
}

/**
 * Crisp animated top-down perimeter circle / radar arc drawn directly over the street
 * (for overhead diagram shots showing 100 ft / quarter-mile / shockwave radii).
 */
export const PerimeterRing: React.FC<{
  center: V3;
  radius: number;
  progress?: number;   // 0..1 sweep around the circle
  thickness?: number;
  color?: string;
  dashed?: boolean;
}> = ({ center, radius, progress = 1, thickness = 0.42, color = "#ffe042", dashed = false }) => {
  const segs = 96;
  const arc = Math.max(0.001, Math.min(1, progress)) * Math.PI * 2;
  const geo = useMemo(
    () => new THREE.RingGeometry(Math.max(0.05, radius - thickness), radius, segs, 1, 0, arc),
    [radius, thickness, arc]
  );

  return (
    <group position={[center[0], center[1] + 0.08, center[2]]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh geometry={geo} userData={{ noAO: true }}>
        <meshBasicMaterial color={color} transparent opacity={dashed ? 0.75 : 0.92} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
    </group>
  );
};
