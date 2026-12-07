// AWKWARD SCALE 02 · ACT 4: "THE SUPERSONIC HYPER-VORTEX — EF 7.5 TO EF 9.2" (L019..L022, ~113 s)
// Continuous stratospheric & low-space ascent (3.5 km -> 115 km Kármán Line):
//   - Sky deepens continuously from storm slate -> stratospheric indigo -> star-filled black space
//   - Curved stylized flat Earth horizon emerges below the towering supercell wall cloud
//   - EF 7.5: Past Neptune winds (2,150 km/h) · punches through 18 km tropopause · Tohoku M 9.0 energy
//   - EF 8.0: Mach 2.75 friction heating (464 C ≈ Venus surface!) turns lower low-poly dust shroud glowing orange
//             + NEAR-MISS #5: Superheated glowing concrete & rebar chunk streaks past POV in black stratosphere
//             + passes 1960 Chile M 9.5 earthquake & $2.4T infrastructure
//   - EF 8.6: Continental super-vortex (850 km wide), near-vacuum core, $8.9T
//   - EF 9.2: Crosses Kármán line (100 km) into space · plasma-bright wall hits 7,028 C (> Sun surface 5,500 C)
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, Audio, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import type { V3 } from "../../physics/sim";
import { procEarthTexture } from "../../three/planetTextures";
import { NearMissLayer, nearMissBuffet, type NearMissEvent } from "../../three/NearMiss";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { SoundBed, blipCue, boomCue, type Cue } from "../../kit/SoundBed";
import { isSpeaking } from "../../lib/pacing";
import { at } from "../../lib/voice";
import {
  ACT4_SEQ,
  VO_TRACKS,
  linePlacement,
  sampleKeys,
  sampleLogKeys,
  shotOf,
  type TornadoMetricsSnapshot,
} from "./data";
import { V002Hud, type HudTagDef, type MiniGaugeDef } from "./Hud";
import { V002Voice } from "./VoiceTrack";

export const ACT4_DURATION = ACT4_SEQ.duration;

const S_EF75 = shotOf(ACT4_SEQ.shots, "ef75_neptune");
const S_EF80 = shotOf(ACT4_SEQ.shots, "ef80_venus");
const S_EF86 = shotOf(ACT4_SEQ.shots, "ef86_continent");
const S_EF92 = shotOf(ACT4_SEQ.shots, "ef92_karman");

const L19 = linePlacement(ACT4_SEQ.lines, "L019");
const L20 = linePlacement(ACT4_SEQ.lines, "L020");
const L22 = linePlacement(ACT4_SEQ.lines, "L022");

const GLOW_SLAB_AT = L20.start + at(VO_TRACKS.L020, "whip") + 0.15;
const ACT4_NEAR_MISSES: NearMissEvent[] = [
  { id: "nm-glow", kind: "glowingSlab", at: GLOW_SLAB_AT, dur: 1.45, side: 1 },
];

// Verified metrics keyframes matching numbers.json (seamless from Act 3 end EF 7.25 -> EF 9.4)
const METRIC_EF: [number, number][] = [
  [0, 7.25], [S_EF75.start + 1, 7.5], [S_EF80.start + 1, 8.0],
  [S_EF86.start + 1, 8.6], [S_EF92.start + 1, 9.2], [ACT4_DURATION, 9.4],
];
const METRIC_WIND: [number, number][] = [
  [0, 1520], [S_EF75.start + 1, 2150], [S_EF80.start + 1, 3400],
  [S_EF86.start + 1, 6800], [S_EF92.start + 1, 13500], [ACT4_DURATION, 18000],
];
const METRIC_WIDTH: [number, number][] = [
  [0, 42000], [S_EF75.start + 1, 75000], [S_EF80.start + 1, 220000],
  [S_EF86.start + 1, 850000], [S_EF92.start + 1, 2800000], [ACT4_DURATION, 7200000],
];
const METRIC_PCORE: [number, number][] = [
  [0, 118], [S_EF75.start + 1, 13.6], [S_EF80.start + 1, 0], [ACT4_DURATION, 0],
];
const METRIC_TEMP: [number, number][] = [
  [0, 110], [S_EF75.start + 1, 198], [S_EF80.start + 1, 464],
  [S_EF86.start + 1, 1798], [S_EF92.start + 1, 7028], [ACT4_DURATION, 12500],
];
const METRIC_RICHTER: [number, number][] = [
  [0, 8.45], [S_EF75.start + 1, 8.98], [S_EF80.start + 1, 9.87],
  [S_EF86.start + 1, 11.06], [S_EF92.start + 1, 12.15], [ACT4_DURATION, 12.8],
];
const METRIC_DMG: [number, number][] = [
  [0, 340e9], [S_EF75.start + 1, 620e9], [S_EF80.start + 1, 2.4e12],
  [S_EF86.start + 1, 8.9e12], [S_EF92.start + 1, 24e12], [ACT4_DURATION, 42e12],
];

