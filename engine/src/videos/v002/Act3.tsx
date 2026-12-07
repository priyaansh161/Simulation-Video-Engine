// AWKWARD SCALE 02 · ACT 3: "OFF THE CHART — EF 5.5 TO MACH 1.0" (L015..L018, ~107 s)
// Seamless climb from Act 2's end [-24, 136, 152] up to high-altitude metropolitan overview [-220, 820, 1050]:
//   - EF 5.5: Passes El Reno width record (4.3 km) + 3 orbiting satellite sub-vortices carving outer FlatCity
//   - EF 6.0: Hypothetical EF6 · Core pressure 608 hPa (40% vacuum) + Explosive Window Blowout infographic +
//             NEAR-MISS #4: Twisted steel I-beam girder & window frame slicing across the POV lens
//   - EF 6.5: Transonic 980 km/h · 4.5 tons/m² dynamic wind pressure · entire skyline swallowed in low-poly dust
//   - EF 7.0: MACH 1.00 SOUND BARRIER BROKEN · glowing white Mach condensation ring + concentric shockwaves +
//             core pressure below Everest summit (244 hPa < 337 hPa) + damage passes Hurricane Katrina ($185B)
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, Audio, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import type { V3 } from "../../physics/sim";
import { FlatCity } from "../../kit/FlatCity";
import { SkyDome } from "../../three/Props";
import { SunRig } from "../../kit/SunRig";
import { TornadoFX } from "../../three/TornadoFX";
import { NearMissLayer, nearMissBuffet, type NearMissEvent } from "../../three/NearMiss";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { SoundBed, blipCue, boomCue, type Cue } from "../../kit/SoundBed";
import { isSpeaking } from "../../lib/pacing";
import { at } from "../../lib/voice";
import {
  ACT3_SEQ,
  VO_TRACKS,
  linePlacement,
  sampleKeys,
  sampleLogKeys,
  shotOf,
  type TornadoMetricsSnapshot,
} from "./data";
import { V002Hud, type HudTagDef, type MiniGaugeDef } from "./Hud";
import { V002Voice } from "./VoiceTrack";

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
const NUC_HOLDS_AT = L17.start + at(VO_TRACKS.L017, "holds");
const NUC_CRACK_AT = L17.start + at(VO_TRACKS.L017, "cracks");
const MACH1_AT = L18.start + at(VO_TRACKS.L018, "Mach");

// Nuclear power plant landmark positioned on the east metro edge so Act 3's climbing camera frames it right beside the funnel!
const NUC_POS: [number, number] = [175, 130];

const ACT3_NEAR_MISSES: NearMissEvent[] = [
  { id: "nm-girder", kind: "steelGirder", at: GIRDER_NM_AT, dur: 1.55, side: -1 },
];

// Verified metrics keyframes matching numbers.json (seamless from Act 2 end EF 5.25 -> EF 7.2)
const METRIC_EF: [number, number][] = [
  [0, 5.25], [S_EF55.start + 1, 5.5], [S_EF60.start + 1, 6.0],
  [S_EF65.start + 1, 6.5], [S_EF70.start - 1.5, 6.6], [S_EF70.start + 1.2, 7.0], [ACT3_DURATION, 7.25],
];
const METRIC_WIND: [number, number][] = [
  [0, 535], [S_EF55.start + 1, 580], [S_EF60.start + 1, 740],
  [S_EF65.start + 1, 980], [S_EF70.start - 1.5, 1020], [MACH1_AT, 1235], [ACT3_DURATION, 1520],
];
const METRIC_WIDTH: [number, number][] = [
  [0, 3100], [S_EF55.start + 1, 4300], [S_EF60.start + 1, 8500],
  [S_EF65.start + 1, 16000], [S_EF70.start - 1.5, 17500], [S_EF70.start + 1.5, 28000], [ACT3_DURATION, 42000],
];
const METRIC_PCORE: [number, number][] = [
  [0, 775.0], [S_EF55.start + 1, 740.3], [S_EF60.start + 1, 607.9],
  [S_EF65.start + 1, 413.6], [S_EF70.start - 1.5, 395.0], [S_EF70.start + 1.5, 244.2], [ACT3_DURATION, 118.0],
];
const METRIC_RICHTER: [number, number][] = [
  [0, 6.10], [S_EF55.start + 1, 6.40], [S_EF60.start + 1, 7.01],
  [S_EF65.start + 1, 7.58], [S_EF70.start - 1.5, 7.65], [S_EF70.start + 1.5, 8.06], [ACT3_DURATION, 8.45],
];
const METRIC_DMG: [number, number][] = [
  [0, 6.8e9], [S_EF55.start + 1, 12e9], [S_EF60.start + 1, 42e9],
  [S_EF65.start + 1, 82e9], [S_EF70.start - 1.5, 95e9], [S_EF70.start + 1.5, 185e9], [ACT3_DURATION, 340e9],
];

