// AWKWARD SCALE 03 · PART 3: "CURVED INDIA PLANET ASCENT & SURFACE DEVOURING" (L014..L018)
// Seamless zero-cut continuation from Part 2 -> Part 4:
//   - Starts at EXACT Part 2 end state: camPos=[0, 44, 34], camLook=[0, 12.5, -16], bhPos=[0, 12.5, -16], bhRadius=2.6!
//   - ZERO plain grey square box! The city & bedrock fissures sit flush on `<CurvedIndiaPlanet radius={580} />`
//     (official `world_ind.json` India coastlines + Arabian Sea & Bay of Bengal + heated orange atmospheric limb!),
//     with the glowing molten `ThermalMeltCubes` still rising off the shrinking city below!
//   - Fred climbs continuously upward through the semi-translucent `StormCloudDeck` & `BranchingLightning` with his
//     blocky dangling boots (`PovFredRig pose="float"`) and defensive `brace` on Near-Miss #4 (`glowingSlab`).
//   - Above the clouds, smooth atmospheric breakout transitions to `<EarthSurfaceDevour />` with the black hole
//     STILL EMBEDDED RIGHT IN INDIA'S SURFACE (never teleporting beside an intact Earth!), boiling the Arabian Sea &
//     Bay of Bengal inward and webbing magma fissures across the globe (`KtoefCOBcgg 3:03`!).
//   - Exact Seam 3->4 handoff at t = ACT3_DURATION: camPos=[1.8, 7.2, 20.5], camLook=[0, 0.4, 0], consumption=0.42, bhRadius=1.25!
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { BlackHoleFX } from "../../three/BlackHoleFX";
import { PovFredRig, type FredPose } from "../../three/BlockyFred";
import { ThermalMeltCubes, VoxelExplosion } from "../../three/VoxelFX";
import { BedrockFissures, BranchingLightning, LiftingCrustSlabs, StormCloudDeck } from "../../three/CrustAndSkyFX";
import { CosmicStarfield, CurvedIndiaPlanet, EarthSurfaceDevour } from "../../three/CosmicDestructionFX";
import { NearMissLayer, nearMissBuffet, type NearMissEvent } from "../../three/NearMiss";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { SoundBed, type Cue } from "../../kit/SoundBed";
import { isSpeaking } from "../../lib/pacing";
import { at } from "../../lib/voice";
import type { V3 } from "../../physics/sim";
import {
  ACT3_SEQ,
  VO_TRACKS,
  buildPlateauKeys,
  linePlacement,
  sampleKeys,
  sampleLogKeys,
  shotOf,
  type BlackHoleMetricsSnapshot,
} from "./data";
import { V003Hud, type HudTagDef } from "./Hud";
import { V003Voice } from "./VoiceTrack";

export const ACT3_DURATION = ACT3_SEQ.duration;

const S_S11 = shotOf(ACT3_SEQ.shots, "s11_crust");
const S_S12 = shotOf(ACT3_SEQ.shots, "s12_clouds");
const S_S13 = shotOf(ACT3_SEQ.shots, "s13_oceans");
const S_S14 = shotOf(ACT3_SEQ.shots, "s14_moonmass");
const S_S15 = shotOf(ACT3_SEQ.shots, "s15_plates");

const L15 = linePlacement(ACT3_SEQ.lines, "L015");
const SLAB_AT = L15.start + at(VO_TRACKS.L015, "thunderclouds");

const ACT3_NEAR_MISSES: NearMissEvent[] = [
  { id: "nm-slab", kind: "glowingSlab", at: SLAB_AT, dur: 1.55, side: 1 },
];

const seg = (s: { start: number; dur: number }, val: number) => ({ start: s.start, end: s.start + s.dur, val });

const K_MASS = buildPlateauKeys([
  seg(S_S11, 5.0e19), seg(S_S12, 8.0e20), seg(S_S13, 1.0e22),
  seg(S_S14, 7.34e22), seg(S_S15, 8.0e23),
], 0.85);
const K_DS = buildPlateauKeys([
  seg(S_S11, 1.485e-7), seg(S_S12, 2.38e-6), seg(S_S13, 2.97e-5),
  seg(S_S14, 2.18e-4), seg(S_S15, 2.38e-3),
], 0.85);
const K_G = buildPlateauKeys([
  seg(S_S11, 8.51e7), seg(S_S12, 1.36e9), seg(S_S13, 1.70e10),
  seg(S_S14, 1.25e11), seg(S_S15, 1.36e12),
], 0.85);
const K_DMG = buildPlateauKeys([
  seg(S_S11, 140e9), seg(S_S12, 850e9), seg(S_S13, 4.5e12),
  seg(S_S14, 19e12), seg(S_S15, 48e12),
], 0.85);
const K_RICHTER = buildPlateauKeys([
  seg(S_S11, 9.9), seg(S_S12, 11.0), seg(S_S13, 12.1),
  seg(S_S14, 13.1), seg(S_S15, 14.9),
], 0.85);
const K_TEMP = buildPlateauKeys([
  seg(S_S11, 356827), seg(S_S12, 903128), seg(S_S13, 1.90e6),
  seg(S_S14, 4.10e6), seg(S_S15, 8.71e6),
], 0.85);
const K_PROG = buildPlateauKeys([
  seg(S_S11, 0.52), seg(S_S12, 0.57), seg(S_S13, 0.62),
  seg(S_S14, 0.67), seg(S_S15, 0.72),
], 0.85);

