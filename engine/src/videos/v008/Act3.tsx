// AWKWARD SCALE 08 · PART 3 (Engine v4.9-5.0 Tornado Remake):
// "OFF THE CHART: EL RENO, NUCLEAR PLANT & MACH 1.0 — EF 5.5 TO EF 7.0" (L015..L018, ~120.3 s)
// ZERO-CUT SEAMLESS CONTINUATION:
//   - Starts at EXACT Part 2 end (`SEAM_2_3_ALT = 125 m`, `pullOutCam(125, { look: [0, 0, -24] })`,
//     `consume.r = 27.5 m`, SKY_PRESETS.storm) and climbs continuously to EXACT Part 4 start (`SEAM_3_4_ALT = 2,400 m`).
//   - Smoothly crossfades the metropolitan green ground into PlanetPullOut's city grid over alt 150 m -> 420 m
//     (zero 1-frame ground color pop!).
//   - Open-top aerial `MegaFunnelFX` (no giant opaque cloud boulders blocking the climbing camera!) + 3 El Reno
//     satellite sub-vortices + 1,180-particle `TornadoSwarm` + bright Mach 1.0 condensation collar & shockwaves.
//   - Upgraded Nuclear Power Plant (`NuclearPlantV008`): 28 subdivided turbine hall panels, twin 84-block crumbling
//     hyperbolic cooling towers with PHYSICS-COUPLED steam cutoff, and 24-plate containment dome cracking at 4.5 t/m^2!
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, Audio, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { AimedCamera } from "../../three/AimedCamera";
import type { V3 } from "../../physics/sim";
import { SandboxCityBackdrop } from "../../worlds/SandboxCity";
import { altAt, PlanetPullOut, pullOutCam, SKY_PRESETS } from "../../worlds/PlanetPullOut";
import { NearMissLayer, nearMissBuffet, type NearMissEvent } from "../../three/NearMiss";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { SoundBed, type Cue } from "../../kit/SoundBed";
import { isSpeaking } from "../../lib/pacing";
import { at } from "../../lib/voice";
import {
  ACT3_SEQ,
  ACT3_START,
  SEAM_2_3_ALT,
  SEAM_2_3_LOOK,
  SEAM_3_4_ALT,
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
import { TornadoSwarm } from "./TornadoSwarm";

export const ACT3_DURATION = ACT3_SEQ.duration;

const S_EF55 = shotOf(ACT3_SEQ.shots, "ef55_elreno");
const S_EF60 = shotOf(ACT3_SEQ.shots, "ef60_vacuum");
const S_EF65 = shotOf(ACT3_SEQ.shots, "ef65_skyline");
const S_EF70 = shotOf(ACT3_SEQ.shots, "ef70_mach1");

const L15 = linePlacement(ACT3_SEQ.lines, "L015");
const L16 = linePlacement(ACT3_SEQ.lines, "L016");
const L17 = linePlacement(ACT3_SEQ.lines, "L017");
const L18 = linePlacement(ACT3_SEQ.lines, "L018");

const GIRDER_NM_AT = L16.start + at(VO_TRACKS.L016, "blasts") + 0.45;
const NUC_INTRO_AT = L17.start + at(VO_TRACKS.L017, "nuclear");
const NUC_TURBINE_AT = L17.start + at(VO_TRACKS.L017, "turbine");
const NUC_COOLING_AT = L17.start + at(VO_TRACKS.L017, "cooling");
const NUC_CRACK_AT = L17.start + at(VO_TRACKS.L017, "cracks");
const MACH1_AT = L18.start + at(VO_TRACKS.L018, "Mach");

// Prominent metro-edge Nuclear Power Plant position clearly visible beside the mega-funnel during L017!
const NUC_POS: [number, number] = [195, 78];

const ACT3_NEAR_MISSES: NearMissEvent[] = [
  { id: "nm-girder", kind: "steelGirder", at: GIRDER_NM_AT, dur: 1.55, side: -1 },
];

// Unbroken log-smooth altitude climb from Part 2 end (125 m) -> Part 4 start (2,400 m)
const ALT_KEYS: [number, number][] = [
  [0, SEAM_2_3_ALT],
  [S_EF60.start, 270],
  [S_EF65.start, 440],
  [NUC_CRACK_AT + 2, 540],
  [S_EF70.start, 860],
  [ACT3_DURATION, SEAM_3_4_ALT],
];

const seg = (s: { start: number; dur: number }, val: number) => ({ start: s.start, end: s.start + s.dur, val });

const K_EF = buildPlateauKeys([
  seg(S_EF55, 5.5), seg(S_EF60, 6.0), seg(S_EF65, 6.5), seg(S_EF70, 7.0),
], 0.85);
const K_WIND = buildPlateauKeys([
  seg(S_EF55, 580), seg(S_EF60, 740), seg(S_EF65, 980), seg(S_EF70, 1235),
], 0.85);
const K_WIDTH = buildPlateauKeys([
  seg(S_EF55, 4300), seg(S_EF60, 8500), seg(S_EF65, 16000), seg(S_EF70, 28000),
], 0.85);
const K_PCORE = buildPlateauKeys([
  seg(S_EF55, 740.3), seg(S_EF60, 607.9), seg(S_EF65, 413.6), seg(S_EF70, 244.2),
], 0.85);
const K_RICHTER = buildPlateauKeys([
  seg(S_EF55, 6.40), seg(S_EF60, 7.01), seg(S_EF65, 7.58), seg(S_EF70, 8.06),
], 0.85);
const K_DMG = buildPlateauKeys([
  seg(S_EF55, 12e9), seg(S_EF60, 42e9), seg(S_EF65, 95e9), seg(S_EF70, 185e9),
], 0.85);

function snapAct3(t: number): TornadoMetricsSnapshot {
  const windKmh = sampleLogKeys(K_WIND, t);
  const mach = windKmh / 3.6 / 343;
  return {
    ef: sampleKeys(K_EF, t),
    windKmh,
    mach,
    widthM: sampleLogKeys(K_WIDTH, t),
    pCoreHpa: sampleKeys(K_PCORE, t),
    tempC: 20 + mach * mach * 58,
    richter: sampleKeys(K_RICHTER, t),
    damageUsd: sampleLogKeys(K_DMG, t),
    showTemp: false,
  };
}

/**
 * Open-top aerial mega-funnel (zero opaque top cloud boulders blocking pullOutCam from above!):
 * Twisting faceted core rings + translucent wind sheath + dense billowing ground dust skirt.
 */
const AerialFunnelFX: React.FC<{
  center: [number, number];
  coreRadius: number;
  height: number;
  t: number;
  seed?: string;
}> = ({ center, coreRadius, height, t, seed = "af" }) => {
  const [cx, cz] = center;
  const TIERS = 20;
  const DUST_N = 180;
  const dustRef = useRef<THREE.InstancedMesh>(null!);
  const seeds = useMemo(() => Array.from({ length: DUST_N }, (_, i) => ({
    a0: random(`${seed}a${i}`) * Math.PI * 2,
    h0: random(`${seed}h${i}`),
    rK: 0.45 + random(`${seed}r${i}`) * 1.45,
    spd: 0.6 + random(`${seed}s${i}`) * 0.8,
    sc: 0.55 + random(`${seed}z${i}`) * 0.85,
  })), [seed]);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const dustMat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: "#b8b3aa", emissive: "#4f5256", emissiveIntensity: 0.25, flatShading: true, roughness: 1, transparent: true, opacity: 0.54, depthWrite: false });
    m.userData.noAO = true;
    return m;
  }, []);

  useLayoutEffect(() => {
    const im = dustRef.current;
    if (!im) return;
    const collarH = Math.min(height * 0.32, 16 + coreRadius * 1.25);
    const unit = 0.8 + Math.pow(Math.max(1, coreRadius), 0.62) * 0.9;
    for (let i = 0; i < DUST_N; i++) {
      const s = seeds[i];
      const life = (s.h0 + t * 0.22 * s.spd) % 1;
      const env = Math.min(1, life / 0.16) * Math.min(1, (1 - life) / 0.24);
      const y = 1 + life * collarH;
      const r = coreRadius * s.rK * (0.85 + 0.5 * life);
      const ang = s.a0 + t * 3.8 * s.spd;
      dummy.position.set(cx + Math.cos(ang) * r, y, cz + Math.sin(ang) * r);
      dummy.rotation.set(t + i, ang, t * 0.7);
      const sc = unit * s.sc * (0.65 + 0.55 * env);
      dummy.scale.set(sc * 1.15, sc * 0.65, sc);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
  });

  const tierH = height / TIERS;
  const rAt = (f: number) => coreRadius * (0.44 + 0.56 * Math.pow(f, 0.85) + 1.35 * Math.pow(f, 2.2));
  const lightning = Math.sin(t * 17.3) * Math.sin(t * 29.7) > 0.94 ? 1 : 0;

  return (
    <group>
      {Array.from({ length: TIERS }, (_, i) => {
        const f0 = i / TIERS, f1 = (i + 1) / TIERS;
        const yMid = (f0 + f1) * 0.5 * height;
        const wobX = Math.sin(t * 1.4 + yMid * 0.015) * coreRadius * 0.12 * f0;
        const wobZ = Math.cos(t * 1.15 + yMid * 0.015) * coreRadius * 0.12 * f0;
        const r0 = rAt(f0), r1 = rAt(f1);
        const rotY = t * (4.6 - f0 * 1.8) + i * 0.45;
        const col = i < 4 ? "#6d747d" : i < 14 ? "#596473" : "#424d5c";
        return (
          <group key={i} position={[cx + wobX, yMid, cz + wobZ]} rotation={[0, rotY, 0]}>
            <mesh>
              <cylinderGeometry args={[r1 * 0.82, r0 * 0.82, tierH * 1.12, 10, 1, true]} />
              <meshStandardMaterial
                color={lightning && i > 14 ? "#8fb5d9" : col}
                emissive={lightning && i > 14 ? "#7fe9ff" : "#000000"}
                emissiveIntensity={lightning ? 0.5 : 0}
                flatShading roughness={1} transparent opacity={0.84 * (1 - Math.max(0, (f0 - 0.82) / 0.18) * 0.6)} side={THREE.DoubleSide}
              />
            </mesh>
            <mesh rotation={[0, -rotY * 0.35, 0]}>
              <cylinderGeometry args={[r1 * 1.22, r0 * 1.22, tierH * 1.06, 10, 1, true]} />
              <meshStandardMaterial color="#a6bccf" flatShading roughness={1} transparent opacity={0.26} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
          </group>
        );
      })}
      <instancedMesh ref={dustRef} args={[undefined, undefined, DUST_N]} material={dustMat} frustumCulled={false}>
        <icosahedronGeometry args={[1, 0]} />
      </instancedMesh>
    </group>
  );
};

