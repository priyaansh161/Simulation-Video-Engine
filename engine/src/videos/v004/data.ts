// SHARED TIMING, SINGLE-TAKE POV GLIDE CAMERA, EXACT ACT SEAMS & DIALOGUE SCHEDULE
// FOR AWKWARD SCALE 04: Gojo Satoru vs. Minato Namikaze (8:00 / 480 s, ZERO ABRUPT CUTS!)
import type { V3 } from "../../physics/sim";

export const ACT1_DURATION = 96;
export const ACT2_DURATION = 96;
export const ACT3_DURATION = 96;
export const ACT4_DURATION = 96;
export const ACT5_DURATION = 96;
export const TOTAL_DURATION = 480;

export type PovFighter = "gojo" | "minato" | "wide";

export type V004HudSnapshot = {
  pov: PovFighter;
  gojoEnergy?: string;
  gojoState?: string;
  minatoChakraPct?: number;
  minatoKcm?: boolean;
  minatoVoidLocked?: boolean;
  minatoState?: string;
  damageUsd: number;
  /** Smooth HUD opacity fade during single-take camera glides (0..1) */
  hudOpacity?: number;
  flash?: number;
  flashColor?: string;
  techniqueCallout?: { text: string; color: string } | null;
};

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const u = clamp01((x - edge0) / Math.max(1e-5, edge1 - edge0));
  return u * u * (3 - 2 * u);
}

export function lerp(a: number, b: number, u: number): number {
  return a + (b - a) * u;
}

export function lerpV3(a: V3, b: V3, u: number): V3 {
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
}

/** Y-axis yaw so a fighter whose face points along local -Z looks cleanly at `target`. */
export function faceYaw(from: V3, target: V3): number {
  return Math.atan2(-(target[0] - from[0]), -(target[2] - from[2]));
}

export function sampleKeys(keys: [number, number][], t: number): number {
  if (keys.length === 0) return 0;
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i];
    const [t1, v1] = keys[i + 1];
    if (t <= t1) {
      const u = clamp01((t - t0) / Math.max(1e-5, t1 - t0));
      return v0 + (v1 - v0) * u;
    }
  }
  return keys[keys.length - 1][1];
}

export function sampleV3(keys: [number, V3][], t: number): V3 {
  if (keys.length === 0) return [0, 0, 0];
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i];
    const [t1, v1] = keys[i + 1];
    if (t <= t1) {
      const u = smoothstep(t0, t1, t);
      return lerpV3(v0, v1, u);
    }
  }
  return keys[keys.length - 1][1];
}

export function fmtUsd(usd: number): string {
  if (usd < 1e3) return "$0";
  if (usd < 1e6) return `$${(usd / 1e3).toFixed(0)}K`;
  if (usd < 1e9) return `$${(usd / 1e6).toFixed(1)}M`;
  return `$${(usd / 1e9).toFixed(2)}B`;
}

export function pulseAt(t: number, times: number[], dur = 0.24): number {
  let peak = 0;
  for (let i = 0; i < times.length; i++) {
    const d = t - times[i];
    if (d >= 0 && d < dur) {
      peak = Math.max(peak, 1 - d / dur);
    }
  }
  return peak;
}

// ============================================================================
// SINGLE-TAKE CONTINUOUS POV GLIDE RESOLVER (ZERO ABRUPT CUTS!)
// ============================================================================
// Given a list of POV windows and exact eye cameras for both fighters, smoothly swoops
// the camera along a cinematic 3D arc from one fighter's eyes into the other's over `glide` seconds,
// showing BOTH full-body 3D fighters during the glide so the viewer never loses continuity!
export type PovBeat = {
  start: number;
  pov: PovFighter;
  glide?: number; // seconds to swoop from previous POV into this one (default 1.25 s)
  arcX?: number;  // lateral arc swing during swoop so camera glides cleanly beside fighters
  arcY?: number;  // vertical lift during swoop
};

export type ResolvedCamera = {
  camPos: V3;
  camLook: V3;
  fov: number;
  activePov: PovFighter;
  /** True while camera is physically seated inside Gojo's eyes (show GojoPovRig, hide BlockyGojo) */
  inGojoEyes: boolean;
  /** True while camera is physically seated inside Minato's eyes (show MinatoPovRig, hide BlockyMinato) */
  inMinatoEyes: boolean;
  /** Smooth HUD opacity (dips gently during mid-swoop crossfade) */
  hudOpacity: number;
};

