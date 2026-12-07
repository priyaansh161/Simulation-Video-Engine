// WORLD DETAIL LAYER (engine v4.9, owner 2026-12-07: "not just the streets, the whole world could use some detailing").
// Life and clutter for the destructible sandbox worlds, drawn by their backdrops when `detail` is on (default).
// Nothing here is a physics piece: it never blocks or breaks, so it only goes where the physics worlds leave room
// (sidewalks, shoulders, trail edges, the sky). People and birds clear out as a storm builds.
// Published videos 02-04 pin `detail={false}` so their frames never change.
//   CityDetail     sandbox city (Main Avenue x +-6.5, sidewalks x +-6.5..10.5, cross street z -22..-34);
//                  flavor "indian" adds chai cart, fruit cart, cow, shop boards with Hindi, bunting, overhead wires, scooters
//   DesertDetail   highway shoulders (x +-5.8..8.3): telegraph poles + wires, road signs, tumbleweeds, shrubs, vultures
//   RainforestDetail  trail edges (x +-4.6): ferns, mushrooms, logs, butterflies, parrots, mist
import React, { memo, useMemo } from "react";
import * as THREE from "three";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { flatMat } from "../three/Flat";
import { BlockyPerson, type PersonLook } from "../three/BlockyPerson";
import { Box, Cyl, GOODS, SKINS, pick, signTex, texMat } from "./MumbaiStreet";
import { boardTex } from "../three/PixelTex";

type V3 = [number, number, number];
const PI = Math.PI;
const useVt = () => { const f = useCurrentFrame(), { fps } = useVideoConfig(); return f / fps; };

// ---------------------------------------------------------------- shared: clouds, birds, walkers
const cloudMat = new THREE.MeshLambertMaterial({ color: "#ffffff", emissive: "#c9dbe8", emissiveIntensity: 0.4, flatShading: true, fog: false });
const cloudBase = new THREE.MeshLambertMaterial({ color: "#e4ebf2", emissive: "#a9bccc", emissiveIntensity: 0.35, flatShading: true, fog: false });
const PUFFS = Array.from({ length: 14 }, (_, i) => ({
  az: (i / 14) * PI * 2 + random(`wca${i}`) * 0.3, el: 0.08 + random(`wce${i}`) ** 1.5 * 0.4, s: 0.7 + random(`wcs${i}`) * 0.7,
  parts: Array.from({ length: 4 + Math.floor(random(`wcn${i}`) * 4) }, (_, k) => ({ x: (random(`wx${i}${k}`) - 0.5) * 120, y: random(`wy${i}${k}`) * 10, z: (random(`wz${i}${k}`) - 0.5) * 50, w: 35 + random(`ww${i}${k}`) * 60, h: 10 + random(`wh${i}${k}`) * 12, d: 25 + random(`wd${i}${k}`) * 35 })),
}));
/** Blocky clouds on a 900 m ring around `at` (depth-tested, so they sit inside any sky dome). Fade with `hide`. */
export const Clouds: React.FC<{ at: V3; vt: number; hide?: number }> = ({ at, vt, hide = 0 }) => (
  hide >= 1 ? null : <group position={[at[0], 0, at[2]]}>
    {PUFFS.map((c, i) => {
      const az = c.az + vt * 0.003, D = 900;
      return <group key={i} position={[Math.cos(az) * Math.cos(c.el) * D, Math.sin(c.el) * D + 60, Math.sin(az) * Math.cos(c.el) * D]} rotation={[0, -az + PI / 2, 0]} scale={c.s}>
        {c.parts.map((q, k) => <group key={k}>
          <mesh position={[q.x, q.y + q.h * 0.25, q.z]} material={cloudMat}><boxGeometry args={[q.w, q.h * 0.6, q.d]} /></mesh>
          <mesh position={[q.x, q.y - q.h * 0.2, q.z]} material={cloudBase}><boxGeometry args={[q.w * 0.92, q.h * 0.35, q.d * 0.9]} /></mesh>
        </group>)}
      </group>;
    })}
  </group>
);

const Bird: React.FC<{ flap: number; c: string; c2: string; s?: number }> = ({ flap, c, c2, s = 1 }) => (
  <group scale={s}>
    <Box p={[0, 0, 0]} s={[0.16, 0.14, 0.42]} c={c} /><Box p={[0, 0.05, 0.24]} s={[0.12, 0.12, 0.12]} c={c2} />
    <Box p={[0, 0.03, 0.34]} s={[0.04, 0.04, 0.1]} c="#e0a33c" /><Box p={[0, 0.0, -0.28]} s={[0.12, 0.03, 0.18]} c={c} />
    {[-1, 1].map((k) => <group key={k} rotation={[0, 0, k * flap]}><Box p={[k * 0.25, 0, 0]} s={[0.42, 0.02, 0.22]} c={c} /></group>)}
  </group>
);
/** A flock circling over `at`. kind: crow (city), vulture (desert, big + slow glide), parrot (green, quick). */
export const Flock: React.FC<{ at: V3; vt: number; kind: "crow" | "vulture" | "parrot" | "pigeon"; n?: number; r?: number; h?: number }> = ({ at, vt, kind, n = 7, r = 22, h = 18 }) => {
  const look = { crow: ["#1d2026", "#2a2e35", 1.3, 9], vulture: ["#3b2f28", "#d9c9b8", 2.6, 2.5], parrot: ["#3fb34a", "#e0483f", 1.0, 13], pigeon: ["#8d96a6", "#5f6b7d", 1.1, 11] }[kind] as [string, string, number, number];
  return <group position={at}>
    {Array.from({ length: n }, (_, i) => {
      const rr = r * (0.5 + random(`fr${kind}${i}`)), hh = h * (0.6 + random(`fh${kind}${i}`) * 0.8), w = (0.1 + random(`fw${kind}${i}`) * 0.1) * (i % 2 ? 1 : -1) * (kind === "vulture" ? 0.5 : 1);
      const a = vt * w + i * 1.3, glide = kind === "vulture" ? 0.15 + 0.1 * Math.sin(vt * 0.7 + i) : look[3] > 0 ? 0.55 * Math.sin(vt * (look[3] + i)) : 0;
      return <group key={i} position={[Math.cos(a) * rr, hh + Math.sin(vt * 0.5 + i) * 1.2, Math.sin(a) * rr]} rotation={[0, -a + (w > 0 ? 0 : PI), 0]}>
        <Bird flap={glide} c={look[0]} c2={look[1]} s={look[2]} />
      </group>;
    })}
  </group>;
};

