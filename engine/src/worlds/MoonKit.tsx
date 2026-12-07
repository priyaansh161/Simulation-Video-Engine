// MOON KIT (engine v4.9, "the whole world could use some detailing"). Native metres, landing pad = flat disc of
// radius ~58 at the origin (the PovGround layers), cratered Terrain around it out to +-500. This kit fills the rest:
// a 360° ring of crater rims and mountain ridges out to the horizon (no black edge anywhere), small craters, rocks and
// pebbles on the pad, rover tracks, boot prints, an original science station, and a slow orbiter crossing the sky.
import React, { memo, useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { flatMat } from "../three/Flat";
import { fbm } from "../three/planetTextures";
import { Box, Cyl, signTex, texMat } from "./MumbaiStreet";

type V3 = [number, number, number];
const PI = Math.PI;

/** Polar ring of ground from r0 to r1 that rises into ridges and crater rims toward the horizon. */
export const MoonHorizon: React.FC<{ r0?: number; r1?: number; seed?: number }> = memo(({ r0 = 430, r1 = 9000, seed = 3 }) => {
  const geo = useMemo(() => {
    const NA = 240, NR = 46, pos: number[] = [], col: number[] = [], idx: number[] = [];
    const lo = new THREE.Color("#3a3a39"), hi = new THREE.Color("#8c8b88"), c = new THREE.Color();
    for (let j = 0; j <= NR; j++) {
      const t = j / NR, r = r0 * Math.pow(r1 / r0, t);
      for (let i = 0; i < NA; i++) {
        const a = (i / NA) * PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r;
        const u = Math.cos(a) * 3 + seed, v = Math.sin(a) * 3;
        const env = Math.exp(-Math.pow((r - 3200) / 1500, 2)) + 0.5 * Math.exp(-Math.pow((r - 6500) / 1800, 2)); // two ranges: near rim + far wall
        const ridge = Math.pow(fbm(u * 0.9, v * 0.9, 5, 4) * 1.6, 2) * 520 * env + Math.pow(fbm(u * 2.5, v * 2.5, 8, 3), 2) * 160 * env;
        const rim = Math.max(0, 1 - Math.abs(fbm(x * 0.004, z * 0.004 + seed, 9, 3) - 0.5) * 9) * 40 * Math.min(1, (r - r0) / 400);
        const bump = (fbm(x * 0.02, z * 0.02, seed, 3) - 0.5) * 10 * Math.min(1, (r - r0) / 200);
        const y = -1.2 + ridge + rim + bump;
        pos.push(x, y, z);
        c.copy(lo).lerp(hi, Math.min(1, 0.35 + y / 500 + (fbm(x * 0.01, z * 0.01, 2, 2) - 0.5) * 0.6)); col.push(c.r, c.g, c.b);
      }
    }
    for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) {
      const a = j * NA + i, b = j * NA + ((i + 1) % NA), c2 = a + NA, d = b + NA;
      idx.push(a, c2, b, b, c2, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals(); return g.toNonIndexed();
  }, [r0, r1, seed]);
  return <mesh geometry={geo} receiveShadow><meshStandardMaterial vertexColors flatShading roughness={1} emissive="#3a3a38" emissiveIntensity={0.5} /></mesh>;
});

const rockGeo = new THREE.IcosahedronGeometry(1, 0);
const Scatter: React.FC<{ n: number; seed: string; rMin: number; rMax: number; sMin: number; sMax: number; pow: number; color: string; flat?: number; avoid?: [number, number, number][] }> = memo(
  ({ n, seed, rMin, rMax, sMin, sMax, pow, color, flat = 0.6, avoid = [] }) => {
    const im = useMemo(() => {
      const m = new THREE.InstancedMesh(rockGeo, flatMat(color), n), M = new THREE.Matrix4(), c = new THREE.Color();
      let k = 0;
      for (let i = 0; k < n && i < n * 3; i++) {
        const a = random(`${seed}a${i}`) * PI * 2, r = rMin + Math.sqrt(random(`${seed}r${i}`)) * (rMax - rMin), x = Math.cos(a) * r, z = Math.sin(a) * r;
        if (avoid.some(([ax, az, ar]) => Math.hypot(x - ax, z - az) < ar)) continue;
        const s = sMin + random(`${seed}s${i}`) ** pow * (sMax - sMin);
        M.compose(new THREE.Vector3(x, s * flat * 0.35, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(random(`${seed}x${i}`) * 3, random(`${seed}y${i}`) * 6, 0)), new THREE.Vector3(s * (0.8 + random(`${seed}w${i}`) * 0.6), s * flat, s));
        m.setMatrixAt(k, M); m.setColorAt(k, c.set(color).multiplyScalar(0.75 + random(`${seed}c${i}`) * 0.4)); k++;
      }
      m.count = k; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; return m;
    }, [n, seed, rMin, rMax, sMin, sMax, pow, color, flat, avoid]);
    return <primitive object={im} />;
  },
);

/** Small crater decal on the flat pad: dark floor, raised lighter rim, ejecta blocks. */
const PadCrater: React.FC<{ x: number; z: number; r: number; i: number }> = ({ x, z, r, i }) => (
  <group position={[x, 0.02, z]}>
    <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow><circleGeometry args={[r, 12]} /><meshStandardMaterial color="#5c5b58" flatShading roughness={1} /></mesh>
    <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.016, 0]} receiveShadow><circleGeometry args={[r * 0.55, 10]} /><meshStandardMaterial color="#4c4b49" flatShading roughness={1} /></mesh>
    <mesh rotation={[PI / 2, 0, 0]} scale={[1, 1, 0.45]} castShadow receiveShadow><torusGeometry args={[r, r * 0.16, 4, 14]} /><meshStandardMaterial color="#9a9996" flatShading roughness={1} /></mesh>
    {Array.from({ length: 6 }, (_, k) => { const a = random(`pe${i}${k}`) * PI * 2, d = r * (1.35 + random(`pd${i}${k}`) * 0.6), s = r * (0.05 + random(`ps${i}${k}`) * 0.06);
      return <mesh key={k} position={[Math.cos(a) * d, s * 0.3, Math.sin(a) * d]} rotation={[k, a, 0]} scale={[s, s * 0.6, s]} castShadow material={flatMat("#8a8987")}><icosahedronGeometry args={[1, 0]} /></mesh>; })}
  </group>
);
const PAD_CRATERS = Array.from({ length: 16 }, (_, i) => {
  const a = random(`pca${i}`) * PI * 2, d = 12 + random(`pcd${i}`) * 42;
  return { x: Math.cos(a) * d, z: Math.sin(a) * d, r: 0.8 + random(`pcr${i}`) ** 2 * 4 };
}).filter((c) => Math.hypot(c.x - 16, c.z + 26) > 8 && Math.hypot(c.x + 14, c.z + 34) > 6 && Math.hypot(c.x + 22, c.z + 12) > 6);

