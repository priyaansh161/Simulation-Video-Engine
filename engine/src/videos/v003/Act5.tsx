// AWKWARD SCALE 03 · PART 5: "SOLAR SYSTEM SWALLOWED & QUIET SUNNY GARAGE CALLBACK + OUTRO" (L022..L026)
// Seamless zero-cut continuation from Part 4:
//   - Starts at EXACT Part 4 end state: camPos=[0, 7.5, 31.0], camLook=[0, 0.3, 0], BlackHoleFX at [0, 0.3, 0], radius=2.0!
//   - Smoothly pulls back & pans to reveal the Sun developing a directional tidal teardrop bulge (`SunBinarySiphon`) ->
//     1.39M km Sun-diameter horizon (partial-arc colossal scale framing!) -> 60 AU Solar System swallowed ->
//     warm dissolve back inside Fred's sunlit residential garage lab (Fred checking his wristwatch next to the intact coin!) + Outro.
//   - Zero "ACT 5" HUD labels; 100% original grounded Episode 03 audio (zero v002 tornado sounds).
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { BlackHoleFX } from "../../three/BlackHoleFX";
import { PovFredRig } from "../../three/BlockyFred";
import { CosmicStarfield, SunBinarySiphon } from "../../three/CosmicDestructionFX";
import { buildIndianSandboxCityPieces, IndianSandboxBackdrop } from "../../worlds/IndianSandboxCity";
import { buildLabGaragePieces, LabGarageFloor } from "../../worlds/LabGarage";
import { DestructiblePieces } from "../../destructible/DestructibleWorld";
import { usePhysics } from "../../physics/Physics";
import type { SceneDef, V3 } from "../../physics/sim";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { Outro } from "../../kit/Outro";
import { isSpeaking } from "../../lib/pacing";
import {
  ACT5_SEQ,
  buildPlateauKeys,
  sampleKeys,
  sampleLogKeys,
  shotOf,
  type BlackHoleMetricsSnapshot,
} from "./data";
import { V003Hud, type HudTagDef } from "./Hud";
import { V003Voice } from "./VoiceTrack";

const OUTRO_SEC = 6.0;
export const ACT5_DURATION = ACT5_SEQ.duration + OUTRO_SEC;

const S_S19 = shotOf(ACT5_SEQ.shots, "s19_sun");
const S_S20 = shotOf(ACT5_SEQ.shots, "s20_sunwide");
const S_S21 = shotOf(ACT5_SEQ.shots, "s21_60au");
const S_CB = shotOf(ACT5_SEQ.shots, "callback");

const seg = (s: { start: number; dur: number }, val: number) => ({ start: s.start, end: s.start + s.dur, val });

const K_MASS = buildPlateauKeys([
  seg(S_S19, 1.9885e30), seg(S_S20, 4.71e35), seg(S_S21, 3.03e39), seg(S_CB, 0.005),
], 0.85);
const K_DS = buildPlateauKeys([
  seg(S_S19, 5906), seg(S_S20, 1.393e9), seg(S_S21, 60.0 * 1.495978707e11), seg(S_CB, 1e-29),
], 0.85);
const K_G = buildPlateauKeys([
  seg(S_S19, 0.0006), seg(S_S20, 143.0), seg(S_S21, 454.0), seg(S_CB, 1.0),
], 0.85);
const K_DMG = buildPlateauKeys([
  seg(S_S19, 110e12), seg(S_S20, 110e12), seg(S_S21, 110e12), seg(S_CB, 0),
], 0.85);
const K_RICHTER = buildPlateauKeys([
  seg(S_S19, 22.3), seg(S_S20, 25.0), seg(S_S21, 27.6), seg(S_CB, 0),
], 0.85);
const K_TEMP = buildPlateauKeys([
  seg(S_S19, 406e6), seg(S_S20, 820e6), seg(S_S21, 1.54e9), seg(S_CB, 26),
], 0.85);
const K_PROG = buildPlateauKeys([
  seg(S_S19, 0.90), seg(S_S20, 0.95), seg(S_S21, 1.0), seg(S_CB, 0.0),
], 0.85);

function snapAct5(t: number): BlackHoleMetricsSnapshot {
  const gaugeLabel =
    t < S_S20.start ? "ORBITAL PULL AT 1 AU" :
    t < S_S21.start ? "ORBITAL PULL AT 1 AU" :
    t < S_CB.start ? "ORBITAL PULL AT 45 AU" :
    "EARTH SURFACE GRAVITY";
  return {
    massKg: sampleLogKeys(K_MASS, t),
    dsMeters: sampleLogKeys(K_DS, t),
    gPull: sampleLogKeys(K_G, t),
    gaugeLabel,
    damageUsd: sampleLogKeys(K_DMG, t),
    richter: sampleKeys(K_RICHTER, t),
    tempC: sampleLogKeys(K_TEMP, t),
    scaleProgress: sampleKeys(K_PROG, t),
  };
}

