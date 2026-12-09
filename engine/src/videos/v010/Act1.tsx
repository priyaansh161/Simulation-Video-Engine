// AWKWARD SCALE 10 · ACT 1 (Engine v5.4 — 3-Step Rule Demo Hook, Boxing Gym, Gym Friend & Escape):
//   - Hook (L001..L003 + 5.8 s live CinemaTitleOverlay): 3-hit visual rule demo (100 J -> 1 kJ -> 10 kJ brick wall breach!)
//   - Rules & Full Gym Setup (L004..L009): Fred's training partner waves goodbye at the shutter, pauses in surprise on Punch #2,
//     then freezes wide-eyed and drops his gym bag when Punch #3 rockets the 45 kg heavy bag through the brick wall right past him!
//   - Involuntary Twist (L010 + 2.8 s active visual beat): Tight macro insert (focusBlur) on Fred's twitching right elbow cocking
//     back on its own -> poseFightArm tug-of-war -> Fred bolts out the open shutter onto live sunlit CinematicCity!
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../../three/AimedCamera";
import { PostFX } from "../../three/PostFX";
import { WORLD_MOODS, WorldLightingRig } from "../../three/WorldMood";
import { CinematicCity } from "../../worlds/CinematicCity";
import { CROWD_LOOKS, NpcActor, moveBetween } from "../../three/NpcDirector";
import { TrafficSignalPost } from "../../three/DiegeticScreen";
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
import { CinemaTitleOverlay } from "../../kit/MinimalHud";
import { at } from "../../lib/voice";
import type { V3 } from "../../physics/sim";
import { ACT1_SEQ, VO_TRACKS, linePlacement, shotOf } from "./data";
import { GymV010 } from "./GymV010";
import { V010Hud } from "./Hud";
import { V010MusicBed, V010Sfx, V010Voice, type V010Cue } from "./VoiceTrack";

export const ACT1_DURATION = ACT1_SEQ.duration;

const S_HOOK1  = shotOf(ACT1_SEQ.shots, "hook_1");
const S_HOOK2  = shotOf(ACT1_SEQ.shots, "hook_2");
const S_HOOK3  = shotOf(ACT1_SEQ.shots, "hook_3");
const S_RULES  = shotOf(ACT1_SEQ.shots, "rules");
const S_P1     = shotOf(ACT1_SEQ.shots, "gym_p1");
const S_P2     = shotOf(ACT1_SEQ.shots, "gym_p2");
const S_TEST   = shotOf(ACT1_SEQ.shots, "gym_test");
const S_P3     = shotOf(ACT1_SEQ.shots, "gym_p3");
const S_ESCAPE = shotOf(ACT1_SEQ.shots, "gym_escape");

const L01 = linePlacement(ACT1_SEQ.lines, "L001");
const L02 = linePlacement(ACT1_SEQ.lines, "L002");
const L03 = linePlacement(ACT1_SEQ.lines, "L003");
const L06 = linePlacement(ACT1_SEQ.lines, "L006");
const L07 = linePlacement(ACT1_SEQ.lines, "L007");
const L09 = linePlacement(ACT1_SEQ.lines, "L009");
const L10 = linePlacement(ACT1_SEQ.lines, "L010");

// Exact word-synced punch contact timestamps!
const HOOK_HIT1 = L01.start + 0.65;
const HOOK_HIT2 = L02.start + at(VO_TRACKS.L002, "kilojoule");
const HOOK_HIT3 = L03.start + at(VO_TRACKS.L003, "brick");
const TITLE_START = L03.end + 0.55;
const TITLE_END   = S_RULES.start - 0.35;

const GYM_HIT1 = L06.start + at(VO_TRACKS.L006, "lands");
const GYM_HIT2 = L07.start + at(VO_TRACKS.L007, "hits");
const GYM_HIT3 = L09.start + at(VO_TRACKS.L009, "cracks");
const TWITCH_AT = L10.start + at(VO_TRACKS.L010, "elbow");
const SPRINT_AT = L10.start + at(VO_TRACKS.L010, "sprint");

// Gym world origin sits cleanly in the wide-open SE plaza of CinematicCity (x=13.1..20.1, z=17.1..24.1 — ZERO tree/bench/tower clipping!)
export const GYM_ORIGIN: V3 = [16.6, 0.13, 20.6];
const BAG_WORLD: V3 = [GYM_ORIGIN[0], GYM_ORIGIN[1] + 1.55, GYM_ORIGIN[2] - 1.2];