export function resolveSingleTakeCamera(
  t: number,
  beats: PovBeat[],
  getRigCam: (pov: PovFighter) => { pos: V3; look: V3; fov: number },
): ResolvedCamera {
  let idx = 0;
  for (let i = 0; i < beats.length; i++) {
    if (t >= beats[i].start) idx = i;
  }
  const cur = beats[idx];
  const prev = idx > 0 ? beats[idx - 1] : cur;
  const glide = idx > 0 ? (cur.glide ?? 1.25) : 0;
  const dt = t - cur.start;

  if (glide > 0.01 && dt < glide && cur.pov !== prev.pov) {
    const u = smoothstep(0, glide, dt);
    const a = getRigCam(prev.pov);
    const b = getRigCam(cur.pov);
    const bump = Math.sin(u * Math.PI);
    const arcX = (cur.arcX ?? 2.6) * bump;
    const arcY = (cur.arcY ?? 1.4) * bump;
    const basePos = lerpV3(a.pos, b.pos, u);
    const camPos: V3 = [basePos[0] + arcX, basePos[1] + arcY, basePos[2]];
    const camLook = lerpV3(a.look, b.look, u);
    const fov = lerp(a.fov, b.fov, u) + bump * 4.5;
    const activePov = u < 0.5 ? prev.pov : cur.pov;
    // Only hide the 3rd-person fighter when the camera is right inside their head (<0.12 or >0.88)!
    return {
      camPos,
      camLook,
      fov,
      activePov,
      inGojoEyes: (prev.pov === "gojo" && u < 0.12) || (cur.pov === "gojo" && u > 0.88),
      inMinatoEyes: (prev.pov === "minato" && u < 0.12) || (cur.pov === "minato" && u > 0.88),
      hudOpacity: 1 - 0.55 * bump,
    };
  }

  const rig = getRigCam(cur.pov);
  return {
    camPos: rig.pos,
    camLook: rig.look,
    fov: rig.fov,
    activePov: cur.pov,
    inGojoEyes: cur.pov === "gojo",
    inMinatoEyes: cur.pov === "minato",
    hudOpacity: 1,
  };
}

// ============================================================================
// EXACT PIXEL-LOCKED ACT SEAM HANDOFF CONSTANTS (Act N t=96 === Act N+1 t=0!)
// ============================================================================
export const SEAMS = {
  S1_2: {
    gojoPos: [0, 14.0, -14.0] as V3,
    minatoPos: [6.4, 6.2, -20.0] as V3,
    bluePos: [0, 4.8, -22.0] as V3,
    blueRadius: 2.35,
    storm: 0.35,
    night: 0.08,
    damageUsd: 18.5e6,
    minatoChakraPct: 78,
  },
  S2_3: {
    gojoPos: [0, 19.0, -24.0] as V3,
    minatoPos: [0, 8.6, -41.0] as V3,
    storm: 0.72,
    night: 0.26,
    damageUsd: 410e6,
    minatoChakraPct: 48,
  },
  S3_4: {
    gojoPos: [0, 16.0, -24.0] as V3,
    minatoPos: [0, 22.0, -76.0] as V3,
    tbbPos: [0, 23.2, -73.0] as V3,
    tbbRadius: 3.2,
    storm: 0.98,
    night: 0.64,
    heat: 0.22,
    groundHeat: 0.28,
    kcm: 1.0,
    damageUsd: 2.4e9,
    minatoChakraPct: 385,
  },
  S4_5: {
    gojoPos: [0, 34.0, -48.0] as V3,
    minatoPos: [-14.0, 48.0, -64.0] as V3,
    storm: 1.0,
    night: 0.84,
    heat: 0.52,
    groundHeat: 0.52,
    kcm: 0.55,
    damageUsd: 16.4e9,
    minatoChakraPct: 112,
  },
};

// ============================================================================
// DIALOGUE TIMELINE (17 sparse character lines across all 5 Acts, zero narrator!)
// ============================================================================
export type DialogueCue = {
  id: string;
  act: 1 | 2 | 3 | 4 | 5;
  at: number; // local seconds within the Act
  speaker: "gojo" | "minato";
  text: string;
  estDur: number;
};