function snapAct3(t: number): BlackHoleMetricsSnapshot {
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

export const V003Act3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  // Smooth atmospheric breakout into low Earth orbit right as Arabian Sea & Bay of Bengal boil (S13)!
  const T_SPACE_HANDOFF = S_S13.start + S_S13.dur * 0.56;
  const inOrbit = t >= T_SPACE_HANDOFF;
  const cloudFlash = Math.exp(-Math.pow((t - T_SPACE_HANDOFF) / 1.05, 2));

  // EXACT Seam 2->3 start ([0, 44, 34]) -> continuous upward flight through storm deck & lightning!
  const ascY = sampleKeys([[0, 44], [S_S12.start, 62], [S_S13.start, 92], [T_SPACE_HANDOFF, 145]], t);
  const ascZ = sampleKeys([[0, 34], [S_S12.start, 46], [S_S13.start, 64], [T_SPACE_HANDOFF, 88]], t);
  const buffet = nearMissBuffet(ACT3_NEAR_MISSES, t);
  const ascCamPos: V3 = [Math.sin(t * 0.4) * 2.5 + Math.sin(t * 42) * buffet, ascY, ascZ];
  const ascCamLook: V3 = [0, 12.5 + (ascY - 44) * 0.08, -16];

  // Orbital pullback: starts looking closely down at India's surface singularity -> ends at EXACT Seam 3->4 ([1.8, 7.2, 20.5])!
  const orbU = Math.max(0, Math.min(1, (t - T_SPACE_HANDOFF) / Math.max(1, ACT3_DURATION - T_SPACE_HANDOFF)));
  const orbCamPos: V3 = [
    sampleKeys([[0, 0.2], [1, 1.8]], orbU),
    sampleKeys([[0, 9.5], [1, 7.2]], orbU),
    sampleKeys([[0, 13.5], [1, 20.5]], orbU),
  ];
  const orbCamLook: V3 = [0, sampleKeys([[0, 2.2], [1, 0.4]], orbU), 0];

  // Earth consumption advances smoothly 0.08 -> 0.42 across S13..S15 (EXACT match to Act 4 t=0!)
  const consumption = sampleKeys([[0, 0.08], [0.55, 0.24], [1, 0.42]], orbU);
  const orbBhR = sampleKeys([[0, 0.72], [0.55, 0.98], [1, 1.25]], orbU);

  // Boiling ocean steam/plasma eruption right as Arabian Sea & Bay of Bengal ignite!
  const oceanBlastK = Math.max(0, t - (S_S13.start + 0.6));

  const fredPose: FredPose = buffet > 0.01 ? "brace" : "float";
  const sNow = snapAct3(t);
  const bg = inOrbit ? "#030814" : t < S_S12.start ? "#0c1426" : "#050b1a";

  const tags: HudTagDef[] = [
    { id: "t-chile", text: "1960 CHILE EARTHQUAKE (M 9.5)", sub: "TECTONIC CRUST SLABS LIFT SKYWARD", at: S_S11.start + 3, until: S_S12.start - 0.3, tone: "danger" },
    { id: "t-oceans", text: "ARABIAN SEA & BAY OF BENGAL", sub: "OCEANS BOIL INTO 1.9M °C PLASMA", at: S_S13.start + 3.5, until: S_S14.start - 0.3, tone: "cyan" },
    { id: "t-moon", text: "1 MOON MASS = 0.22 mm HORIZON", sub: "EMBEDDED IN INDIA · 100 km KARMAN LINE", at: S_S14.start + 3.5, until: S_S15.start - 0.3, tone: "pink" },
    { id: "t-plates", text: "$48T GLOBAL INFRASTRUCTURE", sub: "CONTINENTAL PLATES CRACK & COLLAPSE INWARD", at: S_S15.start + 3, until: ACT3_DURATION - 0.4, tone: "danger" },
  ];

  const stageLabel =
    !inOrbit ? "PLANETARY CRUST · STORM ASCENT" :
    t < S_S14.start ? "INDIAN SUBCONTINENT · OCEANS BOIL" :
    "LOW EARTH ORBIT · SURFACE DEVOUR";

  const speaking = isSpeaking(ACT3_SEQ.lines);
  const cues: Cue[] = [
    { at: S_S11.start + 1.5, src: "sfx/v003_structural_groan.mp3", vol: 0.28, len: 3.5 },
  ];

  return (
    <AbsoluteFill style={{ background: bg }}>
      <ThreeCanvas width={width} height={height} shadows dpr={1}>
        <color attach="background" args={[bg]} />
        <FrameKick />
        {!inOrbit ? (
          <>
            <PerspectiveCamera makeDefault position={ascCamPos} fov={56} near={0.18} far={2200} onUpdate={(c) => c.lookAt(...ascCamLook)} />
            <ambientLight intensity={0.44} />
            <directionalLight position={[24, 48, 28]} intensity={1.15} />
            <hemisphereLight args={["#7aa3d6", "#d95b26", 0.52]} />
            <CosmicStarfield radius={950} count={1400} seed="a3s0" />

            {/* CURVED INDIA PLANET HORIZON — ZERO flat grey square! */}
            <CurvedIndiaPlanet radius={580} centerY={-580.4} centerZ={-16} heat={0.75} t={t} />

            {/* Glowing magma bedrock cracks + lifting crust + last molten downtown melt cubes rising below! */}
            <BedrockFissures center={[0, 0.25, -16]} radius={54} progress={1} seed="a2f" />
            <LiftingCrustSlabs center={[0, 0, -16]} t={t} liftProgress={0.92} radius={44} count={280} seed="a3s" />
            <ThermalMeltCubes origin={[0, 2, -16]} bhPos={[0, 12.5, -16]} t={t} intensity={0.85} spreadRadius={42} maxHeight={26} count={480} seed="tmc3" />

            {/* Semi-translucent flat low-poly Storm Cloud Deck + forked 3D lightning Fred ascends through! */}
            <StormCloudDeck center={[0, 0, -16]} t={t * 1.5} baseY={22} thickness={34} radius={38} underGlow={0.95} count={160} seed="a3c" />
            <BranchingLightning from={[-10, 12, -14]} to={[-5, 52, -10]} t={t} period={1.3} offset={0.05} thickness={0.11} seed="a3l1" />
            <BranchingLightning from={[11, 10, -15]} to={[12, 50, -9]} t={t} period={1.5} offset={0.48} thickness={0.11} color="#ffd26a" seed="a3l2" />
            <BranchingLightning from={[-2, 14, -11]} to={[4, 56, -8]} t={t} period={1.7} offset={0.9} thickness={0.095} color="#7fe9ff" seed="a3l3" />

            {/* Ocean steam/magma eruption */}
            {oceanBlastK > 0 && oceanBlastK < 4.0 && (
              <VoxelExplosion origin={[0, 8, -16]} k={oceanBlastK} scale={4.2} life={3.8} palette="hawking" seed="oc3" />
            )}

            <BlackHoleFX position={[0, 12.5, -16]} radius={2.6 + t * 0.025} t={t} tempC={sNow.tempC} diskStrength={1} lensingStrength={0.95} jetStrength={0.78} seed="a3bh" />
            <PovFredRig camPos={ascCamPos} camLook={ascCamLook} pose={fredPose} t={t} pull={1} />
            <NearMissLayer events={ACT3_NEAR_MISSES} camPos={ascCamPos} camLook={ascCamLook} t={t} />
          </>
        ) : (
          <>
            <PerspectiveCamera makeDefault position={orbCamPos} fov={54} near={0.2} far={800} onUpdate={(c) => c.lookAt(...orbCamLook)} />
            <ambientLight intensity={0.44} />
            <directionalLight position={[18, 24, 18]} intensity={1.35} />
            <CosmicStarfield radius={150} count={2400} seed="a3cs" />

            {/* Black hole stays EMBEDDED IN INDIA on Earth's surface — eating the planet from the surface inward! */}
            <EarthSurfaceDevour
              center={[0, 0, 0]}
              earthRadius={6.2}
              bhRadius={orbBhR}
              t={t}
              consumption={consumption}
              tempC={sNow.tempC}
              seed="e-dev"
            />
          </>
        )}
        <PostFX ao={0} jitter={0} strength={1.08} />
      </ThreeCanvas>

      {/* Soft atmospheric cloud-breakout veil (smooth optical handoff, never a harsh cut) */}
      {cloudFlash > 0.02 && (
        <AbsoluteFill style={{ background: `rgba(255, 198, 138, ${Math.min(0.75, cloudFlash * 0.78)})`, pointerEvents: "none" }} />
      )}

      <V003Hud t={t} chapter={stageLabel} snap={snapAct3} lines={ACT3_SEQ.lines} tags={tags} />
      <V003Voice lines={ACT3_SEQ.lines} />

      <Audio src={staticFile("sfx/v003_plasma_furnace.mp3")} loop volume={(f) => (speaking(f / fps) ? 0.07 : 0.14)} />
      <Audio src={staticFile("sfx/v003_gravity_hum.mp3")} loop volume={(f) => (speaking(f / fps) ? 0.10 : 0.18)} />
      <SoundBed music={[]} cues={cues} voiceActive={speaking} />
    </AbsoluteFill>
  );
};