const GYM_FRIEND_LOOK = {
  skin: "#d69c72",
  top: "#e65042",
  bottom: "#232e42",
  shoe: "#eef2f6",
  hair: "#1d1816",
  towel: "#f4f6fa",
  watch: "#222",
};

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

const ACT1_SFX: V010Cue[] = [
  { at: 0, file: "sfx/v005_mumbai_street.mp3", volume: 0.24, duration: ACT1_DURATION },
  { at: HOOK_HIT1 - 0.05, file: "sfx/v010_bag_punch.mp3", volume: 0.65, duration: 2.0 },
  { at: HOOK_HIT2 - 0.05, file: "sfx/v010_bag_punch.mp3", volume: 0.85, duration: 2.2 },
  { at: HOOK_HIT3 - 0.08, file: "sfx/v010_bag_wall_breach.mp3", volume: 1.0, duration: 3.5 },
  { at: GYM_HIT1 - 0.05, file: "sfx/v010_bag_punch.mp3", volume: 0.62, duration: 2.2 },
  { at: GYM_HIT2 - 0.05, file: "sfx/v010_bag_punch.mp3", volume: 0.88, duration: 2.4 },
  { at: GYM_HIT3 - 0.08, file: "sfx/v010_bag_wall_breach.mp3", volume: 1.0, duration: 3.6 },
  { at: TWITCH_AT, file: "sfx/v003_power_up.mp3", volume: 0.42, duration: 1.8 },
  { at: SPRINT_AT, file: "sfx/footsteps_run.mp3", volume: 0.55, duration: ACT1_DURATION - SPRINT_AT },
];

