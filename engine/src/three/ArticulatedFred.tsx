// ARTICULATED "MINECRAFT+" FRED (Engine v5.3 — Awkward Scale 3rd-Person Action Protagonist):
// Preserves 100% pure flat low-poly blocky DNA (flatMat, PAL, no smooth spheres, no photo textures)
// while adding 14 articulated joints: pelvis, waist/torso twist, neck/head with expressive blocky face,
// shoulders, overlapping blocky ELBOWS, forearms, glowing cyan watch, shreddable red boxing hand-wraps,
// clenched fists with thumbs, hips, thighs, KNEES, shins, and sneakers.
// Facing: +Z forward, +Y up, -X = Fred's RIGHT side, +X = Fred's LEFT side. Feet at y = 0, height ~1.78 m.
import React from "react";
import * as THREE from "three";
import { flatMat, PAL, surfaceMat } from "./Flat";
import type { V3 } from "../physics/sim";

export type FredExpression = "calm" | "focused" | "surprised" | "panicked" | "grimace";

export type ArmRig = {
  shoulderPitch: number; // + raises upper arm forward (+Z), - pulls arm back (-Z)
  shoulderRoll: number;  // + swings outward away from torso
  shoulderYaw?: number;  // + rotates arm inward across chest
  elbowBend: number;     // >= 0 anatomical forward/upward bend (rad)
  forearmRoll?: number;  // twists fist (e.g. vertical guard -> horizontal snap)
};

export type LegRig = {
  hipPitch: number;      // + lifts thigh forward (+Z), - extends backward (-Z)
  hipRoll?: number;      // + spreads leg outward
  kneeBend: number;      // >= 0 anatomical backward bend (rad)
  anklePitch?: number;   // + points toe down
};

export type ArticulatedPose = {
  hipY: number;          // pelvis vertical offset from standing 0.82 m
  hipPitch: number;      // forward lean (+) / backward lean (-) of whole body
  hipRoll?: number;
  torsoYaw: number;      // + twists RIGHT shoulder forward (+Z); - coils RIGHT shoulder back (-Z)
  torsoPitch: number;    // extra upper-body lean
  headYaw: number;       // + turns head LEFT (+X); - turns head RIGHT (-X)
  headPitch: number;     // + looks down; - looks up
  expression: FredExpression;
  sweat?: number;        // 0..1 animated panic sweat cubes near temples
  rArm: ArmRig;
  lArm: ArmRig;
  rLeg: LegRig;
  lLeg: LegRig;
};

export type ArticulatedFredProps = {
  position?: V3;
  rotation?: V3;
  scale?: number;
  pose: ArticulatedPose;
  t?: number;
  /** Red boxing hand-wraps (true in gym & Punches #1-#4; false after Mach 2.4 shreds them on Punch #5). */
  wraps?: boolean;
  /** 0..1 glowing energy charge / relativistic plasma aura on Fred's right fist. */
  fistGlow?: number;
  /** Optional glow color for right fist aura (default cyan #7fe9ff; coral #ff5a6e on involuntary spasm). */
  fistGlowColor?: string;
  /** v010 v2 POV: hide the head so a camera can sit at Fred's eyes (body, arms, legs stay rendered). */
  hideHead?: boolean;
};

/**
 * v010 v2 POV: world-space eye position and look direction for a pose (same joint chain as the
 * component: root -> pelvis 0.82+hipY -> torso +0.04 -> neck +0.64 -> eyes +0.24 up, +0.12 forward).
 */
export function fredEye(position: V3, rotation: V3, pose: ArticulatedPose): { pos: V3; forward: V3 } {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...position), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)), new THREE.Vector3(1, 1, 1));
  const step = (x: number, y: number, z: number, rx: number, ry: number, rz: number) =>
    m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
  step(0, 0.82 + pose.hipY, 0, pose.hipPitch, 0, pose.hipRoll ?? 0);
  step(0, 0.04, 0, pose.torsoPitch, pose.torsoYaw, 0);
  step(0, 0.64, 0, pose.headPitch, pose.headYaw, 0);
  const eye = new THREE.Vector3(0, 0.27, 0.22).applyMatrix4(m);
  const fwd = new THREE.Vector3(0, 0, 1).transformDirection(m);
  return { pos: [eye.x, eye.y, eye.z], forward: [fwd.x, fwd.y, fwd.z] };
}

// Signature Awkward Scale Fred palette (consistent with BlockyFred & v009 CAST.fred)
const SKIN = "#f2c29b";
const SKIN_SHADE = "#dfb089";
const SHIRT = "#2898c8";
const SLEEVE = "#1f7ea8";
const COLLAR = "#eef6fc";
const BELT = "#1b273a";
const PANTS = "#2e4875";
const KNEE_SHADE = "#23395e";
const BOOT = "#3d4756";
const SOLE = "#eef2f6";
const HAIR = "#2d2018";
const CAP_MAIN = "#1c3b6e";
const CAP_BRIM = "#2898c8";
const WATCH_BAND = "#1f2630";
const WRAP_RED = "#d93626";
const WRAP_TRIM = "#f4f6fa";

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
const smooth = (u: number) => {
  const c = clamp(u, 0, 1);
  return c * c * (3 - 2 * c);
};

