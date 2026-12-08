// AWKWARD SCALE 08 · PART 4 (Engine v5.0 SHOWCASE — CONTINUOUS STREET-TO-PLANET PULL-OUT):
// "CITY -> FARMS -> RAINFOREST & WESTERN GHATS -> DESERT -> BORDERS FADE -> WHOLE EARTH GLOBE" (L019..L022 + 4.2 s pause)
// ZERO CUTS! One unbroken `PlanetPullOut` climb using `altAt` + `pullOutCam` from Part 3 end (`2,400 m`)
// all the way out to Part 5 start (`22,000,000 m` whole Earth globe with official `world_ind.json` boundaries!):
//   - `consume={{ r: 0.22 * alt, kind: "storm" }}` triggers `StormVortex` spiral storm clouds automatically.
//   - Smooth LINEAR thermal hue progression (`heat: 0 -> 1`: cool storm grey -> warm ochre -> Venus molten amber ->
//     incandescent 7,028 °C solar gold) with 420-particle glowing vortex swarm — ZERO sudden color jumps!
//   - Near-plane safe `HighAltGlowingSlab` Near-Miss #5 + `ConnectedPovFredRig` vertical-forearm brace at 45 km.
//   - ★ 4.2 s SILENT SPECTACLE PAUSE at climax (`L022.end -> ACT4_DURATION`, 4,200 km -> 22,000 km whole globe)
//     with uncluttered screen & blooming storm/stratosphere/space SFX and zero talking!
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, Audio, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { AimedCamera } from "../../three/AimedCamera";
import type { V3 } from "../../physics/sim";
import { SandboxCityBackdrop } from "../../worlds/SandboxCity";
import { altAt, PlanetPullOut, pullOutCam, SKY_PRESETS } from "../../worlds/PlanetPullOut";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { SoundBed, type Cue } from "../../kit/SoundBed";
import { isSpeaking } from "../../lib/pacing";
import { at } from "../../lib/voice";
import {
  ACT4_SEQ,
  ACT4_START,
  SEAM_2_3_LOOK,
  SEAM_3_4_ALT,
  SEAM_4_5_ALT,
  VO_TRACKS,
  buildPlateauKeys,
  linePlacement,
  sampleKeys,
  sampleLogKeys,
  shotOf,
  type TornadoMetricsSnapshot,
} from "./data";
import { V008Hud, type HudTagDef, type MiniGaugeDef } from "./Hud";
import { V008MusicBed, V008Voice } from "./VoiceTrack";
import { ConnectedPovFredRig } from "./FredPov";

export const ACT4_DURATION = ACT4_SEQ.duration;

const S_EF75 = shotOf(ACT4_SEQ.shots, "ef75_neptune");
const S_EF80 = shotOf(ACT4_SEQ.shots, "ef80_venus");
const S_EF86 = shotOf(ACT4_SEQ.shots, "ef86_continent");
const S_EF92 = shotOf(ACT4_SEQ.shots, "ef92_karman");

const L19 = linePlacement(ACT4_SEQ.lines, "L019");
const L20 = linePlacement(ACT4_SEQ.lines, "L020");
const L22 = linePlacement(ACT4_SEQ.lines, "L022");

const GLOW_SLAB_AT = L20.start + at(VO_TRACKS.L020, "whip") + 0.15;

// ★ 4.2 s silent spectacle pause at the climax pull-out to whole Earth globe (after L022 finishes speaking)
const PAUSE_START = L22.end + 0.18;
const PAUSE_END = ACT4_DURATION;

// Unbroken log-smooth altitude curve (2.4 km -> 22,000 km whole Earth globe!)
//   0 s              ->     2,400 m (exact Part 3 handoff: whole city sprawl)
//   S_EF75 + 12 s    ->    16,000 m (punches through CloudDeck; StormVortex spirals blossom!)
//   S_EF80.start     ->    42,000 m (farms, coast, rainforest & Western Ghats ridge)
//   S_EF80 + 22 s    ->    92,000 m (plateau & Thar desert; sky darkens to black space + stars!)
//   S_EF86.start     ->   260,000 m (borders/roads fade to pure land & water!)
//   S_EF92.start     -> 1,250,000 m (Indian subcontinent, official world_ind.json boundaries)
//   PAUSE_START      -> 4,200,000 m (★ 4.2 s silent spectacle pause begins!)
//   ACT4_DURATION    ->22,000,000 m (WHOLE EARTH GLOBE — exact Part 5 seam!)
const ALT_KEYS: [number, number][] = [
  [0, SEAM_3_4_ALT],
  [S_EF75.start + 12, 16_000],
  [S_EF80.start, 42_000],
  [S_EF80.start + 22, 92_000],
  [S_EF86.start, 260_000],
  [S_EF92.start, 1_250_000],
  [PAUSE_START, 4_200_000],
  [ACT4_DURATION, SEAM_4_5_ALT],
];

