// AWKWARD SCALE 08 · PART 2 (Engine v4.9-5.0 Tornado Remake):
// "NEIGHBORHOOD TO DOWNTOWN — EF 2.5 TO EF 5.0" (L010..L014, ~116.1 s)
// ZERO-CUT SEAMLESS CONTINUATION:
//   - Starts at EXACT Part 1 end state: SEAM_1_2_POS/LOOK/FOV, storm=0.72, SAME shared Rapier physics bake
//     (`getStreetToDowntownScene`, simT = ACT2_START + t - T_SIM_START) so every flying car, roof tile,
//     and rubble chunk is 100% pixel-identical across the Part 1 -> Part 2 boundary!
//   - Glides smoothly up to EXACT Part 3 start (`SEAM_2_3_CAM = pullOutCam(125, { look: [0, 0, -24] })`)
//     with `consume={{ r, kind: "storm" }}` ramping smoothly to `125 * 0.22 = 27.5 m`!
//   - ConnectedPovFredRig (vertical-forearm brace on Near-Miss #3 Facade Wall + Antenna, float in climb),
//     TornadoFX + 1,180-particle TornadoSwarm, AimedCamera, PostFX (ao=0.8, jitter=0.05), zero "Act N" labels,
//     NO burned-in subtitles, cleaner ducked SFX + flat quiet music bed.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../../three/AimedCamera";
import { usePhysics } from "../../physics/Physics";
import type { V3 } from "../../physics/sim";
import { DestructiblePieces } from "../../destructible/DestructibleWorld";
import { SandboxCityBackdrop } from "../../worlds/SandboxCity";
import { PlanetPullOut } from "../../worlds/PlanetPullOut";
import { TornadoFX } from "../../three/TornadoFX";
import { NearMissLayer, nearMissBuffet, type NearMissEvent } from "../../three/NearMiss";
import type { FredPose } from "../../three/BlockyFred";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { SoundBed, type Cue } from "../../kit/SoundBed";
import { isSpeaking } from "../../lib/pacing";
import { at } from "../../lib/voice";
import {
  ACT2_SEQ,
  ACT2_START,
  SEAM_1_2_FOV,
  SEAM_1_2_LOOK,
  SEAM_1_2_POS,
  SEAM_2_3_ALT,
  SEAM_2_3_CAM,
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

export const ACT2_DURATION = ACT2_SEQ.duration;

const S_EF25 = shotOf(ACT2_SEQ.shots, "ef25_walls");
const S_EF30 = shotOf(ACT2_SEQ.shots, "ef30_buses");
const S_EF36 = shotOf(ACT2_SEQ.shots, "ef36_towers");
const S_EF42 = shotOf(ACT2_SEQ.shots, "ef42_plinths");
const S_EF50 = shotOf(ACT2_SEQ.shots, "ef50_record");

const L12 = linePlacement(ACT2_SEQ.lines, "L012");
const L14 = linePlacement(ACT2_SEQ.lines, "L014");

const FACADE_NM_AT = L12.start + at(VO_TRACKS.L012, "tumbling") + 0.45;
const ACT2_NEAR_MISSES: NearMissEvent[] = [
  { id: "nm-facade", kind: "facadeWall", at: FACADE_NM_AT, dur: 1.65, side: 1 },
];

const seg = (s: { start: number; dur: number }, val: number) => ({ start: s.start, end: s.start + s.dur, val });

// Plateau-held metrics strictly synced to spoken decimals (seamless handoff from Part 1 EF 2.0 -> Part 3 EF 5.0!)
const K_EF = buildPlateauKeys([
  seg(S_EF25, 2.5), seg(S_EF30, 3.0), seg(S_EF36, 3.6), seg(S_EF42, 4.2), seg(S_EF50, 5.0),
], 0.85);
const K_WIND = buildPlateauKeys([
  seg(S_EF25, 220), seg(S_EF30, 252), seg(S_EF36, 288), seg(S_EF42, 330), seg(S_EF50, 486),
], 0.85);
const K_WIDTH = buildPlateauKeys([
  seg(S_EF25, 115), seg(S_EF30, 210), seg(S_EF36, 420), seg(S_EF42, 850), seg(S_EF50, 2100),
], 0.85);
const K_PCORE = buildPlateauKeys([
  seg(S_EF25, 980.3), seg(S_EF30, 970.0), seg(S_EF36, 956.8), seg(S_EF42, 939.1), seg(S_EF50, 812.9),
], 0.85);
const K_RICHTER = buildPlateauKeys([
  seg(S_EF25, 3.26), seg(S_EF30, 3.78), seg(S_EF36, 4.35), seg(S_EF42, 4.94), seg(S_EF50, 5.80),
], 0.85);
const K_DMG = buildPlateauKeys([
  seg(S_EF25, 18e6), seg(S_EF30, 68e6), seg(S_EF36, 290e6), seg(S_EF42, 1.1e9), seg(S_EF50, 3.4e9),
], 0.85);

function snapAct2(t: number): TornadoMetricsSnapshot {
  const windKmh = sampleLogKeys(K_WIND, t);
  const mach = windKmh / 3.6 / 343;
  return {
    ef: sampleKeys(K_EF, t),
    windKmh,
    mach,
    widthM: sampleLogKeys(K_WIDTH, t),
    pCoreHpa: sampleKeys(K_PCORE, t),
    tempC: 22 + mach * mach * 58,
    richter: sampleKeys(K_RICHTER, t),
    damageUsd: sampleLogKeys(K_DMG, t),
    showTemp: false,
  };
}

export const V008Act2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const gt = ACT2_START + t;
  const simT = gt - T_SIM_START;

  const def = useMemo(getStreetToDowntownScene, []);
  const sim = usePhysics(def);

  const cx = useMemo(() => sharedVortexCenter(simT), [simT]);
  const rCore = sharedVortexRadius(simT);
  const wSpd = sharedVortexWind(simT);
  const fH = sharedVortexHeight(simT);

  // Linear smooth storm darkening from Part 1 end (0.72) -> full bruised storm overcast (1.0)
  const storm = sampleKeys([[0, 0.72], [S_EF36.start, 0.88], [ACT2_DURATION, 1.0]], t);
  const sky = stormSkyAt(storm);

  // Seamless climb from EXACT SEAM_1_2_POS -> EXACT SEAM_2_3_CAM (`pullOutCam(125, { look: [0, 0, -24] })`)!
  const nm = nearMissBuffet(ACT2_NEAR_MISSES, t);
  const basePos: V3 = [
    sampleKeys([[0, SEAM_1_2_POS[0]], [S_EF30.start, -12.0], [S_EF36.start, -18.0], [S_EF42.start, -12.0], [S_EF50.start, -4.0], [ACT2_DURATION, SEAM_2_3_CAM.pos[0]]], t),
    sampleKeys([[0, SEAM_1_2_POS[1]], [S_EF30.start, 24.0], [S_EF36.start, 48.0], [S_EF42.start, 76.0], [S_EF50.start, 102.0], [ACT2_DURATION, SEAM_2_3_CAM.pos[1]]], t),
    sampleKeys([[0, SEAM_1_2_POS[2]], [S_EF30.start, 56.0], [S_EF36.start, 96.0], [S_EF42.start, 148.0], [S_EF50.start, 218.0], [ACT2_DURATION, SEAM_2_3_CAM.pos[2]]], t),
  ];
  const vib = sampleKeys([[0, 0.08], [S_EF36.start, 0.22], [ACT2_DURATION - 4, 0.14], [ACT2_DURATION, 0]], t);
  const amp = vib + nm;
  const camPos: V3 = [
    basePos[0] + Math.sin(gt * 21.3) * amp * 0.7,
    basePos[1] + Math.cos(gt * 18.7) * amp * 0.5,
    basePos[2] + Math.sin(gt * 15.9) * amp * 0.35,
  ];
  const camLook: V3 = [
    sampleKeys([[0, SEAM_1_2_LOOK[0]], [S_EF36.start, cx[0] * 0.2], [ACT2_DURATION, SEAM_2_3_CAM.look[0]]], t),
    sampleKeys([[0, SEAM_1_2_LOOK[1]], [S_EF30.start, 12.0], [S_EF42.start, 8.0], [ACT2_DURATION, SEAM_2_3_CAM.look[1]]], t),
    sampleKeys([[0, SEAM_1_2_LOOK[2]], [S_EF30.start, -26.0], [S_EF42.start, -34.0], [ACT2_DURATION, SEAM_2_3_CAM.look[2]]], t),
  ];
  const camFov = sampleKeys([[0, SEAM_1_2_FOV], [ACT2_DURATION, SEAM_2_3_CAM.fov]], t);
  const camAlt = Math.max(10, camPos[1]);

  // Scouring storm footprint ramps smoothly in during EF 4.2 -> EF 5.0 to match Part 3's exact `0.22 * 125 = 27.5 m`!
  const consumeR = sampleKeys([[0, 0], [S_EF42.start, 0], [S_EF50.start, 14], [ACT2_DURATION, SEAM_2_3_ALT * 0.22]], t);

  const fredPose: FredPose = nm > 0.01 ? "brace" : "idle";
  const stageLabel =
    t < S_EF30.start ? "HOLLOW WALLS PEEL · EF 2.5" :
    t < S_EF36.start ? "BUSES LOFTED · EF 3.0" :
    t < S_EF42.start ? "DOWNTOWN TOWERS · EF 3.6" :
    t < S_EF50.start ? "BARE PLINTHS · EF 4.2" :
    "OFFICIAL CEILING · EF 5.0";

  // Strictly non-overlapping milestone tags below y = 560
  const tags = useMemo<HudTagDef[]>(() => [
    { id: "t-ef25", text: "EF 2.5 · HOLLOW WALL COLLAPSE", sub: "EXTERIOR SLABS PEEL & SHATTER PIECE-BY-PIECE", at: S_EF25.start + 1.2, until: S_EF30.start - 0.5, tone: "cyan" },
    { id: "t-ef30", text: "EF 3.0 · 12-TON BUSES LOFTED", sub: "RICHTER M 3.8 KINETIC ENERGY · $68M", at: S_EF30.start + 1.5, until: S_EF36.start - 0.5, tone: "pink" },
    { id: "t-facade", text: "NEAR-MISS · FACADE WALL & ANTENNA", sub: "DOWNTOWN TOWERS PEEL TOP-DOWN", at: FACADE_NM_AT - 0.2, until: S_EF42.start - 0.5, tone: "danger" },
    { id: "t-ef42", text: "$1 BILLION PUBLIC DAMAGE", sub: "INNER BLOCKS STRIPPED TO BARE PLINTHS", at: S_EF42.start + 7.5, until: S_EF50.start - 0.5, tone: "danger" },
    { id: "t-moore", text: "BRIDGE CREEK–MOORE (486 KM/H)", sub: "FASTEST TORNADO WIND EVER MEASURED ON EARTH", at: L14.start + at(VO_TRACKS.L014, "Bridge"), until: L14.start + at(VO_TRACKS.L014, "Joplin") - 0.5, tone: "danger" },
    { id: "t-joplin", text: "JOPLIN 2011 ($2.8B RECORD)", sub: "NOW $3.4B · BELOW TYPHOON TIP (813 hPa)", at: L14.start + at(VO_TRACKS.L014, "Joplin"), until: ACT2_DURATION - 0.4, tone: "pink" },
  ], []);

  const gauge = (tt: number): MiniGaugeDef | null => {
    if (tt >= S_EF50.start + 4 && tt < ACT2_DURATION - 0.3) {
      const sn = snapAct2(tt);
      return {
        title: "CORE PRESSURE VS. TYPHOON TIP",
        leftLabel: `CORE: ${Math.round(sn.pCoreHpa)} hPa`,
        rightLabel: "RECORD: 870 hPa",
        fill: Math.min(1, (1013 - sn.pCoreHpa) / 240),
        hot: sn.pCoreHpa < 870,
      };
    }
    return null;
  };

  const speaking = useMemo(() => isSpeaking(ACT2_SEQ.lines), []);
  const cues = useMemo<Cue[]>(() => [
    { src: "sfx/v002_wood_rip.mp3", at: S_EF25.start + 4.5, vol: 0.17, len: 3.4 },
    { src: "sfx/v002_near_miss_metal.mp3", at: Math.max(0, FACADE_NM_AT - 0.30), vol: 0.24, rate: 0.85, len: 2.0 },
    { src: "sfx/v003_structural_groan.mp3", at: S_EF42.start + 2.0, vol: 0.16, len: 3.0 },
    { src: "sfx/v001_land_huge.mp3", at: S_EF50.start + 1.5, vol: 0.18, len: 3.2 },
  ], []);

  const sunExtent = 85 + (t / ACT2_DURATION) * 95;

  if (!sim) return <AbsoluteFill style={{ background: "#1d2a3d" }} />;

  return (
    <AbsoluteFill style={{ backgroundColor: "#1d2a3d" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} dpr={1}>
        <FrameKick />
        <AimedCamera makeDefault fov={camFov} near={0.14} far={25000} position={camPos} look={camLook} />

        {/* Same SandboxCityBackdrop (sky=false) + PlanetPullOut + shared Rapier sim from Part 1! */}
        <SandboxCityBackdrop detail={false} sky={false} focus={[cx[0], 0, cx[1]]} storm={storm} sunExtent={sunExtent} />
        <DestructiblePieces sim={sim} t={simT} />
        <StreetV008Overlays sim={sim} simT={simT} />

        <PlanetPullOut
          alt={camAlt}
          cam={camPos}
          far={25000}
          vt={gt}
          sky={sky}
          inner={900}
          lights={false}
          consume={consumeR > 0 ? { r: consumeR, kind: "storm" } : undefined}
        />

        {/* Continuous funnel + 1,180-particle circling dust, foliage & architectural debris swarm */}
        <TornadoFX center={cx} coreRadius={rCore} windSpeed={wSpd} height={fH} t={gt} theme="storm" />
        <TornadoSwarm
          center={cx}
          coreRadius={rCore}
          windSpeed={wSpd}
          height={fH}
          t={gt}
          foliage={sampleKeys([[0, 0.65], [S_EF36.start, 0.25], [ACT2_DURATION, 0.08]], t)}
          heat={0}
          intensity={1}
        />

        <ConnectedPovFredRig camPos={camPos} camLook={camLook} pose={fredPose} t={gt} pull={1} />
        <NearMissLayer events={ACT2_NEAR_MISSES} camPos={camPos} camLook={camLook} t={t} />
        <PostFX ao={0.8} jitter={0.05} strength={0.28} threshold={0.90} radius={0.36} />
      </ThreeCanvas>

      <V008Hud t={t} chapter={stageLabel} snap={snapAct2} tags={tags} gauge={gauge} />
      <V008Voice lines={ACT2_SEQ.lines} />
      <V008MusicBed volume={0.055} />

      <Audio
        src={staticFile("sfx/v002_tornado_roar.mp3")}
        loop
        volume={(f) => {
          const tt = f / fps;
          const base = 0.18 + (tt / ACT2_DURATION) * 0.06;
          return speaking(tt) ? base * 0.50 : base;
        }}
      />
      <SoundBed music={[]} cues={cues} voiceActive={speaking} />
    </AbsoluteFill>
  );
};
