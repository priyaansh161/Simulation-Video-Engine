// AWKWARD SCALE 10 · ACT 1 (v2 re-cut, SCRIPT_v2.md §1–2)
//   HOOK (L001–L003): 3-step visual rule demo as a flash-forward — three contact inserts on the heavy bag,
//     each tighter than the last; punch 3 bursts the bag through a ragged brick hole onto the street; title.
//   REWIND (L004): the world plays backward to the quiet gym. RULES (L005): tight insert of the wrapped fists.
//   GYM (L006–L010): the same three punches again from new angles; arm fights back; Fred sprints outside.
//
// One "story clock" (st) drives every piece of world state (Fred, bag, wall, friend, traffic). The hook shows
// the clock ahead of time and the rewind runs it backward, so the hook and the gym part are literally the same
// events and can never contradict each other. Cameras are cut per shot on the edit clock (t).
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../../three/AimedCamera";
import { PostFX } from "../../three/PostFX";
import { WORLD_MOODS, WorldLightingRig } from "../../three/WorldMood";
import { CinematicCity } from "../../worlds/CinematicCity";
import { CROWD_LOOKS, NpcActor, moveBetween, npcFace, type NpcBehavior } from "../../three/NpcDirector";
import { TrafficSignalPost } from "../../three/DiegeticScreen";
import { CinemaTitleOverlay } from "../../kit/MinimalHud";
import {
  ArticulatedFred,
  blendPose,
  poseBoxingGuard,
  poseFightArm,
  posePanicSprint,
  posePunch,
  type ArticulatedPose,
} from "../../three/ArticulatedFred";
import { PunchShockwave } from "../../three/ShockwaveFX";
import { at } from "../../lib/voice";
import type { V3 } from "../../physics/sim";
import { ACT1_SEQ, VO_TRACKS, linePlacement, shotOf } from "./data";
import { GymV010, bagFlight } from "./GymV010";
import { V010Hud } from "./Hud";
import { V010MusicBed, V010Sfx, V010Voice, type V010Cue } from "./VoiceTrack";

export const ACT1_DURATION = ACT1_SEQ.duration;

const S_H1     = shotOf(ACT1_SEQ.shots, "hook_1");
const S_H2     = shotOf(ACT1_SEQ.shots, "hook_2");
const S_H3     = shotOf(ACT1_SEQ.shots, "hook_3");
const S_REW    = shotOf(ACT1_SEQ.shots, "rewind");
const S_RULES  = shotOf(ACT1_SEQ.shots, "rules");
const S_P1     = shotOf(ACT1_SEQ.shots, "gym_p1");
const S_P2     = shotOf(ACT1_SEQ.shots, "gym_p2");
const S_TEST   = shotOf(ACT1_SEQ.shots, "gym_test");
const S_P3     = shotOf(ACT1_SEQ.shots, "gym_p3");

const L01 = linePlacement(ACT1_SEQ.lines, "L001");
const L02 = linePlacement(ACT1_SEQ.lines, "L002");
const L03 = linePlacement(ACT1_SEQ.lines, "L003");
const L06 = linePlacement(ACT1_SEQ.lines, "L006");
const L07 = linePlacement(ACT1_SEQ.lines, "L007");
const L09 = linePlacement(ACT1_SEQ.lines, "L009");
const L10 = linePlacement(ACT1_SEQ.lines, "L010");

// Story-clock punch contacts (word-synced to the gym narration)
const GYM_HIT1  = L06.start + at(VO_TRACKS.L006, "lands");
const GYM_HIT2  = L07.start + at(VO_TRACKS.L007, "hits");
const GYM_HIT3  = L09.start + at(VO_TRACKS.L009, "cracks");
const PAUSE_AT  = L07.start + at(VO_TRACKS.L007, "pauses");
const TWITCH_AT = L10.start + at(VO_TRACKS.L010, "elbow");
const SPRINT_AT = L10.start + at(VO_TRACKS.L010, "sprint");

