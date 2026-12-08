// AWKWARD SCALE 07 · PART 1 (Engine v4.9-5.0 Black Hole Remake):
// "COLD OPEN + FRED'S DETAILED GARAGE LAB TO INDIAN AVENUE" (L001..L008)
// Upgrades over v003:
//   - Engine v4.9 full detailing ON (LabDetail: almirah, shelves, whiteboard, matka, tool chest, floor cables;
//     CityDetail Indian flavour: chai cart, fruit cart, paan kiosk, Hindi boards, scooters, cows, bunting, wires, walkers, crows)
//   - Engine v4.6-4.7 Ambient Occlusion (ao=0.8) + block colour jitter (0.05) ON by default
//   - AimedCamera everywhere (zero shuttering across render tabs)
//   - ConnectedPovFredRig (full connected blocky torso + vertical-forearm defensive brace)
//   - NO burned-in subtitles (.srt exported instead), zero "Act N" labels
//   - Cleaner, toned-down SFX ducked beneath voice + steady quiet flattened music bed (no pumping)
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../../three/AimedCamera";
import { usePhysics } from "../../physics/Physics";
import { attractorField } from "../../physics/fields";
import type { SceneDef, V3 } from "../../physics/sim";
import { DestructiblePieces } from "../../destructible/DestructibleWorld";
import { buildIndianSandboxCityPieces, IndianSandboxBackdrop } from "../../worlds/IndianSandboxCity";
import { LAB_SINGULARITY, LabContainmentBeams } from "../../worlds/LabGarage";
import { buildLabV007Pieces, LabStartupAnim, LabV007Details } from "./LabV007";
import { BlackHoleFX } from "../../three/BlackHoleFX";
import type { FredPose } from "../../three/BlockyFred";
import { ThermalMeltCubes, VoxelExplosion } from "../../three/VoxelFX";
import { CosmicStarfield, EarthSurfaceDevour } from "../../three/CosmicDestructionFX";
import { NearMissLayer, nearMissBuffet, type NearMissEvent } from "../../three/NearMiss";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { SoundBed, type Cue } from "../../kit/SoundBed";
import { isSpeaking } from "../../lib/pacing";
import { at } from "../../lib/voice";
import {
  ACT1_SEQ,
  VO_TRACKS,
  buildPlateauKeys,
  linePlacement,
  sampleKeys,
  sampleLogKeys,
  shotOf,
  type BlackHoleMetricsSnapshot,
} from "./data";
import { V007Hud, type HudTagDef, type MiniGaugeDef } from "./Hud";
import { V007MusicBed, V007Voice } from "./VoiceTrack";
import { ConnectedPovFredRig } from "./FredPov";

export const ACT1_DURATION = ACT1_SEQ.duration;

const S_COLD_ORB = shotOf(ACT1_SEQ.shots, "cold_orbit");
const S_COLD_DIVE = shotOf(ACT1_SEQ.shots, "cold_dive");
const S_COLD = { start: S_COLD_ORB.start, dur: S_COLD_ORB.dur + S_COLD_DIVE.dur * 0.45 };
const S_PARADOX_START = S_COLD.start + S_COLD.dur;
const S_PARADOX = { start: S_PARADOX_START, dur: (shotOf(ACT1_SEQ.shots, "paradox").start + shotOf(ACT1_SEQ.shots, "paradox").dur) - S_PARADOX_START };
const S_S01 = shotOf(ACT1_SEQ.shots, "s01_coins");
const S_S02 = shotOf(ACT1_SEQ.shots, "s02_bins");
const S_S03 = shotOf(ACT1_SEQ.shots, "s03_sign");
const S_S04 = shotOf(ACT1_SEQ.shots, "s04_lamp");
const S_S05 = shotOf(ACT1_SEQ.shots, "s05_autos");

const DIVE_END = S_PARADOX_START;

const L06 = linePlacement(ACT1_SEQ.lines, "L006");
const L07 = linePlacement(ACT1_SEQ.lines, "L007");
const STOP_SIGN_AT = L06.start + at(VO_TRACKS.L006, "whipping");
const LAMPPOST_AT = L07.start + at(VO_TRACKS.L007, "streetlamp");

const ACT1_NEAR_MISSES: NearMissEvent[] = [
  { id: "nm-stop", kind: "stopSign", at: STOP_SIGN_AT, dur: 1.55, side: 1 },
  { id: "nm-lamp", kind: "lamppost", at: LAMPPOST_AT, dur: 1.45, side: -1 },
];