export const V010Act1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const inHook = t < S_RULES.start;

  // Gym bag hit timers (reset cleanly when story starts after the 3-step hook!)
  const k1 = inHook ? t - HOOK_HIT1 : t - GYM_HIT1;
  const k2 = inHook ? t - HOOK_HIT2 : t - GYM_HIT2;
  const k3 = inHook ? t - HOOK_HIT3 : t - GYM_HIT3;

  // Fred position, orientation, and articulated 14-joint pose
  let fredPos: V3 = [GYM_ORIGIN[0], GYM_ORIGIN[1] + 0.12, GYM_ORIGIN[2] + 0.05];
  let fredYaw = Math.PI; // facing -Z straight toward the 45 kg heavy bag!
  let pose: ArticulatedPose = poseBoxingGuard(t, "focused");
  let fistGlow = 0;
  let fistColor = "#7fe9ff";

  if (inHook) {
    if (t < S_HOOK2.start) {
      const p = clamp((t - (HOOK_HIT1 - 0.45)) / 1.05, 0, 1);
      pose = p > 0 && p < 1 ? posePunch(p, "jab", "focused") : poseBoxingGuard(t, "focused");
    } else if (t < S_HOOK3.start) {
      const p = clamp((t - (HOOK_HIT2 - 0.50)) / 1.15, 0, 1);
      pose = p > 0 && p < 1 ? posePunch(p, "cross", "focused") : poseBoxingGuard(t, "focused");
      const stepBack = t > HOOK_HIT2 ? clamp((t - HOOK_HIT2) * 2.5, 0, 1) * 0.25 : 0;
      fredPos = [GYM_ORIGIN[0], GYM_ORIGIN[1] + 0.12, GYM_ORIGIN[2] + 0.05 + stepBack];
    } else {
      const p = clamp((t - (HOOK_HIT3 - 0.58)) / 1.32, 0, 1);
      pose = t < HOOK_HIT3 + 0.9 ? posePunch(p, "haymaker", t < HOOK_HIT3 ? "focused" : "surprised") : poseBoxingGuard(t, "surprised");
      const stepBack = t > HOOK_HIT3 ? clamp((t - HOOK_HIT3) * 2.5, 0, 1) * 0.55 : 0;
      fredPos = [GYM_ORIGIN[0], GYM_ORIGIN[1] + 0.12, GYM_ORIGIN[2] + 0.05 + stepBack];
      fistGlow = t > HOOK_HIT3 - 0.25 && t < HOOK_HIT3 + 0.45 ? 0.5 : 0;
    }
  } else if (t < S_P2.start) {
    const p = clamp((t - (GYM_HIT1 - 0.45)) / 1.05, 0, 1);
    pose = p > 0 && p < 1 ? posePunch(p, "jab", "calm") : poseBoxingGuard(t, "calm");
  } else if (t < S_TEST.start) {
    const p = clamp((t - (GYM_HIT2 - 0.50)) / 1.15, 0, 1);
    pose = p > 0 && p < 1 ? posePunch(p, "cross", "focused") : poseBoxingGuard(t, "surprised");
    const stepBack = t > GYM_HIT2 ? clamp((t - GYM_HIT2) * 2.4, 0, 1) * 0.35 : 0;
    fredPos = [GYM_ORIGIN[0], GYM_ORIGIN[1] + 0.12, GYM_ORIGIN[2] + 0.05 + stepBack];
  } else if (t < S_P3.start) {
    // Checking his red wraps curiously before Punch #3
    pose = poseBoxingGuard(t, "surprised");
    fredPos = [GYM_ORIGIN[0], GYM_ORIGIN[1] + 0.12, GYM_ORIGIN[2] + 0.28];
  } else if (t < TWITCH_AT) {
    const p = clamp((t - (GYM_HIT3 - 0.58)) / 1.32, 0, 1);
    pose = t < GYM_HIT3 + 1.1 ? posePunch(p, "haymaker", t < GYM_HIT3 ? "focused" : "surprised") : poseBoxingGuard(t, "surprised");
    const stepBack = t > GYM_HIT3 ? clamp((t - GYM_HIT3) * 2.5, 0, 1) * 0.65 : 0;
    fredPos = [GYM_ORIGIN[0], GYM_ORIGIN[1] + 0.12, GYM_ORIGIN[2] + 0.15 + stepBack];
    fistGlow = t > GYM_HIT3 - 0.25 && t < GYM_HIT3 + 0.45 ? 0.55 : 0;
  } else if (t < SPRINT_AT) {
    // Involuntary elbow twitch + comedy tug-of-war (`poseFightArm`)!
    const u = clamp((t - TWITCH_AT) / 0.35, 0, 1);
    pose = blendPose(poseBoxingGuard(t, "surprised"), poseFightArm(t, 1), u);
    fredPos = [GYM_ORIGIN[0], GYM_ORIGIN[1] + 0.12, GYM_ORIGIN[2] + 0.80];
    fistGlow = 0.48 + Math.sin(t * 24) * 0.14;
    fistColor = "#ff5a6e";
  } else {
    // Panic sprint out the open gym shutter (-X) onto the sunlit Mumbai avenue, turning north (-Z)!
    const dt = t - SPRINT_AT;
    const dur = Math.max(0.5, ACT1_DURATION - SPRINT_AT);
    const u = clamp(dt / dur, 0, 1);
    const runP = posePanicSprint(dt * 14.0, { clutchArm: true, armTwitch: u > 0.65 ? (u - 0.65) * 1.8 : 0 });
    pose = blendPose(poseFightArm(t, 1), runP, clamp(dt / 0.25, 0, 1));
    // Path: out through shutter from GYM_ORIGIN [16.6, 21.4] -> [6.2, 19.6] -> turning north toward [5.2, 13.6]!
    if (u < 0.62) {
      const k = u / 0.62;
      fredPos = [GYM_ORIGIN[0] - k * (GYM_ORIGIN[0] - 6.2), GYM_ORIGIN[1] * (1 - k * 0.85), (GYM_ORIGIN[2] + 0.8) - k * 1.8];
      fredYaw = -Math.PI / 2 - k * 0.25;
    } else {
      const k = (u - 0.62) / 0.38;
      fredPos = [6.2 - k * 1.0, 0.0, (GYM_ORIGIN[2] - 1.0) - k * (GYM_ORIGIN[2] - 1.0 - 13.6)];
      fredYaw = -Math.PI / 2 - 0.25 - k * (Math.PI / 2 - 0.25); // smoothly facing -Z down the sunlit avenue!
    }
    fistGlow = 0.32 + Math.sin(t * 20) * 0.10;
    fistColor = "#ff5a6e";
  }

  // ---- ACTIVE NPC CHOREOGRAPHY: TRAINING PARTNER WAVING GOODBYE -> STUMBLING BACK IN SHOCK! ----
  // Partner starts inside gym by bench, walks to shutter waving goodbye, pauses on Punch #2,
  // then drops duffle bag and backs rapidly out into the sunlight when Punch #3 blasts past him!
  const partnerExit = moveBetween(
    [GYM_ORIGIN[0] - 1.6, GYM_ORIGIN[1] + 0.12, GYM_ORIGIN[2] + 1.2],
    [GYM_ORIGIN[0] - 3.3, GYM_ORIGIN[1] + 0.12, GYM_ORIGIN[2] - 1.8],
    t,
    S_P1.start + 0.3,
    S_P2.start + 1.2,
  );
  const partnerFlee = moveBetween(
    [GYM_ORIGIN[0] - 3.3, GYM_ORIGIN[1] + 0.12, GYM_ORIGIN[2] - 1.8],
    [GYM_ORIGIN[0] - 6.8, 0.0, GYM_ORIGIN[2] - 3.6],
    t,
    GYM_HIT3 + 0.15,
    GYM_HIT3 + 3.2,
  );
  const partnerPos: V3 = inHook
    ? [GYM_ORIGIN[0] - 4.2, 0.0, GYM_ORIGIN[2] - 2.4]
    : t >= GYM_HIT3 + 0.15
      ? partnerFlee.pos
      : partnerExit.pos;
  const partnerYaw = inHook
    ? 1.1
    : t >= GYM_HIT3 + 0.15
      ? 1.25
      : t >= GYM_HIT2
        ? 0.9
        : partnerExit.yaw;
  const partnerBehavior =
    inHook && k3 >= 0
      ? "backAway"
      : !inHook && t >= GYM_HIT3 + 0.15
        ? "backAway"
        : !inHook && t < S_P1.start + 4.5
          ? "point" // friendly wave goodbye toward Fred!
          : !inHook && partnerExit.moving
            ? "walk"
            : "idle";

  // Reactive sidewalk commuters turning heads (`lookAt`) toward the smoking brick breach!
  const c1 = moveBetween([9.5, 0.13, 24.0], [9.5, 0.13, 12.0], t, 0, 26);
  const c2 = moveBetween([-9.6, 0.13, 8.0], [-9.6, 0.13, 22.0], t, 4, 34);

  // ---- MULTI-ANGLE DIRECTOR CAMERA (rotates shots every 5-12 s per DIRECTION_GITA §2!) ----
  let camPos: V3;
  let camLook: V3;
  let fov = 48;
  let focusBlur = 0;

  if (t < S_HOOK2.start) {
    // Hook Shot 1: Crisp 3/4 gym boxing angle with gentle push-in
    const u = clamp(t / Math.max(0.1, S_HOOK2.start), 0, 1);
    camPos = [GYM_ORIGIN[0] - 2.7 + u * 0.35, GYM_ORIGIN[1] + 1.75, GYM_ORIGIN[2] + 1.4 - u * 0.25];
    camLook = [GYM_ORIGIN[0] + 0.1, GYM_ORIGIN[1] + 1.45, GYM_ORIGIN[2] - 1.1];
    fov = 44;
  } else if (t < S_HOOK3.start) {
    // Hook Shot 2: Tighter side-front angle showing elbow twist + steel chain whip!
    const u = clamp((t - S_HOOK2.start) / Math.max(0.1, S_HOOK3.start - S_HOOK2.start), 0, 1);
    camPos = [GYM_ORIGIN[0] + 2.2 - u * 0.3, GYM_ORIGIN[1] + 1.65 + u * 0.1, GYM_ORIGIN[2] - 2.3 + u * 0.2];
    camLook = [GYM_ORIGIN[0], GYM_ORIGIN[1] + 1.45, GYM_ORIGIN[2] - 0.5];
    fov = 42;
  } else if (t < S_RULES.start) {
    // Hook Shot 3 + Live Title Card: Continuous unobstructed crane sweep from S_HOOK3.start through HOOK_HIT3 & title card!
    const pre = clamp((t - S_HOOK3.start) / Math.max(0.5, S_RULES.start - S_HOOK3.start), 0, 1);
    const post = clamp((t - HOOK_HIT3) / Math.max(0.5, S_RULES.start - HOOK_HIT3), 0, 1);
    camPos = [
      GYM_ORIGIN[0] - 4.2 - pre * 2.2 - post * 3.8,
      GYM_ORIGIN[1] + 2.0 + pre * 0.6 + post * 2.2,
      GYM_ORIGIN[2] - 4.5 - pre * 0.8 - post * 2.6,
    ];
    camLook = [GYM_ORIGIN[0] - 0.3 - post * 0.8, GYM_ORIGIN[1] + 1.65 + post * 0.35, GYM_ORIGIN[2] - 2.9];
    fov = 48 + post * 4;
  } else if (t < S_P1.start) {
    // Wide sunlit establishing dolly framing gym shutter + live Mumbai intersection + commuters
    const u = clamp((t - S_RULES.start) / Math.max(0.1, S_P1.start - S_RULES.start), 0, 1);
    camPos = [5.2 + u * 3.2, 2.5 - u * 0.5, 22.8 - u * 2.2];
    camLook = [GYM_ORIGIN[0] - 0.8, GYM_ORIGIN[1] + 1.6, GYM_ORIGIN[2] - 0.4];
    fov = 50;
  } else if (t < S_P2.start) {
    // Inside gym: Fred + waving training partner heading toward shutter
    const u = clamp((t - S_P1.start) / Math.max(0.1, S_P2.start - S_P1.start), 0, 1);
    camPos = [GYM_ORIGIN[0] + 2.4 - u * 0.4, GYM_ORIGIN[1] + 1.75, GYM_ORIGIN[2] + 2.3];
    camLook = [GYM_ORIGIN[0] - 1.0, GYM_ORIGIN[1] + 1.38, GYM_ORIGIN[2] - 1.1];
    fov = 48;
  } else if (t < S_TEST.start) {
    // Reverse angle from doorway showing training partner pausing in shock + Fred's heavyweight cross!
    camPos = [GYM_ORIGIN[0] - 2.8, GYM_ORIGIN[1] + 1.7, GYM_ORIGIN[2] + 1.6];
    camLook = [GYM_ORIGIN[0], GYM_ORIGIN[1] + 1.45, GYM_ORIGIN[2] - 1.1];
    fov = 46;
  } else if (t < S_P3.start) {
    // Tight macro insert on Fred's red hand-wraps & confused blocky face (auto focusBlur!)
    camPos = [GYM_ORIGIN[0] - 1.55, GYM_ORIGIN[1] + 1.48, GYM_ORIGIN[2] - 1.05];
    camLook = [fredPos[0], fredPos[1] + 1.25, fredPos[2]];
    fov = 34;
    focusBlur = 0.62;
  } else if (t < TWITCH_AT) {
    // Punch #3 Wall Breach exterior hero angle (unobstructed of boulevard trees, continuous drift from S_P3.start!)
    const pre = clamp((t - S_P3.start) / Math.max(0.5, TWITCH_AT - S_P3.start), 0, 1);
    const post = clamp((t - GYM_HIT3) / Math.max(0.5, TWITCH_AT - GYM_HIT3), 0, 1);
    camPos = [
      GYM_ORIGIN[0] - 4.4 - pre * 1.4 - post * 2.2,
      GYM_ORIGIN[1] + 2.05 + pre * 0.35 + post * 0.65,
      GYM_ORIGIN[2] - 4.6 - pre * 0.6 - post * 1.2,
    ];
    camLook = [GYM_ORIGIN[0] - 0.8, GYM_ORIGIN[1] + 1.55, GYM_ORIGIN[2] - 2.4];
    fov = 48;
  } else if (t < SPRINT_AT) {
    // Tight macro insert on Fred fighting his own mutinous glowing right elbow (`focusBlur`)!
    const u = clamp((t - TWITCH_AT) / Math.max(0.1, SPRINT_AT - TWITCH_AT), 0, 1);
    camPos = [fredPos[0] - 1.9 + u * 0.2, fredPos[1] + 1.45, fredPos[2] - 1.65];
    camLook = [fredPos[0], fredPos[1] + 1.15, fredPos[2]];
    fov = 36;
    focusBlur = 0.58;
  } else {
    // Dynamic tracking dolly following Fred sprinting out onto the sunlit Mumbai avenue (exact handoff into Act 2!)
    camPos = [fredPos[0] - 4.8, 1.85, fredPos[2] + 4.4];
    camLook = [fredPos[0] + 0.2, 1.15, fredPos[2] - 1.6];
    fov = 50;
  }

  // Live HUD punch number strictly locked to narration!
  let hudPunch = 0;
  if (inHook) {
    hudPunch = t >= HOOK_HIT3 ? 3 : t >= HOOK_HIT2 ? 2 : t >= HOOK_HIT1 ? 1 : 0;
  } else {
    hudPunch = t >= GYM_HIT3 ? 3 : t >= GYM_HIT2 ? 2 : t >= GYM_HIT1 ? 1 : 0;
  }

  const mood = WORLD_MOODS.sunlitPop;

  return (
    <AbsoluteFill style={{ backgroundColor: mood.fog }}>
      <V010Voice lines={ACT1_SEQ.lines} />
      <V010Sfx cues={ACT1_SFX} lines={ACT1_SEQ.lines} />
      <V010MusicBed src="music/v005_bed_tapri_flat.mp3" volume={0.055} />

      <ThreeCanvas
        width={1920}
        height={1080}
        shadows="percentage"
        dpr={1}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <AimedCamera makeDefault position={camPos} look={camLook} fov={fov} near={0.12} far={1600} />
        <WorldLightingRig mood={mood} target={[fredPos[0], 1, fredPos[2]]} camPos={camPos} t={t} shadowExtent={68} />

        {/* Live Sunlit CinematicCity outside the open gym shutter */}
        <CinematicCity flavor="mumbai" t={t} traffic downtownPlaza plazaLiveMode="normal" />
        <TrafficSignalPost position={[8.6, 0.13, 8.6]} yaw={Math.PI} state="green" walk />

        {/* Sunlit Neighborhood Boxing Gym ("SHAKTI BOXING CLUB") */}
        <GymV010
          position={GYM_ORIGIN}
          k1={k1}
          k2={k2}
          k3={k3}
          droppedDuffle={k3 >= 0.2}
        />

        {/* Articulated "Minecraft+" Fred */}
        <ArticulatedFred
          position={fredPos}
          rotation={[0, fredYaw, 0]}
          pose={pose}
          t={t}
          wraps
          fistGlow={fistGlow}
          fistGlowColor={fistColor}
        />

        {/* Active NPC #1: Fred's Gym Training Partner waving goodbye -> dropping bag & stumbling back! */}
        <NpcActor
          position={partnerPos}
          yaw={partnerYaw}
          look={GYM_FRIEND_LOOK}
          behavior={partnerBehavior}
          lookAt={k3 >= 0 ? BAG_WORLD : fredPos}
          t={t}
        />

        {/* Active Street Commuters reacting & turning heads toward the exploding gym wall! */}
        <NpcActor
          position={c1.pos}
          yaw={c1.yaw}
          look={CROWD_LOOKS[0]}
          behavior={k3 >= 0 ? "backAway" : "walk"}
          lookAt={k3 >= 0 ? BAG_WORLD : undefined}
          t={t}
          phase={0.8}
        />
        <NpcActor
          position={c2.pos}
          yaw={c2.yaw}
          look={CROWD_LOOKS[3]}
          behavior={k3 >= 0 ? "point" : "walk"}
          lookAt={k3 >= 0 ? BAG_WORLD : undefined}
          t={t}
          phase={2.1}
        />

        {/* Crisp Cone-Free Punch #3 Wall Breach Dust & Pressure Ring */}
        <PunchShockwave
          origin={[GYM_ORIGIN[0], GYM_ORIGIN[1] + 1.6, GYM_ORIGIN[2] - 3.6]}
          dir={[0, 0, -1]}
          k={k3}
          radius={5.2}
          life={1.35}
          dustCount={26}
          seed="act1p3"
        />

        <PostFX
          ao={0.8}
          aoRadius={0.8}
          strength={0.26}
          radius={0.36}
          threshold={0.90}
          grade
          exposure={mood.exposure}
          vibrance={mood.vibrance}
          contrast={1.06}
          warmth={0.03}
          vignette={0.10}
          focusBlur={focusBlur}
        />
      </ThreeCanvas>

      {/* Clean Live Title Card over sunlit street chaos (Hook Archetype #4!) */}
      <CinemaTitleOverlay
        title="WHAT IF EVERY PUNCH GOT 10× STRONGER?"
        subtitle="100 JOULES TO PLANET KILLER"
        t={t}
        from={TITLE_START}
        to={TITLE_END}
      />

      {/* Clean Borderless MinimalHud (fades smoothly during title overlay) */}
      <V010Hud
        punchNum={hudPunch}
        accent={t >= TWITCH_AT ? "INVOLUNTARY ARM REFLEX" : undefined}
        accentColor="#ff7a90"
        opacity={t >= TITLE_START && t <= TITLE_END ? 0.15 : 1}
      />
    </AbsoluteFill>
  );
};
