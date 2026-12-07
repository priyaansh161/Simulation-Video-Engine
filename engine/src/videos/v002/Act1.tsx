// AWKWARD SCALE 02 · COLD OPEN + ACT 1: "STREET LEVEL — THE FIRST CRACKS" (EF 0.0 -> EF 2.0)
// 100% continuous progression:
//   1. Cold Open (L001..L003): High-orbit EF 9.8 planetary vortex hook -> seamless rapid dive-rewind through
//      clouds -> lands smoothly at eye-level POV on sunny Main Avenue (EF 0.0).
//   2. Act 1 (L004..L009): Decimal-by-decimal escalation on hollow destructible SandboxCity (Rapier vortexField):
//      EF 0.0 (rules) -> EF 0.4 (bins lift) -> EF 0.8 (fences/awnings + NEAR-MISS #1: Stop Sign) ->
//      EF 1.2 (roofs peel exposing hollow attics + pressure-drop gauge) ->
//      EF 1.6 (trees strip green + NEAR-MISS #2: Sheared Steel Lamppost) ->
//      EF 2.0 (parked sedans lift into orbit; camera glides smoothly back & up to hand off cleanly to Act 2).
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import { usePhysics } from "../../physics/Physics";
import { vortexField } from "../../physics/fields";
import type { SceneDef, V3 } from "../../physics/sim";
import { DestructiblePieces } from "../../destructible/DestructibleWorld";
import { buildSandboxCityPieces, SandboxCityBackdrop } from "../../worlds/SandboxCity";
import { TornadoFX } from "../../three/TornadoFX";
import { NearMissLayer, nearMissBuffet, type NearMissEvent } from "../../three/NearMiss";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { procEarthTexture } from "../../three/planetTextures";
import { Title } from "../../kit/Text";
import { SoundBed, blipCue, type Cue } from "../../kit/SoundBed";
import { isSpeaking } from "../../lib/pacing";
import { at } from "../../lib/voice";
import {
  ACT1_SEQ,
  VO_TRACKS,
  linePlacement,
  sampleKeys,
  sampleLogKeys,
  shotOf,
  type TornadoMetricsSnapshot,
} from "./data";
import { V002Hud, type HudTagDef, type MiniGaugeDef } from "./Hud";
import { V002Voice } from "./VoiceTrack";

export const ACT1_DURATION = ACT1_SEQ.duration;

const S_ORBIT = shotOf(ACT1_SEQ.shots, "cold_orbit");
const S_DIVE = shotOf(ACT1_SEQ.shots, "cold_dive");
const S_LAND = shotOf(ACT1_SEQ.shots, "cold_land");
const S_EF00 = shotOf(ACT1_SEQ.shots, "ef00_rules");
const S_EF04 = shotOf(ACT1_SEQ.shots, "ef04_bins");
const S_EF08 = shotOf(ACT1_SEQ.shots, "ef08_sign");
const S_EF12 = shotOf(ACT1_SEQ.shots, "ef12_roofs");
const S_EF16 = shotOf(ACT1_SEQ.shots, "ef16_lamp");
const S_EF20 = shotOf(ACT1_SEQ.shots, "ef20_cars");

const L6 = linePlacement(ACT1_SEQ.lines, "L006");
const L8 = linePlacement(ACT1_SEQ.lines, "L008");

// Time when dive-rewind pierces the cloud deck into the 3D city world (zero hard cut: white cloud veil peaks here!)
const T_CLOUD_CROSS = S_DIVE.start + S_DIVE.dur * 0.56;
// Time when Act 1 street physics begins advancing from t=0 (during cold dive/land, city stays pristine at simT=0!)
const T_SIM_START = S_EF00.start;
const SIM_DUR = Math.ceil(ACT1_DURATION - T_SIM_START + 2);

// Word-synced POV near-misses (exact millisecond match to ElevenLabs .words.json!)
const STOP_SIGN_AT = L6.start + at(VO_TRACKS.L006, "stop") + 0.42;
const LAMPPOST_AT = L8.start + at(VO_TRACKS.L008, "whips") + 0.12;

const ACT1_NEAR_MISSES: NearMissEvent[] = [
  { id: "nm-stop", kind: "stopSign", at: STOP_SIGN_AT, dur: 1.35, side: 1 },
  { id: "nm-lamp", kind: "lamppost", at: LAMPPOST_AT, dur: 1.5, side: -1 },
];

