// AWKWARD SCALE 03 · COLD OPEN + ACT 1: "RESIDENTIAL GARAGE LAB TO INDIAN AVENUE" (L001..L008)
// 100% logical single-world progression (zero hard cuts!):
//   - Cold Open (L001..L002): High-orbit Earth Roche breakup (world_ind.json India) around 22 mm coin BH
//     -> seamless dive-rewind landing inside Fred's residential garage lab on the west lawn plot ([-19.5, 0, 5])!
//   - Act 1 (L003..L008):
//     * L003 (Paradox): Inside garage lab with detailed Spider-Man 2–inspired emitter machines (coils, dials, gauges) + 5g blast
//     * L004 (S01, 1.7 G): Twin cyan containment beams ignite 10^12 kg Hawking spark; coins, wrenches & keys lift off workbench
//     * L005 (S02, 13.6 G): Monitors, red toolboxes & shelves tear loose inside the intact garage
//     * L006 (S03, 85.1 G): Ceiling lights shatter & corrugated garage door buckles inward revealing driveway + Near-Miss #1
//     * L007 (S04, 510 G): Mass absorption beats Hawking! Garage walls & roof collapse revealing Indian Avenue + Near-Miss #2
//     * L008 (S05, 2,552 G, 1,644 C): Singularity drifts across driveway onto Main Avenue pulling autorickshaws & cars into molten ring!
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { usePhysics } from "../../physics/Physics";
import { attractorField } from "../../physics/fields";
import type { SceneDef, V3 } from "../../physics/sim";
import { DestructiblePieces } from "../../destructible/DestructibleWorld";
import { buildIndianSandboxCityPieces, IndianSandboxBackdrop } from "../../worlds/IndianSandboxCity";
import { buildLabGaragePieces, LAB_SINGULARITY, LabContainmentBeams, LabGarageFloor } from "../../worlds/LabGarage";
import { BlackHoleFX } from "../../three/BlackHoleFX";
import { VoxelExplosion } from "../../three/VoxelFX";
import { CosmicStarfield, EarthRocheBreakup } from "../../three/CosmicDestructionFX";
import { NearMissLayer, nearMissBuffet, type NearMissEvent } from "../../three/NearMiss";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { SoundBed, blipCue, boomCue, type Cue } from "../../kit/SoundBed";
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
import { V003Hud, type HudTagDef, type MiniGaugeDef } from "./Hud";
import { V003Voice } from "./VoiceTrack";

export const ACT1_DURATION = ACT1_SEQ.duration;

const S_ORBIT   = shotOf(ACT1_SEQ.shots, "cold_orbit");
const S_DIVE    = shotOf(ACT1_SEQ.shots, "cold_dive");
const S_PARADOX = shotOf(ACT1_SEQ.shots, "paradox");
const S_S01     = shotOf(ACT1_SEQ.shots, "s01_coins");
const S_S02     = shotOf(ACT1_SEQ.shots, "s02_bins");
const S_S03     = shotOf(ACT1_SEQ.shots, "s03_sign");
const S_S04     = shotOf(ACT1_SEQ.shots, "s04_lamp");
const S_S05     = shotOf(ACT1_SEQ.shots, "s05_autos");

const L3 = linePlacement(ACT1_SEQ.lines, "L003");
const L6 = linePlacement(ACT1_SEQ.lines, "L006");
const L7 = linePlacement(ACT1_SEQ.lines, "L007");

const T_CLOUD_CROSS = S_DIVE.start + S_DIVE.dur * 0.54;
const T_SIM_START = S_S01.start;
const SIM_DUR = Math.ceil(ACT1_DURATION - T_SIM_START + 2);

const HAWKING_BLAST_AT = L3.start + at(VO_TRACKS.L003, "detonate");
const STOP_SIGN_AT = L6.start + at(VO_TRACKS.L006, "whipping") + 0.12;
const LAMPPOST_AT = L7.start + at(VO_TRACKS.L007, "cartwheeling") + 0.1;

