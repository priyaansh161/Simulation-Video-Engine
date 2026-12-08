// AWKWARD SCALE 08 · PART 1 (Engine v4.9-5.0 Tornado Remake):
// "COLD OPEN & MAIN AVENUE STREET LEVEL — EF 0.0 TO EF 2.0" (L001..L009)
// ZERO-CUT CONTINUOUS PROGRESSION:
//   - Cold Open (L001..L002) uses PlanetPullOut at 22,000 km with glowing EF 9.8 orbital ring & StormVortex,
//     then plunges seamlessly through CloudDeck -> skyline -> 1.75 m eye-level POV on sunny Main Avenue (L003)!
//   - Street Level (L004..L009): shared Rapier bake (`getStreetToDowntownScene`) with finely subdivided houses,
//     lived-in v4.9 destructible clutter + physics-coupled PixelTex signs, TornadoFX + 1,180-particle TornadoSwarm,
//     ConnectedPovFredRig (watch check + vertical-forearm defensive brace on Stop Sign & Lamppost near-misses),
//     AimedCamera, PostFX (ao=0.8, jitter=0.05), zero "Act N" labels, NO burned-in subtitles, cleaner ducked SFX!
//   - Ends at exact SEAM_1_2_POS/LOOK/FOV + storm=0.72 so Part 2 continues with 100% pixel-identical debris & sky!
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../../three/AimedCamera";
import { usePhysics } from "../../physics/Physics";
import type { V3 } from "../../physics/sim";
import { DestructiblePieces } from "../../destructible/DestructibleWorld";
import { SandboxCityBackdrop } from "../../worlds/SandboxCity";
import { Flock } from "../../worlds/WorldDetail";
import { altAt, EARTH_R, lerpSky, PlanetPullOut, pullOutCam, SKY_PRESETS } from "../../worlds/PlanetPullOut";
import { TornadoFX } from "../../three/TornadoFX";
import { NearMissLayer, nearMissBuffet, type NearMissEvent } from "../../three/NearMiss";
import type { FredPose } from "../../three/BlockyFred";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { Title } from "../../kit/Text";
import { SoundBed, type Cue } from "../../kit/SoundBed";
import { isSpeaking } from "../../lib/pacing";
import { at } from "../../lib/voice";
import {
  ACT1_SEQ,
  SEAM_1_2_FOV,
  SEAM_1_2_LOOK,
  SEAM_1_2_POS,
  T_SIM_START,
  VO_TRACKS,
  buildPlateauKeys,
  linePlacement,
  sampleKeys,
  sampleLogKeys,
  sharedVortexCenter,
  sharedVortexHeight,
  sharedVortexRadius,
  sharedVortexWind,
  shotOf,
  stormSkyAt,
  type TornadoMetricsSnapshot,
} from "./data";
import { V008Hud, type HudTagDef, type MiniGaugeDef } from "./Hud";
import { V008MusicBed, V008Voice } from "./VoiceTrack";
import { ConnectedPovFredRig } from "./FredPov";
import { TornadoSwarm } from "./TornadoSwarm";
import { StreetV008Overlays, getStreetToDowntownScene } from "./StreetV008";

export const ACT1_DURATION = ACT1_SEQ.duration;

const S_ORBIT = shotOf(ACT1_SEQ.shots, "cold_orbit");
const S_DIVE  = shotOf(ACT1_SEQ.shots, "cold_dive");
const S_LAND  = shotOf(ACT1_SEQ.shots, "cold_land");
const S_EF00  = shotOf(ACT1_SEQ.shots, "ef00_rules");
const S_EF04  = shotOf(ACT1_SEQ.shots, "ef04_bins");
const S_EF08  = shotOf(ACT1_SEQ.shots, "ef08_sign");
const S_EF12  = shotOf(ACT1_SEQ.shots, "ef12_roofs");
const S_EF16  = shotOf(ACT1_SEQ.shots, "ef16_lamp");
const S_EF20  = shotOf(ACT1_SEQ.shots, "ef20_cars");

const L6 = linePlacement(ACT1_SEQ.lines, "L006");
const L8 = linePlacement(ACT1_SEQ.lines, "L008");

