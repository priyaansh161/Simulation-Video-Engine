// AWKWARD SCALE 10 · ACT 3 (Engine v5.4 — Native City Buildings on Real Building Line, Curved Marine Drive & First-Person POV Ocean Punches!):
//   - Zero out-of-place buildings on the footpath: uses native CinematicCity ArchitecturalTowers sitting 100% FLUSH on the real
//     city building line (`x = -16.0` at `z = -24` for Punch #8, `x = +16.0` at `z = -46` for Punch #9, hiding `cb6_-1` & `cb5_1`!).
//   - Zero levitation & visceral First-Person POV for the Arabian Sea punches (#11 & #12):
//     * Punch #10 (Marine Drive seawall) launches Fred on a REAL gravity parabola out over the sapphire Arabian Sea (`y` peaks 26 m -> plunges to 2.6 m waves!)
//     * Camera SWOOPS IN toward Fred into First-Person POV looking down at the rushing waves with Fred's blocky POV arms & glowing cyan fist!
//     * Punch #11 (`1 TJ`) slams straight into the water at wave level -> real ballistic bounce kicks him up to 22 m & drops him back to 5.5 m ->
//     * Punch #12 (`10 TJ`, Tier 3+ Impact Flash) slams straight into the boiling crater -> rockets POV camera straight up through the 90 m ocean crown into PlanetPullOut!
import React, { useMemo } from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { AimedCamera } from "../../three/AimedCamera";
import { PostFX } from "../../three/PostFX";
import { WORLD_MOODS, WorldLightingRig, applyAutoExposure, lerpWorldMood } from "../../three/WorldMood";
import { surfaceMat } from "../../three/Flat";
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
  npcFace,
} from "../../three/NpcDirector";
import { PlazaBillboard } from "../../three/DiegeticScreen";
import {
  ArticulatedFred,
  blendPose,
  poseBoxingGuard,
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

const S_P9 = shotOf(ACT3_SEQ.shots, "p9_tower");

const L24 = linePlacement(ACT3_SEQ.lines, "L024");
const L25 = linePlacement(ACT3_SEQ.lines, "L025");
const L26 = linePlacement(ACT3_SEQ.lines, "L026");
const L28 = linePlacement(ACT3_SEQ.lines, "L028");
const L29 = linePlacement(ACT3_SEQ.lines, "L029");

// Exact word-synced punch contact timestamps!
const HIT8       = L24.start + at(VO_TRACKS.L024, "eight");      // ~17.14 s
const HIT9       = L25.start + at(VO_TRACKS.L025, "nine");       // ~40.52 s
const COAST_AT   = L26.start + 3.2;                              // ~50.11 s
const HIT10      = L28.start + at(VO_TRACKS.L028, "ten");        // ~63.60 s
const HIT11      = L29.start + at(VO_TRACKS.L029, "terajoule");  // ~77.45 s ("one terajoule")
const HIT12      = L29.start + at(VO_TRACKS.L029, "ten");        // ~78.77 s ("then ten")
const PULLOUT_AT = L29.start + at(VO_TRACKS.L029, "blasting");   // ~87.47 s

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const smooth = (u: number) => {
  const c = clamp(u, 0, 1);
  return c * c * (3 - 2 * c);
};
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/**
 * First-Person POV Blocky Fred Arms & Glowing Punching Fist anchored cleanly in camera-space!
 * Used when Fred slams Punch #11 & Punch #12 straight into the rushing Arabian Sea waves!
 */
const PovOceanArms: React.FC<{
  camPos: V3;
  camLook: V3;
  punchPhase: number; // 0 = brace, 0..0.45 = wind-up, 0.45..0.72 = SLAM DOWN, 0.72..1 = recoil
  t: number;
  scale?: number;
  glow?: number;
}> = ({ camPos, camLook, punchPhase, t, scale = 1.0, glow = 1.0 }) => {
  const { pos, quat } = useMemo(() => {
    const p = new THREE.Vector3(...camPos);
    const l = new THREE.Vector3(...camLook);
    const m = new THREE.Matrix4().lookAt(p, l, new THREE.Vector3(0, 1, 0));
    return { pos: p, quat: new THREE.Quaternion().setFromRotationMatrix(m) };
  }, [camPos[0], camPos[1], camPos[2], camLook[0], camLook[1], camLook[2]]);

  // Compute visceral right-fist wind-up -> forward/downward SLAM -> shock recoil!
  let rZ = -0.68;
  let rY = -0.32;
  let rX = 0.36;
  let rPitch = -0.15;
  if (punchPhase > 0.01 && punchPhase < 0.99) {
    if (punchPhase < 0.42) {
      // Wind-up: pulls right fist back & up beside the lens
      const w = smooth(punchPhase / 0.42);
      rZ = lerp(-0.68, -0.44, w);
      rY = lerp(-0.32, -0.14, w);
      rX = lerp(0.36, 0.46, w);
      rPitch = lerp(-0.15, 0.35, w);
    } else if (punchPhase < 0.68) {
      // EXPLOSIVE SLAM straight forward/down into the waves!
      const s = smooth((punchPhase - 0.42) / 0.26);
      rZ = lerp(-0.44, -1.22, s);
      rY = lerp(-0.14, -0.30, s);
      rX = lerp(0.46, 0.14, s);
      rPitch = lerp(0.35, -0.52, s);
    } else {
      // Recoil snap back!
      const r = smooth((punchPhase - 0.68) / 0.32);
      rZ = lerp(-1.22, -0.72, r);
      rY = lerp(-0.30, -0.34, r);
      rX = lerp(0.14, 0.36, r);
      rPitch = lerp(-0.52, -0.12, r);
    }
  }
  const tremor = Math.sin(t * 28) * 0.012;

  return (
    <group position={pos} quaternion={quat} scale={scale}>
      {/* Left balancing arm & cyan watch */}
      <group position={[-0.42, -0.36 + tremor, -0.68]} rotation={[-0.22, 0.28, -0.25]}>
        <mesh position={[0, 0, 0.22]} material={surfaceMat("#2196f3", "matte")}>
          <boxGeometry args={[0.17, 0.17, 0.32]} />
        </mesh>
        <mesh position={[0, 0, -0.12]} material={surfaceMat("#e0ac82", "matte")}>
          <boxGeometry args={[0.15, 0.15, 0.38]} />
        </mesh>
        <mesh position={[0, 0.02, -0.24]} material={surfaceMat("#1c2430", "metal")}>
          <boxGeometry args={[0.17, 0.17, 0.07]} />
        </mesh>
        <mesh position={[0, 0.095, -0.24]} userData={{ noAO: true }}>
          <boxGeometry args={[0.10, 0.02, 0.05]} />
          <meshBasicMaterial color="#7fe9ff" toneMapped={false} />
        </mesh>
      </group>

      {/* Right punching arm & blazing glowing cyan fist (long sleeve stays anchored to camera edge even at full slam!) */}
      <group position={[rX, rY - tremor, rZ]} rotation={[rPitch, -0.24, 0.18]}>
        {/* Sky-blue polo sleeve */}
        <mesh position={[0, 0, 0.40]} material={surfaceMat("#2196f3", "matte")}>
          <boxGeometry args={[0.18, 0.18, 0.64]} />
        </mesh>
        {/* Forearm */}
        <mesh position={[0, 0, -0.06]} material={surfaceMat("#e0ac82", "matte")}>
          <boxGeometry args={[0.16, 0.16, 0.36]} />
        </mesh>
        {/* Clenched blocky fist */}
        <mesh position={[0, 0, -0.28]} material={surfaceMat("#e0ac82", "matte")}>
          <boxGeometry args={[0.18, 0.18, 0.18]} />
        </mesh>
        {/* Blazing cyan energy aura around punching knuckles */}
        {glow > 0.05 && (
          <mesh position={[0, 0, -0.30]} userData={{ noAO: true }}>
            <icosahedronGeometry args={[0.17 * (0.85 + glow * 0.35), 1]} />
            <meshBasicMaterial
              color="#7fe9ff"
              transparent
              opacity={0.48 * glow}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        )}
      </group>
    </group>
  );
};

const ACT3_SFX: V010Cue[] = [
  { at: 0, file: "sfx/wind_rush.mp3", volume: 0.55, duration: 7.5 },
  { at: HIT8 - 0.04, file: "sfx/v004_red_blast.mp3", volume: 1.15, duration: 3.6, punch: true },
  { at: HIT8 + 0.45, file: "sfx/v010_shutter_slam.mp3", volume: 0.90, duration: 3.5, punch: true },
  { at: HIT9 - 0.04, file: "sfx/v004_purple_clash.mp3", volume: 1.20, duration: 4.0, punch: true },
  { at: HIT9 + 0.25, file: "sfx/v003_structural_groan.mp3", volume: 0.72, duration: 4.2 },
  { at: COAST_AT - 1.5, file: "sfx/wind_rush.mp3", volume: 0.58, duration: 8.0 },
  { at: HIT10 - 0.04, file: "sfx/v009_ocean_rebound.mp3", volume: 1.15, duration: 3.8, punch: true },
  { at: HIT11 - 0.04, file: "sfx/v009_ship_mega_splash.mp3", volume: 1.25, duration: 4.2, punch: true },
  { at: HIT12 - 0.04, file: "sfx/v009_gravity_snap_impact.mp3", volume: 1.35, duration: 4.6, punch: true },
  { at: PULLOUT_AT - 0.3, file: "sfx/wind_rush.mp3", volume: 0.65, duration: Math.max(2, ACT3_DURATION - PULLOUT_AT + 0.3) },
];

export const V010Act3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // All hooks unconditionally at the top (zero React #300 across Phase A/B/C!)
  const speedLines = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        ox: (random(`a3slx${i}`) - 0.5) * 14,
        oy: (random(`a3sly${i}`) - 0.5) * 10,
        oz: random(`a3slz${i}`) * 36,
        len: 3.0 + random(`a3sll${i}`) * 4.5,
      })),
    [],
  );

  // Gradual Impact Frame Ladder:
  //   #8 Corner Building = Tier 2 Medium (0.55, 2 frames)
  //   #9 28-Story Skyscraper = Tier 2+ (0.68, 2 frames)
  //   #10 Marine Drive Seawall = Tier 3 High (0.78, 2 frames)
  //   #11 Arabian Sea POV Slam = Tier 3 (0.75, 2 frames)
  //   #12 Arabian Sea Mega Crown = Tier 3+ (0.84, 3 frames)
  const impacts: ImpactFrameSpec[] = [
    { atFrame: Math.round(HIT8 * fps), intensity: 0.55, durationFrames: 2, cx: 0.48, cy: 0.50, seed: "a3p8" },
    { atFrame: Math.round(HIT9 * fps), intensity: 0.68, durationFrames: 2, cx: 0.52, cy: 0.48, seed: "a3p9" },
    { atFrame: Math.round(HIT10 * fps), intensity: 0.78, durationFrames: 2, cx: 0.50, cy: 0.52, seed: "a3p10" },
    { atFrame: Math.round(HIT11 * fps), intensity: 0.75, durationFrames: 2, cx: 0.50, cy: 0.52, seed: "a3p11" },
    { atFrame: Math.round(HIT12 * fps), intensity: 0.84, durationFrames: 3, cx: 0.50, cy: 0.54, seed: "a3p12" },
  ];

  const k8  = t - HIT8;
  const k9  = t - HIT9;
  const k10 = t - HIT10;
  const k11 = t - HIT11;
  const k12 = t - HIT12;

  const inCoast = t >= COAST_AT && t < PULLOUT_AT;
  const inPullOut = t >= PULLOUT_AT;

  const hudPunch =
    t >= HIT12 ? 12 : t >= HIT11 ? 11 : t >= HIT10 ? 10 : t >= HIT9 ? 9 : t >= HIT8 ? 8 : 7;

  // ==================== PHASE C: UNBROKEN SKYWARD RECOIL ASCENT INTO PLANETPULLOUT (SEAM -> 1,800 m!) ====================
  if (inPullOut) {
    const dt = t - PULLOUT_AT;
    const alt = altAt(dt, [
      [0, 155],
      [ACT3_DURATION - PULLOUT_AT, SEAM_3_4_ALT],
    ]);
    const cam = pullOutCamSeam(alt);
    const sky = orbitalSkyAt(alt, 0.08);
    const rHole = Math.max(45, alt * 0.22);

    // Keep POV arms/fist cleanly scaled to cam.near so zero clipping while rocketing up above road-gridded Mumbai!
    const povScale = Math.max(1.0, cam.near * 2.4);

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
          <ambientLight intensity={0.68} color="#fff6e6" />
          <hemisphereLight args={["#a6dcff", "#948c78", 0.92]} />
          <directionalLight position={[-12000, 18000, 10000]} intensity={2.45} color="#fff4dc" />
          <PlanetPullOut alt={alt} cam={cam.pos} far={cam.far} vt={t} sky={sky} inner={200} />

          {/* Rising Mumbai Harbor glowing steam & shock plume */}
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

          {/* First-Person POV Fred bracing in foreground as downward ocean recoil blasts him above road-gridded Mumbai! */}
          <PovOceanArms camPos={cam.pos} camLook={cam.look} punchPhase={0} t={t} scale={povScale} glow={0.75} />

          <PostFX ao={0.60} aoRadius={Math.max(1.5, alt * 0.008)} strength={0.30} radius={0.38} threshold={0.88} />
        </ThreeCanvas>

        <V010Hud punchNum={12} accent="SKYWARD RECOIL ASCENT" accentColor="#7fe9ff" />
      </AbsoluteFill>
    );
  }

  // ==================== PHASE B: CURVED MARINE DRIVE & FIRST-PERSON POV ARABIAN SEA PUNCHES (#10, #11, #12!) ====================
  if (inCoast) {
    let fredPos: V3 = [0, 2.5, 5.0];
    const fredYaw = Math.PI; // facing -Z out across the sapphire Arabian Sea!
    let pose: ArticulatedPose = poseSkidLand(0.6);
    let fistGlow = 0.78;
    let showCoastStreaks = false;

    // REAL GRAVITY BALLISTIC ARC — ZERO LEVITATION!
    if (t < 56.4) {
      // Fast arrival swoop OVER the pastel Art Deco Marine Drive roofs & palms -> hard skid onto curved promenade!
      const u = clamp((t - COAST_AT) / Math.max(0.1, 56.4 - COAST_AT), 0, 1);
      if (u < 0.62) {
        const k = u / 0.62;
        fredPos = [lerp(32, 0, k), lerp(48, 3.0, Math.pow(k, 1.45)), lerp(72, 12.0, k)];
        pose = poseRecoilFlight(t);
        showCoastStreaks = true;
      } else {
        const k = smooth((u - 0.62) / 0.38);
        fredPos = [0, 2.48, lerp(12.0, 2.0, k)];
        pose = k < 0.75 ? poseSkidLand(1.1 - k * 0.7) : blendPose(poseSkidLand(0.3), poseBoxingGuard(t, "panicked"), (k - 0.75) / 0.25);
      }
    } else if (t < HIT10 - 0.7) {
      fredPos = [0, 2.48, 2.0];
      pose = t < 59.5 ? poseBoxingGuard(t, "panicked") : poseFightArm(t, 1);
      fistGlow = 0.72 + Math.sin(t * 28) * 0.16;
    } else if (t < HIT10 + 0.45) {
      // Punch #10 slams the curved Marine Drive seawall parapet!
      const p = clamp((t - (HIT10 - 0.7)) / 1.35, 0, 1);
      fredPos = [0, 2.48, 1.5];
      pose = posePunch(p, "haymaker", "grimace");
      fistGlow = 0.98;
    } else if (t < HIT11) {
      // REAL BALLISTIC PARABOLA out over the Arabian Sea: rises to y = 26 m at midpoint, then FALLS cleanly down to wave level y = 2.6 m at HIT11!
      const dur = Math.max(0.5, HIT11 - (HIT10 + 0.45));
      const u = clamp((t - (HIT10 + 0.45)) / dur, 0, 1);
      const yArc = 2.6 + 4.0 * 24.0 * u * (1 - u); // exact parabola: 2.6 m at u=0 -> 26.6 m at u=0.5 -> 2.6 m right at water surface at u=1!
      fredPos = [0, yArc, lerp(1.5, -58.0, u)];
      pose = poseRecoilFlight(t);
      showCoastStreaks = u < 0.45 || u > 0.72;
    } else if (t < HIT12) {
      // REAL BALLISTIC RECOIL BOUNCE from Punch #11 (1 TJ): kicks UP from y = 2.6 m -> 20 m, then gravity drops him back to y = 5.2 m at HIT12!
      const dur = Math.max(0.2, HIT12 - HIT11);
      const u = clamp((t - HIT11) / dur, 0, 1);
      const yBounce = lerp(2.6, 5.2, u) + 4.0 * 16.5 * u * (1 - u);
      fredPos = [0, yBounce, -58.0];
      pose = poseRecoilFlight(t);
      fistGlow = 1.0;
    } else {
      // COLOSSAL 10 TJ UPWARD RECOIL LAUNCH straight UP through the 90 m ocean crown into the sky (y = 5.2 m -> 160 m)!
      const dt = t - HIT12;
      fredPos = [0, 5.2 + dt * 19.5 + dt * dt * 0.4, -58.0];
      pose = poseRecoilFlight(t);
      showCoastStreaks = true;
    }

    // Smooth camera swoop INTO First-Person POV (`t >= 73.2`) as Fred plunges toward the Arabian Sea waves!
    const inPov = t >= 73.2;
    let povPunchPhase = 0;
    if (t >= HIT11 - 0.65 && t < HIT11 + 0.55) {
      povPunchPhase = clamp((t - (HIT11 - 0.65)) / 1.05, 0, 1);
    } else if (t >= HIT12 - 0.52 && t < HIT12 + 0.65) {
      povPunchPhase = clamp((t - (HIT12 - 0.52)) / 1.02, 0, 1);
    }

    // Active Marine Drive promenade pedestrians
    const prom1 = moveBetween([9, 2.48, 6.2], [28, 2.48, 10.0], t, HIT10 + 0.45, HIT10 + 2.4);
    const prom2 = moveBetween([-11, 2.48, 5.8], [-30, 2.48, 10.0], t, HIT10 + 0.40, HIT10 + 2.5);
    const prom3 = moveBetween([18, 2.48, 7.0], [36, 2.48, 11.2], t, 54.0, 58.0);
    const prom4 = moveBetween([-22, 2.48, 6.8], [-40, 2.48, 11.0], t, 54.5, 58.5);

    // Camera: 3rd-person at Marine Drive -> SWOOPS IN TOWARD FRED -> FIRST-PERSON POV for Ocean Punches #11 & #12!
    let camPos: V3;
    let camLook: V3;
    let fov = 52;
    if (t < 56.4) {
      const u = smooth((t - COAST_AT) / Math.max(0.1, 56.4 - COAST_AT));
      camPos = [lerp(-24, 14, u), lerp(24, 6.2, u), lerp(-32, 13.5, u)];
      camLook = [fredPos[0], Math.max(3.2, fredPos[1] + 0.6), fredPos[2]];
      fov = 52;
    } else if (t < HIT10 + 2.2) {
      const pull = smooth(k10 / 2.0);
      camPos = [14.0 + pull * 10, 6.2 + pull * 5, 13.5 + pull * 10];
      camLook = [-4.0, 4.2 + pull * 6, -6.0 - pull * 10];
      fov = 50;
    } else if (!inPov) {
      // Camera closes IN toward Fred as he arcs out over the Arabian Sea (smooth 3rd-person -> POV dive!)
      const u = smooth((t - (HIT10 + 2.2)) / Math.max(0.5, 73.2 - (HIT10 + 2.2)));
      camPos = [lerp(18, fredPos[0], u), lerp(16, fredPos[1] + 1.5, u), lerp(14, fredPos[2] + 0.4, u)];
      camLook = [fredPos[0], lerp(fredPos[1], -1.0, u), lerp(fredPos[2], -58.0, u)];
      fov = lerp(52, 68, u);
    } else {
      // FIRST-PERSON POV! Offset slightly back over the crater rim (`z + 10`) looking steeply DOWN into the dark-blue ocean cavity,
      // glowing translucent crown wall & flying droplets (NEVER blinded inside central steam!)
      const shake =
        (k11 >= 0 && k11 < 0.7 ? Math.sin(k11 * 48) * (1 - k11 / 0.7) * 0.45 : 0) +
        (k12 >= 0 && k12 < 0.9 ? Math.sin(k12 * 52) * (1 - k12 / 0.9) * 0.75 : 0);
      const rimBack = t >= HIT11 ? smooth((t - HIT11) / 1.2) * 18.0 : 0;
      camPos = [fredPos[0] + shake, fredPos[1] + 1.55 + shake * 0.6, fredPos[2] + rimBack];
      camLook = [fredPos[0] * 0.2, -1.5, -62.0];
      fov = t >= HIT12 ? 72 : 68;
    }

    const coastBase = lerpWorldMood(WORLD_MOODS.sunlitPop, WORLD_MOODS.goldenPop, 0.22);
    const flashGlow =
      (k10 >= 0 && k10 < 1.2 ? Math.sin(clamp(k10 / 1.2, 0, 1) * Math.PI) * 0.30 : 0) +
      (k11 >= 0 && k11 < 1.0 ? Math.sin(clamp(k11 / 1.0, 0, 1) * Math.PI) * 0.35 : 0) +
      (k12 >= 0 && k12 < 1.6 ? Math.sin(clamp(k12 / 1.6, 0, 1) * Math.PI) * 0.45 : 0);
    const mood = applyAutoExposure(coastBase, flashGlow);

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
            <AimedCamera makeDefault position={camPos} look={camLook} fov={fov} near={0.12} far={2600} />
            <WorldLightingRig mood={mood} target={[0, 8, -25]} camPos={camPos} t={t} shadowExtent={140} />

            <MarineDriveCoastV010 t={t} k10={k10} k11={k11} k12={k12} />

            <NpcActor
              position={prom1.pos}
              yaw={prom1.moving ? prom1.yaw : npcFace(prom1.pos, fredPos)}
              look={CROWD_LOOKS[0]}
              behavior={k10 >= 0 && k10 < 0.45 ? "flinch" : prom1.moving ? "sprint" : t < 56.4 ? "point" : "backAway"}
              lookAt={fredPos}
              t={t}
            />
            <NpcActor
              position={prom2.pos}
              yaw={prom2.moving ? prom2.yaw : npcFace(prom2.pos, fredPos)}
              look={CROWD_LOOKS[3]}
              behavior={k10 >= 0 && k10 < 0.40 ? "flinch" : prom2.moving ? "sprint" : t < 56.4 ? "point" : "backAway"}
              lookAt={fredPos}
              t={t}
              phase={1.5}
            />
            <NpcActor
              position={prom3.pos}
              yaw={prom3.moving ? prom3.yaw : npcFace(prom3.pos, fredPos)}
              look={CROWD_LOOKS[2]}
              behavior={prom3.moving ? "sprint" : "point"}
              lookAt={fredPos}
              t={t}
              phase={0.7}
            />
            <NpcActor
              position={prom4.pos}
              yaw={prom4.moving ? prom4.yaw : npcFace(prom4.pos, fredPos)}
              look={CROWD_LOOKS[5]}
              behavior={prom4.moving ? "sprint" : "point"}
              lookAt={fredPos}
              t={t}
              phase={2.2}
            />

            {/* 3rd-Person ArticulatedFred on Marine Drive -> First-Person POV Arms & Glowing Fist for Ocean Punches #11 & #12! */}
            {!inPov ? (
              <ArticulatedFred
                position={fredPos}
                rotation={[0, fredYaw, 0]}
                pose={pose}
                t={t}
                wraps={false}
                fistGlow={fistGlow}
                fistGlowColor="#7fe9ff"
              />
            ) : (
              <PovOceanArms camPos={camPos} camLook={camLook} punchPhase={povPunchPhase} t={t} glow={1.0} />
            )}

            {showCoastStreaks && (
              <group position={fredPos}>
                {speedLines.map((s, i) => {
                  const off = ((s.oz + t * 52) % 36) - 18;
                  const vertical = t >= HIT12;
                  return (
                    <mesh
                      key={i}
                      position={vertical ? [s.ox, off, s.oy] : [s.ox, s.oy, off]}
                      userData={{ noAO: true }}
                    >
                      <boxGeometry args={vertical ? [0.05, s.len, 0.05] : [0.05, 0.05, s.len]} />
                      <meshBasicMaterial color="#ffffff" transparent opacity={0.45} depthWrite={false} toneMapped={false} />
                    </mesh>
                  );
                })}
              </group>
            )}

            <PunchShockwave origin={[0, 2.5, 0.0]} dir={[0, 0, -1]} k={k10} radius={26} life={1.8} dustCount={38} seed="a3p10" />
            <PunchShockwave origin={[0, 1.0, -58]} dir={[0, -1, 0]} k={k11} radius={38} life={2.0} fusion dustCount={40} seed="a3p11" />
            <PunchShockwave origin={[0, 2.0, -58]} dir={[0, -1, 0]} k={k12} radius={62} life={2.2} fusion dustCount={44} seed="a3p12" />

            <PostFX
              ao={0.75}
              aoRadius={1.2}
              strength={0.30}
              radius={0.38}
              threshold={0.92}
              grade
              exposure={mood.exposure}
              vibrance={mood.vibrance}
              contrast={1.04}
              warmth={0.04}
              vignette={0.06}
            />
          </ThreeCanvas>
        </ImpactFrameWrapper>

        <V010Hud
          punchNum={hudPunch}
          accent={t >= HIT11 ? "ARABIAN SEA CROWN CAVITY" : "MARINE DRIVE · QUEEN'S NECKLACE"}
          accentColor="#7fe9ff"
        />
      </AbsoluteFill>
    );
  }

  // ==================== PHASE A: DOWNTOWN TIMES SQUARE PLAZA & REAL CITY BUILDINGS (Punches #8 & #9!) ====================
  // Exact CinematicCity building lots (100% FLUSH on the real |x| = 16.0 building line — ZERO footpath overlap!):
  //   - Punch #8 replaces `cb6_-1`: center [-24.0, 0, -24.0], w=16 -> east storefront facade flush at x = -16.0!
  //   - Punch #9 replaces `cb5_1`:  center [+24.5, 0, -46.0], w=17 -> west lobby facade flush at x = +16.0!
  const BLDG8_POS: V3  = [-24.0, 0, -24.0];
  const TOWER9_POS: V3 = [24.5, 0, -46.0];

  let fredPos: V3 = [0, 24, 48];
  let fredYaw = Math.PI;
  let pose: ArticulatedPose = poseRecoilFlight(t);
  let fistGlow = 0.65;
  let showDtStreaks = false;

  if (t < 5.4) {
    // VISIBLE FAST ARRIVAL FROM ACT 2! Streaks in from high sky down the sunlit canyon onto the boulevard!
    const u = clamp(t / 5.4, 0, 1);
    fredPos = [lerp(0.0, -8.5, smooth(u)), lerp(28.0, 0.0, Math.pow(u, 0.85)), lerp(44.0, -10.0, u)];
    fredYaw = Math.PI;
    pose = poseRecoilFlight(t);
    showDtStreaks = u < 0.88;
  } else if (t < 9.2) {
    // VISIBLE HARD SKID LANDING ON THE BOULEVARD & SIDEWALK right up to the real building facade at x = -16.0!
    const u = smooth((t - 5.4) / 3.8);
    fredPos = [lerp(-8.5, -14.6, u), 0.13, lerp(-10.0, -24.0, u)];
    fredYaw = lerp(Math.PI, -Math.PI / 2, smooth((t - 7.8) / 1.4)); // faces -X into the real storefront at x = -16.0!
    pose = u < 0.72 ? poseSkidLand(1.15 - u * 0.85) : blendPose(poseSkidLand(0.3), poseBoxingGuard(t, "panicked"), (u - 0.72) / 0.28);
  } else if (t < HIT8 - 0.72) {
    fredPos = [-14.6, 0.13, -24.0];
    fredYaw = -Math.PI / 2;
    pose = poseFightArm(t, 1);
    fistGlow = 0.78 + Math.sin(t * 28) * 0.16;
  } else if (t < HIT8 + 0.45) {
    // PUNCH #8 slams the real 3-story storefront building flush on x = -16.0!
    const p = clamp((t - (HIT8 - 0.72)) / 1.35, 0, 1);
    fredPos = [-14.6, 0.13, -24.0];
    fredYaw = -Math.PI / 2;
    pose = posePunch(p, "haymaker", "grimace");
    fistGlow = 0.96;
  } else if (t < HIT8 + 4.8) {
    // VISIBLE EQUAL-AND-OPPOSITE RECOIL TRANSFER! Blasts Fred cleanly across the 30 m avenue straight to the real 28-story glass skyscraper at x = +16.0!
    const u = clamp((t - (HIT8 + 0.45)) / 4.35, 0, 1);
    if (u < 0.56) {
      const k = u / 0.56;
      fredPos = [lerp(-14.6, 11.5, k), Math.sin(k * Math.PI) * 5.2, lerp(-24.0, -43.5, k)];
      fredYaw = -Math.PI / 2;
      pose = poseRecoilFlight(t);
      showDtStreaks = true;
    } else {
      const k = smooth((u - 0.56) / 0.44);
      fredPos = [lerp(11.5, 14.6, k), 0.13, lerp(-43.5, -46.0, k)];
      fredYaw = lerp(-Math.PI / 2, Math.PI / 2, k); // turns to face +X into the real glass skyscraper at x = +16.0!
      pose = k < 0.7 ? poseSkidLand(1.0 - k * 0.7) : poseBoxingGuard(t, "panicked");
    }
  } else if (t < HIT9 - 0.72) {
    fredPos = [14.6, 0.13, -46.0];
    fredYaw = Math.PI / 2;
    pose = t > S_P9.start - 1.0 ? poseFightArm(t, 1) : poseBoxingGuard(t, "panicked");
    fistGlow = 0.85 + Math.sin(t * 30) * 0.14;
  } else if (t < HIT9 + 0.42) {
    // PUNCH #9 shears the real 28-story glass skyscraper flush on x = +16.0!
    const p = clamp((t - (HIT9 - 0.72)) / 1.32, 0, 1);
    fredPos = [14.6, 0.13, -46.0];
    fredYaw = Math.PI / 2;
    pose = posePunch(p, "haymaker", "grimace");
    fistGlow = 1.0;
  } else {
    // FAST 36 m/s EXPLOSIVE SKYSCRAPER RECOIL ROCKETING FRED ACROSS SOUTH MUMBAI TOWARD MARINE DRIVE!
    const dt = t - (HIT9 + 0.42);
    fredPos = [14.6 - dt * 28.0, 0.8 + dt * 11.5, -46.0 - dt * 22.0];
    fredYaw = Math.PI / 2;
    pose = poseRecoilFlight(t);
    showDtStreaks = true;
  }

  // Active Downtown NPCs: pointing UP -> flinching & sprinting indoors under slamming ClosingShutters!
  const shop1 = moveBetween([9.8, 0.13, -18.5], [15.5, 0.13, -18.5], t, HIT8 + 0.45, HIT8 + 2.1);
  const shop2 = moveBetween([10.4, 0.13, -26.0], [15.5, 0.13, -26.0], t, HIT8 + 0.50, HIT8 + 2.2);
  const shop3 = moveBetween([-9.8, 0.13, -38.0], [-15.2, 0.13, -38.0], t, HIT8 + 0.45, HIT8 + 2.2);
  const shutterClose = clamp((t - (HIT8 + 0.8)) / 1.4, 0, 1);

  const inTopDown = t >= HIT8 + 5.6 && t < S_P9.start - 1.2;
  let camPos: V3;
  let camLook: V3;
  let fov = 52;

  if (t < 9.6) {
    // Shot 1: Watch Fred streak IN from sky & skid onto the boulevard right up to the real building on x = -16!
    const u = smooth(t / 9.6);
    camPos = [lerp(6.8, 2.5, u), lerp(4.2, 2.2, u), lerp(-12.0, -14.0, u)];
    camLook = [fredPos[0], Math.max(1.2, fredPos[1] + 0.6), fredPos[2]];
    fov = 54;
  } else if (t < HIT8 + 5.6) {
    // Shot 2: Hero real-building Punch #8 -> tracks Fred blasting cleanly across the 30 m avenue straight to the real 28-story glass skyscraper!
    const pull = smooth(k8 / 2.2);
    const track = smooth((k8 - 0.6) / 3.8);
    camPos = [lerp(2.2, -4.5, track) + pull * 2.5, 2.3 + pull * 2.8, lerp(-14.0, -32.0, track) + pull * 2.0];
    camLook = [lerp(-16.0, fredPos[0], track), lerp(3.8, fredPos[1] + 1.8, track), lerp(-24.0, fredPos[2], track)];
    fov = 52;
  } else if (inTopDown) {
    // Shot 3: Brief God's-Eye Top-Down Tactical Diagram with animated 62 m cyan PerimeterRing
    const u = clamp((t - (HIT8 + 5.6)) / Math.max(0.1, S_P9.start - 1.2 - (HIT8 + 5.6)), 0, 1);
    camPos = [0, 62 + u * 16, -32];
    camLook = [0, 0, -32];
    fov = 48;
  } else if (t < HIT9 + 2.4) {
    // Shot 4: Hero skyscraper punch angle framing Fred + real native 28-story glass skyscraper shearing in fire & smoke!
    const pull = smooth(k9 / 2.2);
    camPos = [-6.5 - pull * 8.0, 2.8 + pull * 7.5, -31.0 + pull * 9.0];
    camLook = [17.0, 10.5 + pull * 6.0, -46.0];
    fov = 54;
  } else {
    // Shot 5: Blistering high-speed aerial chase following Fred rocketing across South Mumbai toward Marine Drive!
    camPos = [fredPos[0] + 10.5, fredPos[1] + 3.5, fredPos[2] + 11.5];
    camLook = [fredPos[0] - 12.0, fredPos[1] - 1.5, fredPos[2] - 14.0];
    fov = 58;
  }

  const baseMood =
    k9 >= 0
      ? lerpWorldMood(WORLD_MOODS.goldenPop, WORLD_MOODS.crimsonClimax, clamp(k9 / 5.0, 0, 0.25))
      : lerpWorldMood(WORLD_MOODS.sunlitPop, WORLD_MOODS.goldenPop, clamp(k8 / 4.0, 0, 0.45));
  const flashGlow = k9 >= 0 && k9 < 1.6 ? Math.sin(clamp(k9 / 1.6, 0, 1) * Math.PI) * 0.40 : 0;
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
          <AimedCamera makeDefault position={camPos} look={camLook} fov={fov} near={0.14} far={1800} />
          <WorldLightingRig mood={mood} target={[fredPos[0], 4, fredPos[2]]} camPos={camPos} t={t} shadowExtent={95} />

          {/* Native CinematicCity with ONLY the two real target building lots (`cb6_-1` & `cb5_1`) swapped for destructible native ArchitecturalTowers! */}
          <CinematicCity
            flavor="mumbai"
            t={t}
            traffic={false}
            downtownPlaza
            hideSeeds={["cb6_-1", "cb5_1"]}
            plazaLiveMode={k8 >= 0 ? "alert" : "aerial"}
            plazaHeadline={k8 >= 0 ? "EMERGENCY · EVACUATE DOWNTOWN" : "LIVE SKYCAM · ANOMALY ARRIVING"}
            plazaSubline={k8 >= 0 ? "BLAST RADIUS 62 M · SEEK COVER" : "ALL UNITS CONVERGE ON PLAZA"}
            plazaSpecks={k8 >= 0 ? 18 : 6}
          />

          <PlazaBillboard
            position={[-15.65, 13.5, -46.0]}
            rotation={[0, Math.PI * 0.5, 0]}
            width={14.0}
            height={7.2}
            mode={k8 >= 0 ? "alert" : "aerial"}
            headline={k8 >= 0 ? "RED ALERT · 1 GJ BLAST" : "LIVE SKYCAM · DOWNTOWN"}
            subline="CLEAR ALL STREETS IMMEDIATELY"
            t={t}
          />

          {/* NATIVE DESTRUCTIBLE CITY BUILDINGS FLUSH ON THE REAL |x| = 16.0 BUILDING LINE! */}
          <DestructibleCornerBuilding position={BLDG8_POS} hitK={k8} />
          <DestructibleSkyscraper position={TOWER9_POS} hitK={k9} t={t} />

          {/* COLLATERAL ENVIRONMENT REACTIONS */}
          <ReactiveTrafficSignal position={[8.6, 0.13, -12.0]} yaw={Math.PI} baseState="red" blastK={k8} severity={1.0} pushDir={[0.7, 0.5]} />
          <ReactiveStreetLamp position={[-8.4, 0.13, -32.0]} armSign={1} blastK={k8} topple pushDir={[-0.6, -0.7]} />
          <ReactiveStreetLamp position={[8.4, 0.13, -36.0]} armSign={-1} blastK={k9} topple pushDir={[0.6, 0.7]} />
          <ReactiveGlassBurst origin={[15.2, 3.0, -24.0]} blastK={k8} count={36} seed="a3g8" />

          {/* SLAMMING METALLIC SHOP SHUTTERS */}
          <group position={[15.7, 0.13, -18.5]} rotation={[0, -Math.PI / 2, 0]}>
            <ClosingShutter position={[0, 0, 0]} width={5.2} height={3.6} closed={shutterClose} />
          </group>
          <group position={[15.7, 0.13, -26.0]} rotation={[0, -Math.PI / 2, 0]}>
            <ClosingShutter position={[0, 0, 0]} width={5.2} height={3.6} closed={shutterClose} />
          </group>
          <group position={[-15.7, 0.13, -38.0]} rotation={[0, Math.PI / 2, 0]}>
            <ClosingShutter position={[0, 0, 0]} width={5.2} height={3.6} closed={shutterClose} />
          </group>

          {/* CRASHING POLICE SURVEILLANCE DRONE */}
          <SurveillanceDrone position={[-5.4, 6.2, -24.0]} t={t} failAge={k8 >= 0 ? k8 : -1} />

          <PoliceCruiser position={[3.2, 0, -6.5]} yaw={0.4} t={t} strobes />
          <HazmatTruck position={[-3.5, 0, -52.0]} yaw={Math.PI * 0.5} t={t} />

          <NpcActor
            position={shop1.pos}
            yaw={shop1.moving ? shop1.yaw : npcFace(shop1.pos, fredPos)}
            look={CROWD_LOOKS[0]}
            behavior={k8 >= 0 && k8 < 0.45 ? "flinch" : shop1.moving ? "sprint" : "point"}
            lookAt={fredPos}
            t={t}
          />
          <NpcActor
            position={shop2.pos}
            yaw={shop2.moving ? shop2.yaw : npcFace(shop2.pos, fredPos)}
            look={CROWD_LOOKS[2]}
            behavior={k8 >= 0 && k8 < 0.50 ? "flinch" : shop2.moving ? "sprint" : "point"}
            lookAt={fredPos}
            t={t}
            phase={1.1}
          />
          <NpcActor
            position={shop3.pos}
            yaw={shop3.moving ? shop3.yaw : npcFace(shop3.pos, fredPos)}
            look={CROWD_LOOKS[4]}
            behavior={k8 >= 0 && k8 < 0.45 ? "flinch" : shop3.moving ? "sprint" : "point"}
            lookAt={fredPos}
            t={t}
            phase={2.3}
          />

          {inTopDown && (
            <PerimeterRing
              center={[-16, 0.35, -24]}
              radius={29 + clamp((t - (HIT8 + 5.6)) / 3.2, 0, 1) * 33}
              progress={clamp((t - (HIT8 + 5.6)) / 1.2, 0.15, 1)}
              color="#7fe9ff"
            />
          )}

          <PunchShockwave origin={[-11.0, 0.4, -17.0]} dir={[0, 1, 0]} k={t - 5.4} radius={4.5} life={1.2} dustCount={20} seed="a3land" />

          <ArticulatedFred
            position={fredPos}
            rotation={[0, fredYaw, 0]}
            pose={pose}
            t={t}
            wraps={false}
            fistGlow={fistGlow}
            fistGlowColor="#7fe9ff"
          />

          {showDtStreaks && (
            <group position={fredPos}>
              {speedLines.map((s, i) => {
                const zOff = ((s.oz + t * 50) % 36) - 18;
                return (
                  <mesh key={i} position={[s.ox, s.oy, zOff]} userData={{ noAO: true }}>
                    <boxGeometry args={[0.048, 0.048, s.len]} />
                    <meshBasicMaterial color="#ffffff" transparent opacity={0.44} depthWrite={false} toneMapped={false} />
                  </mesh>
                );
              })}
            </group>
          )}

          <PunchShockwave origin={[-15.8, 1.4, -24.0]} dir={[-1, 0, 0]} k={k8} radius={26} life={1.8} fiery dustCount={40} seed="a3p8" />
          <PunchShockwave origin={[15.8, 1.5, -46.0]} dir={[1, 0, 0]} k={k9} radius={44} life={2.1} fiery fusion dustCount={46} seed="a3p9" />

          <PostFX
            ao={0.8}
            aoRadius={0.9}
            strength={0.32}
            radius={0.38}
            threshold={0.89}
            grade
            exposure={mood.exposure}
            vibrance={mood.vibrance}
            contrast={1.04}
            warmth={0.04}
            vignette={0.06}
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