type Walker = { look: PersonLook; x: number; dir: 1 | -1; speed: number; z0: number; span: number };
/** People walking along z on given lanes; looping over `span` metres. */
const Walkers: React.FC<{ list: Walker[]; vt: number; zc: number }> = ({ list, vt, zc }) => (
  <group>
    {list.map((w, i) => {
      const u = ((((w.z0 + vt * w.speed) % w.span) + w.span) % w.span), z = zc + w.dir * (u - w.span / 2);
      const ph = vt * w.speed * 4.2 + i, sw = Math.sin(ph) * 0.45;
      return <BlockyPerson key={i} position={[w.x, 0.14 + Math.abs(Math.cos(ph)) * 0.02, z]} yaw={w.dir > 0 ? 0 : PI} look={w.look}
        pose={{ step: sw, lArm: { pitch: sw * 0.6 }, rArm: { pitch: -sw * 0.6 }, headYaw: 0.25 * Math.sin(vt * 0.4 + i) }} />;
    })}
  </group>
);
const INDIAN_LOOKS: PersonLook[] = [
  { skin: SKINS[0], top: "#f4efe6", bottom: "#c9a46a", chappal: true, moustache: true, watch: "#c9a14a" },
  { skin: SKINS[2], top: "#e0483f", bottom: "#e0483f", saree: "#e0483f", longHair: true, bindi: true, bangles: "#f4d35e", chappal: true },
  { skin: SKINS[1], top: "#3b7fd4", bottom: "#2b3a55", specs: true, bag: "#3d4756", watch: "#222" },
  { skin: SKINS[3], top: "#58b04a", bottom: "#f4efe6", dupatta: "#f2992e", longHair: true, chappal: true },
  { skin: SKINS[4], top: "#ffffff", bottom: "#1f2630", collar: "#cfd6dc", pocket: "#3b7fd4", watch: "#c0c0c0" },
  { skin: SKINS[5], top: "#8e6cc9", bottom: "#8e6cc9", saree: "#8e6cc9", longHair: true, bindi: true, chappal: true },
  { skin: SKINS[0], top: "#f2992e", bottom: "#3d4756", cap: "#f4efe6", beard: true, chappal: true },
  { skin: SKINS[2], top: "#2f9c8e", bottom: "#3d4756", bag: "#e0483f", specs: true },
];
const CITY_LOOKS: PersonLook[] = [
  { skin: SKINS[4], top: "#3b7fd4", bottom: "#2b3a55", watch: "#222" },
  { skin: SKINS[1], top: "#e0483f", bottom: "#3d4756", bag: "#f4d35e", longHair: true },
  { skin: SKINS[0], top: "#f4efe6", bottom: "#c9a46a", specs: true, cap: "#2b4570" },
  { skin: SKINS[3], top: "#58b04a", bottom: "#1f2630", longHair: true },
  { skin: SKINS[2], top: "#8e6cc9", bottom: "#2b3a55", bag: "#3d4756", watch: "#c0c0c0" },
  { skin: SKINS[5], top: "#f2992e", bottom: "#3d4756", cap: "#e0483f" },
];