export const DIALOGUE_CUES: DialogueCue[] = [
  // Act 1 (0:00 - 1:36)
  { id: "D001", act: 1, at: 5.5,  speaker: "gojo",   text: "Whoa... a teleporter? Let's see how fast you really are.", estDur: 3.54 },
  { id: "D002", act: 1, at: 10.5, speaker: "minato", text: "I'm sorry, but I hold responsibilities, and I have to take care of them.", estDur: 3.9 },
  { id: "D003", act: 1, at: 32.5, speaker: "gojo",   text: "Missed. Try closer.", estDur: 1.33 },
  { id: "D004", act: 1, at: 58.0, speaker: "minato", text: "Not a physical shield... he's dividing the space itself.", estDur: 3.32 },
  { id: "D005", act: 1, at: 83.2, speaker: "gojo",   text: "Lapse: Blue.", estDur: 1.19 },

  // Act 2 (1:36 - 3:12)
  { id: "D006", act: 2, at: 18.5, speaker: "gojo",   text: "Cute trick. Now dodge the opposite. Reversal: Red.", estDur: 3.82 },
  { id: "D007", act: 2, at: 34.0, speaker: "minato", text: "I won't let you destroy this town.", estDur: 1.81 },
  { id: "D008", act: 2, at: 66.0, speaker: "gojo",   text: "Okay... now I'm actually awake.", estDur: 1.83 },

  // Act 3 (3:12 - 4:48)
  { id: "D009", act: 3, at: 6.0,  speaker: "gojo",   text: "No marks left to run to, Yellow Flash.", estDur: 2.02 },
  { id: "D010", act: 3, at: 26.0, speaker: "minato", text: "If ordinary speed can't reach you... then I'll break the scale.", estDur: 3.45 },
  { id: "D011", act: 3, at: 59.5, speaker: "gojo",   text: "Ha! Now THAT'S a punch!", estDur: 1.52 },
  { id: "D012", act: 3, at: 88.5, speaker: "gojo",   text: "Lapse Blue. Reversal Red... Hollow Technique: Purple.", estDur: 3.93 },

  // Act 4 (4:48 - 6:24)
  { id: "D013", act: 4, at: 82.0, speaker: "gojo",   text: "Still standing? Let's end this. I am the strongest.", estDur: 3.23 },

  // Act 5 (6:24 - 8:00)
  { id: "D014", act: 5, at: 7.5,  speaker: "minato", text: "One opening... that's all I need.", estDur: 2.04 },
  { id: "D015", act: 5, at: 22.5, speaker: "gojo",   text: "Domain Expansion... Unlimited Void.", estDur: 2.41 },
  { id: "D016", act: 5, at: 54.5, speaker: "gojo",   text: "You're fast. Really fast. Just not untouchable.", estDur: 3.13 },
  { id: "D017", act: 5, at: 68.0, speaker: "minato", text: "Infinity... I couldn't reach it.", estDur: 1.68 },
];

export function isDialogueSpeaking(act: 1 | 2 | 3 | 4 | 5, t: number): boolean {
  for (let i = 0; i < DIALOGUE_CUES.length; i++) {
    const c = DIALOGUE_CUES[i];
    if (c.act === act && t >= c.at - 0.15 && t <= c.at + c.estDur + 0.25) return true;
  }
  return false;
}

export const COMBAT_MATRIX_ROWS = [
  { label: "SPEED & TELEPORT", gojo: 8.0, minato: 10.0 },
  { label: "REFLEXES & SENSES", gojo: 9.8, minato: 9.5 },
  { label: "BATTLE IQ", gojo: 9.5, minato: 9.8 },
  { label: "DEFENSE & HAX", gojo: 10.0, minato: 7.5 },
  { label: "DESTRUCTION", gojo: 9.6, minato: 9.2 },
  { label: "STAMINA / POOL", gojo: 10.0, minato: 7.8 },
  { label: "ARENA CONTROL", gojo: 9.0, minato: 9.2 },
  { label: "WIN CONDITION", gojo: 9.8, minato: 5.5 },
];
