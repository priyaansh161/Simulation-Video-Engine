// AWKWARD SCALE 10 · ACT 3 (Engine v5.4 — Downtown Times Square Plaza, Skyscrapers, Marine Drive & Arabian Sea Launch):
//   - Downtown Arrival (L022..L023): TimesSquarePlaza billboards flip live to SKYCAM NEWS as Fred skids onto the boulevard!
//   - Punch #8 (1 GJ — 3-Story Corner Building · Tier 2 Impact 0.55, 2 frames): Building shatters into 36 masonry chunks & glass,
//     plaza shoppers sprint indoors as metallic ClosingShutters slam shut, SurveillanceDrone wobbles & crashes, traffic signals snap!
//   - Top-Down Tactical Diagram Cutaway: God's-eye view with animated 62 m PerimeterRing & crimson EMERGENCY ALERT billboards!
//   - Punch #9 (10 GJ — 28-Story Skyscraper · Tier 2+ Impact 0.68, 2 frames): RadiantBlastDome + StylizedFlame + VolumetricSmokeColumn
//     -> recoil rockets Fred across South Mumbai past stunned Marine Drive promenade crowds onto the concrete seawall!
//   - Punch #10 (100 GJ — Marine Drive Seawall · Tier 3 Impact 0.78, 2 frames): 90 m spray curtain skips Fred over the Arabian Sea!
//   - Punches #11 & #12 (1 TJ -> 10 TJ · Tier 3+ Impact 0.82, 3 frames): Downward punches into Engine v5.2 Arabian Sea carve a
//     glowing translucent crown cavity & blast Fred skyward into PlanetPullOut (exact 1,800 m seam into Act 4!).
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../../three/AimedCamera";
import { PostFX } from "../../three/PostFX";
import { WORLD_MOODS, WorldLightingRig, applyAutoExposure, lerpWorldMood } from "../../three/WorldMood";
import { CinematicCity } from "../../worlds/CinematicCity";
import { PlanetPullOut, altAt } from "../../worlds/PlanetPullOut";
import {
  CROWD_LOOKS,
  ClosingShutter,
  HazmatTruck,
  NpcActor,
  PoliceCruiser,
  SurveillanceDrone,
  moveBetween,
} from "../../three/NpcDirector";
import { PlazaBillboard } from "../../three/DiegeticScreen";
import {
  ArticulatedFred,
  blendPose,
  poseFightArm,
  posePunch,
  poseRecoilFlight,
  poseSkidLand,
  type ArticulatedPose,
} from "../../three/ArticulatedFred";
import { PunchShockwave } from "../../three/ShockwaveFX";
import { VolumetricSmokeColumn } from "../../three/CinematicVFX";
import { ImpactFrameWrapper, type ImpactFrameSpec } from "../../kit/ImpactFrame";
import { PerimeterRing } from "../../kit/Director";
import { FrameKick } from "../../three/SpaceKit";
import { at } from "../../lib/voice";
import type { V3 } from "../../physics/sim";
import { ACT3_SEQ, SEAM_3_4_ALT, VO_TRACKS, linePlacement, orbitalSkyAt, pullOutCamSeam, shotOf } from "./data";
import {
  DestructibleCornerBuilding,
  DestructibleSkyscraper,
  MarineDriveCoastV010,
  ReactiveGlassBurst,
  ReactiveStreetLamp,
  ReactiveTrafficSignal,
} from "./PropsV010";
import { V010Hud } from "./Hud";
import { V010MusicBed, V010Sfx, V010Voice, type V010Cue } from "./VoiceTrack";

export const ACT3_DURATION = ACT3_SEQ.duration;

const S_ARRIVE  = shotOf(ACT3_SEQ.shots, "dt_arrive");
const S_P8      = shotOf(ACT3_SEQ.shots, "p8_bldg");
const S_P9      = shotOf(ACT3_SEQ.shots, "p9_tower");
const S_P10     = shotOf(ACT3_SEQ.shots, "p10_seawall");
const S_P11_12  = shotOf(ACT3_SEQ.shots, "p11_12_sea");

