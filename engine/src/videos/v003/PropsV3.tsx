// Video-specific flat low-poly primitives for awkward-scale-03 (100% Flat.tsx PAL + flatMat, zero textures, zero smooth spheres).
import { useCurrentFrame, useVideoConfig } from "remotion";
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { PAL, flatMat } from "../../three/Flat";
import { clamp, lerp, smoothstep } from "./physics";

export type V3 = [number, number, number];

const Box: React.FC<{ p: V3; s: V3; c: string; r?: V3 }> = ({ p, s, c, r }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow material={flatMat(c)}>
    <boxGeometry args={s} />
  </mesh>
);

/**
 * Simple flat-primitive neighbor (same box family as FlatPigeon, NOT a rigged mannequin).
 * Reacts smoothly to gravity k:
 *  - k < 1.3: standing/strolling
 *  - 1.3..2.0: hunching forward under weight
 *  - 2.0..2.8: dropping to knees
 *  - k >= 2.8: crunched flat onto the pavement
 */
export const FlatNeighbor: React.FC<{
  position: V3;
  yaw?: number;
  shirt?: string;
  pants?: string;
  k: number;
  t: number;
  seed?: string;
}> = ({ position, yaw = 0, shirt = PAL.red, pants = PAL.navy, k, t, seed = "p" }) => {
  const jitter = (random(seed + "j") - 0.5) * 0.25;
  const g = k + jitter;
  const walk = g < 1.35 ? Math.sin(t * 4.5 + random(seed) * 6) * 0.22 : 0;
  const hunch = smoothstep((g - 1.25) / 0.65); // 0 -> 1
  const kneel = smoothstep((g - 1.85) / 0.55); // 0 -> 1
  const flat = smoothstep((g - 2.65) / 0.65);  // 0 -> 1

  // Flatten whole body onto the pavement as gravity passes 3 g
  const yDrop = kneel * 0.42 + flat * 0.34;
  const tiltX = hunch * 0.42 + kneel * 0.25 + flat * 0.88; // pitches forward onto pavement
  const squashY = lerp(1, 0.32, flat);

  return (
    <group position={[position[0], position[1] + 0.04, position[2]]} rotation={[0, yaw, 0]}>
      <group position={[0, Math.max(0.08, 0.88 - yDrop), 0]} rotation={[tiltX, 0, 0]} scale={[1 + flat * 0.12, squashY, 1 + flat * 0.1]}>
        {/* Legs */}
        <Box p={[-0.14, -0.45, walk * 0.4]} s={[0.18, 0.72, 0.18]} c={pants} r={[walk, 0, 0]} />
        <Box p={[0.14, -0.45, -walk * 0.4]} s={[0.18, 0.72, 0.18]} c={pants} r={[-walk, 0, 0]} />
        {/* Torso */}
        <Box p={[0, 0.22, 0]} s={[0.48, 0.64, 0.26]} c={shirt} />
        {/* Arms */}
        <Box p={[-0.33, 0.18, -walk * 0.3]} s={[0.14, 0.56, 0.14]} c={shirt} r={[-walk + hunch * 0.4, 0, 0.1]} />
        <Box p={[0.33, 0.18, walk * 0.3]} s={[0.14, 0.56, 0.14]} c={shirt} r={[walk + hunch * 0.4, 0, -0.1]} />
        {/* Head */}
        <Box p={[0, 0.72, 0.03]} s={[0.32, 0.32, 0.32]} c="#e8b890" />
        <Box p={[0, 0.89, 0.01]} s={[0.34, 0.08, 0.34]} c={PAL.dark} />
      </group>
    </group>
  );
};

