// AWKWARD SCALE 03 · ACT 3: "CRUST, OCEANS & CONTINUOUS ASCENT TO ORBIT" (L014..L018)
// ZERO HARD CUTS (Binding Rule #3):
//   - S11 (5e19 kg, M 9.9 > 1960 Chile): Continuous climb off cracking bedrock into dust; NEAR-MISS #4 (glowingSlab)
//   - S12 (8e20 kg, 903K C): Fred flies straight through semi-translucent flat low-poly StormCloudDeck & forked lightning!
//   - S13 (1e22 kg, 1.9M C): Breaks cleanly above the storm deck into darkening stratosphere; oceans spiral skyward!
//   - S14 (7.34e22 kg = 1 Moon Mass, d_s = 0.22 mm grain of sand): Clears 100 km Karman Line into 2,400-star orbit
//     with official Indian map boundaries (world_ind.json / procEarthTexture) glowing directly below!
//   - S15 (8e23 kg, 8.7M C): Global continental plates buckle into luminous orbital ring ($48T public infrastructure)
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { BlackHoleFX } from "../../three/BlackHoleFX";
import { BedrockFissures, BranchingLightning, LiftingCrustSlabs, StormCloudDeck } from "../../three/CrustAndSkyFX";
import { CosmicStarfield, TidalPlasmaStream } from "../../three/CosmicDestructionFX";
import { NearMissLayer, nearMissBuffet, type NearMissEvent } from "../../three/NearMiss";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { procEarthTexture } from "../../three/planetTextures";
import { flatMat } from "../../three/Flat";
import { SoundBed, blipCue, boomCue, type Cue } from "../../kit/SoundBed";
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

const L14 = linePlacement(ACT3_SEQ.lines, "L014");
const SLAB_AT = L14.start + at(VO_TRACKS.L014, "rocket") + 0.15;

