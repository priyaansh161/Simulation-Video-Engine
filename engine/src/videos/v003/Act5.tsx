// AWKWARD SCALE 03 · ACT 5: "SOLAR SYSTEM SWALLOWED, QUIET GARAGE CALLBACK & OUTRO" (L022..L026 + 6 s Outro)
//   - S19 (1.99e30 kg = 1 Solar Mass, d_s = 5.91 km): Gauge shifts cleanly to 1 AU ORBIT! Binary Sun siphon + polar jets!
//   - S20 (4.69e35 kg = 236k M_sun, d_s = 1.39M km Sun Diameter): Mercury & Venus plunge inward; 143 G at 1 AU!
//   - S21 (3.02e39 kg = 1.52B M_sun, d_s = 60 AU Neptune Orbit): Horizon sweeps Mars, Jupiter, Saturn's rings & Neptune!
//   - Quiet Callback (L025-L026): Serene cross-dissolve back into Fred's quiet, intact residential garage lab
//     (detailed Spider-Man 2 machines powered OFF, sunny Indian avenue & intact 5-rupee coin peaceful!) -> Outro.tsx (6 s)
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { usePhysics } from "../../physics/Physics";
import type { SceneDef, V3 } from "../../physics/sim";
import { DestructiblePieces } from "../../destructible/DestructibleWorld";
import { buildIndianSandboxCityPieces, IndianSandboxBackdrop } from "../../worlds/IndianSandboxCity";
import { buildLabGaragePieces, LabGarageFloor, LAB_SINGULARITY } from "../../worlds/LabGarage";
import { BlackHoleFX } from "../../three/BlackHoleFX";
import { CosmicStarfield, SunBinarySiphon } from "../../three/CosmicDestructionFX";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { Outro, OUTRO_SECONDS } from "../../kit/Outro";
import { SoundBed, blipCue, boomCue, type Cue } from "../../kit/SoundBed";
import { flatMat, PAL } from "../../three/Flat";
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

export const ACT5_BODY_DUR = ACT5_SEQ.duration;
export const ACT5_DURATION = ACT5_BODY_DUR + OUTRO_SECONDS;

const S_S19 = shotOf(ACT5_SEQ.shots, "s19_sun");
const S_S20 = shotOf(ACT5_SEQ.shots, "s20_sunwide");
const S_S21 = shotOf(ACT5_SEQ.shots, "s21_60au");
const S_CB  = shotOf(ACT5_SEQ.shots, "callback");

// Pristine static residential garage + Indian street for quiet callback (zero forces!)
let CALM_LAB_CACHE: SceneDef | null = null;
function getCalmLab(): SceneDef {
  if (!CALM_LAB_CACHE) {
    const streetPieces = buildIndianSandboxCityPieces().filter((p) => {
      if (p.groupId === "houseW1" || p.groupId === "fenceW1" || p.id === "mbW1") return false;
      const [px, , pz] = p.pos;
      if (px < -11.2 && px > -26.5 && pz > -2.5 && pz < 12.5) return false;
      return true;
    });
    // Open the front roll-up garage door in the callback so sunny morning daylight pours into the quiet lab!
    const labPieces = buildLabGaragePieces().filter((p) => p.groupId !== "lab:door");
    CALM_LAB_CACHE = {
      key: "v003-act5-calm-garage-v1",
      duration: 1,
      fps: 30,
      gravity: 9.81,
      substeps: 1,
      ground: { top: 0.05, radius: 5000 },
      pieces: [...streetPieces, ...labPieces],
      fields: [],
    };
  }
  return CALM_LAB_CACHE;
}

const seg = (s: { start: number; dur: number }, val: number) => ({ start: s.start, end: s.start + s.dur, val });

const K_MASS = buildPlateauKeys([
  seg(S_S19, 1.9885e30), seg(S_S20, 4.688e35), seg(S_S21, 3.022e39),
], 0.85);
const K_DS = buildPlateauKeys([
  seg(S_S19, 5910), seg(S_S20, 1.393e9), seg(S_S21, 8.976e12),
], 0.85);
const K_G = buildPlateauKeys([
  seg(S_S19, 0.0006), seg(S_S20, 143), seg(S_S21, 454),
], 0.85);
const K_RICHTER = buildPlateauKeys([
  seg(S_S19, 24.37), seg(S_S20, 26.74), seg(S_S21, 27.58),
], 0.85);
const K_TEMP = buildPlateauKeys([
  seg(S_S19, 406.4e6), seg(S_S20, 819.2e6), seg(S_S21, 1.538e9),
], 0.85);
const K_PROG = buildPlateauKeys([
  seg(S_S19, 0.91), seg(S_S20, 0.96), seg(S_S21, 1.0),
], 0.85);