const ACT1_NEAR_MISSES: NearMissEvent[] = [
  { id: "nm-stop", kind: "stopSign", at: STOP_SIGN_AT, dur: 1.35, side: 1 },
  { id: "nm-lamp", kind: "lamppost", at: LAMPPOST_AT, dur: 1.45, side: -1 },
];

// Singularity starts dead center inside the residential garage [-16.8, 1.9, 5.0],
// then drifts out across the concrete driveway onto Main Avenue [0, 3.6, -8] as the garage collapses!
const tRel = (s: { start: number }) => Math.max(0, s.start - T_SIM_START);
const BH_X_SIM: [number, number][] = [
  [0, LAB_SINGULARITY[0]], [tRel(S_S03), LAB_SINGULARITY[0]],
  [tRel(S_S04), -11.5], [tRel(S_S05), -2.0], [SIM_DUR, 0.0],
];
const BH_Y_SIM: [number, number][] = [
  [0, 1.9], [tRel(S_S03), 2.1], [tRel(S_S04), 2.6], [tRel(S_S05), 3.4], [SIM_DUR, 4.0],
];
const BH_Z_SIM: [number, number][] = [
  [0, LAB_SINGULARITY[2]], [tRel(S_S03), 5.0],
  [tRel(S_S04), 2.5], [tRel(S_S05), -5.5], [SIM_DUR, -10.5],
];
const BH_GM_SIM: [number, number][] = [
  [0, 14], [tRel(S_S02), 140], [tRel(S_S03), 680],
  [tRel(S_S04), 3200], [tRel(S_S05), 9500], [SIM_DUR, 12500],
];

let ACT1_SCENE_CACHE: SceneDef | null = null;
function getAct1Scene(): SceneDef {
  if (!ACT1_SCENE_CACHE) {
    // Replace houseW1 + overlapping yard props on the west residential lawn plot with Fred's Garage Lab!
    const streetPieces = buildIndianSandboxCityPieces().filter((p) => {
      if (p.groupId === "houseW1" || p.groupId === "fenceW1" || p.id === "mbW1") return false;
      const [px, , pz] = p.pos;
      if (px < -11.2 && px > -26.5 && pz > -2.5 && pz < 12.5) return false;
      return true;
    });
    ACT1_SCENE_CACHE = {
      key: "v003-act1-residential-garage-v3",
      duration: SIM_DUR,
      fps: 30,
      gravity: 9.81,
      substeps: 1,
      ground: { top: 0.05, radius: 5000 },
      pieces: [...streetPieces, ...buildLabGaragePieces()],
      fields: [
        attractorField({
          id: "act1-bh",
          center: (st) => [sampleKeys(BH_X_SIM, st), sampleKeys(BH_Y_SIM, st), sampleKeys(BH_Z_SIM, st)],
          strength: (st) => sampleLogKeys(BH_GM_SIM, st),
          swirl: 0.42,
          softening: 1.3,
          maxAccel: 185,
        }),
      ],
    };
  }
  return ACT1_SCENE_CACHE;
}

const seg = (s: { start: number; dur: number }, val: number) => ({ start: s.start, end: s.start + s.dur, val });

const K_MASS = buildPlateauKeys([
  seg(S_ORBIT, 7.406e24), seg(S_DIVE, 0.005), seg(S_PARADOX, 0.005),
  seg(S_S01, 1.0e12), seg(S_S02, 8.0e12), seg(S_S03, 5.0e13),
  seg(S_S04, 3.0e14), seg(S_S05, 1.5e15),
], 0.85);

const K_DS = buildPlateauKeys([
  seg(S_ORBIT, 0.022), seg(S_DIVE, 2.97e-15), seg(S_PARADOX, 2.97e-15),
  seg(S_S01, 2.97e-15), seg(S_S02, 2.38e-14), seg(S_S03, 1.485e-13),
  seg(S_S04, 8.91e-13), seg(S_S05, 4.46e-12),
], 0.85);

const K_G = buildPlateauKeys([
  seg(S_ORBIT, 1.26e13), seg(S_DIVE, 1.0), seg(S_PARADOX, 1.0),
  seg(S_S01, 1.70), seg(S_S02, 13.6), seg(S_S03, 85.1),
  seg(S_S04, 510), seg(S_S05, 2552),
], 0.85);