/** Blend two full 14-joint poses smoothly (zero snapping between actions!). */
export function blendPose(a: ArticulatedPose, b: ArticulatedPose, u: number): ArticulatedPose {
  const k = smooth(u);
  const mixArm = (x: ArmRig, y: ArmRig): ArmRig => ({
    shoulderPitch: mix(x.shoulderPitch, y.shoulderPitch, k),
    shoulderRoll: mix(x.shoulderRoll, y.shoulderRoll, k),
    shoulderYaw: mix(x.shoulderYaw ?? 0, y.shoulderYaw ?? 0, k),
    elbowBend: mix(x.elbowBend, y.elbowBend, k),
    forearmRoll: mix(x.forearmRoll ?? 0, y.forearmRoll ?? 0, k),
  });
  const mixLeg = (x: LegRig, y: LegRig): LegRig => ({
    hipPitch: mix(x.hipPitch, y.hipPitch, k),
    hipRoll: mix(x.hipRoll ?? 0, y.hipRoll ?? 0, k),
    kneeBend: mix(x.kneeBend, y.kneeBend, k),
    anklePitch: mix(x.anklePitch ?? 0, y.anklePitch ?? 0, k),
  });
  return {
    hipY: mix(a.hipY, b.hipY, k),
    hipPitch: mix(a.hipPitch, b.hipPitch, k),
    hipRoll: mix(a.hipRoll ?? 0, b.hipRoll ?? 0, k),
    torsoYaw: mix(a.torsoYaw, b.torsoYaw, k),
    torsoPitch: mix(a.torsoPitch, b.torsoPitch, k),
    headYaw: mix(a.headYaw, b.headYaw, k),
    headPitch: mix(a.headPitch, b.headPitch, k),
    expression: k < 0.5 ? a.expression : b.expression,
    sweat: mix(a.sweat ?? 0, b.sweat ?? 0, k),
    rArm: mixArm(a.rArm, b.rArm),
    lArm: mixArm(a.lArm, b.lArm),
    rLeg: mixLeg(a.rLeg, b.rLeg),
    lLeg: mixLeg(a.lLeg, b.lLeg),
  };
}

/** Procedural boxing guard idle (gentle rhythm bounce, elbows bent, fists up). */
export function poseBoxingGuard(t: number, expression: FredExpression = "focused"): ArticulatedPose {
  const bounce = Math.abs(Math.sin(t * 4.2)) * 0.035;
  const sway = Math.sin(t * 2.1) * 0.06;
  return {
    hipY: -0.05 + bounce,
    hipPitch: 0.08,
    torsoYaw: -0.28 + sway, // orthodox stance: left shoulder slightly forward
    torsoPitch: 0.08,
    headYaw: 0.22 - sway * 0.7,
    headPitch: 0.02,
    expression,
    rArm: { shoulderPitch: 0.55, shoulderRoll: 0.14, shoulderYaw: 0.22, elbowBend: 1.85, forearmRoll: 0.15 },
    lArm: { shoulderPitch: 0.92, shoulderRoll: 0.16, shoulderYaw: 0.18, elbowBend: 1.55, forearmRoll: -0.15 },
    rLeg: { hipPitch: -0.22, hipRoll: 0.08, kneeBend: 0.32, anklePitch: 0.12 },
    lLeg: { hipPitch: 0.26, hipRoll: 0.06, kneeBend: 0.24, anklePitch: -0.06 },
  };
}

/**
 * Full 4-stage articulated boxing punch kinematics (phase 0..1; peak impact at phase = 0.44):
 *   0.00..0.32: anticipation wind-up (hips & right shoulder coil back, elbow bends tight)
 *   0.32..0.44: explosive whip forward (waist rotates +0.72 rad, right elbow snaps straight!)
 *   0.44..0.54: crisp peak impact hitstop hold
 *   0.54..1.00: follow-through recoil & recovery
 */