function snapAct5(t: number): BlackHoleMetricsSnapshot {
  if (t >= S_CB.start) {
    return {
      massKg: 0.005,
      dsMeters: 1.49e-29,
      gPull: 1.0,
      gaugeLabel: "EARTH SURFACE GRAVITY",
      damageUsd: 0,
      richter: 0,
      tempC: 25,
      scaleProgress: 0,
    };
  }
  return {
    massKg: sampleLogKeys(K_MASS, t),
    dsMeters: sampleLogKeys(K_DS, t),
    gPull: sampleLogKeys(K_G, t),
    gaugeLabel: t >= S_S21.start ? "AT 45 AU OUTER EDGE" : "AT 1 AU EARTH ORBIT",
    damageUsd: 110e12,
    richter: sampleKeys(K_RICHTER, t),
    tempC: sampleLogKeys(K_TEMP, t),
    scaleProgress: sampleKeys(K_PROG, t),
  };
}

/** Solar System outer planets (Mars, Jupiter, Saturn with rings, Neptune) spiraling into the 60 AU horizon! */
const SolarSystemSweep: React.FC<{ t: number; progress: number }> = ({ t, progress }) => {
  const planets = [
    { name: "mars", r: 9.5, sz: 0.55, col: "#d95b38", spd: 0.9 },
    { name: "jupiter", r: 14.5, sz: 1.55, col: "#d9a066", spd: 0.6 },
    { name: "saturn", r: 19.5, sz: 1.25, col: "#e6c78c", spd: 0.45, ring: true },
    { name: "neptune", r: 25.0, sz: 0.95, col: "#3b82f6", spd: 0.32 },
  ];
  const bhR = 2.6 + progress * 6.8;

  return (
    <group>
      {/* Orbital guide rings */}
      {planets.map((p) => (
        <mesh key={`orb-${p.name}`} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[p.r * (1 - progress * 0.42) - 0.08, p.r * (1 - progress * 0.42) + 0.08, 64]} />
          <meshBasicMaterial color="#7fe9ff" transparent opacity={0.22 * (1 - progress * 0.5)} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      ))}

      {/* Planets spiraling inward & vanishing as the 60 AU event horizon overtakes their orbits! */}
      {planets.map((p, i) => {
        const curR = p.r * (1 - progress * 0.65);
        if (curR < bhR * 0.95) return null;
        const ang = i * 1.65 + t * p.spd;
        const px = Math.cos(ang) * curR;
        const pz = Math.sin(ang) * curR;
        return (
          <group key={p.name} position={[px, 0, pz]}>
            <mesh material={flatMat(p.col)}>
              <icosahedronGeometry args={[p.sz, 2]} />
            </mesh>
            {p.ring && (
              <mesh rotation={[Math.PI / 2.4, 0.2, 0]}>
                <ringGeometry args={[p.sz * 1.45, p.sz * 2.35, 32]} />
                <meshBasicMaterial color="#ebd3a0" transparent opacity={0.8} side={THREE.DoubleSide} />
              </mesh>
            )}
          </group>
        );
      })}

      <BlackHoleFX
        position={[0, 0, 0]}
        radius={bhR}
        t={t}
        tempC={1.54e9}
        diskStrength={1}
        lensingStrength={1}
        jetStrength={1}
        diskTilt={[0.25, 0, -0.15]}
        seed="a5ss"
      />
    </group>
  );
};

