// FLAT PRIMITIVE KIT (engine v3): every prop, vehicle, tree, rock and landmark is built in code from
// a few faceted primitives with flat colours. THE RULE (see brand/STYLE_GUIDE.md):
//   - shapes: boxes, cylinders/cones with <= 8 sides, icosahedra detail 0. NO smooth spheres, no GLB meshes, no textures.
//   - material: one `flatMat` (flat-shaded, roughness 1, metalness 0). Only lamp lenses / headlights use `glow`.
//   - colour: from `PAL` only (saturated, 5 lightness bands). Windows are plain dark-blue boxes.
//   - every mesh casts and receives shadows; nothing gets bevels, grilles, hubcaps or baked relief.
// A prim is built at its natural size with the base on y = 0 and centred on x/z; <Model> scales it uniformly to `height`.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";

export const PAL = {
  red: "#e0483f", orange: "#f2992e", yellow: "#f4d35e", green: "#3f9a3a", leaf: "#58b04a", teal: "#2f9c8e", blue: "#3b7fd4",
  navy: "#2b4570", purple: "#8e6cc9", white: "#eef2f6", grey: "#9aa7b4", dark: "#3d4756", black: "#1f2630", brown: "#8a5a3a", tan: "#c98a5e",
  sand: "#d9c29a", glass: "#5ea3d8", concrete: "#b8c0c8", sandstone: "#c0603a", marble: "#e9e1d4", steel: "#7c8ea0",
} as const;

/** Look switches shared by every flatMat (engine v4.7). `jitter` = how much each block-sized patch of a surface varies in
 *  lightness (0.05 = +/-5%), so walls, roofs and floors stop looking like one flat repeated colour (idea from
 *  brand/INSPIRATION_LEMO_OPUSCAR.md). Patches are `cell` units wide in the mesh's OWN (object) space, so moving props keep
 *  their pattern and every frame is deterministic. Set per scene with <PostFX jitter={..}/>; published videos pin 0. */
export const FLAT_LOOK = { jitter: { value: 0.05 }, cell: { value: 0.6 } };
/** Add the block-patch lightness variation to any MeshStandardMaterial. `cell` = patch size in object units
 *  (default 0.6 for props; ~3 for building walls = about one floor). Off everywhere when FLAT_LOOK.jitter is 0. */
export const withJitter = <M extends THREE.MeshStandardMaterial>(m: M, cell?: number): M => {
  const cellU = cell === undefined ? FLAT_LOOK.cell : { value: cell };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uJitter = FLAT_LOOK.jitter; sh.uniforms.uJitCell = cellU;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vObjP;\nvarying vec3 vObjN;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvObjP = position; vObjN = normal;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vObjP;\nvarying vec3 vObjN;\nuniform float uJitter;\nuniform float uJitCell;")
      .replace("#include <color_fragment>", `#include <color_fragment>
        if (uJitter > 0.0) {
          vec3 cellId = floor((vObjP - normalize(vObjN) * 0.002) / uJitCell); // nudge inward so faces on a cell edge don't speckle
          float h = fract(sin(dot(cellId, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
          diffuseColor.rgb *= 1.0 + uJitter * (h * 2.0 - 1.0);
        }`);
  };
  m.customProgramCacheKey = () => "flat-jitter-v1";
  return m;
};
const matCache = new Map<string, THREE.MeshStandardMaterial>();
/** The one flat material. Cached per colour so thousands of meshes share it. */
export const flatMat = (c: string) => {
  if (!matCache.has(c)) matCache.set(c, withJitter(new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 1, metalness: 0 })));
  return matCache.get(c)!;
};

/**
 * Engine v5.4 Surface Material Tiers: keeps 100% pure flat-shaded blocky DNA & vibrant poppy colours,
 * while giving vehicles, glass, asphalt, metal and foliage realistic light catchlights instead of uniform chalk.
 */
