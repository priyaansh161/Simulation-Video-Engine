// AWKWARD SCALE 10 · ACT 2 (Engine v5.4 — Foot-Locked Sprints, Real Waving/Flinching NPCs, Road-Aligned BEST Bus & Fast Recoil Launch!):
//   - Zero treadmill foot-sliding: every sprint/walk uses exact distance-locked stridePhase (`dist * 2.24`) at real ~5.4 m/s speed;
//     when Fred stops to fight his arm, his feet plant firmly on the asphalt!
//   - Expressive animated NPCs: chai-stall friend WAVES BIG overhead -> flinches & sprints behind awning on #4;
//     Police Cruiser blocks southbound asphalt lane with flashing strobes; Sergeant steps out gesturing animated HALT -> flinches & staggers on #5;
//     commuters turn, film on glowing smartphones, flinch, and sprint clear!
//   - Road-aligned 11-ton BEST Bus: visibly DRIVES north up the proper northbound asphalt lane (`x = +2.8`, zero sidewalk overlap!)
//     and brakes in front of Fred -> Punch #7 (Tier 1 Impact Frame) heaves bus airborne & launches Fred FAST (`28 m/s`) straight down
//     the wide-open skyscraper canyon centerline (`x = 0`, 16 m clear of every building -> ZERO clipping!) with aerodynamic speed streaks!
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../../three/AimedCamera";
import { PostFX } from "../../three/PostFX";
import { WORLD_MOODS, WorldLightingRig, lerpWorldMood } from "../../three/WorldMood";
import { surfaceMat } from "../../three/Flat";
import { ArchitecturalTower, CinematicCity } from "../../worlds/CinematicCity";
import {
  CROWD_LOOKS,
  NpcActor,
  type NpcBehavior,
  PoliceCruiser,
  RESPONDER_LOOKS,
  SurveillanceDrone,
  moveBetween,
  npcFace,
} from "../../three/NpcDirector";
import { PlazaBillboard, SmartphoneScreen } from "../../three/DiegeticScreen";
import {
  ArticulatedFred,
  blendPose,
  poseBoxingGuard,
  poseFightArm,
  posePanicSprint,
  posePunch,
  poseRecoilFlight,
  poseSkidLand,
  fredEye,
  type ArticulatedPose,
} from "../../three/ArticulatedFred";
import { PunchShockwave } from "../../three/ShockwaveFX";
import { ImpactFrameWrapper, type ImpactFrameSpec } from "../../kit/ImpactFrame";
import { at } from "../../lib/voice";
import type { V3 } from "../../physics/sim";
import { ACT2_SEQ, VO_TRACKS, linePlacement, shotOf } from "./data";
import { GymV010 } from "./GymV010";
import { GYM_ORIGIN } from "./Act1";
import {
  DestructibleBestBus,
  DestructibleLamppost,
  DestructibleSedan,
  DestructibleTree,
  ReactiveGlassBurst,
  ReactiveStreetLamp,
  ReactiveTrafficSignal,
} from "./PropsV010";
import { V010Hud } from "./Hud";
import { V010MusicBed, V010Sfx, V010Voice, type V010Cue } from "./VoiceTrack";

export const ACT2_DURATION = ACT2_SEQ.duration;

const S_WAVE   = shotOf(ACT2_SEQ.shots, "friend_wave");
const S_P4     = shotOf(ACT2_SEQ.shots, "p4_tree");
const S_POLICE = shotOf(ACT2_SEQ.shots, "police_stop");
const S_P5     = shotOf(ACT2_SEQ.shots, "p5_lamp");
const S_P6     = shotOf(ACT2_SEQ.shots, "p6_sedan");
const S_P7_PRE = shotOf(ACT2_SEQ.shots, "p7_setup");
const S_P7     = shotOf(ACT2_SEQ.shots, "p7_bus");

const L12 = linePlacement(ACT2_SEQ.lines, "L012");
const L15 = linePlacement(ACT2_SEQ.lines, "L015");
const L18 = linePlacement(ACT2_SEQ.lines, "L018");
const L20 = linePlacement(ACT2_SEQ.lines, "L020");
const L21 = linePlacement(ACT2_SEQ.lines, "L021");

// Exact word-synced punch contact timestamps!
const HIT4    = L12.start + at(VO_TRACKS.L012, "four");      // ~11.54 s
const HIT5    = L15.start + at(VO_TRACKS.L015, "five");      // ~46.80 s
const HIT6    = L18.start + at(VO_TRACKS.L018, "six");       // ~76.71 s
const HIT7    = L20.start + at(VO_TRACKS.L020, "seven");     // ~96.86 s
const LAUNCH7 = L21.start + at(VO_TRACKS.L021, "launches");  // ~107.13 s
const PHONES_AT = linePlacement(ACT2_SEQ.lines, "L014").start;  // "Commuters freeze and pull out their phones"
const DRONE_AT  = linePlacement(ACT2_SEQ.lines, "L017").start + at(VO_TRACKS.L017, "drone");

// v2: punch 7 plays in slow motion while L021 describes it. ONE warped clock drives the bus, Fred and the
// shockwave, so they stay physically in step (recoil starts at the hit, not 10 s later).
const SLOW_A = HIT7 + 0.12;
const SLOW_B = LAUNCH7 - 0.7;
const SLOW_RATE = 0.05;
const RAMP = 0.6;
function k7Warp(t: number): number {
  const k = t - HIT7;
  if (t < SLOW_A) return k;
  const a = SLOW_A - HIT7;
  if (t < SLOW_B) return a + (t - SLOW_A) * SLOW_RATE;
  const b = a + (SLOW_B - SLOW_A) * SLOW_RATE;
  const r = Math.min(t - SLOW_B, RAMP);
  const ramped = r * SLOW_RATE + (r * r / (2 * RAMP)) * (1 - SLOW_RATE);
  return b + ramped + Math.max(0, t - SLOW_B - RAMP);
}
// GTA-style push from 3rd person into Fred's head, then POV for the rest of the act.
const PUSH_A = LAUNCH7;
const PUSH_B = LAUNCH7 + 2.6;

