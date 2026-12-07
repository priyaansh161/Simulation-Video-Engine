// AWKWARD SCALE 03 · PART 2: "DOWNTOWN THERMAL FURNACE & BEDROCK FRACTURE" (L009..L013)
// Seamless zero-cut continuation from Part 1:
//   - Starts at EXACT Part 1 end state: camPos=[-2, 9.5, 22], camLook=[0, 3.6, -16], bhPos=[0, 3.6, -16],
//     bhRadius=1.65, storm=0.92, night=0.28, groundHeat=0.22 on the SAME IndianSandboxCity + FlatCity skyline!
//   - Showcases EXTREME HEAT (1,644 C -> 10,407 C -> 151K C): streetlights, vehicles & downtown towers glow cherry-red
//     -> molten orange -> white-hot emissive, then shrink & disintegrate into 700 glowing `ThermalMeltCubes` spiraling into the black hole!
//   - Exact Seam 2->3 handoff at t = ACT2_DURATION: camPos=[0, 44, 34], camLook=[0, 12.5, -16], bhPos=[0, 12.5, -16],
//     bhRadius=2.6, storm=1.0, night=0.84, groundHeat=0.94, Fred already lifting upward (`float` pose)!
//   - Zero "ACT 2" HUD labels; 100% original grounded Episode 03 audio (zero v002 tornado sounds).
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
import { PovFredRig, type FredPose } from "../../three/BlockyFred";
import { ThermalMeltCubes, VoxelExplosion } from "../../three/VoxelFX";
import { BedrockFissures, LiftingCrustSlabs, StormCloudDeck } from "../../three/CrustAndSkyFX";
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
import { V003Hud, type HudTagDef, type MiniGaugeDef } from "./Hud";
import { V003Voice } from "./VoiceTrack";

