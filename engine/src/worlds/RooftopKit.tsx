// ROOFTOP KIT (engine v4.9, owner rule 2026-12-03: low-poly is NOT low-effort; "the whole world could use some detailing").
// An Indian city terrace in native metres. Local frame: roof surface at y = 0, roof is 60 x 60 centred on 0, parapet
// at +-30. The centre (+-9) stays clear for landings. Everything static is React.memo'd; only `vt` (video seconds) moves.
// Contents: plastered parapet with coping, stair hut (mumty) with door + sign + tank on top, black plastic water tanks
// on stands, AC outdoor units, dish antennas, clothes lines with drying clothes, potted plants + tulsi stand, a charpai,
// plastic chairs, pipes, bricks/bucket clutter, pigeons on the parapet, neighbour terraces with their own clutter and
// kite-flyers, paper kites in the sky.
import React, { memo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { FlatBuilding } from "../three/FlatBuildings";
import { FlatPigeon } from "../three/Flat";
import { BlockyPerson } from "../three/BlockyPerson";
import { Box, Cyl, GOODS, SKINS, pick, signTex, texMat, tiled } from "./MumbaiStreet";
import { tileTex } from "../three/PixelTex";

type V3 = [number, number, number];
const PI = Math.PI;

const plaster = texMat(tiled(tileTex("#cfc7b8", "plast"), 30, 1), "roofPlaster");
const floorTile = texMat(tiled(tileTex("#b9b2a6", "rtile"), 26, 26), "roofFloor");
const hutPlaster = texMat(tiled(tileTex("#d9cdb4", "hut"), 4, 3), "hutPlaster");

/** Black ribbed plastic water tank (the kind on every Indian roof). */
export const RoofTank: React.FC<{ p: V3; r?: number; h?: number; stand?: number }> = ({ p, r = 0.9, h = 1.7, stand = 0.5 }) => (
  <group position={p}>
    {stand > 0 && <>
      <Box p={[0, stand - 0.06, 0]} s={[r * 2.3, 0.12, r * 2.3]} c="#7d838a" />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Box key={i} p={[a * r, (stand - 0.12) / 2, b * r]} s={[0.12, stand - 0.12, 0.12]} c="#5c6168" />)}
    </>}
    <Cyl p={[0, stand + h / 2, 0]} r={r} h={h} c="#1c1d20" seg={14} />
    {[0.25, 0.5, 0.75].map((k) => <Cyl key={k} p={[0, stand + h * k, 0]} r={r * 1.03} h={0.07} c="#2b2d31" seg={14} />)}
    <Cyl p={[0, stand + h + 0.08, 0]} r={r * 0.82} r2={r * 0.35} h={0.18} c="#222326" seg={14} />
    <Cyl p={[0, stand + h + 0.2, 0]} r={0.32} h={0.09} c="#2b2d31" seg={10} />
    <Cyl p={[r * 0.9, stand + 0.25, 0]} r={0.05} h={0.6} c="#e8e8e2" rot={[0, 0, PI / 2]} seg={6} />
  </group>
);