const STOP_SIGN_AT = L6.start + at(VO_TRACKS.L006, "stop") + 0.42;
const LAMPPOST_AT = L8.start + at(VO_TRACKS.L008, "whips") + 0.12;

const ACT1_NEAR_MISSES: NearMissEvent[] = [
  { id: "nm-stop", kind: "stopSign", at: STOP_SIGN_AT, dur: 1.4, side: 1 },
  { id: "nm-lamp", kind: "lamppost", at: LAMPPOST_AT, dur: 1.5, side: -1 },
];

// Continuous dive-rewind altitude curve from 22,000 km orbit straight down to 22 m above Main Avenue!
const DIVE_ALT_KEYS: [number, number][] = [
  [0, 22_000_000],
  [S_DIVE.start, 22_000_000],
  [S_DIVE.start + 2.6, 2_200_000],
  [S_DIVE.start + 5.2, 85_000],
  [S_DIVE.start + 7.8, 3_200],
  [S_LAND.start, 24],
];

const seg = (s: { start: number; dur: number }, val: number) => ({ start: s.start, end: s.start + s.dur, val });

// Plateau-held metrics so HUD never runs ahead of spoken numbers (seamless handoff to Part 2 end!)
const K_EF = buildPlateauKeys([
  { start: 0, end: S_DIVE.start + 2, val: 9.8 },
  { start: S_LAND.start, end: S_EF00.start + S_EF00.dur, val: 0.0 },
  seg(S_EF04, 0.4), seg(S_EF08, 0.8), seg(S_EF12, 1.2), seg(S_EF16, 1.6), seg(S_EF20, 2.0),
], 0.85);
const K_WIND = buildPlateauKeys([
  { start: 0, end: S_DIVE.start + 2, val: 32000 },
  { start: S_LAND.start, end: S_EF00.start + S_EF00.dur, val: 105 },
  seg(S_EF04, 120), seg(S_EF08, 136), seg(S_EF12, 154), seg(S_EF16, 172), seg(S_EF20, 195),
], 0.85);
const K_WIDTH = buildPlateauKeys([
  { start: 0, end: S_DIVE.start + 2, val: 19_000_000 },
  { start: S_LAND.start, end: S_EF00.start + S_EF00.dur, val: 6 },
  seg(S_EF04, 10), seg(S_EF08, 16), seg(S_EF12, 26), seg(S_EF16, 42), seg(S_EF20, 68),
], 0.85);
const K_PCORE = buildPlateauKeys([
  { start: 0, end: S_DIVE.start + 2, val: 0 },
  { start: S_LAND.start, end: S_EF00.start + S_EF00.dur, val: 1005.7 },
  seg(S_EF04, 1003.5), seg(S_EF08, 1000.7), seg(S_EF12, 997.1), seg(S_EF16, 993.1), seg(S_EF20, 987.4),
], 0.85);
const K_RICHTER = buildPlateauKeys([
  { start: 0, end: S_DIVE.start + 2, val: 13.7 },
  { start: S_LAND.start, end: S_EF00.start + S_EF00.dur, val: 0.54 },
  seg(S_EF04, 1.03), seg(S_EF08, 1.48), seg(S_EF12, 1.94), seg(S_EF16, 2.37), seg(S_EF20, 2.81),
], 0.85);
const K_DMG = buildPlateauKeys([
  { start: 0, end: S_DIVE.start + 2, val: 88e12 },
  { start: S_LAND.start, end: S_EF00.start + S_EF00.dur, val: 0 },
  seg(S_EF04, 8500), seg(S_EF08, 45000), seg(S_EF12, 260000), seg(S_EF16, 1.2e6), seg(S_EF20, 4.5e6),
], 0.85);

function snapAct1(t: number): TornadoMetricsSnapshot {
  const ef = sampleKeys(K_EF, t);
  const windKmh = sampleLogKeys(K_WIND, t);
  const mach = windKmh / 3.6 / 343;
  return {
    ef,
    windKmh,
    mach,
    widthM: sampleLogKeys(K_WIDTH, t),
    pCoreHpa: sampleKeys(K_PCORE, t),
    tempC: 20 + Math.max(0, mach * mach * 58),
    richter: sampleKeys(K_RICHTER, t),
    damageUsd: t >= S_LAND.start && t < S_EF04.start ? 0 : sampleLogKeys(K_DMG, t),
    showTemp: t < S_DIVE.start + 3.0,
  };
}