export const ACT2_DURATION = ACT2_SEQ.duration;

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
  seg(S_S06, 1.0e16), seg(S_S07, 8.0e16), seg(S_S08, 6.0e17),
  seg(S_S09, 5.0e18), seg(S_S10, 4.0e19),
], 0.85);
const K_DS = buildPlateauKeys([
  seg(S_S06, 2.97e-11), seg(S_S07, 2.38e-10), seg(S_S08, 1.78e-9),
  seg(S_S09, 1.485e-8), seg(S_S10, 1.188e-7),
], 0.85);
const K_G = buildPlateauKeys([
  seg(S_S06, 1.70e4), seg(S_S07, 1.36e5), seg(S_S08, 1.02e6),
  seg(S_S09, 8.51e6), seg(S_S10, 6.81e7),
], 0.85);
const K_DMG = buildPlateauKeys([
  seg(S_S06, 240e6), seg(S_S07, 2.8e9), seg(S_S08, 18e9),
  seg(S_S09, 95e9), seg(S_S10, 620e9),
], 0.85);
const K_RICHTER = buildPlateauKeys([
  seg(S_S06, 5.8), seg(S_S07, 6.8), seg(S_S08, 7.8),
  seg(S_S09, 8.6), seg(S_S10, 9.4),
], 0.85);
const K_TEMP = buildPlateauKeys([
  seg(S_S06, 10407), seg(S_S07, 29705), seg(S_S08, 70353),
  seg(S_S09, 151181), seg(S_S10, 280000),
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
  // Smoothly rises from street level (3.6 -> 12.5) so by end of Part 2 the plasma disk clears bedrock cleanly for Part 3!
  const y = sampleKeys([[0, 3.6], [S_S07.start, 6.0], [S_S09.start, 9.2], [ACT2_DURATION, 12.5]], t);
  return [0, y, -16];
}

function consumeRadiusAct2(t: number): number {
  return sampleKeys([[0, 4.5], [S_S08.start, 6.2], [ACT2_DURATION, 8.5]], t);
}

function buildAct2Scene(): SceneDef {
  // Exact same Indian city layout as Part 1 (minus collapsed houseW1)
  const pieces = buildIndianSandboxCityPieces().filter((p) => p.groupId !== "houseW1");
  return {
    key: "v003-act2-melt-v6",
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

export const V003Act2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const scene = useMemo(buildAct2Scene, []);
  const sim = usePhysics(scene);

  const bhPos = bhPosAt(t);
  const buffet = nearMissBuffet(ACT2_NEAR_MISSES, t);

  // EXACT Seam 1->2 start ([-2, 9.5, 22]) -> smooth climb -> EXACT Seam 2->3 end ([0, 44, 34])!
  const camX = sampleKeys([[0, -2.0], [S_S08.start, -0.8], [ACT2_DURATION, 0]], t);
  const camY = sampleKeys([[0, 9.5], [S_S07.start, 15.5], [S_S08.start, 22.0], [S_S09.start, 31.5], [ACT2_DURATION, 44.0]], t);
  const camZ = sampleKeys([[0, 22.0], [S_S07.start, 25.0], [S_S09.start, 29.5], [ACT2_DURATION, 34.0]], t);
  const camPos: V3 = [camX + Math.sin(t * 42) * buffet, camY + Math.cos(t * 38) * buffet * 0.6, camZ];
  const camLook: V3 = [0, bhPos[1], -16];

  // Smooth continuous darkening from Part 1 dusk (night 0.28 -> 0.84) — ZERO day-to-night cut!
  const storm = sampleKeys([[0, 0.92], [S_S07.start, 1.0], [ACT2_DURATION, 1.0]], t);
  const night = sampleKeys([[0, 0.28], [S_S07.start, 0.48], [S_S09.start, 0.68], [ACT2_DURATION, 0.84]], t);
  const heat = sampleKeys([[0, 0.28], [S_S06.start + 3, 0.64], [S_S08.start, 0.84], [ACT2_DURATION, 0.96]], t);
  const groundHeat = sampleKeys([[0, 0.22], [S_S07.start, 0.52], [S_S09.start, 0.78], [ACT2_DURATION, 0.94]], t);

  const bhRadius = sampleKeys([[0, 1.65], [S_S07.start, 1.9], [S_S09.start, 2.25], [ACT2_DURATION, 2.6]], t);
  const crackProg = sampleKeys([[0, 0], [S_S08.start, 0.14], [S_S09.start, 0.52], [S_S10.start, 0.82], [ACT2_DURATION, 1.0]], t);
  const cloudIntro = sampleKeys([[0, 0], [S_S09.start + 4, 0], [ACT2_DURATION, 1.0]], t);

  // Magma eruption VoxelExplosion right as bedrock fractures open at S10!
  const bedrockBlastK = Math.max(0, t - (S_S10.start + 1.5));

  // Fred POV: braces defensively on waterTankFacade near-miss, floats/kicks boots as he climbs above downtown!
  const fredPose: FredPose =
    buffet > 0.01 ? "brace" :
    t > S_S08.start ? "float" :
    "idle";

  const sNow = snapAct2(t);

  const tags: HudTagDef[] = [
    { id: "t-sun", text: "10,407 °C > SURFACE OF THE SUN", sub: "STREETLAMPS & STEEL MELT INTO GLOWING PLASMA", at: S_S06.start + 1.8, until: S_S07.start - 0.3, tone: "danger" },
    { id: "t-tidal", text: "TIDAL GRADIENT Δg: SPAGHETTIFICATION", sub: "HEAD VS FEET GRAVITY DIFFERENCE ON FRED", at: S_S08.start + 2.5, until: S_S09.start - 0.3, tone: "pink" },
    { id: "t-everest", text: "> MOUNT EVEREST MASS", sub: "5×10¹⁸ kg · BIGGER THAN TSAR BOMBA", at: S_S09.start + 2.0, until: S_S10.start - 0.3, tone: "cyan" },
    { id: "t-tohoku", text: "M 9.4 > 2011 TOHOKU QUAKE", sub: "BEDROCK FISSURES SPLIT BENEATH DOWNTOWN", at: S_S10.start + 2.0, until: ACT2_DURATION - 0.3, tone: "danger" },
  ];

  const gauge = (tt: number): MiniGaugeDef | null => {
    if (tt < S_S08.start - 1) return null;
    const fill = sampleKeys([[S_S08.start, 0.32], [S_S09.start, 0.68], [ACT2_DURATION, 0.96]], tt);
    return {
      title: "FRED TIDAL GRADIENT (HEAD VS FEET Δg)",
      leftLabel: "1 G",
      rightLabel: "EXTREME STRETCH",
      fill,
      hot: tt >= S_S09.start,
    };
  };

  const stageLabel =
    t < S_S08.start ? "DOWNTOWN FURNACE · 10,407 °C+" :
    t < S_S10.start ? "EVEREST MASS · THERMAL MELT" :
    "BEDROCK FRACTURE · M 9.4";

  const speaking = isSpeaking(ACT2_SEQ.lines);
  const cues: Cue[] = [
    { at: S_S10.start + 1.2, src: "sfx/v003_structural_groan.mp3", vol: 0.32, len: 3.8 },
  ];

  return (
    <AbsoluteFill style={{ background: "#141d2e" }}>
      <ThreeCanvas width={width} height={height} shadows dpr={1}>
        <FrameKick />
        <PerspectiveCamera makeDefault position={camPos} fov={56} near={0.15} far={2000} onUpdate={(c) => c.lookAt(...camLook)} />

        <IndianSandboxBackdrop detail={false} storm={storm} night={night} groundHeat={groundHeat} focus={[0, 0, -16]} />

        {/* Blazing furnace pointLight illuminating red-hot melting buildings & asphalt */}
        <pointLight position={bhPos} color={t < S_S07.start ? "#ff7b1a" : "#bdf2ff"} intensity={42 + heat * 55} distance={140} decay={1.6} />

        {/* Destructible streetlights, vehicles & downtown towers turning cherry-red -> orange -> swallowed/melting! */}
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

        {/* 700 glowing incandescent melting cubes peeling straight off streetlights & towers into the plasma disk! */}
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

        {/* Fractal glowing bedrock cracks splitting straight through the scorched asphalt below downtown */}
        {crackProg > 0.02 && (
          <>
            <BedrockFissures center={[0, 0.18, -16]} radius={46} progress={crackProg} seed="a2f" />
            <LiftingCrustSlabs center={[0, 0, -16]} t={t} liftProgress={crackProg} radius={38} count={260} seed="a2s" />
          </>
        )}

        {/* Approved VoxelExplosion: molten bedrock rupture blast at S10! */}
        {bedrockBlastK > 0 && bedrockBlastK < 4.0 && (
          <VoxelExplosion origin={[0, 2.0, -16]} k={bedrockBlastK} scale={3.6} life={3.8} palette="fire" seed="br2" />
        )}

        {/* Incoming orange-underlit storm clouds forming overhead in final seconds so Seam 2->3 is 100% seamless! */}
        {cloudIntro > 0.05 && (
          <StormCloudDeck center={[0, 0, -16]} t={t * 1.4} baseY={22} thickness={26} radius={32} underGlow={0.9 * cloudIntro} count={130} seed="a3c" />
        )}

        <BlackHoleFX position={bhPos} radius={bhRadius} t={t} tempC={sNow.tempC} diskStrength={1} lensingStrength={0.95} jetStrength={0.55 + t * 0.002} seed="a2bh" />
        <PovFredRig camPos={camPos} camLook={camLook} pose={fredPose} t={t} pull={1} />
        <NearMissLayer events={ACT2_NEAR_MISSES} camPos={camPos} camLook={camLook} t={t} />
        <PostFX ao={0} jitter={0} strength={0.95 + heat * 0.35} />
      </ThreeCanvas>

      <V003Hud t={t} chapter={stageLabel} snap={snapAct2} lines={ACT2_SEQ.lines} tags={tags} gauge={gauge} />
      <V003Voice lines={ACT2_SEQ.lines} />

      {/* Grounded thermal plasma furnace hum + deep gravity drone (ZERO v002 tornado sounds!) */}
      <Audio src={staticFile("sfx/v003_plasma_furnace.mp3")} loop volume={(f) => (speaking(f / fps) ? 0.08 : 0.16)} />
      <Audio src={staticFile("sfx/v003_gravity_hum.mp3")} loop volume={(f) => (speaking(f / fps) ? 0.09 : 0.17)} />
      <SoundBed music={[]} cues={cues} voiceActive={speaking} />
    </AbsoluteFill>
  );
};