function snapAct3(t: number): TornadoMetricsSnapshot {
  const windKmh = sampleLogKeys(METRIC_WIND, t);
  const mach = windKmh / 3.6 / 343;
  return {
    ef: sampleKeys(METRIC_EF, t),
    windKmh,
    mach,
    widthM: sampleLogKeys(METRIC_WIDTH, t),
    pCoreHpa: sampleKeys(METRIC_PCORE, t),
    tempC: 20 + mach * mach * 58,
    richter: sampleKeys(METRIC_RICHTER, t),
    damageUsd: sampleLogKeys(METRIC_DMG, t),
    showTemp: false,
  };
}

/** High-altitude swirling architectural debris cloud (building slabs, roofs, steel beams) around the mega-wedge. */
const MegaDebrisSwarm: React.FC<{ center: [number, number]; radius: number; height: number; t: number }> = ({
  center,
  radius,
  height,
  t,
}) => {
  const N = 220;
  const ref = useRef<THREE.InstancedMesh>(null!);
  const seeds = useMemo(() => Array.from({ length: N }, (_, i) => ({
    a0: random(`m3a${i}`) * Math.PI * 2,
    h0: random(`m3h${i}`),
    rK: 0.85 + random(`m3r${i}`) * 1.1,
    spd: 0.55 + random(`m3s${i}`) * 0.75,
    sx: 2.2 + random(`m3x${i}`) * 5.5,
    sy: 0.35 + random(`m3y${i}`) * 1.1,
    sz: 1.8 + random(`m3z${i}`) * 4.5,
    col: ["#8fb3d1", "#c9855f", "#d9c7a8", "#dce3ea", "#4d5b73", "#b84a39", "#9bb8a0"][i % 7],
  })), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const c = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    for (let i = 0; i < N; i++) {
      const s = seeds[i];
      const hFrac = (s.h0 + t * 0.06 * s.spd) % 1;
      const y = 6 + hFrac * height * 0.72;
      const r = radius * (0.7 + 0.9 * Math.pow(hFrac, 1.25)) * s.rK;
      const ang = s.a0 + t * (1.8 - hFrac * 0.7) * s.spd;
      dummy.position.set(center[0] + Math.cos(ang) * r, y, center[1] + Math.sin(ang) * r);
      dummy.rotation.set(t * 2.4 * s.spd + i, ang, t * 1.9 * s.spd);
      const sc = 0.7 + (radius / 70) * 0.9;
      dummy.scale.set(s.sx * sc, s.sy * sc, s.sz * sc);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
      im.setColorAt(i, c.set(s.col));
    }
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, N]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial flatShading roughness={1} />
    </instancedMesh>
  );
};

