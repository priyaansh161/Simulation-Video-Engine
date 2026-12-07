// AWKWARD SCALE 02 · ACT 5: "PLANETARY UNRAVELING, QUIET CALLBACK & OUTRO" (L023..L025 + Outro, ~77 s)
//   - EF 9.6: Full-globe orbital pullback · vortex passes Earth diameter (12,742 km) & Jupiter's Great Red Spot (16,350 km)
//   - EF 10.0: 40,320 km/h (11.2 km/s) EARTH ESCAPE VELOCITY! Atmosphere & $110T of pulverized city dust peel
//              off into a glowing Saturn-like planetary ring around a silent bare world (Richter M 14.0)
//   - Quiet Callback (L025): Serene cross-dissolve back to sunny Main Avenue (EF 0.0) — untouched red sedan,
//              yellow cab, bolted steel lamppost, and a single flat green leaf rolling to a quiet stop
//   - Awkward Scale Outro (6 s)
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import { usePhysics } from "../../physics/Physics";
import type { SceneDef, V3 } from "../../physics/sim";
import { DestructiblePieces } from "../../destructible/DestructibleWorld";
import { buildSandboxCityPieces, SandboxCityBackdrop } from "../../worlds/SandboxCity";
import { procEarthTexture } from "../../three/planetTextures";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { Outro, OUTRO_SECONDS } from "../../kit/Outro";
import { SoundBed, blipCue, boomCue, type Cue } from "../../kit/SoundBed";
import { isSpeaking } from "../../lib/pacing";
import { at } from "../../lib/voice";
import {
  ACT5_SEQ,
  VO_TRACKS,
  linePlacement,
  sampleKeys,
  sampleLogKeys,
  shotOf,
  type TornadoMetricsSnapshot,
} from "./data";
import { V002Hud, type HudTagDef, type MiniGaugeDef } from "./Hud";
import { V002Voice } from "./VoiceTrack";

export const ACT5_BODY_DUR = ACT5_SEQ.duration;
export const ACT5_DURATION = ACT5_BODY_DUR + OUTRO_SECONDS;

const S_EF96 = shotOf(ACT5_SEQ.shots, "ef96_redspot");
const S_EF100 = shotOf(ACT5_SEQ.shots, "ef100_escape");
const S_CALLBACK = shotOf(ACT5_SEQ.shots, "callback");

const L23 = linePlacement(ACT5_SEQ.lines, "L023");
const L24 = linePlacement(ACT5_SEQ.lines, "L024");
const ESCAPE_AT = L24.start + at(VO_TRACKS.L024, "escape");

// Pristine static city scene (0 s bake — zero forces, completely intact sunny street for quiet callback!)
let CALM_CITY_CACHE: SceneDef | null = null;
function getCalmCity(): SceneDef {
  if (!CALM_CITY_CACHE) {
    CALM_CITY_CACHE = {
      key: "v002-act5-calm-street-v1",
      duration: 1,
      fps: 30,
      gravity: 9.81,
      substeps: 1,
      ground: { top: 0.05, radius: 5000 },
      pieces: buildSandboxCityPieces(),
      fields: [],
    };
  }
  return CALM_CITY_CACHE;
}

const METRIC_EF: [number, number][] = [
  [0, 9.4], [S_EF96.start + 1, 9.6], [S_EF100.start + 1.5, 10.0], [S_CALLBACK.start, 10.0],
];
const METRIC_WIND: [number, number][] = [
  [0, 18000], [S_EF96.start + 1, 24000], [ESCAPE_AT, 40320], [S_CALLBACK.start, 40320],
];
const METRIC_WIDTH: [number, number][] = [
  [0, 7200000], [S_EF96.start + 1, 16500000], [S_EF100.start + 2, 22000000], [S_CALLBACK.start, 22000000],
];
const METRIC_TEMP: [number, number][] = [
  [0, 12500], [S_EF96.start + 1, 22169], [S_EF100.start + 2, 62533], [S_CALLBACK.start, 62533],
];
const METRIC_RICHTER: [number, number][] = [
  [0, 12.8], [S_EF96.start + 1, 13.51], [S_EF100.start + 2, 13.97], [S_CALLBACK.start, 13.97],
];
const METRIC_DMG: [number, number][] = [
  [0, 42e12], [S_EF96.start + 1, 65e12], [S_EF100.start + 2, 110e12], [S_CALLBACK.start, 110e12],
];