// Edit-clock hook contacts (word-synced to the hook narration)
const H1 = L01.start + at(VO_TRACKS.L001, "joules");
const H2 = L02.start + at(VO_TRACKS.L002, "kilojoule");
const H3 = L03.start + at(VO_TRACKS.L003, "straight");

const REW_A = S_REW.start;                 // rewind begins
const REW_B = S_REW.start + S_REW.dur * 0.42; // camera is back inside the gym
const REW_END = S_RULES.start;             // story clock == edit clock from here on
const ST_REW_FROM = GYM_HIT3 + (REW_A - H3);
const ST_HOLE_SHUT = GYM_HIT3 + 0.25;

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const ease = (u: number) => u * u * (3 - 2 * u);

/** Edit clock -> story clock. */
function storyTime(t: number): number {
  if (t < S_H2.start) return GYM_HIT1 + (t - H1);
  if (t < S_H3.start) return GYM_HIT2 + (t - H2);
  if (t < REW_A) return GYM_HIT3 + (t - H3);
  if (t < REW_B) {
    const u = (t - REW_A) / (REW_B - REW_A);
    return ST_REW_FROM + (ST_HOLE_SHUT - ST_REW_FROM) * ease(u);
  }
  if (t < REW_END) {
    const u = (t - REW_B) / (REW_END - REW_B);
    return ST_HOLE_SHUT + (REW_END - ST_HOLE_SHUT) * ease(u);
  }
  return t;
}

// Gym world origin sits in the wide-open SE plaza of CinematicCity (x=13.1..20.1, z=17.1..24.1)
export const GYM_ORIGIN: V3 = [16.6, 0.13, 20.6];
const g = (x: number, y: number, z: number): V3 => [GYM_ORIGIN[0] + x, GYM_ORIGIN[1] + y, GYM_ORIGIN[2] + z];
const BAG_WORLD: V3 = g(0, 1.55, -1.2);

const GYM_FRIEND_LOOK = {
  skin: "#d69c72",
  top: "#e65042",
  bottom: "#232e42",
  shoe: "#eef2f6",
  hair: "#1d1816",
  towel: "#f4f6fa",
  watch: "#222",
};

const ACT1_SFX: V010Cue[] = [
  { at: 0, file: "sfx/v005_mumbai_street.mp3", volume: 0.24, duration: ACT1_DURATION },
  // hook
  { at: H1 - 0.02, file: "sfx/v010_bag_thump.mp3", volume: 1.55, duration: 0.36, punch: true },
  { at: H2 - 0.02, file: "sfx/v010_bag_thump.mp3", volume: 1.95, duration: 0.36, punch: true },
  { at: H3 - 0.42, file: "sfx/v010_bag_wall_breach.mp3", volume: 1.9, duration: 3.6, punch: true },
  { at: REW_A, file: "sfx/v005_rewind.mp3", volume: 0.9, duration: Math.min(3.0, REW_END - REW_A) },
  // gym
  { at: GYM_HIT1 - 0.02, file: "sfx/v010_bag_thump.mp3", volume: 1.55, duration: 0.36, punch: true },
  { at: GYM_HIT2 - 0.02, file: "sfx/v010_bag_thump.mp3", volume: 1.95, duration: 0.36, punch: true },
  { at: GYM_HIT3 - 0.42, file: "sfx/v010_bag_wall_breach.mp3", volume: 1.9, duration: 3.6, punch: true },
  { at: TWITCH_AT, file: "sfx/v003_power_up.mp3", volume: 0.55, duration: 1.8 },
  { at: SPRINT_AT, file: "sfx/footsteps_run.mp3", volume: 0.55, duration: Math.max(1, ACT1_DURATION - SPRINT_AT) },
];