const L24 = linePlacement(ACT3_SEQ.lines, "L024");
const L25 = linePlacement(ACT3_SEQ.lines, "L025");
const L26 = linePlacement(ACT3_SEQ.lines, "L026");
const L28 = linePlacement(ACT3_SEQ.lines, "L028");
const L29 = linePlacement(ACT3_SEQ.lines, "L029");

// Exact word-synced punch contact timestamps!
const HIT8  = L24.start + at(VO_TRACKS.L024, "eight");
const HIT9  = L25.start + at(VO_TRACKS.L025, "nine");
const COAST_AT = HIT9 + 2.15;
const HIT10 = L28.start + at(VO_TRACKS.L028, "ten");
const HIT11 = L29.start + at(VO_TRACKS.L029, "eleven");
const HIT12 = L29.start + at(VO_TRACKS.L029, "twelve");
const PULLOUT_AT = L29.end + 0.65;

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

const ACT3_SFX: V010Cue[] = [
  { at: 0, file: "sfx/wind_rush.mp3", volume: 0.48, duration: S_ARRIVE.dur },
  { at: HIT8 - 0.06, file: "sfx/v004_red_blast.mp3", volume: 0.92, duration: 3.6 },
  { at: HIT8 + 0.45, file: "sfx/v010_shutter_slam.mp3", volume: 0.78, duration: 3.5 },
  { at: HIT9 - 0.06, file: "sfx/v004_purple_clash.mp3", volume: 0.96, duration: 4.0 },
  { at: HIT9 + 0.25, file: "sfx/v003_structural_groan.mp3", volume: 0.65, duration: 4.2 },
  { at: HIT10 - 0.06, file: "sfx/v009_ocean_rebound.mp3", volume: 0.92, duration: 3.8 },
  { at: HIT11 - 0.06, file: "sfx/v009_ship_mega_splash.mp3", volume: 0.90, duration: 4.2 },
  { at: HIT12 - 0.06, file: "sfx/v009_gravity_snap_impact.mp3", volume: 1.0, duration: 4.6 },
  { at: PULLOUT_AT, file: "sfx/wind_rush.mp3", volume: 0.62, duration: Math.max(2, ACT3_DURATION - PULLOUT_AT) },
];