// ---------------------------------------------------------------- city props
const ShopBoard: React.FC<{ p: V3; name: string; hindi?: string; bg: string; fg?: string; yaw?: number }> = ({ p, name, hindi, bg, fg = "#ffffff", yaw = 0 }) => {
  const m = texMat(signTex(name, { bg, fg, hindi, border: fg, w: 512, h: 160 }), `wdb${name}${bg}`);
  return <group position={p} rotation={[0, yaw, 0]}>
    {[-1.1, 1.1].map((x) => <Box key={x} p={[x, 1.3, 0]} s={[0.08, 2.6, 0.08]} c="#5c6168" />)}
    <mesh position={[0, 2.45, 0]} material={m} castShadow><boxGeometry args={[2.6, 0.82, 0.06]} /></mesh>
  </group>;
};
const Scooter: React.FC<{ p: V3; yaw?: number; c: string }> = ({ p, yaw = 0, c }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    {[-0.55, 0.55].map((z) => <Cyl key={z} p={[0, 0.22, z]} r={0.22} h={0.1} c="#1f2226" rot={[0, 0, PI / 2]} seg={10} />)}
    <Box p={[0, 0.38, 0.05]} s={[0.36, 0.28, 0.9]} c={c} /><Box p={[0, 0.6, -0.15]} s={[0.32, 0.12, 0.6]} c="#2b2f36" />
    <Box p={[0, 0.7, 0.55]} s={[0.3, 0.7, 0.14]} c={c} r={[-0.25, 0, 0]} /><Box p={[0, 1.05, 0.62]} s={[0.62, 0.05, 0.05]} c="#2b2f36" />
    <Box p={[0, 0.95, 0.68]} s={[0.14, 0.12, 0.05]} c="#fff6d8" />
  </group>
);
const Cow: React.FC<{ p: V3; yaw?: number; lying?: boolean; vt: number }> = ({ p, yaw = 0, lying, vt }) => {
  const y = lying ? -0.45 : 0, tail = Math.sin(vt * 2.1) * 0.4;
  return <group position={p} rotation={[0, yaw, 0]}>
    {!lying && [[-0.3, -0.6], [0.3, -0.6], [-0.3, 0.6], [0.3, 0.6]].map(([x, z], i) => <Box key={i} p={[x, 0.35, z]} s={[0.16, 0.7, 0.16]} c="#e9e4d8" />)}
    <Box p={[0, 0.95 + y, 0]} s={[0.8, 0.6, 1.6]} c="#ece8de" /><Box p={[0, 1.3 + y, -0.25]} s={[0.3, 0.2, 0.4]} c="#e2dccd" />
    <Box p={[0, 1.15 + y, 0.95]} s={[0.4, 0.42, 0.5]} c="#ece8de" /><Box p={[0, 1.02 + y, 1.22]} s={[0.3, 0.22, 0.1]} c="#c9a08a" />
    {[-1, 1].map((s) => <Box key={s} p={[s * 0.16, 1.45 + y, 0.95]} s={[0.05, 0.22, 0.05]} c="#3d3a36" r={[0, 0, -s * 0.3]} />)}
    {[-1, 1].map((s) => <Box key={`e${s}`} p={[s * 0.28, 1.25 + y, 0.88]} s={[0.16, 0.08, 0.1]} c="#e2dccd" />)}
    <Box p={[0, 1.0 + y, 0.78]} s={[0.42, 0.06, 0.06]} c="#e0483f" />
    <group position={[0, 1.15 + y, -0.8]} rotation={[0.3, tail, 0]}><Box p={[0, -0.35, 0]} s={[0.05, 0.7, 0.05]} c="#d9d3c4" /></group>
  </group>;
};
const ChaiCart: React.FC<{ p: V3; yaw?: number }> = memo(({ p, yaw = 0 }) => {
  const board = texMat(signTex("CHAI 10/-", { bg: "#f4d35e", fg: "#8a2f3b", hindi: "चाय", border: "#8a2f3b", w: 256, h: 128 }), "wdChai");
  return <group position={p} rotation={[0, yaw, 0]}>
    {[-0.6, 0.6].map((x) => <Cyl key={x} p={[x, 0.32, 0]} r={0.32} h={0.08} c="#2b2f36" rot={[0, 0, PI / 2]} seg={12} />)}
    <Box p={[0, 0.85, 0]} s={[1.6, 0.6, 0.9]} c="#2f6f9e" /><Box p={[0, 1.17, 0]} s={[1.7, 0.05, 1.0]} c="#c9c2b4" />
    <Cyl p={[-0.4, 1.32, 0]} r={0.2} h={0.24} c="#c0c4c8" seg={10} /><Cyl p={[-0.4, 1.5, 0]} r={0.12} r2={0.08} h={0.12} c="#c0c4c8" seg={8} />
    {Array.from({ length: 6 }, (_, i) => <Cyl key={i} p={[0.1 + i * 0.1, 1.24, 0.2 - (i % 2) * 0.15]} r={0.035} h={0.08} c="#f4efe6" seg={6} />)}
    {[-0.8, 0.8].map((x) => <Box key={`p${x}`} p={[x, 1.75, 0]} s={[0.05, 1.1, 0.05]} c="#5c6168" />)}
    <Box p={[0, 2.32, 0]} s={[1.9, 0.05, 1.2]} c="#e0483f" />
    <mesh position={[0, 2.08, 0.5]} material={board}><boxGeometry args={[1.2, 0.38, 0.03]} /></mesh>
  </group>;
});
const FruitCart: React.FC<{ p: V3; yaw?: number }> = memo(({ p, yaw = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    {[-0.7, 0.7].map((x) => <Cyl key={x} p={[x, 0.3, 0]} r={0.3} h={0.08} c="#7a4e2c" rot={[0, 0, PI / 2]} seg={10} />)}
    <Box p={[0, 0.7, 0]} s={[1.9, 0.12, 1.0]} c="#8a5a33" />
    {Array.from({ length: 24 }, (_, i) => <Box key={i} p={[-0.8 + (i % 8) * 0.23, 0.84 + Math.floor(i / 8) * 0.06, -0.35 + Math.floor(i / 8) * 0.33]} s={[0.18, 0.16, 0.18]} c={["#f2992e", "#e0483f", "#f4d35e", "#58b04a"][Math.floor(i / 6)]} />)}
    <Box p={[1.15, 0.85, 0]} s={[0.6, 0.05, 0.05]} c="#8a5a33" />
  </group>
));
const Bunting: React.FC<{ a: V3; b: V3; vt: number; seed: string }> = ({ a, b, vt, seed }) => {
  const n = 22, L = Math.hypot(b[0] - a[0], b[2] - a[2]);
  return <group>
    {Array.from({ length: n }, (_, i) => {
      const t = (i + 0.5) / n, sag = Math.sin(t * PI) * 0.9;
      return <group key={i} position={[a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag, a[2] + (b[2] - a[2]) * t]} rotation={[Math.sin(vt * 2 + i) * 0.2, Math.atan2(b[0] - a[0], b[2] - a[2]), 0]}>
        <mesh position={[0, -0.18, 0]} rotation={[0, 0, PI]} material={flatMat(pick(["#f2992e", "#ffffff", "#58b04a", "#e0483f", "#f4d35e", "#3b7fd4"], `${seed}${i}`))}><coneGeometry args={[0.16, 0.36, 3]} /></mesh>
      </group>;
    })}
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.55, (a[2] + b[2]) / 2]} rotation={[0, Math.atan2(b[0] - a[0], b[2] - a[2]), 0]}><boxGeometry args={[0.015, 0.015, L]} /><meshStandardMaterial color="#e6e6e0" /></mesh>
  </group>;
};
const Wires: React.FC<{ x: number; z0: number; z1: number; step: number; h?: number }> = memo(({ x, z0, z1, step, h = 6.5 }) => {
  const poles: number[] = []; for (let z = z0; z >= z1; z -= step) if (z > -16 || z < -40) poles.push(z);
  return <group>
    {poles.map((z, i) => <group key={z}>
      <Cyl p={[x, h / 2, z]} r={0.1} r2={0.08} h={h} c="#7d838a" seg={6} />
      <Box p={[x, h - 0.3, z]} s={[1.4, 0.08, 0.08]} c="#5c6168" />
      {i % 3 === 0 && <Box p={[x + 0.25, h - 1.4, z]} s={[0.4, 0.5, 0.35]} c="#5c6168" />}
      {i < poles.length - 1 && [-0.6, -0.2, 0.3, 0.6].map((dx, k) => {
        const z2 = poles[i + 1], L = Math.abs(z - z2);
        return <mesh key={k} position={[x + dx, h - 0.45 - k * 0.12 - 0.25, (z + z2) / 2]}><boxGeometry args={[0.018, 0.018, L]} /><meshStandardMaterial color="#1f2226" /></mesh>;
      })}
    </group>)}
  </group>;
});
const Kiosk: React.FC<{ p: V3; yaw?: number; label: string; c: string }> = memo(({ p, yaw = 0, label, c }) => {
  const m = texMat(signTex(label, { bg: c, fg: "#ffffff", border: "#ffffff", w: 256, h: 96 }), `wdk${label}`);
  return <group position={p} rotation={[0, yaw, 0]}>
    <Box p={[0, 1.0, 0]} s={[1.6, 2.0, 1.2]} c={c} /><Box p={[0, 1.05, 0.61]} s={[1.3, 0.8, 0.02]} c="#2b2f36" />
    {Array.from({ length: 8 }, (_, i) => <Box key={i} p={[-0.5 + (i % 4) * 0.33, 0.8 + Math.floor(i / 4) * 0.35, 0.64]} s={[0.24, 0.26, 0.04]} c={pick(GOODS, `kg${label}${i}`)} />)}
    <Box p={[0, 2.08, 0.15]} s={[1.9, 0.12, 1.6]} c="#e9e4d8" />
    <mesh position={[0, 2.35, 0.61]} material={m}><boxGeometry args={[1.5, 0.42, 0.03]} /></mesh>
  </group>;
});
const BikeRack: React.FC<{ p: V3 }> = memo(({ p }) => (
  <group position={p}>
    <Box p={[0, 0.35, 0]} s={[0.05, 0.05, 2.6]} c="#7d838a" />
    {[-1, -0.35, 0.35, 1].map((z, i) => <group key={z} position={[0, 0, z]}>
      {[-0.55, 0.55].map((x) => <Cyl key={x} p={[x, 0.33, 0]} r={0.33} h={0.04} c="#1f2226" rot={[0, 0, PI / 2]} seg={12} />)}
      <Box p={[0, 0.6, 0]} s={[1.0, 0.05, 0.05]} c={pick(["#e0483f", "#3b7fd4", "#f4d35e", "#2f9c8e"], `bk${i}`)} r={[0, 0, 0.15]} />
      <Box p={[0.4, 0.78, 0]} s={[0.05, 0.05, 0.4]} c="#2b2f36" /><Box p={[-0.35, 0.72, 0]} s={[0.22, 0.05, 0.12]} c="#2b2f36" />
    </group>)}
  </group>
));
const Scatter: React.FC<{ n: number; seed: string; x0: number; x1: number; z0: number; z1: number; y: number; s0: number; s1: number; colors: string[]; geo?: "box" | "ico" | "cone"; flat?: number }> = memo(
  ({ n, seed, x0, x1, z0, z1, y, s0, s1, colors, geo = "box", flat = 0.15 }) => {
    const im = useMemo(() => {
      const g = geo === "ico" ? new THREE.IcosahedronGeometry(1, 0) : geo === "cone" ? new THREE.ConeGeometry(0.5, 1, 4) : new THREE.BoxGeometry(1, 1, 1);
      const m = new THREE.InstancedMesh(g, flatMat("#ffffff"), n), M = new THREE.Matrix4(), c = new THREE.Color();
      for (let i = 0; i < n; i++) {
        const s = s0 + random(`${seed}s${i}`) ** 2 * (s1 - s0), x = x0 + random(`${seed}x${i}`) * (x1 - x0), z = z0 + random(`${seed}z${i}`) * (z1 - z0);
        M.compose(new THREE.Vector3(x, y + s * flat * 0.5, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, random(`${seed}r${i}`) * 6, 0)), new THREE.Vector3(s, s * flat, s * (0.6 + random(`${seed}w${i}`) * 0.8)));
        m.setMatrixAt(i, M); m.setColorAt(i, c.set(colors[i % colors.length]));
      }
      m.castShadow = geo !== "box"; m.receiveShadow = true; m.frustumCulled = false; return m;
    }, [n, seed, x0, x1, z0, z1, y, s0, s1, colors, geo, flat]);
    return <primitive object={im} />;
  },
);
const LEAVES = ["#8a6a3a", "#a5803f", "#6f8f3a", "#b08a4a"];
const PATCH = ["#5a6270", "#454c57", "#3f4650"];