function snapAct4(t: number): TornadoMetricsSnapshot {
  const windKmh = sampleLogKeys(METRIC_WIND, t);
  const mach = windKmh / 3.6 / 343;
  return {
    ef: sampleKeys(METRIC_EF, t),
    windKmh,
    mach,
    widthM: sampleLogKeys(METRIC_WIDTH, t),
    pCoreHpa: sampleKeys(METRIC_PCORE, t),
    tempC: sampleLogKeys(METRIC_TEMP, t),
    richter: sampleKeys(METRIC_RICHTER, t),
    damageUsd: sampleLogKeys(METRIC_DMG, t),
    showTemp: true,
  };
}

function lerpColor(a: string, b: string, k: number): string {
  return "#" + new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, k))).getHexString();
}

/** Stratospheric / Hypersonic Glowing Low-Poly Super-Vortex (shifts from storm grey -> Venus molten orange -> solar gold). */
const HyperVortexFX: React.FC<{ heat: number; plasma: number; scale: number; t: number }> = ({
  heat,
  plasma,
  scale,
  t,
}) => {
  const TIERS = 20;
  const PUFFS = 180;
  const puffRef = useRef<THREE.InstancedMesh>(null!);
  const seeds = useMemo(() => Array.from({ length: PUFFS }, (_, i) => ({
    a0: random(`hva${i}`) * Math.PI * 2,
    h0: random(`hvh${i}`),
    rK: 0.72 + random(`hvr${i}`) * 1.15,
    spd: 0.6 + random(`hvs${i}`) * 0.85,
    s: 1.4 + random(`hvz${i}`) * 2.2,
  })), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpCol = useMemo(() => new THREE.Color(), []);

  const baseCoreCol = lerpColor(lerpColor("#5f6b7a", "#e86a24", heat), "#ffd578", plasma);
  const baseEmissive = lerpColor(lerpColor("#101824", "#d9460c", heat), "#ff9f2e", plasma);
  const emissiveInt = 0.08 + heat * 0.55 + plasma * 0.5;
  const hTotal = 160 * scale;
  const rBase = 24 * scale;

  useLayoutEffect(() => {
    const im = puffRef.current;
    if (!im) return;
    for (let i = 0; i < PUFFS; i++) {
      const s = seeds[i];
      const hFrac = (s.h0 + t * 0.14 * s.spd) % 1;
      const y = hFrac * hTotal * 0.92;
      const r = rBase * (0.75 + 1.4 * Math.pow(hFrac, 1.4)) * s.rK;
      const ang = s.a0 + t * (2.8 - hFrac * 1.1) * s.spd;
      dummy.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      dummy.rotation.set(t * 1.4 + i, ang, t * 0.9);
      const sc = s.s * scale * (1.2 + hFrac * 1.8);
      dummy.scale.set(sc * 1.3, sc * 0.65, sc);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
      const hotPuff = hFrac < 0.45 ? heat : heat * 0.5;
      const colHex = lerpColor(lerpColor("#9aa3ad", "#ff8438", hotPuff), "#ffe18f", plasma * (1 - hFrac * 0.5));
      im.setColorAt(i, tmpCol.set(colHex));
    }
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  });

  return (
    <group>
      {/* Faceted hypersonic core rings */}
      {Array.from({ length: TIERS }, (_, i) => {
        const f0 = i / TIERS;
        const f1 = (i + 1) / TIERS;
        const r0 = rBase * (0.55 + 0.8 * Math.pow(f0, 0.9) + 1.75 * Math.pow(f0, 2.2));
        const r1 = rBase * (0.55 + 0.8 * Math.pow(f1, 0.9) + 1.75 * Math.pow(f1, 2.2));
        const tierH = hTotal / TIERS;
        const hotBand = Math.max(0, 1 - f0 * 1.35);
        return (
          <mesh key={i} position={[0, (f0 + f1) * 0.5 * hTotal, 0]} rotation={[0, t * (3.2 - f0 * 1.4) + i * 0.45, 0]}>
            <cylinderGeometry args={[r1, r0, tierH * 1.1, 10]} />
            <meshStandardMaterial
              color={hotBand > 0.25 ? baseCoreCol : lerpColor("#4a5869", "#a38368", plasma * 0.6)}
              emissive={baseEmissive}
              emissiveIntensity={emissiveInt * (0.35 + 0.65 * hotBand)}
              flatShading
              roughness={0.95}
              transparent
              opacity={0.86}
            />
          </mesh>
        );
      })}

      {/* Billowing superheated low-poly dust & plasma clouds */}
      <instancedMesh ref={puffRef} args={[undefined, undefined, PUFFS]} frustumCulled={false}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          flatShading
          roughness={1}
          emissive={baseEmissive}
          emissiveIntensity={emissiveInt * 0.65}
          transparent
          opacity={0.55}
          depthWrite={false}
        />
      </instancedMesh>

      {/* Luminous supersonic shockwave rings */}
      {[0.24, 0.52].map((hf, idx) => (
        <mesh key={`sr${idx}`} position={[0, hTotal * hf, 0]} rotation={[Math.PI / 2, 0, t * (1.8 - idx * 0.6)]}>
          <torusGeometry args={[rBase * (1.3 + hf * 1.5), 1.6 * scale, 5, 16]} />
          <meshStandardMaterial
            color={heat > 0.4 ? "#ffd699" : "#dff4ff"}
            emissive={heat > 0.4 ? "#ff7722" : "#7fe9ff"}
            emissiveIntensity={0.65 + plasma * 0.4}
            flatShading
            transparent
            opacity={0.78}
          />
        </mesh>
      ))}
    </group>
  );
};

export const V002Act4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const earthTex = useMemo(() => procEarthTexture(), []);

  // Space darkness & heat/plasma progression across Act 4
  const spaceFrac = sampleKeys([[0, 0.15], [S_EF80.start, 0.58], [S_EF86.start, 0.88], [S_EF92.start, 1.0]], t);
  const heat = sampleKeys([[0, 0.0], [S_EF80.start + 3, 0.85], [S_EF86.start, 1.0], [ACT4_DURATION, 1.0]], t);
  const plasma = sampleKeys([[0, 0.0], [S_EF86.start + 4, 0.2], [S_EF92.start + 3, 0.95], [ACT4_DURATION, 1.0]], t);
  const vScale = sampleKeys([[0, 1.0], [S_EF80.start, 1.55], [S_EF86.start, 2.4], [ACT4_DURATION, 3.3]], t);

  const bgHex = lerpColor("#142030", "#030712", spaceFrac);

  // Continuous ascent from upper troposphere -> black stratosphere -> Kármán Line (100 km) looking across curved Earth!
  const camPos = useMemo<V3>(() => {
    const basePos: V3 = [
      sampleKeys([[0, -85], [S_EF80.start, -165], [S_EF86.start, -290], [ACT4_DURATION, -420]], t),
      sampleKeys([[0, 95], [S_EF80.start, 210], [S_EF86.start, 370], [ACT4_DURATION, 540]], t),
      sampleKeys([[0, 185], [S_EF80.start, 340], [S_EF86.start, 560], [ACT4_DURATION, 780]], t),
    ];
    const nm = nearMissBuffet(ACT4_NEAR_MISSES, t) * 5;
    const amp = 0.45 + nm;
    return [basePos[0] + Math.sin(t * 21) * amp, basePos[1] + Math.cos(t * 17) * amp, basePos[2]];
  }, [t]);

  const camLook = useMemo<V3>(() => [
    0,
    sampleKeys([[0, 58], [S_EF80.start, 92], [S_EF86.start, 130], [ACT4_DURATION, 175]], t),
    0,
  ], [t]);

  const stars = useMemo(() => Array.from({ length: 280 }, (_, i) => {
    const a = random(`a4sa${i}`) * Math.PI * 2;
    const b = random(`a4sb${i}`) * Math.PI * 0.48 + 0.05;
    const r = 4200 + random(`a4sr${i}`) * 2400;
    return [Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r + 200, Math.sin(a) * Math.cos(b) * r] as V3;
  }), []);

  const tags = useMemo<HudTagDef[]>(() => [
    { id: "t-neptune", text: "NEPTUNE WINDS (2,100 KM/H)", sub: "PUNCHES THROUGH 18 KM TROPOPAUSE", at: L19.start + at(VO_TRACKS.L019, "Neptune") - 0.3, until: L19.start + at(VO_TRACKS.L019, "Tohoku") - 0.6, tone: "cyan" },
    { id: "t-tohoku", text: "2011 TOHOKU EARTHQUAKE (M 9.0)", sub: "SWIRLING VORTEX KINETIC ENERGY", at: L19.start + at(VO_TRACKS.L019, "Tohoku") - 0.3, until: S_EF80.start - 0.3, tone: "pink" },
    { id: "t-venus", text: "VENUS SURFACE TEMP (464 °C)", sub: "MACH 2.75 FRICTION FURNACE", at: L20.start + at(VO_TRACKS.L020, "Venus") - 0.4, until: GLOW_SLAB_AT - 0.5, tone: "danger" },
    { id: "t-glow", text: "NEAR-MISS · SUPERHEATED DEBRIS", sub: "45 KM UP IN THE BLACK STRATOSPHERE", at: GLOW_SLAB_AT - 0.2, until: L20.start + at(VO_TRACKS.L020, "Chile") - 0.7, tone: "danger" },
    { id: "t-chile", text: "1960 CHILE EARTHQUAKE (M 9.5)", sub: "LARGEST QUAKE EVER RECORDED · $2.4T", at: L20.start + at(VO_TRACKS.L020, "Chile") - 0.4, until: S_EF86.start - 0.3, tone: "pink" },
    { id: "t-cont", text: "EF 8.6 · 850 KM CONTINENTAL VORTEX", sub: "CORE VACUUM (0 hPa) · $8.9T DAMAGE", at: S_EF86.start + 2.0, until: S_EF92.start - 0.3, tone: "danger" },
    { id: "t-karman", text: "KÁRMÁN LINE CROSSED (100 KM)", sub: "7,028 °C · HOTTER THAN THE SUN (5,500 °C)", at: L22.start + at(VO_TRACKS.L022, "space") - 0.5, until: ACT4_DURATION, tone: "danger" },
  ], []);

  const gauge = (tt: number): MiniGaugeDef | null => {
    if (tt >= S_EF80.start + 4 && tt < S_EF86.start) {
      return {
        title: "AERODYNAMIC FRICTION HEATING",
        leftLabel: "CORE: 464 °C",
        rightLabel: "VENUS: 465 °C",
        fill: 0.99,
        hot: true,
      };
    }
    if (tt >= S_EF92.start + 4) {
      return {
        title: "SHOCK PLASMA TEMPERATURE",
        leftLabel: "SUN SURFACE: 5,500 °C",
        rightLabel: "CORE: 7,028 °C",
        fill: 1.0,
        hot: true,
      };
    }
    return null;
  };

  const cues = useMemo<Cue[]>(() => [
    blipCue(L19.start + at(VO_TRACKS.L019, "Neptune") - 0.3),
    boomCue(S_EF80.start + 0.5),
    { src: "sfx/v002_near_miss_metal.mp3", at: Math.max(0, GLOW_SLAB_AT - 0.35), vol: 1.0, rate: 1.12, len: 2.5 },
    blipCue(L20.start + at(VO_TRACKS.L020, "Chile") - 0.4),
    blipCue(S_EF86.start + 2.0),
    boomCue(S_EF92.start + 1.0),
    blipCue(L22.start + at(VO_TRACKS.L022, "space") - 0.5),
  ], []);

  const voiceActive = useMemo(() => isSpeaking(ACT4_SEQ.lines), []);

  return (
    <AbsoluteFill style={{ backgroundColor: bgHex }}>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <FrameKick />
        <PerspectiveCamera
          makeDefault
          fov={52}
          near={0.4}
          far={40000}
          position={camPos}
          onUpdate={(c) => c.lookAt(camLook[0], camLook[1], camLook[2])}
        />
        <ambientLight intensity={0.45} />
        <directionalLight position={[-600, 900, 500]} intensity={2.1} color="#fff2db" />

        {/* Stars fading cleanly in as we climb through the stratosphere into black space */}
        {stars.map((p, i) => (
          <mesh key={`st${i}`} position={p}>
            <boxGeometry args={[12, 12, 12]} />
            <meshBasicMaterial color={i % 4 === 0 ? "#b8e6ff" : "#ffffff"} transparent opacity={Math.min(1, spaceFrac * 1.15)} />
          </mesh>
        ))}

        {/* Curved stylized Earth sphere beneath the storm */}
        <mesh position={[0, -2400, 0]} rotation={[0.1, t * 0.015 - 1.3, 0]}>
          <sphereGeometry args={[2400, 48, 32]} />
          <meshStandardMaterial map={earthTex} roughness={0.95} flatShading />
        </mesh>

        {/* Glowing thin blue atmospheric limb halo along Earth's curved horizon */}
        <mesh position={[0, -2400, 0]}>
          <sphereGeometry args={[2455, 36, 24]} />
          <meshBasicMaterial color="#4da8ff" transparent opacity={0.18 * (1 - plasma * 0.3)} side={THREE.BackSide} />
        </mesh>

        {/* Faint glowing Kármán Line altitude ring marker at EF 9.2 */}
        {t >= S_EF92.start - 4 && (
          <mesh position={[0, 380, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[620, 3.2, 4, 48]} />
            <meshBasicMaterial color="#7fe9ff" transparent opacity={0.45} />
          </mesh>
        )}

        {/* Supersonic / Hypersonic Glowing Low-Poly Super-Vortex */}
        <HyperVortexFX heat={heat} plasma={plasma} scale={vScale} t={t} />

        {/* POV Near-Miss #5: Superheated glowing concrete & rebar chunk in black stratosphere */}
        <NearMissLayer events={ACT4_NEAR_MISSES} camPos={camPos} camLook={camLook} t={t} />
        <PostFX ao={0} jitter={0} strength={0.24} threshold={0.86} radius={0.38} />
      </ThreeCanvas>

      <V002Hud
        t={t}
        chapter="ACT 4 · SUPERSONIC HYPER-VORTEX"
        snap={snapAct4}
        lines={ACT4_SEQ.lines}
        tags={tags}
        gauge={gauge}
      />

      <V002Voice lines={ACT4_SEQ.lines} />
      <SoundBed
        music={[{ src: "music/v001_space.mp3", from: 0, to: ACT4_DURATION, vol: 0.95, fade: 2.0 }]}
        altitude={(tt) => 4000 + (tt / ACT4_DURATION) * 112000}
        speed={() => 650}
        space="space"
        cues={cues}
        voiceActive={voiceActive}
        musicVol={0.24}
      />
      {/* Tornado roar fades naturally as air thins out past the Kármán line into space silence! */}
      <Audio
        src={staticFile("sfx/v002_tornado_roar.mp3")}
        loop
        volume={(f) => {
          const tt = f / fps;
          const airFade = Math.max(0.05, 1 - (tt / ACT4_DURATION) * 0.88);
          const base = 0.45 * airFade;
          return voiceActive(tt) ? base * 0.55 : base;
        }}
      />
    </AbsoluteFill>
  );
};