function buildQuietStreetScene(): SceneDef {
  const cityPieces = buildIndianSandboxCityPieces().filter((p) => p.groupId !== "houseW1");
  const labPieces = buildLabGaragePieces();
  return {
    key: "v003-act5-quiet-lab-v5",
    duration: 4,
    fps: 30,
    pieces: [...labPieces, ...cityPieces],
    fields: [],
  };
}

const PLANET_RINGS: [number, string, number][] = [
  [5.5, "#b5a695", 0.35],
  [7.8, "#e6c98c", 0.48],
  [10.8, "#d97b54", 0.42],
  [15.2, "#e0b36a", 0.95],
  [19.5, "#dfd0a8", 0.82],
  [24.0, "#7fe9ff", 0.62],
  [28.5, "#4277d6", 0.60],
];

export const V003Act5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const quietScene = useMemo(buildQuietStreetScene, []);
  const quietSim = usePhysics(quietScene);

  const inSpace = t < S_CB.start;
  const inCallback = t >= S_CB.start && t < ACT5_SEQ.duration;
  const inOutro = t >= ACT5_SEQ.duration;

  const cbFlash = Math.exp(-Math.pow((t - S_CB.start) / 0.9, 2));
  const sNow = snapAct5(t);

  // ONE continuous unbroken cosmic pullback from Part 4 exact end ([0, 7.5, 31.0], bh=[0, 0.3, 0], r=2.0) -> Solar System 60 AU!
  const sunIntro = sampleKeys([[0, 0], [3.5, 1]], t);
  const sunSiphoned = sampleKeys([[0, 0], [S_S20.start - 3, 0], [S_S20.start + 2.5, 1]], t);
  const sunScale = Math.max(0.001, (1 - sunSiphoned) * sunIntro);
  const bhX = 0; // stays dead center [0, 0.3, 0] across Part 4 -> Part 5 S19 -> S20 -> S21!
  const sunX = -16.5 + 6.5 * sunIntro + sunSiphoned * 8.5;
  const orbitFade = sampleKeys([[0, 0], [S_S20.start - 1.5, 0], [S_S20.start + 3.0, 1]], t);

  const spaceCamPos: V3 = [
    Math.sin(t * 0.14) * 1.4 * sunIntro,
    sampleKeys([[0, 7.5], [S_S20.start, 14.5], [S_S21.start, 24.0], [S_CB.start, 36.0]], t),
    sampleKeys([[0, 31.0], [S_S20.start, 40.0], [S_S21.start, 56.0], [S_CB.start, 78.0]], t),
  ];
  const spaceCamLook: V3 = [0, sampleKeys([[0, 0.3], [S_S20.start, 0.0]], t), 0];
  const spaceBhR = sampleKeys([[0, 2.0], [S_S20.start, 2.9], [S_S21.start, 5.4], [S_CB.start, 10.8]], t);

  const cbCamPos: V3 = [-23.0, 1.9, 5.0];
  const cbCamLook: V3 = [-16.8, 1.85, 5.0];

  const tags: HudTagDef[] = [
    { id: "t-sun-siphon", text: "GAUGE SHIFT: STREET → 1 AU ORBIT", sub: "1.0 SOLAR MASS · 5.91 km HORIZON SIPHONS THE SUN", at: S_S19.start + 3, until: S_S20.start - 0.3, tone: "cyan" },
    { id: "t-sun-diam", text: "EVENT HORIZON = SUN DIAMETER", sub: "1.39M km · 236,000 SOLAR MASSES", at: S_S20.start + 3, until: S_S21.start - 0.3, tone: "pink" },
    { id: "t-sgr", text: "> 300× SAGITTARIUS A*", sub: "60.0 AU · ENTIRE SOLAR SYSTEM SWALLOWED", at: S_S21.start + 3, until: S_CB.start - 0.3, tone: "danger" },
  ];

  const stageLabel =
    t < S_S20.start ? "1 SOLAR MASS · BINARY SUN SIPHON" :
    t < S_S21.start ? "SUN-DIAMETER HORIZON · 1.39M km" :
    inSpace ? "SOLAR SYSTEM SWALLOWED · 60 AU" :
    "FRED'S GARAGE LAB · BACK TO NORMAL";

  const speaking = isSpeaking(ACT5_SEQ.lines);

  return (
    <AbsoluteFill style={{ background: inCallback ? "#87c0e8" : "#030814" }}>
      {!inOutro && (
        <ThreeCanvas width={width} height={height} shadows dpr={1}>
          <FrameKick />
          {inSpace && (
            <>
              <color attach="background" args={["#030814"]} />
              <PerspectiveCamera makeDefault position={spaceCamPos} fov={54} near={0.2} far={1400} onUpdate={(c) => c.lookAt(...spaceCamLook)} />
              <ambientLight intensity={0.44} />
              <CosmicStarfield radius={260} count={2400} seed="a5s1" />

              {/* Sun smoothly enters from left, bulges & siphons straight into center BlackHoleFX! */}
              {sunScale > 0.02 && (
                <group>
                  <SunBinarySiphon
                    sunPos={[sunX, 0.3, 0]}
                    bhPos={[bhX, 0.3, 0]}
                    sunRadius={4.5 * sunScale}
                    bhRadius={spaceBhR}
                    t={t}
                  />
                </group>
              )}

              {/* Once Sun is absorbed, central BlackHoleFX keeps growing smoothly right in place! */}
              {sunScale <= 0.02 && (
                <BlackHoleFX
                  position={[bhX, 0.3, 0]}
                  radius={spaceBhR}
                  t={t}
                  tempC={sNow.tempC}
                  diskStrength={1}
                  lensingStrength={1}
                  jetStrength={1}
                  diskTilt={[0.28, 0, -0.18]}
                  seed="sbbh"
                />
              )}

              {/* Planetary orbits fade in continuously around the growing singularity -> collapse inward at 60 AU! */}
              {orbitFade > 0.02 && PLANET_RINGS.map(([r, col, sz], idx) => {
                const sw = Math.max(0, (t - S_S21.start) / Math.max(1, S_S21.dur));
                const curR = r * Math.max(0.06, 1 - sw * 0.94);
                const ang = t * (0.42 - idx * 0.04) + idx * 1.1;
                return (
                  <group key={idx}>
                    <mesh rotation={[-Math.PI / 2, 0, 0]}>
                      <ringGeometry args={[curR - 0.05, curR + 0.05, 64]} />
                      <meshBasicMaterial color="#4ec9ff" transparent opacity={0.2 * orbitFade * (1 - sw * 0.7)} side={THREE.DoubleSide} />
                    </mesh>
                    {curR > 2.2 && (
                      <mesh position={[Math.cos(ang) * curR, 0.3, Math.sin(ang) * curR]}>
                        <icosahedronGeometry args={[sz * orbitFade, 1]} />
                        <meshBasicMaterial color={col} />
                      </mesh>
                    )}
                  </group>
                );
              })}
            </>
          )}

          {inCallback && (
            <>
              <PerspectiveCamera makeDefault position={cbCamPos} fov={56} near={0.12} far={1800} onUpdate={(c) => c.lookAt(...cbCamLook)} />
              <IndianSandboxBackdrop detail={false} storm={0} night={0} groundHeat={0} focus={[-19.5, 0, 5]} />
              <LabGarageFloor detail={false} />
              <pointLight position={[-19.5, 4.1, 6.5]} color="#fff1d0" intensity={16} distance={18} decay={2} />
              {quietSim && <DestructiblePieces sim={quietSim} t={0} />}
              {/* Calm Fred checking his wristwatch back in his intact sunlit garage! */}
              <PovFredRig camPos={cbCamPos} camLook={cbCamLook} pose="checkWatch" t={t} pull={0} />
            </>
          )}
          <PostFX ao={0} jitter={0} strength={inCallback ? 0.42 : 1.12} />
        </ThreeCanvas>
      )}

      {cbFlash > 0.02 && (
        <AbsoluteFill style={{ background: `rgba(255, 250, 240, ${Math.min(0.95, cbFlash)})`, pointerEvents: "none" }} />
      )}

      {!inOutro && (
        <V003Hud
          t={t}
          chapter={stageLabel}
          snap={snapAct5}
          lines={ACT5_SEQ.lines}
          tags={tags}
          opacity={inCallback ? sampleKeys([[S_CB.start, 0.9], [ACT5_SEQ.duration - 1.5, 0.9], [ACT5_SEQ.duration, 0]], t) : 1}
        />
      )}

      <V003Voice lines={ACT5_SEQ.lines} />

      <Sequence from={Math.round(ACT5_SEQ.duration * fps)} durationInFrames={Math.round(OUTRO_SEC * fps)}>
        <Outro line="Next: What If Gravity Turned Off for 60 Seconds?" grain />
      </Sequence>

      <Audio
        src={staticFile("sfx/v003_gravity_hum.mp3")}
        loop
        volume={(f) => {
          const sec = f / fps;
          if (sec >= S_CB.start) return 0;
          return speaking(sec) ? 0.10 : 0.19;
        }}
      />
    </AbsoluteFill>
  );
};