/** Flat low-poly Nuclear Power Plant (twin hyperbolic steaming cooling towers, turbine hall, NRC-spec containment dome). */
const NuclearPlant: React.FC<{
  pos: [number, number];
  vortex: [number, number];
  t: number;
}> = ({ pos, vortex, t }) => {
  const [px, pz] = pos;
  const toVx = vortex[0] - px;
  const toVz = vortex[1] - pz;
  const toVLen = Math.max(1, Math.hypot(toVx, toVz));
  const dirX = toVx / toVLen;
  const dirZ = toVz / toVLen;

  // Progressive destruction drivers synced to exact spoken words in L017
  const turbK = Math.max(0, Math.min(1, (t - NUC_TURBINE_AT) / 4.2));
  const coolK = Math.max(0, Math.min(1, (t - NUC_COOLING_AT) / 5.5));
  const crackK = Math.max(0, Math.min(1, (t - NUC_CRACK_AT) / 4.8));

  // Helper: 7-ring pinched hyperbolic cooling tower that crumbles top-down ring-by-ring into the tornado!
  const renderCoolingTower = (ox: number, oz: number, seed: number) => {
    const TIERS = 7;
    const H = 112;
    const th = H / TIERS;
    const rad = (f: number) => 22 + 16 * Math.pow((f - 0.68) / 0.68, 2); // classic pinched hyperboloid waist!
    return (
      <group key={`ct${seed}`} position={[ox, 0, oz]}>
        {Array.from({ length: TIERS }, (_, i) => {
          const f0 = i / TIERS;
          const f1 = (i + 1) / TIERS;
          // Top tiers (i = 6 -> 0) detach sequentially as coolK climbs 0 -> 1
          const tierDelay = ((TIERS - 1 - i) / TIERS) * 0.72 + seed * 0.08;
          const dk = Math.max(0, Math.min(1, (coolK - tierDelay) / 0.34));
          const ease = dk * dk;
          const flyX = dirX * ease * (140 + i * 22) + Math.sin(t * 3 + i + seed) * ease * 18;
          const flyY = ease * (65 + i * 16);
          const flyZ = dirZ * ease * (140 + i * 22);
          const bandCol = i === TIERS - 1 ? "#c95242" : i === TIERS - 2 ? "#e8eef2" : "#cfd6de";
          return (
            <mesh
              key={i}
              position={[flyX, (f0 + f1) * 0.5 * H + flyY, flyZ]}
              rotation={[ease * 1.4 * (i % 2 ? 1 : -1), ease * 2.2, ease * 1.1]}
            >
              <cylinderGeometry args={[rad(f1), rad(f0), th * 1.04, 10, 1, true]} />
              <meshStandardMaterial color={bandCol} flatShading roughness={1} side={THREE.DoubleSide} />
            </mesh>
          );
        })}
        {/* Soft white low-poly steam puffs rising from tower top and bending sharply toward the tornado */}
        {Array.from({ length: 10 }, (_, j) => {
          const p = ((j / 10) + t * 0.24) % 1;
          const bend = Math.pow(p, 1.35) * 95;
          const sc = (11 + p * 16) * (1 - coolK * 0.55);
          return (
            <mesh
              key={`st${j}`}
              position={[dirX * bend, H + p * 75, dirZ * bend]}
              rotation={[t + j, j * 0.8, t * 0.6]}
              scale={[sc * 1.2, sc * 0.72, sc]}
            >
              <icosahedronGeometry args={[1, 0]} />
              <meshStandardMaterial color="#eef5fa" flatShading roughness={1} transparent opacity={0.42 * (1 - p)} depthWrite={false} />
            </mesh>
          );
        })}
      </group>
    );
  };

  // Outer concrete armor plates on the NRC-spec containment dome (hold past EF5, fracture & lift only at EF 6.5!)
  const domePlates = useMemo(() => Array.from({ length: 8 }, (_, i) => ({
    ang: (i / 8) * Math.PI * 2,
    delay: (i % 4) * 0.14,
  })), []);

  return (
    <group position={[px, 0, pz]}>
      {/* Concrete industrial compound slab + hazard curb */}
      <mesh position={[0, 0.7, 0]}>
        <boxGeometry args={[230, 1.4, 175]} />
        <meshStandardMaterial color="#8d97a2" flatShading roughness={1} />
      </mesh>
      <mesh position={[0, 1.45, 86]}><boxGeometry args={[228, 0.5, 2.2]} /><meshStandardMaterial color="#f0c84b" flatShading roughness={1} /></mesh>
      <mesh position={[0, 1.45, -86]}><boxGeometry args={[228, 0.5, 2.2]} /><meshStandardMaterial color="#f0c84b" flatShading roughness={1} /></mesh>

      {/* Twin Hyperbolic Cooling Towers (crumble ring-by-ring at NUC_COOLING_AT) */}
      {renderCoolingTower(-58, -28, 0)}
      {renderCoolingTower(48, -36, 1)}

      {/* Turbine Hall (roof & side walls strip cleanly upward at NUC_TURBINE_AT) */}
      <group position={[-42, 0, 38]}>
        {/* Interior heavy steel turbine generators revealed when hall strips away */}
        {[-18, 0, 18].map((gx, i) => (
          <mesh key={`gen${i}`} position={[gx, 7, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[5.5, 5.5, 13, 8]} />
            <meshStandardMaterial color="#4a637d" flatShading roughness={1} />
          </mesh>
        ))}
        {/* Roof + 3 walls peeling into the vortex */}
        {[
          { p: [0, 26, 0] as V3, s: [76, 2.2, 38] as V3, col: "#b8c4cf", d: 0.0 },
          { p: [0, 13, 19] as V3, s: [76, 26, 2] as V3, col: "#7a8fa6", d: 0.18 },
          { p: [-38, 13, 0] as V3, s: [2, 26, 38] as V3, col: "#7a8fa6", d: 0.32 },
          { p: [38, 13, 0] as V3, s: [2, 26, 38] as V3, col: "#7a8fa6", d: 0.45 },
        ].map((w, i) => {
          const k = Math.max(0, Math.min(1, (turbK - w.d) / 0.5));
          const e = k * k;
          return (
            <mesh
              key={`th${i}`}
              position={[w.p[0] + dirX * e * 155, w.p[1] + e * 95, w.p[2] + dirZ * e * 155]}
              rotation={[e * 2.1, e * 1.4, e * 1.8]}
            >
              <boxGeometry args={w.s} />
              <meshStandardMaterial color={w.col} flatShading roughness={1} />
            </mesh>
          );
        })}
      </group>

      {/* NRC-Spec 1.2 m Steel-Reinforced Concrete Containment Dome (HOLDS past EF5, cracks outer shell at 4.5 tons/m²!) */}
      <group position={[46, 0, 34]}>
        {/* Inner dark reinforced steel core liner (revealed only when outer shell cracks at EF 6.5!) */}
        <mesh position={[0, 21, 0]}>
          <cylinderGeometry args={[25.5, 25.5, 42, 12]} />
          <meshStandardMaterial color="#3c4652" flatShading roughness={1} />
        </mesh>
        <mesh position={[0, 42, 0]}>
          <icosahedronGeometry args={[25.2, 1]} />
          <meshStandardMaterial color="#3c4652" flatShading roughness={1} />
        </mesh>
        {/* Main thick pale-concrete containment cylinder & ribbed steel bands */}
        <mesh position={[0, 21, 0]}>
          <cylinderGeometry args={[28, 28.5, 42, 12]} />
          <meshStandardMaterial color="#e0e6eb" flatShading roughness={1} />
        </mesh>
        {[12, 26, 39].map((ry) => (
          <mesh key={`rib${ry}`} position={[0, ry, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[28.4, 0.9, 5, 12]} />
            <meshStandardMaterial color="#5c6875" flatShading roughness={1} />
          </mesh>
        ))}
        {/* Outer faceted dome armor plates — stay rock-solid until NUC_CRACK_AT, then fracture & lift off! */}
        {domePlates.map((pl, i) => {
          const k = Math.max(0, Math.min(1, (crackK - pl.delay) / 0.55));
          const e = k * k;
          const r = 21 + e * 34;
          return (
            <mesh
              key={`dp${i}`}
              position={[
                Math.cos(pl.ang) * r + dirX * e * 115,
                50 + e * (75 + (i % 3) * 18),
                Math.sin(pl.ang) * r + dirZ * e * 115,
              ]}
              rotation={[e * 2.2, pl.ang + e * 1.6, e * 1.4]}
            >
              <boxGeometry args={[18, 13, 18]} />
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
  center,
  radius,
  height,
  t,
  machAt,
}) => {
  if (t < machAt - 0.15) return null;
  const k = t - machAt;
  const grow = Math.min(1, Math.max(0, (k + 0.15) / 0.65));
  const collarY = height * 0.34;
  const collarR = radius * 1.85 * (0.75 + 0.25 * grow);

  // Repeating outward shockwave pulse every 2.4 s
  const pulse = (Math.max(0, k) % 2.4) / 2.4;
  const waveR = radius * (1.5 + pulse * 6.5);
  const waveOp = (1 - pulse) * 0.45 * grow;

  return (
    <group position={[center[0], 0, center[1]]}>
      {/* Faceted white Mach condensation cone collar */}
      <mesh position={[0, collarY, 0]} rotation={[0, t * 2.4, 0]}>
        <cylinderGeometry args={[collarR * 1.38, collarR * 0.78, height * 0.16, 12, 1, true]} />
        <meshStandardMaterial
          color="#eef8ff"
          emissive="#9ce4ff"
          emissiveIntensity={0.48}
          flatShading
          transparent
          opacity={0.74 * grow}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {/* Crisp bright equatorial sonic ring */}
      <mesh position={[0, collarY - height * 0.04, 0]} rotation={[Math.PI / 2, 0, t * 1.5]}>
        <torusGeometry args={[collarR * 1.15, Math.max(4, radius * 0.12), 5, 14]} />
        <meshStandardMaterial color="#ffffff" emissive="#7fe9ff" emissiveIntensity={0.65} flatShading transparent opacity={0.85 * grow} />
      </mesh>
      {/* Pulsing ground-hugging shockwave ring expanding across the metropolis */}
      <mesh position={[0, 18, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[waveR, Math.max(3, radius * 0.08), 4, 24]} />
        <meshBasicMaterial color="#cceeff" transparent opacity={waveOp} />
      </mesh>
    </group>
  );
};

export const V002Act3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  // Continuous seamless climb from Act 2 end [-24, 136, 152] -> wide metropolitan overview [-210, 780, 980]
  const rCore = sampleKeys([[0, 38], [S_EF55.start, 52], [S_EF60.start, 78], [S_EF65.start, 118], [S_EF70.start, 155], [ACT3_DURATION, 188]], t);
  const fH = sampleKeys([[0, 230], [S_EF60.start, 390], [S_EF65.start, 560], [S_EF70.start, 720], [ACT3_DURATION, 840]], t);
  const cx: [number, number] = [Math.sin(t * 0.14) * 18, -44 - t * 0.55];

  const camPos = useMemo<V3>(() => {
    const basePos: V3 = [
      sampleKeys([[0, -24], [S_EF60.start, -75], [S_EF65.start, -110], [NUC_COOLING_AT, -65], [S_EF70.start, -190], [ACT3_DURATION, -225]], t),
      sampleKeys([[0, 136], [S_EF60.start, 290], [S_EF65.start, 340], [NUC_COOLING_AT, 295], [S_EF70.start, 680], [ACT3_DURATION, 820]], t),
      sampleKeys([[0, 152], [S_EF60.start, 360], [S_EF65.start, 520], [NUC_COOLING_AT, 540], [S_EF70.start, 860], [ACT3_DURATION, 1020]], t),
    ];
    const machShock = Math.abs(t - MACH1_AT) < 0.7 ? (1 - Math.abs(t - MACH1_AT) / 0.7) * 2.8 : 0;
    const nm = nearMissBuffet(ACT3_NEAR_MISSES, t) * 4;
    const amp = 0.35 + machShock + nm;
    return [
      basePos[0] + Math.sin(t * 23) * amp,
      basePos[1] + Math.cos(t * 19) * amp * 0.7,
      basePos[2] + Math.sin(t * 17) * amp * 0.5,
    ];
  }, [t]);

  const camLook = useMemo<V3>(() => {
    // Smoothly glance right to frame BOTH the mega-funnel and the Nuclear Power Plant during L017, then return cleanly to funnel center
    const nucFocus = sampleKeys([
      [S_EF65.start + 3, 0],
      [NUC_INTRO_AT + 1.5, 0.55],
      [NUC_CRACK_AT + 2.5, 0.55],
      [S_EF70.start + 1.5, 0],
    ], t);
    return [
      cx[0] * 0.5 * (1 - nucFocus) + NUC_POS[0] * 0.62 * nucFocus,
      sampleKeys([[0, 38], [S_EF60.start, 105], [NUC_COOLING_AT, 88], [ACT3_DURATION, 265]], t),
      cx[1] * (1 - nucFocus) + NUC_POS[1] * 0.55 * nucFocus,
    ];
  }, [t, cx]);

  // 3 orbiting satellite sub-vortices visible during EF 5.5 -> EF 6.5
  const subVortices = [0, 1, 2].map((i) => {
    const ang = (i / 3) * Math.PI * 2 + t * 0.55;
    const orbitR = rCore * 2.05;
    return [cx[0] + Math.cos(ang) * orbitR, cx[1] + Math.sin(ang) * orbitR] as [number, number];
  });
  const showSubs = t >= S_EF55.start + 5 && t < S_EF70.start + 4;

  const tags = useMemo<HudTagDef[]>(() => [
    { id: "t-elreno", text: "EL RENO 2013 RECORD (4.2 KM)", sub: "MULTI-VORTEX SUB-FUNNELS SPAWN", at: L15.start + at(VO_TRACKS.L015, "El"), until: S_EF60.start - 0.3, tone: "danger" },
    { id: "t-ef6", text: "HYPOTHETICAL EF 6.0 · 608 hPa", sub: "EXPLOSIVE OUTWARD WINDOW BLOWOUT", at: S_EF60.start + 1.0, until: GIRDER_NM_AT - 0.4, tone: "danger" },
    { id: "t-girder", text: "NEAR-MISS · STEEL GIRDER", sub: "40% ATMOSPHERIC PRESSURE LOST", at: GIRDER_NM_AT - 0.15, until: S_EF65.start - 0.3, tone: "pink" },
    { id: "t-nuc-holds", text: "NRC REG. GUIDE 1.76 · DOME HOLDS", sub: "1.2 M REINFORCED CONCRETE SURVIVES PAST EF5", at: NUC_INTRO_AT + 1.5, until: NUC_CRACK_AT - 0.3, tone: "cyan" },
    { id: "t-nuc-crack", text: "4.5 TONS/m² · OUTER SHIELD CRACKS", sub: "COOLING TOWERS & TURBINE HALL STRIPPED · $95B", at: NUC_CRACK_AT - 0.1, until: S_EF70.start - 0.3, tone: "danger" },
    { id: "t-mach1", text: "MACH 1.0 · SOUND BARRIER BROKEN", sub: "< EVEREST SUMMIT PRESSURE (244 hPa)", at: MACH1_AT, until: L18.start + at(VO_TRACKS.L018, "Katrina") - 0.8, tone: "danger" },
    { id: "t-katrina", text: "HURRICANE KATRINA ($125B)", sub: "NOW $185B · RICHTER M 8.1 EQUIV.", at: L18.start + at(VO_TRACKS.L018, "Katrina") - 0.5, until: ACT3_DURATION, tone: "pink" },
  ], []);

  const gauge = (tt: number): MiniGaugeDef | null => {
    if (tt >= S_EF60.start && tt < S_EF65.start) {
      return {
        title: "WINDOW PRESSURE DIFFERENTIAL",
        leftLabel: "1,013 hPa INDOOR",
        rightLabel: "608 hPa CORE (-40%)",
        fill: 0.78,
        hot: true,
      };
    }
    if (tt >= S_EF65.start && tt < S_EF70.start) {
      const cracked = tt >= NUC_CRACK_AT;
      return {
        title: "CONTAINMENT DOME WIND LOAD",
        leftLabel: cracked ? "4.5 TONS/m² · BREACHED" : "NRC EF5 LIMIT: SURVIVES",
        rightLabel: cracked ? "SHELL CRACKED" : "DOME HOLDING",
        fill: cracked ? 1.0 : 0.74,
        hot: cracked,
      };
    }
    if (tt >= MACH1_AT) {
      return {
        title: "CORE PRESSURE VS. MT. EVEREST",
        leftLabel: "CORE: 244 hPa",
        rightLabel: "EVEREST SUMMIT: 337 hPa",
        fill: 0.94,
        hot: true,
      };
    }
    return null;
  };

  const cues = useMemo<Cue[]>(() => [
    blipCue(L15.start + at(VO_TRACKS.L015, "El")),
    blipCue(S_EF60.start + 1.0),
    { src: "sfx/v002_near_miss_metal.mp3", at: Math.max(0, GIRDER_NM_AT - 0.35), vol: 1.0, rate: 0.8, len: 2.5 },
    blipCue(NUC_INTRO_AT + 1.5),
    { src: "sfx/v002_wood_rip.mp3", at: NUC_TURBINE_AT, vol: 0.75, len: 4 },
    { src: "sfx/v001_land_huge.mp3", at: NUC_CRACK_AT - 0.1, vol: 0.9, len: 4 },
    boomCue(MACH1_AT),
    blipCue(L18.start + at(VO_TRACKS.L018, "Katrina") - 0.5),
  ], []);

  const voiceActive = useMemo(() => isSpeaking(ACT3_SEQ.lines), []);

  return (
    <AbsoluteFill style={{ backgroundColor: "#142030" }}>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <FrameKick />
        <PerspectiveCamera
          makeDefault
          fov={52}
          near={0.5}
          far={45000}
          position={camPos}
          onUpdate={(c) => c.lookAt(camLook[0], camLook[1], camLook[2])}
        />
        <fog attach="fog" args={["#3c4b5c", 220, 3800]} />
        <SkyDome top="#121c2b" horizon="#455566" radius={22000} />
        <hemisphereLight args={["#7c91a8", "#355e30", 0.95]} />
        <SunRig target={[cx[0], 0, cx[1]]} offset={[-320, 420, 260]} extent={480} intensity={1.45} color="#bfd0e3" />

        {/* Vast green metropolitan ground + highway grid */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <planeGeometry args={[16000, 16000]} />
          <meshStandardMaterial color="#3c7d36" flatShading roughness={1} />
        </mesh>
        <mesh position={[0, 0.2, -100]}><boxGeometry args={[22, 0.4, 6000]} /><meshStandardMaterial color="#4a525e" flatShading roughness={1} /></mesh>
        <mesh position={[0, 0.25, -44]}><boxGeometry args={[6000, 0.4, 20]} /><meshStandardMaterial color="#4a525e" flatShading roughness={1} /></mesh>

        {/* Endless flat-windowed metropolis (static avoid zones so FlatCity builds once per tab with zero per-frame allocation) */}
        <FlatCity
          count={1500}
          rInner={90}
          rOuter={2100}
          hMax={115}
          seed="v002-metro"
          avoid={[
            [0, -70, 210],
            [NUC_POS[0], NUC_POS[1], 175],
            [-24, 152, 85],
            [-60, 280, 95],
          ]}
        />

        {/* Flat low-poly Nuclear Power Plant on the metro outskirts (EF 6.5 engineering set-piece!) */}
        <NuclearPlant pos={NUC_POS} vortex={cx} t={t} />

        {/* Primary monstrous mega-wedge tornado */}
        <TornadoFX center={cx} coreRadius={rCore} windSpeed={260} height={fH} t={t} theme="storm" />

        {/* 3 Orbiting Satellite Sub-Vortices (El Reno multi-vortex phase!) */}
        {showSubs && subVortices.map((sc, i) => (
          <TornadoFX key={`sub${i}`} center={sc} coreRadius={rCore * 0.28} windSpeed={180} height={fH * 0.72} t={t + i * 2.1} theme="storm" />
        ))}

        {/* High-altitude architectural debris swarm */}
        <MegaDebrisSwarm center={cx} radius={rCore} height={fH} t={t} />

        {/* Mach 1.0 condensation collar & pulsing shockwave rings */}
        <MachShockCollar center={cx} radius={rCore} height={fH} t={t} machAt={MACH1_AT} />

        {/* POV Near-Miss #4: Twisted steel girder & shattered window sash */}
        <NearMissLayer events={ACT3_NEAR_MISSES} camPos={camPos} camLook={camLook} t={t} />
        <PostFX ao={0} jitter={0} strength={0.2} threshold={0.9} radius={0.35} />
      </ThreeCanvas>

      <V002Hud
        t={t}
        chapter="ACT 3 · OFF THE CHART"
        snap={snapAct3}
        lines={ACT3_SEQ.lines}
        tags={tags}
        gauge={gauge}
      />

      <V002Voice lines={ACT3_SEQ.lines} />
      <SoundBed
        music={[{ src: "music/v002_storm_bed.mp3", from: 0, to: ACT3_DURATION, vol: 1.0, fade: 1.0 }]}
        altitude={(tt) => 140 + (tt / ACT3_DURATION) * 3400}
        speed={() => 320}
        space="none"
        cues={cues}
        voiceActive={voiceActive}
        musicVol={0.22}
      />
      <Audio
        src={staticFile("sfx/v002_tornado_roar.mp3")}
        loop
        volume={(f) => {
          const tt = f / fps;
          const base = 0.5 + (tt / ACT3_DURATION) * 0.18;
          return voiceActive(tt) ? base * 0.58 : base;
        }}
      />
    </AbsoluteFill>
  );
};