function snapAct5(t: number): TornadoMetricsSnapshot {
  if (t >= S_CALLBACK.start) {
    return { ef: 0.0, windKmh: 4, mach: 0.0, widthM: 0, pCoreHpa: 1013, tempC: 20, richter: 0, damageUsd: 0, showTemp: false };
  }
  const windKmh = sampleLogKeys(METRIC_WIND, t);
  const mach = windKmh / 3.6 / 343;
  return {
    ef: sampleKeys(METRIC_EF, t),
    windKmh,
    mach,
    widthM: sampleLogKeys(METRIC_WIDTH, t),
    pCoreHpa: 0,
    tempC: sampleLogKeys(METRIC_TEMP, t),
    richter: sampleKeys(METRIC_RICHTER, t),
    damageUsd: sampleLogKeys(METRIC_DMG, t),
    showTemp: true,
  };
}

/** Full-globe orbital finale: planetary vortex swells wider than Earth & strips atmosphere into a glowing ring! */
const PlanetaryFinale: React.FC<{ t: number }> = ({ t }) => {
  const earthTex = useMemo(() => procEarthTexture(), []);
  const escU = Math.max(0, Math.min(1, (t - ESCAPE_AT) / 14));
  const easeEsc = escU * escU * (3 - 2 * escU);

  const camDist = sampleKeys([[0, 24], [S_EF100.start, 32], [S_CALLBACK.start, 44]], t);
  const camY = sampleKeys([[0, 6.5], [S_EF100.start, 9.5], [S_CALLBACK.start, 13.5]], t);

  const stars = useMemo(() => Array.from({ length: 280 }, (_, i) => {
    const a = random(`a5sa${i}`) * Math.PI * 2;
    const b = (random(`a5sb${i}`) - 0.5) * Math.PI;
    const r = 220 + random(`a5sr${i}`) * 180;
    return [Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r] as V3;
  }), []);

  // 340 instanced glowing atmospheric wisps & pulverized city debris peeling off into a Saturn-like orbital ring!
  const RING_N = 340;
  const ringRef = useRef<THREE.InstancedMesh>(null!);
  const ringSeeds = useMemo(() => Array.from({ length: RING_N }, (_, i) => ({
    a0: random(`r5a${i}`) * Math.PI * 2,
    r0: 9.8 + random(`r5r${i}`) * 2.2,
    r1: 12.8 + random(`r5e${i}`) * 11.5,
    y0: (random(`r5y${i}`) - 0.5) * 6.5,
    y1: (random(`r5z${i}`) - 0.5) * 1.1,
    spd: 0.35 + random(`r5s${i}`) * 0.55,
    sc: 0.14 + random(`r5c${i}`) * 0.34,
    col: i % 3 === 0 ? "#ffbe6b" : i % 3 === 1 ? "#9ce4ff" : "#ffe8b3",
  })), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const c = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    const im = ringRef.current;
    if (!im) return;
    for (let i = 0; i < RING_N; i++) {
      const s = ringSeeds[i];
      const r = s.r0 + (s.r1 - s.r0) * easeEsc;
      const y = s.y0 * (1 - easeEsc) + s.y1 * easeEsc;
      const ang = s.a0 + t * (0.65 + easeEsc * 0.55) * s.spd;
      dummy.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      dummy.rotation.set(t + i, ang, i * 0.4);
      const sc = s.sc * (0.75 + easeEsc * 0.55);
      dummy.scale.set(sc * 1.6, sc * 0.65, sc);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
      im.setColorAt(i, c.set(s.col));
    }
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  });

  // Earth subtly desaturates toward bare rock as its atmosphere & oceans spiral away at EF 10.0
  const bareMix = easeEsc * 0.65;
  const planetTint = "#" + new THREE.Color("#ffffff").lerp(new THREE.Color("#8a7e72"), bareMix).getHexString();

  return (
    <>
      <PerspectiveCamera
        makeDefault
        fov={48}
        near={0.2}
        far={2000}
        position={[-camDist * 0.24, camY, camDist]}
        onUpdate={(cam) => cam.lookAt(0, 0, 0)}
      />
      <ambientLight intensity={0.42} />
      <directionalLight position={[42, 22, 26]} intensity={2.3} color="#fff3dc" />

      {stars.map((p, i) => (
        <mesh key={`st${i}`} position={p}>
          <boxGeometry args={[0.45, 0.45, 0.45]} />
          <meshBasicMaterial color={i % 4 === 0 ? "#bfe6ff" : "#ffffff"} />
        </mesh>
      ))}

      {/* Stylized Earth globe (official boundaries) */}
      <mesh rotation={[0.22, t * 0.06 - 1.4, 0.14]}>
        <sphereGeometry args={[9.5, 42, 28]} />
        <meshStandardMaterial map={earthTex} color={planetTint} roughness={0.95} flatShading />
      </mesh>

      {/* Thin blue atmosphere fades away completely as escape velocity strips it! */}
      <mesh>
        <sphereGeometry args={[9.85, 32, 22]} />
        <meshBasicMaterial color="#58b8ff" transparent opacity={0.24 * (1 - easeEsc)} side={THREE.BackSide} />
      </mesh>

      {/* Colossal glowing vortex spiral erupting sideways off Earth (fades cleanly into the detached orbital ring) */}
      <group position={[3.2, 4.4, 4.6]} rotation={[0.3, 0.2, -0.78]}>
        {Array.from({ length: 14 }, (_, i) => {
          const f = i / 13;
          const r0 = (0.6 + Math.pow(f, 1.35) * 4.5) * (1 + easeEsc * 0.35);
          const r1 = (0.6 + Math.pow((i + 1) / 14, 1.35) * 4.5) * (1 + easeEsc * 0.35);
          const hot = f < 0.48;
          return (
            <mesh key={`pv${i}`} position={[0, f * 10.5, 0]} rotation={[0, t * (4.0 - f * 1.6) + i * 0.5, 0]}>
              <cylinderGeometry args={[r1, r0, 0.9, 10]} />
              <meshStandardMaterial
                color={hot ? "#f0853a" : "#b8ddf5"}
                emissive={hot ? "#d44d12" : "#4b95cc"}
                emissiveIntensity={hot ? 0.5 : 0.26}
                flatShading
                transparent
                opacity={(0.82 - f * 0.3) * (1 - easeEsc * 0.72)}
              />
            </mesh>
          );
        })}
      </group>

      {/* Glowing scale measurement ring during EF 9.6 (comparing 16,500 km vortex to Earth & Great Red Spot) */}
      {t < ESCAPE_AT && (
        <mesh rotation={[Math.PI / 2 - 0.25, 0, t * 0.2]}>
          <torusGeometry args={[12.4, 0.08, 4, 48]} />
          <meshBasicMaterial color="#7fe9ff" transparent opacity={0.65} />
        </mesh>
      )}

      {/* Expanding Saturn-like planetary debris & atmosphere ring */}
      <group rotation={[0.26, 0, 0.16]}>
        <instancedMesh ref={ringRef} args={[undefined, undefined, RING_N]} frustumCulled={false}>
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial flatShading roughness={0.85} emissive="#e87a24" emissiveIntensity={0.45 + easeEsc * 0.35} />
        </instancedMesh>
      </group>
    </>
  );
};