/** Rover wheel tracks: two treaded lines along a path of points. */
const Tracks: React.FC<{ pts: [number, number][]; gauge?: number }> = memo(({ pts, gauge = 1.7 }) => {
  const im = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0.035, z))), L = curve.getLength(), n = Math.floor(L / 0.3);
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.012, 0.22), flatMat("#565552"), n * 2), M = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      const t = i / n, p = curve.getPointAt(t), tg = curve.getTangentAt(t), side = new THREE.Vector3(-tg.z, 0, tg.x).normalize(), yaw = Math.atan2(tg.x, tg.z);
      [-1, 1].forEach((s, k) => { M.compose(p.clone().addScaledVector(side, s * gauge / 2), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)), new THREE.Vector3(1, 1, 1)); m.setMatrixAt(i * 2 + k, M); });
    }
    m.receiveShadow = true; m.frustumCulled = false; return m;
  }, [pts, gauge]);
  return <primitive object={im} />;
});

/** Boot prints: alternating left/right ovals along a path. */
const Prints: React.FC<{ pts: [number, number][] }> = memo(({ pts }) => {
  const im = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0.034, z))), L = curve.getLength(), n = Math.floor(L / 0.7);
    const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13, 0.13, 0.01, 8), flatMat("#4f4e4b"), n), M = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      const t = i / n, p = curve.getPointAt(t), tg = curve.getTangentAt(t), side = new THREE.Vector3(-tg.z, 0, tg.x).normalize(), s = i % 2 ? 1 : -1;
      M.compose(p.clone().addScaledVector(side, s * 0.16), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.atan2(tg.x, tg.z), 0)), new THREE.Vector3(1, 1, 2.2)); m.setMatrixAt(i, M);
    }
    m.receiveShadow = true; m.frustumCulled = false; return m;
  }, [pts]);
  return <primitive object={im} />;
});