/** Glowing orbital debris ring around PlanetPullOut's real Earth sphere during Cold Open L001..early L002. */
const ColdOpenRing: React.FC<{ t: number; opacity: number }> = ({ t, opacity }) => {
  const bits = useMemo(() => Array.from({ length: 110 }, (_, i) => ({
    a0: (i / 110) * Math.PI * 2 + random(`c8a${i}`) * 0.25,
    r: EARTH_R * (1.26 + random(`c8r${i}`) * 0.42),
    y: (random(`c8y${i}`) - 0.5) * EARTH_R * 0.14,
    s: EARTH_R * (0.015 + random(`c8s${i}`) * 0.025),
    col: i % 3 === 0 ? "#ffbe6b" : i % 3 === 1 ? "#9ce4ff" : "#ffe8b3",
  })), []);
  if (opacity < 0.02) return null;
  return (
    <group position={[0, -EARTH_R, 0]} rotation={[0.25, t * 0.18, 0.16]}>
      {bits.map((b, i) => (
        <mesh key={i} position={[Math.cos(b.a0 + t * 0.28) * b.r, b.y, Math.sin(b.a0 + t * 0.28) * b.r]} rotation={[t + i, b.a0, i]}>
          <icosahedronGeometry args={[b.s, 0]} />
          <meshStandardMaterial color={b.col} emissive="#d96a1c" emissiveIntensity={0.6} flatShading transparent opacity={opacity * 0.9} />
        </mesh>
      ))}
    </group>
  );
};