// Progressive tornado physics curves on simT = [0 .. SIM_DUR] (matches EF 0.0 -> EF 2.0)
const tRel = (s: { start: number }) => Math.max(0, s.start - T_SIM_START);
const VORTEX_X: [number, number][] = [
  [0, 1.5], [tRel(S_EF04), -1.0], [tRel(S_EF08), 1.4],
  [tRel(S_EF12), -1.6], [tRel(S_EF16), 1.2], [tRel(S_EF20), -0.8], [SIM_DUR, 0.5],
];
const VORTEX_Z: [number, number][] = [
  [0, -82], [tRel(S_EF04), -64], [tRel(S_EF08), -44],
  [tRel(S_EF12), -30], [tRel(S_EF16), -24], [tRel(S_EF20), -18], [SIM_DUR, -16],
];
const VORTEX_R: [number, number][] = [
  [0, 2.5], [tRel(S_EF04), 3.8], [tRel(S_EF08), 5.4],
  [tRel(S_EF12), 7.4], [tRel(S_EF16), 9.0], [tRel(S_EF20), 10.8], [SIM_DUR, 12.2],
];
const VORTEX_W: [number, number][] = [
  [0, 28], [tRel(S_EF04), 40], [tRel(S_EF08), 52],
  [tRel(S_EF12), 66], [tRel(S_EF16), 78], [tRel(S_EF20), 90], [SIM_DUR, 98],
];
const VORTEX_H: [number, number][] = [
  [0, 74], [tRel(S_EF08), 86], [tRel(S_EF16), 102], [SIM_DUR, 118],
];

const vortexCenter = (st: number): [number, number] => [sampleKeys(VORTEX_X, st), sampleKeys(VORTEX_Z, st)];
const vortexRadius = (st: number) => sampleKeys(VORTEX_R, st);
const vortexWind = (st: number) => sampleKeys(VORTEX_W, st);
const vortexHeight = (st: number) => sampleKeys(VORTEX_H, st);

let ACT1_SCENE_CACHE: SceneDef | null = null;
function getAct1Scene(): SceneDef {
  if (!ACT1_SCENE_CACHE) {
    ACT1_SCENE_CACHE = {
      key: "v002-act1-street-v2",
      duration: SIM_DUR,
      fps: 30,
      gravity: 9.81,
      substeps: 1,
      ground: { top: 0.05, radius: 5000 },
      pieces: buildSandboxCityPieces(),
      fields: [
        vortexField({
          id: "act1-tornado",
          center: vortexCenter,
          coreRadius: vortexRadius,
          windSpeed: vortexWind,
          height: vortexHeight,
          spin: 1,
          updraftRatio: 0.42,
          suctionRatio: 0.36,
        }),
      ],
    };
  }
  return ACT1_SCENE_CACHE;
}

// Verified metrics keyframes (exact match to numbers.json) — includes rewind spin during Cold Open!
const METRIC_EF: [number, number][] = [
  [0, 9.8], [S_DIVE.start, 9.8], [S_LAND.start, 0.0],
  [S_EF00.start, 0.0], [S_EF04.start + 1, 0.4], [S_EF08.start + 1, 0.8],
  [S_EF12.start + 1, 1.2], [S_EF16.start + 1, 1.6], [S_EF20.start + 1, 2.0], [ACT1_DURATION, 2.3],
];
const METRIC_WIND: [number, number][] = [
  [0, 32000], [S_DIVE.start, 32000], [S_LAND.start, 105],
  [S_EF00.start, 105], [S_EF04.start + 1, 120], [S_EF08.start + 1, 136],
  [S_EF12.start + 1, 154], [S_EF16.start + 1, 172], [S_EF20.start + 1, 195], [ACT1_DURATION, 212],
];
const METRIC_WIDTH: [number, number][] = [
  [0, 19000000], [S_DIVE.start, 19000000], [S_LAND.start, 6],
  [S_EF00.start, 6], [S_EF04.start + 1, 10], [S_EF08.start + 1, 16],
  [S_EF12.start + 1, 26], [S_EF16.start + 1, 42], [S_EF20.start + 1, 68], [ACT1_DURATION, 95],
];
const METRIC_PCORE: [number, number][] = [
  [0, 0], [S_DIVE.start, 0], [S_LAND.start, 1005.7],
  [S_EF00.start, 1005.7], [S_EF04.start + 1, 1003.5], [S_EF08.start + 1, 1000.7],
  [S_EF12.start + 1, 997.1], [S_EF16.start + 1, 993.1], [S_EF20.start + 1, 987.4], [ACT1_DURATION, 983.0],
];
const METRIC_RICHTER: [number, number][] = [
  [0, 13.7], [S_DIVE.start, 13.7], [S_LAND.start, 0.54],
  [S_EF00.start, 0.54], [S_EF04.start + 1, 1.03], [S_EF08.start + 1, 1.48],
  [S_EF12.start + 1, 1.94], [S_EF16.start + 1, 2.37], [S_EF20.start + 1, 2.81], [ACT1_DURATION, 3.12],
];
const METRIC_DMG: [number, number][] = [
  [0, 88e12], [S_DIVE.start, 88e12], [S_LAND.start, 0],
  [S_EF00.start, 0], [S_EF04.start + 2, 8500], [S_EF08.start + 2, 45000],
  [S_EF12.start + 2, 260000], [S_EF16.start + 2, 1.2e6], [S_EF20.start + 2, 4.5e6], [ACT1_DURATION, 11e6],
];