/** Split-AC outdoor unit on a wall bracket / floor stand. Faces +z. */
export const AcUnit: React.FC<{ p: V3; yaw?: number }> = ({ p, yaw = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <Box p={[0, 0.06, 0]} s={[0.95, 0.12, 0.45]} c="#596069" />
    <Box p={[0, 0.48, 0]} s={[0.9, 0.68, 0.34]} c="#e6e6e0" />
    <Cyl p={[-0.12, 0.48, 0.175]} r={0.24} h={0.02} c="#3a3f46" rot={[PI / 2, 0, 0]} seg={12} />
    {[-0.2, -0.12, -0.04].map((x) => <Box key={x} p={[x, 0.48, 0.19]} s={[0.02, 0.44, 0.01]} c="#9aa1a8" shadow={false} />)}
    <Box p={[0.33, 0.48, 0.175]} s={[0.16, 0.5, 0.02]} c="#cfd0cb" shadow={false} />
    <Cyl p={[0.38, 0.18, -0.2]} r={0.03} h={0.6} c="#f2f2f2" rot={[PI / 2, 0, 0]} seg={6} />
  </group>
);

/** DTH dish on a short pole. */
export const Dish: React.FC<{ p: V3; yaw?: number }> = ({ p, yaw = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <Cyl p={[0, 0.5, 0]} r={0.04} h={1.0} c="#6b7078" seg={6} />
    <group position={[0, 1.05, 0]} rotation={[-0.9, 0, 0]}>
      <Cyl p={[0, 0, 0]} r={0.42} r2={0.06} h={0.14} c="#ededea" seg={12} />
      <Cyl p={[0, 0.3, 0.1]} r={0.02} h={0.6} c="#6b7078" rot={[0.4, 0, 0]} seg={5} />
      <Box p={[0, 0.58, 0.22]} s={[0.08, 0.08, 0.1]} c="#2b2f36" />
    </group>
  </group>
);

/** Potted plant: terracotta pot + leafy ball. */
const Pot: React.FC<{ p: V3; s?: number; seed: string }> = ({ p, s = 1, seed }) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 0.2, 0]} r={0.26} r2={0.32} h={0.4} c="#b5643c" seg={8} />
    <mesh position={[0, 0.62, 0]} castShadow material={new THREE.MeshStandardMaterial({ color: pick(["#3f8f3a", "#58b04a", "#2f7a32"], seed), flatShading: true, roughness: 1 })}>
      <icosahedronGeometry args={[0.36 + random(seed) * 0.12, 0]} />
    </mesh>
    {random(seed + "f") > 0.5 && <Box p={[0.14, 0.86, 0.1]} s={[0.1, 0.1, 0.1]} c={pick(["#f2992e", "#e0483f", "#f4d35e", "#e78fb3"], seed + "c")} />}
  </group>
);