/** Quiet callback scene: untouched sunny Main Avenue + single flat low-poly green leaf tumbling to a gentle stop. */
const QuietStreetCallback: React.FC<{ ct: number; sim: ReturnType<typeof usePhysics> }> = ({ ct, sim }) => {
  const leafU = Math.min(1, ct / 11);
  const easeStop = 1 - Math.pow(1 - leafU, 3);
  const lx = -3.8 + easeStop * 4.4;
  const lz = 13.5 - easeStop * 2.2;
  const ly = 0.09 + Math.abs(Math.sin(easeStop * Math.PI * 5)) * 0.22 * (1 - leafU);

  return (
    <>
      <PerspectiveCamera
        makeDefault
        fov={52}
        near={0.15}
        far={25000}
        position={[-1.5 + Math.sin(ct * 0.3) * 0.15, 1.75, 21.5]}
        onUpdate={(cam) => cam.lookAt(0.2, 3.8, -32)}
      />
      <SandboxCityBackdrop detail={false} focus={[0, 0, -24]} storm={0} sunExtent={85} />
      {sim && <DestructiblePieces sim={sim} t={0} />}
      {/* Single gentle flat low-poly green leaf rolling across the sunlit asphalt and stopping */}
      <mesh position={[lx, ly, lz]} rotation={[easeStop * 4.5, easeStop * 7.2, 0.2]}>
        <boxGeometry args={[0.26, 0.03, 0.16]} />
        <meshStandardMaterial color="#46a845" flatShading roughness={1} />
      </mesh>
    </>
  );
};