/** Everything in the world at story time st. */
function worldAt(st: number) {
  let fredPos: V3 = g(0, 0.12, 0.05);
  let fredYaw = Math.PI; // facing -Z toward the 45 kg heavy bag
  let pose: ArticulatedPose = poseBoxingGuard(st, "calm");
  let fistGlow = 0;
  let fistColor = "#7fe9ff";

  if (st < S_P2.start) {
    const p = clamp((st - (GYM_HIT1 - 0.45)) / 1.05, 0, 1);
    pose = p > 0 && p < 1 ? posePunch(p, "jab", "calm") : poseBoxingGuard(st, "calm");
  } else if (st < S_TEST.start) {
    const p = clamp((st - (GYM_HIT2 - 0.5)) / 1.15, 0, 1);
    pose = p > 0 && p < 1 ? posePunch(p, "cross", "focused") : poseBoxingGuard(st, "surprised");
    const stepBack = st > GYM_HIT2 ? clamp((st - GYM_HIT2) * 2.4, 0, 1) * 0.35 : 0;
    fredPos = g(0, 0.12, 0.05 + stepBack);
  } else if (st < S_P3.start) {
    pose = poseBoxingGuard(st, "surprised");
    fredPos = g(0, 0.12, 0.4);
  } else if (st < TWITCH_AT) {
    // steps back up to the bag for the test punch, then recoil slides him back
    const approach = clamp((st - S_P3.start) / 0.8, 0, 1);
    const p = clamp((st - (GYM_HIT3 - 0.58)) / 1.32, 0, 1);
    pose = st < GYM_HIT3 + 1.1 ? posePunch(p, "haymaker", st < GYM_HIT3 ? "focused" : "surprised") : poseBoxingGuard(st, "surprised");
    const stepBack = st > GYM_HIT3 ? clamp((st - GYM_HIT3) * 2.5, 0, 1) * 0.65 : 0;
    fredPos = g(0, 0.12, 0.4 - 0.25 * ease(approach) + stepBack);
    fistGlow = st > GYM_HIT3 - 0.25 && st < GYM_HIT3 + 0.45 ? 0.55 : 0;
  } else if (st < SPRINT_AT) {
    const u = clamp((st - TWITCH_AT) / 0.35, 0, 1);
    pose = blendPose(poseBoxingGuard(st, "surprised"), poseFightArm(st, 1), u);
    fredPos = g(0, 0.12, 0.8);
    fistGlow = 0.48 + Math.sin(st * 24) * 0.14;
    fistColor = "#ff5a6e";
  } else {
    // foot-locked sprint out the open shutter (-X) onto the avenue, banking north (-Z). Must match Act 2's start.
    const dt = Math.max(0, st - SPRINT_AT);
    const dur = Math.max(0.5, ACT1_DURATION - SPRINT_AT);
    const dist = dt * 5.2;
    const u = clamp(dt / dur, 0, 1);
    const leg1 = 10.6;
    if (dist < leg1) {
      const k = dist / leg1;
      fredPos = [GYM_ORIGIN[0] - k * (GYM_ORIGIN[0] - 6.0), GYM_ORIGIN[1] * (1 - k * 0.9), GYM_ORIGIN[2] + 0.8 - k * 1.0];
      fredYaw = -Math.PI / 2 - k * 0.14;
    } else {
      const rem = dist - leg1;
      const turn = clamp(rem / 3.2, 0, 1);
      fredPos = [6.0 - turn * 0.2, 0.0, GYM_ORIGIN[2] - 0.2 - rem];
      fredYaw = -Math.PI / 2 - 0.14 - turn * (Math.PI / 2 - 0.14);
    }
    const runP = posePanicSprint(dist * 2.24, { clutchArm: true, armTwitch: u > 0.65 ? (u - 0.65) * 1.8 : 0 });
    pose = blendPose(poseFightArm(st, 1), runP, clamp(dt / 0.22, 0, 1));
    fistGlow = 0.34 + Math.sin(st * 20) * 0.1;
    fistColor = "#ff5a6e";
  }

  // Training partner: waves goodbye, walks to the shutter, looks over on punch 2, flinches and runs on punch 3.
  const k3 = st - GYM_HIT3;
  const partnerExit = moveBetween(g(-1.5, 0.12, 1.0), g(-3.3, 0.12, -1.6), st, S_P1.start + 3.0, S_P1.start + 5.8);
  const partnerFlee = moveBetween(g(-3.3, 0.12, -1.6), [GYM_ORIGIN[0] - 8.2, 0.0, GYM_ORIGIN[2] - 5.2], st, GYM_HIT3 + 0.55, GYM_HIT3 + 2.0);
  const partnerPos: V3 = st >= GYM_HIT3 + 0.55 ? partnerFlee.pos : partnerExit.pos;
  const partnerYaw =
    st >= GYM_HIT3 + 0.55 && partnerFlee.moving
      ? partnerFlee.yaw
      : partnerExit.moving
        ? partnerExit.yaw
        : npcFace(partnerPos, st >= PAUSE_AT - 0.3 ? BAG_WORLD : fredPos);
  const partnerBehavior: NpcBehavior =
    k3 >= 0 && k3 < 0.58
      ? "flinch"
      : partnerFlee.moving
        ? "sprint"
        : k3 >= 0
          ? "backAway"
          : st >= S_P1.start && st < S_P1.start + 3.0
            ? "wave"
            : partnerExit.moving
              ? "walk"
              : "idle";

  const c1 = moveBetween([9.5, 0.13, 24.0], [9.5, 0.13, 12.0], st, 0, 8.0);
  const c2 = moveBetween([-9.6, 0.13, 8.0], [-9.6, 0.13, 20.0], st, 3, 11.0);

  return {
    fredPos, fredYaw, pose, fistGlow, fistColor,
    partnerPos, partnerYaw, partnerBehavior,
    c1, c2,
    k1: st - GYM_HIT1, k2: st - GYM_HIT2, k3,
    hudPunch: st >= GYM_HIT3 ? 3 : st >= GYM_HIT2 ? 2 : st >= GYM_HIT1 ? 1 : 0,
    hudSince: st >= GYM_HIT3 ? st - GYM_HIT3 : st >= GYM_HIT2 ? st - GYM_HIT2 : st - GYM_HIT1,
  };
}