export type SurfaceKind = "matte" | "asphalt" | "paint" | "glass" | "metal" | "foliage" | "litWindow";
const SURFACE_SPEC: Record<SurfaceKind, { roughness: number; metalness: number; cell?: number; emissiveBoost?: number }> = {
  matte:     { roughness: 0.88, metalness: 0.0,  cell: 0.8 },
  asphalt:   { roughness: 0.62, metalness: 0.04, cell: 1.6 },
  paint:     { roughness: 0.34, metalness: 0.14, cell: 0.6 },
  glass:     { roughness: 0.14, metalness: 0.25, cell: 1.2 },
  metal:     { roughness: 0.30, metalness: 0.62, cell: 0.5 },
  foliage:   { roughness: 0.76, metalness: 0.0,  cell: 0.5 },
  litWindow: { roughness: 0.22, metalness: 0.08, emissiveBoost: 0.24 },
};
const surfCache = new Map<string, THREE.MeshStandardMaterial>();
export const surfaceMat = (c: string, kind: SurfaceKind = "matte", emissiveIntensity?: number): THREE.MeshStandardMaterial => {
  const ei = emissiveIntensity ?? SURFACE_SPEC[kind].emissiveBoost ?? 0;
  const key = `${kind}|${c}|${ei.toFixed(2)}`;
  if (!surfCache.has(key)) {
    const sp = SURFACE_SPEC[kind];
    const m = new THREE.MeshStandardMaterial({
      color: c,
      flatShading: true,
      roughness: sp.roughness,
      metalness: sp.metalness,
      ...(ei > 0 ? { emissive: new THREE.Color(c), emissiveIntensity: ei } : {}),
    });
    surfCache.set(key, sp.cell ? withJitter(m, sp.cell) : m);
  }
  return surfCache.get(key)!;
};
const glowMat = new THREE.MeshBasicMaterial({ color: "#fff1b8" });
const NO_SHADOW = new Set<THREE.Material>();

type V3 = [number, number, number];
const Box: React.FC<{ p: V3; s: V3; c: string; r?: V3; glow?: boolean }> = ({ p, s, c, r, glow }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow material={glow ? glowMat : flatMat(c)}><boxGeometry args={s} /></mesh>
);
const Cyl: React.FC<{ p: V3; r: number; r2?: number; h: number; c: string; seg?: number; rot?: V3 }> = ({ p, r, r2, h, c, seg = 8, rot }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow material={flatMat(c)}><cylinderGeometry args={[r2 ?? r, r, h, seg]} /></mesh>
);
const Cone: React.FC<{ p: V3; r: number; h: number; c: string; seg?: number }> = ({ p, r, h, c, seg = 7 }) => (
  <mesh position={p} castShadow receiveShadow material={flatMat(c)}><coneGeometry args={[r, h, seg]} /></mesh>
);
const Ico: React.FC<{ p: V3; r: number; c: string; s?: V3 }> = ({ p, r, c, s = [1, 1, 1] }) => (
  <mesh position={p} scale={s} castShadow receiveShadow material={flatMat(c)}><icosahedronGeometry args={[r, 0]} /></mesh>
);
void NO_SHADOW;

export type PrimProps = { tint?: string; seed?: number };
export type Prim = React.FC<PrimProps>;

