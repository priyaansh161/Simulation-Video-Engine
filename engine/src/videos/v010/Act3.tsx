// AWKWARD SCALE 10 · ACT 3 (Engine v5.4 — Native City Buildings on Real Building Line, Curved Marine Drive & First-Person POV Ocean Punches!):
//   - Zero out-of-place buildings on the footpath: uses native CinematicCity ArchitecturalTowers sitting 100% FLUSH on the real
//     city building line (`x = -16.0` at `z = -24` for Punch #8, `x = +16.0` at `z = -46` for Punch #9, hiding `cb6_-1` & `cb5_1`!).
//   - Zero levitation & visceral First-Person POV for the Arabian Sea punches (#11 & #12):
//     * Punch #10 (Marine Drive seawall) launches Fred on a REAL gravity parabola out over the sapphire Arabian Sea (`y` peaks 26 m -> plunges to 2.6 m waves!)
//     * Camera SWOOPS IN toward Fred into First-Person POV looking down at the rushing waves with Fred's blocky POV arms & glowing cyan fist!
//     * Punch #11 (`1 TJ`) slams straight into the water at wave level -> real ballistic bounce kicks him up to 22 m & drops him back to 5.5 m ->
//     * Punch #12 (`10 TJ`, Tier 3+ Impact Flash) slams straight into the boiling crater -> rockets POV camera straight up through the 90 m ocean crown into PlanetPullOut!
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
  npcFace,
} from "../../three/NpcDirector";
import { PlazaBillboard } from "../../three/DiegeticScreen";
import {
  ArticulatedFred,
  blendPose,
  fredEye,
  poseBoxingGuard,
  poseFightArm,
  posePunch,
  poseRecoilFlight,
  poseSkidLand,
  type ArticulatedPose,
} from "../../three/ArticulatedFred";
import { PunchShockwave } from "../../three/ShockwaveFX";
import { ImpactFrameWrapper, type ImpactFrameSpec } from "../../kit/ImpactFrame";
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

/** v2 POV: the camera sits at Fred's real eyes (head hidden), so his own body, arms and fists are in frame.
 *  `turn` swings the look around (glance over the shoulder), `pitchDown` tips it toward the ground/body. */