type Cam = { pos: V3; look: V3; fov: number; blur: number };
const lerpV = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

// Hook title-stretch crane (also the rewind's starting frame)
const TITLE_CAM_A: Cam = { pos: g(2.2, 1.3, -10.5), look: g(0, 1.6, -3.6), fov: 46, blur: 0 };
const TITLE_CAM_B: Cam = { pos: g(5.4, 4.6, -15.8), look: g(0, 1.2, -5.0), fov: 48, blur: 0 };
// Inside the gym, just behind the wall, looking back at Fred (rewind lands here)
const INSIDE_CAM: Cam = { pos: g(0.55, 1.75, -2.6), look: g(0, 1.3, 0.1), fov: 48, blur: 0 };

function cameraAt(t: number, w: ReturnType<typeof worldAt>): Cam {
  const f = w.fredPos;
  // ---- HOOK ----
  if (t < S_H2.start) {
    // 1: low side insert, fist meets bag (sees the right arm: Fred faces -Z so his right hand is on +X)
    const u = clamp(t / S_H2.start, 0, 1);
    return { pos: g(1.75 - u * 0.15, 1.05, -0.6), look: g(0, 1.35, -0.75), fov: 34, blur: 0.3 };
  }
  if (t < S_H3.start) {
    // 2: tighter, lower, beside the bag's swing path
    const u = clamp((t - S_H2.start) / S_H2.dur, 0, 1);
    return { pos: g(-1.7 + u * 0.1, 0.8, 1.25), look: g(0.1, 1.6, -1.2), fov: 40, blur: 0.25 };
  }
  if (t < H3 - 0.04) {
    // 3a: over Fred's right shoulder, bag and terracotta wall ahead
    const u = clamp((t - S_H3.start) / Math.max(0.1, H3 - S_H3.start), 0, 1);
    return { pos: g(1.25, 1.85, 1.7 - u * 0.25), look: g(0, 1.45, -1.8), fov: 42, blur: 0.2 };
  }
  if (t < REW_A) {
    // 3b: match-cut on the hit to OUTSIDE the wall — bag and bricks burst toward camera; then slow crane for the title
    const u = ease(clamp((t - (H3 + 1.4)) / Math.max(0.5, REW_A - (H3 + 1.4)), 0, 1));
    return {
      pos: lerpV(TITLE_CAM_A.pos, TITLE_CAM_B.pos, u),
      look: lerpV(TITLE_CAM_A.look, TITLE_CAM_B.look, u),
      fov: TITLE_CAM_A.fov + (TITLE_CAM_B.fov - TITLE_CAM_A.fov) * u,
      blur: 0,
    };
  }
  // ---- REWIND ----
  if (t < REW_B) {
    // crane runs backward, then the camera glides in THROUGH the hole before the bricks fly back into it
    const u = ease(clamp((t - REW_A) / (REW_B - REW_A), 0, 1));
    const holeOut: Cam = { pos: g(0.5, 1.75, -6.2), look: g(0, 1.5, 0), fov: 48, blur: 0 };
    if (u < 0.5) {
      const v = u / 0.5;
      return { pos: lerpV(TITLE_CAM_B.pos, holeOut.pos, v), look: lerpV(TITLE_CAM_B.look, holeOut.look, v), fov: 48, blur: 0 };
    }
    const v = (u - 0.5) / 0.5;
    return { pos: lerpV(holeOut.pos, INSIDE_CAM.pos, v), look: lerpV(holeOut.look, INSIDE_CAM.look, v), fov: 48, blur: 0 };
  }
  if (t < REW_END) {
    // inside: drift back as the punches un-happen
    const u = ease(clamp((t - REW_B) / (REW_END - REW_B), 0, 1));
    return { pos: lerpV(INSIDE_CAM.pos, g(1.1, 1.55, -1.9), u), look: INSIDE_CAM.look, fov: 48 - u * 6, blur: 0 };
  }
  // ---- RULES: tight insert on the wrapped fists in guard ----
  if (t < S_P1.start) {
    const u = clamp((t - S_RULES.start) / S_RULES.dur, 0, 1);
    return { pos: g(2.0 - u * 0.12, 1.55, -0.85), look: g(0, 1.42, -0.15), fov: 30, blur: 0.45 };
  }
  // ---- GYM ----
  if (t < S_P2.start) {
    // wide from behind-left: partner waves goodbye and heads for the shutter; punch 1
    const u = clamp((t - S_P1.start) / S_P1.dur, 0, 1);
    return { pos: g(2.2 - u * 0.3, 2.0, 2.9), look: g(-0.6, 1.3, -0.7), fov: 54, blur: 0 };
  }
  if (t < S_TEST.start) {
    if (t >= GYM_HIT2 - 0.15 && t < GYM_HIT2 + 1.3) {
      // low insert: sneakers skid back on the blue mat
      return { pos: g(2.1, 0.45, 1.7), look: g(0.05, 0.22, 0.4), fov: 28, blur: 0.3 };
    }
    // side medium: Fred + bag in profile, partner at the shutter in the background
    const u = clamp((t - S_P2.start) / S_P2.dur, 0, 1);
    return { pos: g(2.35, 1.6, -0.9 + u * 0.2), look: g(-0.5, 1.3, 0), fov: 46, blur: 0 };
  }
  if (t < S_P3.start) {
    // over-the-shoulder, looking down at the red wraps
    return { pos: [f[0] + 0.32, f[1] + 1.9, f[2] + 0.55], look: [f[0] + 0.05, f[1] + 1.15, f[2] - 0.3], fov: 40, blur: 0.4 };
  }
  if (t < GYM_HIT3 - 0.1) {
    // outside the open shutter, looking in: Fred, bag and the north wall
    const u = clamp((t - S_P3.start) / Math.max(0.5, GYM_HIT3 - S_P3.start), 0, 1);
    return { pos: g(-6.8 + u * 0.6, 1.6, 0.9), look: g(0, 1.5, -1.6), fov: 44, blur: 0 };
  }
  if (t < GYM_HIT3 + 3.6) {
    // outside, on the plaza beside the breach: follow the bag landing and tumbling to a stop
    const u = ease(clamp((t - GYM_HIT3) / 3.6, 0, 1));
    const bz = bagFlight(Math.max(0, t - GYM_HIT3)).pos[2];
    return { pos: g(-5.5, 1.6, -6.5 - u * 12), look: g(0, 0.6, bz), fov: 46, blur: 0 };
  }
  if (t < TWITCH_AT) {
    // inside back corner: the ragged hole, sunlight pouring in, partner backing away at the shutter
    const u = ease(clamp((t - (GYM_HIT3 + 3.6)) / Math.max(0.5, TWITCH_AT - GYM_HIT3 - 3.6), 0, 1));
    return { pos: g(2.7 - u * 0.9, 2.0 - u * 0.2, 2.7 - u * 0.9), look: g(-1.0, 1.5, -2.6), fov: 52, blur: 0 };
  }
  if (t < SPRINT_AT) {
    // insert: left hand grabs the right wrist, right arm pulls free
    const u = clamp((t - TWITCH_AT) / Math.max(0.1, SPRINT_AT - TWITCH_AT), 0, 1);
    return { pos: [f[0] - 1.9 + u * 0.2, f[1] + 1.45, f[2] - 1.65], look: [f[0], f[1] + 1.15, f[2]], fov: 40, blur: 0.5 };
  }
  // third-person chase from behind as he runs out the shutter (unchanged: matches Act 2's opening frame)
  return { pos: [f[0] - 4.8, 1.85, f[2] + 4.4], look: [f[0] + 0.2, 1.15, f[2] - 1.6], fov: 50, blur: 0 };
}

