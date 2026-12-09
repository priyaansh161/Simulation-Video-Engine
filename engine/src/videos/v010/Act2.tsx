// AWKWARD SCALE 10 · ACT 2 (Engine v5.4 — Active NPCs, Friends, Police Cruiser, Collateral Destruction & First Recoil Launch!):
//   - Punch #4 (100 kJ — Boulevard Tree): Friend by the chai kiosk smiles & waves hello -> tree snaps clean in half right next
//     to him -> friend freezes mid-wave & sprints behind the awning while commuters pull out smartphones filming!
//   - Punch #5 (1 MJ, Mach 2.4 — Steel Lamppost): Glossy PoliceCruiser screeches in with red/blue strobes; Sergeant steps out
//     raising a hand to stop Fred -> Fred waves him back too late -> lamppost snaps like a javelin, red wraps shred into embers,
//     storefront glass bursts, surrounding traffic signal whips & flickers, Sergeant staggers back, Fred skids 2 m!
//   - Punch #6 (10 MJ, Mach 7.7 — Parked Sedan): Police Drone drops overhead -> sedan cartwheels 40 m down the avenue while
//     bystanders dive for cover and recoil slides Fred 8 m backward!
//   - Punch #7 (100 MJ, Mach 24.2 — 11-Ton BEST Red Bus): VERY FIRST IMPACT FRAME (Tier 1 Low 0.38!) -> bus heaves airborne,
//     corner traffic signal & nearby streetlamp SNAP & TOPPLE onto the asphalt, AND Newton's 3rd Law recoil launches Fred
//     backward over the sunlit rooftops while the Sergeant & whole street stare straight up at the sky!
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../../three/AimedCamera";
import { PostFX } from "../../three/PostFX";
import { WORLD_MOODS, WorldLightingRig, lerpWorldMood } from "../../three/WorldMood";
import { CinematicCity } from "../../worlds/CinematicCity";
import {
  CROWD_LOOKS,
  NpcActor,
  PoliceCruiser,
  RESPONDER_LOOKS,
  SurveillanceDrone,
  moveBetween,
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
const HIT4 = L12.start + at(VO_TRACKS.L012, "four");
const HIT5 = L15.start + at(VO_TRACKS.L015, "five");
const HIT6 = L18.start + at(VO_TRACKS.L018, "six");
const HIT7 = L20.start + at(VO_TRACKS.L020, "seven");
const LAUNCH7 = L21.start + at(VO_TRACKS.L021, "launches");

const TREE_POS: V3 = [7.6, 0.13, 8.2];
const LAMP_POS: V3 = [6.8, 0.13, 2.2];
const SEDAN_POS: V3 = [2.2, 0.0, -3.5];
const BUS_POS: V3   = [0.4, 0.0, -10.2];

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

const ACT2_SFX: V010Cue[] = [
  { at: 0, file: "sfx/v005_mumbai_street.mp3", volume: 0.25, duration: ACT2_DURATION },
  { at: 0, file: "sfx/footsteps_run.mp3", volume: 0.50, duration: HIT4 - 0.3 },
  { at: HIT4 - 0.06, file: "sfx/v002_wood_rip.mp3", volume: 0.92, duration: 2.8 },
  { at: S_POLICE.start + 0.4, file: "sfx/v010_police_siren_pass.mp3", volume: 0.72, duration: 4.0 },
  { at: HIT5 - 0.06, file: "sfx/sonic_boom.mp3", volume: 0.88, duration: 3.0 },
  { at: HIT5 + 0.05, file: "sfx/v002_near_miss_metal.mp3", volume: 0.82, duration: 2.6 },
  { at: HIT6 - 0.06, file: "sfx/v004_red_blast.mp3", volume: 0.86, duration: 3.2 },
  { at: HIT7 - 0.06, file: "sfx/v009_gravity_snap_impact.mp3", volume: 0.98, duration: 4.2 },
  { at: LAUNCH7, file: "sfx/wind_rush.mp3", volume: 0.62, duration: Math.max(2, ACT2_DURATION - LAUNCH7) },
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
  const k7 = t - HIT7;

  // ---- FRED MOTION & ARTICULATED POSE ALONG MUMBAI AVENUE (-Z) ----
  let fredPos: V3 = [5.2, 0, 13.6];
  let fredYaw = Math.PI; // facing -Z down the sunlit avenue!
  let pose: ArticulatedPose = posePanicSprint(t * 14, { clutchArm: true });
  let fistGlow = 0.25;
  let fistColor = "#ff5a6e";
  const wrapsOn = t < HIT5; // Red hand-wraps shred into embers on Punch #5 Mach 2.4!

  if (t < HIT4 - 0.65) {
    // Sprinting from Act 1 seam [5.2, 13.6] toward roadside tree [6.8, 9.6]
    const u = clamp(t / Math.max(0.1, HIT4 - 0.65), 0, 1);
    fredPos = [5.2 + u * 1.6, 0, 13.6 - u * 4.0];
    pose = posePanicSprint(t * 14.2, { clutchArm: true, armTwitch: u > 0.7 ? (u - 0.7) * 2.5 : 0 });
  } else if (t < HIT4 + 1.4) {
    // Punch #4 on roadside tree!
    const p = clamp((t - (HIT4 - 0.65)) / 1.45, 0, 1);
    fredPos = [6.8, 0, 9.6];
    fredYaw = Math.PI - 0.28;
    pose = posePunch(p, "haymaker", t < HIT4 ? "panicked" : "surprised");
    fistGlow = 0.62;
  } else if (t < S_POLICE.start + 1.8) {
    // Sprinting past stunned commuters toward intersection & flashing police cruiser
    const u = clamp((t - (HIT4 + 1.4)) / Math.max(0.1, S_POLICE.start + 1.8 - (HIT4 + 1.4)), 0, 1);
    fredPos = [6.8 - u * 1.1, 0, 9.6 - u * 6.0];
    pose = posePanicSprint(t * 14.5, { glanceBack: u < 0.4 ? 0.7 : 0, clutchArm: true });
  } else if (t < HIT5 - 0.62) {
    // Fighting own arm & frantically waving Sergeant back!
    fredPos = [5.7, 0, 3.6];
    pose = poseFightArm(t, 1);
    fistGlow = 0.55 + Math.sin(t * 28) * 0.15;
  } else if (t < HIT5 + 2.2) {
    // Punch #5 (Mach 2.4 Lamppost) + 2 m sneaker skid back!
    const p = clamp((t - (HIT5 - 0.62)) / 1.38, 0, 1);
    const skid = k5 > 0 ? clamp(k5 * 1.8, 0, 1) * 2.1 : 0;
    fredPos = [5.7, 0, 3.6 + skid];
    fredYaw = Math.PI - 0.35;
    pose = k5 > 0.65 ? poseSkidLand(clamp(1.2 - k5 * 0.4, 0.2, 1)) : posePunch(p, "haymaker", "grimace");
    fistGlow = k5 < 0.45 ? 0.85 : 0.2;
    fistColor = "#7fe9ff";
  } else if (t < HIT6 - 0.62) {
    // Dodges wide into the open road lane toward the parked blue sedan!
    const u = clamp((t - (HIT5 + 2.2)) / Math.max(0.1, HIT6 - 0.62 - (HIT5 + 2.2)), 0, 1);
    fredPos = [5.7 - u * 3.5, 0, 5.7 - u * 7.8];
    fredYaw = Math.PI + 0.18 * (1 - u);
    pose = posePanicSprint(t * 14.8, { clutchArm: true, armTwitch: u > 0.75 ? (u - 0.75) * 3 : 0 });
  } else if (t < HIT6 + 2.5) {
    // Punch #6 (10 MJ Sedan) + 8 m smoking-sneaker skid backward!
    const p = clamp((t - (HIT6 - 0.62)) / 1.38, 0, 1);
    const skid = k6 > 0 ? clamp(k6 * 1.15, 0, 1) * 6.5 : 0;
    fredPos = [2.2, 0, -2.1 + skid];
    pose = k6 > 0.55 ? poseSkidLand(clamp(1.3 - k6 * 0.35, 0.2, 1)) : posePunch(p, "haymaker", "grimace");
    fistGlow = k6 < 0.5 ? 0.92 : 0.25;
    fistColor = "#7fe9ff";
  } else if (t < HIT7 - 0.65) {
    // Scrambling forward trying to steer around -> arm locks right in front of the 11-ton BEST Red Bus!
    const u = clamp((t - (HIT6 + 2.5)) / Math.max(0.1, HIT7 - 0.65 - (HIT6 + 2.5)), 0, 1);
    fredPos = [2.2 - u * 1.8, 0, 4.4 - u * 12.8];
    pose = u < 0.72 ? posePanicSprint(t * 14.5, { clutchArm: true }) : blendPose(posePanicSprint(t * 14.5), poseFightArm(t, 1), (u - 0.72) / 0.28);
  } else if (t < HIT7 + 0.55) {
    // PUNCH #7 (100 MJ BEST RED BUS — TIER 1 IMPACT FRAME!)
    const p = clamp((t - (HIT7 - 0.65)) / 1.45, 0, 1);
    fredPos = [0.4, 0, -8.4];
    pose = posePunch(p, "haymaker", "grimace");
    fistGlow = 0.98;
    fistColor = "#7fe9ff";
  } else {
    // NEWTON'S THIRD LAW RECOIL LAUNCH! Rips Fred off the asphalt & sends him hurtling backward (+Z & +Y) over the rooftops!
    const dt = t - (HIT7 + 0.55);
    const u = clamp(dt / 0.22, 0, 1);
    pose = blendPose(posePunch(0.75, "haymaker", "panicked"), poseRecoilFlight(t), u);
    const rx = 0.4 + Math.sin(dt * 0.6) * 0.8;
    const ry = 0.2 + dt * 6.5 - 0.22 * dt * dt;
    const rz = -8.4 + dt * 11.8;
    fredPos = [rx, Math.max(0.2, Math.min(28, ry)), rz];
    fistGlow = 0.35;
    fistColor = "#7fe9ff";
  }

  // ---- ACTIVE NPC CHOREOGRAPHY (Owner feedback: friends, sergeant, commuters ACTING & IMPACTED!) ----
  // 1. Waving Street Friend by Chai Stall [10.4, 0.13, 9.0]: waves hello -> freezes & sprints behind awning when tree snaps!
  const friendFlee = moveBetween([10.4, 0.13, 9.0], [14.8, 0.13, 12.6], t, HIT4 + 0.28, HIT4 + 2.8);
  const friendPos: V3 = k4 >= 0.28 ? friendFlee.pos : [10.4, 0.13, 9.0];
  const friendBeh = k4 >= 0.28 ? (friendFlee.moving ? "sprint" : "backAway") : "point"; // waving hello!

  // 2. Police Cruiser pulling across lane [1.5, 0, -0.8] -> rocks visibly on suspension from Punches #5/#6/#7!
  const cruiserDrive = moveBetween([-14.0, 0, 0.6], [-2.8, 0, 0.6], t, S_POLICE.start - 0.6, S_POLICE.start + 2.2);
  const cruiserRock =
    (k5 >= 0 && k5 < 1.2 ? Math.sin(k5 * 22) * Math.exp(-k5 * 3.5) * 0.14 : 0) +
    (k6 >= 0 && k6 < 1.4 ? Math.sin(k6 * 20) * Math.exp(-k6 * 3.0) * 0.18 : 0) +
    (k7 >= 0 && k7 < 1.8 ? Math.sin(k7 * 18) * Math.exp(-k7 * 2.4) * 0.24 : 0);

  // 3. Police Sergeant steps out raising hand to stop Fred -> staggers backward on Punch #5 -> looks straight up at sky on Punch #7!
  const sgtStep = moveBetween([-1.8, 0, 1.8], [1.6, 0, 2.0], t, S_POLICE.start + 2.2, S_POLICE.start + 4.4);
  const sgtStagger = moveBetween([1.6, 0, 2.0], [-2.2, 0, 2.8], t, HIT5 + 0.08, HIT5 + 1.8);
  const sgtPos: V3 = t < S_POLICE.start + 2.2 ? [-1.8, 0, 1.8] : k5 >= 0.08 ? sgtStagger.pos : sgtStep.pos;
  const sgtBeh =
    t < S_POLICE.start + 2.2
      ? "idle"
      : k5 < 0.08
        ? sgtStep.moving
          ? "walk"
          : "cordon"
        : k5 < 2.2
          ? "backAway"
          : k7 >= 0.5
            ? "point" // pointing straight up at airborne Fred!
            : "cordon";

  // 4. Commuter filming on live SmartphoneScreen + bystanders diving back on Punch #6!
  const diveCrowd = moveBetween([9.8, 0.13, -3.2], [13.8, 0.13, -1.8], t, HIT6 + 0.1, HIT6 + 2.0);

  // ---- MULTI-ANGLE DIRECTOR CAMERA (rotates shots every 5-11 s, continuous sunlit world!) ----
  let camPos: V3;
  let camLook: V3;
  let fov = 48;
  let focusBlur = 0;

  if (t < S_P4.start + 1.2) {
    // Shot 1: Framing Fred sprinting + waving street friend by chai stall & thick boulevard tree!
    camPos = [1.8, 1.65, 13.8];
    camLook = [8.2, 1.4, 8.6];
    fov = 48;
  } else if (t < S_POLICE.start) {
    // Shot 2: Dynamic side-reverse watching Punch #4 snap the tree + waving friend bolting for cover!
    const pull = clamp(k4 / 2.2, 0, 1);
    camPos = [2.2 - pull * 1.4, 1.7 + pull * 0.6, 12.6 + pull * 1.2];
    camLook = [7.8, 1.6, 8.2 - pull * 2.5];
    fov = 50;
  } else if (t < HIT5 - 1.4) {
    // Shot 3: Low cruiser-angle showing PoliceCruiser strobes + Sergeant stepping out raising hand to stop Fred!
    const u = clamp((t - S_POLICE.start) / Math.max(0.1, HIT5 - 1.4 - S_POLICE.start), 0, 1);
    camPos = [-4.6 + u * 1.8, 1.55, 6.8 - u * 1.2];
    camLook = [3.2, 1.35, 2.4];
    fov = 46;
  } else if (t < S_P6.start) {
    // Shot 4: Hero impact angle on Punch #5 (Mach 2.4 lamppost, wraps shredding, shop glass bursting, Sergeant staggering!)
    const pull = clamp(k5 / 2.6, 0, 1);
    camPos = [0.2 - pull * 2.2, 1.65 + pull * 1.1, 7.6 + pull * 2.4];
    camLook = [4.6, 1.55, 2.2 - pull * 3.5];
    fov = 50;
  } else if (t < S_P7_PRE.start) {
    // Shot 5: Wide dolly tracking Police Drone + Punch #6 flipping blue sedan 40 m down the sunlit canyon!
    const pull = clamp(k6 / 2.6, 0, 1);
    camPos = [-4.2 - pull * 2.6, 2.1 + pull * 1.6, 3.8 + pull * 4.5];
    camLook = [1.6, 1.5, -4.2 - pull * 7.0];
    fov = 52;
  } else if (t < HIT7 + 1.8) {
    // Shot 6: Hero 3/4 action angle for Punch #7 BEST Red Bus (Tier 1 Impact Frame + snapping traffic signal!)
    const pull = clamp(k7 / 1.8, 0, 1);
    camPos = [5.8 + pull * 3.2, 1.8 + pull * 1.5, -3.2 + pull * 4.4];
    camLook = [0.2, 1.6 + pull * 1.2, -10.4 - pull * 5.0];
    fov = 48 + pull * 5;
  } else if (t < LAUNCH7 + 1.8) {
    // Shot 7: Quick low ground-up cutaway past the Sergeant & commuters whipping their heads STRAIGHT UP watching Fred fly overhead!
    camPos = [-0.8, 1.2, 5.4];
    camLook = [fredPos[0], fredPos[1] + 0.5, fredPos[2]];
    fov = 54;
  } else {
    // Shot 8 (Active 6.4 s Aerial Spectacle Stretch): Sweeping sunlit skyscraper-canyon follow sailing backward with Fred!
    camPos = [fredPos[0] + 6.8, fredPos[1] + 2.4, fredPos[2] + 8.8];
    camLook = [fredPos[0] - 0.5, fredPos[1] + 0.4, fredPos[2] - 8.0];
    fov = 54;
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
          <AimedCamera makeDefault position={camPos} look={camLook} fov={fov} near={0.12} far={1800} />
          <WorldLightingRig mood={mood} target={[fredPos[0], 1, fredPos[2]]} camPos={camPos} t={t} shadowExtent={76} />

          {/* Flagship Sunlit CinematicCity + Downtown Times Square Plaza visible down -Z! */}
          <CinematicCity
            flavor="mumbai"
            t={t}
            traffic={false}
            downtownPlaza
            plazaLiveMode={k6 >= 0 ? "aerial" : "normal"}
            plazaHeadline="SHOCKWAVES REPORTED ON AVENUE"
            plazaSubline="LIVE SKYCAM · POLICE CORDON ACTIVE"
          />

          {/* Gym sits intact/breached behind Fred at corner [13.2, 0.13, 18.0] for full world continuity! */}
          <GymV010 position={GYM_ORIGIN} k3={25} droppedDuffle />

          {/* Live Flush Avenue Billboard */}
          <PlazaBillboard
            position={[-15.65, 11.8, -24.0]}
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
            position={[8.6, 0.13, 8.6]}
            yaw={Math.PI}
            baseState="green"
            walk={k5 < 0}
            blastK={k5}
            severity={0.65}
            pushDir={[0.4, 0.9]}
          />
          <ReactiveTrafficSignal
            position={[-8.6, 0.13, -8.6]}
            yaw={0}
            baseState="red"
            blastK={k7}
            severity={1.0}
            pushDir={[-0.5, -0.85]}
          />
          <ReactiveStreetLamp position={[8.8, 0.13, -12]} armSign={-1} blastK={k7} topple pushDir={[0.6, -0.8]} />
          <ReactiveStreetLamp position={[-8.8, 0.13, 4]} armSign={1} blastK={k6} topple={false} pushDir={[-0.7, 0.7]} />

          {/* PRIMARY DESTRUCTIBLE HERO TARGETS (#4 Tree, #5 Lamppost, #6 Sedan, #7 BEST Red Bus!) */}
          <DestructibleTree position={TREE_POS} hitK={k4} dir={[0.15, 0, -1]} />
          <DestructibleLamppost position={LAMP_POS} hitK={k5} dir={[0.2, 0, -1]} />
          <DestructibleSedan position={SEDAN_POS} hitK={k6} color="#287ad6" />
          <DestructibleBestBus position={BUS_POS} hitK={k7} />

          {/* Glittering shattered storefront glass on Mach 2.4 (#5) & Bus (#7) shockwaves! */}
          <ReactiveGlassBurst origin={[10.5, 0, 2.2]} blastK={k5} count={28} seed="gl5" />
          <ReactiveGlassBurst origin={[-10.5, 0, -10.2]} blastK={k7} count={36} seed="gl7" />

          {/* ACTIVE NPC CAST: Waving Street Friend, Commuters Filming, Flashing PoliceCruiser + Sergeant, SurveillanceDrone! */}
          <NpcActor
            position={friendPos}
            yaw={k4 >= 0.28 ? friendFlee.yaw : -1.8}
            look={FRIEND_STREET_LOOK}
            behavior={friendBeh}
            lookAt={k4 >= 0.28 ? undefined : fredPos}
            t={t}
          />
          {/* Commuter holding live SmartphoneScreen filming Fred */}
          <NpcActor
            position={[9.6, 0.13, 4.6]}
            yaw={-1.55}
            look={CROWD_LOOKS[0]}
            behavior={k7 >= 0.5 ? "point" : "raiseDevice"}
            lookAt={fredPos}
            t={t}
            holdR={<SmartphoneScreen position={[0, -0.05, 0.12]} rotation={[1.4, 0, 0]} mode={k5 >= 0 ? "alert" : "camera"} t={t} />}
          />
          {/* Bystanders diving behind awnings on Punch #6 */}
          <NpcActor
            position={diveCrowd.pos}
            yaw={k6 >= 0.1 ? diveCrowd.yaw : -1.7}
            look={CROWD_LOOKS[3]}
            behavior={k6 >= 0.1 ? (diveCrowd.moving ? "sprint" : "backAway") : "idle"}
            lookAt={fredPos}
            t={t}
            phase={1.4}
          />
          {/* Glossy Police Patrol Cruiser rocking visibly on its suspension from blasts! */}
          <group position={cruiserDrive.pos} rotation={[cruiserRock * 0.4, 0.18, cruiserRock]}>
            <PoliceCruiser
              position={[0, 0, 0]}
              yaw={0}
              t={t}
              strobes={t >= S_POLICE.start - 0.5}
              doorOpen={clamp((t - (S_POLICE.start + 1.8)) / 0.6, 0, 0.85)}
            />
          </group>
          {/* Police Sergeant interacting -> staggering -> pointing straight up at airborne Fred! */}
          <NpcActor
            position={sgtPos}
            yaw={k5 >= 0.08 ? 1.4 : 1.55}
            look={RESPONDER_LOOKS.sergeant}
            behavior={sgtBeh}
            lookAt={fredPos}
            t={t}
          />
          {/* Second officer waving crowd safely back behind cruiser */}
          <NpcActor
            position={[-5.2, 0, 3.6]}
            yaw={0.8}
            look={RESPONDER_LOOKS.police}
            behavior={k7 >= 0.5 ? "point" : "cordon"}
            lookAt={fredPos}
            t={t}
            phase={2.2}
          />
          {/* Surveillance Drone dropping in overhead during Punch #6-#7 */}
          {t >= S_P6.start - 0.5 && (
            <SurveillanceDrone position={[-3.6, 5.2, Math.min(2, fredPos[2] + 3.5)]} t={t} failAge={-1} />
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
          />

          {/* CONE-FREE, BUBBLE-FREE ENGINE v5.4 VOLUMETRIC SHOCKWAVES (#4, #5, #6, #7!) */}
          <PunchShockwave origin={[7.2, 1.2, 8.6]} dir={[0.1, 0, -1]} k={k4} radius={3.6} life={1.1} dustCount={22} seed="a2p4" />
          <PunchShockwave origin={[6.3, 1.15, 2.4]} dir={[0.2, 0, -1]} k={k5} radius={6.8} life={1.35} shredWraps dustCount={30} seed="a2p5" />
          <PunchShockwave origin={[2.2, 1.1, -3.0]} dir={[0, 0, -1]} k={k6} radius={9.2} life={1.45} fiery dustCount={34} seed="a2p6" />
          <PunchShockwave origin={[0.4, 1.15, -9.2]} dir={[0, 0, -1]} k={k7} radius={13.5} life={1.65} fiery dustCount={40} seed="a2p7" />

          <PostFX
            ao={0.8}
            aoRadius={0.85}
            strength={0.28}
            radius={0.38}
            threshold={0.89}
            grade
            exposure={mood.exposure}
            vibrance={mood.vibrance}
            contrast={1.06}
            warmth={0.03}
            vignette={0.10}
            focusBlur={focusBlur}
          />
        </ThreeCanvas>
      </ImpactFrameWrapper>

      <V010Hud
        punchNum={hudPunch}
        accent={t >= LAUNCH7 ? "NEWTON'S 3RD LAW RECOIL LAUNCH" : k5 >= 0 && k6 < 0 ? "SONIC SHOCKWAVE · WRAPS SHREDDED" : undefined}
        accentColor={t >= LAUNCH7 ? "#ff7a90" : "#7fe9ff"}
      />
    </AbsoluteFill>
  );
};