export const V002Act5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const calmDef = useMemo(() => getCalmCity(), []);
  const calmSim = usePhysics(calmDef);

  const inCallback = t >= S_CALLBACK.start;
  const inOutro = t >= ACT5_BODY_DUR;

  // Serene cross-dissolve veil between space ring finale & sunny Main Avenue callback
  const dissolveVeil = interpolate(
    t,
    [S_CALLBACK.start - 1.0, S_CALLBACK.start - 0.1, S_CALLBACK.start + 0.15, S_CALLBACK.start + 1.2],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const tags = useMemo<HudTagDef[]>(() => [
    { id: "t-grs", text: "JUPITER GREAT RED SPOT (16,350 KM)", sub: "WIDER THAN EARTH ITSELF (12,742 KM)", at: L23.start + at(VO_TRACKS.L023, "Great") - 0.3, until: S_EF100.start - 0.3, tone: "danger" },
    { id: "t-esc", text: "EARTH ESCAPE VELOCITY EXCEEDED", sub: "11.2 KM/S · ATMOSPHERE FLUNG INTO SPACE", at: ESCAPE_AT, until: L24.start + at(VO_TRACKS.L024, "trillion") - 0.7, tone: "danger" },
    { id: "t-ring", text: "$110 TRILLION · ALL BUILT STRUCTURES", sub: "RICHTER M 14.0 EQUIVALENT", at: L24.start + at(VO_TRACKS.L024, "trillion") - 0.4, until: S_CALLBACK.start - 0.3, tone: "pink" },
    { id: "t-calm", text: "MAIN AVENUE · EF 0.0", sub: "ONE LEAF · ZERO DAMAGE", at: S_CALLBACK.start + 1.0, until: ACT5_BODY_DUR, tone: "cyan" },
  ], []);

  const gauge = (tt: number): MiniGaugeDef | null => {
    if (tt >= S_EF96.start + 3 && tt < S_EF100.start) {
      return {
        title: "STORM WIDTH VS. PLANETARY SCALE",
        leftLabel: "GREAT RED SPOT: 16,350 km",
        rightLabel: "16,500 km",
        fill: 1.0,
        hot: true,
      };
    }
    if (tt >= ESCAPE_AT && tt < S_CALLBACK.start) {
      return {
        title: "ESCAPE VELOCITY THRESHOLD",
        leftLabel: "EARTH ESCAPE: 11.19 km/s",
        rightLabel: "11.20 km/s",
        fill: 1.0,
        hot: true,
      };
    }
    return null;
  };

  const cues = useMemo<Cue[]>(() => [
    blipCue(L23.start + at(VO_TRACKS.L023, "Great") - 0.3),
    boomCue(ESCAPE_AT),
    blipCue(L24.start + at(VO_TRACKS.L024, "trillion") - 0.4),
  ], []);

  const voiceActive = useMemo(() => isSpeaking(ACT5_SEQ.lines), []);

  return (
    <AbsoluteFill style={{ backgroundColor: inCallback ? "#3a87d6" : "#030712" }}>
      {!inOutro && (
        <>
          <ThreeCanvas width={width} height={height} shadows={inCallback} gl={{ antialias: true, preserveDrawingBuffer: true }}>
            <FrameKick />
            {inCallback ? (
              <QuietStreetCallback ct={t - S_CALLBACK.start} sim={calmSim} />
            ) : (
              <PlanetaryFinale t={t} />
            )}
            <PostFX ao={0} jitter={0} strength={inCallback ? 0.14 : 0.24} threshold={inCallback ? 0.94 : 0.85} radius={0.35} />
          </ThreeCanvas>

          {dissolveVeil > 0.01 && (
            <div style={{ position: "absolute", inset: 0, background: "#050b18", opacity: dissolveVeil, pointerEvents: "none" }} />
          )}

          <V002Hud
            t={t}
            chapter={inCallback ? "EPILOGUE · BACK ON MAIN AVENUE" : "ACT 5 · PLANETARY UNRAVELING"}
            snap={snapAct5}
            lines={ACT5_SEQ.lines}
            tags={tags}
            gauge={gauge}
            opacity={inCallback ? interpolate(t, [S_CALLBACK.start + 1.2, S_CALLBACK.start + 3.0], [1, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1}
          />

          <V002Voice lines={ACT5_SEQ.lines} />
          <SoundBed
            music={[
              { src: "music/v001_space.mp3", from: 0, to: S_CALLBACK.start, vol: 1.0, fade: 1.5 },
              { src: "music/v001_earth.mp3", from: S_CALLBACK.start, to: ACT5_BODY_DUR, vol: 0.75, fade: 2.0 },
            ]}
            altitude={(tt) => (tt < S_CALLBACK.start ? 250000 : 2)}
            speed={(tt) => (tt < S_CALLBACK.start ? 0 : 4)}
            space="space"
            cues={cues}
            voiceActive={voiceActive}
            musicVol={0.24}
          />
          {/* Calm morning street birdsong/breeze during the quiet callback */}
          <Sequence from={Math.round(S_CALLBACK.start * fps)} durationInFrames={Math.ceil((ACT5_BODY_DUR - S_CALLBACK.start) * fps)}>
            <Audio src={staticFile("sfx/v001_city_day.mp3")} loop volume={0.28} />
          </Sequence>
        </>
      )}

      {/* Mandatory Awkward Scale brand Outro (6 s) */}
      <Sequence from={Math.ceil(ACT5_BODY_DUR * fps)} durationInFrames={Math.ceil(OUTRO_SECONDS * fps)}>
        <Outro grain />
      </Sequence>
    </AbsoluteFill>
  );
};