// ---------- vehicles: long axis x, front +x, roof top = natural height ----------
type CarSpec = { L: number; W: number; H: number; body: number; cabX: number; cabL: number; cabH: number; color: string; pickup?: boolean };
const CARS: Record<string, CarSpec> = {
  bmw: { L: 4.6, W: 1.8, H: 1.4, body: 0.7, cabX: -0.25, cabL: 2.5, cabH: 0.7, color: PAL.grey },
  saratoga: { L: 5.2, W: 1.9, H: 1.5, body: 0.78, cabX: -0.1, cabL: 2.8, cabH: 0.72, color: PAL.tan },
  sports: { L: 4.3, W: 1.9, H: 1.2, body: 0.6, cabX: -0.2, cabL: 1.9, cabH: 0.6, color: PAL.orange },
  pickup: { L: 5.4, W: 2.0, H: 1.8, body: 1.0, cabX: 0.7, cabL: 1.9, cabH: 0.8, color: PAL.blue, pickup: true },
};
const carOf = (k: string): Prim => ({ tint }) => {
  const q = CARS[k], col = tint ?? q.color, wr = 0.36, bodyTop = q.H - q.cabH, bodyH = bodyTop - 0.22;
  return (
    <group>
      <Box p={[0, 0.22 + bodyH / 2, 0]} s={[q.L, bodyH, q.W]} c={col} />
      <Box p={[q.cabX, bodyTop + (q.cabH - 0.08) / 2, 0]} s={[q.cabL, q.cabH - 0.08, q.W - 0.2]} c={PAL.glass} />
      <Box p={[q.cabX, q.H - 0.04, 0]} s={[q.cabL, 0.08, q.W - 0.2]} c={col} />
      {q.pickup && <Box p={[-1.35, bodyTop + 0.05, 0]} s={[2.0, 0.1, q.W - 0.1]} c={PAL.dark} />}
      {[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z], i) => <Cyl key={i} p={[x * (q.L / 2 - 0.9), wr, z * (q.W / 2 - 0.05)]} r={wr} h={0.3} c={PAL.black} seg={8} rot={[Math.PI / 2, 0, 0]} />)}
      {[0.6, -0.6].map((z) => <Box key={z} p={[q.L / 2 - 0.02, 0.22 + bodyH * 0.6, z]} s={[0.06, 0.18, 0.4]} c="#fff" glow />)}
    </group>
  );
};

const BusPrim: Prim = ({ tint }) => {
  const col = tint ?? PAL.red;
  return (
    <group>
      <Box p={[0, 1.7, 0]} s={[11, 2.7, 2.5]} c={col} />
      <Box p={[0, 2.4, 0]} s={[10.4, 0.9, 2.56]} c={PAL.glass} />
      <Box p={[0, 3.1, 0]} s={[11, 0.2, 2.5]} c={col} />
      {[-3.6, 3.6].flatMap((x) => [-1.2, 1.2].map((z) => <Cyl key={`${x}${z}`} p={[x, 0.5, z]} r={0.5} h={0.35} c={PAL.black} rot={[Math.PI / 2, 0, 0]} />))}
    </group>
  );
};