/**
 * Upgraded Piece-by-Piece Nuclear Power Plant (v008):
 *   - Subdivided turbine hall (28 modular roof/wall panels peeling individually)
 *   - Twin hyperbolic cooling towers built from 7 rings x 12 curved staves = 84 blocks each
 *   - Physics-coupled steam plumes that cut off cleanly the instant the top ring begins crumbling
 *   - NRC-spec containment dome with 24 smaller faceted outer armor plates cracking at 4.5 tons/m^2
 */
const NuclearPlantV008: React.FC<{ pos: [number, number]; vortex: [number, number]; t: number }> = ({ pos, vortex, t }) => {
  const [px, pz] = pos;
  const toVx = vortex[0] - px;
  const toVz = vortex[1] - pz;
  const toVLen = Math.max(1, Math.hypot(toVx, toVz));
  const dirX = toVx / toVLen;
  const dirZ = toVz / toVLen;

  const turbK = Math.max(0, Math.min(1, (t - NUC_TURBINE_AT) / 4.2));
  const coolK = Math.max(0, Math.min(1, (t - NUC_COOLING_AT) / 5.5));
  const crackK = Math.max(0, Math.min(1, (t - NUC_CRACK_AT) / 4.8));
  const steamIntact = Math.max(0, 1 - coolK * 5.5);

  const renderTower = (ox: number, oz: number, seed: number) => {
    const TIERS = 7;
    const SEGS = 12;
    const H = 112;
    const th = H / TIERS;
    const rad = (f: number) => 22 + 16 * Math.pow((f - 0.68) / 0.68, 2);

    return (
      <group key={`ct${seed}`} position={[ox, 0, oz]}>
        {Array.from({ length: TIERS }, (_, i) => {
          const fMid = (i + 0.5) / TIERS;
          const rRing = rad(fMid);
          const segW = (2 * Math.PI * rRing) / SEGS * 0.94;
          const bandCol = i === TIERS - 1 ? "#c95242" : i === TIERS - 2 ? "#e8eef2" : "#cfd6de";
          const tierBaseDelay = ((TIERS - 1 - i) / TIERS) * 0.72 + seed * 0.06;

          return Array.from({ length: SEGS }, (_, s) => {
            const ang = (s / SEGS) * Math.PI * 2;
            const stagger = ((s * 7 + i * 3 + seed * 5) % SEGS) / SEGS * 0.14;
            const dk = Math.max(0, Math.min(1, (coolK - (tierBaseDelay + stagger)) / 0.28));
            const ease = dk * dk;
            const bx = Math.cos(ang) * rRing + dirX * ease * (145 + i * 24) + Math.sin(t * 3.5 + s + i) * ease * 16;
            const by = fMid * H + ease * (72 + i * 16 + (s % 3) * 10);
            const bz = Math.sin(ang) * rRing + dirZ * ease * (145 + i * 24) + Math.cos(t * 3.1 + s) * ease * 14;
            return (
              <mesh
                key={`${i}_${s}`}
                position={[bx, by, bz]}
                rotation={[ease * 2.4 * (s % 2 ? 1 : -1), -ang + Math.PI / 2 + ease * 1.8, ease * 1.9]}
              >
                <boxGeometry args={[segW, th * 0.96, 2.2]} />
                <meshStandardMaterial color={bandCol} flatShading roughness={1} />
              </mesh>
            );
          });
        })}

        {steamIntact > 0.02 && Array.from({ length: 10 }, (_, j) => {
          const p = ((j / 10) + t * 0.24) % 1;
          const bend = Math.pow(p, 1.35) * 90;
          const sc = (11 + p * 16) * steamIntact;
          return (
            <mesh
              key={`st${j}`}
              position={[dirX * bend, H + p * 72, dirZ * bend]}
              rotation={[t + j, j * 0.8, t * 0.6]}
              scale={[sc * 1.2, sc * 0.72, sc]}
            >
              <icosahedronGeometry args={[1, 0]} />
              <meshStandardMaterial color="#eef5fa" flatShading roughness={1} transparent opacity={0.46 * (1 - p) * steamIntact} depthWrite={false} />
            </mesh>
          );
        })}
      </group>
    );
  };

  const roofPanels = useMemo(() => {
    const out: { p: V3; s: V3; d: number }[] = [];
    for (let ix = 0; ix < 4; ix++) for (let iz = 0; iz < 3; iz++) {
      out.push({ p: [-28.5 + ix * 19, 26, -12.5 + iz * 12.5], s: [18.4, 1.8, 12.0], d: (ix * 3 + iz) * 0.04 });
    }
    return out;
  }, []);

  const wallPanels = useMemo(() => {
    const out: { p: V3; s: V3; d: number }[] = [];
    for (let ix = 0; ix < 4; ix++) for (let iy = 0; iy < 2; iy++) {
      out.push({ p: [-28.5 + ix * 19, 6.5 + iy * 13, 19], s: [18.4, 12.4, 1.8], d: 0.22 + (1 - iy) * 0.14 + ix * 0.05 });
    }
    for (let iz = 0; iz < 2; iz++) for (let iy = 0; iy < 2; iy++) {
      out.push({ p: [-38, 6.5 + iy * 13, -9.5 + iz * 19], s: [1.8, 12.4, 18.4], d: 0.34 + (1 - iy) * 0.14 + iz * 0.06 });
      out.push({ p: [38, 6.5 + iy * 13, -9.5 + iz * 19], s: [1.8, 12.4, 18.4], d: 0.36 + (1 - iy) * 0.14 + iz * 0.06 });
    }
    return out;
  }, []);

  const domePlates = useMemo(() => {
    const out: { ang: number; tier: number; delay: number }[] = [];
    for (let tier = 0; tier < 3; tier++) for (let i = 0; i < 8; i++) {
      out.push({ ang: (i / 8) * Math.PI * 2 + tier * 0.22, tier, delay: tier * 0.12 + (i % 4) * 0.09 });
    }
    return out;
  }, []);

  return (
    <group position={[px, 0, pz]} scale={1.15}>
      <mesh position={[0, 0.7, 0]}><boxGeometry args={[230, 1.4, 175]} /><meshStandardMaterial color="#8d97a2" flatShading roughness={1} /></mesh>
      <mesh position={[0, 1.45, 86]}><boxGeometry args={[228, 0.5, 2.2]} /><meshStandardMaterial color="#f0c84b" flatShading roughness={1} /></mesh>
      <mesh position={[0, 1.45, -86]}><boxGeometry args={[228, 0.5, 2.2]} /><meshStandardMaterial color="#f0c84b" flatShading roughness={1} /></mesh>

      {renderTower(-56, -28, 0)}
      {renderTower(46, -34, 1)}

      <group position={[-42, 0, 38]}>
        {[-18, 0, 18].map((gx, i) => (
          <mesh key={`gen${i}`} position={[gx, 7, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[5.5, 5.5, 13, 8]} />
            <meshStandardMaterial color="#4a637d" flatShading roughness={1} />
          </mesh>
        ))}
        {roofPanels.map((w, i) => {
          const k = Math.max(0, Math.min(1, (turbK - w.d) / 0.42));
          const e = k * k;
          return (
            <mesh key={`rf${i}`} position={[w.p[0] + dirX * e * 165, w.p[1] + e * (105 + (i % 3) * 14), w.p[2] + dirZ * e * 165]} rotation={[e * 2.6, e * 1.9, e * 2.1]}>
              <boxGeometry args={w.s} />
              <meshStandardMaterial color="#b8c4cf" flatShading roughness={1} />
            </mesh>
          );
        })}
        {wallPanels.map((w, i) => {
          const k = Math.max(0, Math.min(1, (turbK - w.d) / 0.42));
          const e = k * k;
          return (
            <mesh key={`wl${i}`} position={[w.p[0] + dirX * e * 150, w.p[1] + e * (88 + (i % 4) * 12), w.p[2] + dirZ * e * 150]} rotation={[e * 2.1, e * 1.5, e * 1.8]}>
              <boxGeometry args={w.s} />
              <meshStandardMaterial color="#7a8fa6" flatShading roughness={1} />
            </mesh>
          );
        })}
      </group>

      <group position={[46, 0, 34]}>
        <mesh position={[0, 21, 0]}><cylinderGeometry args={[25.5, 25.5, 42, 12]} /><meshStandardMaterial color="#3c4652" flatShading roughness={1} /></mesh>
        <mesh position={[0, 42, 0]}><icosahedronGeometry args={[25.2, 1]} /><meshStandardMaterial color="#3c4652" flatShading roughness={1} /></mesh>
        <mesh position={[0, 21, 0]}><cylinderGeometry args={[28, 28.5, 42, 12]} /><meshStandardMaterial color="#e0e6eb" flatShading roughness={1} /></mesh>
        {[12, 26, 39].map((ry) => (
          <mesh key={`rib${ry}`} position={[0, ry, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[28.4, 0.9, 5, 12]} />
            <meshStandardMaterial color="#5c6875" flatShading roughness={1} />
          </mesh>
        ))}
        {domePlates.map((pl, i) => {
          const k = Math.max(0, Math.min(1, (crackK - pl.delay) / 0.48));
          const e = k * k;
          const baseR = 25 - pl.tier * 6.5;
          const baseY = 44 + pl.tier * 8.5;
          const r = baseR + e * 38;
          return (
            <mesh
              key={`dp${i}`}
              position={[Math.cos(pl.ang) * r + dirX * e * 120, baseY + e * (85 + pl.tier * 20), Math.sin(pl.ang) * r + dirZ * e * 120]}
              rotation={[e * 2.5, pl.ang + e * 1.8, e * 1.7]}
            >
              <boxGeometry args={[9.5 - pl.tier * 1.4, 7.2, 7.8 - pl.tier * 1.2]} />
              <meshStandardMaterial color={i % 2 === 0 ? "#dfe5ea" : "#cfd7df"} flatShading roughness={1} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
};

/** Luminous low-poly Mach 1.0 condensation collar & pulsing concentric shockwaves snapping around the funnel. */
const MachShockCollar: React.FC<{ center: [number, number]; radius: number; height: number; t: number; machAt: number }> = ({
  center, radius, height, t, machAt,
}) => {
  if (t < machAt - 0.15) return null;
  const k = t - machAt;
  const grow = Math.min(1, Math.max(0, (k + 0.15) / 0.65));
  const collarY = height * 0.38;
  const collarR = radius * 1.92 * (0.75 + 0.25 * grow);
  const pulse = (Math.max(0, k) % 2.4) / 2.4;
  const waveR = radius * (1.6 + pulse * 6.8);
  const waveOp = (1 - pulse) * 0.55 * grow;

  return (
    <group position={[center[0], 0, center[1]]}>
      <mesh position={[0, collarY, 0]} rotation={[0, t * 2.4, 0]}>
        <cylinderGeometry args={[collarR * 1.42, collarR * 0.80, height * 0.16, 14, 1, true]} />
        <meshStandardMaterial color="#eef8ff" emissive="#9ce4ff" emissiveIntensity={0.62} flatShading transparent opacity={0.78 * grow} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, collarY - height * 0.04, 0]} rotation={[Math.PI / 2, 0, t * 1.5]}>
        <torusGeometry args={[collarR * 1.18, Math.max(5, radius * 0.13), 6, 18]} />
        <meshStandardMaterial color="#ffffff" emissive="#7fe9ff" emissiveIntensity={0.8} flatShading transparent opacity={0.9 * grow} />
      </mesh>
      <mesh position={[0, 26, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[waveR, Math.max(4, radius * 0.09), 4, 32]} />
        <meshBasicMaterial color="#cceeff" transparent opacity={waveOp} />
      </mesh>
    </group>
  );
};

export const V008Act3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const gt = ACT3_START + t;

  const alt = altAt(t, ALT_KEYS);
  const nucFocus = sampleKeys([
    [S_EF65.start, 0],
    [NUC_INTRO_AT + 1.5, 0.52],
    [NUC_CRACK_AT + 2.5, 0.52],
    [S_EF70.start + 1.5, 0],
  ], t);
  const lookTarget: V3 = [
    SEAM_2_3_LOOK[0] * (1 - nucFocus) + NUC_POS[0] * 0.62 * nucFocus,
    SEAM_2_3_LOOK[1],
    SEAM_2_3_LOOK[2] * (1 - nucFocus) + NUC_POS[1] * 0.48 * nucFocus,
  ];
  const cam = pullOutCam(alt, { look: lookTarget });

  const machShock = Math.abs(t - MACH1_AT) < 0.7 ? (1 - Math.abs(t - MACH1_AT) / 0.7) * (alt * 0.004) : 0;
  const nmBuffet = nearMissBuffet(ACT3_NEAR_MISSES, t);
  const camPos: V3 = [
    cam.pos[0] + Math.sin(gt * 23) * (machShock + nmBuffet * 3.5),
    cam.pos[1] + Math.cos(gt * 19) * (machShock + nmBuffet * 2.4),
    cam.pos[2],
  ];

  // Smooth linear green-lawn -> PlanetPullOut city-grid ground crossfade over alt 150 m -> 420 m (ZERO 1-frame snap!)
  const greenGroundOp = Math.max(0, Math.min(1, 1 - (alt - 150) / 270));

  const consumeR = alt * 0.22;
  const rCore = sampleKeys([[0, 40], [S_EF60.start, 72], [S_EF65.start, 118], [S_EF70.start, 175], [ACT3_DURATION, 260]], t);
  const fH = sampleKeys([[0, 240], [S_EF60.start, 390], [S_EF65.start, 560], [S_EF70.start, 780], [ACT3_DURATION, 1080]], t);
  const cx: [number, number] = [0, -24];

  const subVortices = [0, 1, 2].map((i) => {
    const ang = (i / 3) * Math.PI * 2 + gt * 0.52;
    const orbitR = rCore * 2.05;
    return [cx[0] + Math.cos(ang) * orbitR, cx[1] + Math.sin(ang) * orbitR] as [number, number];
  });
  const showSubs = t >= S_EF55.start + 4.5 && t < S_EF70.start + 3;
  const fredScale = Math.max(1, cam.near * 2.4);

  const stageLabel =
    t < S_EF60.start ? "EL RENO MULTI-VORTEX · EF 5.5" :
    t < S_EF65.start ? "EXPLOSIVE VACUUM · EF 6.0" :
    t < S_EF70.start ? "NUCLEAR PLANT · EF 6.5" :
    "MACH 1.0 SONIC BOOM · EF 7.0";

  const tags = useMemo<HudTagDef[]>(() => [
    { id: "t-elreno", text: "EL RENO 2013 RECORD (4.2 KM)", sub: "3 SATELLITE SUB-VORTICES CARVE OUTER CITY", at: L15.start + at(VO_TRACKS.L015, "El"), until: S_EF60.start - 0.5, tone: "danger" },
    { id: "t-ef6", text: "HYPOTHETICAL EF 6.0 · 608 hPa", sub: "EXPLOSIVE OUTWARD WINDOW BLOWOUT", at: S_EF60.start + 1.0, until: GIRDER_NM_AT - 0.5, tone: "danger" },
    { id: "t-girder", text: "NEAR-MISS · STEEL GIRDER", sub: "40% ATMOSPHERIC PRESSURE LOST · $42B", at: GIRDER_NM_AT - 0.15, until: S_EF65.start - 0.5, tone: "pink" },
    { id: "t-nuc-holds", text: "NRC REG. GUIDE 1.76 · DOME HOLDS", sub: "1.2 M REINFORCED CONCRETE SURVIVES PAST EF5", at: NUC_INTRO_AT + 1.5, until: NUC_CRACK_AT - 0.4, tone: "cyan" },
    { id: "t-nuc-crack", text: "4.5 TONS/m² · OUTER SHIELD CRACKS", sub: "COOLING TOWERS & TURBINE HALL STRIPPED · $95B", at: NUC_CRACK_AT - 0.1, until: S_EF70.start - 0.5, tone: "danger" },
    { id: "t-mach1", text: "MACH 1.0 · SOUND BARRIER BROKEN", sub: "< EVEREST SUMMIT PRESSURE (244 hPa)", at: MACH1_AT, until: L18.start + at(VO_TRACKS.L018, "Katrina") - 0.9, tone: "danger" },
    { id: "t-katrina", text: "HURRICANE KATRINA ($125B)", sub: "NOW $185B · RICHTER M 8.1 EQUIV.", at: L18.start + at(VO_TRACKS.L018, "Katrina") - 0.5, until: ACT3_DURATION - 0.4, tone: "pink" },
  ], []);

  const gauge = (tt: number): MiniGaugeDef | null => {
    if (tt >= S_EF60.start + 1 && tt < S_EF65.start - 0.4) {
      return { title: "WINDOW PRESSURE DIFFERENTIAL", leftLabel: "1,013 hPa INDOOR", rightLabel: "608 hPa CORE (-40%)", fill: 0.78, hot: true };
    }
    if (tt >= S_EF65.start + 1 && tt < S_EF70.start - 0.4) {
      const cracked = tt >= NUC_CRACK_AT;
      return {
        title: "CONTAINMENT DOME WIND LOAD",
        leftLabel: cracked ? "4.5 TONS/m² · BREACHED" : "NRC EF5 LIMIT: SURVIVES",
        rightLabel: cracked ? "SHELL CRACKED" : "DOME HOLDING",
        fill: cracked ? 1.0 : 0.74,
        hot: cracked,
      };
    }
    if (tt >= MACH1_AT && tt < ACT3_DURATION - 0.3) {
      return { title: "CORE PRESSURE VS. MT. EVEREST", leftLabel: "CORE: 244 hPa", rightLabel: "EVEREST SUMMIT: 337 hPa", fill: 0.94, hot: true };
    }
    return null;
  };

  const speaking = useMemo(() => isSpeaking(ACT3_SEQ.lines), []);
  const cues = useMemo<Cue[]>(() => [
    { src: "sfx/v002_near_miss_metal.mp3", at: Math.max(0, GIRDER_NM_AT - 0.30), vol: 0.24, rate: 0.80, len: 2.0 },
    { src: "sfx/v002_wood_rip.mp3", at: NUC_TURBINE_AT, vol: 0.18, len: 3.4 },
    { src: "sfx/v003_structural_groan.mp3", at: NUC_COOLING_AT, vol: 0.17, len: 3.2 },
    { src: "sfx/v001_land_huge.mp3", at: NUC_CRACK_AT - 0.1, vol: 0.22, len: 3.2 },
    { src: "sfx/sonic_boom.mp3", at: MACH1_AT, vol: 0.25, len: 2.5 },
  ], []);

  return (
    <AbsoluteFill style={{ backgroundColor: "#142030" }}>
      <ThreeCanvas width={width} height={height} shadows={alt < 600} gl={{ antialias: true, preserveDrawingBuffer: true }} dpr={1}>
        <FrameKick />
        <AimedCamera makeDefault fov={cam.fov} near={cam.near} far={cam.far} position={camPos} look={cam.look} />

        {/* SandboxCityBackdrop with hideGround=true + smooth fading green lawn so ZERO 1-frame ground color snap! */}
        <SandboxCityBackdrop detail={false} sky={false} hideGround focus={[0, 0, -24]} storm={1} sunExtent={260} />
        {greenGroundOp > 0.01 && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
            <circleGeometry args={[1800, 48]} />
            <meshStandardMaterial color="#44993d" flatShading roughness={1} transparent opacity={greenGroundOp} depthWrite={false} />
          </mesh>
        )}

        <PlanetPullOut
          alt={alt}
          cam={camPos}
          far={cam.far}
          vt={gt}
          sky={SKY_PRESETS.storm}
          inner={900}
          lights={false}
          consume={{ r: consumeR, kind: "storm" }}
        />

        <NuclearPlantV008 pos={NUC_POS} vortex={cx} t={t} />

        {/* Open-top aerial mega-funnel (zero cloud occlusion!) + 1,180-particle circling debris swarm */}
        <AerialFunnelFX center={cx} coreRadius={rCore} height={fH} t={gt} seed="m3" />
        <TornadoSwarm center={cx} coreRadius={rCore} windSpeed={260} height={fH} t={gt} foliage={0.05} heat={0} intensity={1} />

        {showSubs && subVortices.map((sc, i) => (
          <AerialFunnelFX key={`sub${i}`} center={sc} coreRadius={rCore * 0.28} height={fH * 0.72} t={gt + i * 2.1} seed={`s${i}`} />
        ))}

        <MachShockCollar center={cx} radius={rCore} height={fH} t={t} machAt={MACH1_AT} />

        {nmBuffet > 0.01 && (
          <ConnectedPovFredRig camPos={camPos} camLook={cam.look} pose="brace" t={gt} pull={1} scale={fredScale} />
        )}
        <NearMissLayer events={ACT3_NEAR_MISSES} camPos={camPos} camLook={cam.look} t={t} />
        <PostFX ao={alt < 1200 ? 0.8 : 0} jitter={0.05} strength={0.30} threshold={0.88} radius={0.38} />
      </ThreeCanvas>

      <V008Hud t={t} chapter={stageLabel} snap={snapAct3} tags={tags} gauge={gauge} />
      <V008Voice lines={ACT3_SEQ.lines} />
      <V008MusicBed volume={0.055} />

      <Audio
        src={staticFile("sfx/v002_tornado_roar.mp3")}
        loop
        volume={(f) => {
          const tt = f / fps;
          const base = 0.22 + (tt / ACT3_DURATION) * 0.04;
          return speaking(tt) ? base * 0.48 : base;
        }}
      />
      <SoundBed music={[]} cues={cues} voiceActive={speaking} />
    </AbsoluteFill>
  );
};