export function posePunch(
  phase: number,
  kind: "jab" | "cross" | "haymaker" | "downward" = "cross",
  expression: FredExpression = "focused",
): ArticulatedPose {
  const p = clamp(phase, 0, 1);
  const heavy = kind === "haymaker" || kind === "downward";
  const isDown = kind === "downward";
  const isJab = kind === "jab";

  // Wind-up envelope (peaks at 0.30) and extension envelope (snaps 0.32 -> 0.44, holds to 0.54, recovers 0.54 -> 1.0)
  const wind = p < 0.32 ? smooth(p / 0.32) : 1 - smooth((p - 0.32) / 0.11);
  const snap = p < 0.32 ? 0 : p < 0.44 ? smooth((p - 0.32) / 0.12) : p < 0.55 ? 1 : 1 - smooth((p - 0.55) / 0.45);
  const recoil = p > 0.52 ? Math.sin(clamp((p - 0.52) / 0.35, 0, 1) * Math.PI) : 0;

  if (isJab) {
    // Quick crisp left jab
    return {
      hipY: -0.06 - snap * 0.04,
      hipPitch: 0.10 + snap * 0.12,
      torsoYaw: -0.25 + wind * 0.18 - snap * 0.48,
      torsoPitch: 0.08 + snap * 0.08,
      headYaw: 0.18 + snap * 0.36,
      headPitch: 0.02,
      expression,
      rArm: { shoulderPitch: 0.52, shoulderRoll: 0.14, shoulderYaw: 0.25, elbowBend: 1.95 },
      lArm: {
        shoulderPitch: mix(0.88 - wind * 0.35, 1.58, snap),
        shoulderRoll: mix(0.16, 0.04, snap),
        shoulderYaw: mix(0.16, -0.05, snap),
        elbowBend: mix(1.62 + wind * 0.35, 0.08, snap),
        forearmRoll: snap * -1.3,
      },
      rLeg: { hipPitch: -0.26 - snap * 0.12, hipRoll: 0.08, kneeBend: 0.36 },
      lLeg: { hipPitch: 0.30 + snap * 0.18, hipRoll: 0.06, kneeBend: 0.28 + snap * 0.14 },
    };
  }

  // Right cross / haymaker / downward smash
  const coilYaw = heavy ? -0.82 : -0.58;
  const strikeYaw = heavy ? 0.78 : 0.62;
  const targetPitch = isDown ? 0.85 : heavy ? 1.62 : 1.56;
  const targetRoll = heavy ? 0.22 : 0.08;

  return {
    hipY: -0.06 - wind * 0.06 - snap * (heavy ? 0.10 : 0.05) + recoil * 0.04,
    hipPitch: 0.08 - wind * 0.12 + snap * (isDown ? 0.38 : heavy ? 0.28 : 0.18) - recoil * 0.12,
    torsoYaw: mix(-0.18, coilYaw, wind) * (1 - snap) + strikeYaw * snap,
    torsoPitch: 0.06 - wind * 0.08 + snap * (isDown ? 0.25 : 0.14),
    headYaw: -((mix(-0.18, coilYaw, wind) * (1 - snap) + strikeYaw * snap) * 0.72),
    headPitch: isDown ? 0.28 * snap : 0.02,
    expression: snap > 0.35 ? (heavy ? "grimace" : expression) : expression,
    sweat: heavy && wind > 0.3 ? wind : 0,
    rArm: {
      shoulderPitch: mix(0.45, -0.55 - (heavy ? 0.25 : 0), wind) * (1 - snap) + targetPitch * snap,
      shoulderRoll: mix(0.16, heavy ? 0.58 : 0.30, wind) * (1 - snap) + targetRoll * snap,
      shoulderYaw: snap * 0.12,
      elbowBend: mix(1.75, heavy ? 1.55 : 1.85, wind) * (1 - snap) + 0.06 * snap,
      forearmRoll: snap * 1.45, // classic boxing pronation twist!
    },
    lArm: {
      shoulderPitch: mix(0.95, 1.15, wind) * (1 - snap) + (-0.28) * snap,
      shoulderRoll: mix(0.18, 0.28, wind) * (1 - snap) + 0.38 * snap,
      shoulderYaw: mix(0.16, 0.22, wind) * (1 - snap),
      elbowBend: mix(1.5, 1.35, wind) * (1 - snap) + 1.85 * snap,
    },
    rLeg: {
      hipPitch: -0.25 - wind * 0.18 - snap * (heavy ? 0.28 : 0.15),
      hipRoll: 0.10,
      kneeBend: 0.34 + wind * 0.22 + snap * 0.12,
      anklePitch: snap * 0.32,
    },
    lLeg: {
      hipPitch: 0.26 + wind * 0.10 + snap * (heavy ? 0.34 : 0.22),
      hipRoll: 0.08,
      kneeBend: 0.24 + snap * (heavy ? 0.38 : 0.24),
      anklePitch: -0.05,
    },
  };
}

/**
 * Comedy signature pose: Fred's cursed right arm involuntarily coils back while his left hand
 * grabs his own right forearm trying desperately to pull it back — and loses!
 */