export const V003Act5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const calmDef = useMemo(() => getCalmLab(), []);
  const calmSim = usePhysics(calmDef);

  if (t >= ACT5_BODY_DUR) {
    return (
      <Sequence from={Math.round(ACT5_BODY_DUR * fps)} durationInFrames={Math.ceil(OUTRO_SECONDS * fps)}>
        <Outro />
      </Sequence>
    );
  }

  const inCallback = t >= S_CB.start;
  const fadeToCalm = Math.exp(-Math.pow((t - S_CB.start) / 0.55, 2));
  const sweepProg = Math.max(0, Math.min(1, (t - S_S20.start) / Math.max(1, S_CB.start - S_S20.start)));

  const camPos: V3 = inCallback
    ? [-23.1, 1.78, 5.0]
    : t < S_S20.start
      ? [Math.sin(t * 0.14) * 2.5, 6.2, 24.5]
      : [Math.sin(t * 0.12) * 4.5, 16 + sweepProg * 14, 34 + sweepProg * 18];
  const camLook: V3 = inCallback
    ? [LAB_SINGULARITY[0] + 6, 1.65, LAB_SINGULARITY[2]]
    : [0, 0, 0];

  const tags: HudTagDef[] = [
    { id: "t-gauge", text: "GAUGE SHIFT: STREET → 1 AU ORBIT", sub: "1 SOLAR MASS · 5.91 km HORIZON", at: S_S19.start + 1.5, until: S_S20.start - 0.3, tone: "cyan" },
    { id: "t-sunwide", text: "EVENT HORIZON = SUN DIAMETER", sub: "236,000 M☉ · 143 G AT EARTH ORBIT", at: S_S20.start + 2, until: S_S21.start - 0.3, tone: "danger" },
    { id: "t-60au", text: "60 AU · SOLAR SYSTEM SWALLOWED", sub: "1.52B M☉ (> 300× SAGITTARIUS A*)", at: S_S21.start + 3, until: S_CB.start - 0.5, tone: "danger" },
  ];

  const speaking = isSpeaking(ACT5_SEQ.lines);
  const cues: Cue[] = [
    { ...boomCue(S_S19.start + 2), vol: 0.52 },
    blipCue(S_S20.start + 2),
    { ...boomCue(S_S21.start + 3), vol: 0.55 },
  ];

  return (
    <AbsoluteFill style={{ background: inCallback ? "#89c2ea" : "#030814" }}>
      <ThreeCanvas width={width} height={height} shadows dpr={1}>
        <FrameKick />
        {!inCallback ? (
          <>
            <color attach="background" args={["#030814"]} />
            <PerspectiveCamera makeDefault position={camPos} fov={54} near={0.2} far={900} onUpdate={(c) => c.lookAt(...camLook)} />
            <ambientLight intensity={0.42} />
            <directionalLight position={[18, 28, 18]} intensity={1.35} />
            <CosmicStarfield radius={180} count={2400} seed="a5cs" />
            {t < S_S20.start ? (
              <SunBinarySiphon sunPos={[-7.2, 0.3, 0]} bhPos={[6.2, 0.2, 0]} sunRadius={4.6} bhRadius={1.55} t={t} />
            ) : (
              <SolarSystemSweep t={t} progress={sweepProg} />
            )}
          </>
        ) : (
          <>
            <PerspectiveCamera makeDefault position={camPos} fov={56} near={0.1} far={4000} onUpdate={(c) => c.lookAt(...camLook)} />
            <IndianSandboxBackdrop storm={0} />
            <LabGarageFloor />
            <pointLight position={[-18.5, 3.6, 5.0]} color="#fff7e6" intensity={5.2} distance={18} decay={1.5} />
            {calmSim && <DestructiblePieces sim={calmSim} t={0} />}
            {/* Untouched 5-gram coin resting peacefully on the console desk! */}
            <mesh position={[-20.5, 1.03, 4.75]} material={flatMat(PAL.yellow)}>
              <cylinderGeometry args={[0.09, 0.09, 0.025, 12]} />
            </mesh>
          </>
        )}
        <PostFX strength={inCallback ? 0.35 : 0.74} radius={0.46} threshold={0.75} />
      </ThreeCanvas>

      {/* Serene luminous dissolve into quiet sunny garage callback */}
      {fadeToCalm > 0.01 && (
        <AbsoluteFill style={{ background: `rgba(240,248,255,${Math.min(1, fadeToCalm * 1.1).toFixed(3)})`, pointerEvents: "none" }} />
      )}

      <V003Hud
        t={t}
        chapter={inCallback ? "BACK IN FRED'S GARAGE LAB" : "ACT 5 · SOLAR SYSTEM"}
        snap={snapAct5}
        lines={ACT5_SEQ.lines}
        tags={tags}
        opacity={inCallback ? 0.82 : 1}
      />
      <V003Voice lines={ACT5_SEQ.lines} />
      <SoundBed
        music={[
          { from: 0, to: S_CB.start, src: "music/v001_space.mp3", vol: 0.65 },
          { from: S_CB.start, to: ACT5_BODY_DUR, src: "music/v001_earth.mp3", vol: 0.45 },
        ]}
        musicVol={0.18}
        voiceActive={speaking}
        cues={cues}
      />
      {!inCallback && (
        <Audio src={staticFile("sfx/v003_gravity_hum.mp3")} loop volume={(f) => (speaking(f / fps) ? 0.12 : 0.19)} />
      )}
    </AbsoluteFill>
  );
};