/** Woven cot (charpai). */
const Charpai: React.FC<{ p: V3; yaw?: number }> = ({ p, yaw = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    {[[-0.9, -0.42], [0.9, -0.42], [-0.9, 0.42], [0.9, 0.42]].map(([x, z], i) => <Box key={i} p={[x, 0.22, z]} s={[0.09, 0.44, 0.09]} c="#7a4e2c" />)}
    <Box p={[0, 0.42, -0.42]} s={[1.9, 0.08, 0.08]} c="#8a5a33" /><Box p={[0, 0.42, 0.42]} s={[1.9, 0.08, 0.08]} c="#8a5a33" />
    <Box p={[-0.9, 0.42, 0]} s={[0.08, 0.08, 0.84]} c="#8a5a33" /><Box p={[0.9, 0.42, 0]} s={[0.08, 0.08, 0.84]} c="#8a5a33" />
    {Array.from({ length: 9 }, (_, i) => <Box key={i} p={[-0.8 + i * 0.2, 0.43, 0]} s={[0.05, 0.02, 0.8]} c={i % 2 ? "#d9c08a" : "#c9a86a"} shadow={false} />)}
    <Box p={[0.55, 0.5, 0]} s={[0.5, 0.1, 0.6]} c="#e0483f" />
  </group>
);

const Chair: React.FC<{ p: V3; yaw?: number; c?: string }> = ({ p, yaw = 0, c = "#e0483f" }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    {[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([x, z], i) => <Box key={i} p={[x, 0.21, z]} s={[0.05, 0.42, 0.05]} c={c} />)}
    <Box p={[0, 0.44, 0]} s={[0.48, 0.05, 0.46]} c={c} /><Box p={[0, 0.72, -0.22]} s={[0.48, 0.52, 0.05]} c={c} />
    <Box p={[-0.24, 0.6, 0]} s={[0.04, 0.04, 0.42]} c={c} /><Box p={[0.24, 0.6, 0]} s={[0.04, 0.04, 0.42]} c={c} />
  </group>
);

/** Clothes line between two poles along x, clothes swaying in the breeze. */
const ClothesLine: React.FC<{ p: V3; len: number; seed: string; vt: number }> = ({ p, len, seed, vt }) => {
  const n = Math.floor(len / 0.75);
  return (
    <group position={p}>
      {[-len / 2, len / 2].map((x) => <Box key={x} p={[x, 0.95, 0]} s={[0.07, 1.9, 0.07]} c="#6b7078" />)}
      <Cyl p={[0, 1.82, 0]} r={0.012} h={len} c="#e6e6e0" rot={[0, 0, PI / 2]} seg={4} shadow={false} />
      {Array.from({ length: n }, (_, i) => {
        if (random(`${seed}e${i}`) < 0.18) return null;
        const x = -len / 2 + 0.45 + i * ((len - 0.9) / Math.max(1, n - 1)), sari = random(`${seed}s${i}`) > 0.75;
        const w = sari ? 0.7 : 0.35 + random(`${seed}w${i}`) * 0.25, h = sari ? 1.25 : 0.4 + random(`${seed}h${i}`) * 0.35;
        const sway = Math.sin(vt * 1.7 + i * 0.9) * 0.18;
        return (
          <group key={i} position={[x, 1.82, 0]} rotation={[sway, 0, 0]}>
            <Box p={[0, -h / 2, 0]} s={[w, h, 0.02]} c={pick(GOODS, `${seed}c${i}`)} />
            {sari && <Box p={[0, -h * 0.9, 0.012]} s={[w, 0.08, 0.01]} c="#f4d35e" shadow={false} />}
            <Box p={[-w / 2 + 0.04, 0, 0]} s={[0.03, 0.06, 0.04]} c="#3b7fd4" shadow={false} />
          </group>
        );
      })}
    </group>
  );
};

/** Paper kite (patang) on a string, bobbing. `anchor` = flyer's hand. */
const Kite: React.FC<{ at: V3; anchor: V3; c: string; c2: string; vt: number; ph: number }> = ({ at, anchor, c, c2, vt, ph }) => {
  const k: V3 = [at[0] + Math.sin(vt * 0.7 + ph) * 1.6, at[1] + Math.sin(vt * 1.1 + ph * 2) * 1.2, at[2] + Math.cos(vt * 0.5 + ph) * 0.8];
  const d = new THREE.Vector3(k[0] - anchor[0], k[1] - anchor[1], k[2] - anchor[2]), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const mid: V3 = [(k[0] + anchor[0]) / 2, (k[1] + anchor[1]) / 2, (k[2] + anchor[2]) / 2];
  return (
    <group>
      <mesh position={mid} quaternion={q}><cylinderGeometry args={[0.02, 0.02, L, 3]} /><meshBasicMaterial color="#f4efe6" transparent opacity={0.55} /></mesh>
      <group position={k} rotation={[0.3, ph, PI / 4 + Math.sin(vt * 2.3 + ph) * 0.15]} scale={2.2}>
        <Box p={[0, 0, 0]} s={[1.1, 1.1, 0.03]} c={c} />
        <Box p={[0.28, 0.28, 0.02]} s={[0.55, 0.55, 0.02]} c={c2} shadow={false} />
        <Box p={[-0.62, -0.62, 0]} s={[0.25, 0.25, 0.02]} c={c2} shadow={false} />
      </group>
    </group>
  );
};

const KITES: { at: V3; anchor: V3; c: string; c2: string }[] = [
  { at: [-30, 26, -60], anchor: [-58, 2.3, -70], c: "#e0483f", c2: "#f4d35e" },
  { at: [28, 30, -70], anchor: [62, -6 + 2.3, -84], c: "#3b7fd4", c2: "#ffffff" },
  { at: [-62, 22, 8], anchor: [-78, -9 + 2.3, 40], c: "#58b04a", c2: "#f2992e" },
  { at: [52, 24, 30], anchor: [84, 2 + 2.3, 50], c: "#8e6cc9", c2: "#f4d35e" },
  { at: [6, 40, -110], anchor: [-58, 2.3, -70], c: "#f2992e", c2: "#e0483f" },
  { at: [-90, 34, -40], anchor: [-78, -9 + 2.3, 40], c: "#f4d35e", c2: "#2f9c8e" },
];

/** A neighbour terrace: tower + parapet + tank + mumty + clothes, optional kite-flyer. `top` = roof height (relative). */
const NEIGHBOURS: { x: number; z: number; w: number; d: number; top: number; flyer?: boolean }[] = [
  { x: -58, z: -70, w: 30, d: 26, top: 0, flyer: true },
  { x: 62, z: -84, w: 34, d: 30, top: -6, flyer: true },
  { x: -78, z: 40, w: 28, d: 34, top: -9, flyer: true },
  { x: 84, z: 50, w: 26, d: 28, top: 2, flyer: true },
  { x: 0, z: -120, w: 40, d: 30, top: 14 },
  { x: -120, z: -20, w: 30, d: 30, top: -18 },
  { x: 125, z: -10, w: 32, d: 26, top: -24 },
  { x: -40, z: -150, w: 26, d: 26, top: -30 },
  { x: 60, z: -160, w: 30, d: 30, top: 24 },
];
const Neighbour: React.FC<{ n: (typeof NEIGHBOURS)[number]; i: number; base: number; vt: number }> = ({ n, i, base, vt }) => {
  const H = base + n.top, hw = n.w / 2, hd = n.d / 2;
  return (
    <group>
      <FlatBuilding position={[n.x, -base - 0.5, n.z]} w={n.w} d={n.d} h={H + 0.5 - 0.5} seed={`nr${i}`} wall={i % 6} antenna={false} />
      <group position={[n.x, n.top, n.z]}>
        {[[0, -hd, n.w, 0.25], [0, hd, n.w, 0.25]].map(([x, z, w, d], k) => <mesh key={k} position={[x, 0.55, z]} material={plaster} castShadow receiveShadow><boxGeometry args={[w, 1.1, d]} /></mesh>)}
        {[[-hw, 0], [hw, 0]].map(([x, z], k) => <mesh key={k} position={[x, 0.55, z]} material={plaster} castShadow receiveShadow><boxGeometry args={[0.25, 1.1, n.d]} /></mesh>)}
        <mesh position={[hw * 0.55, 1.6, -hd * 0.5]} material={hutPlaster} castShadow receiveShadow><boxGeometry args={[6, 2.3, 5]} /></mesh>
        <RoofTank p={[hw * 0.55, 2.3, -hd * 0.5]} stand={0} />
        <RoofTank p={[-hw * 0.55, 0, -hd * 0.45]} r={0.75} h={1.4} />
        {i % 2 === 0 && <RoofTank p={[-hw * 0.55 + 2.2, 0, -hd * 0.45]} r={0.75} h={1.4} />}
        <ClothesLine p={[-hw * 0.3, 0, hd * 0.45]} len={Math.min(7, n.w * 0.4)} seed={`ncl${i}`} vt={vt} />
        <Dish p={[hw * 0.7, 0, hd * 0.6]} yaw={i} />
        {Array.from({ length: 3 }, (_, k) => <AcUnit key={k} p={[-hw + 2 + k * 1.3, 0, hd - 0.7]} yaw={PI} />)}
        {n.flyer && (
          <BlockyPerson position={[0, 0, 0]} yaw={Math.atan2(KITES.find((q) => q.anchor[0] === n.x)!.at[0] - n.x, KITES.find((q) => q.anchor[0] === n.x)!.at[2] - n.z)}
            look={{ skin: pick(SKINS, `nf${i}`), top: pick(GOODS, `nft${i}`), bottom: "#2b3a55", chappal: true, cap: i % 2 ? undefined : "#f4efe6" }}
            pose={{ rArm: { pitch: 2.1 + Math.sin(vt * 2 + i) * 0.15 }, lArm: { pitch: 1.2 }, headPitch: -0.5 }} />
        )}
      </group>
    </group>
  );
};

/** Mumbai-style skyline around the roof: towers near and above roof height, each with a parapet, tanks and a mumty,
 *  so every direction shows a city horizon over the parapet. Local frame of the roof (`base` = roof height). */
export const RoofSkyline: React.FC<{ base: number }> = memo(({ base }) => (
  <group>
    {Array.from({ length: 44 }, (_, i) => {
      const a = (i / 44) * PI * 2 + random(`rs${i}`) * 0.1, r = 150 + random(`rsr${i}`) ** 1.3 * 520;
      const H = 70 + random(`rsh${i}`) ** 1.6 * 130, w = 18 + random(`rsw${i}`) * 22, d = 18 + random(`rsd${i}`) * 18;
      const x = Math.cos(a) * r, z = Math.sin(a) * r, top = H - base;
      return (
        <group key={i}>
          <FlatBuilding position={[x, -base - 0.5, z]} w={w} d={d} h={H} seed={`rsk${i}`} wall={i % 8} antenna={H > 150} />
          {r < 420 && <group position={[x, top, z]}>
            <RoofTank p={[w * 0.25, 0, -d * 0.2]} stand={0} r={1.1} h={2} />
            {i % 2 === 0 && <RoofTank p={[w * 0.25 - 2.6, 0, -d * 0.2]} stand={0} r={1.1} h={2} />}
            <Box p={[-w * 0.2, 1.6, d * 0.15]} s={[5, 3.2, 4]} c="#d9cdb4" />
          </group>}
        </group>
      );
    })}
  </group>
));

/** Static clutter of the main terrace (local: roof surface y = 0). */
export const RoofTerrace: React.FC = memo(() => {
  const sign = texMat(signTex("TERRACE", { bg: "#2b4570", fg: "#f4efe6", hindi: "छत", border: "#f4efe6", w: 256, h: 128 }), "terraceSign");
  return (
    <group>
      {/* tiled floor over the outer ring (the centre keeps the PovGround layers for craters / landing marks) */}
      {[[0, -18, 60, 24], [0, 18, 60, 24], [-18, 0, 24, 12], [18, 0, 24, 12]].map(([x, z, w, d], i) => (
        <mesh key={i} position={[x, 0.07, z]} rotation={[-PI / 2, 0, 0]} material={floorTile} receiveShadow><planeGeometry args={[w - 0.6, d - 0.6]} /></mesh>
      ))}
      {/* parapet with coping + drain spouts */}
      {[[0, -30, 60.6, 0.3], [0, 30, 60.6, 0.3]].map(([x, z, w, d], i) => <group key={i}>
        <mesh position={[x, 0.55, z]} material={plaster} castShadow receiveShadow><boxGeometry args={[w, 1.1, d]} /></mesh>
        <Box p={[x, 1.15, z]} s={[w + 0.1, 0.1, 0.45]} c="#e9e4d8" />
      </group>)}
      {[[-30, 0], [30, 0]].map(([x, z], i) => <group key={i}>
        <mesh position={[x, 0.55, z]} material={plaster} castShadow receiveShadow><boxGeometry args={[0.3, 1.1, 60]} /></mesh>
        <Box p={[x, 1.15, z]} s={[0.45, 0.1, 60.1]} c="#e9e4d8" />
      </group>)}
      {[-22, -6, 10, 26].map((x) => <Cyl key={x} p={[x, 0.15, 30.3]} r={0.07} h={0.6} c="#8d969e" rot={[PI / 2, 0, 0]} seg={6} />)}
      {/* pipes along the inside of the parapet */}
      <Cyl p={[0, 0.25, -29.6]} r={0.06} h={56} c="#d9d9d2" rot={[0, 0, PI / 2]} seg={6} />
      <Cyl p={[-29.6, 0.4, 0]} r={0.08} h={56} c="#7d838a" rot={[PI / 2, 0, 0]} seg={6} />
      {/* stair hut (mumty): door, sign, bulb, tank on top, ladder */}
      <group position={[22, 0, -20]}>
        <mesh position={[0, 1.7, 0]} material={hutPlaster} castShadow receiveShadow><boxGeometry args={[7, 3.4, 7]} /></mesh>
        <Box p={[0, 3.45, 0]} s={[7.4, 0.12, 7.4]} c="#c9c2b4" />
        <Box p={[-3.52, 1.05, 1.2]} s={[0.06, 2.1, 1.1]} c="#2f6f9e" />
        <Box p={[-3.56, 1.05, 1.62]} s={[0.04, 0.12, 0.06]} c="#c9a14a" />
        <Box p={[-3.53, 2.18, 1.2]} s={[0.04, 0.14, 1.3]} c="#e9e4d8" />
        <mesh position={[-3.53, 2.7, -0.9]} material={sign}><boxGeometry args={[0.03, 0.6, 1.2]} /></mesh>
        <Box p={[-3.58, 2.35, 1.2]} s={[0.12, 0.12, 0.12]} c="#fff6d8" />
        <RoofTank p={[1.2, 3.5, 1.2]} stand={0} r={1.0} h={1.8} />
        <RoofTank p={[-1.4, 3.5, -1.4]} stand={0} r={0.8} h={1.4} />
        {Array.from({ length: 8 }, (_, i) => <Box key={i} p={[3.56, 0.4 + i * 0.4, -2.6]} s={[0.05, 0.04, 0.5]} c="#5c6168" />)}
        {[-2.85, -2.35].map((z) => <Box key={z} p={[3.58, 1.7, z]} s={[0.05, 3.4, 0.05]} c="#5c6168" />)}
      </group>
      {/* water tanks on stands */}
      <RoofTank p={[-20, 0, -22]} /><RoofTank p={[-17.4, 0, -22]} r={0.75} h={1.4} /><RoofTank p={[18, 0, 20]} r={1.1} h={2.0} />
      {/* AC outdoor units along the parapets */}
      {[-24, -22.6, -21.2, -8, -6.6, 6, 7.4].map((x, i) => <AcUnit key={i} p={[x, 0, -29.2]} />)}
      {[-20, -10, 4, 12].map((z, i) => <AcUnit key={`e${i}`} p={[29.2, 0, z]} yaw={-PI / 2} />)}
      {/* dish antennas */}
      <Dish p={[27, 0, 27]} yaw={2.4} /><Dish p={[-27, 0, -12]} yaw={0.8} /><Dish p={[25.5, 3.5, -16.5]} yaw={2.2} />
      {/* sitting corner: charpai, chairs, plants, tulsi stand */}
      <Charpai p={[-20, 0, 22]} yaw={0.3} />
      <Chair p={[-16.5, 0, 24]} yaw={-2.2} c="#e0483f" /><Chair p={[-15.5, 0, 22.2]} yaw={-1.6} c="#f4efe6" />
      {[[-27.5, 27.5], [-25.8, 27.6], [-27.6, 25.6], [27.5, -4], [27.5, -2.4], [-10, 27.6], [-8.4, 27.6], [10, 27.6]].map(([x, z], i) => <Pot key={i} p={[x, 0, z]} seed={`rp${i}`} s={0.8 + random(`rps${i}`) * 0.5} />)}
      <group position={[-12, 0, 20]}>
        <Box p={[0, 0.45, 0]} s={[0.7, 0.9, 0.7]} c="#d98a4a" /><Box p={[0, 0.92, 0]} s={[0.8, 0.06, 0.8]} c="#e0a76a" />
        <mesh position={[0, 1.25, 0]} castShadow material={new THREE.MeshStandardMaterial({ color: "#3f8f3a", flatShading: true, roughness: 1 })}><icosahedronGeometry args={[0.38, 0]} /></mesh>
      </group>
      {/* bricks, bucket, broom, plastic drum */}
      {Array.from({ length: 12 }, (_, i) => <Box key={i} p={[12 + (i % 4) * 0.24, 0.05 + Math.floor(i / 4) * 0.09, -26 + (i % 2) * 0.12]} s={[0.22, 0.08, 0.1]} c={i % 3 ? "#b86b5a" : "#a35d4d"} />)}
      <Cyl p={[14, 0.2, -25]} r={0.2} r2={0.24} h={0.4} c="#3b7fd4" seg={10} />
      <Box p={[15, 0.6, -29.4]} s={[0.06, 1.2, 0.06]} c="#c9a86a" r={[0.2, 0, 0]} />
      <Cyl p={[-26, 0.45, 8]} r={0.32} h={0.9} c="#2f6f9e" seg={10} />
      {/* solar water heater */}
      <group position={[-22, 0, 6]} rotation={[0, PI / 2, 0]}>
        <Box p={[0, 0.7, 0]} s={[2.0, 0.06, 1.4]} c="#1d3557" r={[-0.6, 0, 0]} />
        <Cyl p={[0, 1.25, -0.6]} r={0.22} h={2.0} c="#d9d9d2" rot={[0, 0, PI / 2]} seg={10} />
        {[-0.9, 0.9].map((x) => <Box key={x} p={[x, 0.45, -0.2]} s={[0.05, 0.9, 0.05]} c="#8d969e" />)}
      </group>
    </group>
  );
});

/** Moving parts of the terrace + the neighbourhood around it (clothes, kites, flyers, pigeons). `base` = roof height. */
export const RoofLife: React.FC<{ vt: number; base: number }> = ({ vt, base }) => (
  <group>
    <ClothesLine p={[-6, 0, 25]} len={9} seed="cl1" vt={vt} />
    <ClothesLine p={[-6, 0, 22.6]} len={9} seed="cl2" vt={vt + 0.7} />
    {NEIGHBOURS.map((n, i) => <Neighbour key={i} n={n} i={i} base={base} vt={vt} />)}
    {KITES.map((k, i) => <Kite key={i} at={k.at} anchor={k.anchor} c={k.c} c2={k.c2} vt={vt} ph={i * 1.7} />)}
    {/* pigeons along the parapet coping, a couple hopping */}
    {Array.from({ length: 9 }, (_, i) => {
      const side = i % 3, x = side === 0 ? -26 + i * 5 : side === 1 ? 30 : -30, z = side === 0 ? -30 : -22 + i * 4.5;
      const hop = Math.max(0, Math.sin(vt * 3 + i * 2.3)) ** 8 * 0.25;
      return <FlatPigeon key={i} position={[x, 1.2 + hop, z]} rotY={i * 1.3 + vt * 0.1 * (i % 2)} headTilt={Math.sin(vt * 4 + i) * 0.3} />;
    })}
  </group>
);