const CityStatic: React.FC<{ indian: boolean }> = memo(({ indian }) => (
  <group>
    {/* sidewalk litter + leaves, road patches + manholes */}
    {[-1, 1].map((s) => <Scatter key={s} n={260} seed={`lv${s}`} x0={s * 6.8} x1={s * 10.2} z0={-200} z1={60} y={0.141} s0={0.06} s1={0.22} colors={LEAVES} flat={0.08} />)}
    <Scatter n={40} seed="rp" x0={-5.5} x1={5.5} z0={-200} z1={60} y={0.051} s0={0.6} s1={1.8} colors={PATCH} flat={0.01} />
    {[-150, -110, -70, -48, -6, 22, 46].map((z, i) => <Cyl key={z} p={[i % 2 ? 3.2 : -3.2, 0.055, z]} r={0.42} h={0.02} c="#3a3f46" seg={10} />)}
    {[-150, -110, -70, -48, -6, 22, 46].map((z, i) => <Box key={`g${z}`} p={[i % 2 ? -6.2 : 6.2, 0.06, z + 3]} s={[0.4, 0.02, 0.9]} c="#2b2f36" />)}
    {indian ? <>
      <ChaiCart p={[9.2, 0.14, 12]} yaw={-PI / 2} />
      <FruitCart p={[-9.3, 0.14, -48]} yaw={PI / 2} />
      <Kiosk p={[9.6, 0.14, -60]} yaw={-PI / 2} label="PAAN · PHONE" c="#2f9c8e" />
      <ShopBoard p={[10.1, 0.14, 30]} name="SHARMA GENERAL STORE" hindi="शर्मा जनरल स्टोर" bg="#e0483f" yaw={-PI / 2} />
      <ShopBoard p={[-10.1, 0.14, 18]} name="LAKSHMI SWEETS" hindi="लक्ष्मी स्वीट्स" bg="#f2992e" yaw={PI / 2} />
      <ShopBoard p={[-10.1, 0.14, -54]} name="NEW STAR TAILORS" hindi="न्यू स्टार टेलर्स" bg="#2b4570" yaw={PI / 2} />
      <ShopBoard p={[10.1, 0.14, -84]} name="JAI HIND MEDICAL" hindi="जय हिंद मेडिकल" bg="#2f9c8e" yaw={-PI / 2} />
      <ShopBoard p={[-10.1, 0.14, -110]} name="ANNAPURNA BHOJNALAYA" hindi="अन्नपूर्णा भोजनालय" bg="#8a2f3b" yaw={PI / 2} />
      <ShopBoard p={[10.1, 0.14, -138]} name="RAJA MOBILE REPAIR" hindi="राजा मोबाइल" bg="#3b7fd4" yaw={-PI / 2} />
      {[[7.6, 26, 0.2, "#3b7fd4"], [7.7, 28, -0.1, "#e0483f"], [-7.6, -56, PI + 0.2, "#f2f2f2"], [-7.7, 8, PI, "#2f9c8e"], [7.6, -90, 0.1, "#f4d35e"]].map(([x, z, y, c], i) => <Scooter key={i} p={[x as number, 0.14, z as number]} yaw={y as number} c={c as string} />)}
      <Wires x={10.6} z0={58} z1={-200} step={26} /><Wires x={-10.6} z0={46} z1={-200} step={26} />
    </> : <>
      <Kiosk p={[9.6, 0.14, 14]} yaw={-PI / 2} label="NEWS" c="#2b4570" />
      <Kiosk p={[-9.6, 0.14, -52]} yaw={PI / 2} label="LEMONADE" c="#f4b400" />
      <BikeRack p={[9.8, 0.14, -46]} />
      <ShopBoard p={[10.1, 0.14, -84]} name="CORNER BAKERY" bg="#8a5a33" yaw={-PI / 2} />
      <ShopBoard p={[-10.1, 0.14, 26]} name="GREEN LEAF CAFE" bg="#2f9c8e" yaw={PI / 2} />
      <ShopBoard p={[-10.1, 0.14, -110]} name="CITY BOOKS" bg="#8e6cc9" yaw={PI / 2} />
    </>}
    {/* street name signs at the crossing */}
    {[[8.6, -19], [-8.6, -37]].map(([x, z], i) => <group key={i} position={[x, 0.14, z]}>
      <Cyl p={[0, 1.4, 0]} r={0.05} h={2.8} c="#2f7a3a" seg={6} />
      <mesh position={[0, 2.7, 0]} material={texMat(signTex(indian ? "M.G. ROAD" : "MAIN AVE", { bg: "#2f7a3a", fg: "#ffffff", border: "#ffffff", w: 256, h: 64 }), `st${indian}`)}><boxGeometry args={[0.04, 0.26, 1.3]} /></mesh>
      <mesh position={[0, 2.42, 0]} rotation={[0, PI / 2, 0]} material={texMat(signTex(indian ? "STATION RD" : "CROSS ST", { bg: "#2f7a3a", fg: "#ffffff", border: "#ffffff", w: 256, h: 64 }), `sx${indian}`)}><boxGeometry args={[0.04, 0.26, 1.3]} /></mesh>
    </group>)}
  </group>
));