function povCam(fp: V3, rot: V3, pose: ArticulatedPose, pitchDown = 0.35, turn = 0): { pos: V3; look: V3 } {
  const e = fredEye(fp, rot, pose);
  const [fx, fy, fz] = e.forward;
  const c = Math.cos(turn), sn = Math.sin(turn);
  const rx = fx * c + fz * sn, rz = -fx * sn + fz * c;
  return { pos: e.pos, look: [e.pos[0] + rx * 10, e.pos[1] + fy * 10 - pitchDown * 10, e.pos[2] + rz * 10] };
}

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

  // v2: manga impact frames are kept for punches 16, 17, 23 and 32 only (script). None in Act 3.
  const impacts: ImpactFrameSpec[] = [];

  const k8  = t - HIT8;
  const k9  = t - HIT9;
  const k10 = t - HIT10;
  const k11 = t - HIT11;
  const k12 = t - HIT12;

  const inCoast = t >= COAST_AT && t < PULLOUT_AT;
  const inPullOut = t >= PULLOUT_AT;

  const hudPunch =
    t >= HIT12 ? 12 : t >= HIT11 ? 11 : t >= HIT10 ? 10 : t >= HIT9 ? 9 : t >= HIT8 ? 8 : 7;
  const sinceHit = hudPunch === 12 ? k12 : hudPunch === 11 ? k11 : hudPunch === 10 ? k10 : hudPunch === 9 ? k9 : hudPunch === 8 ? k8 : 99;
  const music = <V010MusicBed src="music/v004_battle_tension.mp3" volume={0.058} />;

  // ==================== PHASE C: RISING STRAIGHT UP OVER MUMBAI (seam to Act 4 at SEAM_3_4_ALT) ====================
  if (inPullOut) {
    const dt = t - PULLOUT_AT;
    const alt = altAt(dt, [
      [0, 155],
      [ACT3_DURATION - PULLOUT_AT, SEAM_3_4_ALT],
    ]);
    const cam = pullOutCamSeam(alt);
    const sky = orbitalSkyAt(alt, 0.08);
    return (
      <AbsoluteFill style={{ backgroundColor: sky.fog }}>
        <V010Voice lines={ACT3_SEQ.lines} />
        <V010Sfx cues={ACT3_SFX} lines={ACT3_SEQ.lines} />
        {music}
        <ThreeCanvas width={1920} height={1080} shadows="percentage" dpr={1} gl={{ antialias: true, powerPreference: "high-performance" }}>
          <AimedCamera makeDefault position={cam.pos} look={cam.look} fov={cam.fov} near={cam.near} far={cam.far} />
          <FrameKick />
          <ambientLight intensity={0.68} color="#fff6e6" />
          <hemisphereLight args={["#a6dcff", "#948c78", 0.92]} />
          <directionalLight position={[-12000, 18000, 10000]} intensity={2.45} color="#fff4dc" />
          <PlanetPullOut alt={alt} cam={cam.pos} far={cam.far} vt={t} sky={sky} inner={200} />
          <PostFX ao={0.60} aoRadius={Math.max(1.5, alt * 0.008)} strength={0.30} radius={0.38} threshold={0.88} />
        </ThreeCanvas>
        <V010Hud punchNum={12} sinceHit={k12} />
      </AbsoluteFill>
    );
  }

  // ==================== PHASE B: MARINE DRIVE, SEAWALL & THE SEA (punches 10–12) ====================
  if (inCoast) {
    const T_STAND = 56.4;
    let fredPos: V3 = [0, 2.48, 2.0];
    // v2: arrives facing the bay (Queen's Necklace ahead), then turns his back to the sea: "Open Arabian Sea behind you"
    const fredYaw = t < T_STAND ? Math.PI : lerp(Math.PI, 2 * Math.PI, smooth((t - T_STAND) / 1.5));
    let fredPitch = 0;
    let pose: ArticulatedPose = poseSkidLand(0.6);
    let fistGlow = 0.78;

    // Over-the-sea flight: three skipping arcs (stone on water), then a dive for punch 11.
    const FLY_A = HIT10 + 0.45;
    const flyDur = Math.max(0.5, HIT11 - FLY_A);
    const SEG = [0, 0.56, 0.84, 1];
    const PEAK = [24, 10, 5];
    const zAt = (u: number) => lerp(2.0, -58.0, u);
    const bounceT = [FLY_A + SEG[1] * flyDur, FLY_A + SEG[2] * flyDur];

    if (t < T_STAND) {
      // Arrives flying backward (still facing the city he came from), skids back-first onto the promenade.
      const u = clamp((t - COAST_AT) / Math.max(0.1, T_STAND - COAST_AT), 0, 1);
      if (u < 0.62) {
        const k = u / 0.62;
        fredPos = [lerp(32, 0, k), lerp(48, 2.48, Math.pow(k, 1.45)), lerp(72, 12.0, k)];
        pose = poseRecoilFlight(t);
      } else {
        const k = smooth((u - 0.62) / 0.38);
        fredPos = [0, 2.48, lerp(12.0, 2.0, k)];
        pose = k < 0.75 ? poseSkidLand(1.1 - k * 0.7) : blendPose(poseSkidLand(0.3), poseBoxingGuard(t, "panicked"), (k - 0.75) / 0.25);
      }
    } else if (t < HIT10 - 0.7) {
      fredPos = [0, 2.48, 2.0];
      pose = t < HIT10 - 3.0 ? poseBoxingGuard(t, "panicked") : poseFightArm(t, 1);
      fistGlow = 0.72 + Math.sin(t * 28) * 0.16;
    } else if (t < FLY_A) {
      // Punch 10: a downward haymaker into the seawall slab in front of him -> recoil throws him back over the sea.
      const p = clamp((t - (HIT10 - 0.7)) / 1.35, 0, 1);
      fredPos = [0, 2.48, 2.0];
      fredPitch = 0.32 * smooth(p / 0.5);
      pose = posePunch(p, "haymaker", "grimace");
      fistGlow = 0.98;
    } else if (t < HIT11) {
      const u = clamp((t - FLY_A) / flyDur, 0, 1);
      const sIdx = u < SEG[1] ? 0 : u < SEG[2] ? 1 : 2;
      const v = (u - SEG[sIdx]) / (SEG[sIdx + 1] - SEG[sIdx]);
      const y0 = sIdx === 0 ? 2.48 : 0.0;
      const y1 = sIdx === 2 ? 1.2 : 0.0;
      fredPos = [0, lerp(y0, y1, v) + 4 * PEAK[sIdx] * v * (1 - v), zAt(u)];
      const dive = smooth((t - (HIT11 - 1.8)) / 1.2);
      fredPitch = lerp(0.1, 1.15, dive);
      const wind = clamp((t - (HIT11 - 0.65)) / 1.05, 0, 1);
      pose = t > HIT11 - 0.65 ? posePunch(wind, "haymaker", "grimace") : poseRecoilFlight(t);
      fistGlow = 0.9;
    } else if (t < HIT12) {
      const u = clamp((t - HIT11) / Math.max(0.2, HIT12 - HIT11), 0, 1);
      fredPos = [0, lerp(1.2, 3.0, u) + 4 * 12 * u * (1 - u), -58.0];
      fredPitch = 1.15;
      const p11 = clamp((t - (HIT11 - 0.65)) / 1.05, 0, 1);
      const p12 = clamp((t - (HIT12 - 0.52)) / 1.02, 0, 1);
      pose = t > HIT12 - 0.52 ? posePunch(p12, "haymaker", "grimace") : p11 < 1 ? posePunch(p11, "haymaker", "grimace") : poseRecoilFlight(t);
      fistGlow = 1.0;
    } else {
      // 10 TJ straight down -> straight up through the crown.
      const dt = t - HIT12;
      fredPos = [0, 3.0 + dt * 19.5 + dt * dt * 0.4, -58.0];
      fredPitch = 1.15;
      const p12 = clamp((t - (HIT12 - 0.52)) / 1.02, 0, 1);
      pose = p12 < 1 ? posePunch(p12, "haymaker", "grimace") : blendPose(poseRecoilFlight(t), posePunch(0.62, "haymaker", "grimace"), 0.6);
      fistGlow = 1.0;
    }
    const fredRot: V3 = [fredPitch, fredYaw, 0];

    const prom1 = moveBetween([9, 2.48, 6.2], [28, 2.48, 10.0], t, HIT10 + 0.45, HIT10 + 2.4);
    const prom2 = moveBetween([-11, 2.48, 5.8], [-30, 2.48, 10.0], t, HIT10 + 0.40, HIT10 + 2.5);
    const prom3 = moveBetween([18, 2.48, 7.0], [36, 2.48, 11.2], t, 54.0, 58.0);
    const prom4 = moveBetween([-22, 2.48, 6.8], [-40, 2.48, 11.0], t, 54.5, 58.5);

    // Camera: POV throughout, except one wide for the spray wall of punch 10.
    const L27s = linePlacement(ACT3_SEQ.lines, "L027").start;
    const glance = smooth((t - L27s) / 1.0) * (1 - smooth((t - (L27s + 3.4)) / 1.0));
    const inWide = t >= HIT10 + 0.1 && t < HIT10 + 2.2;
    const inCrater = t >= HIT11 + 0.1 && t < HIT12 + 3.5; // POV would be inside the steam: watch from above the bay
    let camPos: V3;
    let camLook: V3;
    let fov = 74;
    if (inWide) {
      const pull = smooth(k10 / 2.0);
      camPos = [14.0 + pull * 10, 6.2 + pull * 5, 13.5 + pull * 10];
      camLook = [-4.0, 4.2 + pull * 6, -6.0 - pull * 10];
      fov = 50;
    } else if (inCrater) {
      const u = smooth((t - (HIT11 + 0.1)) / (HIT12 + 3.4 - HIT11));
      camPos = [lerp(30, 38, u), 16 + Math.max(0, fredPos[1] - 10) * 0.85, lerp(-22, -14, u)];
      camLook = [0, Math.max(2, fredPos[1] * 0.65), -58];
      fov = 52;
    } else {
      const airborne = t < T_STAND - 1.2 || t >= FLY_A;
      const pitchDown = fredPitch > 0.6 ? 0.15 : t < T_STAND - 1.2 ? 0.55 : airborne ? 0.42 : 0.3;
      const pv = povCam(fredPos, fredRot, pose, pitchDown, glance * Math.PI * 0.82);
      const shake =
        (k11 >= 0 && k11 < 0.7 ? Math.sin(k11 * 48) * (1 - k11 / 0.7) * 0.12 : 0) +
        (k12 >= 0 && k12 < 0.9 ? Math.sin(k12 * 52) * (1 - k12 / 0.9) * 0.2 : 0);
      camPos = [pv.pos[0] + shake, pv.pos[1], pv.pos[2]];
      camLook = pv.look;
    }
    const pov = !inWide && !inCrater;

    const coastBase = lerpWorldMood(WORLD_MOODS.sunlitPop, WORLD_MOODS.goldenPop, 0.22);
    const flashGlow =
      (k10 >= 0 && k10 < 1.2 ? Math.sin(clamp(k10 / 1.2, 0, 1) * Math.PI) * 0.30 : 0) +
      (k11 >= 0 && k11 < 1.0 ? Math.sin(clamp(k11 / 1.0, 0, 1) * Math.PI) * 0.35 : 0) +
      (k12 >= 0 && k12 < 1.6 ? Math.sin(clamp(k12 / 1.6, 0, 1) * Math.PI) * 0.45 : 0);
    const mood = applyAutoExposure(coastBase, flashGlow);

    const proms = [
      { m: prom1, look: CROWD_LOOKS[0], ph: 0, fl: 0.45 },
      { m: prom2, look: CROWD_LOOKS[3], ph: 1.5, fl: 0.40 },
      { m: prom3, look: CROWD_LOOKS[2], ph: 0.7, fl: -1 },
      { m: prom4, look: CROWD_LOOKS[5], ph: 2.2, fl: -1 },
    ];

    return (
      <AbsoluteFill style={{ backgroundColor: mood.fog }}>
        <V010Voice lines={ACT3_SEQ.lines} />
        <V010Sfx cues={ACT3_SFX} lines={ACT3_SEQ.lines} />
        {music}
        <ImpactFrameWrapper frame={frame} impacts={impacts}>
          <ThreeCanvas width={1920} height={1080} shadows="percentage" dpr={1} gl={{ antialias: true, powerPreference: "high-performance" }}>
            <AimedCamera makeDefault position={camPos} look={camLook} fov={fov} near={pov ? 0.04 : 0.12} far={2600} />
            <WorldLightingRig mood={mood} target={[0, 8, -25]} camPos={camPos} t={t} shadowExtent={140} />
            <MarineDriveCoastV010 t={t} k10={k10} k11={k11} k12={k12} />
            {proms.map(({ m, look, ph, fl }, i) => (
              <NpcActor
                key={i}
                position={m.pos}
                yaw={m.moving ? m.yaw : npcFace(m.pos, fredPos)}
                look={look}
                behavior={fl > 0 && k10 >= 0 && k10 < fl ? "flinch" : m.moving ? "sprint" : t < T_STAND ? "point" : fl > 0 ? "backAway" : "point"}
                lookAt={fredPos}
                t={t}
                phase={ph}
              />
            ))}
            <ArticulatedFred position={fredPos} rotation={fredRot} pose={pose} t={t} wraps={false} fistGlow={fistGlow} fistGlowColor="#7fe9ff" hideHead={pov} />
            {bounceT.map((bt, i) => (
              <PunchShockwave key={i} origin={[0, 0.2, zAt(SEG[i + 1])]} dir={[0, 1, 0]} k={t - bt} radius={7} life={1.1} dustCount={16} seed={`a3skip${i}`} dome={false} />
            ))}
            <PunchShockwave origin={[0, 2.5, 3.2]} dir={[0, -0.45, 1]} k={k10} radius={26} life={1.8} dustCount={38} seed="a3p10" dome={false} />
            <PunchShockwave origin={[0, 1.0, -58]} dir={[0, -1, 0]} k={k11} radius={38} life={2.0} fusion dustCount={40} seed="a3p11" dome={false} />
            <PunchShockwave origin={[0, 2.0, -58]} dir={[0, -1, 0]} k={k12} radius={62} life={2.2} fusion dustCount={44} seed="a3p12" dome={false} />
            <PostFX ao={0.75} aoRadius={1.2} strength={0.30} radius={0.38} threshold={0.92} grade exposure={mood.exposure} vibrance={mood.vibrance} contrast={1.04} warmth={0.04} vignette={0.06} />
          </ThreeCanvas>
        </ImpactFrameWrapper>
        <V010Hud punchNum={hudPunch} sinceHit={sinceHit} />
      </AbsoluteFill>
    );
  }

  // ==================== PHASE A: DOWNTOWN PLAZA (punches 8 & 9) ====================
  const BLDG8_POS: V3  = [-24.0, 0, -24.0];
  const TOWER9_POS: V3 = [24.5, 0, -46.0];

  let fredPos: V3 = [0, 24, 48];
  let fredYaw = 0;
  let pose: ArticulatedPose = poseRecoilFlight(t);
  let fistGlow = 0.65;
  const FLY9 = HIT9 + 0.42;

  if (t < 5.4) {
    // Continues Act 2's POV: flying backward (facing +Z), then twisting round to face the way he's going.
    const u = clamp(t / 5.4, 0, 1);
    fredPos = [lerp(0.0, -8.5, smooth(u)), lerp(28.0, 0.13, Math.pow(u, 0.85)), lerp(44.0, -10.0, u)];
    fredYaw = lerp(0, Math.PI, smooth((t - 1.2) / 2.2));
    pose = poseRecoilFlight(t);
  } else if (t < 9.2) {
    const u = smooth((t - 5.4) / 3.8);
    fredPos = [lerp(-8.5, -11.0, u), 0.13, lerp(-10.0, -24.0, u)];
    fredYaw = lerp(Math.PI, Math.PI * 1.5, smooth((t - 7.8) / 1.4)); // ends facing -X (the corner building)
    pose = u < 0.72 ? poseSkidLand(1.15 - u * 0.85) : blendPose(poseSkidLand(0.3), poseBoxingGuard(t, "panicked"), (u - 0.72) / 0.28);
  } else if (t < HIT8 - 0.72) {
    fredPos = [lerp(-11.0, -14.6, smooth((t - (HIT8 - 2.3)) / 1.5)), 0.13, -24.0];
    fredYaw = -Math.PI / 2;
    pose = poseFightArm(t, 1);
    fistGlow = 0.78 + Math.sin(t * 28) * 0.16;
  } else if (t < HIT8 + 0.45) {
    const p = clamp((t - (HIT8 - 0.72)) / 1.35, 0, 1);
    fredPos = [-14.6, 0.13, -24.0];
    fredYaw = -Math.PI / 2;
    pose = posePunch(p, "haymaker", "grimace");
    fistGlow = 0.96;
  } else if (t < HIT8 + 4.8) {
    // Equal and opposite: thrown back across the avenue to the 28-storey tower.
    const u = clamp((t - (HIT8 + 0.45)) / 4.35, 0, 1);
    if (u < 0.56) {
      const k = u / 0.56;
      fredPos = [lerp(-14.6, 9.0, k), Math.sin(k * Math.PI) * 5.2, lerp(-24.0, -43.5, k)];
      fredYaw = -Math.PI / 2;
      pose = poseRecoilFlight(t);
    } else {
      const k = smooth((u - 0.56) / 0.44);
      fredPos = [lerp(9.0, 11.6, k), 0.13, lerp(-43.5, -46.0, k)];
      fredYaw = lerp(-Math.PI / 2, Math.PI / 2, k);
      pose = k < 0.7 ? poseSkidLand(1.0 - k * 0.7) : poseBoxingGuard(t, "panicked");
    }
  } else if (t < HIT9 - 0.72) {
    fredPos = [lerp(11.6, 14.6, smooth((t - (HIT9 - 2.2)) / 1.4)), 0.13, -46.0];
    fredYaw = Math.PI / 2;
    pose = t > S_P9.start - 1.0 ? poseFightArm(t, 1) : poseBoxingGuard(t, "panicked");
    fistGlow = 0.85 + Math.sin(t * 30) * 0.14;
  } else if (t < FLY9) {
    const p = clamp((t - (HIT9 - 0.72)) / 1.32, 0, 1);
    fredPos = [14.6, 0.13, -46.0];
    fredYaw = Math.PI / 2;
    pose = posePunch(p, "haymaker", "grimace");
    fistGlow = 1.0;
  } else {
    // Thrown away from the tower across South Mumbai, still facing it (watching it burn as it shrinks).
    const dt = t - FLY9;
    fredPos = [14.6 - dt * 28.0, 0.8 + dt * 11.5 - Math.max(0, dt - 4) ** 2 * 1.2, -46.0 - dt * 22.0];
    fredYaw = lerp(Math.PI / 2, 0.905, smooth(dt / 1.5));
    pose = poseRecoilFlight(t);
  }
  const fredRot: V3 = [0, fredYaw, 0];

  const shop1 = moveBetween([9.8, 0.13, -18.5], [15.5, 0.13, -18.5], t, HIT8 + 0.45, HIT8 + 2.1);
  const shop2 = moveBetween([10.4, 0.13, -26.0], [15.5, 0.13, -26.0], t, HIT8 + 0.50, HIT8 + 2.2);
  const shop3 = moveBetween([-9.8, 0.13, -38.0], [-15.2, 0.13, -38.0], t, HIT8 + 0.45, HIT8 + 2.2);
  const shutterClose = clamp((t - (HIT8 + 0.8)) / 1.4, 0, 1);

  // Camera: POV (arrival, punch 8 contact, looking up the tower, punch 9 contact, flight), two wides for the damage.
  const WIDE8 = t >= HIT8 + 0.25 && t < HIT8 + 5.6;
  const TOWER_OTS = t >= HIT8 + 5.6 && t < S_P9.start;
  const WIDE9 = t >= HIT9 + 0.25 && t < HIT9 + 2.4;
  let camPos: V3;
  let camLook: V3;
  let fov = 74;
  let pov = true;
  if (WIDE8) {
    // Reverse wide from across the avenue: ground floor gives way, shutters slam, drone drops; tracks Fred across.
    const pull = smooth(k8 / 2.2);
    const track = smooth((k8 - 0.6) / 3.8);
    camPos = [lerp(2.2, -4.5, track) + pull * 2.5, 2.3 + pull * 2.8, lerp(-14.0, -32.0, track) + pull * 2.0];
    camLook = [lerp(-16.0, fredPos[0], track), lerp(3.8, fredPos[1] + 1.8, track), lerp(-24.0, fredPos[2], track)];
    fov = 52;
    pov = false;
  } else if (TOWER_OTS) {
    // Low over-the-shoulder: Fred small against the 28-storey tower he's about to hit (scale), slow crane down.
    const u = smooth((t - (HIT8 + 5.6)) / Math.max(0.5, S_P9.start - HIT8 - 5.6));
    camPos = [fredPos[0] - 7.5, lerp(1.2, 0.6, u), fredPos[2] + 2.8];
    camLook = [16.5, lerp(5.0, 7.0, u), -46.5];
    fov = 60;
    pov = false;
  } else if (WIDE9) {
    const pull = smooth(k9 / 2.2);
    camPos = [-6.5 - pull * 8.0, 2.8 + pull * 7.5, -31.0 + pull * 9.0];
    camLook = [17.0, 10.5 + pull * 6.0, -46.0];
    fov = 54;
    pov = false;
  } else {
    let pitchDown = t < 5.4 ? 0.5 : t >= FLY9 ? 0.45 : 0.28;
    // Looking UP the 28-storey tower before punch 9 (shows the scale), then down to the target.
    if (t >= S_P9.start && t < HIT9) {
      const up = smooth((t - (S_P9.start + 0.2)) / 1.4) * (1 - smooth((t - (HIT9 - 1.5)) / 0.9));
      pitchDown = lerp(0.28, -1.5, up);
    }
    // Waiting at the corner building: look round at the plaza crowds and the billboards flipping to live news.
    const lookRound = t >= 9.2 && t < HIT8 - 1.4 ? Math.sin(clamp((t - 9.2) / (HIT8 - 1.4 - 9.2), 0, 1) * Math.PI) * -1.4 : 0;
    if (lookRound < 0) pitchDown = lerp(pitchDown, -0.05, -lookRound / 1.4);
    const pv = povCam(fredPos, fredRot, pose, pitchDown, lookRound);
    camPos = pv.pos;
    camLook = pv.look;
  }

  const baseMood =
    k9 >= 0
      ? lerpWorldMood(WORLD_MOODS.goldenPop, WORLD_MOODS.crimsonClimax, clamp(k9 / 5.0, 0, 0.25))
      : lerpWorldMood(WORLD_MOODS.sunlitPop, WORLD_MOODS.goldenPop, clamp(k8 / 4.0, 0, 0.45));
  const flashGlow = k9 >= 0 && k9 < 1.6 ? Math.sin(clamp(k9 / 1.6, 0, 1) * Math.PI) * 0.40 : 0;
  const mood = applyAutoExposure(baseMood, flashGlow);

  const shops = [
    { m: shop1, look: CROWD_LOOKS[0], ph: 0, fl: 0.45 },
    { m: shop2, look: CROWD_LOOKS[2], ph: 1.1, fl: 0.5 },
    { m: shop3, look: CROWD_LOOKS[4], ph: 2.3, fl: 0.45 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: mood.fog }}>
      <V010Voice lines={ACT3_SEQ.lines} />
      <V010Sfx cues={ACT3_SFX} lines={ACT3_SEQ.lines} />
      {music}
      <ImpactFrameWrapper frame={frame} impacts={impacts}>
        <ThreeCanvas width={1920} height={1080} shadows="percentage" dpr={1} gl={{ antialias: true, powerPreference: "high-performance" }}>
          <AimedCamera makeDefault position={camPos} look={camLook} fov={fov} near={pov ? 0.04 : 0.14} far={1800} />
          <WorldLightingRig mood={mood} target={[fredPos[0], 4, fredPos[2]]} camPos={camPos} t={t} shadowExtent={95} />
          <CinematicCity
            flavor="mumbai"
            t={t}
            traffic={false}
            downtownPlaza
            hideSeeds={["cb6_-1", "cb5_1"]}
            plazaLiveMode={k8 >= 0 ? "alert" : "aerial"}
            plazaHeadline={k8 >= 0 ? "EMERGENCY · EVACUATE DOWNTOWN" : "LIVE SKYCAM · ANOMALY ARRIVING"}
            plazaSubline={k8 >= 0 ? "BLAST RADIUS 29 M · SEEK COVER" : "ALL UNITS CONVERGE ON PLAZA"}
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
          <DestructibleCornerBuilding position={BLDG8_POS} hitK={k8} />
          <DestructibleSkyscraper position={TOWER9_POS} hitK={k9} t={t} />
          <ReactiveTrafficSignal position={[8.6, 0.13, -12.0]} yaw={Math.PI} baseState="red" blastK={k8} severity={1.0} pushDir={[0.7, 0.5]} />
          <ReactiveStreetLamp position={[-8.4, 0.13, -32.0]} armSign={1} blastK={k8} topple pushDir={[-0.6, -0.7]} />
          <ReactiveStreetLamp position={[8.4, 0.13, -36.0]} armSign={-1} blastK={k9} topple pushDir={[0.6, 0.7]} />
          <ReactiveGlassBurst origin={[15.2, 3.0, -24.0]} blastK={k8} count={36} seed="a3g8" />
          {/* Shutters slam down along the whole street, nearest first */}
          {[-10.5, -18.5, -26.0, -33.5].flatMap((z, i) => [
            <group key={`sE${i}`} position={[15.7, 0.13, z]} rotation={[0, -Math.PI / 2, 0]}>
              <ClosingShutter position={[0, 0, 0]} width={5.2} height={3.6} closed={clamp((t - (HIT8 + 0.7 + Math.abs(z + 24) / 40)) / 1.2, 0, 1)} />
            </group>,
            <group key={`sW${i}`} position={[-15.7, 0.13, z - 14]} rotation={[0, Math.PI / 2, 0]}>
              <ClosingShutter position={[0, 0, 0]} width={5.2} height={3.6} closed={z - 14 > -32 ? 0 : clamp((t - (HIT8 + 0.9 + Math.abs(z - 14 + 24) / 40)) / 1.2, 0, 1)} />
            </group>,
          ])}
          <SurveillanceDrone position={[-5.4, 6.2, -24.0]} t={t} failAge={k8 >= 0 ? k8 : -1} />
          <PoliceCruiser position={[3.2, 0, -6.5]} yaw={0.4} t={t} strobes />
          <HazmatTruck position={[-3.5, 0, -52.0]} yaw={Math.PI * 0.5} t={t} />
          {shops.map(({ m, look, ph, fl }, i) => (
            <NpcActor
              key={i}
              position={m.pos}
              yaw={m.moving ? m.yaw : npcFace(m.pos, fredPos)}
              look={look}
              behavior={k8 >= 0 && k8 < fl ? "flinch" : m.moving ? "sprint" : "point"}
              lookAt={fredPos}
              t={t}
              phase={ph}
            />
          ))}
          <PunchShockwave origin={[-11.0, 0.4, -17.0]} dir={[0, 1, 0]} k={t - 5.4} radius={4.5} life={1.2} dustCount={20} seed="a3land" dome={false} />
          <ArticulatedFred position={fredPos} rotation={fredRot} pose={pose} t={t} wraps={false} fistGlow={fistGlow} fistGlowColor="#7fe9ff" hideHead={pov} />
          <PunchShockwave origin={[-15.8, 1.4, -24.0]} dir={[-1, 0, 0]} k={k8} radius={26} life={1.8} fiery dustCount={40} seed="a3p8" dome={false} />
          <PunchShockwave origin={[15.8, 1.5, -46.0]} dir={[1, 0, 0]} k={k9} radius={44} life={2.1} fiery fusion dustCount={46} seed="a3p9" dome={false} />
          <PostFX ao={0.8} aoRadius={0.9} strength={0.32} radius={0.38} threshold={0.89} grade exposure={mood.exposure} vibrance={mood.vibrance} contrast={1.04} warmth={0.04} vignette={0.06} />
        </ThreeCanvas>
      </ImpactFrameWrapper>
      <V010Hud punchNum={hudPunch} sinceHit={sinceHit} />
    </AbsoluteFill>
  );
};
