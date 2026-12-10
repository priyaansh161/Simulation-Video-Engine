// AWKWARD SCALE 10 · ACT 1 (Engine v5.4 — Direct Open in Sunlit Shakti Boxing Club, Zero Hook Repetition!):
//   - Opens straight at 0:00 in the vibrant sunlit Mumbai boxing gym ("SHAKTI BOXING CLUB") as Brandon sets up the 2 rules!
//   - Training partner waves goodbye overhead (`wave`) -> Punch #1 (100 J pure leather thump, bag pushes AWAY!) ->
//     Punch #2 (1 kJ heavy thump, bag pushes AWAY!) -> Punch #3 (10 kJ solid terracotta wall explodes, partner flinches & flees!) ->
//     Fred wrestles his mutinous glowing elbow & sprints foot-locked at 5.2 m/s out onto the sunlit Mumbai avenue!
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../../three/AimedCamera";
import { PostFX } from "../../three/PostFX";
import { WORLD_MOODS, WorldLightingRig } from "../../three/WorldMood";
import { CinematicCity } from "../../worlds/CinematicCity";
import { CROWD_LOOKS, NpcActor, moveBetween, npcFace } from "../../three/NpcDirector";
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
import { GymV010 } from "./GymV010";
import { V010Hud } from "./Hud";
import { V010MusicBed, V010Sfx, V010Voice, type V010Cue } from "./VoiceTrack";

export const ACT1_DURATION = ACT1_SEQ.duration;

const S_RULES  = shotOf(ACT1_SEQ.shots, "rules");
const S_P1     = shotOf(ACT1_SEQ.shots, "gym_p1");
const S_P2     = shotOf(ACT1_SEQ.shots, "gym_p2");
const S_TEST   = shotOf(ACT1_SEQ.shots, "gym_test");
const S_P3     = shotOf(ACT1_SEQ.shots, "gym_p3");

const L06 = linePlacement(ACT1_SEQ.lines, "L006");
const L07 = linePlacement(ACT1_SEQ.lines, "L007");
const L09 = linePlacement(ACT1_SEQ.lines, "L009");
const L10 = linePlacement(ACT1_SEQ.lines, "L010");

// Exact word-synced gym punch contact timestamps (zero duplicate punches!)
const GYM_HIT1  = L06.start + at(VO_TRACKS.L006, "lands");
const GYM_HIT2  = L07.start + at(VO_TRACKS.L007, "hits");
const GYM_HIT3  = L09.start + at(VO_TRACKS.L009, "cracks");
const TWITCH_AT = L10.start + at(VO_TRACKS.L010, "elbow");
const SPRINT_AT = L10.start + at(VO_TRACKS.L010, "sprint");

// Gym world origin sits cleanly in the wide-open SE plaza of CinematicCity (x=13.1..20.1, z=17.1..24.1)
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
  { at: GYM_HIT1 - 0.02, file: "sfx/v010_bag_thump.mp3", volume: 1.55, duration: 0.36, punch: true },
  { at: GYM_HIT2 - 0.02, file: "sfx/v010_bag_thump.mp3", volume: 1.95, duration: 0.36, punch: true },
  { at: GYM_HIT3 - 0.42, file: "sfx/v010_bag_wall_breach.mp3", volume: 1.90, duration: 3.6, punch: true },
  { at: TWITCH_AT, file: "sfx/v003_power_up.mp3", volume: 0.55, duration: 1.8 },
  { at: SPRINT_AT, file: "sfx/footsteps_run.mp3", volume: 0.55, duration: Math.max(1, ACT1_DURATION - SPRINT_AT) },
];