// ---------- street furniture ----------
const Trashcan: Prim = ({ tint }) => ( // wheelie bin
  <group>
    <Box p={[0, 0.48, 0]} s={[0.62, 0.9, 0.7]} c={tint ?? PAL.green} />
    <Box p={[0, 0.96, 0]} s={[0.7, 0.08, 0.78]} c={PAL.dark} />
    <Cyl p={[-0.1, 0.09, -0.42]} r={0.09} h={0.08} c={PAL.black} rot={[0, 0, Math.PI / 2]} />
    <Cyl p={[0.1, 0.09, -0.42]} r={0.09} h={0.08} c={PAL.black} rot={[0, 0, Math.PI / 2]} />
  </group>
);
const Hydrant: Prim = ({ tint }) => (
  <group>
    <Cyl p={[0, 0.35, 0]} r={0.14} h={0.7} c={tint ?? PAL.red} seg={6} />
    <Cone p={[0, 0.76, 0]} r={0.15} h={0.12} c={tint ?? PAL.red} seg={6} />
    <Box p={[0, 0.5, 0]} s={[0.4, 0.1, 0.1]} c={tint ?? PAL.red} />
  </group>
);
const lampOf = (double: boolean): Prim => ({ tint }) => (
  <group>
    <Cyl p={[0, 2.9, 0]} r={0.07} r2={0.1} h={5.8} c={tint ?? PAL.dark} seg={6} />
    <Box p={[0.55, 5.85, 0]} s={[1.3, 0.1, 0.12]} c={tint ?? PAL.dark} />
    <Box p={[1.15, 5.76, 0]} s={[0.5, 0.12, 0.3]} c="#fff" glow />
    {double && <><Box p={[-0.55, 5.85, 0]} s={[1.3, 0.1, 0.12]} c={tint ?? PAL.dark} /><Box p={[-1.15, 5.76, 0]} s={[0.5, 0.12, 0.3]} c="#fff" glow /></>}
    <Cyl p={[0, 0.2, 0]} r={0.22} r2={0.16} h={0.4} c={tint ?? PAL.dark} seg={6} />
  </group>
);
const Bench: Prim = ({ tint }) => (
  <group>
    <Box p={[0, 0.45, 0]} s={[1.8, 0.1, 0.5]} c={tint ?? PAL.tan} />
    <Box p={[0, 0.8, -0.22]} s={[1.8, 0.4, 0.08]} c={tint ?? PAL.tan} />
    {[-0.8, 0.8].map((x) => <Box key={x} p={[x, 0.22, 0]} s={[0.1, 0.44, 0.45]} c={PAL.dark} />)}
  </group>
);
const BusStop: Prim = ({ tint }) => (
  <group>
    <Box p={[0, 2.7, 0]} s={[3.4, 0.12, 1.4]} c={tint ?? PAL.blue} />
    {[-1.6, 1.6].map((x) => <Box key={x} p={[x, 1.35, -0.6]} s={[0.1, 2.7, 0.1]} c={PAL.dark} />)}
    <Box p={[0, 1.35, -0.62]} s={[3.1, 2.2, 0.05]} c={PAL.glass} />
    <Box p={[2, 1.2, 0.2]} s={[0.1, 2.4, 0.1]} c={PAL.dark} /><Box p={[2, 2.3, 0.2]} s={[0.1, 0.5, 0.5]} c={PAL.yellow} />
  </group>
);

// ---------- trees ----------
const pineOf = (cones: number): Prim => ({ tint }) => {
  const col = tint ?? PAL.green; const H = 9;
  return (
    <group>
      <Cyl p={[0, 0.9, 0]} r={0.28} r2={0.36} h={1.8} c={PAL.brown} seg={6} />
      {Array.from({ length: cones }, (_, i) => { const k = i / cones, h = (H - 1.4) / cones * 1.5; return <Cone key={i} p={[0, 1.4 + k * (H - 1.4) * 0.85 + h / 2, 0]} r={3.1 * (1 - k * 0.75)} h={h} c={col} seg={7} />; })}
    </group>
  );
};
const roundTree = (crowns: number, trunk: string, h: number): Prim => ({ tint, seed = 1 }) => {
  const col = tint ?? PAL.leaf;
  return (
    <group>
      <Cyl p={[0, h * 0.28, 0]} r={0.22} r2={0.32} h={h * 0.56} c={trunk} seg={6} />
      {Array.from({ length: crowns }, (_, i) => { const a = (i / crowns) * 6.28 + seed, d = crowns > 1 ? 1.2 : 0; return <Ico key={i} p={[Math.cos(a) * d, h * 0.68 + i * 0.5, Math.sin(a) * d]} r={2.4 - i * 0.2} c={col} s={[1, 0.95, 1]} />; })}
    </group>
  );
};
const Coconut: Prim = ({ tint }) => {
  const col = tint ?? PAL.leaf;
  return (
    <group>
      <Cyl p={[0.2, 4, 0]} r={0.22} r2={0.34} h={8} c={PAL.tan} seg={6} rot={[0, 0, -0.05]} />
      {Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * 6.28; return <Box key={i} p={[0.4 + Math.cos(a) * 1.6, 8.3 - 0.3, Math.sin(a) * 1.6]} s={[3.4, 0.12, 0.9]} c={col} r={[0, -a, -0.35]} />; })}
    </group>
  );
};

// ---------- rocks ----------
const rockOf = (k: number): Prim => ({ tint }) => (
  <group>
    <Ico p={[0, 0.42, 0]} r={0.55} c={tint ?? PAL.grey} s={[1.1 + (k % 3) * 0.1, 0.78 + (k % 2) * 0.12, 0.9 + ((k + 1) % 3) * 0.1]} />
    <Ico p={[0.4 * ((k % 2) * 2 - 1), 0.18, 0.2]} r={0.28} c={tint ?? PAL.grey} />
  </group>
);