export function poseFightArm(t: number, struggle = 1): ArticulatedPose {
  const shake = Math.sin(t * 36) * 0.07 * struggle;
  const tug = Math.sin(t * 9.5) * 0.12 * struggle;
  return {
    hipY: -0.10,
    hipPitch: -0.14 - tug * 0.25, // leaning back trying to hold his arm
    torsoYaw: -0.45 + shake,
    torsoPitch: -0.06,
    headYaw: 0.38,                 // looking straight at his own mutinous right fist!
    headPitch: 0.12,
    expression: "panicked",
    sweat: 1,
    rArm: {
      shoulderPitch: -0.35 + shake * 1.4,
      shoulderRoll: 0.38 + tug * 0.4,
      elbowBend: 1.48 + shake,
      forearmRoll: 0.3,
    },
    lArm: {
      // Left hand reaches across torso (+X -> -X) to clasp his own mutinous right forearm!
      shoulderPitch: 0.92 + tug * 0.35,
      shoulderRoll: -0.42,
      shoulderYaw: -0.95, // negative yaw swings left arm (+X) INWARD across chest toward right arm (-X)!
      elbowBend: 1.42 - tug * 0.28,
      forearmRoll: -0.45,
    },
    rLeg: { hipPitch: -0.32, hipRoll: 0.12, kneeBend: 0.48 },
    lLeg: { hipPitch: 0.36, hipRoll: 0.12, kneeBend: 0.42 },
  };
}

/**
 * Full-stride articulated panic sprint (high bent knees, pumping elbows, forward lean,
 * optional glance back over shoulder + twitching involuntary right arm!).
 */
export function posePanicSprint(
  stridePhase: number,
  opts?: { glanceBack?: number; armTwitch?: number; clutchArm?: boolean },
): ArticulatedPose {
  const s = Math.sin(stridePhase);
  const c = Math.cos(stridePhase);
  const glance = opts?.glanceBack ?? 0;
  const twitch = opts?.armTwitch ?? 0;
  const clutch = opts?.clutchArm ?? false;

  // High knee drive when leg swings forward, crisp heel kick when swinging back
  const lHip = s * 0.88;
  const rHip = -s * 0.88;
  const lKnee = clamp(0.28 + Math.max(0, -c) * 1.18 + Math.max(0, -s) * 0.35, 0.12, 1.55);
  const rKnee = clamp(0.28 + Math.max(0, c) * 1.18 + Math.max(0, s) * 0.35, 0.12, 1.55);
  const bob = Math.abs(c) * 0.11 - 0.05;

  const rArmNormal: ArmRig = {
    shoulderPitch: s * 0.85 - twitch * 0.65,
    shoulderRoll: 0.16 + twitch * 0.25,
    elbowBend: 1.58 - twitch * 0.2,
  };
  const lArmNormal: ArmRig = {
    shoulderPitch: -s * 0.85,
    shoulderRoll: 0.16,
    elbowBend: 1.58,
  };

  return {
    hipY: bob,
    hipPitch: 0.32, // classic fast forward sprint lean
    torsoYaw: -s * 0.22 - twitch * 0.28,
    torsoPitch: 0.08,
    headYaw: glance * 1.05 + s * 0.08,
    headPitch: -0.18, // keeps eyes up ahead while leaning forward
    expression: "panicked",
    sweat: 0.95,
    rArm: clutch
      ? { shoulderPitch: 0.35 - twitch * 0.6, shoulderRoll: 0.22, shoulderYaw: 0.35, elbowBend: 1.75 }
      : rArmNormal,
    lArm: clutch
      ? { shoulderPitch: 0.68, shoulderRoll: -0.25, shoulderYaw: 0.72, elbowBend: 1.55 }
      : lArmNormal,
    rLeg: { hipPitch: rHip, hipRoll: 0.05, kneeBend: rKnee, anklePitch: Math.max(0, -s) * 0.35 },
    lLeg: { hipPitch: lHip, hipRoll: 0.05, kneeBend: lKnee, anklePitch: Math.max(0, s) * 0.35 },
  };
}

/** Newton's Third Law equal-and-opposite aerial recoil tumble! */
export function poseRecoilFlight(t: number): ArticulatedPose {
  const flail = Math.sin(t * 14);
  const flail2 = Math.cos(t * 12);
  return {
    hipY: 0.0,
    hipPitch: -0.62 + Math.sin(t * 5) * 0.18, // blown backward!
    hipRoll: Math.sin(t * 7) * 0.16,
    torsoYaw: Math.sin(t * 6) * 0.35,
    torsoPitch: -0.18,
    headYaw: Math.sin(t * 8) * 0.25,
    headPitch: 0.12,
    expression: "panicked",
    sweat: 1,
    rArm: { shoulderPitch: 1.45 + flail * 0.35, shoulderRoll: 0.65, elbowBend: 0.55 + Math.abs(flail) * 0.45 },
    lArm: { shoulderPitch: 1.35 - flail * 0.35, shoulderRoll: 0.68, elbowBend: 0.65 + Math.abs(flail2) * 0.45 },
    rLeg: { hipPitch: 0.55 + flail2 * 0.42, hipRoll: 0.14, kneeBend: 0.85 + flail * 0.35 },
    lLeg: { hipPitch: 0.48 - flail2 * 0.42, hipRoll: 0.14, kneeBend: 0.90 - flail * 0.35 },
  };
}