const seg = (s: { start: number; dur: number }, val: number) => ({ start: s.start, end: s.start + s.dur, val });

const K_EF = buildPlateauKeys([
  seg(S_EF75, 7.5), seg(S_EF80, 8.0), seg(S_EF86, 8.6), seg(S_EF92, 9.2),
], 0.85);
const K_WIND = buildPlateauKeys([
  seg(S_EF75, 2150), seg(S_EF80, 3400), seg(S_EF86, 6800), seg(S_EF92, 13500),
], 0.85);
const K_WIDTH = buildPlateauKeys([
  seg(S_EF75, 75000), seg(S_EF80, 220000), seg(S_EF86, 850000), seg(S_EF92, 2800000),
], 0.85);
const K_PCORE = buildPlateauKeys([
  seg(S_EF75, 13.6), seg(S_EF80, 0), seg(S_EF86, 0), seg(S_EF92, 0),
], 0.85);
const K_TEMP = buildPlateauKeys([
  seg(S_EF75, 198), seg(S_EF80, 464), seg(S_EF86, 1798), seg(S_EF92, 7028),
], 0.85);
const K_RICHTER = buildPlateauKeys([
  seg(S_EF75, 8.98), seg(S_EF80, 9.87), seg(S_EF86, 11.06), seg(S_EF92, 12.15),
], 0.85);
const K_DMG = buildPlateauKeys([
  seg(S_EF75, 620e9), seg(S_EF80, 2.4e12), seg(S_EF86, 8.9e12), seg(S_EF92, 24e12),
], 0.85);

function snapAct4(t: number): TornadoMetricsSnapshot {
  const windKmh = sampleLogKeys(K_WIND, t);
  const mach = windKmh / 3.6 / 343;
  return {
    ef: sampleKeys(K_EF, t),
    windKmh,
    mach,
    widthM: sampleLogKeys(K_WIDTH, t),
    pCoreHpa: sampleKeys(K_PCORE, t),
    tempC: sampleLogKeys(K_TEMP, t),
    richter: sampleKeys(K_RICHTER, t),
    damageUsd: sampleLogKeys(K_DMG, t),
    showTemp: true,
  };
}

function fmtAlt(altM: number): string {
  if (altM >= 1_000_000) return `${(altM / 1_000_000).toFixed(1)}K km`;
  if (altM >= 10_000) return `${Math.round(altM / 1000).toLocaleString("en-US")} km`;
  if (altM >= 1_000) return `${(altM / 1000).toFixed(1)} km`;
  return `${Math.round(altM)} m`;
}

/**
 * Scale-adaptive glowing vortex eye & 420-particle ember/plasma swarm riding on PlanetPullOut's storm center:
 * Smoothly shifts linearly through every hue (cool grey -> warm ochre -> molten Venus orange -> solar gold)
 * with ZERO sudden red jumps!
 */