// ---------- generic building (for any old building name) ----------
const buildingOf = (w: number, color: string): Prim => ({ tint }) => (
  <group>
    <Box p={[0, 0.5, 0]} s={[w, 1, w]} c={tint ?? color} />
    <Box p={[0, 1.02, 0]} s={[w * 1.04, 0.04, w * 1.04]} c={PAL.concrete} />
    {[-1, 1].map((sx) => <Box key={sx} p={[sx * w * 0.5, 0.5, 0]} s={[0.01, 0.9, w * 0.7]} c={PAL.navy} />)}
  </group>
);

// ---------- landmarks (flat, recognisable silhouettes; natural height = real height, top pad = landing surface) ----------
const Qutub: Prim = ({ tint }) => {
  const st = [{ h: 29.5, r0: 7.4, r1: 5.9, c: tint ?? PAL.sandstone }, { h: 15.5, r0: 5.5, r1: 4.6, c: tint ?? PAL.sandstone }, { h: 11.5, r0: 4.3, r1: 3.7, c: tint ?? PAL.sandstone }, { h: 8.5, r0: 3.5, r1: 3.1, c: PAL.marble }, { h: 7.5, r0: 2.9, r1: 2.5, c: tint ?? PAL.sandstone }];
  let y = 0;
  return (
    <group>
      {st.map((s, i) => { const y0 = y; y += s.h; return (
        <group key={i}>
          <Cyl p={[0, y0 + s.h / 2, 0]} r={s.r0} r2={s.r1} h={s.h} c={s.c} seg={8} />
          <Cyl p={[0, y0 + s.h - 0.4, 0]} r={s.r1 + 0.4} r2={s.r1 + 1.1} h={0.8} c={PAL.brown} seg={8} />
        </group>); })}
      <Cyl p={[0, y + 0.25, 0]} r={1.4} r2={1.9} h={0.5} c={PAL.marble} seg={8} />
    </group>
  );
};
const Eiffel: Prim = ({ tint }) => {
  const col = tint ?? PAL.brown;
  return (
    <group>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => {
        const a = new THREE.Vector3(sx * 62, 0, sz * 62), b = new THREE.Vector3(sx * 6, 270, sz * 6);
        const mid = a.clone().add(b).multiplyScalar(0.5), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
        return <mesh key={`${sx}${sz}`} position={mid.toArray()} quaternion={q} castShadow receiveShadow material={flatMat(col)}><cylinderGeometry args={[3.2, 9, a.distanceTo(b), 4]} /></mesh>;
      })}
      {[[57, 60, 6], [115, 38, 5]].map(([y, w, h], i) => <Box key={i} p={[0, y, 0]} s={[w, h, w]} c={col} />)}
      <Box p={[0, 276, 0]} s={[12, 4, 12]} c={col} />
      <Cyl p={[0, 160, 0]} r={20} r2={7} h={120} c={col} seg={4} />
      <Cyl p={[0, 303, 0]} r={3} r2={0.6} h={54} c={col} seg={6} />
    </group>
  );
};
const burjOf = (pad: boolean): Prim => ({ tint }) => {
  // Y-plan stepped tower: wide base tapering in 12 setbacks to a slim shaft, then a thin spire ending in a small pad.
  const col = tint ?? PAL.steel, N = 12, TH = 50;
  return (
    <group>
      {Array.from({ length: N }, (_, i) => { const w = 54 * Math.pow(0.84, i), y0 = i * TH; return [0, 1, 2].map((k) => (
        <Box key={`${i}${k}`} p={[0, y0 + TH / 2, 0]} s={[w * 0.4, TH, w]} c={i % 2 ? col : PAL.glass} r={[0, (k * Math.PI * 2) / 3, 0]} />)); })}
      <Cyl p={[0, N * TH + (826 - N * TH) / 2, 0]} r={4} r2={1.2} h={826 - N * TH} c={PAL.concrete} seg={6} />
      {pad && <Cyl p={[0, 827, 0]} r={5} h={2} c={PAL.concrete} seg={8} />}
    </group>
  );
};