/** v2 recoil flight after punch 7 (world seconds since the hit): arc over the rooftops (peak ~73 m),
 *  then skipping bounces down the avenue. Ends near z = -330, where Act 3 picks up. */
function recoilFlight(kw: number): { dz: number; y: number; bounce: number } {
  const g = 9.81;
  let vh = 26, vup = 38, t = Math.max(0, kw), dz = 0;
  for (let b = 0; b < 6; b++) {
    const tl = (2 * vup) / g;
    if (t <= tl) return { dz: dz + vh * t, y: vup * t - 0.5 * g * t * t, bounce: b };
    t -= tl; dz += vh * tl; vup *= 0.55; vh *= 0.8;
  }
  return { dz: dz + vh * t, y: 0, bounce: 6 };
}

// Properly spaced, curb/lane-accurate street targets along the 16.2 m-wide sunlit Mumbai avenue (-Z):
//   Road asphalt: x = -8.1 .. +8.1  |  Sidewalks: |x| = 8.1 .. 16.0  |  Building facades: |x| >= 16.0
const TREE_POS: V3  = [8.3, 0.13, -13.2];   // East sidewalk planter beside Raju Chai stall
const TREE_DIR: V3  = [0.85, 0, -0.53];      // v2: the top flies along the punch (Fred -> tree)
const LAMP_POS: V3  = [8.2, 0.13, -34.4];   // East curb steel streetlamp opposite Police Cruiser roadblock
const SEDAN_POS: V3 = [2.4, 0.0,  -49.2];   // Northbound road lane parked blue sedan (aligned along -Z!)
const BUS_LANE_X    = 2.8;                  // Clean center of northbound asphalt lane (spans x = 1.56..4.04 -> ZERO sidewalk overlap!)
const BUS_STOP_Z    = -31.8;                // Front bumper stops cleanly at z = -37.0 right in front of Fred!

const FRIEND_STREET_LOOK = {
  skin: "#c88f68",
  top: "#f4b932",
  bottom: "#2b3a55",
  shoe: "#2c3440",
  hair: "#1b1614",
  specs: true,
  watch: "#222",
};

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const smooth = (u: number) => {
  const c = clamp(u, 0, 1);
  return c * c * (3 - 2 * c);
};
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

// Deep multi-row flanking skyscraper canyon from z = -196 to -448 on BOTH sides of the open avenue (|x| >= 24.5 -> ZERO buildings on road, ZERO empty grey horizon!)
const FAR_CANYON_TOWERS = [-196, -224, -252, -280, -308, -336, -364, -392, -420, -448].flatMap((z, zi) =>
  [-1, 1].flatMap((side) =>
    [24.5, 48.0, 74.0].map((distX, ri) => ({
      x: side * distX,
      z: z + (ri === 1 ? -10 : ri === 2 ? 8 : 0),
      w: 16 + ri * 2,
      d: 18 + ri * 2,
      h: 32 + ((zi * 17 + ri * 13 + (side > 0 ? 7 : 0)) % 42),
      wall: ["#f0e4ce", "#e8b07d", "#8cc2eb", "#f4efe4", "#e38c76", "#a2d4b0"][(zi + ri + (side > 0 ? 1 : 0)) % 6],
      glass: (zi + ri + side) % 2 === 0,
      seed: `fc${zi}_${side}_${ri}`,
    })),
  ),
);

const ACT2_SFX: V010Cue[] = [
  { at: 0, file: "sfx/v005_mumbai_street.mp3", volume: 0.25, duration: ACT2_DURATION },
  { at: 0, file: "sfx/footsteps_run.mp3", volume: 0.48, duration: 3.4 },
  { at: 24.8, file: "sfx/footsteps_run.mp3", volume: 0.48, duration: 4.1 },
  { at: 82.0, file: "sfx/v005_mumbai_street.mp3", volume: 0.6, duration: 9.0 }, // bus pulling up: fills the quiet gap
  { at: 64.5, file: "sfx/footsteps_run.mp3", volume: 0.48, duration: 3.3 },
  { at: HIT4 - 0.04, file: "sfx/v002_wood_rip.mp3", volume: 1.15, duration: 2.8, punch: true },
  { at: S_POLICE.start - 0.5, file: "sfx/v010_police_siren_pass.mp3", volume: 0.72, duration: 4.2 },
  { at: HIT5 - 0.04, file: "sfx/sonic_boom.mp3", volume: 1.10, duration: 3.0, punch: true },
  { at: HIT5 + 0.04, file: "sfx/v002_near_miss_metal.mp3", volume: 1.00, duration: 2.6, punch: true },
  { at: HIT6 - 0.04, file: "sfx/v004_red_blast.mp3", volume: 1.05, duration: 3.2, punch: true },
  { at: HIT7 - 0.04, file: "sfx/v009_gravity_snap_impact.mp3", volume: 1.20, duration: 4.2, punch: true },
  { at: LAUNCH7 - 0.4, file: "sfx/wind_rush.mp3", volume: 0.65, duration: Math.max(2, ACT2_DURATION - LAUNCH7 + 0.4) },
];