/** Heels dug in, skidding backward to a stop in smoking sneakers! */
export function poseSkidLand(intensity = 1): ArticulatedPose {
  return {
    hipY: -0.18 * intensity,
    hipPitch: -0.26 * intensity,
    torsoYaw: 0.14,
    torsoPitch: -0.08,
    headYaw: -0.12,
    headPitch: 0.16,
    expression: "grimace",
    sweat: 0.8,
    rArm: { shoulderPitch: 0.72, shoulderRoll: 0.55, elbowBend: 0.65 },
    lArm: { shoulderPitch: 0.65, shoulderRoll: 0.58, elbowBend: 0.72 },
    rLeg: { hipPitch: 0.52, hipRoll: 0.12, kneeBend: 0.52, anklePitch: -0.35 },
    lLeg: { hipPitch: 0.38, hipRoll: 0.12, kneeBend: 0.64, anklePitch: -0.30 },
  };
}

/** Zero-G orbital stance floating above Earth before cosmic strikes (#24-#32). */
export function poseSpaceBrace(t: number, charge = 0): ArticulatedPose {
  const drift = Math.sin(t * 2.1) * 0.08;
  return {
    hipY: drift,
    hipPitch: 0.16 - charge * 0.18,
    torsoYaw: -0.15 - charge * 0.65,
    torsoPitch: 0.06,
    headYaw: 0.12 + charge * 0.45,
    headPitch: 0.10,
    expression: charge > 0.3 ? "grimace" : "panicked",
    rArm: {
      shoulderPitch: 0.35 - charge * 0.85,
      shoulderRoll: 0.28 + charge * 0.35,
      elbowBend: 1.15 + charge * 0.45,
    },
    lArm: {
      shoulderPitch: 0.92 + Math.sin(t * 2.6) * 0.12,
      shoulderRoll: 0.42,
      elbowBend: 0.85,
    },
    rLeg: { hipPitch: -0.18 + Math.sin(t * 2.2) * 0.14, hipRoll: 0.12, kneeBend: 0.72 },
    lLeg: { hipPitch: 0.14 + Math.cos(t * 1.9) * 0.14, hipRoll: 0.10, kneeBend: 0.58 },
  };
}