const SignPost: Prim = ({ tint }) => (
  <group>
    <Cyl p={[0, 1.1, 0]} r={0.04} h={2.2} c={PAL.dark} seg={6} />
    <Cyl p={[0, 2.2, 0.06]} r={0.32} h={0.05} c={tint ?? PAL.red} seg={8} rot={[Math.PI / 2, 0, 0]} />
  </group>
);
const Mailbox: Prim = ({ tint }) => (
  <group>
    <Box p={[0, 0.5, 0]} s={[0.1, 1, 0.1]} c={PAL.dark} />
    <Box p={[0, 1.1, 0]} s={[0.4, 0.3, 0.55]} c={tint ?? PAL.blue} />
  </group>
);
const WaterTank: Prim = ({ tint }) => (
  <group>
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => <Box key={i} p={[x * 1.2, 1.2, z * 1.2]} s={[0.2, 2.4, 0.2]} c={PAL.dark} />)}
    <Cyl p={[0, 3.4, 0]} r={1.8} h={2} c={tint ?? PAL.tan} seg={8} />
    <Cone p={[0, 4.9, 0]} r={1.9} h={1} c={PAL.dark} seg={8} />
  </group>
);
const Vent: Prim = ({ tint }) => (
  <group>
    <Box p={[0, 0.5, 0]} s={[2.2, 1, 1.6]} c={tint ?? PAL.grey} />
    <Cyl p={[-0.5, 1.1, 0]} r={0.45} h={0.2} c={PAL.dark} seg={8} /><Cyl p={[0.5, 1.1, 0]} r={0.45} h={0.2} c={PAL.dark} seg={8} />
  </group>
);
const Solar: Prim = ({ tint }) => (
  <group>
    <Box p={[0, 0.6, 0]} s={[3, 0.1, 1.6]} c={tint ?? PAL.navy} r={[-0.5, 0, 0]} />
    <Box p={[0, 0.3, 0.6]} s={[0.15, 0.6, 0.15]} c={PAL.dark} /><Box p={[0, 0.15, -0.5]} s={[0.15, 0.3, 0.15]} c={PAL.dark} />
  </group>
);
const Flag: Prim = ({ tint }) => (
  <group>
    <Cyl p={[0, 1.2, 0]} r={0.03} h={2.4} c={PAL.white} seg={6} />
    <Box p={[0.5, 2.0, 0]} s={[1, 0.6, 0.03]} c={tint ?? PAL.orange} />
  </group>
);
const Lander: Prim = ({ tint }) => (
  <group>
    <Box p={[0, 2.2, 0]} s={[2.6, 1.8, 2.6]} c={tint ?? PAL.concrete} />
    <Cyl p={[0, 3.5, 0]} r={1.1} h={0.8} c={PAL.yellow} seg={8} />
    <Box p={[0, 1.2, 1.35]} s={[1, 0.15, 0.4]} c={PAL.dark} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => <Box key={i} p={[x * 1.7, 0.9, z * 1.7]} s={[0.12, 1.9, 0.12]} c={PAL.steel} r={[z * 0.35, 0, -x * 0.35]} />)}
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => <Cyl key={i} p={[x * 2.2, 0.05, z * 2.2]} r={0.4} h={0.1} c={PAL.steel} seg={8} />)}
  </group>
);
const Rover: Prim = ({ tint }) => (
  <group>
    <Box p={[0, 0.8, 0]} s={[2.4, 0.5, 1.4]} c={tint ?? PAL.white} />
    <Box p={[0.5, 1.4, 0]} s={[0.7, 0.7, 0.7]} c={PAL.glass} />
    <Cyl p={[-0.9, 2.0, 0]} r={0.6} r2={0.05} h={0.5} c={PAL.concrete} seg={8} rot={[0.6, 0, 0.3]} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => <Cyl key={i} p={[x * 0.9, 0.38, z * 0.85]} r={0.38} h={0.3} c={PAL.black} seg={8} rot={[Math.PI / 2, 0, 0]} />)}
  </group>
);