export const V010Act1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const st = storyTime(t);
  const w = worldAt(st);
  const cam = cameraAt(t, w);
  const mood = WORLD_MOODS.sunlitPop;

  const rewinding = t >= REW_A && t < REW_END;
  const rewindAmt = rewinding
    ? Math.min(clamp((t - REW_A) / 0.25, 0, 1), clamp((REW_END - t) / 0.35, 0, 1))
    : 0;
  const titleFrom = H3 + 1.4;
  const titleTo = REW_A - 0.2;
  const inTitle = t >= titleFrom - 0.3 && t <= titleTo + 0.3;

  return (
    <AbsoluteFill style={{ backgroundColor: mood.fog }}>
      <V010Voice lines={ACT1_SEQ.lines} />
      <V010Sfx cues={ACT1_SFX} lines={ACT1_SEQ.lines} />
      <V010MusicBed src="music/v005_bed_tapri_flat.mp3" volume={0.055} />

      <ThreeCanvas width={1920} height={1080} shadows="percentage" dpr={1} gl={{ antialias: true, powerPreference: "high-performance" }}>
        <AimedCamera makeDefault position={cam.pos} look={cam.look} fov={cam.fov} near={0.08} far={1600} />
        <WorldLightingRig mood={mood} target={[w.fredPos[0], 1, w.fredPos[2]]} camPos={cam.pos} t={st} shadowExtent={68} />

        <CinematicCity flavor="mumbai" t={st} traffic downtownPlaza plazaLiveMode="normal" />
        <TrafficSignalPost position={[8.6, 0.13, 8.6]} yaw={Math.PI} state="green" walk />

        <GymV010 position={GYM_ORIGIN} k1={w.k1} k2={w.k2} k3={w.k3} droppedDuffle={w.k3 >= 0.2} />

        <ArticulatedFred
          position={w.fredPos}
          rotation={[0, w.fredYaw, 0]}
          pose={w.pose}
          t={st}
          wraps
          fistGlow={w.fistGlow}
          fistGlowColor={w.fistColor}
        />

        <NpcActor
          position={w.partnerPos}
          yaw={w.partnerYaw}
          look={GYM_FRIEND_LOOK}
          behavior={w.partnerBehavior}
          lookAt={w.k3 >= 0 ? BAG_WORLD : w.fredPos}
          t={st}
        />
        <NpcActor
          position={w.c1.pos}
          yaw={w.k3 >= 0 ? npcFace(w.c1.pos, BAG_WORLD) : w.c1.yaw}
          look={CROWD_LOOKS[0]}
          behavior={w.k3 >= 0 && w.k3 < 0.7 ? "flinch" : w.k3 >= 0 ? "backAway" : w.c1.moving ? "walk" : "idle"}
          lookAt={w.k3 >= 0 ? BAG_WORLD : undefined}
          t={st}
          phase={0.8}
        />
        <NpcActor
          position={w.c2.pos}
          yaw={w.k3 >= 0 ? npcFace(w.c2.pos, BAG_WORLD) : w.c2.yaw}
          look={CROWD_LOOKS[3]}
          behavior={w.k3 >= 0 && w.k3 < 0.7 ? "flinch" : w.k3 >= 0 ? "point" : w.c2.moving ? "walk" : "idle"}
          lookAt={w.k3 >= 0 ? BAG_WORLD : undefined}
          t={st}
          phase={2.1}
        />

        <PunchShockwave
          origin={g(0, 1.6, -3.6)}
          dir={[0, 0, -1]}
          k={w.k3}
          radius={5.2}
          life={1.35}
          dustCount={26}
          seed="act1p3"
          dome={false}
        />

        <PostFX
          ao={0.8}
          aoRadius={0.8}
          strength={0.3}
          radius={0.38}
          threshold={0.9}
          grade
          exposure={mood.exposure}
          vibrance={mood.vibrance * (1 - 0.45 * rewindAmt)}
          contrast={1.04}
          warmth={0.04 - 0.06 * rewindAmt}
          vignette={0.06 + 0.12 * rewindAmt}
          focusBlur={cam.blur}
        />
      </ThreeCanvas>

      {/* Rewind cue: faint tape scanlines + a small ◀◀, only while the world runs backward */}
      {rewindAmt > 0.01 && (
        <AbsoluteFill style={{ pointerEvents: "none", opacity: rewindAmt }}>
          <AbsoluteFill
            style={{
              background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 2px, transparent 2px, transparent 6px)",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 44,
              right: 64,
              fontFamily: "Inter, system-ui, sans-serif",
              fontWeight: 800,
              fontSize: 54,
              color: "rgba(255,255,255,0.85)",
              textShadow: "0 2px 10px rgba(0,0,0,0.45)",
              letterSpacing: -6,
              opacity: interpolate(Math.sin(t * 7), [-1, 1], [0.55, 1]),
            }}
          >
            ◀◀
          </div>
        </AbsoluteFill>
      )}

      <CinemaTitleOverlay
        title="WHAT IF EVERY PUNCH GOT 10× STRONGER?"
        subtitle="100 JOULES TO PLANET KILLER"
        t={t}
        from={titleFrom}
        to={titleTo}
      />

      <V010Hud punchNum={w.hudPunch} sinceHit={rewinding ? 99 : w.hudSince} opacity={inTitle ? 0 : 1} />
    </AbsoluteFill>
  );
};
