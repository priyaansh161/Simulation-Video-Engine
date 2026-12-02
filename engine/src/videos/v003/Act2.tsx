// AWKWARD SCALE 03 · ACT 2: "DOWNTOWN ACCRETION FURNACE" (L009..L013)
// Seamless handoff from Act 1 (y = 4.8 m -> 115 m):
//   - S06 (8e15 kg, 4,304 C): Hollow houses & Sintex rooftop water tanks peel wall-by-wall (5.8 G tidal gauge!)
//   - S07 (4e16 kg, 10,407 C): 12-ton city buses & downtown mid-rises shred into blue-white plasma (> 2x Sun surface)
//   - S08 (2.5e17 kg, 27,585 C): NEAR-MISS #3 (waterTankFacade: blue windowed facade + rooftop tank + antenna)
//   - S09 (2e18 kg, 85,431 C): Downtown stripped to bare plinths (> Tsar Bomba 50 Mt)
//   - S10 (5e18 kg, 150,762 C): Mount Everest mass inside 14.9 nm -> Fractal BedrockFissures & LiftingCrustSlabs crack open!
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { usePhysics } from "../../physics/Physics";
import { attractorField } from "../../physics/fields";
import type { SceneDef, V3 } from "../../physics/sim";
import { DestructiblePieces } from "../../destructible/DestructibleWorld";
import { buildIndianSandboxCityPieces, IndianSandboxBackdrop } from "../../worlds/IndianSandboxCity";
import { BlackHoleFX } from "../../three/BlackHoleFX";
import { BedrockFissures, LiftingCrustSlabs } from "../../three/CrustAndSkyFX";
import { NearMissLayer, nearMissBuffet, type NearMissEvent } from "../../three/NearMiss";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { SoundBed, blipCue, boomCue, type Cue } from "../../kit/SoundBed";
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
import { V003Hud, type HudTagDef, type MiniGaugeDef } from "./Hud";
import { V003Voice } from "./VoiceTrack";

export const ACT2_DURATION = ACT2_SEQ.duration;

const S_S06 = shotOf(ACT2_SEQ.shots, "s06_houses");
const S_S07 = shotOf(ACT2_SEQ.shots, "s07_buses");
const S_S08 = shotOf(ACT2_SEQ.shots, "s08_facade");
const S_S09 = shotOf(ACT2_SEQ.shots, "s09_plinths");
const S_S10 = shotOf(ACT2_SEQ.shots, "s10_everest");

const L11 = linePlacement(ACT2_SEQ.lines, "L011");
const FACADE_AT = L11.start + at(VO_TRACKS.L011, "tumble") + 0.18;

const ACT2_NEAR_MISSES: NearMissEvent[] = [
  { id: "nm-tank-facade", kind: "waterTankFacade", at: FACADE_AT, dur: 1.55, side: 1 },
];

const SIM_DUR = Math.ceil(ACT2_DURATION + 2);
const BH_Z_SIM: [number, number][] = [
  [0, -10.5], [S_S07.start, -22], [S_S08.start, -34], [S_S09.start, -42], [SIM_DUR, -48],
];
const BH_Y_SIM: [number, number][] = [
  [0, 4.0], [S_S07.start, 7.5], [S_S08.start, 11.5], [S_S09.start, 14.5], [SIM_DUR, 16.5],
];
const BH_GM_SIM: [number, number][] = [
  [0, 14000], [S_S07.start, 38000], [S_S08.start, 95000], [S_S09.start, 220000], [SIM_DUR, 420000],
];