export const V008Act1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const def = useMemo(getStreetToDowntownScene, []);
  const sim = usePhysics(def);

  const simT = Math.max(0, t - T_SIM_START);
  const cx = useMemo(() => sharedVortexCenter(simT), [simT]);
  const rCore = sharedVortexRadius(simT);
  const wSpd = sharedVortexWind(simT);
  const fH = sharedVortexHeight(simT);

  // Continuous linear-feel storm darkening from sunny noon (0) -> storm overcast (0.72 at Part 1 -> Part 2 seam!)
  const storm = t < S_LAND.start
    ? sampleKeys([[0, 0.95], [S_DIVE.start + 4, 0.75], [S_LAND.start, 0.0]], t)
    : sampleKeys([
        [S_LAND.start, 0.0], [S_EF04.start, 0.08], [S_EF08.start, 0.22],
        [S_EF12.start, 0.40], [S_EF16.start, 0.56], [ACT1_DURATION, 0.72],
      ], t);

  const sky = t < S_LAND.start
    ? lerpSky(SKY_PRESETS.noon, SKY_PRESETS.storm, storm)
    : stormSkyAt(storm);

  // Continuous camera: Cold Open orbit/dive via pullOutCam -> smooth ease into 1.75 m eye-level POV -> SEAM_1_2!
  const diveAlt = altAt(t, DIVE_ALT_KEYS);
  const diveCam = pullOutCam(diveAlt, { look: [0, 0, -24] });

  const inDive = t < S_LAND.start;
  const landBlend = t < S_LAND.start ? 0 : Math.min(1, (t - S_LAND.start) / 2.2);
  const easeLand = landBlend * landBlend * (3 - 2 * landBlend);

  const nmBuffet = nearMissBuffet(ACT1_NEAR_MISSES, t);
  const windVib = t < T_SIM_START ? 0 : Math.max(0, (wSpd - 32) / 140) * 0.075;
  const vibAmp = windVib + nmBuffet;

  const streetPos: V3 = [
    sampleKeys([[S_LAND.start, -1.5], [S_EF12.start, -1.5], [S_EF16.start, -3.4], [S_EF20.start, -5.6], [ACT1_DURATION, SEAM_1_2_POS[0]]], t),
    sampleKeys([[S_LAND.start, 1.75], [S_EF12.start, 2.05], [S_EF16.start, 4.4], [S_EF20.start, 7.4], [ACT1_DURATION, SEAM_1_2_POS[1]]], t),
    sampleKeys([[S_LAND.start, 21.5], [S_EF12.start, 23.0], [S_EF16.start, 28.0], [S_EF20.start, 33.5], [ACT1_DURATION, SEAM_1_2_POS[2]]], t),
  ];
  const streetLook: V3 = [
    sampleKeys([[S_LAND.start, 0.2], [S_EF12.start, cx[0] * 0.3], [ACT1_DURATION, SEAM_1_2_LOOK[0]]], t),
    sampleKeys([[S_LAND.start, 5.4], [S_EF12.start, 6.8], [S_EF20.start, 8.2], [ACT1_DURATION, SEAM_1_2_LOOK[1]]], t),
    sampleKeys([[S_LAND.start, -38], [S_EF08.start, -30], [S_EF16.start, -20], [ACT1_DURATION, SEAM_1_2_LOOK[2]]], t),
  ];

  const camPos: V3 = inDive
    ? diveCam.pos
    : [
        diveCam.pos[0] * (1 - easeLand) + streetPos[0] * easeLand + Math.sin(t * 21.3) * vibAmp + Math.sin(t * 1.1) * 0.04,
        diveCam.pos[1] * (1 - easeLand) + streetPos[1] * easeLand + Math.cos(t * 18.7) * vibAmp * 0.65 + Math.sin(t * 1.7) * 0.025,
        diveCam.pos[2] * (1 - easeLand) + streetPos[2] * easeLand + Math.sin(t * 15.9) * vibAmp * 0.35,
      ];
  const camLook: V3 = inDive
    ? diveCam.look
    : [
        diveCam.look[0] * (1 - easeLand) + streetLook[0] * easeLand,
        diveCam.look[1] * (1 - easeLand) + streetLook[1] * easeLand,
        diveCam.look[2] * (1 - easeLand) + streetLook[2] * easeLand,
      ];
  const camFov = inDive ? diveCam.fov : diveCam.fov * (1 - easeLand) + SEAM_1_2_FOV * easeLand;
  const camAlt = Math.max(1.75, camPos[1]);
  const camNear = inDive ? diveCam.near : 0.14;
  const camFar = inDive ? diveCam.far : 25000;

  // Cold-open StormVortex unwinds smoothly during the dive -> 0 before street arrival!
  const coldConsumeR = t < S_DIVE.start + 6.5 ? Math.max(0, diveAlt * 0.22) * sampleKeys([[0, 1], [S_DIVE.start + 4, 0.8], [S_DIVE.start + 6.5, 0]], t) : 0;
  const coldRingOp = sampleKeys([[0, 1], [S_DIVE.start + 1.5, 0.9], [S_DIVE.start + 4.0, 0]], t);

  // Subtle cloud-deck wisp veil right as the dive pierces 2.5-3.5 km clouds (no abrupt cut!)
  const cloudWisp = interpolate(diveAlt, [1400, 3200, 6500], [0, 0.42, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Street tornado & rich particle swarm appear softly during L003 landing and escalate continuously
  const showStreetTornado = t >= S_LAND.start + 1.2;
  const tornadoFade = sampleKeys([[S_LAND.start + 1.2, 0], [T_SIM_START + 1.0, 1]], t);
  const foliageDensity = sampleKeys([[T_SIM_START, 0.25], [S_EF04.start, 0.55], [S_EF08.start, 0.85], [S_EF16.start, 1.0], [ACT1_DURATION, 0.65]], t);

  // Full connected blocky Fred POV: checks glowing wristwatch on Main Ave arrival, vertical-forearm brace on near-misses!
  const fredPose: FredPose =
    nmBuffet > 0.01 ? "brace" :
    t >= S_LAND.start + 2.0 && t < S_EF00.start + 4.5 ? "checkWatch" :
    "idle";

  const stageLabel =
    t < S_LAND.start ? "ORBITAL ENDGAME" :
    t < S_EF04.start ? "MAIN AVENUE · EF 0.0" :
    t < S_EF12.start ? "STREET CLUTTER · EF 0.4–0.8" :
    t < S_EF20.start ? "ROOFS & TREES · EF 1.2–1.6" :
    "VEHICLES LIFT · EF 2.0";

  // Strictly non-overlapping milestone tags below y = 560
  const tags = useMemo<HudTagDef[]>(() => [
    { id: "t-ef04", text: "EF 0.4 · 120 KM/H", sub: "LEAVES, CLUTTER & BINS LIFT", at: S_EF04.start + 1.0, until: S_EF08.start - 0.5, tone: "cyan" },
    { id: "t-sign", text: "NEAR-MISS · STOP SIGN", sub: "FLAT SURFACES ACT LIKE SAILS", at: STOP_SIGN_AT - 0.15, until: S_EF12.start - 0.5, tone: "danger" },
    { id: "t-ef12", text: "EF 1.2 · PRESSURE DROP LIFT", sub: "ROOF TILES SUCKED UPWARD PIECE-BY-PIECE", at: S_EF12.start + 2.0, until: S_EF16.start - 0.5, tone: "cyan" },
    { id: "t-lamp", text: "NEAR-MISS · STEEL LAMPPOST", sub: "SHEARED AT 172 KM/H · $1.2M DAMAGE", at: LAMPPOST_AT - 0.15, until: S_EF20.start - 0.5, tone: "danger" },
    { id: "t-cars", text: "EF 2.0 · 1,500 KG CARS LOFTED", sub: "$4.5M PUBLIC INFRASTRUCTURE DAMAGE", at: S_EF20.start + 1.5, until: ACT1_DURATION - 0.4, tone: "pink" },
  ], []);

  const gauge = (tt: number): MiniGaugeDef | null => {
    if (tt >= S_EF12.start + 1.0 && tt < S_EF16.start - 0.4) {
      const k = Math.min(1, (tt - S_EF12.start) / Math.max(1, S_EF12.dur));
      return {
        title: "BERNOULLI ROOF UPLIFT",
        leftLabel: "1,013 hPa INDOOR",
        rightLabel: `${(1001 - k * 5).toFixed(0)} hPa OVER ROOF`,
        fill: 0.35 + k * 0.55,
      };
    }
    if (tt >= S_EF20.start + 0.8 && tt < ACT1_DURATION - 0.3) {
      const k = Math.min(1, (tt - S_EF20.start) / Math.max(1, S_EF20.dur));
      return {
        title: "VEHICLE LIFT THRESHOLD",
        leftLabel: "1,500 KG SEDAN",
        rightLabel: k > 0.35 ? "AIRBORNE" : "ROCKING",
        fill: 0.55 + k * 0.45,
        hot: k > 0.35,
      };
    }
    return null;
  };

  // Toned-down, cleaner SFX ducked cleanly beneath narration (zero clipping!)
  const speaking = useMemo(() => isSpeaking(ACT1_SEQ.lines), []);
  const cues = useMemo<Cue[]>(() => [
    { src: "sfx/earth_zoom.mp3", at: S_DIVE.start + 0.2, vol: 0.20, len: 4.5 },
    { src: "sfx/v005_rewind.mp3", at: S_DIVE.start + 6.5, vol: 0.15, len: 2.5 },
    { src: "sfx/v002_near_miss_metal.mp3", at: Math.max(0, STOP_SIGN_AT - 0.30), vol: 0.24, len: 2.0 },
    { src: "sfx/v002_wood_rip.mp3", at: S_EF12.start + 4.8, vol: 0.18, len: 3.4 },
    { src: "sfx/v002_near_miss_metal.mp3", at: Math.max(0, LAMPPOST_AT - 0.30), vol: 0.24, rate: 0.92, len: 2.0 },
    { src: "sfx/v002_wood_rip.mp3", at: S_EF20.start + 3.8, vol: 0.16, len: 3.2 },
  ], []);

  if (!sim) return <AbsoluteFill style={{ background: "#050b18" }} />;

  return (
    <AbsoluteFill style={{ backgroundColor: camAlt > 50_000 ? "#030712" : "#1d2a3d" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} dpr={1}>
        <FrameKick />
        <AimedCamera makeDefault fov={camFov} near={camNear} far={camFar} position={camPos} look={camLook} />

        {/* Street backdrop (`sky={false}`) seamlessly embedded inside PlanetPullOut! */}
        {camAlt < 4000 && (
          <SandboxCityBackdrop detail={false} sky={false} hideGround={camAlt > 250} focus={[cx[0], 0, cx[1]]} storm={storm} sunExtent={85} />
        )}
        {camAlt < 4000 && (
          <>
            <DestructiblePieces sim={sim} t={simT} />
            <StreetV008Overlays sim={sim} simT={simT} />
            {storm < 0.32 && <Flock at={[-8, 12, -32]} vt={t} kind="pigeon" n={7} />}
          </>
        )}

        {/* Engine v5.0 continuous PlanetPullOut active from Cold Open 22,000 km straight down to street level! */}
        <PlanetPullOut
          alt={camAlt}
          cam={camPos}
          far={camFar}
          vt={t}
          sky={sky}
          inner={900}
          lights={camAlt >= 4000}
          consume={coldConsumeR > 0 ? { r: coldConsumeR, kind: "storm" } : undefined}
        />
        <ColdOpenRing t={t} opacity={coldRingOp} />

        {/* Street tornado + 1,180-particle swirling dust, leaf & micro-debris swarm! */}
        {showStreetTornado && (
          <>
            <TornadoFX
              center={cx}
              coreRadius={t < T_SIM_START ? Math.max(0.9, 2.4 * tornadoFade) : rCore}
              windSpeed={t < T_SIM_START ? 22 : wSpd}
              height={fH}
              t={t}
              theme="storm"
            />
            <TornadoSwarm
              center={cx}
              coreRadius={t < T_SIM_START ? Math.max(0.9, 2.4 * tornadoFade) : rCore}
              windSpeed={t < T_SIM_START ? 24 : wSpd}
              height={fH}
              t={t}
              foliage={foliageDensity}
              heat={0}
              intensity={tornadoFade}
            />
          </>
        )}

        {!inDive && <ConnectedPovFredRig camPos={camPos} camLook={camLook} pose={fredPose} t={t} pull={storm} />}
        {!inDive && <NearMissLayer events={ACT1_NEAR_MISSES} camPos={camPos} camLook={camLook} t={t} />}

        {/* Engine v4.6-4.7 Ambient Occlusion (0.8) + block jitter (0.05) ON at street level */}
        <PostFX ao={camAlt < 1200 ? 0.8 : 0} jitter={0.05} strength={0.28} threshold={0.90} radius={0.36} />
      </ThreeCanvas>

      {/* Soft cloud-deck mist passing through 2.5-3.5 km clouds during the dive (never an opaque jump cut!) */}
      {cloudWisp > 0.01 && (
        <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, rgba(232,244,255,${cloudWisp}) 0%, rgba(165,195,220,${cloudWisp * 0.6}) 100%)`, pointerEvents: "none" }} />
      )}

      {/* Opening Title Card during L003 arrival (cleanly centered above bottom 150 px safe zone) */}
      {t >= S_LAND.start + 0.4 && t < S_EF00.start + 0.4 && (
        <div style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingBottom: 150,
          pointerEvents: "none",
          opacity: interpolate(t, [S_EF00.start - 0.5, S_EF00.start + 0.3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <Title size={66} at={S_LAND.start + 0.5}>WHAT IF A TORNADO</Title>
          <Title size={78} at={S_LAND.start + 1.0} color="#7fe9ff">NEVER STOPPED GROWING?</Title>
        </div>
      )}

      <V008Hud t={t} chapter={stageLabel} snap={snapAct1} tags={tags} gauge={gauge} />
      <V008Voice lines={ACT1_SEQ.lines} />
      <V008MusicBed volume={0.055} />

      {/* Restrained continuous tornado roar scaling smoothly EF 0.0 -> EF 2.0, cleanly ducked under narration */}
      <Sequence from={Math.round(T_SIM_START * fps)} durationInFrames={Math.max(1, Math.ceil((ACT1_DURATION - T_SIM_START) * fps))}>
        <Audio
          src={staticFile("sfx/v002_tornado_roar.mp3")}
          loop
          volume={(f) => {
            const st = f / fps;
            const k = Math.min(1, st / Math.max(1, ACT1_DURATION - T_SIM_START));
            const base = 0.045 + k * 0.135;
            return speaking(T_SIM_START + st) ? base * 0.52 : base;
          }}
        />
      </Sequence>
      <SoundBed music={[]} cues={cues} voiceActive={speaking} />
    </AbsoluteFill>
  );
};