/** Original surface science station: gold-foil core box, solar wings, high-gain dish, mast with sensors, cabled probes. */
const ScienceStation: React.FC<{ p: V3; yaw?: number }> = memo(({ p, yaw = 0 }) => {
  const tag = texMat(signTex("SEIS-1", { bg: "#f4efe6", fg: "#1d3557", border: "#1d3557", w: 256, h: 96 }), "seisTag");
  const gold = new THREE.MeshStandardMaterial({ color: "#d8a83c", metalness: 0.5, roughness: 0.45, flatShading: true });
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      {[[-0.5, -0.4], [0.5, -0.4], [-0.5, 0.4], [0.5, 0.4]].map(([x, z], i) => <Box key={i} p={[x, 0.2, z]} s={[0.06, 0.4, 0.06]} c="#9aa1a8" />)}
      <mesh position={[0, 0.7, 0]} material={gold} castShadow receiveShadow><boxGeometry args={[1.3, 0.6, 1.0]} /></mesh>
      <Box p={[0, 1.02, 0]} s={[1.34, 0.04, 1.04]} c="#e9e9e4" />
      <mesh position={[0, 0.72, 0.505]} material={tag}><boxGeometry args={[0.6, 0.22, 0.01]} /></mesh>
      {[-1, 1].map((s) => <group key={s} position={[s * 1.55, 0.95, 0]} rotation={[0, 0, s * 0.12]}>
        <Box p={[0, 0, 0]} s={[1.7, 0.04, 0.9]} c="#1d3557" />
        {[-0.42, 0, 0.42].map((x) => <Box key={x} p={[x, 0.025, 0]} s={[0.02, 0.01, 0.9]} c="#8d969e" shadow={false} />)}
      </group>)}
      <Cyl p={[0.35, 1.35, -0.2]} r={0.04} h={0.7} c="#c9ced4" seg={6} />
      <group position={[0.35, 1.75, -0.2]} rotation={[-0.7, 0.6, 0]}><Cyl p={[0, 0, 0]} r={0.38} r2={0.05} h={0.12} c="#f4f4ef" seg={12} /></group>
      <Cyl p={[-0.4, 1.6, 0.25]} r={0.03} h={1.2} c="#c9ced4" seg={6} />
      <Box p={[-0.4, 2.2, 0.25]} s={[0.16, 0.12, 0.16]} c="#e0483f" /><Box p={[-0.4, 2.05, 0.25]} s={[0.4, 0.03, 0.03]} c="#c9ced4" />
      {/* cabled probes laid on the ground */}
      {[[2.6, 1.4], [-1.8, 2.4], [0.6, -2.8]].map(([x, z], i) => <group key={i}>
        <Cyl p={[x, 0.12, z]} r={0.18} h={0.24} c={i === 0 ? "#d8a83c" : "#e9e9e4"} seg={10} />
        <mesh position={[x / 2, 0.03, z / 2]} rotation={[0, Math.atan2(x, z), 0]}><boxGeometry args={[0.025, 0.025, Math.hypot(x, z)]} /><meshStandardMaterial color="#f2992e" /></mesh>
      </group>)}
    </group>
  );
});

/** Everything static on and around the pad. Lander (16,-26), rover (-14,-34) and flag (8,-14) stay where Worlds puts them. */
export const MoonDetail: React.FC = memo(() => (
  <group>
    <MoonHorizon />
    {PAD_CRATERS.map((c, i) => <PadCrater key={i} {...c} i={i} />)}
    <Scatter n={170} seed="mrk" rMin={9} rMax={57} sMin={0.08} sMax={0.9} pow={3} color="#8a8986" avoid={[[16, -26, 5], [-14, -34, 4], [8, -14, 1.5], [-22, -12, 4]]} />
    <Scatter n={1400} seed="mpb" rMin={2} rMax={58} sMin={0.02} sMax={0.09} pow={2} color="#7d7c79" flat={0.5} />
    <Scatter n={260} seed="mfr" rMin={60} rMax={420} sMin={0.4} sMax={5} pow={3.5} color="#858481" />
    <Tracks pts={[[-14, -34], [-9, -28], [-3, -25], [4, -27], [9, -34], [6, -43], [-4, -46], [-13, -40], [-14, -34]]} />
    <Tracks pts={[[-14, -34], [-20, -27], [-24, -18], [-23, -10], [-18, -4], [-10, -2], [-2, -6]]} />
    <Prints pts={[[14.5, -24], [12, -20], [9, -15.5], [6, -12], [2, -10], [-3, -9], [-8, -10], [-14, -11], [-20, -11.5]]} />
    <Prints pts={[[-20, -13], [-15, -15], [-9, -17], [-3, -19], [4, -21], [12, -24], [15, -25.5]]} />
    <ScienceStation p={[-22, 0.02, -12]} yaw={0.5} />
  </group>
));

/** A small orbiter crossing the star field (catches the sun: tiny bright box with panels). */
export const Orbiter: React.FC<{ vt: number }> = ({ vt }) => {
  const a = -0.9 + ((vt * 0.012) % 1.8);
  return (
    <group position={[Math.cos(a) * 2600, 1400 + Math.sin(a * 2) * 120, -Math.sin(a + 1.2) * 2600 - 800]} rotation={[0, a, 0.3]} scale={9}>
      <mesh><boxGeometry args={[1, 1, 1.4]} /><meshBasicMaterial color="#f4f0e6" fog={false} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 1.8, 0, 0]}><boxGeometry args={[2.2, 0.05, 0.9]} /><meshBasicMaterial color="#5b7fb8" fog={false} /></mesh>)}
    </group>
  );
};