const PlanetaryStormParticles: React.FC<{ r: number; heat: number; plasma: number; t: number }> = ({
  r, heat, plasma, t,
}) => {
  const N = 420;
  const ref = useRef<THREE.InstancedMesh>(null!);
  const seeds = useMemo(() => Array.from({ length: N }, (_, i) => ({
    a0: random(`ps4a${i}`) * Math.PI * 2,
    rK: 0.14 + random(`ps4r${i}`) * 1.15,
    hK: random(`ps4h${i}`),
    spd: 0.45 + random(`ps4s${i}`) * 0.85,
    sc: 0.012 + random(`ps4z${i}`) * 0.022,
  })), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);
  const cCool = useMemo(() => new THREE.Color("#cfd9e3"), []);
  const cOchre = useMemo(() => new THREE.Color("#d99a54"), []);
  const cVenus = useMemo(() => new THREE.Color("#ff6e1a"), []);
  const cSun = useMemo(() => new THREE.Color("#ffe796"), []);
  const mat = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.88, toneMapped: false });
    m.userData.noAO = true;
    return m;
  }, []);

  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const h = Math.max(0, Math.min(1, heat));
    const p = Math.max(0, Math.min(1, plasma));
    for (let i = 0; i < N; i++) {
      const s = seeds[i];
      const ang = s.a0 + t * (1.25 - s.rK * 0.4) * s.spd;
      const rad = r * s.rK;
      const y = r * (0.04 + s.hK * 0.22);
      dummy.position.set(Math.cos(ang) * rad, y, Math.sin(ang) * rad);
      dummy.rotation.set(t + i, ang, t * 0.8);
      const sc = r * s.sc * (0.75 + 0.5 * (1 - s.rK * 0.5));
      dummy.scale.set(sc * 1.8, sc * 0.5, sc);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);

      // Linear 4-stop color ramp: cool grey -> ochre -> Venus orange -> solar gold (no sudden snap!)
      if (h < 0.35) col.copy(cCool).lerp(cOchre, h / 0.35);
      else col.copy(cOchre).lerp(cVenus, (h - 0.35) / 0.65);
      if (p > 0.01) col.lerp(cSun, p * (1 - s.rK * 0.45));
      im.setColorAt(i, col);
    }
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  });

  // Eyewall glow ring that warms linearly with heat & plasma
  const ringCol = useMemo(() => {
    const c = new THREE.Color("#9ce4ff");
    if (heat > 0.01) c.lerp(new THREE.Color("#ff7b24"), Math.min(1, heat));
    if (plasma > 0.01) c.lerp(new THREE.Color("#fff0a8"), Math.min(1, plasma));
    return "#" + c.getHexString();
  }, [heat, plasma]);

  return (
    <group>
      <instancedMesh ref={ref} args={[undefined, undefined, N]} material={mat} frustumCulled={false}>
        <icosahedronGeometry args={[1, 0]} />
      </instancedMesh>
      {/* Glowing eyewall ring + outer Mach/plasma shockwave ring */}
      <mesh position={[0, r * 0.08, 0]} rotation={[Math.PI / 2, 0, t * 0.8]}>
        <torusGeometry args={[r * 0.16, r * 0.032, 6, 32]} />
        <meshBasicMaterial color={ringCol} transparent opacity={0.55 + heat * 0.32} toneMapped={false} />
      </mesh>
      <mesh position={[0, r * 0.06, 0]} rotation={[Math.PI / 2, 0, -t * 0.4]}>
        <torusGeometry args={[r * 0.42, r * 0.016, 5, 40]} />
        <meshBasicMaterial color={ringCol} transparent opacity={0.32 + plasma * 0.35} toneMapped={false} />
      </mesh>
    </group>
  );
};

/** Near-plane safe stratospheric glowing concrete & rebar Near-Miss #5 (works at 50+ km altitude!). */
const HighAltGlowingSlab: React.FC<{ camPos: V3; camLook: V3; scale: number; t: number; atSec: number }> = ({
  camPos, camLook, scale, t, atSec,
}) => {
  const dur = 1.5;
  const half = dur / 2;
  if (t < atSec - half || t > atSec + half) return null;
  const u = (t - atSec) / half;
  const cp = new THREE.Vector3(...camPos);
  const cl = new THREE.Vector3(...camLook);
  const fwd = cl.clone().sub(cp).normalize();
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
  const up = new THREE.Vector3().crossVectors(right, fwd).normalize();

  const distFwd = (u < 0 ? 2.6 + (-u) * (-u) * 22 : 2.6 - u * 4.2) * scale;
  const lat = (u * 5.6 + 0.5 * (1 - u * u)) * scale;
  const vert = (-0.3 + u * 1.4 + Math.sin(u * Math.PI) * 0.25) * scale;
  const pos = cp.clone().addScaledVector(fwd, distFwd).addScaledVector(right, lat).addScaledVector(up, vert);
  const spinT = (t - (atSec - half)) * 6.8;

  return (
    <group position={[pos.x, pos.y, pos.z]} rotation={[spinT * 0.9, spinT * 1.25, spinT * 0.75]} scale={scale}>
      <mesh><dodecahedronGeometry args={[1.05, 0]} /><meshStandardMaterial color="#6e5a4b" emissive="#ff5e1a" emissiveIntensity={1.4} flatShading roughness={1} /></mesh>
      <mesh position={[0.9, 0.2, 0.1]} rotation={[0, 0, -0.4]}><boxGeometry args={[1.8, 0.08, 0.08]} /><meshBasicMaterial color="#ff9d3b" toneMapped={false} /></mesh>
      <mesh position={[-0.7, -0.4, -0.2]} rotation={[0.3, 0.2, 0.5]}><boxGeometry args={[1.5, 0.07, 0.07]} /><meshBasicMaterial color="#ff9d3b" toneMapped={false} /></mesh>
      {[[-1.4, 0.3, -0.4, 0.24], [-2.1, -0.15, -0.8, 0.18], [-2.8, 0.2, -1.2, 0.13]].map(([x, y, z, s], i) => (
        <mesh key={i} position={[x, y, z]}><icosahedronGeometry args={[s, 0]} /><meshBasicMaterial color="#ffd26a" toneMapped={false} /></mesh>
      ))}
    </group>
  );
};