export const V010Act2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Gradual Impact Frame Ladder: Punches #4-#6 have ZERO impact frames; Punch #7 (BEST Bus) debuts Tier 1 Low (0.38, 1 frame)!
  const impacts: ImpactFrameSpec[] = [
    { atFrame: Math.round(HIT7 * fps), intensity: 0.38, durationFrames: 1, cx: 0.52, cy: 0.50, seed: "act2p7" },
  ];

  const k4 = t - HIT4;
  const k5 = t - HIT5;
  const k6 = t - HIT6;
  const k7 = k7Warp(t);

  // ---- BUS DRIVES VISIBLY UP THE NORTHBOUND ROAD LANE (`x = +2.8`, `yaw = Math.PI/2` facing -Z!) ----
  const busDriveU = smooth((t - 82.0) / 9.2); // arrives visibly between 82.0 s -> 91.2 s and brakes hard!
  const busZ = lerp(14.0, BUS_STOP_Z, busDriveU);
  const busPos: V3 = [BUS_LANE_X, 0.0, busZ];

  // ---- FRED FOOT-LOCKED MOTION, RECOIL & ARTICULATED POSE ALONG MUMBAI AVENUE (-Z) ----
  // Every running segment ties `stridePhase = distTraveled * 2.24` at genuine ~5.4 m/s speed -> ZERO treadmill foot-sliding!
  let fredPos: V3 = [5.8, 0, 4.95];
  let fredYaw = Math.PI; // facing -Z north down the sunlit avenue
  let pose: ArticulatedPose = poseBoxingGuard(t, "panicked");
  let fistGlow = 0.22;
  let fistColor = "#ff5a6e";
  const wrapsOn = t < HIT5; // Red hand-wraps shred into embers on Punch #5 Mach 2.4!

  if (t < 3.4) {
    // Foot-locked sprint from Act 1 seam [5.8, 4.95] -> [6.2, -11.9] (16.85 m in 3.4 s = crisp 5.0 m/s decelerating smoothly!)
    const u = smooth(t / 3.4);
    const fx = lerp(5.8, 6.2, u);
    const fz = lerp(4.95, -11.9, u);
    const dist = Math.hypot(fx - 5.8, fz - 4.95);
    fredPos = [fx, 0, fz];
    const stopBlend = clamp((t - 2.95) / 0.45, 0, 1);
    pose = blendPose(posePanicSprint(dist * 2.24 + 58.3, { clutchArm: true }), poseSkidLand(0.7), stopBlend);
  } else if (t < HIT4 - 0.65) {
    // STOPPED beside chai stall & tree: waving friend back & wrestling glowing right arm (ZERO foot sliding!)
    fredPos = [6.2, 0, -11.9];
    fredYaw = Math.PI - 0.18;
    pose = blendPose(poseSkidLand(0.65), poseFightArm(t, 1), clamp((t - 3.4) / 0.45, 0, 1));
    fistGlow = 0.48 + Math.sin(t * 24) * 0.14;
  } else if (t < HIT4 + 1.45) {
    // PUNCH #4 (100 kJ Tree Snap) + 0.9 m body recoil jolt backward!
    const p = clamp((t - (HIT4 - 0.65)) / 1.45, 0, 1);
    const rec = k4 > 0 ? smooth(k4 / 0.35) * 0.9 : 0;
    fredPos = [6.2 - rec * 0.25, 0, -11.9 + rec];
    fredYaw = Math.PI - 0.35;
    pose = k4 > 0.65 ? poseBoxingGuard(t, "surprised") : posePunch(p, "haymaker", t < HIT4 ? "panicked" : "surprised");
    fistGlow = k4 < 0.4 ? 0.68 : 0.22;
  } else if (t < 24.8) {
    // Stunned pause watching friend bolt & commuters film -> arm begins twitching again before sprint!
    const stepBackU = smooth((t - 15.0) / 1.1);
    const zPos = lerp(-11.0, -10.1, stepBackU);
    fredPos = [5.95, 0, zPos];
    fredYaw = Math.PI - 0.12;
    const isStepping = t > 15.0 && t < 16.1;
    pose = t > 21.8
      ? poseFightArm(t, 0.95)
      : isStepping
        ? blendPose(poseBoxingGuard(t, "panicked"), posePanicSprint(stepBackU * 2.2, { clutchArm: true }), 0.45)
        : poseBoxingGuard(t, "panicked");
    fistGlow = t > 21.8 ? 0.45 + Math.sin(t * 26) * 0.14 : 0.18;
  } else if (t < 28.9) {
    // Foot-locked sprint north toward the police roadblock: [5.95, -10.1] -> [5.6, -33.1] (23.0 m in 4.1 s = true 5.6 m/s!)
    const u = smooth((t - 24.8) / 4.1);
    const fx = lerp(5.95, 5.6, u);
    const fz = lerp(-10.1, -33.1, u);
    const dist = Math.hypot(fx - 5.95, fz - (-10.1));
    fredPos = [fx, 0, fz];
    fredYaw = Math.PI;
    const brakeU = clamp((t - 28.45) / 0.45, 0, 1);
    pose = blendPose(posePanicSprint(dist * 2.24, { clutchArm: true, glanceBack: u < 0.25 ? 0.6 : 0 }), poseSkidLand(0.8), brakeU);
  } else if (t < HIT5 - 0.62) {
    // STOPPED facing Police Sergeant & Cruiser roadblock: frantically fighting mutinous right arm!
    fredPos = [5.6, 0, -33.1];
    fredYaw = Math.PI + 0.22;
    pose = blendPose(poseSkidLand(0.75), poseFightArm(t, 1), clamp((t - 28.9) / 0.45, 0, 1));
    fistGlow = 0.56 + Math.sin(t * 28) * 0.16;
  } else if (t < HIT5 + 2.4) {
    // PUNCH #5 (1 MJ, Mach 2.4 Lamppost) + sharp 3.0 m smoking-sneaker recoil skid backward!
    const p = clamp((t - (HIT5 - 0.62)) / 1.38, 0, 1);
    const skid = k5 > 0 ? smooth(k5 / 0.65) * 3.0 : 0;
    fredPos = [5.6, 0, -33.1 + skid];
    fredYaw = Math.PI - 0.38;
    pose = k5 > 0.52 ? poseSkidLand(clamp(1.25 - k5 * 0.35, 0.2, 1)) : posePunch(p, "haymaker", "grimace");
    fistGlow = k5 < 0.45 ? 0.88 : 0.2;
    fistColor = "#7fe9ff";
  } else if (t < 64.5) {
    // Stunned pause checking shredded bare knuckles as Police Drone descends overhead (ZERO foot sliding!)
    fredPos = [5.6, 0, -30.1];
    fredYaw = Math.PI + 0.15;
    pose = t > 61.5 ? poseFightArm(t, 0.9) : poseBoxingGuard(t, "panicked");
    fistGlow = t > 61.5 ? 0.52 + Math.sin(t * 26) * 0.15 : 0.20;
    fistColor = "#7fe9ff";
  } else if (t < 67.8) {
    // Foot-locked sprint dodging wide into the open road lane: [5.6, -30.1] -> [2.4, -46.1] (cleanly 0.95 m BEHIND sedan rear bumper at -47.05!)
    const u = smooth((t - 64.5) / 3.3);
    const fx = lerp(5.6, 2.4, u);
    const fz = lerp(-30.1, -46.1, u);
    const dist = Math.hypot(fx - 5.6, fz - (-30.1));
    fredPos = [fx, 0, fz];
    fredYaw = Math.PI + 0.18 * (1 - u);
    const brakeU = clamp((t - 67.35) / 0.45, 0, 1);
    pose = blendPose(posePanicSprint(dist * 2.24, { clutchArm: true }), poseSkidLand(0.8), brakeU);
    fistColor = "#7fe9ff";
  } else if (t < HIT6 - 0.62) {
    // STOPPED cleanly behind the parked blue sedan's rear bumper (z = -46.1 vs bumper at -47.05 -> ZERO clipping!)
    fredPos = [2.4, 0, -46.1];
    fredYaw = Math.PI;
    pose = blendPose(poseSkidLand(0.75), poseFightArm(t, 1), clamp((t - 67.8) / 0.45, 0, 1));
    fistGlow = 0.62 + Math.sin(t * 30) * 0.16;
    fistColor = "#7fe9ff";
  } else if (t < HIT6 + 2.6) {
    // PUNCH #6 (10 MJ Sedan) + hard 6.7 m smoking-sneaker recoil skid backward to z = -39.4!
    const p = clamp((t - (HIT6 - 0.62)) / 1.38, 0, 1);
    const skid = k6 > 0 ? smooth(k6 / 0.95) * 8.0 : 0;
    fredPos = [2.4, 0, -46.1 + skid];
    fredYaw = Math.PI;
    pose = k6 > 0.48 ? poseSkidLand(clamp(1.3 - k6 * 0.35, 0.25, 1)) : posePunch(p, "haymaker", "grimace");
    fistGlow = k6 < 0.5 ? 0.94 : 0.26;
    fistColor = "#7fe9ff";
  } else if (t < 89.2) {
    // Recovers from the 8 m skid -> hears the red BEST bus behind him & pivots to face +Z
    const turnU = smooth((t - 84.5) / 1.4);
    fredPos = [2.4, 0, -38.1];
    fredYaw = lerp(Math.PI, 0, turnU); // smoothly turns 180 deg to face the approaching red BEST bus (+Z)!
    pose = poseBoxingGuard(t, "panicked");
    fistGlow = 0.32;
    fistColor = "#7fe9ff";
  } else if (t < HIT7 - 0.65) {
    // Takes 2 quick foot-locked steps toward the braking bus headlights [2.4, -39.4] -> [2.75, -38.1], then fights glowing arm!
    const stepU = smooth((t - 89.2) / 0.9);
    const fx = lerp(2.4, 2.75, stepU);
    const fz = lerp(-38.1, -37.75, stepU);
    fredPos = [fx, 0, fz];
    fredYaw = 0; // facing +Z directly at the braking red BEST Bus front grille!
    pose = t < 90.1
      ? blendPose(poseBoxingGuard(t, "panicked"), posePanicSprint(stepU * 3.1, { clutchArm: true }), 0.55)
      : poseFightArm(t, 1);
    fistGlow = 0.72 + Math.sin(t * 32) * 0.18;
    fistColor = "#7fe9ff";
  } else if (k7 < 0.12) {
    // PUNCH #7 (100 MJ BEST RED BUS — TIER 1 IMPACT FRAME!) facing +Z straight into the bus grille!
    const p = clamp((t - (HIT7 - 0.65)) / 1.35, 0, 1);
    fredPos = [2.75, 0, -37.75];
    fredYaw = 0;
    pose = posePunch(p, "haymaker", "grimace");
    fistGlow = 1.0;
    fistColor = "#7fe9ff";
  } else {
    // v2 RECOIL: equal and opposite to the bus. Starts AT the hit (slow motion stretches it under L021).
    const fl = recoilFlight(k7 - 0.12);
    const rx = lerp(2.75, 0.0, smooth((k7 - 0.12) / 2.5)); // drifts to the avenue centreline
    fredPos = [rx, Math.max(0, fl.y), -37.75 - fl.dz];
    fredYaw = 0; // still facing the bus (+Z) while flying backward down -Z
    pose = blendPose(posePunch(0.75, "haymaker", "panicked"), poseRecoilFlight(t), clamp((k7 - 0.12) / 0.2, 0, 1));
    fistGlow = 0.42;
    fistColor = "#7fe9ff";
  }

  // ---- ACTIVE NPC CHOREOGRAPHY (Animated Waves, Halt Gestures, Flinches & Foot-Locked Sprints!) ----
  // 1. Waving Street Friend by Chai Stall [9.8, 0.13, -13.8]: WAVES BIG OVERHEAD -> FLINCHES -> SPRINTS behind awning!
  const friendStart: V3 = [9.9, 0.13, -10.6];
  const friendFlee = moveBetween(friendStart, [13.6, 0.13, -4.2], t, HIT4 + 0.55, HIT4 + 2.1);
  const friendPos: V3 = k4 >= 0.55 ? friendFlee.pos : friendStart;
  const friendYaw = k4 >= 0.55 && friendFlee.moving ? friendFlee.yaw : npcFace(friendPos, fredPos);
  const friendBeh: NpcBehavior =
    k4 >= 0 && k4 < 0.55
      ? "flinch"
      : friendFlee.moving
        ? "sprint"
        : k4 >= 0.55
          ? "backAway"
          : "wave"; // REAL animated overhead wave hello!

  // 2. Police Cruiser driving cleanly along southbound asphalt lane (-2.0, z=-64 -> -36.8, angled roadblock, ZERO sidewalk clipping!)
  const cruiserDrive = moveBetween([-2.6, 0, -64.0], [-1.8, 0, -36.8], t, S_POLICE.start - 1.2, S_POLICE.start + 2.0);
  const cruiserYaw = lerp(-Math.PI / 2, -Math.PI * 0.28, smooth((t - (S_POLICE.start + 0.8)) / 1.4));
  const cruiserRock =
    (k5 >= 0 && k5 < 1.2 ? Math.sin(k5 * 22) * Math.exp(-k5 * 3.5) * 0.14 : 0) +
    (k6 >= 0 && k6 < 1.4 ? Math.sin(k6 * 20) * Math.exp(-k6 * 3.0) * 0.18 : 0) +
    (k7 >= 0 && k7 < 1.8 ? Math.sin(k7 * 18) * Math.exp(-k7 * 2.4) * 0.24 : 0);

  // 3. Police Sergeant steps out facing Fred with animated HALT gesture -> FLINCHES & staggers back on #5 -> points straight UP on #7!
  const sgtStep = moveBetween([-0.8, 0, -35.6], [2.0, 0, -34.8], t, S_POLICE.start + 2.2, S_POLICE.start + 4.1);
  const sgtStagger = moveBetween([2.0, 0, -34.8], [-1.6, 0, -33.6], t, HIT5 + 0.52, HIT5 + 2.0);
  const sgtPos: V3 = t < S_POLICE.start + 2.2 ? [-0.8, 0, -35.6] : k5 >= 0.52 ? sgtStagger.pos : sgtStep.pos;
  const sgtYaw = sgtStep.moving ? sgtStep.yaw : npcFace(sgtPos, fredPos);
  const sgtBeh: NpcBehavior =
    t < S_POLICE.start + 2.2
      ? "idle"
      : k5 < 0
        ? sgtStep.moving
          ? "walk"
          : "halt" // REAL animated urgent STOP gesture!
        : k5 < 0.52
          ? "flinch"
          : k5 < 2.4
            ? "backAway"
            : k7 >= 0.4
              ? "point" // pointing straight up at airborne Fred!
              : "halt";

  // 4. Sidewalk bystanders flinching & sprinting away on Punch #6!
  const diveCrowd1 = moveBetween([10.2, 0.13, -47.8], [15.0, 0.13, -43.5], t, HIT6 + 0.45, HIT6 + 1.8);
  const diveCrowd2 = moveBetween([-10.0, 0.13, -44.2], [-14.8, 0.13, -40.5], t, HIT6 + 0.40, HIT6 + 1.8);

  // ---- v2 DIRECTOR CAMERA ----
  // Base shots (Antigravity's wide/medium coverage), then v2 overrides: contact inserts on every punch,
  // phone insert, drone-camera top-down, slow-motion wide, GTA push into Fred's head, POV.
  let camPos: V3;
  let camLook: V3;
  let fov = 48;
  let focusBlur = 0;
  let hideHead = false;
  // ---- MULTI-ANGLE DIRECTOR CAMERA (tracks every gesture, arrival, impact & explosive canyon flight!) ----

  if (t < S_P4.start + 1.0) {
    // Shot 1: Sweeping street angle framing Fred sprinting up + Friend WAVING BIG by chai stall & roadside tree!
    const u = smooth(t / Math.max(0.5, S_P4.start + 1.0));
    camPos = [1.2 + u * 0.8, 1.7, lerp(9.5, -5.8, u)];
    camLook = [lerp(6.4, 8.2, u), 1.45, lerp(-4.0, -13.2, u)];
    fov = 48;
  } else if (t < S_POLICE.start - 4.4) {
    // Shot 2: Hero 3/4 framing Punch #4 snapping the tree + waving friend flinching & bolting behind awning!
    const pull = smooth(k4 / 2.6);
    const drift = Math.max(0, k4 - 2.6); // v2: keep the camera moving through the aftermath (no frozen stretch)
    camPos = [1.8 - pull * 1.4 - drift * 0.4, 1.75 + pull * 0.5 + drift * 0.05, -7.2 + pull * 1.8 - drift * 0.45];
    camLook = [8.0, 1.55, -13.2 - pull * 2.2];
    fov = 50;
  } else if (t < S_POLICE.start + 1.6) {
    // Shot 2b: Dynamic tracking dolly running alongside Fred as he sprints north toward the flashing police cruiser!
    camPos = [fredPos[0] - 5.2, 1.8, fredPos[2] + 5.2];
    camLook = [fredPos[0] - 1.2, 1.35, fredPos[2] - 8.0];
    fov = 50;
  } else if (t < HIT5 - 1.6) {
    // Shot 3: Low cruiser-angle showing flashing PoliceCruiser roadblock + Sergeant stepping out gesturing HALT!
    const u = smooth((t - (S_POLICE.start + 1.6)) / Math.max(0.5, HIT5 - 1.6 - (S_POLICE.start + 1.6)));
    camPos = [-4.4 + u * 1.6, 1.6, -28.8 - u * 1.2];
    camLook = [3.6, 1.4, -34.0];
    fov = 46;
  } else if (t < S_P6.start - 1.6) {
    // Shot 4: Hero impact angle on Punch #5 (Mach 2.4 lamppost javelin, wraps shredding, shop glass bursting, Sergeant staggering!)
    const pull = smooth(k5 / 2.6);
    camPos = [0.2 - pull * 2.4, 1.7 + pull * 1.0, -28.0 + pull * 2.8];
    camLook = [4.8, 1.55, -34.2 - pull * 3.5];
    fov = 50;
  } else if (t < 68.4) {
    // Shot 4b: Dynamic sprint chase following Fred dodging into the open lane toward the blue sedan!
    camPos = [fredPos[0] - 5.0, 1.9, fredPos[2] + 5.8];
    camLook = [fredPos[0], 1.3, fredPos[2] - 7.5];
    fov = 50;
  } else if (t < 82.0) {
    // Shot 5: Wide dolly tracking Police Drone + Punch #6 cartwheeling blue sedan 45 m down the avenue + Fred's 8 m skid!
    const pull = smooth(k6 / 2.6);
    camPos = [-4.4 - pull * 2.2, 2.1 + pull * 1.5, -42.0 + pull * 5.2];
    camLook = [2.0, 1.5, -48.5 - pull * 8.0];
    fov = 52;
  } else if (t < HIT7 + 3.2) {
    // Shot 6: Hero road-level angle watching the red BEST Bus DRIVE UP the northbound asphalt lane, brake hard,
    // and take Punch #7 (Tier 1 Impact Frame + snapping traffic light + airborne bus!)
    const approachU = smooth((t - 82.0) / 10.0);
    const pull = smooth(k7 / 2.4);
    camPos = [lerp(-4.2, -3.6, approachU) - pull * 2.8, 1.95 + pull * 1.6, lerp(-44.5, -43.0, approachU) - pull * 3.2];
    camLook = [2.4, 1.85 + pull * 1.4, lerp(busPos[2] - 2.0, -34.5, approachU) + pull * 6.0];
    fov = 48 + pull * 6;
  } else if (t < LAUNCH7 + 2.2) {
    // Shot 7: Dramatic low ground-up cutaway past Sergeant & crowd whipping their heads STRAIGHT UP as Fred rockets overhead!
    camPos = [-1.2, 1.25, -31.5];
    camLook = [fredPos[0], fredPos[1] + 0.5, fredPos[2]];
    fov = 54;
  } else {
    // Shot 8 (FAST 28 m/s Aerial Spectacle Stretch): Thrilling high-speed chase sailing down the open skyscraper canyon centerline!
    camPos = [fredPos[0] + 5.8, fredPos[1] + 2.2, fredPos[2] - 9.2];
    camLook = [fredPos[0], fredPos[1] + 0.3, fredPos[2] + 6.0];
    fov = 58;
  }


  // Contact inserts: 0.4 s before to 0.22 s after each hit, low and close on the fist meeting the target.
  const contact = (h: number) => t >= h - 0.4 && t < h + 0.22;
  if (contact(HIT4)) {
    camPos = [9.4, 1.0, -12.1]; camLook = [7.7, 1.25, -12.8]; fov = 40; focusBlur = 0.35;
  } else if (contact(HIT5)) {
    camPos = [8.7, 0.95, -32.4]; camLook = [7.4, 1.25, -33.9]; fov = 40; focusBlur = 0.35;
  } else if (contact(HIT6)) {
    camPos = [4.3, 0.8, -45.8]; camLook = [2.4, 1.0, -47.0]; fov = 40; focusBlur = 0.35;
  } else if (t >= HIT7 - 0.4 && k7 < 0.22) {
    camPos = [4.7, 1.0, -39.6]; camLook = [2.8, 1.4, -37.2]; fov = 40; focusBlur = 0.35;
  }
  // Phone insert: over a commuter's shoulder, Fred far down the street on the screen side.
  if (t >= PHONES_AT - 0.1 && t < PHONES_AT + 2.9) {
    const u = smooth((t - PHONES_AT) / 2.9);
    camPos = [-10.9 + u * 0.15, 2.0, -15.35]; camLook = [5.8, 1.1, -12.3 + u * 0.3]; fov = 30; focusBlur = 0.25;
  }
  // Drone camera: straight down from the police drone — a clean map of the street.
  if (t >= DRONE_AT - 0.2 && t < DRONE_AT + 3.0) {
    const dy = lerp(14.5, 5.4, smooth((t - (S_P6.start - 0.5)) / 3.5));
    const dz = Math.min(-32, fredPos[2] + 4.5);
    camPos = [-3.6, dy - 0.35, dz]; camLook = [-3.4, 0, dz - 2.2]; fov = 70; focusBlur = 0;
  }
  // Slow-motion wide: bus heaves up, Fred lifts off backward, the street freezes.
  if (k7 >= 0.22 && t < PUSH_A) {
    const u = smooth((t - (HIT7 + 0.22)) / (PUSH_A - HIT7 - 0.22));
    camPos = [-7.6 + u * 1.6, 1.3 + u * 2.2, -45.5 + u * 1.2];
    camLook = [lerp(2.7, fredPos[0], u * 0.7), lerp(2.2, fredPos[1] + 1.0, u * 0.7), lerp(-35.5, fredPos[2], u * 0.7)];
    fov = 50; focusBlur = 0;
  }
  // POV + the push into it (POV is Fred's own eyes on his real body: owner rule).
  if (t >= PUSH_A) {
    const eye = fredEye(fredPos, [0, fredYaw, 0], pose);
    // steady view: Fred faces +Z while flying backward; look along +Z, tipped down to see the street (and his legs)
    const povLook: V3 = [eye.pos[0], eye.pos[1] - 3.4, eye.pos[2] + 10];
    if (t < PUSH_B) {
      const u = smooth((t - PUSH_A) / (PUSH_B - PUSH_A));
      const u2 = u * u;
      // start: behind his back (on the -Z side he is flying toward), up and to the right, looking at his head
      const start: V3 = [fredPos[0] + 1.9, fredPos[1] + 2.4, fredPos[2] - 4.6];
      // swing round behind the head, then straight in
      const mid: V3 = [eye.pos[0] + 0.15, eye.pos[1] + 0.35, eye.pos[2] - 1.1];
      camPos = u < 0.6
        ? [lerp(start[0], mid[0], u / 0.6), lerp(start[1], mid[1], u / 0.6), lerp(start[2], mid[2], u / 0.6)]
        : [lerp(mid[0], eye.pos[0], (u - 0.6) / 0.4), lerp(mid[1], eye.pos[1], (u - 0.6) / 0.4), lerp(mid[2], eye.pos[2], (u - 0.6) / 0.4)];
      const head: V3 = [eye.pos[0], eye.pos[1], eye.pos[2] - 0.12];
      camLook = [lerp(head[0], povLook[0], u2), lerp(head[1], povLook[1], u2), lerp(head[2], povLook[2], u2)];
      fov = lerp(50, 74, u2);
      hideHead = Math.hypot(camPos[0] - eye.pos[0], camPos[1] - eye.pos[1], camPos[2] - eye.pos[2]) < 0.5;
    } else {
      camPos = eye.pos; camLook = povLook; fov = 74; hideHead = true;
    }
    focusBlur = 0;
  }

  const mood =
    k7 >= 0
      ? lerpWorldMood(WORLD_MOODS.sunlitPop, WORLD_MOODS.goldenPop, clamp(k7 / 6.0, 0, 0.35))
      : WORLD_MOODS.sunlitPop;

  const hudPunch = t >= HIT7 ? 7 : t >= HIT6 ? 6 : t >= HIT5 ? 5 : t >= HIT4 ? 4 : 3;

  return (
    <AbsoluteFill style={{ backgroundColor: mood.fog }}>
      <V010Voice lines={ACT2_SEQ.lines} />
      <V010Sfx cues={ACT2_SFX} lines={ACT2_SEQ.lines} />
      <V010MusicBed src="music/v004_battle_tension.mp3" volume={0.058} />

      <ImpactFrameWrapper frame={frame} impacts={impacts}>
        <ThreeCanvas
          width={1920}
          height={1080}
          shadows="percentage"
          dpr={1}
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <AimedCamera makeDefault position={camPos} look={camLook} fov={fov} near={t >= PUSH_A ? 0.04 : 0.12} far={1800} />
          <WorldLightingRig mood={mood} target={[fredPos[0], 1, fredPos[2]]} camPos={camPos} t={t} shadowExtent={76} />

          {/* Flagship Sunlit CinematicCity + Downtown Times Square Plaza straight down -Z! */}
          <CinematicCity
            flavor="mumbai"
            t={t}
            traffic={false}
            downtownPlaza
            plazaLiveMode={k6 >= 0 ? "aerial" : "normal"}
            plazaHeadline="SHOCKWAVES REPORTED ON AVENUE"
            plazaSubline="LIVE SKYCAM · POLICE CORDON ACTIVE"
          />

          {/* Seamless Extended Asphalt Road, Double Yellow Stripes & Sidewalks from z = -290..-540 so road NEVER ends! */}
          <mesh position={[0, -0.04, -415]} receiveShadow material={surfaceMat("#4c5460", "asphalt")}>
            <boxGeometry args={[16.2, 0.08, 250]} />
          </mesh>
          <mesh position={[-0.14, 0.006, -415]} material={surfaceMat("#f6c438", "matte")}>
            <boxGeometry args={[0.12, 0.01, 250]} />
          </mesh>
          <mesh position={[0.14, 0.006, -415]} material={surfaceMat("#f6c438", "matte")}>
            <boxGeometry args={[0.12, 0.01, 250]} />
          </mesh>
          <mesh position={[-48, 0.04, -415]} receiveShadow material={surfaceMat("#c9ced6", "matte")}>
            <boxGeometry args={[80, 0.18, 250]} />
          </mesh>
          <mesh position={[48, 0.04, -415]} receiveShadow material={surfaceMat("#c9ced6", "matte")}>
            <boxGeometry args={[80, 0.18, 250]} />
          </mesh>

          {/* Extended deep multi-row skyscraper canyon flanking x = ±24.5, ±48, ±74 from z = -196..-448 (ZERO buildings on road, ZERO empty void!) */}
          {FAR_CANYON_TOWERS.map((b) => (
            <ArchitecturalTower
              key={b.seed}
              position={[b.x, 0, b.z]}
              w={b.w}
              d={b.d}
              h={b.h}
              wall={b.wall}
              glassTower={b.glass}
              seed={b.seed}
            />
          ))}

          {/* Gym sits intact/breached behind Fred at corner [16.6, 0.13, 20.6] for full world continuity! */}
          <GymV010 position={GYM_ORIGIN} k3={25} droppedDuffle />

          {/* Live Flush Avenue Billboard */}
          <PlazaBillboard
            position={[-15.65, 11.8, -28.0]}
            rotation={[0, Math.PI * 0.5, 0]}
            width={12.0}
            height={6.2}
            mode={k6 >= 0 ? "aerial" : "news"}
            headline="BREAKING · STREET BLASTS"
            subline="POLICE UNIT ON SCENE"
            t={t}
          />

          {/* COLLATERAL ENVIRONMENT REACTIONS: Traffic Signals & Lamps visibly whip, flicker, snap & topple! */}
          <ReactiveTrafficSignal
            position={[8.6, 0.13, -29.0]}
            yaw={Math.PI}
            baseState="green"
            walk={k5 < 0}
            blastK={k5}
            severity={0.68}
            pushDir={[0.4, 0.9]}
          />
          <ReactiveTrafficSignal
            position={[-8.6, 0.13, -37.2]}
            yaw={0}
            baseState="red"
            blastK={k7}
            severity={1.0}
            pushDir={[-0.45, 0.85]}
          />
          <ReactiveStreetLamp position={[-8.4, 0.13, -13.2]} armSign={1} blastK={k4} pushDir={[-0.4, -0.8]} />
          <ReactiveStreetLamp position={[8.4, 0.13, -38.8]} armSign={-1} blastK={k7} topple pushDir={[0.5, 0.85]} />
          {/* v2: shop glass blows out as a WAVE down both facades (delay = distance / shock speed) */}
          {[-24, -12, 0, 12, 24].flatMap((dz) =>
            [15.5, -15.5].map((x) => {
              const dist = Math.hypot(x - 7.6, dz);
              return (
                <ReactiveGlassBurst
                  key={`gw${x}_${dz}`}
                  origin={[x, 2.2, -34.4 + dz]}
                  blastK={k5 - dist / 150}
                  count={x > 0 && dz === 0 ? 28 : 16}
                  seed={`a2g5_${x}_${dz}`}
                />
              );
            }),
          )}
          {/* v2: skid marks left by the sneakers (punch 5: 3 m, punch 6: 8 m) */}
          {[
            { x: 5.6, z0: -33.1, len: k5 > 0 ? smooth(k5 / 0.65) * 3.0 : 0 },
            { x: 2.4, z0: -46.1, len: k6 > 0 ? smooth(k6 / 0.95) * 8.0 : 0 },
          ].flatMap((m, i) =>
            m.len > 0.05
              ? [-0.13, 0.13].map((off) => (
                  <mesh key={`skid${i}${off}`} position={[m.x + off, 0.012, m.z0 + m.len / 2]} userData={{ noAO: true }}>
                    <boxGeometry args={[0.11, 0.005, m.len]} />
                    <meshBasicMaterial color="#1b1e24" transparent opacity={0.75} depthWrite={false} />
                  </mesh>
                ))
              : [],
          )}

          {/* PRIMARY DESTRUCTIBLE TARGETS (#4 Tree, #5 Lamppost, #6 Sedan in lane, #7 BEST Bus DRIVING UP NORTHBOUND LANE!) */}
          <DestructibleTree position={TREE_POS} hitK={k4} dir={TREE_DIR} />
          <DestructibleLamppost position={LAMP_POS} hitK={k5} dir={[0.05, 0, -1]} />
          <DestructibleSedan position={SEDAN_POS} hitK={k6} />
          <DestructibleBestBus position={busPos} yaw={Math.PI / 2} hitK={k7} pushDir={[0, 0, 1]} />

          {/* POLICE CRUISER ROADBLOCK ON ASPHALT LANE + ACTIVE ACTING NPCs! */}
          <group rotation={[0, 0, cruiserRock]}>
            <PoliceCruiser
              position={cruiserDrive.pos}
              yaw={cruiserYaw}
              t={t}
              strobes
              doorOpen={clamp((t - (S_POLICE.start + 1.8)) / 0.8, 0, 1)}
            />
          </group>

          {/* 1. Street Friend by Chai Stall WAVING BIG OVERHEAD -> FLINCHING & SPRINTING behind awning! */}
          <NpcActor
            position={friendPos}
            yaw={friendYaw}
            look={FRIEND_STREET_LOOK}
            behavior={friendBeh}
            lookAt={fredPos}
            t={t}
            phase={0.5}
          />
          {/* 2. Police Sergeant stepping out gesturing urgent HALT -> FLINCHING & staggering back on #5 -> pointing UP on #7! */}
          <NpcActor
            position={sgtPos}
            yaw={sgtYaw}
            look={RESPONDER_LOOKS.sergeant}
            behavior={sgtBeh}
            lookAt={fredPos}
            t={t}
            phase={1.1}
          />
          {/* 3. Commuter filming with glowing live SmartphoneScreen */}
          <NpcActor
            position={[-9.8, 0.13, -15.5]}
            yaw={npcFace([-9.8, 0.13, -15.5], fredPos)}
            look={CROWD_LOOKS[1]}
            behavior={k4 >= 0 && k4 < 0.55 ? "flinch" : k4 >= 0.55 ? "raiseDevice" : "idle"}
            lookAt={fredPos}
            t={t}
            holdR={k4 >= 0.55 ? <SmartphoneScreen mode={k6 >= 0 ? "alert" : "camera"} t={t} /> : undefined}
          />
          {/* 4. Commuters flinching & sprinting clear on Punch #6 + pointing skyward on Punch #7 */}
          <NpcActor
            position={diveCrowd1.pos}
            yaw={diveCrowd1.moving ? diveCrowd1.yaw : npcFace(diveCrowd1.pos, fredPos)}
            look={CROWD_LOOKS[3]}
            behavior={
              k6 >= 0 && k6 < 0.45
                ? "flinch"
                : diveCrowd1.moving
                  ? "sprint"
                  : k7 >= 0.5
                    ? "point"
                    : "backAway"
            }
            lookAt={fredPos}
            t={t}
            phase={1.7}
          />
          <NpcActor
            position={diveCrowd2.pos}
            yaw={diveCrowd2.moving ? diveCrowd2.yaw : npcFace(diveCrowd2.pos, fredPos)}
            look={CROWD_LOOKS[4]}
            behavior={
              k6 >= 0 && k6 < 0.40
                ? "flinch"
                : diveCrowd2.moving
                  ? "sprint"
                  : k7 >= 0.5
                    ? "point"
                    : "backAway"
            }
            lookAt={fredPos}
            t={t}
            phase={2.5}
          />
          {/* 5. Second Police Officer behind cruiser waving pedestrians back -> pointing straight UP at airborne Fred! */}
          <NpcActor
            position={[-5.4, 0, -33.2]}
            yaw={npcFace([-5.4, 0, -33.2], fredPos)}
            look={RESPONDER_LOOKS.police}
            behavior={k5 >= 0 && k5 < 0.5 ? "flinch" : k7 >= 0.5 ? "point" : "halt"}
            lookAt={fredPos}
            t={t}
            phase={2.2}
          />
          {/* Surveillance Drone dropping in overhead during Punch #6-#7 */}
          {t >= S_P6.start - 0.5 && (
            <SurveillanceDrone
              position={[-3.6, lerp(14.5, 5.4, smooth((t - (S_P6.start - 0.5)) / 3.5)), Math.min(-32, fredPos[2] + 4.5)]}
              t={t}
              failAge={-1}
            />
          )}

          {/* ARTICULATED MINECRAFT+ FRED */}
          <ArticulatedFred
            position={fredPos}
            rotation={[0, fredYaw, 0]}
            pose={pose}
            t={t}
            wraps={wrapsOn}
            fistGlow={fistGlow}
            fistGlowColor={fistColor}
            hideHead={hideHead}
          />

          {/* CONE-FREE, BUBBLE-FREE ENGINE v5.4 VOLUMETRIC SHOCKWAVES (#4, #5, #6, #7!) */}
          <PunchShockwave origin={[7.8, 1.2, -13.0]} dir={TREE_DIR} k={k4} radius={3.6} life={1.1} dustCount={22} seed="a2p4" dome={false} />
          <PunchShockwave origin={[7.6, 1.15, -34.2]} dir={[0.25, 0, -1]} k={k5} radius={6.8} life={1.35} shredWraps dustCount={30} seed="a2p5" dome={false} />
          <PunchShockwave origin={[2.4, 1.1, -48.6]} dir={[0, 0, -1]} k={k6} radius={9.2} life={1.45} fiery dustCount={34} seed="a2p6" dome={false} />
          <PunchShockwave origin={[2.8, 1.35, -36.8]} dir={[0, 0, 1]} k={k7} radius={13.5} life={1.65} fiery dustCount={40} seed="a2p7" dome={false} />

          <PostFX
            ao={0.8}
            aoRadius={0.85}
            strength={0.32}
            radius={0.38}
            threshold={0.89}
            grade
            exposure={mood.exposure}
            vibrance={mood.vibrance}
            contrast={1.04}
            warmth={0.04}
            vignette={0.06}
            focusBlur={focusBlur}
          />
        </ThreeCanvas>
      </ImpactFrameWrapper>

      <V010Hud
        punchNum={hudPunch}
        sinceHit={hudPunch === 7 ? k7 : hudPunch === 6 ? k6 : hudPunch === 5 ? k5 : hudPunch === 4 ? k4 : 99}
      />
    </AbsoluteFill>
  );
};