/** Life + clutter for the sandbox city (both flavours). `focus` keeps clouds/birds around the action. */
export const CityDetail: React.FC<{ focus: V3; storm: number; night: number; indian?: boolean; clouds?: boolean }> = ({ focus, storm, night, indian = false, clouds = true }) => {
  const vt = useVt(), calm = storm < 0.35 && night < 0.5;
  const looks = indian ? INDIAN_LOOKS : CITY_LOOKS;
  const walkers = useMemo<Walker[]>(() => Array.from({ length: 14 }, (_, i) => ({
    look: looks[i % looks.length], x: (i % 2 ? 1 : -1) * (7.4 + random(`wkx${i}`) * 2.4), dir: (random(`wkd${i}`) > 0.5 ? 1 : -1) as 1 | -1,
    speed: 0.9 + random(`wks${i}`) * 0.6, z0: random(`wkz${i}`) * 180, span: 180,
  })), [looks]);
  return <group>
    <CityStatic indian={indian} />
    {clouds && <Clouds at={focus} vt={vt} hide={storm * 1.5} />}
    {calm && <>
      <Walkers list={walkers} vt={vt} zc={-30} />
      <Flock at={[focus[0] - 10, 8, focus[2] - 40]} vt={vt} kind={indian ? "crow" : "pigeon"} n={7} />
      {indian && <>
        <Cow p={[9.0, 0.14, -8]} yaw={-0.3} lying vt={vt} />
        <Cow p={[-12.5, 0, -74]} yaw={1.2} vt={vt} />
        <Bunting a={[-10.6, 6.6, -64]} b={[10.6, 6.6, -64]} vt={vt} seed="bn1" />
        <Bunting a={[-10.6, 6.4, -118]} b={[10.6, 6.4, -118]} vt={vt + 1} seed="bn2" />
      </>}
    </>}
  </group>;
};