const K_DMG = buildPlateauKeys([
  seg(S_ORBIT, 110e12), seg(S_DIVE, 0), seg(S_PARADOX, 0),
  seg(S_S01, 0), seg(S_S02, 4500), seg(S_S03, 48000),
  seg(S_S04, 650000), seg(S_S05, 5.2e6),
], 0.9);

const K_RICHTER = buildPlateauKeys([
  seg(S_ORBIT, 18.46), seg(S_DIVE, 0.0), seg(S_PARADOX, 0.0),
  seg(S_S01, 0.85), seg(S_S02, 1.73), seg(S_S03, 2.74),
  seg(S_S04, 3.73), seg(S_S05, 4.65),
], 0.85);

const K_TEMP = buildPlateauKeys([
  seg(S_ORBIT, 32.7e6), seg(S_DIVE, 25), seg(S_PARADOX, 25),
  seg(S_S01, 27), seg(S_S02, 41), seg(S_S03, 137),
  seg(S_S04, 587), seg(S_S05, 1644),
], 0.85);

const K_PROG = buildPlateauKeys([
  seg(S_ORBIT, 0.78), seg(S_DIVE, 0.0), seg(S_PARADOX, 0.02),
  seg(S_S01, 0.06), seg(S_S02, 0.10), seg(S_S03, 0.14),
  seg(S_S04, 0.18), seg(S_S05, 0.22),
], 0.85);

function snapAct1(t: number): BlackHoleMetricsSnapshot {
  const hawkingNote = t >= S_S01.start && t < S_S04.start
    ? (t < S_S02.start ? "HAWKING GLOW: 356 MW" : t < S_S03.start ? "HAWKING: 5.6 MW > AIR" : "HAWKING: 142 kW")
    : t >= S_S04.start && t < S_S05.start
      ? "ABSORPTION WINS (4 kW)"
      : undefined;
  return {
    massKg: sampleLogKeys(K_MASS, t),
    dsMeters: sampleLogKeys(K_DS, t),
    gPull: sampleLogKeys(K_G, t),
    gaugeLabel: t < S_S01.start && t >= S_DIVE.start + 4 ? "GARAGE LAB · 1.0 G" : "AT 2 m DISTANCE",
    damageUsd: sampleLogKeys(K_DMG, t),
    richter: sampleKeys(K_RICHTER, t),
    tempC: sampleLogKeys(K_TEMP, t),
    scaleProgress: sampleKeys(K_PROG, t),
    hawkingNote,
  };
}