const seg = (s: { start: number; dur: number }, val: number) => ({ start: s.start, end: s.start + s.dur, val });

// Theatrical Garage Ignition sequence timestamps (between DIVE_END and S_S01.start):
const T_BTN_TAP = DIVE_END + 4.8;
const T_PWR_START = DIVE_END + 6.0;
const T_BEAMS_FIRE = DIVE_END + 14.5;
const T_BEAMS_HIT = DIVE_END + 18.2;
const T_BH_BIRTH = DIVE_END + 22.0;
const T_ALARM_ON = S_S01.start - 1.4;

const K_MASS = buildPlateauKeys([
  seg(S_COLD, 7.406e24), seg(S_PARADOX, 0.005),
  seg(S_S01, 1e12), seg(S_S02, 8e12), seg(S_S03, 5e13), seg(S_S04, 3e14), seg(S_S05, 1.5e15),
], 0.85);
const K_DS = buildPlateauKeys([
  seg(S_COLD, 0.022), seg(S_PARADOX, 1e-29),
  seg(S_S01, 2.97e-15), seg(S_S02, 2.38e-14), seg(S_S03, 1.485e-13), seg(S_S04, 8.91e-13), seg(S_S05, 4.46e-12),
], 0.85);
const K_G = buildPlateauKeys([
  seg(S_COLD, 1.26e13), seg(S_PARADOX, 1.0),
  seg(S_S01, 1.7), seg(S_S02, 13.6), seg(S_S03, 85.1), seg(S_S04, 510), seg(S_S05, 2552),
], 0.85);
const K_DMG = buildPlateauKeys([
  seg(S_COLD, 110e12), seg(S_PARADOX, 0),
  seg(S_S01, 0), seg(S_S02, 4500), seg(S_S03, 48000), seg(S_S04, 1.2e6), seg(S_S05, 18e6),
], 0.85);
const K_RICHTER = buildPlateauKeys([
  seg(S_COLD, 18.6), seg(S_PARADOX, 0),
  seg(S_S01, 0.85), seg(S_S02, 1.7), seg(S_S03, 2.8), seg(S_S04, 3.8), seg(S_S05, 4.8),
], 0.85);
const K_TEMP = buildPlateauKeys([
  seg(S_COLD, 32.7e6), seg(S_PARADOX, 26),
  seg(S_S01, 27), seg(S_S02, 34), seg(S_S03, 115), seg(S_S04, 482), seg(S_S05, 1644),
], 0.85);
const K_PROG = buildPlateauKeys([
  seg(S_COLD, 0.78), seg(S_PARADOX, 0.01),
  seg(S_S01, 0.04), seg(S_S02, 0.08), seg(S_S03, 0.13), seg(S_S04, 0.18), seg(S_S05, 0.24),
], 0.85);

function snapAct1(t: number): BlackHoleMetricsSnapshot {
  const hawkingNote =
    t < T_PWR_START ? "LAB STANDBY · READY TO IGNITE" :
    t < T_BH_BIRTH ? "CONTAINMENT COILS CHARGING..." :
    t < T_ALARM_ON ? "SINGULARITY BORN · 5 g = 107 kt FLASH" :
    t < S_S04.start ? "CONTAINMENT FAILING · HAWKING 356 MW" :
    t < S_S05.start ? "CROSSOVER: ABSORPTION WINS!" :
    "MOLTEN IRON ACCRETION RING";
  return {
    massKg: sampleLogKeys(K_MASS, t),
    dsMeters: sampleLogKeys(K_DS, t),
    gPull: sampleLogKeys(K_G, t),
    gaugeLabel: t < S_COLD.start + S_COLD.dur ? "22 mm COIN HORIZON" : "AT 2 m LAB / STREET",
    damageUsd: sampleLogKeys(K_DMG, t),
    richter: sampleKeys(K_RICHTER, t),
    tempC: sampleLogKeys(K_TEMP, t),
    scaleProgress: sampleKeys(K_PROG, t),
    hawkingNote,
  };
}

const GARAGE_BH_X = LAB_SINGULARITY[0];
const GARAGE_BH_Y = LAB_SINGULARITY[1];
const GARAGE_BH_Z = LAB_SINGULARITY[2];

