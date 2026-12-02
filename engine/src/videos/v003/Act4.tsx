// AWKWARD SCALE 03 · ACT 4: "THE 1-COIN EVENT HORIZON, EARTH SWALLOWED & MOON SHREDDED" (L019..L021)
//   - S16 (5.97e24 kg = 1.00 M_earth, d_s = 17.7 mm): Earth sits inside its 16,700 km Roche limit;
//     stretches into a 25M C glowing magma/ocean ribbon (> core of the Sun 15M C!)
//   - S17 (7.41e24 kg = 1.24 M_earth, d_s = 22.0 mm = 1 INDIAN RUPEE COIN!): Einstein ring + time dilation
//     + NEAR-MISS #5 (mantleBoulder streaks past Fred's orbital lens!); Earth + $110T built infrastructure vanish!
//   - S18 (1.90e27 kg = 1 Jupiter Mass, d_s = 5.64 m): Moon ripped out of its 384,400 km orbit into a silver debris ring!
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { BlackHoleFX } from "../../three/BlackHoleFX";
import { CosmicStarfield, EarthRocheBreakup, TidalPlasmaStream } from "../../three/CosmicDestructionFX";
import { NearMissLayer, nearMissBuffet, type NearMissEvent } from "../../three/NearMiss";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { procMoonTexture } from "../../three/planetTextures";
import { SoundBed, blipCue, boomCue, type Cue } from "../../kit/SoundBed";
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
  seg(S_S16, 0.01774), seg(S_S17, 0.022), seg(S_S18, 5.64),
], 0.85);
const K_G = buildPlateauKeys([
  seg(S_S16, 1.02e13), seg(S_S17, 1.26e13), seg(S_S18, 1.29e14),
], 0.85);
const K_RICHTER = buildPlateauKeys([
  seg(S_S16, 18.37), seg(S_S17, 18.46), seg(S_S18, 20.19),
], 0.85);
const K_TEMP = buildPlateauKeys([
  seg(S_S16, 24.97e6), seg(S_S17, 32.65e6), seg(S_S18, 135.1e6),
], 0.85);
const K_PROG = buildPlateauKeys([
  seg(S_S16, 0.77), seg(S_S17, 0.82), seg(S_S18, 0.87),
], 0.85);

function snapAct4(t: number): BlackHoleMetricsSnapshot {
  return {
    massKg: sampleLogKeys(K_MASS, t),
    dsMeters: sampleLogKeys(K_DS, t),
    gPull: sampleLogKeys(K_G, t),
    gaugeLabel: t >= S_S18.start ? "AT 10 m REF (2 m SWALLOWED)" : "AT 2 m DISTANCE",
    damageUsd: 110e12,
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
  const camZ = sampleKeys([[0, 21.5], [S_S17.start, 24.0], [S_S18.start, 26.5], [ACT4_DURATION, 31.0]], t);
  const camPos: V3 = [Math.sin(t * 0.16) * 2.5 + Math.sin(t * 42) * buffet, 5.2 + t * 0.05, camZ];
  const camLook: V3 = [0, 0.3, 0];

  const earthDisrupt = sampleKeys([[0, 0.25], [S_S17.start, 0.65], [S_S18.start, 1.0]], t);
  const moonU = Math.max(0, Math.min(1, (t - S_S18.start) / Math.max(1, S_S18.dur)));
  const sNow = snapAct4(t);

  const tags: HudTagDef[] = [
    { id: "t-roche", text: "EARTH INSIDE 16,700 km ROCHE LIMIT", sub: "25M °C (> CORE OF THE SUN)", at: S_S16.start + 3, until: S_S17.start - 0.3, tone: "danger" },
    { id: "t-coin22", text: "22.0 mm = 1 INDIAN ₹1 COIN", sub: "1.24 EARTH MASSES · EINSTEIN RING + TIME DILATION", at: S_S17.start + 2.5, until: S_S18.start - 0.3, tone: "danger" },
    { id: "t-moon-rip", text: "1 JUPITER MASS (318 EARTHS)", sub: "MOON TORN FROM 384,400 km ORBIT", at: S_S18.start + 3, until: ACT4_DURATION - 0.4, tone: "pink" },
  ];

  const gauge = (tt: number): MiniGaugeDef | null => {
    if (tt < S_S18.start) {
      return {
        title: "EARTH ROCHE TIDAL DISRUPTION",
        leftLabel: "16,701 km LIMIT",
        rightLabel: `${Math.round(earthDisrupt * 100)}% CONSUMED`,
        fill: earthDisrupt,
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

  const speaking = isSpeaking(ACT4_SEQ.lines);
  const cues: Cue[] = [
    { ...boomCue(S_S16.start + 3), vol: 0.52 },
    { at: MANTLE_AT - 0.35, src: "sfx/v002_near_miss_metal.mp3", vol: 0.52, len: 1.6 },
    blipCue(S_S17.start + 2.5),
    { ...boomCue(S_S18.start + 2), vol: 0.54 },
  ];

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
          <EarthRocheBreakup
            earthPos={[-6.4 + earthDisrupt * 1.4, 0, 0]}
            bhPos={[5.4, 0.4, 0]}
            earthRadius={4.3}
            bhRadius={1.25 + earthDisrupt * 0.45}
            t={t}
            disruption={earthDisrupt}
            tempC={sNow.tempC}
          />
        ) : (
          <group>
            {/* Cratered Moon ripped out of orbit & torn into a glittering silver debris stream! */}
            <group
              position={[-7.8 + moonU * 2.6, 0.5, 0]}
              scale={[1 - moonU * 0.55, 1 - moonU * 0.62, 1 - moonU * 0.62]}
              rotation={[0.2, t * 0.25, 0]}
            >
              <mesh>
                <sphereGeometry args={[2.5, 36, 24]} />
                <meshStandardMaterial map={moonTex} roughness={0.92} />
              </mesh>
            </group>
            <TidalPlasmaStream
              from={[-5.6 + moonU * 2.2, 0.5, 0]}
              to={[5.2, 0.3, 0]}
              arch={[0, 3.2, 2.2]}
              t={t}
              chunkSize={0.075}
              count={900}
              palette="moon"
              seed="a4ms"
            />
            <BlackHoleFX
              position={[5.2, 0.3, 0]}
              radius={1.9 + moonU * 0.55}
              t={t}
              tempC={sNow.tempC}
              diskStrength={1}
              lensingStrength={1}
              jetStrength={1}
              diskTilt={[0.3, 0, -0.2]}
              seed="a4mbh"
            />
          </group>
        )}

        <NearMissLayer events={ACT4_NEAR_MISSES} camPos={camPos} camLook={camLook} t={t} />
        <PostFX strength={0.74} radius={0.46} threshold={0.74} />
      </ThreeCanvas>

      <V003Hud t={t} chapter="ACT 4 · 1 COIN EVENT HORIZON" snap={snapAct4} lines={ACT4_SEQ.lines} tags={tags} gauge={gauge} />
      <V003Voice lines={ACT4_SEQ.lines} />
      <SoundBed
        music={[{ from: 0, to: ACT4_DURATION, src: "music/v001_space.mp3", vol: 0.65 }]}
        musicVol={0.18}
        voiceActive={speaking}
        cues={cues}
      />
      <Audio src={staticFile("sfx/v003_gravity_hum.mp3")} loop volume={(f) => (speaking(f / fps) ? 0.12 : 0.2)} />
    </AbsoluteFill>
  );
};