/** Falling satellite / meteor fire streaks slashing across the daytime sky (ISS/LEO at 1.25 g, GPS at 2.55 g, GEO at 3.76 g). */
export const SkyStreaks: React.FC<{ active: boolean; t: number; count?: number; zCenter?: number; color?: string }> = ({
  active,
  t,
  count = 14,
  zCenter = -90,
  color = "#ffbe55",
}) => {
  if (!active) return null;
  return (
    <group>
      {Array.from({ length: count }, (_, i) => {
        const period = 3.2 + random(`stp${i}`) * 2.5;
        const phase = ((t + random(`st0${i}`) * period) % period) / period;
        const x = lerp(-160 + random(`stx${i}`) * 220, 120 + random(`stx${i}`) * 140, phase);
        const y = lerp(170 + random(`sty${i}`) * 80, 35 + random(`sty${i}`) * 30, phase);
        const z = zCenter - 60 - random(`stz${i}`) * 140;
        const len = 14 + random(`stl${i}`) * 16;
        return (
          <group key={i} position={[x, y, z]} rotation={[0, 0, -0.45]}>
            <mesh>
              <boxGeometry args={[len, 0.45, 0.45]} />
              <meshBasicMaterial color={color} toneMapped={false} fog={false} />
            </mesh>
            <mesh position={[len * 0.5, 0, 0]}>
              <boxGeometry args={[1.4, 1.0, 1.0]} />
              <meshBasicMaterial color="#ffffff" toneMapped={false} fog={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/**
 * Toy-diorama / Bob-the-Builder style stylized flat low-poly ocean!
 * Layered undulating faceted wave strips in PAL blues + blocky white foam caps.
 * Physics-driven: wave speed scales as sqrt(k), wave height flattens as 1/sqrt(k),
 * and the whole water level drops slightly as seawater compresses.
 */
export const StylizedWater: React.FC<{
  t: number;
  k: number;
  zOffset?: number;
  seaDropVisual?: number;
}> = ({ t, k, zOffset = 0, seaDropVisual = 0 }) => {
  const speed = Math.sqrt(Math.max(1, k));
  const amp = 0.72 / Math.pow(Math.max(1, k / 4), 0.45); // waves slam flatter as g rises
  const strips = 24;
  const cols = ["#2666b0", "#3378c8", "#3b7fd4", "#4d91de", "#5ea3d8"];

  return (
    <group position={[0, -seaDropVisual, zOffset]}>
      {/* Deep solid seabed floor underneath */}
      <mesh position={[0, -5.5, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={flatMat("#1d4a84")}>
        <planeGeometry args={[1200, 1200]} />
      </mesh>
      {/* Layered animated flat wave ribbons (Bob-the-Builder rhythmic rows) */}
      {Array.from({ length: strips }, (_, i) => {
        const z = 80 - i * 16;
        const phase = t * 2.2 * speed + i * 0.85;
        const bobY = Math.sin(phase) * amp;
        const slideX = Math.cos(phase * 0.7) * 2.4;
        const tilt = Math.cos(phase) * 0.045 * amp;
        const c = cols[i % cols.length];
        return (
          <group key={i} position={[slideX, bobY, z]} rotation={[tilt, 0, 0]}>
            <mesh receiveShadow castShadow material={flatMat(c)}>
              <boxGeometry args={[640, 2.2, 16.4]} />
            </mesh>
            {/* Stylized faceted crest ridge along the front edge of every other strip */}
            {i % 2 === 0 && (
              <mesh position={[0, 1.12, 6.2]} rotation={[0, 0, Math.PI / 2]} material={flatMat(i % 4 === 0 ? PAL.white : "#9fd8f8")}>
                <cylinderGeometry args={[0.32 * amp + 0.12, 0.32 * amp + 0.12, 620, 4]} />
              </mesh>
            )}
            {/* Blocky foam patches drifting along the crests */}
            {Array.from({ length: 7 }, (_, j) => {
              const fx = -150 + j * 50 + Math.sin(phase + j * 1.7) * 6;
              return (
                <mesh key={j} position={[fx, 1.15, (j % 2 ? -3 : 4)]} material={flatMat(PAL.white)}>
                  <boxGeometry args={[5.5 + (j % 3) * 2.2, 0.18, 1.5]} />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </group>
  );
};

/**
 * Chunky flat low-poly cargo/fishing boat for the Archimedes buoyancy mythbuster!
 * Floats cleanly at the exact same waterline (g cancels out), then hull sides pinch/crack inward at crush = 0..1.
 */
export const FlatBoat: React.FC<{ position: V3; t: number; k: number; crush: number }> = ({ position, t, k, crush }) => {
  const speed = Math.sqrt(Math.max(1, k));
  const amp = 0.45 / Math.pow(Math.max(1, k / 4), 0.45);
  const bob = Math.sin(t * 2.2 * speed) * amp;
  const roll = Math.sin(t * 1.8 * speed) * 0.06 * amp + crush * 0.32;
  const pinchX = 1 - crush * 0.45;
  const sink = crush * 2.4;

  return (
    <group position={[position[0], position[1] + bob - sink, position[2]]} rotation={[crush * 0.18, 0.35, roll]}>
      <group scale={[pinchX, 1 - crush * 0.18, 1]}>
        {/* Hull */}
        <Box p={[0, 0.8, 0]} s={[5.2, 2.2, 13.5]} c={PAL.red} />
        <Box p={[0, 2.05, 0]} s={[5.4, 0.35, 13.8]} c={PAL.white} />
        {/* Bow wedge */}
        <mesh position={[0, 0.9, -7.8]} rotation={[0, Math.PI / 4, 0]} castShadow material={flatMat(PAL.red)}>
          <cylinderGeometry args={[3.7, 3.2, 2.2, 4]} />
        </mesh>
        {/* Deck containers */}
        <Box p={[-0.9, 2.8, -2.2]} s={[2.0, 1.4, 4.0]} c={PAL.yellow} />
        <Box p={[1.1, 2.8, -2.0]} s={[1.8, 1.4, 3.6]} c={PAL.teal} />
        {/* Wheelhouse */}
        <Box p={[0, 3.6, 3.2]} s={[3.8, 2.8, 3.6]} c={PAL.white} />
        <Box p={[0, 4.1, 1.38]} s={[3.2, 0.9, 0.12]} c={PAL.glass} />
        <Box p={[0, 5.2, 3.2]} s={[4.1, 0.25, 3.9]} c={PAL.navy} />
        {/* Smokestack */}
        <mesh position={[0, 6.2, 4.0]} castShadow material={flatMat(PAL.orange)}>
          <cylinderGeometry args={[0.45, 0.55, 2.0, 6]} />
        </mesh>
      </group>
      {/* Crack strips when hull buckles under 8x water pressure */}
      {crush > 0.05 && (
        <>
          <Box p={[2.4 * pinchX, 1.2, 0.5]} s={[0.25, 2.0, 0.35]} c={PAL.black} r={[0.3, 0, 0.2]} />
          <Box p={[-2.4 * pinchX, 1.1, -1.5]} s={[0.25, 1.8, 0.35]} c={PAL.black} r={[-0.25, 0, -0.2]} />
        </>
      )}
    </group>
  );
};

/** Flat low-poly Himalayan-scale mountain range that visibly slumps as max mountain height collapses. */
export const FlatMountains: React.FC<{ slump: number; seed?: string }> = ({ slump, seed = "mtn" }) => {
  const peaks = useMemo(
    () => [
      { x: 0, z: -260, r: 170, h: 240, c: "#6f7d8c" },
      { x: -230, z: -310, r: 190, h: 210, c: "#5f6e7e" },
      { x: 240, z: -300, r: 180, h: 225, c: "#788694" },
      { x: -120, z: -180, r: 120, h: 155, c: "#677685" },
      { x: 130, z: -190, r: 125, h: 165, c: "#637281" },
      { x: -380, z: -420, r: 240, h: 250, c: "#546373" },
      { x: 390, z: -410, r: 230, h: 240, c: "#5a6979" },
    ],
    []
  );
  const scaleY = lerp(1.0, 0.28, smoothstep(slump));
  const spread = lerp(1.0, 1.32, smoothstep(slump));
  const trees = useMemo(
    () => Array.from({ length: 90 }, (_, i) => ({ x: (random(`tx${i}`) - 0.5) * 1100, z: -90 - random(`tz${i}`) * 420, s: 0.8 + random(`ts${i}`) * 0.9 })),
    []
  );

  return (
    <group>
      {/* Snowy pine forest around the foothills */}
      {trees.map((tr, i) => (
        <group key={`tr${i}`} position={[tr.x, 0, tr.z]} scale={tr.s * (1 - 0.4 * smoothstep(slump))}>
          <mesh position={[0, 3, 0]} material={flatMat("#4a3a2a")}><cylinderGeometry args={[0.8, 1, 6, 5]} /></mesh>
          <mesh position={[0, 11, 0]} castShadow material={flatMat("#2f5d46")}><coneGeometry args={[6, 14, 6]} /></mesh>
          <mesh position={[0, 16, 0]} material={flatMat(PAL.white)}><coneGeometry args={[3.6, 6, 6]} /></mesh>
        </group>
      ))}
      {peaks.map((pk, i) => {
        const h = pk.h * scaleY;
        const r = pk.r * spread;
        const jitterY = slump > 0.05 && slump < 0.92 ? Math.sin(slump * 48 + i * 2) * 1.4 : 0;
        return (
          <group key={i} position={[pk.x, jitterY, pk.z]}>
            <mesh position={[0, h / 2, 0]} castShadow receiveShadow material={flatMat(pk.c)}>
              <coneGeometry args={[r, h, 6]} />
            </mesh>
            {/* Snow cap (large) */}
            <mesh position={[0, h * 0.7, 0]} castShadow material={flatMat(PAL.white)}>
              <coneGeometry args={[r * 0.7, h * 0.6, 6]} />
            </mesh>
            {/* Shoulder crags so it reads as a range, not a pyramid */}
            {[-1, 1].map((sd) => (
              <group key={sd} position={[sd * r * 0.5, 0, r * 0.18]}>
                <mesh position={[0, h * 0.27, 0]} castShadow material={flatMat(pk.c)}>
                  <coneGeometry args={[r * 0.5, h * 0.54, 5]} />
                </mesh>
                <mesh position={[0, h * 0.4, 0]} material={flatMat(PAL.white)}>
                  <coneGeometry args={[r * 0.32, h * 0.28, 5]} />
                </mesh>
              </group>
            ))}
            {/* Rockfall / avalanche blocks sliding down during the slump */}
            {slump > 0.08 && Array.from({ length: 9 }, (_, j) => {
              const u = smoothstep((slump - 0.08 - j * 0.05) / 0.45);
              const a = j * 0.7 + i;
              const rho = lerp(r * 0.12, r * 0.85, u);
              return (
                <mesh key={j} position={[Math.cos(a) * rho, lerp(pk.h * 0.7, 3, u) * scaleY / Math.max(0.28, scaleY) * 0.6 + 2, Math.sin(a) * rho * 0.6 + r * 0.25]} rotation={[u * 5 + j, u * 3, 0]} castShadow material={flatMat(j % 2 ? "#8c8f93" : "#e9eef3")}>
                  <boxGeometry args={[7 + (j % 3) * 3, 6 + (j % 2) * 3, 7]} />
                </mesh>
              );
            })}
            {/* Glowing tectonic fault crack at the base during slump */}
            {slump > 0.1 && (
              <mesh position={[0, 4, r * 0.55]} rotation={[0, (random(`${seed}${i}`) - 0.5) * 0.5, 0]}>
                <boxGeometry args={[r * 0.7, 3.5, 5]} />
                <meshBasicMaterial color="#ff5a36" toneMapped={false} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
};

/**
 * Flat low-poly Earth for orbital & Solar System shots (same flat style as Worlds.tsx FlatEarth, no textures).
 * Supports heat glow (orange atmosphere), glowing tectonic cracks, and Earth's brand-new shattered lunar ring!
 */
export const FlatSuperEarth: React.FC<{
  position: V3;
  radius: number;
  spin?: number;
  heat?: number;       // 0..1 orange atmosphere glow + red cracks
  ringAmount?: number; // 0..1 visibility of shattered Moon ring
}> = ({ position, radius, spin = 0, heat = 0, ringAmount = 0 }) => {
  const continents = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => {
        const a = random(`sea${i}`) * Math.PI * 2;
        const b = (random(`seb${i}`) - 0.5) * 2.2;
        const d = new THREE.Vector3(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b));
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
        return { p: d.clone().multiplyScalar(radius * 0.97).toArray() as V3, q, r: radius * (0.18 + random(`sec${i}`) * 0.18), c: i % 3 ? "#58b04a" : "#c9a45a" };
      }),
    [radius]
  );

  const ringRocks = useMemo(() => {
    const n = 220;
    const arr: { r: number; a: number; y: number; s: number; c: string }[] = [];
    for (let i = 0; i < n; i++) {
      arr.push({
        r: radius * (1.55 + random(`rr${i}`) * 1.15),
        a: random(`ra${i}`) * Math.PI * 2,
        y: (random(`ry${i}`) - 0.5) * radius * 0.08,
        s: radius * (0.018 + random(`rs${i}`) * 0.032),
        c: i % 5 === 0 ? "#ff9e5e" : i % 2 === 0 ? "#b8c0c8" : "#8b949e",
      });
    }
    return arr;
  }, [radius]);

  const oceanCol = heat > 0.5 ? "#215a9e" : "#3b7fd4";
  const atmoCol = heat > 0.3 ? "#ff8844" : "#7fe9ff";

  return (
    <group position={position}>
      <group rotation={[0.25, spin, 0.12]}>
        {/* Main faceted sphere */}
        <mesh>
          <icosahedronGeometry args={[radius, 2]} />
          <meshStandardMaterial
            color={oceanCol}
            flatShading
            roughness={1}
            emissive={heat > 0.2 ? "#3d1e0c" : "#153463"}
            emissiveIntensity={0.28 + heat * 0.35}
          />
        </mesh>
        {/* Flat continent chunks */}
        {continents.map((ct, i) => (
          <mesh key={i} position={ct.p} quaternion={ct.q} scale={[1, 0.35, 1]}>
            <icosahedronGeometry args={[ct.r, 0]} />
            <meshStandardMaterial
              color={heat > 0.6 ? "#9e6b43" : ct.c}
              flatShading
              roughness={1}
              emissive={heat > 0.5 ? "#7a2c0c" : "#1a3614"}
              emissiveIntensity={0.2 + heat * 0.35}
            />
          </mesh>
        ))}
        {/* Glowing tectonic fault bands */}
        {heat > 0.25 && (
          <>
            <mesh rotation={[0.6, 0.4, 0]}>
              <torusGeometry args={[radius * 1.015, radius * 0.012, 4, 24]} />
              <meshBasicMaterial color="#ff5a36" transparent opacity={clamp((heat - 0.25) * 1.2)} toneMapped={false} />
            </mesh>
            <mesh rotation={[-0.5, 1.3, 0.4]}>
              <torusGeometry args={[radius * 1.015, radius * 0.01, 4, 24]} />
              <meshBasicMaterial color="#ff8e3c" transparent opacity={clamp((heat - 0.25) * 1.1)} toneMapped={false} />
            </mesh>
          </>
        )}
      </group>

      {/* Thin glowing compressed atmosphere halo */}
      <mesh>
        <icosahedronGeometry args={[radius * (1.045 - heat * 0.015), 2]} />
        <meshBasicMaterial color={atmoCol} transparent opacity={0.18 + heat * 0.16} side={THREE.BackSide} depthWrite={false} toneMapped={false} />
      </mesh>

      {/* Brand-new lunar debris ring */}
      {ringAmount > 0.01 && (
        <group rotation={[0.38, spin * 0.4, -0.18]}>
          {/* Translucent dust band */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[radius * 1.5, radius * 2.75, 48]} />
            <meshBasicMaterial color="#ffd9b0" transparent opacity={0.13 * ringAmount} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
          </mesh>
          {/* Faceted moon chunks orbiting in the ring */}
          {ringRocks.map((rk, i) => {
            const ang = rk.a + spin * (1.8 / Math.sqrt(rk.r / radius));
            return (
              <mesh
                key={i}
                position={[Math.cos(ang) * rk.r, rk.y, Math.sin(ang) * rk.r]}
                rotation={[i, ang, i * 0.5]}
                scale={rk.s * ringAmount}
                material={flatMat(rk.c)}
              >
                <boxGeometry args={[1.4, 0.8, 1.1]} />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

/** Simple glowing flat-shaded orbital ring / Roche limit circle. */
export const OrbitRing: React.FC<{ radius: number; color: string; opacity?: number; thickness?: number; rot?: V3 }> = ({
  radius,
  color,
  opacity = 0.55,
  thickness = 0.015,
  rot = [Math.PI / 2, 0, 0],
}) => (
  <mesh rotation={rot}>
    <torusGeometry args={[radius, Math.max(0.3, radius * thickness), 4, 64]} />
    <meshBasicMaterial color={color} transparent opacity={opacity} toneMapped={false} />
  </mesh>
);

/** Dip-to-black at the start/end of an act so shot changes never pop. */
export const ActFade: React.FC<{ dur: number; fin?: boolean; fout?: boolean; len?: number; mid?: number }> = ({ dur, fin, fout, len = 0.7, mid }) => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  let o = 0;
  if (fin) o = Math.max(o, 1 - t / len);
  if (fout) o = Math.max(o, 1 - (dur - t) / len);
  if (mid !== undefined) o = Math.max(o, 1 - Math.abs(t - mid) / (len * 1.2));
  if (o <= 0.01) return null;
  return <div style={{ position: "absolute", inset: 0, background: "#000", opacity: Math.min(1, o), pointerEvents: "none" }} />;
};