function bhPosAt(t: number): V3 {
  const x = sampleKeys([
    [0, GARAGE_BH_X], [S_S04.start + 6, GARAGE_BH_X], [S_S05.start + 4, -8.0], [S_S05.start + 13, 0.0], [ACT1_DURATION, 0.0],
  ], t);
  const y = sampleKeys([
    [0, GARAGE_BH_Y], [S_S04.start + 6, GARAGE_BH_Y], [S_S05.start + 10, 3.2], [ACT1_DURATION, 3.6],
  ], t);
  const z = sampleKeys([
    [0, GARAGE_BH_Z], [S_S04.start + 6, GARAGE_BH_Z], [S_S05.start + 4, -2.0], [S_S05.start + 13, -12.0], [ACT1_DURATION, -16.0],
  ], t);
  return [x, y, z];
}

function consumeRadiusAct1(t: number): number {
  return sampleKeys([
    [0, 1.35], [S_S01.start, 1.45], [S_S03.start, 1.95], [S_S04.start, 2.85], [S_S05.start, 3.8], [ACT1_DURATION, 4.5],
  ], t);
}

function buildAct1Scene(): SceneDef {
  const cityPieces = buildIndianSandboxCityPieces().filter((p) => p.groupId !== "houseW1");
  const labPieces = buildLabV007Pieces();
  const pieces = [...labPieces, ...cityPieces];

  return {
    key: "v007-act1-lab-v3",
    duration: ACT1_DURATION,
    fps: 30,
    pieces,
    fields: [
      attractorField({
        center: bhPosAt,
        strength: (t) =>
          t < S_S01.start
            ? 0
            : sampleLogKeys([
                [0, 0.01], [S_S01.start, 6], [S_S01.start + 5, 160],
                [S_S02.start, 680], [S_S03.start, 2800], [S_S04.start, 14000],
                [S_S05.start, 32000], [ACT1_DURATION, 52000],
              ], t),
        softening: 1.4,
        swirl: 0.14,
      }),
    ],
  };
}