const ACT3_NEAR_MISSES: NearMissEvent[] = [
  { id: "nm-crust-slab", kind: "glowingSlab", at: SLAB_AT, dur: 1.45, side: -1 },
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
], 0.9);
const K_RICHTER = buildPlateauKeys([
  seg(S_S11, 9.87), seg(S_S12, 11.0), seg(S_S13, 12.07),
  seg(S_S14, 13.07), seg(S_S15, 14.65),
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

  const earthTex = useMemo(() => procEarthTexture(), []);
  // Continuous atmospheric ascent -> orbital handoff (smooth haze veil peak at cloud-top breakout S13!)
  const T_SPACE_HANDOFF = S_S13.start + S_S13.dur * 0.62;
  const inOrbit = t >= T_SPACE_HANDOFF;
  const cloudFlash = Math.exp(-Math.pow((t - T_SPACE_HANDOFF) / 1.15, 2));

  // Ascent camera (S11..S13): climbs continuously from y = 18 -> 56 right through the storm clouds & forked lightning!
  const ascY = sampleKeys([[0, 16], [S_S12.start, 26], [S_S13.start, 40], [T_SPACE_HANDOFF, 60]], t);
  const ascZ = sampleKeys([[0, 34], [S_S12.start, 40], [T_SPACE_HANDOFF, 50]], t);
  const buffet = nearMissBuffet(ACT3_NEAR_MISSES, t);
  const ascCamPos: V3 = [Math.sin(t * 0.45) * 3 + Math.sin(t * 42) * buffet, ascY, ascZ];
  const ascCamLook: V3 = [0, 11.5 + (ascY - 16) * 0.14, -16];

  // Orbital camera (S14..S15): smoothly pulls back above curved India (`world_ind.json`) & glowing accretion torus!
  const orbT = Math.max(0, t - T_SPACE_HANDOFF);
  const orbCamPos: V3 = [Math.sin(orbT * 0.14) * 2.5, 6.2 + orbT * 0.08, 17.5 + orbT * 0.18];
  const orbCamLook: V3 = [0, 0.2, 0];

  const sNow = snapAct3(t);
  const bg = inOrbit ? "#030814" : t < S_S12.start ? "#182236" : t < S_S13.start ? "#0d1629" : "#060d1f";

  const tags: HudTagDef[] = [
    { id: "t-chile", text: "1960 CHILE EARTHQUAKE (M 9.5)", sub: "TECTONIC CRUST SLABS LIFT SKYWARD", at: S_S11.start + 3, until: S_S12.start - 0.3, tone: "danger" },
    { id: "t-oceans", text: "ARABIAN SEA & BAY OF BENGAL", sub: "OCEANS BOIL INTO 1.9M °C PLASMA", at: S_S13.start + 4, until: S_S14.start - 0.3, tone: "cyan" },
    { id: "t-moon", text: "1 MOON MASS = 0.22 mm HORIZON", sub: "WIDTH OF A GRAIN OF SAND · 100 km KARMAN LINE", at: S_S14.start + 3.5, until: S_S15.start - 0.3, tone: "pink" },
    { id: "t-plates", text: "$48T GLOBAL INFRASTRUCTURE", sub: "CONTINENTAL PLATES BUCKLE INTO ORBIT", at: S_S15.start + 3, until: ACT3_DURATION - 0.4, tone: "danger" },
  ];

  const speaking = isSpeaking(ACT3_SEQ.lines);
  const cues: Cue[] = [
    { at: SLAB_AT - 0.35, src: "sfx/v002_near_miss_metal.mp3", vol: 0.5, len: 1.5 },
    { ...boomCue(S_S12.start + 2), vol: 0.48 },
    blipCue(S_S14.start + 3.5),
  ];

  return (
    <AbsoluteFill style={{ background: bg }}>
      <ThreeCanvas width={width} height={height} shadows dpr={1}>
        <color attach="background" args={[bg]} />
        <FrameKick />
        {!inOrbit ? (
          <>
            <PerspectiveCamera makeDefault position={ascCamPos} fov={56} near={0.2} far={800} onUpdate={(c) => c.lookAt(...ascCamLook)} />
            <ambientLight intensity={0.46} />
            <directionalLight position={[14, 34, 18]} intensity={1.15} />
            <hemisphereLight args={["#7aa3d6", "#d95b26", 0.55]} />

            {/* Fractured bedrock floor below */}
            <mesh position={[0, -0.1, -16]} receiveShadow material={flatMat("#222834")}>
              <boxGeometry args={[200, 0.2, 200]} />
            </mesh>
            <BedrockFissures center={[0, 0.1, -16]} radius={42} progress={1} seed="a3f" />
            <LiftingCrustSlabs center={[0, 0, -16]} t={t} liftProgress={0.85} radius={34} count={280} seed="a3s" />

            {/* Semi-translucent flat low-poly Storm Cloud Deck + forked 3D lightning Fred climbs straight through! */}
            <StormCloudDeck center={[0, 0, -16]} t={t * 1.8} baseY={10} thickness={28} radius={26} underGlow={0.95} count={170} seed="a3c" />
            <BranchingLightning from={[-8, 6, -14]} to={[-4, 36, -10]} t={t} period={1.2} offset={0.05} thickness={0.095} seed="a3l1" />
            <BranchingLightning from={[9, 5, -15]} to={[10, 35, -9]} t={t} period={1.4} offset={0.48} thickness={0.095} color="#ffd26a" seed="a3l2" />
            <BranchingLightning from={[-2, 7, -11]} to={[3, 38, -8]} t={t} period={1.6} offset={0.9} thickness={0.085} color="#7fe9ff" seed="a3l3" />

            {/* Elevated cleanly above bedrock floor (y = 12.5) so the tilted plasma disk NEVER clips the ground plane */}
            <BlackHoleFX position={[0, 12.5, -16]} radius={2.2 + t * 0.025} t={t} tempC={sNow.tempC} diskStrength={1} lensingStrength={0.95} jetStrength={0.75} seed="a3bh" />
            <NearMissLayer events={ACT3_NEAR_MISSES} camPos={ascCamPos} camLook={ascCamLook} t={t} />
          </>
        ) : (
          <>
            <PerspectiveCamera makeDefault position={orbCamPos} fov={54} near={0.2} far={800} onUpdate={(c) => c.lookAt(...orbCamLook)} />
            <ambientLight intensity={0.45} />
            <directionalLight position={[18, 22, 16]} intensity={1.35} />
            <CosmicStarfield radius={150} count={2400} seed="a3cs" />

            {/* Curved Earth below with OFFICIAL INDIA BOUNDARIES (world_ind.json / procEarthTexture) front-and-center! */}
            <group position={[-4.8, -2.2, 0]} rotation={[0.25, -2.95 + orbT * 0.04, 0.05]}>
              <mesh>
                <sphereGeometry args={[5.4, 42, 30]} />
                <meshStandardMaterial map={earthTex} roughness={0.82} emissive="#ff5a1a" emissiveIntensity={0.22 + orbT * 0.008} />
              </mesh>
            </group>

            {/* Glowing ocean & crust spiral pouring from India's seas into the grain-of-sand Moon-mass black hole! */}
            <TidalPlasmaStream from={[-0.8, 0.2, 1.5]} to={[4.8, 1.2, 0]} arch={[1.2, 3.6, 2.2]} t={t} chunkSize={0.09} count={900} palette="earth" seed="a3ts" />
            <BlackHoleFX position={[4.8, 1.2, 0]} radius={1.05 + orbT * 0.015} t={t} tempC={sNow.tempC} diskStrength={1} lensingStrength={1} jetStrength={0.75} seed="a3obh" />
          </>
        )}
        <PostFX strength={0.72} radius={0.45} threshold={0.74} />
      </ThreeCanvas>

      {/* Smooth high-altitude stratosphere breakout veil (zero hard cut into orbit!) */}
      {cloudFlash > 0.01 && (
        <AbsoluteFill style={{ background: `rgba(180,220,255,${Math.min(0.88, cloudFlash * 0.92).toFixed(3)})`, pointerEvents: "none" }} />
      )}

      <V003Hud t={t} chapter={inOrbit ? "ACT 3 · LOW EARTH ORBIT" : "ACT 3 · ASCENT TO ORBIT"} snap={snapAct3} lines={ACT3_SEQ.lines} tags={tags} />
      <V003Voice lines={ACT3_SEQ.lines} />
      <SoundBed
        music={[{ from: 0, to: ACT3_DURATION, src: inOrbit ? "music/v001_space.mp3" : "music/v002_storm_bed.mp3", vol: 0.65 }]}
        musicVol={0.18}
        voiceActive={speaking}
        cues={cues}
      />
      <Audio src={staticFile("sfx/v003_gravity_hum.mp3")} loop volume={(f) => (speaking(f / fps) ? 0.12 : 0.2)} />
    </AbsoluteFill>
  );
};