const Stool: Prim = ({ tint }) => <Cyl p={[0, 0.225, 0]} r={0.26} r2={0.3} h={0.45} c={tint ?? PAL.tan} seg={8} />;
const Planter: Prim = ({ tint }) => (
  <group>
    <Box p={[0, 0.425, 0]} s={[1.5, 0.85, 1.5]} c={tint ?? PAL.red} />
    <Box p={[0, 0.875, 0]} s={[1.4, 0.05, 1.4]} c={PAL.brown} />
    <Cone p={[0.5, 1.15, 0.4]} r={0.28} h={0.55} c={PAL.green} seg={5} />
  </group>
);

/** Pigeon from boxes only (same family as the cars). Faces +x. headTilt in radians. */
export const FlatPigeon: React.FC<{ position: V3; headTilt?: number; rotY?: number }> = ({ position, headTilt = 0, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]} scale={0.32}>
    <Box p={[0, 0.55, 0]} s={[1.0, 0.6, 0.65]} c={PAL.grey} />
    <Box p={[-0.7, 0.62, 0]} s={[0.55, 0.14, 0.4]} c={PAL.dark} r={[0, 0, 0.25]} />
    <Box p={[0.15, 0.62, 0.34]} s={[0.55, 0.35, 0.06]} c={PAL.steel} />
    <Box p={[0.15, 0.62, -0.34]} s={[0.55, 0.35, 0.06]} c={PAL.steel} />
    <group position={[0.5, 0.95, 0]} rotation={[0, 0, headTilt]}>
      <Box p={[0, 0, 0]} s={[0.36, 0.34, 0.34]} c={PAL.teal} />
      <Box p={[0.25, -0.03, 0]} s={[0.2, 0.08, 0.08]} c={PAL.yellow} />
      <Box p={[0.1, 0.06, 0.18]} s={[0.07, 0.07, 0.04]} c={PAL.orange} /><Box p={[0.1, 0.06, -0.18]} s={[0.07, 0.07, 0.04]} c={PAL.orange} />
    </group>
    {[0.14, -0.14].map((z) => <Box key={z} p={[0.1, 0.12, z]} s={[0.06, 0.24, 0.06]} c={PAL.red} />)}
  </group>
);

export const PRIMS: Record<string, Prim> = {
  pine: pineOf(3), pine2: pineOf(4), coconut: Coconut, leaf: roundTree(2, PAL.brown, 7), birch: roundTree(1, PAL.white, 8), birch2: roundTree(3, PAL.white, 8),
  bmw: carOf("bmw"), saratoga: carOf("saratoga"), pickup: carOf("pickup"), sports: carOf("sports"), bus: BusPrim,
  lamp: lampOf(false), lamp2: lampOf(true), bench: Bench, hydrant: Hydrant, trashcan: Trashcan, busStop: BusStop,
  stool: Stool, planter: Planter, signPost: SignPost, mailbox: Mailbox, waterTank: WaterTank, vent: Vent, solar: Solar, flag: Flag, lander: Lander, rover: Rover,
  rockA: rockOf(0), rockB: rockOf(1), rockC: rockOf(2), rockD: rockOf(3), rockE: rockOf(4),
  qutub: Qutub, eiffel: Eiffel, burj: burjOf(true), burjOpen: burjOf(false),
  asianTower: buildingOf(0.45, PAL.teal), nyB1: buildingOf(0.5, PAL.sandstone), nyB2: buildingOf(0.5, PAL.tan), nyB3: buildingOf(0.45, PAL.grey), nyB4: buildingOf(0.55, PAL.blue), nightA: buildingOf(0.4, PAL.navy),
};
