// AWKWARD SCALE 07 · PART 2 (Engine v4.9-5.0 Black Hole Remake):
// "DOWNTOWN THERMAL FURNACE & BEDROCK FRACTURE" (L009..L013)
// Seamless zero-cut continuation from Part 1 -> Part 3's PlanetPullOut:
//   - Starts at Part 1 end: camPos=[-2, 9.5, 22], camLook=[0, 3.6, -16], bhPos=[0, 3.6, -16], bhRadius=1.65.
//   - Glides smoothly to EXACT Part 3 start (`pullOutCam(32, { look: [0, 0, -16] })`):
//     camPos=[0, 32, 64.12], camLook=[0, 0, -16], fov=55, consume.r = 7.04 m (0.22 * 32 m)!
//   - PlanetPullOut is already active behind IndianSandboxBackdrop (`sky={false}`) so the sprawling Indian metropolis,
//     eerie sky (`lerpSky(noon -> eerie)`), and void rim carry continuously into Part 3 with zero cuts!
//   - Every house roof/wall/tower facade triggers DestructibleWorld's 16-chunk rubble + glass shatter on break.
//   - AimedCamera, PostFX (ao=0.8, jitter=0.05), ConnectedPovFredRig, zero burned-in subtitles, toned-down SFX.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../../three/AimedCamera";
import { usePhysics } from "../../physics/Physics";
import { attractorField } from "../../physics/fields";
import type { SceneDef, V3 } from "../../physics/sim";
import { DestructiblePieces } from "../../destructible/DestructibleWorld";
import { buildIndianSandboxCityPieces, IndianSandboxBackdrop } from "../../worlds/IndianSandboxCity";
import { lerpSky, PlanetPullOut, pullOutCam, SKY_PRESETS } from "../../worlds/PlanetPullOut";
import { BlackHoleFX } from "../../three/BlackHoleFX";
import type { FredPose } from "../../three/BlockyFred";
import { ThermalMeltCubes, VoxelExplosion } from "../../three/VoxelFX";
import { BedrockFissures, LiftingCrustSlabs } from "../../three/CrustAndSkyFX";
import { NearMissLayer, nearMissBuffet, type NearMissEvent } from "../../three/NearMiss";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { SoundBed, type Cue } from "../../kit/SoundBed";
import { isSpeaking } from "../../lib/pacing";
import { at } from "../../lib/voice";
import {
  ACT2_SEQ,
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

export const ACT2_DURATION = ACT2_SEQ.duration;

// Exact Part 2 -> Part 3 handoff camera from pullOutCam(32, { look: [0, 0, -16] })
export const SEAM_2_3_ALT = 32;
export const SEAM_2_3_CAM = pullOutCam(SEAM_2_3_ALT, { look: [0, 0, -16] });

const S_S06 = shotOf(ACT2_SEQ.shots, "s06_houses");
const S_S07 = shotOf(ACT2_SEQ.shots, "s07_buses");
const S_S08 = shotOf(ACT2_SEQ.shots, "s08_facade");
const S_S09 = shotOf(ACT2_SEQ.shots, "s09_plinths");
const S_S10 = shotOf(ACT2_SEQ.shots, "s10_everest");

const L11 = linePlacement(ACT2_SEQ.lines, "L011");
const FACADE_AT = L11.start + at(VO_TRACKS.L011, "tumble");

const ACT2_NEAR_MISSES: NearMissEvent[] = [
  { id: "nm-tank-facade", kind: "waterTankFacade", at: FACADE_AT, dur: 1.75, side: -1 },
];

const seg = (s: { start: number; dur: number }, val: number) => ({ start: s.start, end: s.start + s.dur, val });

const K_MASS = buildPlateauKeys([
  seg(S_S06, 8.0e15), seg(S_S07, 4.0e16), seg(S_S08, 2.5e17),
  seg(S_S09, 2.0e18), seg(S_S10, 5.0e18),
], 0.85);
const K_DS = buildPlateauKeys([
  seg(S_S06, 2.38e-11), seg(S_S07, 1.19e-10), seg(S_S08, 7.43e-10),
  seg(S_S09, 5.94e-9), seg(S_S10, 1.49e-8),
], 0.85);
const K_G = buildPlateauKeys([
  seg(S_S06, 1.36e4), seg(S_S07, 6.81e4), seg(S_S08, 4.25e5),
  seg(S_S09, 3.40e6), seg(S_S10, 8.51e6),
], 0.85);
const K_DMG = buildPlateauKeys([
  seg(S_S06, 24e6), seg(S_S07, 110e6), seg(S_S08, 680e6),
  seg(S_S09, 4.2e9), seg(S_S10, 18e9),
], 0.85);
const K_RICHTER = buildPlateauKeys([
  seg(S_S06, 5.6), seg(S_S07, 6.5), seg(S_S08, 7.4),
  seg(S_S09, 8.3), seg(S_S10, 8.9),
], 0.85);
const K_TEMP = buildPlateauKeys([
  seg(S_S06, 4304), seg(S_S07, 10407), seg(S_S08, 27585),
  seg(S_S09, 85431), seg(S_S10, 150762),
], 0.85);
const K_PROG = buildPlateauKeys([
  seg(S_S06, 0.28), seg(S_S07, 0.34), seg(S_S08, 0.40),
  seg(S_S09, 0.46), seg(S_S10, 0.50),
], 0.85);

function snapAct2(t: number): BlackHoleMetricsSnapshot {
  return {
    massKg: sampleLogKeys(K_MASS, t),
    dsMeters: sampleLogKeys(K_DS, t),
    gPull: sampleLogKeys(K_G, t),
    gaugeLabel: "AT 2 m DISTANCE",
    damageUsd: sampleLogKeys(K_DMG, t),
    richter: sampleKeys(K_RICHTER, t),
    tempC: sampleLogKeys(K_TEMP, t),
    scaleProgress: sampleKeys(K_PROG, t),
  };
}

function bhPosAt(t: number): V3 {
  const y = sampleKeys([[0, 3.6], [S_S07.start, 5.2], [S_S09.start, 7.0], [ACT2_DURATION, 8.2]], t);
  return [0, y, -16];
}

function consumeRadiusAct2(t: number): number {
  return sampleKeys([[0, 4.5], [S_S08.start, 6.0], [ACT2_DURATION, SEAM_2_3_ALT * 0.22]], t);
}

function buildAct2Scene(): SceneDef {
  const pieces = buildIndianSandboxCityPieces().filter((p) => p.groupId !== "houseW1");
  return {
    key: "v007-act2-melt-v1",
    duration: ACT2_DURATION,
    fps: 30,
    pieces,
    fields: [
      attractorField({
        center: bhPosAt,
        strength: (t) => sampleLogKeys([[0, 26000], [S_S07.start, 65000], [S_S09.start, 160000], [ACT2_DURATION, 340000]], t),
        softening: 3.5,
        swirl: 0.28,
      }),
    ],
  };
}

export const V007Act2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const scene = useMemo(buildAct2Scene, []);
  const sim = usePhysics(scene);

  const bhPos = bhPosAt(t);
  const buffet = nearMissBuffet(ACT2_NEAR_MISSES, t);

  // Smooth glide from Seam 1->2 ([-2, 9.5, 22]) to EXACT Seam 2->3 (`pullOutCam(32, { look: [0, 0, -16] })`)
  const camX = sampleKeys([[0, -2.0], [S_S08.start, -0.7], [ACT2_DURATION, SEAM_2_3_CAM.pos[0]]], t);
  const camY = sampleKeys([[0, 9.5], [S_S07.start, 14.0], [S_S08.start, 19.5], [S_S09.start, 25.5], [ACT2_DURATION, SEAM_2_3_CAM.pos[1]]], t);
  const camZ = sampleKeys([[0, 22.0], [S_S07.start, 30.0], [S_S08.start, 40.0], [S_S09.start, 52.0], [ACT2_DURATION, SEAM_2_3_CAM.pos[2]]], t);
  const camPos: V3 = [camX + Math.sin(t * 42) * buffet, camY + Math.cos(t * 38) * buffet * 0.6, camZ];
  const camLook: V3 = [
    0,
    sampleKeys([[0, 3.6], [S_S08.start, 3.2], [ACT2_DURATION, SEAM_2_3_CAM.look[1]]], t),
    -16,
  ];
  const fov = sampleKeys([[0, 56], [ACT2_DURATION, SEAM_2_3_CAM.fov]], t);

  const storm = sampleKeys([[0, 0.92], [S_S07.start, 1.0], [ACT2_DURATION, 1.0]], t);
  const night = sampleKeys([[0, 0.28], [S_S07.start, 0.44], [S_S09.start, 0.56], [ACT2_DURATION, 0.64]], t);
  const heat = sampleKeys([[0, 0.28], [S_S06.start + 3, 0.62], [S_S08.start, 0.84], [ACT2_DURATION, 0.96]], t);
  const groundHeat = sampleKeys([[0, 0.22], [S_S07.start, 0.50], [S_S09.start, 0.76], [ACT2_DURATION, 0.92]], t);

  // Eerie planet sky takes over cleanly (`sky={false}` on backdrop) and locks to Part 3 start (`eerie * 0.6`)!
  const eerieK = sampleKeys([[0, 0.22], [S_S08.start, 0.44], [ACT2_DURATION, 0.60]], t);
  const sky = lerpSky(SKY_PRESETS.noon, SKY_PRESETS.eerie, eerieK);

  // Void begins eating the ground in S09-S10, landing at EXACTLY `0.22 * 32 = 7.04 m` for Part 3!
  const voidR = sampleKeys([[0, 0], [S_S09.start, 0], [S_S10.start, 3.5], [ACT2_DURATION, SEAM_2_3_ALT * 0.22]], t);

  const bhRadius = sampleKeys([[0, 1.65], [S_S07.start, 1.9], [S_S09.start, 2.25], [ACT2_DURATION, 2.6]], t);
  const crackProg = sampleKeys([[0, 0], [S_S08.start, 0.14], [S_S09.start, 0.52], [S_S10.start, 0.82], [ACT2_DURATION, 1.0]], t);
  const bedrockBlastK = Math.max(0, t - (S_S10.start + 1.5));

  const fredPose: FredPose =
    buffet > 0.01 ? "brace" :
    t > S_S08.start + 3 ? "float" :
    "idle";

  const sNow = snapAct2(t);

  // Strictly non-overlapping milestone tags at y >= 560
  const tags: HudTagDef[] = [
    { id: "t-tidal", text: "TIDAL GRADIENT: 5.8 G HEAD-TO-TOE", sub: "HOLLOW HOUSES & ROOFTOP TANKS PEEL SLAB-BY-SLAB", at: S_S06.start + 2.0, until: S_S07.start - 0.5, tone: "pink" },
    { id: "t-sun", text: "10,407 °C > SURFACE OF THE SUN", sub: "12-TON BUSES & TOWERS MELT INTO GLOWING PLASMA", at: S_S07.start + 1.8, until: S_S08.start - 0.5, tone: "danger" },
    { id: "t-furnace", text: "27,585 °C ACCRETION FURNACE", sub: "FACADE SLABS & WATER TANKS VAPORIZE ON ENTRY", at: S_S08.start + 2.2, until: S_S09.start - 0.5, tone: "danger" },
    { id: "t-tsar", text: "TSAR BOMBA (50 MT) SURPASSED", sub: "DOWNTOWN STRIPPED TO BARE CONCRETE PLINTHS", at: S_S09.start + 2.0, until: S_S10.start - 0.5, tone: "cyan" },
    { id: "t-everest", text: "MOUNT EVEREST MASS (15 nm)", sub: "M 8.9 BEDROCK FRACTURE BENEATH DOWNTOWN", at: S_S10.start + 2.0, until: ACT2_DURATION - 0.4, tone: "danger" },
  ];

  const gauge = (tt: number): MiniGaugeDef | null => {
    if (tt < S_S06.start + 1 || tt > S_S10.start + 6) return null;
    const fill = sampleKeys([[S_S06.start, 0.24], [S_S08.start, 0.62], [S_S10.start, 0.96]], tt);
    return {
      title: "FRED TIDAL GRADIENT (HEAD VS FEET Δg)",
      leftLabel: "1 G",
      rightLabel: "EXTREME STRETCH",
      fill,
      hot: tt >= S_S08.start,
    };
  };

  const stageLabel =
    t < S_S08.start ? "DOWNTOWN FURNACE · 10,407 °C+" :
    t < S_S10.start ? "TSAR BOMBA ENERGY · THERMAL MELT" :
    "EVEREST MASS · BEDROCK FRACTURE";

  // Toned-down SFX + crisp near-miss whoosh
  const speaking = isSpeaking(ACT2_SEQ.lines);
  const cues: Cue[] = [
    { at: FACADE_AT - 0.25, src: "sfx/v005_near_whoosh.mp3", vol: 0.20, len: 1.3 },
    { at: S_S10.start + 1.2, src: "sfx/v003_structural_groan.mp3", vol: 0.20, len: 3.4 },
  ];

  return (
    <AbsoluteFill style={{ background: "#141d2e" }}>
      <ThreeCanvas width={width} height={height} shadows dpr={1}>
        <FrameKick />
        <AimedCamera makeDefault position={camPos} look={camLook} fov={fov} near={0.18} far={12000} />

        {/* Detailed Indian avenue (`sky={false}`) seamlessly embedded inside PlanetPullOut's sprawling city & eerie sky */}
        <IndianSandboxBackdrop storm={storm} night={night} groundHeat={groundHeat} sky={false} focus={[0, 0, -16]} />
        <PlanetPullOut
          alt={camY}
          cam={camPos}
          far={12000}
          vt={t}
          sky={sky}
          inner={900}
          lights={false}
          consume={voidR > 0 ? { r: voidR, kind: "void" } : undefined}
        />

        <pointLight position={bhPos} color={t < S_S07.start ? "#ff7b1a" : "#bdf2ff"} intensity={42 + heat * 50} distance={140} decay={1.6} />

        {sim && (
          <DestructiblePieces
            sim={sim}
            t={t}
            heat={heat}
            heatOrigin={bhPos}
            heatRadius={72}
            consumeOriginAt={bhPosAt}
            consumeRadiusAt={consumeRadiusAct2}
          />
        )}

        <ThermalMeltCubes
          origin={[0, 3.0, -28]}
          bhPos={bhPos}
          t={t}
          intensity={heat}
          spreadRadius={42}
          maxHeight={34}
          count={720}
          seed="tmc2"
        />

        {crackProg > 0.02 && (
          <>
            <BedrockFissures center={[0, 0.18, -16]} radius={46} progress={crackProg} seed="a2f" />
            <LiftingCrustSlabs center={[0, 0, -16]} t={t} liftProgress={crackProg} radius={38} count={260} seed="a2s" />
          </>
        )}

        {bedrockBlastK > 0 && bedrockBlastK < 4.0 && (
          <VoxelExplosion origin={[0, 2.0, -16]} k={bedrockBlastK} scale={3.6} life={3.8} palette="fire" seed="br2" />
        )}

        <BlackHoleFX position={bhPos} radius={bhRadius} t={t} tempC={sNow.tempC} diskStrength={1} lensingStrength={0.95} jetStrength={0.55 + t * 0.002} seed="a2bh" />
        <ConnectedPovFredRig camPos={camPos} camLook={camLook} pose={fredPose} t={t} pull={1} />
        <NearMissLayer events={ACT2_NEAR_MISSES} camPos={camPos} camLook={camLook} t={t} />
        <PostFX ao={0.8} strength={0.82 + heat * 0.25} />
      </ThreeCanvas>

      <V007Hud t={t} chapter={stageLabel} snap={snapAct2} tags={tags} gauge={gauge} />
      <V007Voice lines={ACT2_SEQ.lines} />
      <V007MusicBed volume={0.06} />

      {/* Restrained plasma furnace & gravity drone cleanly ducked beneath narration */}
      <Audio src={staticFile("sfx/v003_plasma_furnace.mp3")} loop volume={(f) => (speaking(f / fps) ? 0.045 : 0.09)} />
      <Audio src={staticFile("sfx/v003_gravity_hum.mp3")} loop volume={(f) => (speaking(f / fps) ? 0.05 : 0.10)} />
      <SoundBed music={[]} cues={cues} voiceActive={speaking} />
    </AbsoluteFill>
  );
};