function snapAct1(t: number): TornadoMetricsSnapshot {
  const ef = sampleKeys(METRIC_EF, t);
  const windKmh = sampleLogKeys(METRIC_WIND, t);
  const mach = windKmh / 3.6 / 343;
  return {
    ef,
    windKmh,
    mach,
    widthM: sampleLogKeys(METRIC_WIDTH, t),
    pCoreHpa: sampleKeys(METRIC_PCORE, t),
    tempC: 20 + Math.max(0, mach * mach * 58),
    richter: sampleKeys(METRIC_RICHTER, t),
    damageUsd: t < S_EF04.start && t > S_LAND.start ? 0 : sampleLogKeys(METRIC_DMG, t),
    showTemp: t < S_DIVE.start + 1.5,
  };
}

/** High-orbit Cold Open scene: flat stylized Earth + glowing planetary vortex + orbital dust ring + dive into cloud deck. */
const ColdOpenOrbit: React.FC<{ t: number }> = ({ t }) => {
  const earthTex = useMemo(() => procEarthTexture(), []);
  const diveU = Math.max(0, Math.min(1, (t - S_DIVE.start) / Math.max(0.1, T_CLOUD_CROSS - S_DIVE.start)));
  const easeDive = diveU * diveU * (3 - 2 * diveU);

  const camDist = 33 - easeDive * 18.5;
  const camY = 9.5 - easeDive * 6.5;
  const camX = -6.5 + easeDive * 5.0;

  // Deterministic starfield & glowing orbital debris ring
  const stars = useMemo(() => Array.from({ length: 240 }, (_, i) => {
    const a = random(`st_a${i}`) * Math.PI * 2;
    const b = (random(`st_b${i}`) - 0.5) * Math.PI;
    const r = 180 + random(`st_r${i}`) * 140;
    return [Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r] as V3;
  }), []);

  const ringBits = useMemo(() => Array.from({ length: 90 }, (_, i) => ({
    a0: (i / 90) * Math.PI * 2 + random(`rb_a${i}`) * 0.2,
    r: 12.2 + random(`rb_r${i}`) * 4.8,
    y: (random(`rb_y${i}`) - 0.5) * 1.4,
    s: 0.14 + random(`rb_s${i}`) * 0.28,
  })), []);

  return (
    <>
      <PerspectiveCamera
        makeDefault
        fov={50 + easeDive * 24}
        near={0.1}
        far={2000}
        position={[camX, camY, camDist]}
        onUpdate={(c) => c.lookAt(0, 1.5 - easeDive * 0.8, 0)}
      />
      <ambientLight intensity={0.45} />
      <directionalLight position={[32, 18, 22]} intensity={2.4} color="#fff2d6" />

      {/* Crisp low-poly starfield */}
      {stars.map((p, i) => (
        <mesh key={`s${i}`} position={p}>
          <boxGeometry args={[0.45, 0.45, 0.45]} />
          <meshBasicMaterial color={i % 4 === 0 ? "#bfe6ff" : "#ffffff"} />
        </mesh>
      ))}

      {/* Stylized Earth globe */}
      <mesh rotation={[0.25, t * 0.08 - 1.5, 0.15]}>
        <sphereGeometry args={[9.5, 36, 24]} />
        <meshStandardMaterial map={earthTex} roughness={0.95} flatShading />
      </mesh>

      {/* Colossal glowing amber-and-white planetary vortex arcing dramatically sideways off Earth's upper limb */}
      <group position={[3.2, 4.6, 5.2]} rotation={[0.32, 0.25, -0.78]}>
        {Array.from({ length: 14 }, (_, i) => {
          const f = i / 13;
          const r0 = 0.55 + Math.pow(f, 1.35) * 3.8;
          const r1 = 0.55 + Math.pow((i + 1) / 14, 1.35) * 3.8;
          const hot = f < 0.45;
          return (
            <mesh key={`pv${i}`} position={[0, f * 9.2, 0]} rotation={[0, t * (4.2 - f * 1.8) + i * 0.5, 0]}>
              <cylinderGeometry args={[r1, r0, 0.85, 9]} />
              <meshStandardMaterial
                color={hot ? "#e87e3a" : "#9ec4e0"}
                emissive={hot ? "#c94c14" : "#3a78a8"}
                emissiveIntensity={hot ? 0.45 : 0.24}
                flatShading
                roughness={0.95}
                transparent
                opacity={0.84 - f * 0.28}
              />
            </mesh>
          );
        })}
      </group>

      {/* Glowing orbital debris ring stripped from Earth's cities */}
      <group rotation={[0.28, t * 0.32, 0.18]}>
        {ringBits.map((b, i) => (
          <mesh
            key={`rb${i}`}
            position={[Math.cos(b.a0 + t * 0.4) * b.r, b.y, Math.sin(b.a0 + t * 0.4) * b.r]}
            rotation={[t + i, b.a0, i]}
          >
            <icosahedronGeometry args={[b.s, 0]} />
            <meshStandardMaterial color="#f5bd6e" emissive="#d96a1c" emissiveIntensity={0.48} flatShading roughness={0.9} />
          </mesh>
        ))}
      </group>
    </>
  );
};