export const V007Act1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const scene = useMemo(buildAct1Scene, []);
  const sim = usePhysics(scene);

  const inCold = t < DIVE_END;
  const diveFlash = Math.exp(-Math.pow((t - (DIVE_END - 0.15)) / 0.55, 2));

  const camX = sampleKeys([
    [0, -23.0], [S_PARADOX.start, -23.0], [S_S01.start, -22.8], [S_S02.start, -22.6],
    [S_S03.start, -22.0], [S_S04.start, -20.5], [S_S04.start + 9, -12.5],
    [S_S05.start + 4, -5.0], [ACT1_DURATION, -2.0],
  ], t);
  const camY = sampleKeys([
    [0, 1.9], [S_PARADOX.start, 1.9], [S_S01.start, 1.85], [S_S03.start, 2.05],
    [S_S04.start, 2.6], [S_S04.start + 9, 4.8], [S_S05.start + 5, 7.2], [ACT1_DURATION, 9.5],
  ], t);
  const camZ = sampleKeys([
    [0, 5.0], [S_PARADOX.start, 5.0], [S_S01.start, 5.0], [S_S02.start, 5.2],
    [S_S03.start, 5.8], [S_S04.start, 7.5], [S_S04.start + 9, 15.5],
    [S_S05.start + 5, 20.5], [ACT1_DURATION, 22.0],
  ], t);

  const bhPos = bhPosAt(t);
  const buffet = nearMissBuffet(ACT1_NEAR_MISSES, t);
  const lookDownBias = Math.exp(-Math.pow((t - (S_S01.start + 2.5)) / 2.2, 2)) * 1.1;
  const camPos: V3 = [camX + Math.sin(t * 42) * buffet, camY + Math.cos(t * 38) * buffet * 0.6, camZ];
  const camLook: V3 = [bhPos[0], bhPos[1] - lookDownBias, bhPos[2]];

  const coldCamPos: V3 = [
    Math.sin(t * 0.22) * 2.2,
    5.2 - Math.max(0, t - (DIVE_END - 2.6)) * 1.4,
    21.5 - Math.max(0, t - (DIVE_END - 2.6)) * 5.2,
  ];
  const coldCamLook: V3 = [0, 0.2, 0];

  const fredPose: FredPose =
    buffet > 0.01 ? "brace" :
    t < T_BTN_TAP ? "checkWatch" :
    t < T_BTN_TAP + 5.2 ? "reach" :
    t >= S_S01.start + 1.5 && t < S_S01.start + 5.5 ? "lookDown" :
    "idle";

  const storm = sampleKeys([[0, 0], [S_S03.start, 0.12], [S_S04.start, 0.42], [S_S05.start, 0.72], [ACT1_DURATION, 0.92]], t);
  const night = sampleKeys([[0, 0], [S_S04.start, 0.04], [S_S05.start, 0.14], [ACT1_DURATION, 0.28]], t);
  const heat = sampleKeys([[0, 0], [S_S04.start, 0.02], [S_S05.start, 0.12], [ACT1_DURATION, 0.28]], t);
  const groundHeat = sampleKeys([[0, 0], [S_S04.start, 0], [S_S05.start, 0.1], [ACT1_DURATION, 0.22]], t);

  // Physics-coupled emitter integrity: the instant either emitter tower or nozzle breaks loose in Rapier,
  // cut off LabContainmentBeams (capacitor bars, nozzle glow, beams, alarm beacons) so NOTHING ever floats in mid-air!
  const emitterBreakT = useMemo(() => {
    if (!sim?.pieces) return S_S04.start;
    let earliest = Infinity;
    for (const bp of sim.pieces) {
      if ((bp.def.id === "emN:tower" || bp.def.id === "emS:tower" || bp.def.id === "emN:nozzle" || bp.def.id === "emS:nozzle") && bp.breakFrame >= 0) {
        earliest = Math.min(earliest, bp.breakFrame / sim.fps);
      }
    }
    return Number.isFinite(earliest) ? earliest : S_S04.start;
  }, [sim]);
  const emittersIntact = t < emitterBreakT;

  const powerUp = emittersIntact ? sampleKeys([
    [0, 0], [T_PWR_START, 0], [T_BEAMS_FIRE, 1.0], [S_S04.start, 1.0], [S_S04.start + 0.5, 0], [ACT1_DURATION, 0],
  ], t) : 0;
  const beamExtend = emittersIntact ? sampleKeys([
    [0, 0], [T_BEAMS_FIRE, 0], [T_BEAMS_HIT, 1.0], [S_S04.start, 1.0], [S_S04.start + 0.5, 0], [ACT1_DURATION, 0],
  ], t) : 0;
  const beamPower = emittersIntact ? sampleKeys([
    [0, 0], [T_BEAMS_FIRE, 0], [T_BEAMS_FIRE + 0.6, 0.95], [S_S03.start + 6, 1.15], [S_S04.start, 0], [ACT1_DURATION, 0],
  ], t) : 0;
  const birthSpark = sampleKeys([
    [0, 0], [T_BEAMS_HIT - 0.3, 0], [T_BEAMS_HIT + 1.8, 1.0], [T_BH_BIRTH + 3.0, 0.35], [S_S01.start + 1.5, 0], [ACT1_DURATION, 0],
  ], t);
  const alarmStr = emittersIntact ? sampleKeys([
    [0, 0], [T_ALARM_ON, 0], [T_ALARM_ON + 0.4, 1.0], [S_S04.start, 1.0], [S_S04.start + 0.5, 0], [ACT1_DURATION, 0],
  ], t) : 0;

  const bhRadius = sampleKeys([
    [0, 0.01], [T_BH_BIRTH, 0.02], [S_S01.start, 0.18], [S_S02.start, 0.28], [S_S03.start, 0.42],
    [S_S04.start, 0.68], [S_S05.start, 1.15], [ACT1_DURATION, 1.65],
  ], t);
  const hawkingStr = sampleKeys([[0, 0], [T_BH_BIRTH, 0], [S_S01.start, 1], [S_S04.start, 0.85], [S_S05.start, 0.05], [ACT1_DURATION, 0]], t);
  const diskStr = sampleKeys([[0, 0], [T_BH_BIRTH, 0], [T_BH_BIRTH + 4, 0.18], [S_S01.start, 0.34], [S_S03.start, 0.66], [S_S04.start, 0.92], [ACT1_DURATION, 1]], t);

  const hawkingBlastK = Math.max(0, t - (T_BH_BIRTH + 2.2));
  const overloadBlastK = Math.max(0, t - (S_S04.start + 1.0));

  const sNow = snapAct1(t);

  // Non-overlapping milestone tags strictly below y = 560
  const tags: HudTagDef[] = [
    { id: "t-init", text: "MAGNETIC CONTAINMENT INITIALIZING", sub: "TWIN COILS CHARGING · CONSOLE IGNITION ACTIVE", at: T_PWR_START, until: T_BEAMS_HIT + 0.4, tone: "cyan" },
    { id: "t-5g", text: "5 g COIN = 107 kt BLAST", sub: "7.1 HIROSHIMAS IN 10⁻²³ SECONDS (HAWKING FLASH)", at: T_BH_BIRTH + 0.6, until: T_ALARM_ON - 0.5, tone: "pink" },
    { id: "t-alarm", text: "CONTAINMENT FAILURE · RUNAWAY SINGULARITY", sub: "HAWKING 356 MW · GRAVITY PULL RISING PAST 1.7 G", at: T_ALARM_ON, until: S_S03.start - 0.5, tone: "danger" },
    { id: "t-cross", text: "CROSSOVER: ABSORPTION WINS", sub: "1.03×10¹⁴ kg · GARAGE CONTAINMENT COLLAPSES", at: S_S04.start + 1.0, until: S_S05.start - 0.5, tone: "danger" },
    { id: "t-iron", text: "1,644 °C > MOLTEN IRON", sub: "AUTORICKSHAWS & BUSES ORBIT MAIN AVENUE", at: S_S05.start + 2.0, until: ACT1_DURATION - 0.4, tone: "danger" },
  ];

  const gauge = (tt: number): MiniGaugeDef | null => {
    if (tt < S_S01.start || tt > S_S05.start + 2) return null;
    const fill = sampleKeys([[S_S01.start, 0.14], [S_S02.start, 0.30], [S_S03.start, 0.48], [S_S04.start + 2, 0.88], [S_S05.start, 1.0]], tt);
    return {
      title: "HAWKING EVAPORATION VS MASS ABSORPTION",
      leftLabel: "HAWKING WINS",
      rightLabel: "ABSORPTION WINS",
      fill,
      hot: tt >= S_S04.start,
    };
  };

  const stageLabel =
    inCold ? "EARTH BREAKUP · 22 mm HORIZON" :
    t < T_ALARM_ON ? "FRED'S GARAGE LAB · EXPERIMENT STARTUP" :
    t < S_S04.start + 4 ? "CONTAINMENT BREACH · FRED'S GARAGE" :
    "INDIAN AVENUE · 1,644 °C";

  // Toned-down, cleaner SFX ducked cleanly beneath narration + crisp whooshes on near-misses
  const speaking = isSpeaking(ACT1_SEQ.lines);
  const cues: Cue[] = [
    { at: DIVE_END - 2.2, src: "sfx/v005_rewind.mp3", vol: 0.14, len: 2.2 },
    { at: T_BTN_TAP, src: "sfx/v003_power_up.mp3", vol: 0.18, len: 3.6 },
    { at: T_BH_BIRTH + 1.5, src: "sfx/v003_hawking_crackle.mp3", vol: 0.14, len: 2.4 },
    { at: T_ALARM_ON, src: "sfx/v003_lab_alarm.mp3", vol: 0.16, len: 3.0 },
    { at: STOP_SIGN_AT - 0.25, src: "sfx/v005_near_whoosh.mp3", vol: 0.20, len: 1.2 },
    { at: S_S04.start + 0.9, src: "sfx/v003_structural_groan.mp3", vol: 0.18, len: 3.2 },
    { at: LAMPPOST_AT - 0.25, src: "sfx/v005_near_whoosh.mp3", vol: 0.20, len: 1.2 },
  ];

  return (
    <AbsoluteFill style={{ background: inCold ? "#030814" : "#3a87d6" }}>
      <ThreeCanvas width={width} height={height} shadows dpr={1}>
        <FrameKick />
        {inCold ? (
          <>
            <color attach="background" args={["#030814"]} />
            <AimedCamera makeDefault position={coldCamPos} look={coldCamLook} fov={52} near={0.2} far={600} />
            <ambientLight intensity={0.45} />
            <directionalLight position={[18, 22, 16]} intensity={1.35} />
            <CosmicStarfield radius={140} count={2400} seed="co1" />
            <EarthSurfaceDevour
              center={[0, 0, 0]}
              earthRadius={6.2}
              bhRadius={1.45}
              t={t}
              consumption={0.55 + Math.min(0.2, t * 0.008)}
              tempC={32_700_000}
              seed="co-dev"
            />
          </>
        ) : (
          <>
            <AimedCamera makeDefault position={camPos} look={camLook} fov={56} near={0.12} far={1800} />
            {/* Engine v4.9 detail ON by default: full Indian street life + garage interior detail */}
            <IndianSandboxBackdrop storm={storm} night={night} groundHeat={groundHeat} focus={[bhPos[0], 0, bhPos[2]]} />
            <LabV007Details propsIntact={t < S_S02.start} wallsIntact={emittersIntact} />
            <LabStartupAnim t={t} powerUp={powerUp} alarm={alarmStr} emittersIntact={emittersIntact} consoleIntact={t < S_S03.start} />

            {t < S_S04.start + 5 && (
              <pointLight position={[GARAGE_BH_X, 4.1, GARAGE_BH_Z + 1.5]} color="#fff1d0" intensity={18} distance={18} decay={2} />
            )}
            <pointLight
              position={bhPos}
              color={t < S_S04.start ? "#7fe9ff" : "#ff8c24"}
              intensity={t < S_S01.start ? 4 : 18 + heat * 45}
              distance={65}
              decay={2}
            />

            <LabContainmentBeams
              strength={beamPower}
              powerUp={powerUp}
              beamExtend={beamExtend}
              birthSpark={birthSpark}
              alarm={alarmStr}
              t={t}
            />
            {sim && (
              <DestructiblePieces
                sim={sim}
                t={t}
                heat={heat}
                heatOrigin={bhPos}
                heatRadius={46}
                consumeOriginAt={bhPosAt}
                consumeRadiusAt={consumeRadiusAct1}
              />
            )}

            <ConnectedPovFredRig camPos={camPos} camLook={camLook} pose={fredPose} t={t} pull={storm} />

            {hawkingBlastK > 0 && hawkingBlastK < 3.6 && (
              <VoxelExplosion origin={[GARAGE_BH_X, GARAGE_BH_Y, GARAGE_BH_Z]} k={hawkingBlastK} scale={0.58} life={3.2} palette="hawking" seed="hx5g" />
            )}

            {overloadBlastK > 0 && overloadBlastK < 4.2 && (
              <VoxelExplosion origin={[GARAGE_BH_X, GARAGE_BH_Y + 0.5, GARAGE_BH_Z]} k={overloadBlastK} scale={1.85} life={3.8} palette="fire" seed="ovl1" />
            )}

            {heat > 0.14 && (
              <ThermalMeltCubes origin={[0, 1.0, -14]} bhPos={bhPos} t={t} intensity={heat * 0.9} spreadRadius={24} maxHeight={12} count={360} seed="tmc1" />
            )}

            {t >= T_BH_BIRTH && (
              <BlackHoleFX
                position={bhPos}
                radius={bhRadius}
                t={t}
                tempC={sNow.tempC}
                hawkingStrength={hawkingStr}
                diskStrength={diskStr}
                lensingStrength={Math.min(0.85, (t - T_BH_BIRTH) / 6)}
                jetStrength={t > S_S04.start ? Math.min(0.6, (t - S_S04.start) / 30) : 0}
                seed="a1bh"
              />
            )}

            <NearMissLayer events={ACT1_NEAR_MISSES} camPos={camPos} camLook={camLook} t={t} />
          </>
        )}
        {/* Engine v4.6-4.7 defaults ON for street/lab (ao=0.8, jitter=0.05) */}
        <PostFX ao={inCold ? 0 : 0.8} strength={inCold ? 0.95 : 0.65 + heat * 0.30} />
      </ThreeCanvas>

      {diveFlash > 0.02 && (
        <AbsoluteFill style={{ background: `rgba(210, 238, 255, ${Math.min(0.92, diveFlash)})`, pointerEvents: "none" }} />
      )}

      <V007Hud t={t} chapter={stageLabel} snap={snapAct1} tags={tags} gauge={gauge} />
      <V007Voice lines={ACT1_SEQ.lines} />
      <V007MusicBed volume={0.06} />

      {/* Restrained ambient drones, cleanly ducked beneath narration */}
      <Sequence from={Math.round(DIVE_END * fps)} durationInFrames={Math.max(1, Math.round((S_S04.start - DIVE_END + 3) * fps))}>
        <Audio src={staticFile("sfx/v003_lab_hum.mp3")} loop volume={(f) => (speaking((f + Math.round(DIVE_END * fps)) / fps) ? 0.035 : 0.075)} />
      </Sequence>
      <Audio
        src={staticFile("sfx/v003_gravity_hum.mp3")}
        loop
        volume={(f) => {
          const sec = f / fps;
          const base = sec < DIVE_END ? 0.09 : sec < S_S04.start ? 0.025 : 0.09;
          return speaking(sec) ? base * 0.55 : base;
        }}
      />
      <SoundBed music={[]} cues={cues} voiceActive={speaking} />
    </AbsoluteFill>
  );
};