export const V008Act4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const gt = ACT4_START + t;

  const alt = altAt(t, ALT_KEYS);
  const cam = pullOutCam(alt, { look: SEAM_2_3_LOOK });
  const nearScale = Math.max(1, cam.near * 2.4);

  const nmDt = Math.abs(t - GLOW_SLAB_AT);
  const nmBuffet = nmDt < 0.4 ? Math.pow(1 - nmDt / 0.4, 2) : 0;
  const camPos: V3 = [
    cam.pos[0] + Math.sin(gt * 38) * nmBuffet * (alt * 0.004),
    cam.pos[1] + Math.cos(gt * 34) * nmBuffet * (alt * 0.0025),
    cam.pos[2],
  ];

  // Strictly `r = 0.22 * alt` so every ring of the world is seen going & StormVortex blossoms automatically!
  const consumeR = alt * 0.22;

  // Smooth linear thermal & plasma curves (ZERO sudden red snaps!)
  const heat = sampleKeys([[0, 0.0], [S_EF80.start, 0.25], [S_EF80.start + 14, 0.72], [S_EF86.start, 0.92], [ACT4_DURATION, 1.0]], t);
  const plasma = sampleKeys([[0, 0.0], [S_EF86.start, 0.08], [S_EF92.start, 0.45], [PAUSE_START, 0.92], [ACT4_DURATION, 1.0]], t);

  const inPause = t >= PAUSE_START - 0.15;
  const stageLabel =
    alt < 18_000 ? "CITY SPRAWL -> TROPOPAUSE" :
    alt < 70_000 ? "FARMS, RAINFOREST & GHATS" :
    alt < 250_000 ? "DESERT & BLACK STRATOSPHERE" :
    alt < 2_000_000 ? "BORDERS FADE · SUBCONTINENT" :
    "WHOLE EARTH GLOBE · 22,000 km";

  // Strictly non-overlapping tags below y = 560 (cleared cleanly during the 4.2 s silent spectacle pause!)
  const tags = useMemo<HudTagDef[]>(() => [
    { id: "t-neptune", text: "NEPTUNE WINDS (2,100 KM/H)", sub: "PUNCHES THROUGH 18 KM TROPOPAUSE · TOHOKU M 9.0", at: L19.start + at(VO_TRACKS.L019, "Neptune") - 0.3, until: S_EF80.start - 0.5, tone: "cyan" },
    { id: "t-venus", text: "VENUS SURFACE TEMP (464 °C)", sub: "MACH 2.75 FRICTION FURNACE OVER GHATS & DESERT", at: L20.start + at(VO_TRACKS.L020, "Venus") - 0.4, until: GLOW_SLAB_AT - 0.5, tone: "danger" },
    { id: "t-glow", text: "NEAR-MISS · SUPERHEATED DEBRIS", sub: "45 KM UP IN THE BLACK STRATOSPHERE", at: GLOW_SLAB_AT - 0.2, until: L20.start + at(VO_TRACKS.L020, "Chile") - 0.7, tone: "danger" },
    { id: "t-chile", text: "1960 CHILE EARTHQUAKE (M 9.5)", sub: "LARGEST QUAKE EVER RECORDED · $2.4T", at: L20.start + at(VO_TRACKS.L020, "Chile") - 0.4, until: S_EF86.start - 0.5, tone: "pink" },
    { id: "t-cont", text: "EF 8.6 · 850 KM CONTINENTAL VORTEX", sub: "BORDERS FADE TO LAND & WATER · CORE VACUUM", at: S_EF86.start + 1.5, until: S_EF92.start - 0.5, tone: "danger" },
    { id: "t-karman", text: "KÁRMÁN LINE (100 KM) · 7,028 °C", sub: "HOTTER THAN THE SUN (5,500 °C) · $24T", at: L22.start + at(VO_TRACKS.L022, "space") - 0.5, until: PAUSE_START - 0.4, tone: "danger" },
  ], []);

  const gauge = (tt: number): MiniGaugeDef | null => {
    // Keep the 4.2 s silent spectacle pull-out uncluttered!
    if (tt >= PAUSE_START - 0.25) return null;
    const fill = Math.min(1, Math.max(0, (Math.log10(Math.max(2400, altAt(tt, ALT_KEYS))) - 3.38) / 3.96));
    return {
      title: `PULL-OUT ALTITUDE · ${fmtAlt(altAt(tt, ALT_KEYS))}`,
      leftLabel: "CITY (2.4 km)",
      rightLabel: "WHOLE EARTH (22K km)",
      fill,
      hot: tt >= S_EF80.start,
    };
  };

  const speaking = useMemo(() => isSpeaking(ACT4_SEQ.lines), []);
  const cues = useMemo<Cue[]>(() => [
    { src: "sfx/sonic_boom.mp3", at: S_EF80.start + 0.5, vol: 0.18, len: 2.2 },
    { src: "sfx/v002_near_miss_metal.mp3", at: Math.max(0, GLOW_SLAB_AT - 0.30), vol: 0.24, rate: 1.12, len: 2.0 },
    { src: "sfx/sonic_boom.mp3", at: S_EF92.start + 1.0, vol: 0.18, len: 2.2 },
    // Rich blooming SFX during the 4.2 s silent spectacle pull-out!
    { src: "sfx/earth_zoom.mp3", at: PAUSE_START, vol: 0.26, len: 4.2 },
    { src: "sfx/v004_domain_void.mp3", at: PAUSE_START + 0.3, vol: 0.20, len: 3.9 },
  ], []);

  return (
    <AbsoluteFill style={{ backgroundColor: "#030712" }}>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }} dpr={1}>
        <FrameKick />
        <AimedCamera makeDefault fov={cam.fov} near={cam.near} far={cam.far} position={camPos} look={cam.look} />

        {/* Low-alt city backdrop fades out smoothly above 4,000 m as PlanetPullOut lights take over */}
        {alt < 4000 && (
          <SandboxCityBackdrop detail={false} sky={false} hideGround focus={[0, 0, -24]} storm={1} sunExtent={260} />
        )}

        {/* Engine v5.0 continuous street-to-planet pull-out (`consume.kind = "storm"` -> automatic StormVortex!) */}
        <PlanetPullOut
          alt={alt}
          cam={camPos}
          far={cam.far}
          vt={gt}
          sky={SKY_PRESETS.storm}
          inner={900}
          lights={alt >= 4000}
          consume={{ r: consumeR, kind: "storm" }}
        />

        {/* Linearly warming 420-particle vortex swarm & glowing eyewall rings riding on the storm center */}
        <PlanetaryStormParticles r={consumeR} heat={heat} plasma={plasma} t={gt} />

        {/* Near-plane safe Near-Miss #5 + Connected Fred vertical-forearm brace in the black stratosphere */}
        <HighAltGlowingSlab camPos={camPos} camLook={cam.look} scale={nearScale * 0.55} t={t} atSec={GLOW_SLAB_AT} />
        {nmBuffet > 0.01 && (
          <ConnectedPovFredRig camPos={camPos} camLook={cam.look} pose="brace" t={gt} pull={1} scale={nearScale} />
        )}

        <PostFX ao={0} jitter={0.05} strength={0.35 + plasma * 0.30} threshold={0.84} radius={0.42} />
      </ThreeCanvas>

      <V008Hud t={t} chapter={stageLabel} snap={snapAct4} tags={tags} gauge={gauge} opacity={inPause ? 0.85 : 1} />
      <V008Voice lines={ACT4_SEQ.lines} />
      <V008MusicBed volume={0.055} />

      {/* Restrained tornado roar thinning into space + plasma hum blooming during the 4.2 s silent pull-out */}
      <Audio
        src={staticFile("sfx/v002_tornado_roar.mp3")}
        loop
        volume={(f) => {
          const tt = f / fps;
          const airFade = Math.max(0.06, 1 - (tt / ACT4_DURATION) * 0.80);
          const base = (tt >= PAUSE_START ? 0.16 : 0.20) * airFade;
          return speaking(tt) ? base * 0.45 : base;
        }}
      />
      <Audio
        src={staticFile("sfx/v003_plasma_furnace.mp3")}
        loop
        volume={(f) => {
          const tt = f / fps;
          if (tt >= PAUSE_START) return 0.14;
          const base = 0.03 + (tt / ACT4_DURATION) * 0.06;
          return speaking(tt) ? base * 0.5 : base;
        }}
      />
      <SoundBed music={[]} cues={cues} voiceActive={speaking} />
    </AbsoluteFill>
  );
};