export const V010Act1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const k1 = t - GYM_HIT1;
  const k2 = t - GYM_HIT2;
  const k3 = t - GYM_HIT3;

  let fredPos: V3 = [GYM_ORIGIN[0], GYM_ORIGIN[1] + 0.12, GYM_ORIGIN[2] + 0.05];
  let fredYaw = Math.PI; // facing -Z straight toward the 45 kg heavy bag!
  let pose: ArticulatedPose = poseBoxingGuard(t, "calm");
  let fistGlow = 0;
  let fistColor = "#7fe9ff";

  if (t < S_P2.start) {
    const p = clamp((t - (GYM_HIT1 - 0.45)) / 1.05, 0, 1);
    pose = p > 0 && p < 1 ? posePunch(p, "jab", "calm") : poseBoxingGuard(t, "calm");
  } else if (t < S_TEST.start) {
    const p = clamp((t - (GYM_HIT2 - 0.50)) / 1.15, 0, 1);
    pose = p > 0 && p < 1 ? posePunch(p, "cross", "focused") : poseBoxingGuard(t, "surprised");
    const stepBack = t > GYM_HIT2 ? clamp((t - GYM_HIT2) * 2.4, 0, 1) * 0.35 : 0;
    fredPos = [GYM_ORIGIN[0], GYM_ORIGIN[1] + 0.12, GYM_ORIGIN[2] + 0.05 + stepBack];
  } else if (t < S_P3.start) {
    pose = poseBoxingGuard(t, "surprised");
    fredPos = [GYM_ORIGIN[0], GYM_ORIGIN[1] + 0.12, GYM_ORIGIN[2] + 0.28];
  } else if (t < TWITCH_AT) {
    const p = clamp((t - (GYM_HIT3 - 0.58)) / 1.32, 0, 1);
    pose = t < GYM_HIT3 + 1.1 ? posePunch(p, "haymaker", t < GYM_HIT3 ? "focused" : "surprised") : poseBoxingGuard(t, "surprised");
    const stepBack = t > GYM_HIT3 ? clamp((t - GYM_HIT3) * 2.5, 0, 1) * 0.65 : 0;
    fredPos = [GYM_ORIGIN[0], GYM_ORIGIN[1] + 0.12, GYM_ORIGIN[2] + 0.15 + stepBack];
    fistGlow = t > GYM_HIT3 - 0.25 && t < GYM_HIT3 + 0.45 ? 0.55 : 0;
  } else if (t < SPRINT_AT) {
    const u = clamp((t - TWITCH_AT) / 0.35, 0, 1);
    pose = blendPose(poseBoxingGuard(t, "surprised"), poseFightArm(t, 1), u);
    fredPos = [GYM_ORIGIN[0], GYM_ORIGIN[1] + 0.12, GYM_ORIGIN[2] + 0.80];
    fistGlow = 0.48 + Math.sin(t * 24) * 0.14;
    fistColor = "#ff5a6e";
  } else {
    // FOOT-LOCKED REAL SPRINT out the open gym shutter (-X) onto the sunlit Mumbai avenue, banking north (-Z)!
    const dt = Math.max(0, t - SPRINT_AT);
    const dur = Math.max(0.5, ACT1_DURATION - SPRINT_AT);
    const speed = 5.2;
    const dist = dt * speed;
    const u = clamp(dt / dur, 0, 1);
    const leg1 = 10.6;
    if (dist < leg1) {
      const k = dist / leg1;
      fredPos = [GYM_ORIGIN[0] - k * (GYM_ORIGIN[0] - 6.0), GYM_ORIGIN[1] * (1 - k * 0.9), (GYM_ORIGIN[2] + 0.8) - k * 1.0];
      fredYaw = -Math.PI / 2 - k * 0.14;
    } else {
      const rem = dist - leg1;
      const turn = clamp(rem / 3.2, 0, 1);
      fredPos = [6.0 - turn * 0.2, 0.0, (GYM_ORIGIN[2] - 0.2) - rem];
      fredYaw = -Math.PI / 2 - 0.14 - turn * (Math.PI / 2 - 0.14);
    }
    const runP = posePanicSprint(dist * 2.24, { clutchArm: true, armTwitch: u > 0.65 ? (u - 0.65) * 1.8 : 0 });
    pose = blendPose(poseFightArm(t, 1), runP, clamp(dt / 0.22, 0, 1));
    fistGlow = 0.34 + Math.sin(t * 20) * 0.10;
    fistColor = "#ff5a6e";
  }

  // ---- ACTIVE NPC CHOREOGRAPHY: TRAINING PARTNER WAVING GOODBYE -> FLINCHING & FLEEING ON BREACH! ----
  const partnerExit = moveBetween(
    [GYM_ORIGIN[0] - 1.5, GYM_ORIGIN[1] + 0.12, GYM_ORIGIN[2] + 1.0],
    [GYM_ORIGIN[0] - 3.3, GYM_ORIGIN[1] + 0.12, GYM_ORIGIN[2] - 1.6],
    t,
    S_P1.start + 3.0,
    S_P1.start + 5.8,
  );
  const partnerFlee = moveBetween(
    [GYM_ORIGIN[0] - 3.3, GYM_ORIGIN[1] + 0.12, GYM_ORIGIN[2] - 1.6],
    [GYM_ORIGIN[0] - 8.2, 0.0, GYM_ORIGIN[2] - 5.2],
    t,
    GYM_HIT3 + 0.55,
    GYM_HIT3 + 2.0,
  );
  const partnerPos: V3 = t >= GYM_HIT3 + 0.55 ? partnerFlee.pos : partnerExit.pos;
  const partnerYaw =
    t >= GYM_HIT3 + 0.55 && partnerFlee.moving
      ? partnerFlee.yaw
      : partnerExit.moving
        ? partnerExit.yaw
        : npcFace(partnerPos, t >= GYM_HIT2 ? BAG_WORLD : fredPos);
  const partnerBehavior =
    k3 >= 0 && k3 < 0.58
      ? "flinch"
      : partnerFlee.moving
        ? "sprint"
        : k3 >= 0
          ? "backAway"
          : t >= S_P1.start && t < S_P1.start + 3.0
            ? "wave"
            : partnerExit.moving
              ? "walk"
              : t >= S_P1.start + 5.8 && t < S_P2.start + 1.0
                ? "wave"
                : "idle";

  const c1 = moveBetween([9.5, 0.13, 24.0], [9.5, 0.13, 12.0], t, 0, 8.0);
  const c2 = moveBetween([-9.6, 0.13, 8.0], [-9.6, 0.13, 20.0], t, 3, 11.0);

  // ---- MULTI-ANGLE DIRECTOR CAMERA ----
  let camPos: V3;
  let camLook: V3;
  let fov = 48;
  let focusBlur = 0;

  if (t < S_P1.start) {
    // Wide sunlit establishing dolly framing Shakti Boxing Club shutter + live Mumbai intersection
    const u = clamp((t - S_RULES.start) / Math.max(0.1, S_P1.start - S_RULES.start), 0, 1);
    camPos = [5.2 + u * 3.2, 2.5 - u * 0.5, 22.8 - u * 2.2];
    camLook = [GYM_ORIGIN[0] - 0.8, GYM_ORIGIN[1] + 1.6, GYM_ORIGIN[2] - 0.4];
    fov = 50;
  } else if (t < S_P2.start) {
    const u = clamp((t - S_P1.start) / Math.max(0.1, S_P2.start - S_P1.start), 0, 1);
    camPos = [GYM_ORIGIN[0] + 2.4 - u * 0.4, GYM_ORIGIN[1] + 1.75, GYM_ORIGIN[2] + 2.3];
    camLook = [GYM_ORIGIN[0] - 1.0, GYM_ORIGIN[1] + 1.38, GYM_ORIGIN[2] - 1.1];
    fov = 48;
  } else if (t < S_TEST.start) {
    const u = clamp((t - S_P2.start) / Math.max(0.1, S_TEST.start - S_P2.start), 0, 1);
    camPos = [GYM_ORIGIN[0] - 2.8 + u * 0.25, GYM_ORIGIN[1] + 1.7, GYM_ORIGIN[2] + 1.6 - u * 0.2];
    camLook = [GYM_ORIGIN[0], GYM_ORIGIN[1] + 1.45, GYM_ORIGIN[2] - 1.1];
    fov = 46;
  } else if (t < S_P3.start) {
    const u = clamp((t - S_TEST.start) / Math.max(0.1, S_P3.start - S_TEST.start), 0, 1);
    camPos = [GYM_ORIGIN[0] - 1.55 + u * 0.12, GYM_ORIGIN[1] + 1.48, GYM_ORIGIN[2] - 1.05];
    camLook = [fredPos[0], fredPos[1] + 1.25, fredPos[2]];
    fov = 34;
    focusBlur = 0.62;
  } else if (t < TWITCH_AT) {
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
    const u = clamp((t - TWITCH_AT) / Math.max(0.1, SPRINT_AT - TWITCH_AT), 0, 1);
    camPos = [fredPos[0] - 1.9 + u * 0.2, fredPos[1] + 1.45, fredPos[2] - 1.65];
    camLook = [fredPos[0], fredPos[1] + 1.15, fredPos[2]];
    fov = 36;
    focusBlur = 0.58;
  } else {
    camPos = [fredPos[0] - 4.8, 1.85, fredPos[2] + 4.4];
    camLook = [fredPos[0] + 0.2, 1.15, fredPos[2] - 1.6];
    fov = 50;
  }

  const hudPunch = t >= GYM_HIT3 ? 3 : t >= GYM_HIT2 ? 2 : t >= GYM_HIT1 ? 1 : 0;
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

        <CinematicCity flavor="mumbai" t={t} traffic downtownPlaza plazaLiveMode="normal" />
        <TrafficSignalPost position={[8.6, 0.13, 8.6]} yaw={Math.PI} state="green" walk />

        <GymV010
          position={GYM_ORIGIN}
          k1={k1}
          k2={k2}
          k3={k3}
          droppedDuffle={k3 >= 0.2}
        />

        <ArticulatedFred
          position={fredPos}
          rotation={[0, fredYaw, 0]}
          pose={pose}
          t={t}
          wraps
          fistGlow={fistGlow}
          fistGlowColor={fistColor}
        />

        <NpcActor
          position={partnerPos}
          yaw={partnerYaw}
          look={GYM_FRIEND_LOOK}
          behavior={partnerBehavior}
          lookAt={k3 >= 0 ? BAG_WORLD : fredPos}
          t={t}
        />

        <NpcActor
          position={c1.pos}
          yaw={k3 >= 0 ? npcFace(c1.pos, BAG_WORLD) : c1.yaw}
          look={CROWD_LOOKS[0]}
          behavior={k3 >= 0 && k3 < 0.7 ? "flinch" : k3 >= 0 ? "backAway" : c1.moving ? "walk" : "idle"}
          lookAt={k3 >= 0 ? BAG_WORLD : undefined}
          t={t}
          phase={0.8}
        />
        <NpcActor
          position={c2.pos}
          yaw={k3 >= 0 ? npcFace(c2.pos, BAG_WORLD) : c2.yaw}
          look={CROWD_LOOKS[3]}
          behavior={k3 >= 0 && k3 < 0.7 ? "flinch" : k3 >= 0 ? "point" : c2.moving ? "walk" : "idle"}
          lookAt={k3 >= 0 ? BAG_WORLD : undefined}
          t={t}
          phase={2.1}
        />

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
          strength={0.30}
          radius={0.38}
          threshold={0.90}
          grade
          exposure={mood.exposure}
          vibrance={mood.vibrance}
          contrast={1.04}
          warmth={0.04}
          vignette={0.06}
          focusBlur={focusBlur}
        />
      </ThreeCanvas>

      <CinemaTitleOverlay
        title="WHAT IF EVERY PUNCH GOT 10× STRONGER?"
        subtitle="100 JOULES TO PLANET KILLER"
        t={t}
        from={0.4}
        to={4.6}
      />

      <V010Hud
        punchNum={hudPunch}
        accent={t >= TWITCH_AT ? "INVOLUNTARY ARM REFLEX" : undefined}
        accentColor="#ff7a90"
        opacity={t >= 0.4 && t <= 4.6 ? 0.20 : 1}
      />
    </AbsoluteFill>
  );
};