let ACT2_SCENE_CACHE: SceneDef | null = null;
function getAct2Scene(): SceneDef {
  if (!ACT2_SCENE_CACHE) {
    ACT2_SCENE_CACHE = {
      key: "v003-act2-downtown-furnace-v1",
      duration: SIM_DUR,
      fps: 30,
      gravity: 9.81,
      substeps: 1,
      ground: { top: 0.05, radius: 5000 },
      pieces: buildIndianSandboxCityPieces(),
      fields: [
        attractorField({
          id: "act2-bh",
          center: (st) => [0, sampleKeys(BH_Y_SIM, st), sampleKeys(BH_Z_SIM, st)],
          strength: (st) => sampleLogKeys(BH_GM_SIM, st),
          swirl: 0.45,
          softening: 2.2,
          maxAccel: 210,
        }),
      ],
    };
  }
  return ACT2_SCENE_CACHE;
}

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
  seg(S_S06, 13610), seg(S_S07, 68060), seg(S_S08, 425400),
  seg(S_S09, 3.40e6), seg(S_S10, 8.51e6),
], 0.85);
const K_DMG = buildPlateauKeys([
  seg(S_S06, 24e6), seg(S_S07, 110e6), seg(S_S08, 680e6),
  seg(S_S09, 4.2e9), seg(S_S10, 18e9),
], 0.9);
const K_RICHTER = buildPlateauKeys([
  seg(S_S06, 5.58), seg(S_S07, 6.50), seg(S_S08, 7.40),
  seg(S_S09, 8.33), seg(S_S10, 8.92),
], 0.85);
const K_TEMP = buildPlateauKeys([
  seg(S_S06, 4304), seg(S_S07, 10407), seg(S_S08, 27585),
  seg(S_S09, 85431), seg(S_S10, 150762),
], 0.85);
const K_PROG = buildPlateauKeys([
  seg(S_S06, 0.27), seg(S_S07, 0.32), seg(S_S08, 0.37),
  seg(S_S09, 0.42), seg(S_S10, 0.47),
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

export const V003Act2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const sceneDef = useMemo(() => getAct2Scene(), []);
  const sim = usePhysics(sceneDef);

  // Seamless continuous climb from Act 1 end (y = 4.8 m, z = 29) -> Act 3 start (y = 115 m, z = 118)!
  const camY = sampleKeys([
    [0, 4.8], [S_S07.start, 18], [S_S08.start, 42], [S_S09.start, 76], [ACT2_DURATION, 115],
  ], t);
  const camZ = sampleKeys([
    [0, 29], [S_S07.start, 46], [S_S08.start, 68], [S_S09.start, 92], [ACT2_DURATION, 118],
  ], t);
  const buffet = nearMissBuffet(ACT2_NEAR_MISSES, t);
  const camPos: V3 = [
    Math.sin(t * 0.7) * 2.5 + Math.sin(t * 42) * buffet,
    camY,
    camZ,
  ];
  const bhPos: V3 = [0, sampleKeys(BH_Y_SIM, t), sampleKeys(BH_Z_SIM, t)];
  const camLook: V3 = [0, bhPos[1] + 2, bhPos[2] - 8];

  const bhRadius = sampleKeys([
    [0, 1.4], [S_S07.start, 2.2], [S_S08.start, 3.2], [S_S09.start, 4.4], [ACT2_DURATION, 5.6],
  ], t);
  const sNow = snapAct2(t);
  const storminess = sampleKeys([[0, 0.56], [S_S08.start, 0.82], [ACT2_DURATION, 1.0]], t);
  const crackProg = sampleKeys([[S_S09.start + 4, 0], [S_S10.start + 2, 0.55], [ACT2_DURATION, 1.0]], t);
  const jetStr = sampleKeys([[S_S08.start, 0], [S_S09.start, 0.35], [ACT2_DURATION, 0.65]], t);

  const tags: HudTagDef[] = [
    { id: "t-sun-surf", text: "2× SURFACE OF THE SUN", sub: "10,407 °C IONIZED PLASMA RING", at: S_S07.start + 4, until: S_S08.start - 0.3, tone: "cyan" },
    { id: "t-tsar", text: "TSAR BOMBA ENERGY (50 MT)", sub: "DOWNTOWN STRIPPED TO PLINTHS · M 8.3", at: S_S09.start + 4, until: S_S10.start - 0.3, tone: "danger" },
    { id: "t-everest", text: "MOUNT EVEREST MASS", sub: "5×10¹⁸ kg INSIDE 14.9 nm SPECK", at: S_S10.start + 2.5, until: ACT2_DURATION - 0.4, tone: "danger" },
  ];

  const gauge = (tt: number): MiniGaugeDef | null => {
    if (tt >= S_S06.start && tt < S_S09.start) {
      const tidal = sampleKeys([[S_S06.start, 5.8], [S_S07.start, 7.6], [S_S08.start, 9.7]], tt);
      return {
        title: "FRED TIDAL GRADIENT (HEAD-TO-TOE)",
        leftLabel: `${tidal.toFixed(1)} G DIFFERENTIAL`,
        rightLabel: "STRETCHING WALLS",
        fill: Math.min(1, tidal / 12),
        hot: tidal >= 7.0,
      };
    }
    return null;
  };

  const speaking = isSpeaking(ACT2_SEQ.lines);
  const cues: Cue[] = [
    blipCue(S_S07.start + 4),
    { at: FACADE_AT - 0.35, src: "sfx/v002_near_miss_metal.mp3", vol: 0.54, len: 1.6 },
    { ...boomCue(S_S09.start + 4), vol: 0.52 },
    { ...boomCue(S_S10.start + 3), vol: 0.56 },
  ];

  return (
    <AbsoluteFill style={{ background: "#243145" }}>
      <ThreeCanvas width={width} height={height} shadows dpr={1}>
        <FrameKick />
        <PerspectiveCamera makeDefault position={camPos} fov={56} near={0.2} far={6000} onUpdate={(c) => c.lookAt(...camLook)} />
        <IndianSandboxBackdrop storm={storminess} focus={[0, 0, bhPos[2]]} />
        {sim && <DestructiblePieces sim={sim} t={t} />}

        {/* Fractal cracking bedrock & lifting shards erupting at Mount Everest mass (S10)! */}
        <BedrockFissures center={[0, 0.12, bhPos[2]]} radius={58} progress={crackProg} seed="a2f" />
        <LiftingCrustSlabs center={[0, 0, bhPos[2]]} t={t} liftProgress={Math.max(0, crackProg - 0.15)} radius={48} count={280} seed="a2s" />

        <BlackHoleFX
          position={bhPos}
          radius={bhRadius}
          t={t}
          tempC={sNow.tempC}
          hawkingStrength={0}
          diskStrength={1}
          lensingStrength={0.95}
          jetStrength={jetStr}
          seed="a2bh"
        />

        <NearMissLayer events={ACT2_NEAR_MISSES} camPos={camPos} camLook={camLook} t={t} />
        <PostFX strength={0.7} radius={0.44} threshold={0.75} />
      </ThreeCanvas>

      <V003Hud t={t} chapter="ACT 2 · DOWNTOWN FURNACE" snap={snapAct2} lines={ACT2_SEQ.lines} tags={tags} gauge={gauge} />
      <V003Voice lines={ACT2_SEQ.lines} />
      <SoundBed
        music={[{ from: 0, to: ACT2_DURATION, src: "music/v002_storm_bed.mp3", vol: 0.65 }]}
        musicVol={0.18}
        voiceActive={speaking}
        cues={cues}
      />
      <Audio src={staticFile("sfx/v003_gravity_hum.mp3")} loop volume={(f) => (speaking(f / fps) ? 0.13 : 0.21)} />
    </AbsoluteFill>
  );
};