// ---------------------------------------------------------------- desert
const Tumbleweed: React.FC<{ vt: number; i: number }> = ({ vt, i }) => {
  const span = 120, x = ((((vt * (3 + i) + i * 37) % span) + span) % span) - 60, z = -20 - i * 23 - (random(`tz${i}`) - 0.5) * 10;
  const roll = (x / 0.6), hop = Math.abs(Math.sin(vt * 3 + i)) * 0.3;
  return <group position={[x, 0.55 + hop, z]} rotation={[0, 0, -roll]}>
    <mesh castShadow material={flatMat("#b08a4a")} scale={0.55}><icosahedronGeometry args={[1, 0]} /></mesh>
    <mesh material={flatMat("#8a6a3a")} scale={0.62} rotation={[0.6, 0.6, 0]}><icosahedronGeometry args={[1, 0]} /></mesh>
  </group>;
};
const RoadSign: React.FC<{ p: V3; text: string; bg: string; fg?: string; yaw?: number }> = memo(({ p, text, bg, fg = "#ffffff", yaw = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <Cyl p={[0, 1.2, 0]} r={0.05} h={2.4} c="#9aa1a8" seg={6} />
    <mesh position={[0, 2.5, 0.04]} material={texMat(signTex(text, { bg, fg, border: fg, w: 256, h: 128 }), `rs${text}`)} castShadow><boxGeometry args={[1.3, 0.7, 0.04]} /></mesh>
  </group>
));
export const DesertDetail: React.FC<{ focus: V3; storm: number }> = ({ focus, storm }) => {
  const vt = useVt();
  return <group>
    <DesertStatic />
    <Clouds at={focus} vt={vt} hide={storm * 1.5} />
    {Array.from({ length: 4 }, (_, i) => <Tumbleweed key={i} vt={vt * (1 + storm * 2)} i={i} />)}
    {storm < 0.5 && <Flock at={[focus[0] + 20, 30, focus[2] - 60]} vt={vt} kind="vulture" n={4} r={30} h={22} />}
  </group>;
};
const DesertStatic: React.FC = memo(() => (
  <group>
    <Wires x={-9.4} z0={60} z1={-260} step={34} h={7} />
    <Scatter n={500} seed="dp" x0={-60} x1={-8.4} z0={-250} z1={60} y={0} s0={0.05} s1={0.5} colors={["#b98f5e", "#a47c50", "#c9a46a"]} geo="ico" flat={0.5} />
    <Scatter n={500} seed="dq" x0={8.4} x1={60} z0={-250} z1={60} y={0} s0={0.05} s1={0.5} colors={["#b98f5e", "#a47c50", "#c9a46a"]} geo="ico" flat={0.5} />
    <Scatter n={160} seed="ds" x0={-70} x1={-9} z0={-250} z1={60} y={0} s0={0.4} s1={1.3} colors={["#7d8a4a", "#8f9a5a", "#6f7a3e"]} geo="ico" flat={0.55} />
    <Scatter n={160} seed="dt" x0={9} x1={70} z0={-250} z1={60} y={0} s0={0.4} s1={1.3} colors={["#7d8a4a", "#8f9a5a", "#6f7a3e"]} geo="ico" flat={0.55} />
    <Scatter n={30} seed="dk" x0={-5} x1={5} z0={-250} z1={60} y={0.051} s0={1.2} s1={4} colors={["#2f3338"]} flat={0.01} />
    <RoadSign p={[8.8, 0, 30]} text="SPEED 60" bg="#ffffff" fg="#1f2226" yaw={-0.2} />
    <RoadSign p={[-8.8, 0, -40]} text="NEXT FUEL 120 km" bg="#2f7a3a" yaw={PI + 0.2} />
    <RoadSign p={[8.8, 0, -120]} text="CAMEL XING" bg="#f4d35e" fg="#1f2226" yaw={-0.2} />
    {[[-14, 12], [16, -24], [-18, -70], [20, -150]].map(([x, z], i) => <group key={i} position={[x, 0, z]}>
      <Cyl p={[0, 0.06, 0]} r={1.2} h={0.12} c="#a48a6a" seg={8} />
      {Array.from({ length: 5 }, (_, k) => <Box key={k} p={[(random(`bn${i}${k}`) - 0.5) * 1.6, 0.14, (random(`bm${i}${k}`) - 0.5) * 1.6]} s={[0.5, 0.08, 0.12]} c="#efe8dc" r={[0, k, 0]} />)}
    </group>)}
  </group>
));

// ---------------------------------------------------------------- rainforest
const Butterflies: React.FC<{ vt: number; at: V3 }> = ({ vt, at }) => (
  <group position={at}>
    {Array.from({ length: 12 }, (_, i) => {
      const a = vt * (0.4 + random(`bf${i}`) * 0.4) + i, r = 2 + random(`bfr${i}`) * 6, f = Math.sin(vt * 18 + i) * 0.9;
      const c = pick(["#3b7fd4", "#f2992e", "#f4d35e", "#e0483f", "#ffffff"], `bfc${i}`);
      return <group key={i} position={[Math.cos(a) * r + (random(`bx${i}`) - 0.5) * 8, 0.8 + random(`by${i}`) * 2 + Math.sin(vt * 2 + i) * 0.4, Math.sin(a * 1.3) * r - i * 6]} rotation={[0, -a, 0]}>
        {[-1, 1].map((k) => <group key={k} rotation={[0, 0, k * f]}><Box p={[k * 0.07, 0, 0]} s={[0.13, 0.01, 0.12]} c={c} shadow={false} /></group>)}
        <Box p={[0, 0, 0]} s={[0.02, 0.02, 0.12]} c="#1f2226" shadow={false} />
      </group>;
    })}
  </group>
);
const RainforestStatic: React.FC = memo(() => (
  <group>
    <Scatter n={380} seed="rf1" x0={-30} x1={-4.8} z0={-200} z1={60} y={0} s0={0.5} s1={1.4} colors={["#3f8f3a", "#2f7a32", "#58b04a"]} geo="cone" flat={0.7} />
    <Scatter n={380} seed="rf2" x0={4.8} x1={30} z0={-200} z1={60} y={0} s0={0.5} s1={1.4} colors={["#3f8f3a", "#2f7a32", "#58b04a"]} geo="cone" flat={0.7} />
    <Scatter n={300} seed="rl" x0={-4.4} x1={4.4} z0={-200} z1={60} y={0.046} s0={0.08} s1={0.3} colors={["#5a3d22", "#6f8f3a", "#7a5a32", "#3f6b2a"]} flat={0.06} />
    <Scatter n={90} seed="rs" x0={-4.6} x1={4.6} z0={-200} z1={60} y={0.046} s0={0.1} s1={0.35} colors={["#7d7a72", "#6b6860"]} geo="ico" flat={0.5} />
    {Array.from({ length: 14 }, (_, i) => { const x = (i % 2 ? 1 : -1) * (5 + random(`mx${i}`) * 2), z = 50 - i * 17; return <group key={i} position={[x, 0, z]}>
      {Array.from({ length: 3 }, (_, k) => <group key={k} position={[k * 0.22 - 0.2, 0, (k % 2) * 0.2]}>
        <Box p={[0, 0.1, 0]} s={[0.05, 0.2, 0.05]} c="#efe8dc" /><Cyl p={[0, 0.22, 0]} r={0.12 - k * 0.02} r2={0.02} h={0.08} c={i % 3 ? "#e0483f" : "#c9a14a"} seg={8} />
      </group>)}
    </group>; })}
    {[[-6.5, 20, 0.4], [6.8, -64, -0.3], [-7, -120, 0.2]].map(([x, z, r], i) => <group key={i} position={[x, 0.35, z]} rotation={[0, r, PI / 2]}>
      <Cyl p={[0, 0, 0]} r={0.38} r2={0.34} h={6} c="#6b4a2e" seg={8} />
      <Cyl p={[0, 3.02, 0]} r={0.3} h={0.04} c="#c9a06a" seg={8} />
      {Array.from({ length: 5 }, (_, k) => <Box key={k} p={[0.36, -2 + k, (k % 2) * 0.2]} s={[0.1, 0.4, 0.3]} c="#4f9a3a" />)}
    </group>)}
    <mesh position={[0, 0.6, -28]} rotation={[0, 0.14, 0]}><boxGeometry args={[260, 1.2, 9]} /><meshBasicMaterial color="#e6f4f0" transparent opacity={0.12} depthWrite={false} /></mesh>
  </group>
));
export const RainforestDetail: React.FC<{ focus: V3; storm: number }> = ({ focus, storm }) => {
  const vt = useVt();
  return <group>
    <RainforestStatic />
    <Clouds at={focus} vt={vt} hide={storm * 1.5} />
    {storm < 0.4 && <>
      <Butterflies vt={vt} at={[0, 0, 10]} />
      <Flock at={[focus[0], 16, focus[2] - 40]} vt={vt} kind="parrot" n={8} r={16} h={10} />
    </>}
  </group>;
};

// ---------------------------------------------------------------- lab garage interior (free-standing only, so the
// physics walls can still peel away; a video that rips the walls off early can pass detail={false})
export const LabDetail: React.FC<{ origin: V3 }> = memo(({ origin }) => {
  const board = texMat(boardTex(["r = 2GM / c²", "M = 5 kg  →  r = ?", "t → ∞ ??", "DO NOT TOUCH"], { bg: "#f4f4ef", fg: "#1d3557", accent: "#e0483f", w: 512, h: 320 }), "labBoard");
  const tag = (t: string, c: string) => texMat(signTex(t, { bg: c, fg: "#ffffff", border: "#ffffff", w: 128, h: 48 }), `lbt${t}`);
  const at = (lx: number, ly: number, lz: number): V3 => [origin[0] + lx, origin[1] + ly, origin[2] + lz];
  return <group>
    {/* steel almirah */}
    <group position={at(-3.6, 0.08, -5.6)}>
      <Box p={[0, 0.98, 0]} s={[1.1, 1.95, 0.55]} c="#6f8a7a" />
      <Box p={[0, 0.98, 0.28]} s={[0.02, 1.85, 0.01]} c="#4f6458" shadow={false} />
      {[-0.08, 0.08].map((x) => <Box key={x} p={[x, 1.05, 0.29]} s={[0.03, 0.18, 0.03]} c="#c9ced4" />)}
      <Box p={[0, 2.02, 0]} s={[0.5, 0.18, 0.4]} c="#c98a5e" />
    </group>
    {/* shelving rack with labelled boxes */}
    <group position={at(-3.4, 0.08, 5.6)} rotation={[0, PI, 0]}>
      {[-0.75, 0.75].flatMap((x) => [-0.22, 0.22].map((z) => <Box key={`${x}${z}`} p={[x, 1.0, z]} s={[0.05, 2.0, 0.05]} c="#7d838a" />))}
      {[0.15, 0.7, 1.25, 1.8].map((y, k) => <group key={y}>
        <Box p={[0, y, 0]} s={[1.56, 0.04, 0.5]} c="#9aa1a8" />
        {Array.from({ length: 3 }, (_, i) => <group key={i}>
          <Box p={[-0.5 + i * 0.5, y + 0.17, 0]} s={[0.42, 0.3, 0.4]} c={pick(["#c98a5e", "#3b7fd4", "#e9e4d8", "#58b04a"], `lb${k}${i}`)} />
          {i === 1 && <mesh position={[0, y + 0.18, 0.205]} material={tag(["MAGNETS", "COILS", "FUSES", "SPARES"][k], "#2b4570")}><boxGeometry args={[0.32, 0.12, 0.01]} /></mesh>}
        </group>)}
      </group>)}
    </group>
    {/* whiteboard on a stand, facing the door */}
    <group position={at(-3.9, 0.08, 1.8)} rotation={[0, PI / 2, 0]}>
      {[-0.8, 0.8].map((x) => <group key={x}><Box p={[x, 0.9, 0]} s={[0.05, 1.8, 0.05]} c="#7d838a" /><Box p={[x, 0.03, 0]} s={[0.05, 0.05, 0.6]} c="#7d838a" /></group>)}
      <Box p={[0, 1.35, -0.02]} s={[1.7, 1.05, 0.04]} c="#c9ced4" />
      <mesh position={[0, 1.35, 0.005]} material={board}><boxGeometry args={[1.6, 0.95, 0.01]} /></mesh>
      <Box p={[0, 0.8, 0.05]} s={[1.2, 0.03, 0.08]} c="#9aa1a8" /><Box p={[0.2, 0.83, 0.05]} s={[0.12, 0.03, 0.03]} c="#e0483f" />
    </group>
    {/* matka (clay water pot) on a stand + steel glass */}
    <group position={at(4.4, 0.08, 5.3)}>
      <Box p={[0, 0.35, 0]} s={[0.5, 0.7, 0.5]} c="#8a5a33" />
      <mesh position={[0, 0.95, 0]} scale={[1, 0.9, 1]} castShadow material={flatMat("#a85a32")}><icosahedronGeometry args={[0.3, 1]} /></mesh>
      <Cyl p={[0, 1.24, 0]} r={0.1} r2={0.12} h={0.08} c="#a85a32" seg={10} />
      <Cyl p={[0.18, 0.74, 0.12]} r={0.05} r2={0.045} h={0.1} c="#c9ced4" seg={8} />
    </group>
    {/* red tool chest on wheels + fire extinguisher */}
    <group position={at(4.3, 0.08, -4.9)}>
      {[[-0.3, -0.2], [0.3, -0.2], [-0.3, 0.2], [0.3, 0.2]].map(([x, z], i) => <Cyl key={i} p={[x, 0.05, z]} r={0.05} h={0.05} c="#1f2226" rot={[PI / 2, 0, 0]} seg={8} />)}
      <Box p={[0, 0.55, 0]} s={[0.8, 0.9, 0.5]} c="#c0392b" />
      {[0.25, 0.5, 0.75].map((y) => <Box key={y} p={[0, y + 0.1, 0.26]} s={[0.6, 0.03, 0.02]} c="#c9ced4" shadow={false} />)}
      <Box p={[0, 1.04, 0]} s={[0.84, 0.08, 0.54]} c="#2b2f36" />
    </group>
    <group position={at(5.0, 0.08, -5.6)}>
      <Cyl p={[0, 0.35, 0]} r={0.11} h={0.7} c="#e0483f" seg={10} /><Box p={[0, 0.76, 0]} s={[0.08, 0.1, 0.08]} c="#2b2f36" />
      <Box p={[0.08, 0.72, 0]} s={[0.14, 0.03, 0.03]} c="#2b2f36" />
    </group>
    {/* stool + floor cable runs from the console to the two emitter towers */}
    <group position={at(-2.4, 0.08, 2.6)}>
      <Cyl p={[0, 0.6, 0]} r={0.2} h={0.05} c="#3b7fd4" seg={10} />
      {[0, 1, 2].map((k) => <Box key={k} p={[Math.cos(k * 2.1) * 0.12, 0.3, Math.sin(k * 2.1) * 0.12]} s={[0.03, 0.6, 0.03]} c="#7d838a" r={[Math.sin(k * 2.1) * 0.2, 0, -Math.cos(k * 2.1) * 0.2]} />)}
    </group>
    {[[-1.2, -1.2, 2.7, -3.85], [-1.2, -1.2, 2.7, 3.85], [-1.0, -0.8, 2.7, 0]].map(([x0, z0, x1, z1], i) => {
      const L = Math.hypot(x1 - x0, z1 - z0);
      return <mesh key={i} position={at((x0 + x1) / 2, 0.13, (z0 + z1) / 2 + i * 0.12)} rotation={[0, Math.atan2(x1 - x0, z1 - z0), 0]} receiveShadow castShadow material={flatMat(i === 2 ? "#f4d35e" : "#1f2226")}>
        <boxGeometry args={[0.07, 0.07, L]} />
      </mesh>;
    })}
  </group>;
});