export const V002Act1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const def = useMemo(() => getAct1Scene(), []);
  const sim = usePhysics(def);

  const inOrbit = t < T_CLOUD_CROSS;
  const simT = Math.max(0, t - T_SIM_START);

  // Seamless white-cyan cloud-deck pierce veil bridging orbit dive -> street descent (zero hard jump cut!)
  const cloudVeil = interpolate(
    t,
    [T_CLOUD_CROSS - 1.1, T_CLOUD_CROSS - 0.12, T_CLOUD_CROSS + 0.18, T_CLOUD_CROSS + 1.4],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Street camera: descends smoothly from 92 m down to eye-level 1.75 m during dive-rewind,
  // then holds grounded first-person street POV with gentle wind sway, backing smoothly up to 6.2 m at EF 2.0
  // so Act 2 picks up from the EXACT same position!
  const camPos = useMemo<V3>(() => {
    if (t < S_LAND.start) {
      const u = Math.max(0, Math.min(1, (t - T_CLOUD_CROSS) / Math.max(0.1, S_LAND.start - T_CLOUD_CROSS)));
      const e = 1 - Math.pow(1 - u, 3);
      return [-1.5, 92 - e * 90.25, 42 - e * 20.5];
    }
    const basePos: V3 = [
      sampleKeys([[S_LAND.start, -1.5], [S_EF12.start, -1.5], [S_EF16.start, -3.2], [S_EF20.start, -5.8], [ACT1_DURATION, -8.5]], t),
      sampleKeys([[S_LAND.start, 1.75], [S_EF12.start, 2.0], [S_EF16.start, 4.2], [S_EF20.start, 7.2], [ACT1_DURATION, 10.5]], t),
      sampleKeys([[S_LAND.start, 21.5], [S_EF12.start, 23.0], [S_EF16.start, 28.5], [S_EF20.start, 34.5], [ACT1_DURATION, 39.5]], t),
    ];
    // Energy-driven street vibration + near-miss lens air-buffet
    const wNow = vortexWind(simT);
    const windVib = Math.max(0, (wNow - 35) / 140) * 0.085;
    const nm = nearMissBuffet(ACT1_NEAR_MISSES, t);
    const amp = windVib + nm;
    return [
      basePos[0] + Math.sin(t * 21.3) * amp + Math.sin(t * 1.1) * 0.06,
      basePos[1] + Math.cos(t * 18.7) * amp * 0.7 + Math.sin(t * 1.7) * 0.03,
      basePos[2] + Math.sin(t * 15.9) * amp * 0.4,
    ];
  }, [t, simT]);

  const camLook = useMemo<V3>(() => {
    const vc = vortexCenter(simT);
    const lookZ = sampleKeys([[S_LAND.start, -42], [S_EF08.start, -34], [S_EF16.start, -18], [ACT1_DURATION, -12]], t);
    const lookY = sampleKeys([[S_LAND.start, 6.2], [S_EF12.start, 7.2], [S_EF20.start, 9.0], [ACT1_DURATION, 10.5]], t);
    return [vc[0] * 0.35, lookY, lookZ];
  }, [t, simT]);

  const cx = useMemo(() => vortexCenter(simT), [simT]);
  const rCore = vortexRadius(simT);
  const wSpd = vortexWind(simT);
  const fH = vortexHeight(simT);
  // Sunny toy-diorama sky at EF 0.0 gradually broods into storm overcast by EF 2.0
  const storm = sampleKeys([
    [T_SIM_START, 0.0], [S_EF04.start, 0.08], [S_EF08.start, 0.22],
    [S_EF12.start, 0.44], [S_EF16.start, 0.62], [ACT1_DURATION, 0.78],
  ], t);

  // Word-synced milestone tags & contextual mini-infographics
  const tags = useMemo<HudTagDef[]>(() => [
    { id: "t-ef04", text: "EF 0.4 · 120 KM/H", sub: "CLUTTER & BINS LIFT", at: S_EF04.start + 0.5, until: S_EF08.start - 0.3, tone: "cyan" },
    { id: "t-sign", text: "NEAR-MISS · STOP SIGN", sub: "FLAT SURFACES ACT LIKE SAILS", at: STOP_SIGN_AT - 0.1, until: S_EF12.start - 0.3, tone: "danger" },
    { id: "t-ef12", text: "EF 1.2 · PRESSURE DROP LIFT", sub: "ROOFS SUCKED UPWARD", at: S_EF12.start + 1.8, until: S_EF16.start - 0.3, tone: "cyan" },
    { id: "t-lamp", text: "NEAR-MISS · STEEL LAMPPOST", sub: "SHEARED AT 172 KM/H", at: LAMPPOST_AT - 0.1, until: S_EF20.start - 0.3, tone: "danger" },
    { id: "t-cars", text: "EF 2.0 · 1,500 KG CARS LOFTED", sub: "$4.5M PUBLIC DAMAGE", at: S_EF20.start + 1.2, until: ACT1_DURATION, tone: "pink" },
  ], []);

  const gauge = (tt: number): MiniGaugeDef | null => {
    if (tt >= S_EF12.start && tt < S_EF16.start) {
      const k = Math.min(1, (tt - S_EF12.start) / Math.max(1, S_EF12.dur));
      return {
        title: "BERNOULLI ROOF UPLIFT",
        leftLabel: "1,013 hPa INDOOR",
        rightLabel: `${(1001 - k * 5).toFixed(0)} hPa OVER ROOF`,
        fill: 0.35 + k * 0.55,
      };
    }
    if (tt >= S_EF20.start) {
      const k = Math.min(1, (tt - S_EF20.start) / Math.max(1, S_EF20.dur));
      return {
        title: "VEHICLE LIFT THRESHOLD",
        leftLabel: "1,500 KG SEDAN",
        rightLabel: k > 0.35 ? "AIRBORNE" : "ROCKING",
        fill: 0.55 + k * 0.45,
        hot: k > 0.35,
      };
    }
    return null;
  };

  // Sound cues synced to exact milestones & near-misses
  const cues = useMemo<Cue[]>(() => [
    { src: "sfx/earth_zoom.mp3", at: S_DIVE.start + 0.2, vol: 0.75, len: 5 },
    blipCue(S_EF04.start + 0.5),
    { src: "sfx/v002_near_miss_metal.mp3", at: Math.max(0, STOP_SIGN_AT - 0.35), vol: 0.95, len: 2.5 },
    blipCue(S_EF12.start + 1.8),
    { src: "sfx/v002_wood_rip.mp3", at: S_EF12.start + 5.0, vol: 0.72, len: 4 },
    { src: "sfx/v002_near_miss_metal.mp3", at: Math.max(0, LAMPPOST_AT - 0.35), vol: 1.0, rate: 0.92, len: 2.5 },
    { src: "sfx/v002_wood_rip.mp3", at: S_EF20.start + 4.0, vol: 0.65, len: 4 },
    blipCue(S_EF20.start + 1.2),
  ], []);

  const voiceActive = useMemo(() => isSpeaking(ACT1_SEQ.lines), []);

  // Show the tornado funnel cleanly once we're in the street (fade in subtly during L003 landing)
  const showStreetTornado = !inOrbit && t >= S_LAND.start - 0.5;
  const streetTornadoRadius = t < T_SIM_START
    ? Math.max(0.8, 2.5 * Math.min(1, Math.max(0, (t - S_LAND.start) / Math.max(1, T_SIM_START - S_LAND.start))))
    : rCore;

  if (!sim) return <AbsoluteFill style={{ background: "#050b18" }} />;

  return (
    <AbsoluteFill style={{ backgroundColor: inOrbit ? "#030712" : "#1d2a3d" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <FrameKick />
        {inOrbit ? (
          <ColdOpenOrbit t={t} />
        ) : (
          <>
            <PerspectiveCamera
              makeDefault
              fov={54}
              near={0.15}
              far={25000}
              position={camPos}
              onUpdate={(c) => c.lookAt(camLook[0], camLook[1], camLook[2])}
            />
            <SandboxCityBackdrop detail={false} focus={[cx[0], 0, cx[1]]} storm={storm} sunExtent={85} />
            <DestructiblePieces sim={sim} t={simT} />
            {showStreetTornado && (
              <TornadoFX
                center={cx}
                coreRadius={streetTornadoRadius}
                windSpeed={t < T_SIM_START ? 22 : wSpd}
                height={fH}
                t={t}
                theme="storm"
              />
            )}
            <NearMissLayer events={ACT1_NEAR_MISSES} camPos={camPos} camLook={camLook} t={t} />
          </>
        )}
        <PostFX ao={0} jitter={0} strength={0.16} threshold={0.93} radius={0.32} />
      </ThreeCanvas>

      {/* Seamless cloud-pierce transition veil between orbit dive & street descent */}
      {cloudVeil > 0.01 && (
        <div style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 45%, #ffffff 0%, #d8ecfa 55%, #8cb0cc 100%)",
          opacity: cloudVeil,
          pointerEvents: "none",
        }} />
      )}

      {/* Opening Title Card during L003 street arrival (sits cleanly centered without touching bottom 150 px) */}
      {t >= S_LAND.start + 0.3 && t < S_EF00.start + 0.5 && (
        <div style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingBottom: 140,
          pointerEvents: "none",
          opacity: interpolate(t, [S_EF00.start - 0.5, S_EF00.start + 0.3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}>
          <Title size={66} at={S_LAND.start + 0.4}>WHAT IF A TORNADO</Title>
          <Title size={78} at={S_LAND.start + 0.9} color="#7fe9ff">NEVER STOPPED GROWING?</Title>
        </div>
      )}

      {/* Live HUD, infographics & word-synced captions */}
      <V002Hud
        t={t}
        chapter={t < T_SIM_START ? "COLD OPEN · THE ENDGAME" : "ACT 1 · STREET LEVEL"}
        snap={snapAct1}
        lines={ACT1_SEQ.lines}
        tags={tags}
        gauge={gauge}
      />

      {/* Audio: tightened Creator narration + documentary storm music + continuous tornado roar + near-miss SFX */}
      <V002Voice lines={ACT1_SEQ.lines} />
      <SoundBed
        music={[{ src: "music/v002_storm_bed.mp3", from: 0, to: ACT1_DURATION, vol: 0.95, fade: 1.5 }]}
        altitude={(tt) => (tt < T_CLOUD_CROSS ? 120000 : 10)}
        speed={(tt) => (tt < T_SIM_START ? 20 : vortexWind(Math.max(0, tt - T_SIM_START)) * 2.2)}
        space="space"
        cues={cues}
        voiceActive={voiceActive}
        musicVol={0.22}
      />
      {/* Dedicated continuous low-bass tornado rumble scaling steadily from EF 0.0 -> EF 2.0 */}
      <Sequence from={Math.round(T_SIM_START * fps)} durationInFrames={Math.ceil((ACT1_DURATION - T_SIM_START) * fps)}>
        <Audio
          src={staticFile("sfx/v002_tornado_roar.mp3")}
          loop
          volume={(f) => {
            const st = f / fps;
            const k = Math.min(1, st / Math.max(1, SIM_DUR));
            const base = 0.08 + k * 0.34;
            return voiceActive(T_SIM_START + st) ? base * 0.65 : base;
          }}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