export const V010Act3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Gradual Impact Frame Ladder:
  //   #8 Corner Building = Tier 2 Medium (0.55, 2 frames)
  //   #9 28-Story Skyscraper = Tier 2+ (0.68, 2 frames)
  //   #10 Marine Drive Seawall = Tier 3 High (0.78, 2 frames)
  //   #12 Arabian Sea Mega Crown = Tier 3+ (0.82, 3 frames)
  const impacts: ImpactFrameSpec[] = [
    { atFrame: Math.round(HIT8 * fps), intensity: 0.55, durationFrames: 2, cx: 0.48, cy: 0.50, seed: "a3p8" },
    { atFrame: Math.round(HIT9 * fps), intensity: 0.68, durationFrames: 2, cx: 0.52, cy: 0.48, seed: "a3p9" },
    { atFrame: Math.round(HIT10 * fps), intensity: 0.78, durationFrames: 2, cx: 0.50, cy: 0.52, seed: "a3p10" },
    { atFrame: Math.round(HIT12 * fps), intensity: 0.82, durationFrames: 3, cx: 0.50, cy: 0.54, seed: "a3p12" },
  ];

  const k8  = t - HIT8;
  const k9  = t - HIT9;
  const k10 = t - HIT10;
  const k11 = t - HIT11;
  const k12 = t - HIT12;

  const inDowntown = t < COAST_AT;
  const inCoast = t >= COAST_AT && t < PULLOUT_AT;
  const inPullOut = t >= PULLOUT_AT;

  const hudPunch =
    t >= HIT12 ? 12 : t >= HIT11 ? 11 : t >= HIT10 ? 10 : t >= HIT9 ? 9 : t >= HIT8 ? 8 : 7;

  // ==================== PHASE C: UNBROKEN SKYWARD RECOIL ASCENT INTO PLANETPULLOUT (SEAM -> 1,800 m!) ====================
  if (inPullOut) {
    const dt = t - PULLOUT_AT;
    const alt = altAt(dt, [
      [0, 145],
      [ACT3_DURATION - PULLOUT_AT, SEAM_3_4_ALT],
    ]);
    const cam = pullOutCamSeam(alt);
    const sky = orbitalSkyAt(alt, 0.08);
    const rHole = Math.max(45, alt * 0.22);

    return (
      <AbsoluteFill style={{ backgroundColor: sky.fog }}>
        <V010Voice lines={ACT3_SEQ.lines} />
        <V010Sfx cues={ACT3_SFX} lines={ACT3_SEQ.lines} />
        <V010MusicBed src="music/v004_battle_overdrive.mp3" volume={0.058} />

        <ThreeCanvas
          width={1920}
          height={1080}
          shadows="percentage"
          dpr={1}
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <AimedCamera makeDefault position={cam.pos} look={cam.look} fov={cam.fov} near={cam.near} far={cam.far} />
          <FrameKick />
          <ambientLight intensity={0.62} color="#dceeff" />
          <hemisphereLight args={["#9ad4ff", "#5c7058", 0.78]} />
          <directionalLight position={[-12000, 18000, 10000]} intensity={2.25} color="#fff2d6" />
          <PlanetPullOut alt={alt} cam={cam.pos} far={cam.far} vt={t} sky={sky} inner={200} />
          {/* Rising Mumbai Harbor glowing steam & shock plume (fades smoothly to 0 before 1,800 m seam into Act 4!) */}
          <VolumetricSmokeColumn
            position={[0, 12, 0]}
            radius={Math.max(35, rHole * 0.35)}
            height={Math.max(120, alt * 0.42)}
            count={40}
            t={t * 1.4}
            smokeColor="#e4f4ff"
            fireGlow={0.35}
            opacity={0.78 * clamp((ACT3_DURATION - t) / 1.1, 0, 1)}
            seed="p12climb"
          />
          <PostFX ao={0.65} aoRadius={Math.max(1.5, alt * 0.008)} strength={0.32} radius={0.40} threshold={0.86} />
        </ThreeCanvas>

        <V010Hud punchNum={12} accent="SKYWARD RECOIL ASCENT" accentColor="#7fe9ff" />
      </AbsoluteFill>
    );
  }

  // ==================== PHASE B: MARINE DRIVE SEAWALL & ENGINE v5.2 ARABIAN SEA (Punches #10, #11, #12!) ====================
  if (inCoast) {
    let fredPos: V3 = [0, 2.5, 5.0];
    const fredYaw = Math.PI; // facing -Z out across the open Arabian Sea!
    let pose: ArticulatedPose = poseSkidLand(0.6);
    let fistGlow = 0.75;

    if (t < HIT10 - 0.7) {
      // Sweeping recoil flight across South Mumbai landmarks (Antilia, Gateway, Taj) -> skidding onto Marine Drive seawall!
      const u = clamp((t - COAST_AT) / Math.max(0.1, HIT10 - 0.7 - COAST_AT), 0, 1);
      if (u < 0.65) {
        const k = u / 0.65;
        fredPos = [48 * (1 - k), 42 * (1 - k) + 3.2, 62 * (1 - k) + 6.0];
        pose = poseRecoilFlight(t);
      } else {
        const k = (u - 0.65) / 0.35;
        fredPos = [0, 2.5 + (1 - k) * 0.8, 6.0 - k * 4.6];
        pose = k < 0.5 ? poseSkidLand(1 - k) : poseFightArm(t, 1);
      }
    } else if (t < HIT10 + 0.55) {
      // Punch #10 slams the concrete Marine Drive seawall!
      const p = clamp((t - (HIT10 - 0.7)) / 1.4, 0, 1);
      fredPos = [0, 2.5, 1.4];
      pose = posePunch(p, "haymaker", "grimace");
      fistGlow = 0.95;
    } else if (t < HIT11 - 0.65) {
      // Recoil skips Fred cleanly out over the open Arabian Sea!
      const u = clamp((t - (HIT10 + 0.55)) / Math.max(0.1, HIT11 - 0.65 - (HIT10 + 0.55)), 0, 1);
      fredPos = [0, 2.8 + Math.sin(u * Math.PI) * 14.0, 1.4 - u * 56.0];
      pose = poseRecoilFlight(t);
    } else if (t < HIT12 + 0.45) {
      // Punches #11 & #12 firing DOWNWARD into the Arabian Sea!
      const activeHit = t < HIT12 - 0.55 ? HIT11 : HIT12;
      const p = clamp((t - (activeHit - 0.65)) / 1.35, 0, 1);
      const lift = k11 >= 0 ? clamp(k11 * 1.4, 0, 1) * 18 : 0;
      fredPos = [0, 8.5 + lift, -55];
      pose = posePunch(p, "downward", "grimace");
      fistGlow = 1.0;
    } else {
      // Downward blast launches Fred straight UP toward 145 m!
      const dt = t - (HIT12 + 0.45);
      fredPos = [0, 26.5 + dt * 36.0, -55];
      pose = poseRecoilFlight(t);
    }

    // Stunned Marine Drive promenade crowd running away along the seawall!
    const prom1 = moveBetween([12, 2.5, 6.2], [32, 2.5, 11.5], t, COAST_AT + 0.8, HIT10 + 2.5);
    const prom2 = moveBetween([-14, 2.5, 5.8], [-34, 2.5, 12.0], t, COAST_AT + 1.0, HIT10 + 2.6);

    // Cinematic camera for Marine Drive & Arabian Sea Crown Splash!
    let camPos: V3;
    let camLook: V3;
    let fov = 52;
    if (t < HIT10 - 0.7) {
      // Dynamic coastal recoil approach framing South Mumbai landmarks (Antilia, Taj, Gateway) + Marine Drive + Arabian Sea!
      camPos = [fredPos[0] + 18, fredPos[1] + 8, fredPos[2] + 24];
      camLook = [fredPos[0] - 8, fredPos[1] - 2, fredPos[2] - 28];
      fov = 54;
    } else if (t < HIT10 + 1.8) {
      const pull = clamp(k10 / 1.8, 0, 1);
      camPos = [9.5 + pull * 14, 5.2 + pull * 8, 12.0 + pull * 16];
      camLook = [0, 3.8 + pull * 10, -4.0 - pull * 12];
    } else if (t < HIT12 + 0.6) {
      // Wide dramatic maritime angle framing the sculpted Engine v5.2 ocean crown & Mumbai skyline behind!
      camPos = [48, 26, -12];
      camLook = [0, 14, -55];
      fov = 54;
    } else {
      // Sweeping upward chase behind soaring Fred above the giant glowing crown splash!
      const dt = t - (HIT12 + 0.6);
      camPos = [56 + dt * 16, 36 + dt * 28, -4 + dt * 22];
      camLook = [0, 22 + dt * 12, -55];
      fov = 55;
    }

    const flashGlow =
      (k10 >= 0 && k10 < 1.2 ? Math.sin(clamp(k10 / 1.2, 0, 1) * Math.PI) * 0.35 : 0) +
      (k12 >= 0 && k12 < 1.6 ? Math.sin(clamp(k12 / 1.6, 0, 1) * Math.PI) * 0.45 : 0);
    const mood = applyAutoExposure(WORLD_MOODS.goldenPop, flashGlow);

    return (
      <AbsoluteFill style={{ backgroundColor: mood.fog }}>
        <V010Voice lines={ACT3_SEQ.lines} />
        <V010Sfx cues={ACT3_SFX} lines={ACT3_SEQ.lines} />
        <V010MusicBed src="music/v004_battle_overdrive.mp3" volume={0.058} />

        <ImpactFrameWrapper frame={frame} impacts={impacts}>
          <ThreeCanvas
            width={1920}
            height={1080}
            shadows="percentage"
            dpr={1}
            gl={{ antialias: true, powerPreference: "high-performance" }}
          >
            <AimedCamera makeDefault position={camPos} look={camLook} fov={fov} near={0.2} far={2600} />
            <WorldLightingRig mood={mood} target={[0, 8, -25]} camPos={camPos} t={t} shadowExtent={120} />

            <MarineDriveCoastV010 t={t} k10={k10} k11={k11} k12={k12} />

            {/* Stunned Marine Drive promenade pedestrians reacting & sprinting back */}
            <NpcActor position={prom1.pos} yaw={prom1.yaw} look={CROWD_LOOKS[0]} behavior={prom1.moving ? "sprint" : "backAway"} lookAt={fredPos} t={t} />
            <NpcActor position={prom2.pos} yaw={prom2.yaw} look={CROWD_LOOKS[3]} behavior={prom2.moving ? "sprint" : "backAway"} lookAt={fredPos} t={t} phase={1.5} />

            <ArticulatedFred
              position={fredPos}
              rotation={[0, fredYaw, 0]}
              pose={pose}
              t={t}
              wraps={false}
              fistGlow={fistGlow}
              fistGlowColor="#7fe9ff"
            />

            <PunchShockwave origin={[0, 2.2, 0.0]} dir={[0, 0, -1]} k={k10} radius={26} life={1.8} dustCount={38} seed="a3p10" />
            <PunchShockwave origin={[0, 1.0, -55]} dir={[0, -1, 0]} k={k11} radius={38} life={2.0} fusion dustCount={40} seed="a3p11" />
            <PunchShockwave origin={[0, 2.0, -55]} dir={[0, -1, 0]} k={k12} radius={62} life={2.2} fusion dustCount={44} seed="a3p12" />

            <PostFX
              ao={0.75}
              aoRadius={1.2}
              strength={0.32}
              radius={0.40}
              threshold={0.86}
              grade
              exposure={mood.exposure}
              vibrance={mood.vibrance}
              contrast={1.07}
              warmth={0.04}
              vignette={0.10}
            />
          </ThreeCanvas>
        </ImpactFrameWrapper>

        <V010Hud
          punchNum={hudPunch}
          accent={t >= HIT11 ? "ARABIAN SEA CROWN CAVITY" : "MARINE DRIVE SEAWALL · 2× MOAB"}
          accentColor="#7fe9ff"
        />
      </AbsoluteFill>
    );
  }

  // ==================== PHASE A: DOWNTOWN TIMES SQUARE PLAZA & SKYSCRAPERS (Punches #8 & #9!) ====================
  const BLDG8_POS: V3 = [-12.2, 0, -16.0];
  const TOWER9_POS: V3 = [15.5, 0, -34.0];

  let fredPos: V3 = [0, 12, 8];
  let fredYaw = Math.PI;
  let pose: ArticulatedPose = poseRecoilFlight(t);
  let fistGlow = 0.65;

  if (t < HIT8 - 0.72) {
    // Landing from Act 2 recoil flight -> skidding onto Downtown boulevard right beside 3-story corner building!
    const u = clamp(t / Math.max(0.1, HIT8 - 0.72), 0, 1);
    if (u < 0.55) {
      const k = u / 0.55;
      fredPos = [-k * 4.5, (1 - k) * 14.0, 12.0 - k * 21.0];
      pose = poseRecoilFlight(t);
    } else {
      const k = (u - 0.55) / 0.45;
      fredPos = [-4.5 - k * 2.7, 0, -9.0 - k * 6.0];
      fredYaw = -Math.PI / 2; // facing -X straight into the corner building!
      pose = k < 0.55 ? poseSkidLand(1 - k) : poseFightArm(t, 1);
    }
  } else if (t < HIT8 + 0.65) {
    // Punch #8 slams the 3-story concrete corner building!
    const p = clamp((t - (HIT8 - 0.72)) / 1.45, 0, 1);
    fredPos = [-7.2, 0, -15.0];
    fredYaw = -Math.PI / 2;
    pose = posePunch(p, "haymaker", "grimace");
    fistGlow = 0.96;
  } else if (t < HIT9 - 0.72) {
    // Recoil slides Fred across the boulevard toward the 28-story skyscraper base!
    const u = clamp((t - (HIT8 + 0.65)) / Math.max(0.1, HIT9 - 0.72 - (HIT8 + 0.65)), 0, 1);
    fredPos = [-7.2 + u * 14.5, Math.sin(u * Math.PI) * 2.2, -15.0 - u * 18.0];
    fredYaw = Math.PI / 2; // facing +X toward the 28-story glass skyscraper!
    pose = u < 0.65 ? poseSkidLand(0.9) : poseFightArm(t, 1);
  } else if (t < HIT9 + 0.55) {
    // Punch #9 shears the 28-story skyscraper base!
    const p = clamp((t - (HIT9 - 0.72)) / 1.42, 0, 1);
    fredPos = [7.3, 0, -33.0];
    fredYaw = Math.PI / 2;
    pose = posePunch(p, "haymaker", "grimace");
    fistGlow = 1.0;
  } else {
    // Massive skyscraper recoil rockets Fred across South Mumbai toward Marine Drive!
    const dt = t - (HIT9 + 0.55);
    fredPos = [7.3 - dt * 16.5, 0.5 + dt * 9.5, -33.0 - dt * 14.0];
    fredYaw = Math.PI / 2;
    pose = poseRecoilFlight(t);
  }

  // Active Downtown NPCs: shoppers looking up at live billboards -> sprinting indoors under slamming ClosingShutters!
  const shop1 = moveBetween([9.8, 0.13, -18.5], [15.5, 0.13, -18.5], t, HIT8 + 0.15, HIT8 + 2.4);
  const shop2 = moveBetween([10.4, 0.13, -23.0], [15.5, 0.13, -23.0], t, HIT8 + 0.25, HIT8 + 2.6);
  const shop3 = moveBetween([-9.8, 0.13, -30.0], [-15.2, 0.13, -30.0], t, HIT8 + 0.20, HIT8 + 2.5);
  const shutterClose = clamp((t - (HIT8 + 0.8)) / 1.4, 0, 1);

  // Multi-angle Director shots across Downtown + Times Square Plaza + God's-Eye Top-Down Perimeter Diagram!
  const inTopDown = t >= HIT8 + 2.6 && t < S_P9.start - 0.4;
  let camPos: V3;
  let camLook: V3;
  let fov = 52;

  if (t < S_ARRIVE.start + 5.8) {
    // Shot 1: Wide dramatic Downtown Times Square Plaza view showing giant LIVE SKYCAM billboards & crowds staring up!
    const u = clamp(t / 5.8, 0, 1);
    camPos = [6.5 - u * 2.5, 3.6 + u * 0.8, -42.0 - u * 8.0];
    camLook = [0.0, 13.5, -94.0];
    fov = 54;
  } else if (t < HIT8 + 2.6) {
    // Shot 2: Action reverse framing Fred + 3-story corner building shattering + shoppers sprinting under slamming shutters + drone crashing!
    const pull = clamp(k8 / 2.6, 0, 1);
    camPos = [5.8 + pull * 4.5, 2.4 + pull * 2.8, -4.5 + pull * 6.5];
    camLook = [-8.5, 4.2, -16.5];
    fov = 52;
  } else if (inTopDown) {
    // Shot 3: God's-Eye Top-Down Tactical Diagram with animated 62 m cyan PerimeterRing across the boulevard!
    const u = clamp((t - (HIT8 + 2.6)) / Math.max(0.1, S_P9.start - 0.4 - (HIT8 + 2.6)), 0, 1);
    camPos = [0, 62 + u * 18, -22];
    camLook = [0, 0, -24];
    fov = 48;
  } else if (t < HIT9 + 2.2) {
    // Shot 4: Hero skyscraper punch angle framing 28-story tower base erupting in fire & smoke under crimson ALERT billboards!
    const pull = clamp(k9 / 2.2, 0, 1);
    camPos = [-8.5 - pull * 9.0, 3.0 + pull * 7.5, -18.0 + pull * 10.0];
    camLook = [12.0, 10.5 + pull * 6.0, -34.0];
    fov = 54;
  } else {
    // Shot 5: Sweeping aerial follow tracking Fred rocketing out over South Mumbai toward the coast!
    camPos = [fredPos[0] + 10.5, fredPos[1] + 4.0, fredPos[2] + 12.0];
    camLook = [fredPos[0] - 8.0, fredPos[1] - 1.5, fredPos[2] - 14.0];
    fov = 56;
  }

  const baseMood =
    k9 >= 0
      ? lerpWorldMood(WORLD_MOODS.goldenPop, WORLD_MOODS.crimsonClimax, clamp(k9 / 5.0, 0, 0.25))
      : lerpWorldMood(WORLD_MOODS.sunlitPop, WORLD_MOODS.goldenPop, clamp(k8 / 4.0, 0, 0.65));
  const flashGlow = k9 >= 0 && k9 < 1.6 ? Math.sin(clamp(k9 / 1.6, 0, 1) * Math.PI) * 0.42 : 0;
  const mood = applyAutoExposure(baseMood, flashGlow);

  return (
    <AbsoluteFill style={{ backgroundColor: mood.fog }}>
      <V010Voice lines={ACT3_SEQ.lines} />
      <V010Sfx cues={ACT3_SFX} lines={ACT3_SEQ.lines} />
      <V010MusicBed src="music/v004_battle_overdrive.mp3" volume={0.058} />

      <ImpactFrameWrapper frame={frame} impacts={impacts}>
        <ThreeCanvas
          width={1920}
          height={1080}
          shadows="percentage"
          dpr={1}
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <AimedCamera makeDefault position={camPos} look={camLook} fov={fov} near={0.15} far={1800} />
          <WorldLightingRig
            mood={mood}
            target={[0, 6, -28]}
            camPos={camPos}
            t={t}
            shadowExtent={88}
            fogScale={inTopDown ? 0.45 : 1.0}
          />

          {/* Flagship Downtown CinematicCity + Live TimesSquarePlaza flipping aerial -> crimson EMERGENCY ALERT! */}
          <CinematicCity
            flavor="mumbai"
            t={t}
            traffic={false}
            downtownPlaza
            plazaLiveMode={k8 >= 0.4 ? "alert" : "aerial"}
            plazaHeadline={k8 >= 0.4 ? "EMERGENCY ALERT" : "UNEXPLAINED SHOCKWAVES"}
            plazaSubline={k8 >= 0.4 ? "GET INSIDE · STAY INSIDE" : "LIVE DOWNTOWN SKYCAM"}
            plazaSpecks={k9 >= 0 ? 0.45 : 0}
          />

          {/* Flush Boulevard News/Alert Billboard */}
          <PlazaBillboard
            position={[-15.65, 11.8, -24.0]}
            rotation={[0, Math.PI * 0.5, 0]}
            width={12.0}
            height={6.2}
            mode={k8 >= 0.4 ? "alert" : "aerial"}
            headline={k8 >= 0.4 ? "EMERGENCY ALERT" : "LIVE SKYCAM"}
            subline={k8 >= 0.4 ? "EVACUATE DOWNTOWN" : "TRACKING OBJECT"}
            t={t}
          />

          {/* COLLATERAL ENVIRONMENT REACTIONS: Traffic signals & streetlamps snapping & toppling! */}
          <ReactiveTrafficSignal position={[8.6, 0.13, -8.6]} yaw={Math.PI} baseState="red" blastK={k8} severity={1.0} pushDir={[0.7, 0.7]} />
          <ReactiveTrafficSignal position={[-8.6, 0.13, -24.0]} yaw={0} baseState="red" blastK={k9} severity={1.0} pushDir={[-0.8, 0.6]} />
          <ReactiveStreetLamp position={[8.8, 0.13, -22]} armSign={-1} blastK={k8} topple pushDir={[0.9, -0.3]} />
          <ReactiveStreetLamp position={[-8.8, 0.13, -34]} armSign={1} blastK={k9} topple pushDir={[-0.9, -0.4]} />
          <ReactiveGlassBurst origin={[10.2, 0, -18.0]} blastK={k8} count={36} seed="gl8" />
          <ReactiveGlassBurst origin={[-10.2, 0, -34.0]} blastK={k9} count={44} seed="gl9" />

          {/* PRIMARY DESTRUCTIBLE HERO TARGETS (#8 Corner Building, #9 28-Story Skyscraper!) */}
          <DestructibleCornerBuilding position={BLDG8_POS} hitK={k8} />
          <DestructibleSkyscraper position={TOWER9_POS} hitK={k9} t={t} />

          {/* ACTIVE DOWNTOWN NPCs: Shoppers sprinting inside, metallic ClosingShutters slamming, Police + Hazmat + crashing Drone! */}
          <NpcActor position={shop1.pos} yaw={shop1.yaw} look={CROWD_LOOKS[0]} behavior={k8 >= 0.15 ? "sprint" : "point"} lookAt={k8 >= 0.15 ? undefined : fredPos} t={t} />
          <NpcActor position={shop2.pos} yaw={shop2.yaw} look={CROWD_LOOKS[2]} behavior={k8 >= 0.25 ? "sprint" : "idle"} lookAt={k8 >= 0.25 ? undefined : fredPos} t={t} phase={1.2} />
          <NpcActor position={shop3.pos} yaw={shop3.yaw} look={CROWD_LOOKS[4]} behavior={k8 >= 0.20 ? "sprint" : "backAway"} lookAt={k8 >= 0.20 ? undefined : fredPos} t={t} phase={2.4} />
          <group position={[15.4, 0.13, -18.5]} rotation={[0, -Math.PI / 2, 0]}>
            <ClosingShutter position={[0, 0, 0]} width={5.2} height={3.6} closed={shutterClose} />
          </group>
          <group position={[15.4, 0.13, -24.0]} rotation={[0, -Math.PI / 2, 0]}>
            <ClosingShutter position={[0, 0, 0]} width={5.2} height={3.6} closed={shutterClose} />
          </group>
          <PoliceCruiser position={[-4.8, 0, -56.0]} yaw={0.42} t={t} strobes phase={0.2} />
          <HazmatTruck position={[5.6, 0, -54.0]} yaw={-0.32} t={t} />
          {/* Surveillance Drone wobbles and CRASHES out of the sky right on Punch #8! */}
          <SurveillanceDrone position={[-1.8, 5.4, -14.5]} t={t} failAge={k8} />

          {/* Top-Down Tactical Blast Radius Ring (visible during God's-Eye shot!) */}
          {inTopDown && (
            <PerimeterRing
              center={[BLDG8_POS[0] + 4, 0.1, BLDG8_POS[2]]}
              radius={29}
              progress={clamp((t - (HIT8 + 2.6)) * 0.9, 0, 1)}
              color="#ffe042"
            />
          )}

          {/* ARTICULATED MINECRAFT+ FRED */}
          <ArticulatedFred
            position={fredPos}
            rotation={[0, fredYaw, 0]}
            pose={pose}
            t={t}
            wraps={false}
            fistGlow={fistGlow}
            fistGlowColor="#7fe9ff"
          />

          {/* CONE-FREE, BUBBLE-FREE VOLUMETRIC SHOCKWAVES (#8 & #9!) */}
          <PunchShockwave origin={[-8.2, 1.4, -15.5]} dir={[-1, 0, 0]} k={k8} radius={26} life={1.8} fiery dustCount={40} seed="a3p8" />
          <PunchShockwave origin={[8.8, 1.5, -33.0]} dir={[1, 0, 0]} k={k9} radius={44} life={2.1} fiery fusion dustCount={46} seed="a3p9" />

          <PostFX
            ao={0.8}
            aoRadius={0.9}
            strength={0.32}
            radius={0.40}
            threshold={0.86}
            grade
            exposure={mood.exposure}
            vibrance={mood.vibrance}
            contrast={1.06}
            warmth={0.03}
            vignette={0.10}
          />
        </ThreeCanvas>
      </ImpactFrameWrapper>

      <V010Hud
        punchNum={hudPunch}
        accent={inTopDown ? "BLAST RADIUS · 29 M -> 62 M" : k9 >= 0 ? "SKYLINE RECOIL -> MARINE DRIVE" : "TIMES SQUARE ALERT"}
        accentColor="#ff7a90"
      />
    </AbsoluteFill>
  );
};