/** Reusable articulated blocky arm (shoulder -> upper arm -> elbow hinge -> forearm -> fist). */
const ArticulatedArm: React.FC<{
  side: "right" | "left";
  rig: ArmRig;
  wraps: boolean;
  fistGlow: number;
  fistGlowColor: string;
}> = ({ side, rig, wraps, fistGlow, fistGlowColor }) => {
  const s = side === "left" ? 1 : -1; // +X = left, -X = right when facing +Z
  const glowActive = side === "right" && fistGlow > 0.02;

  return (
    <group
      position={[s * 0.33, 0.54, 0]}
      rotation={new THREE.Euler(-rig.shoulderPitch, s * (rig.shoulderYaw ?? 0), s * rig.shoulderRoll, "YXZ")}
    >
      {/* Shoulder cap + polo sleeve */}
      <mesh position={[0, -0.02, 0]} castShadow receiveShadow material={flatMat(SLEEVE)}>
        <boxGeometry args={[0.185, 0.11, 0.195]} />
      </mesh>
      <mesh position={[0, -0.13, 0]} castShadow receiveShadow material={flatMat(SLEEVE)}>
        <boxGeometry args={[0.18, 0.18, 0.19]} />
      </mesh>
      {/* Sleeve hem trim */}
      <mesh position={[0, -0.22, 0]} material={flatMat("#166487")}>
        <boxGeometry args={[0.186, 0.026, 0.196]} />
      </mesh>
      {/* Upper skin bicep */}
      <mesh position={[0, -0.255, 0]} castShadow receiveShadow material={flatMat(SKIN)}>
        <boxGeometry args={[0.155, 0.09, 0.16]} />
      </mesh>
      {/* Overlapping blocky elbow cap (eliminates joint gap up to 135 deg bend!) */}
      <mesh position={[0, -0.285, 0]} castShadow material={flatMat(SKIN_SHADE)}>
        <boxGeometry args={[0.152, 0.095, 0.158]} />
      </mesh>

      {/* ELBOW PIVOT */}
      <group position={[0, -0.285, 0]} rotation={[-rig.elbowBend, rig.forearmRoll ?? 0, 0]}>
        {/* Forearm */}
        <mesh position={[0, -0.135, 0]} castShadow receiveShadow material={flatMat(SKIN)}>
          <boxGeometry args={[0.145, 0.25, 0.15]} />
        </mesh>

        {/* Left wristwatch (iconic Awkward Scale glowing cyan face!) */}
        {side === "left" && (
          <group position={[0, -0.215, 0]}>
            <mesh castShadow material={flatMat(WATCH_BAND)}>
              <boxGeometry args={[0.162, 0.055, 0.168]} />
            </mesh>
            <mesh position={[0, 0, 0.088]}>
              <boxGeometry args={[0.082, 0.044, 0.014]} />
              <meshBasicMaterial color="#7fe9ff" toneMapped={false} />
            </mesh>
          </group>
        )}

        {/* Red boxing hand-wraps on lower wrist + knuckles (shredded at Mach 2.4!) */}
        {wraps && (
          <group>
            <mesh position={[0, -0.225, 0]} castShadow material={flatMat(WRAP_RED)}>
              <boxGeometry args={[0.158, 0.075, 0.164]} />
            </mesh>
            <mesh position={[0, -0.185, 0]} material={flatMat(WRAP_TRIM)}>
              <boxGeometry args={[0.16, 0.022, 0.166]} />
            </mesh>
          </group>
        )}

        {/* CLENCHED BLOCKY FIST + THUMB + KNUCKLE RIDGE */}
        <group position={[0, -0.295, 0]}>
          <mesh castShadow receiveShadow material={flatMat(wraps ? WRAP_RED : SKIN)}>
            <boxGeometry args={[0.155, 0.135, 0.165]} />
          </mesh>
          {/* Knuckle ridge strip */}
          <mesh position={[0, -0.058, 0.025]} castShadow material={flatMat(wraps ? WRAP_TRIM : SKIN_SHADE)}>
            <boxGeometry args={[0.158, 0.036, 0.12]} />
          </mesh>
          {/* Curled blocky thumb on inner side */}
          <mesh position={[-s * 0.078, -0.01, 0.055]} castShadow material={flatMat(wraps ? WRAP_RED : SKIN_SHADE)}>
            <boxGeometry args={[0.048, 0.072, 0.078]} />
          </mesh>

          {/* Sleek energy-ring & kinetic spark aura around right fist (keeps crisp blocky fist silhouette!) */}
          {glowActive && (
            <group>
              <mesh rotation={[Math.PI / 2, 0, 0]} scale={0.14 + fistGlow * 0.14} userData={{ noAO: true }}>
                <ringGeometry args={[0.72, 1.0, 12]} />
                <meshBasicMaterial
                  color={fistGlowColor}
                  transparent
                  opacity={Math.min(0.85, 0.25 + fistGlow * 0.6)}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                  blending={THREE.AdditiveBlending}
                  toneMapped={false}
                />
              </mesh>
              <mesh rotation={[0, Math.PI / 4, Math.PI / 3]} scale={0.13 + fistGlow * 0.12} userData={{ noAO: true }}>
                <ringGeometry args={[0.78, 1.0, 10]} />
                <meshBasicMaterial
                  color="#ffffff"
                  transparent
                  opacity={Math.min(0.65, fistGlow * 0.58)}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                  blending={THREE.AdditiveBlending}
                  toneMapped={false}
                />
              </mesh>
              {/* Subtle tight knuckle highlight box */}
              <mesh scale={1.08 + fistGlow * 0.08} userData={{ noAO: true }}>
                <boxGeometry args={[0.16, 0.14, 0.17]} />
                <meshBasicMaterial
                  color={fistGlowColor}
                  transparent
                  opacity={Math.min(0.32, fistGlow * 0.30)}
                  depthWrite={false}
                  blending={THREE.AdditiveBlending}
                  toneMapped={false}
                />
              </mesh>
            </group>
          )}
        </group>
      </group>
    </group>
  );
};

