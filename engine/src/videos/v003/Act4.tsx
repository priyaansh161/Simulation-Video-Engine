// AWKWARD SCALE 03 · PART 4: "EARTH CONSUMED FROM INSIDE OUT -> 22 mm COIN HORIZON -> MOON SHREDDED" (L019..L021)
// Seamless zero-cut continuation from Part 3 -> Part 5:
//   - Starts at EXACT Part 3 end state: camPos=[1.8, 7.2, 20.5], camLook=[0, 0.4, 0],
//     `<EarthSurfaceDevour center={[0, 0, 0]} earthRadius={6.2} bhRadius={1.25} consumption={0.42} />`!
//   - Across S16..S17, the black hole sinks into Earth's core (`consumption: 0.42 -> 1.0`), cracking the entire planet
//     with glowing magma fissures and collapsing Earth INWARD into the 22 mm Indian 1-rupee coin horizon!
//   - Fred visibly raises both blocky hands defensively (`PovFredRig pose="brace"`) on Near-Miss #5 (`mantleBoulder`).
//   - Only AFTER Earth is completely devoured (`S18`) does the camera smoothly pull back to reveal the cratered Moon
//     shredding into a glittering spaghettification stream around the 5.64 m Jupiter-mass horizon!
//   - Exact Seam 4->5 handoff at t = ACT4_DURATION: camPos=[0, 7.5, 31.0], camLook=[0, 0.3, 0], bhPos=[0, 0.3, 0], bhRadius=2.0!
//   - Zero "ACT 4" HUD labels; 100% original grounded Episode 03 audio (zero v002 tornado sounds).
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { BlackHoleFX } from "../../three/BlackHoleFX";
import { PovFredRig } from "../../three/BlockyFred";
import { VoxelExplosion } from "../../three/VoxelFX";
import { CosmicStarfield, EarthSurfaceDevour, TidalPlasmaStream } from "../../three/CosmicDestructionFX";
import { NearMissLayer, nearMissBuffet, type NearMissEvent } from "../../three/NearMiss";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { procMoonTexture } from "../../three/planetTextures";
import { isSpeaking } from "../../lib/pacing";
import { at } from "../../lib/voice";
import type { V3 } from "../../physics/sim";
import {
  ACT4_SEQ,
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

export const ACT4_DURATION = ACT4_SEQ.duration;

const S_S16 = shotOf(ACT4_SEQ.shots, "s16_roche");
const S_S17 = shotOf(ACT4_SEQ.shots, "s17_coin22");
const S_S18 = shotOf(ACT4_SEQ.shots, "s18_jupiter");

const L20 = linePlacement(ACT4_SEQ.lines, "L020");
const MANTLE_AT = L20.start + at(VO_TRACKS.L020, "inside") - 0.8;

const ACT4_NEAR_MISSES: NearMissEvent[] = [
  { id: "nm-mantle", kind: "mantleBoulder", at: MANTLE_AT, dur: 1.55, side: 1 },
];

const seg = (s: { start: number; dur: number }, val: number) => ({ start: s.start, end: s.start + s.dur, val });

const K_MASS = buildPlateauKeys([
  seg(S_S16, 5.9722e24), seg(S_S17, 7.406e24), seg(S_S18, 1.898e27),
], 0.85);
const K_DS = buildPlateauKeys([
  seg(S_S16, 0.01774), seg(S_S17, 0.0220), seg(S_S18, 5.638),
], 0.85);
const K_G = buildPlateauKeys([
  seg(S_S16, 1.016e13), seg(S_S17, 1.260e13), seg(S_S18, 1.292e14),
], 0.85);
const K_DMG = buildPlateauKeys([
  seg(S_S16, 110e12), seg(S_S17, 110e12), seg(S_S18, 110e12),
], 0.85);
const K_RICHTER = buildPlateauKeys([
  seg(S_S16, 18.4), seg(S_S17, 18.6), seg(S_S18, 20.2),
], 0.85);
const K_TEMP = buildPlateauKeys([
  seg(S_S16, 25.0e6), seg(S_S17, 32.7e6), seg(S_S18, 136.1e6),
], 0.85);
const K_PROG = buildPlateauKeys([
  seg(S_S16, 0.77), seg(S_S17, 0.82), seg(S_S18, 0.86),
], 0.85);

function snapAct4(t: number): BlackHoleMetricsSnapshot {
  return {
    massKg: sampleLogKeys(K_MASS, t),
    dsMeters: sampleLogKeys(K_DS, t),
    gPull: sampleLogKeys(K_G, t),
    gaugeLabel: t >= S_S18.start ? "AT 10 m REF (5.6 m HORIZON)" : "AT 2 m DISTANCE",
    damageUsd: sampleLogKeys(K_DMG, t),
    richter: sampleKeys(K_RICHTER, t),
    tempC: sampleLogKeys(K_TEMP, t),
    scaleProgress: sampleKeys(K_PROG, t),
  };
}

export const V003Act4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const moonTex = useMemo(() => procMoonTexture(), []);
  const moonPhase = t >= S_S18.start;

  const buffet = nearMissBuffet(ACT4_NEAR_MISSES, t);

  // EXACT Seam 3->4 start ([1.8, 7.2, 20.5]) -> smooth continuous pull-back -> EXACT Seam 4->5 end ([0, 7.5, 31.0])!
  const camX = sampleKeys([[0, 1.8], [S_S17.start, 1.2], [S_S18.start, 0.5], [ACT4_DURATION, 0]], t);
  const camY = sampleKeys([[0, 7.2], [S_S17.start, 6.8], [S_S18.start, 7.1], [ACT4_DURATION, 7.5]], t);
  const camZ = sampleKeys([[0, 20.5], [S_S17.start, 23.2], [S_S18.start, 26.8], [ACT4_DURATION, 31.0]], t);
  const camPos: V3 = [camX + Math.sin(t * 42) * buffet, camY + Math.cos(t * 38) * buffet * 0.6, camZ];
  const camLook: V3 = [0, sampleKeys([[0, 0.4], [ACT4_DURATION, 0.3]], t), 0];

  // Continuous Earth consumption from 0.42 (Part 3 end) -> 1.0 (completely devoured at S18.start)!
  const consumption = sampleKeys([[0, 0.42], [S_S17.start, 0.72], [S_S18.start - 0.5, 1.0], [ACT4_DURATION, 1.0]], t);
  const bhR = sampleKeys([[0, 1.25], [S_S17.start, 1.55], [S_S18.start, 1.82], [ACT4_DURATION, 2.0]], t);
  const moonU = Math.max(0, Math.min(1, (t - S_S18.start) / Math.max(1, S_S18.dur)));

  // Final core-collapse plasma burst right as Earth finishes collapsing into the 22 mm horizon!
  const earthCollapseBlastK = Math.max(0, t - (S_S18.start - 2.0));

  const sNow = snapAct4(t);

  const tags: HudTagDef[] = [
    { id: "t-roche", text: "EARTH COLLAPSES INTO CORE SINGULARITY", sub: "25M °C (> CORE OF THE SUN · 16,700 km ROCHE LIMIT)", at: S_S16.start + 3, until: S_S17.start - 0.3, tone: "danger" },
    { id: "t-coin22", text: "22.0 mm = 1 INDIAN ₹1 COIN", sub: "1.24 EARTH MASSES · EINSTEIN RING + TIME DILATION", at: S_S17.start + 2.5, until: S_S18.start - 0.3, tone: "danger" },
    { id: "t-moon-rip", text: "1 JUPITER MASS (318 EARTHS)", sub: "MOON TORN FROM 384,400 km ORBIT", at: S_S18.start + 3, until: ACT4_DURATION - 0.4, tone: "pink" },
  ];

  const gauge = (tt: number): MiniGaugeDef | null => {
    if (tt < S_S18.start) {
      return {
        title: "EARTH CORE CONSUMPTION",
        leftLabel: "16,701 km ROCHE",
        rightLabel: `${Math.round(consumption * 100)}% CONSUMED`,
        fill: consumption,
        hot: true,
      };
    }
    return {
      title: "MOON ORBITAL CAPTURE",
      leftLabel: "384,400 km ORBIT",
      rightLabel: `${Math.round(moonU * 100)}% SHREDDED`,
      fill: moonU,
      hot: true,
    };
  };

  const stageLabel =
    t < S_S17.start ? "EARTH BREAKUP · 17.7 mm HORIZON" :
    t < S_S18.start ? "22 mm COIN HORIZON · EARTH CONSUMED" :
    "1 JUPITER MASS · MOON SHREDDED";

  const speaking = isSpeaking(ACT4_SEQ.lines);

  return (
    <AbsoluteFill style={{ background: "#030814" }}>
      <ThreeCanvas width={width} height={height} shadows dpr={1}>
        <color attach="background" args={["#030814"]} />
        <FrameKick />
        <PerspectiveCamera makeDefault position={camPos} fov={54} near={0.2} far={800} onUpdate={(c) => c.lookAt(...camLook)} />
        <ambientLight intensity={0.44} />
        <directionalLight position={[18, 24, 18]} intensity={1.35} />
        <CosmicStarfield radius={150} count={2400} seed="a4cs" />

        {!moonPhase ? (
          <EarthSurfaceDevour
            center={[0, 0, 0]}
            earthRadius={6.2}
            bhRadius={bhR}
            t={t}
            consumption={consumption}
            tempC={sNow.tempC}
            seed="e-dev"
          />
        ) : (
          <group>
            {/* Cratered Moon smoothly entering from left & shredding into a glittering spaghettification stream! */}
            <group
              position={[-13.5 + moonU * 7.2, 0.5, 0]}
              rotation={[0.15, t * 0.14, 0]}
              scale={[1 + moonU * 0.42, Math.max(0.25, 1 - moonU * 0.48), Math.max(0.25, 1 - moonU * 0.48)]}
            >
              <mesh>
                <sphereGeometry args={[2.1, 32, 24]} />
                <meshStandardMaterial map={moonTex} roughness={0.94} emissive="#9db4d8" emissiveIntensity={moonU * 0.25} />
              </mesh>
            </group>
            <TidalPlasmaStream
              from={[-11.5 + moonU * 6.5, 0.5, 0]}
              to={[0, 0.3, 0]}
              arch={[0, 3.6, 2.4]}
              t={t}
              chunkSize={0.095}
              count={920}
              palette="moon"
              seed="moon-st"
            />
            <BlackHoleFX
              position={[0, 0.3, 0]}
              radius={bhR}
              t={t}
              tempC={sNow.tempC}
              diskStrength={1}
              lensingStrength={1}
              jetStrength={0.95}
              diskTilt={[0.28, 0, -0.18]}
              seed="a4bh"
            />
          </group>
        )}

        {/* Approved VoxelExplosion: final planetary core flash as Earth vanishes into the 22 mm horizon */}
        {earthCollapseBlastK > 0 && earthCollapseBlastK < 3.6 && (
          <VoxelExplosion origin={[0, 0.3, 0]} k={earthCollapseBlastK} scale={2.8} life={3.2} palette="hawking" seed="ec4" />
        )}

        {/* Fred raises BOTH blocky forearms defensively when Near-Miss #5 streaks past! */}
        {buffet > 0.01 && <PovFredRig camPos={camPos} camLook={camLook} pose="brace" t={t} pull={1} />}
        <NearMissLayer events={ACT4_NEAR_MISSES} camPos={camPos} camLook={camLook} t={t} />
        <PostFX ao={0} jitter={0} strength={1.12} />
      </ThreeCanvas>

      <V003Hud t={t} chapter={stageLabel} snap={snapAct4} lines={ACT4_SEQ.lines} tags={tags} gauge={gauge} />
      <V003Voice lines={ACT4_SEQ.lines} />

      <Audio src={staticFile("sfx/v003_plasma_furnace.mp3")} loop volume={(f) => (speaking(f / fps) ? 0.06 : 0.12)} />
      <Audio src={staticFile("sfx/v003_gravity_hum.mp3")} loop volume={(f) => (speaking(f / fps) ? 0.11 : 0.20)} />
    </AbsoluteFill>
  );
};