export const V003Act1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const sceneDef = useMemo(() => getAct1Scene(), []);
  const sim = usePhysics(sceneDef);
  const simT = Math.max(0, t - T_SIM_START);

  const inOrbit = t < T_CLOUD_CROSS;
  const cloudVeil = Math.exp(-Math.pow((t - T_CLOUD_CROSS) / 0.85, 2));

  // Camera starts INSIDE Fred's residential garage ([-23.2, 1.78, 5.0]) looking +X through the detailed
  // Spider-Man 2 machines toward the garage door & Main Avenue, then backs out & arcs smoothly onto Main Avenue!
  const camX = sampleKeys([
    [T_CLOUD_CROSS, -23.6],
    [S_PARADOX.start, -23.1],
    [S_S02.start, -23.3],
    [S_S03.start, -23.6],
    [S_S04.start, -21.0],
    [S_S05.start, -7.5],
    [ACT1_DURATION, 0.0],
  ], t);
  const camY = sampleKeys([
    [T_CLOUD_CROSS, 1.85],
    [S_PARADOX.start, 1.78],
    [S_S03.start, 1.85],
    [S_S04.start, 2.55],
    [S_S05.start, 3.6],
    [ACT1_DURATION, 4.8],
  ], t);
  const camZ = sampleKeys([
    [T_CLOUD_CROSS, 5.0],
    [S_PARADOX.start, 5.0],
    [S_S03.start, 5.2],
    [S_S04.start, 11.5],
    [S_S05.start, 22.0],
    [ACT1_DURATION, 29.0],
  ], t);

  const buffet = nearMissBuffet(ACT1_NEAR_MISSES, t);
  const camPos: V3 = [
    camX + Math.sin(t * 42) * buffet,
    camY + Math.cos(t * 1.9) * 0.03,
    camZ + Math.sin(t * 0.9) * 0.12,
  ];
  const bhPos: V3 = [sampleKeys(BH_X_SIM, simT), sampleKeys(BH_Y_SIM, simT), sampleKeys(BH_Z_SIM, simT)];
  const camLook: V3 = [bhPos[0] + (t < S_S04.start ? 2.5 : 0), Math.max(1.6, bhPos[1]), bhPos[2] - (t >= S_S04.start ? 4 : 0)];

  const bhRadius = sampleKeys([
    [S_S01.start, 0.18],
    [S_S02.start, 0.28],
    [S_S03.start, 0.44],
    [S_S04.start, 0.68],
    [S_S05.start, 1.08],
    [ACT1_DURATION, 1.4],
  ], t);

  const sNow = snapAct1(t);
  const hawkingStr = sampleKeys([[S_S01.start, 1.0], [S_S03.start, 0.65], [S_S04.start + 1.5, 0.12], [S_S05.start, 0.0]], t);
  const diskStr = sampleKeys([[S_S01.start, 0.24], [S_S03.start, 0.58], [S_S04.start, 0.88], [S_S05.start, 1.0]], t);
  const beamStr = sampleKeys([[S_PARADOX.start, 0.4], [S_S01.start, 1.0], [S_S02.start + 6, 0.85], [S_S03.start + 4, 0.0]], t);
  const storminess = sampleKeys([[S_S01.start, 0.0], [S_S03.start, 0.22], [S_S05.start, 0.56]], t);

  const tags: HudTagDef[] = [
    { id: "t-coin-cold", text: "22 mm = 1 INDIAN ₹1 COIN", sub: "1.24 EARTH MASSES · ROCHE BREAKUP", at: S_ORBIT.start + 1.2, until: S_ORBIT.start + S_ORBIT.dur - 0.5, tone: "danger" },
    { id: "t-5g", text: "5 g COIN MASS = 107 kt BLAST", sub: "7.1 HIROSHIMAS IN 10⁻²³ s", at: HAWKING_BLAST_AT - 0.3, until: S_PARADOX.start + S_PARADOX.dur - 0.4, tone: "pink" },
    { id: "t-hawk", text: "HAWKING GLOW: 356 MW", sub: "MAGNETIC CONTAINMENT ACTIVE", at: S_S01.start + 4, until: S_S02.start + 4, tone: "cyan" },
    { id: "t-cross", text: "MASS ABSORPTION WINS!", sub: "GARAGE COLLAPSES · > 1.03×10¹⁴ kg", at: S_S04.start + 2.5, until: S_S04.start + S_S04.dur - 0.3, tone: "danger" },
    { id: "t-steel", text: "MOLTEN STEEL (1,500 °C)", sub: "AUTOS & CARS SHATTER INTO PLASMA RING", at: S_S05.start + 3.0, until: ACT1_DURATION - 0.5, tone: "danger" },
  ];

  const gauge = (tt: number): MiniGaugeDef | null => {
    if (tt >= S_S01.start && tt < S_S05.start) {
      const f = sampleKeys([[S_S01.start, 0.12], [S_S03.start, 0.48], [S_S04.start + 1.5, 0.92]], tt);
      return {
        title: "HAWKING VS MASS ABSORPTION",
        leftLabel: f < 0.5 ? "HAWKING DOMINATES" : "ABSORPTION WINS",
        rightLabel: f < 0.5 ? "EVAPORATING" : "RUNAWAY GROWTH",
        fill: f,
        hot: f >= 0.5,
      };
    }
    return null;
  };

  const speaking = isSpeaking(ACT1_SEQ.lines);
  const cues: Cue[] = [
    blipCue(S_S01.start + 0.5),
    { ...boomCue(HAWKING_BLAST_AT), vol: 0.58 },
    { at: STOP_SIGN_AT - 0.35, src: "sfx/v002_near_miss_metal.mp3", vol: 0.48, len: 1.5 },
    { at: LAMPPOST_AT - 0.35, src: "sfx/v002_near_miss_metal.mp3", vol: 0.52, len: 1.6 },
    blipCue(S_S04.start + 2.5),
    blipCue(S_S05.start + 2.5),
  ];

  const chapter = t < S_S04.start ? "ACT 1 · GARAGE LAB" : "ACT 1 · INDIAN AVENUE";

  return (
    <AbsoluteFill style={{ background: inOrbit ? "#030814" : "#89c2ea" }}>
      <ThreeCanvas width={width} height={height} shadows dpr={1}>
        <FrameKick />
        {inOrbit ? (
          <>
            <color attach="background" args={["#030814"]} />
            <PerspectiveCamera makeDefault position={[0, 5.2, 22 - Math.max(0, t - S_DIVE.start) * 1.4]} fov={54} near={0.1} far={600} onUpdate={(c) => c.lookAt(0, 0.4, 0)} />
            <ambientLight intensity={0.45} />
            <directionalLight position={[18, 22, 16]} intensity={1.35} />
            <CosmicStarfield radius={150} count={2400} seed="a1cs" />
            <EarthRocheBreakup earthPos={[-6.2, 0, 0]} bhPos={[5.6, 0.4, 0]} earthRadius={4.2} bhRadius={1.35} t={t} disruption={0.45} />
          </>
        ) : (
          <>
            <PerspectiveCamera makeDefault position={camPos} fov={58} near={0.1} far={4500} onUpdate={(c) => c.lookAt(...camLook)} />
            <IndianSandboxBackdrop storm={storminess} />
            <LabGarageFloor />
            {sim && <DestructiblePieces sim={sim} t={simT} />}

            <LabContainmentBeams t={t} strength={beamStr} target={LAB_SINGULARITY} />

            {t >= HAWKING_BLAST_AT && t < HAWKING_BLAST_AT + 4.2 && (
              <VoxelExplosion origin={[LAB_SINGULARITY[0], 0.35, LAB_SINGULARITY[2]]} k={t - HAWKING_BLAST_AT} life={3.9} scale={0.58} palette="hawking" seed="a1hx" />
            )}

            {t >= S_S01.start - 0.5 && (
              <BlackHoleFX
                position={bhPos}
                radius={bhRadius}
                t={t}
                tempC={sNow.tempC}
                hawkingStrength={hawkingStr}
                diskStrength={diskStr}
                lensingStrength={0.6 + diskStr * 0.35}
                jetStrength={0}
                seed="a1bh"
              />
            )}

            <NearMissLayer events={ACT1_NEAR_MISSES} camPos={camPos} camLook={camLook} t={t} />
          </>
        )}
        <PostFX strength={0.68} radius={0.44} threshold={0.76} />
      </ThreeCanvas>

      {cloudVeil > 0.01 && (
        <AbsoluteFill style={{ background: `rgba(225,240,255,${Math.min(1, cloudVeil * 1.15).toFixed(3)})`, pointerEvents: "none" }} />
      )}

      <V003Hud t={t} chapter={chapter} snap={snapAct1} lines={ACT1_SEQ.lines} tags={tags} gauge={gauge} />

      <V003Voice lines={ACT1_SEQ.lines} />
      <SoundBed
        music={[{ from: 0, to: ACT1_DURATION, src: "music/v001_earth.mp3", vol: 0.6 }]}
        musicVol={0.18}
        voiceActive={speaking}
        cues={cues}
      />
      <Sequence from={Math.round(S_S01.start * fps)} durationInFrames={Math.ceil((ACT1_DURATION - S_S01.start) * fps)} layout="none">
        <Audio src={staticFile("sfx/v003_gravity_hum.mp3")} loop volume={(f) => (speaking((f / fps) + S_S01.start) ? 0.11 : 0.19)} />
      </Sequence>
      <Sequence from={Math.round(S_S01.start * fps)} durationInFrames={Math.ceil((S_S04.start - S_S01.start) * fps)} layout="none">
        <Audio src={staticFile("sfx/v003_hawking_crackle.mp3")} loop volume={0.14} />
      </Sequence>
    </AbsoluteFill>
  );
};