/** Reusable articulated blocky leg (hip -> thigh -> knee cap & pivot -> shin -> sneaker). */
const ArticulatedLeg: React.FC<{ side: "right" | "left"; rig: LegRig }> = ({ side, rig }) => {
  const s = side === "left" ? 1 : -1;
  return (
    <group
      position={[s * 0.125, 0, 0]}
      rotation={new THREE.Euler(-rig.hipPitch, 0, s * (rig.hipRoll ?? 0), "YXZ")}
    >
      {/* Thigh */}
      <mesh position={[0, -0.19, 0]} castShadow receiveShadow material={flatMat(PANTS)}>
        <boxGeometry args={[0.20, 0.39, 0.215]} />
      </mesh>
      {/* Overlapping blocky knee cap (prevents gap during high-knee sprint!) */}
      <mesh position={[0, -0.39, 0]} castShadow material={flatMat(KNEE_SHADE)}>
        <boxGeometry args={[0.198, 0.11, 0.212]} />
      </mesh>

      {/* KNEE PIVOT (positive X rotation bends shin backward toward -Z!) */}
      <group position={[0, -0.39, 0]} rotation={[rig.kneeBend, 0, 0]}>
        {/* Lower shin trouser */}
        <mesh position={[0, -0.165, 0]} castShadow receiveShadow material={flatMat(PANTS)}>
          <boxGeometry args={[0.19, 0.31, 0.20]} />
        </mesh>
        {/* Rolled denim cuff */}
        <mesh position={[0, -0.31, 0]} material={flatMat(KNEE_SHADE)}>
          <boxGeometry args={[0.196, 0.036, 0.206]} />
        </mesh>

        {/* ANKLE + SNEAKER */}
        <group position={[0, -0.35, 0]} rotation={[rig.anklePitch ?? 0, 0, 0]}>
          {/* Sneaker upper */}
          <mesh position={[0, -0.025, 0.035]} castShadow receiveShadow material={surfaceMat(BOOT, "paint")}>
            <boxGeometry args={[0.20, 0.11, 0.285]} />
          </mesh>
          {/* Crisp cyan side stripe + white toe cap & laces */}
          <mesh position={[s * 0.102, -0.025, 0.035]} material={surfaceMat(SHIRT, "paint")}>
            <boxGeometry args={[0.01, 0.036, 0.16]} />
          </mesh>
          <mesh position={[0, 0.032, 0.075]} material={surfaceMat(SOLE, "matte")}>
            <boxGeometry args={[0.12, 0.018, 0.10]} />
          </mesh>
          {/* White rubber sole */}
          <mesh position={[0, -0.088, 0.035]} castShadow receiveShadow material={surfaceMat(SOLE, "paint")}>
            <boxGeometry args={[0.21, 0.036, 0.295]} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

export const ArticulatedFred: React.FC<ArticulatedFredProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  pose,
  t = 0,
  wraps = true,
  fistGlow = 0,
  fistGlowColor = "#7fe9ff",
  hideHead = false,
}) => {
  const exp = pose.expression;
  const sweat = pose.sweat ?? 0;

  // Expressive blocky brow / eye / mouth geometry
  const browTilt = exp === "focused" || exp === "grimace" ? 0.28 : exp === "panicked" || exp === "surprised" ? -0.24 : 0;
  const browY = exp === "panicked" || exp === "surprised" ? 0.095 : 0.076;
  const eyeScaleY = exp === "panicked" ? 1.38 : exp === "surprised" ? 1.25 : exp === "grimace" ? 0.65 : 1.0;
  const pupilSize = exp === "panicked" ? 0.028 : 0.042;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* ROOT PELVIS (y = 0.82 standing) */}
      <group position={[0, 0.82 + pose.hipY, 0]} rotation={[pose.hipPitch, 0, pose.hipRoll ?? 0]}>
        {/* Pelvis / denim waist bridge (keeps torso-to-leg seam clean at all twist angles) */}
        <mesh position={[0, -0.01, 0]} castShadow receiveShadow material={flatMat(PANTS)}>
          <boxGeometry args={[0.45, 0.12, 0.245]} />
        </mesh>

        {/* ARTICULATED LEGS */}
        <ArticulatedLeg side="right" rig={pose.rLeg} />
        <ArticulatedLeg side="left" rig={pose.lLeg} />

        {/* WAIST / TORSO TWIST PIVOT */}
        <group position={[0, 0.04, 0]} rotation={[pose.torsoPitch, pose.torsoYaw, 0]}>
          {/* Belt + silver buckle */}
          <mesh position={[0, 0.015, 0]} castShadow material={surfaceMat(BELT, "matte")}>
            <boxGeometry args={[0.47, 0.055, 0.258]} />
          </mesh>
          <mesh position={[0, 0.015, 0.132]} material={surfaceMat("#cbd5e1", "metal")}>
            <boxGeometry args={[0.075, 0.045, 0.016]} />
          </mesh>

          {/* Torso sky-blue polo */}
          <mesh position={[0, 0.32, 0]} castShadow receiveShadow material={flatMat(SHIRT)}>
            <boxGeometry args={[0.47, 0.58, 0.25]} />
          </mesh>
          {/* Crisp white polo collar + button placket + chest pocket */}
          <mesh position={[0, 0.60, 0.005]} castShadow material={flatMat(COLLAR)}>
            <boxGeometry args={[0.28, 0.07, 0.268]} />
          </mesh>
          <mesh position={[0, 0.50, 0.128]} material={flatMat(SLEEVE)}>
            <boxGeometry args={[0.065, 0.17, 0.012]} />
          </mesh>
          {[0.53, 0.45].map((by) => (
            <mesh key={by} position={[0, by, 0.136]} material={flatMat(COLLAR)}>
              <boxGeometry args={[0.022, 0.022, 0.008]} />
            </mesh>
          ))}
          <mesh position={[0.135, 0.43, 0.128]} material={flatMat(SLEEVE)}>
            <boxGeometry args={[0.10, 0.10, 0.01]} />
          </mesh>

          {/* ARTICULATED ARMS */}
          <ArticulatedArm
            side="right"
            rig={pose.rArm}
            wraps={wraps}
            fistGlow={fistGlow}
            fistGlowColor={fistGlowColor}
          />
          <ArticulatedArm
            side="left"
            rig={pose.lArm}
            wraps={wraps}
            fistGlow={0}
            fistGlowColor={fistGlowColor}
          />

          {/* NECK + EXPRESSIVE BLOCKY HEAD + CAP */}
          <group position={[0, 0.64, 0]} rotation={[pose.headPitch, pose.headYaw, 0]} visible={!hideHead}>
            {/* Neck */}
            <mesh position={[0, 0.03, 0]} castShadow material={flatMat(SKIN_SHADE)}>
              <boxGeometry args={[0.14, 0.09, 0.14]} />
            </mesh>

            {/* Head cube */}
            <group position={[0, 0.22, 0]}>
              <mesh castShadow receiveShadow material={flatMat(SKIN)}>
                <boxGeometry args={[0.34, 0.34, 0.34]} />
              </mesh>
              {/* Ears + subtle nose */}
              {[-1, 1].map((s) => (
                <mesh key={s} position={[s * 0.175, -0.01, 0]} material={flatMat(SKIN_SHADE)}>
                  <boxGeometry args={[0.026, 0.085, 0.06]} />
                </mesh>
              ))}
              <mesh position={[0, -0.015, 0.175]} material={flatMat(SKIN_SHADE)}>
                <boxGeometry args={[0.042, 0.055, 0.025]} />
              </mesh>

              {/* Hair back & sideburns */}
              <mesh position={[0, 0.02, -0.155]} castShadow material={flatMat(HAIR)}>
                <boxGeometry args={[0.352, 0.24, 0.06]} />
              </mesh>
              {[-1, 1].map((s) => (
                <mesh key={`sb${s}`} position={[s * 0.165, 0.04, -0.05]} material={flatMat(HAIR)}>
                  <boxGeometry args={[0.028, 0.13, 0.18]} />
                </mesh>
              ))}

              {/* Signature Awkward Scale baseball cap (visor facing +Z!) */}
              <mesh position={[0, 0.145, -0.005]} castShadow material={surfaceMat(CAP_MAIN, "paint")}>
                <boxGeometry args={[0.375, 0.125, 0.375]} />
              </mesh>
              <mesh position={[0, 0.095, 0.23]} castShadow material={surfaceMat(CAP_BRIM, "paint")}>
                <boxGeometry args={[0.355, 0.038, 0.20]} />
              </mesh>
              <mesh position={[0, 0.215, 0]} material={flatMat(CAP_BRIM)}>
                <boxGeometry args={[0.065, 0.025, 0.065]} />
              </mesh>

              {/* Expressive blocky eyes & eyebrows (facing +Z) */}
              {[-1, 1].map((s) => (
                <group key={`eye${s}`}>
                  {/* White sclera */}
                  <mesh position={[s * 0.075, 0.02, 0.172]} scale={[1, eyeScaleY, 1]} material={flatMat("#ffffff")}>
                    <boxGeometry args={[0.068, 0.058, 0.012]} />
                  </mesh>
                  {/* Dark pupil */}
                  <mesh position={[s * 0.075, 0.018, 0.179]} material={flatMat(PAL.black)}>
                    <boxGeometry args={[pupilSize, pupilSize, 0.012]} />
                  </mesh>
                  {/* Eyebrow */}
                  <mesh
                    position={[s * 0.078, browY, 0.178]}
                    rotation={[0, 0, -s * browTilt]}
                    material={flatMat(HAIR)}
                  >
                    <boxGeometry args={[0.082, 0.022, 0.016]} />
                  </mesh>
                </group>
              ))}

              {/* Expressive blocky mouth */}
              {exp === "panicked" ? (
                <group position={[0, -0.088, 0.173]}>
                  <mesh material={flatMat("#2c1414")}>
                    <boxGeometry args={[0.115, 0.072, 0.014]} />
                  </mesh>
                  <mesh position={[0, 0.022, 0.005]} material={flatMat("#ffffff")}>
                    <boxGeometry args={[0.092, 0.018, 0.01]} />
                  </mesh>
                </group>
              ) : exp === "grimace" ? (
                <mesh position={[0, -0.082, 0.174]} material={flatMat("#ffffff")}>
                  <boxGeometry args={[0.125, 0.042, 0.014]} />
                </mesh>
              ) : exp === "surprised" ? (
                <mesh position={[0, -0.086, 0.174]} material={flatMat("#2c1414")}>
                  <boxGeometry args={[0.058, 0.058, 0.014]} />
                </mesh>
              ) : (
                <mesh position={[0, -0.082, 0.174]} material={flatMat("#8c563c")}>
                  <boxGeometry args={[0.082, 0.018, 0.012]} />
                </mesh>
              )}

              {/* Animated panic sweat drop cubes */}
              {sweat > 0.15 && [0, 1].map((i) => {
                const cy = ((t * 2.4 + i * 0.5) % 1);
                return (
                  <mesh
                    key={`sw${i}`}
                    position={[i === 0 ? 0.215 : -0.215, 0.08 - cy * 0.18, 0.12]}
                    scale={sweat * (1 - cy * 0.45)}
                    userData={{ noAO: true }}
                  >
                    <boxGeometry args={[0.032, 0.052, 0.032]} />
                    <meshBasicMaterial color="#7fe9ff" toneMapped={false} />
                  </mesh>
                );
              })}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
