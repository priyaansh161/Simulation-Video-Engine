// MUMBAI STREET KIT (engine v4.8, moved from video 05 so every video can use it; owner rule 2026-12-03: low-poly is NOT low-effort).
// Native metres, same frame as Tapri.tsx. Everything static is React.memo'd so it renders once; only transforms move.
// Contents: sky dome + clouds (camera space), city that never ends (shop rows, balconies, towers, rail corridor),
// detailed Mumbai local, red city bus, autos with yellow plates, scooters, walkers, crows, steam, dust motes.
import React, { memo, useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { flatMat, PAL, PRIMS } from "../three/Flat";
import { FlatBuilding } from "../three/FlatBuildings";
import { BlockyPerson, type PersonLook } from "../three/BlockyPerson";
import { boardTex, labelTex, posterTex, shutterTex, signTex, stripeTex, texMat, tileTex, tiled, windowTex } from "../three/PixelTex";

export type V3 = [number, number, number];
const PI = Math.PI;

// ---------- primitives ----------
export const Box: React.FC<{ p: V3; s: V3; c: string; r?: V3; shadow?: boolean; m?: THREE.Material | THREE.Material[] }> = ({ p, s, c, r, shadow = true, m }) => (
  <mesh position={p} rotation={r} castShadow={shadow} receiveShadow material={m ?? flatMat(c)}><boxGeometry args={s} /></mesh>
);
export const Cyl: React.FC<{ p: V3; r: number; r2?: number; h: number; c: string; seg?: number; rot?: V3; mat?: THREE.Material; shadow?: boolean }> = ({ p, r, r2, h, c, seg = 8, rot, mat, shadow = true }) => (
  <mesh position={p} rotation={rot} castShadow={shadow} receiveShadow material={mat ?? flatMat(c)}><cylinderGeometry args={[r2 ?? r, r, h, seg]} /></mesh>
);
const Ico: React.FC<{ p: V3; r: number; c: string; s?: V3 }> = ({ p, r, c, s }) => (
  <mesh position={p} scale={s} castShadow receiveShadow material={flatMat(c)}><icosahedronGeometry args={[r, 0]} /></mesh>
);
/** Box face order: +x, -x, +y, -y, +z, -z. Puts `face` on one side, plain colour elsewhere. */
export function faced(c: string, face: THREE.Material, side: "+x" | "-x" | "+y" | "+z" | "-z", also?: "+x" | "-x" | "+y" | "+z" | "-z"): THREE.Material[] {
  const order = ["+x", "-x", "+y", "-y", "+z", "-z"];
  return order.map((o) => (o === side || o === also ? face : flatMat(c)));
}
const glow = (c: string) => { const k = `glow${c}`; if (!glowCache.has(k)) glowCache.set(k, new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); return glowCache.get(k)!; };
const glowCache = new Map<string, THREE.Material>();
const shade = (c: string, k: number) => `#${new THREE.Color(c).multiplyScalar(k).getHexString()}`;
const pick = <T,>(arr: readonly T[], seed: string) => arr[Math.floor(random(seed) * arr.length) % arr.length];

export const FOG = "#d6e4ea";

// =====================================================================================
// SKY (camera space, unscaled: the sky and clouds are "infinitely far", they never shrink)
// =====================================================================================
const skyMat = new THREE.ShaderMaterial({
  uniforms: {
    top: { value: new THREE.Color("#3f8fd6") }, mid: { value: new THREE.Color("#93c9ee") }, hor: { value: new THREE.Color(FOG) },
    sunDir: { value: new THREE.Vector3(-0.45, 1, 0.55).normalize() },
  },
  vertexShader: `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform vec3 top; uniform vec3 mid; uniform vec3 hor; uniform vec3 sunDir; varying vec3 vDir;
    void main(){
      vec3 d = normalize(vDir); float h = d.y;
      vec3 col = h < 0.0 ? hor : (h < 0.22 ? mix(hor, mid, smoothstep(0.0, 0.22, h)) : mix(mid, top, smoothstep(0.22, 0.95, h)));
      float s = max(dot(d, normalize(sunDir)), 0.0);
      col += vec3(1.0, 0.92, 0.74) * (smoothstep(0.99955, 0.99975, s) * 3.0 + pow(s, 28.0) * 0.22 + pow(s, 6.0) * 0.05);
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
});
const cloudTop = new THREE.MeshLambertMaterial({ color: "#ffffff", emissive: "#c9dbe8", emissiveIntensity: 0.35, flatShading: true, fog: false, depthTest: false, depthWrite: false });
const cloudBot = new THREE.MeshLambertMaterial({ color: "#e4ebf2", emissive: "#a9bccc", emissiveIntensity: 0.3, flatShading: true, fog: false, depthTest: false, depthWrite: false });
const CLOUDS = Array.from({ length: 18 }, (_, i) => {
  const az = (i / 18) * PI * 2 + random(`caz${i}`) * 0.3, el = 0.1 + Math.pow(random(`cel${i}`), 1.6) * 0.55;
  const parts = Array.from({ length: 5 + Math.floor(random(`cn${i}`) * 5) }, (_, k) => ({
    x: (random(`cx${i}${k}`) - 0.5) * 150, y: random(`cy${i}${k}`) * 14, z: (random(`cz${i}${k}`) - 0.5) * 60,
    w: 40 + random(`cw${i}${k}`) * 70, h: 12 + random(`ch${i}${k}`) * 16, d: 30 + random(`cd${i}${k}`) * 40,
  }));
  return { az, el, parts, size: 0.7 + random(`cs${i}`) * 0.6 };
});
/** Sky dome + low-poly clouds. Put it OUTSIDE the scaled world group. */
export const SkyAndClouds: React.FC<{ vt: number; at: V3 }> = ({ vt, at }) => (
  <group position={at}>
    <mesh material={skyMat} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[1500, 32, 16]} /></mesh>
    {CLOUDS.map((c, i) => {
      const az = c.az + vt * 0.0025, D = 1200, cx = Math.cos(az) * Math.cos(c.el) * D, cy = Math.sin(c.el) * D, cz = Math.sin(az) * Math.cos(c.el) * D;
      return (
        <group key={i} position={[cx, cy, cz]} rotation={[0, -az + PI / 2, 0]} scale={c.size}>
          {c.parts.map((q, k) => (
            <group key={k}>
              <mesh position={[q.x, q.y + q.h * 0.25, q.z]} material={cloudTop} renderOrder={-9} frustumCulled={false}><boxGeometry args={[q.w, q.h * 0.6, q.d]} /></mesh>
              <mesh position={[q.x, q.y - q.h * 0.2, q.z]} material={cloudBot} renderOrder={-9} frustumCulled={false}><boxGeometry args={[q.w * 0.92, q.h * 0.35, q.d * 0.9]} /></mesh>
            </group>
          ))}
        </group>
      );
    })}
  </group>
);

// =====================================================================================
// GROUND + STREET SURFACES (extends far past the fog, so the world never ends)
// =====================================================================================
const roadMat = texMat(tiled(tileTex("#4b5058", "road"), 400, 3), "roadMat");
const pathMat = texMat(tiled(tileTex("#c6b597", "path"), 2000, 18), "pathMat");
const farPathMat = texMat(tiled(tileTex("#bfb196", "fpath"), 2000, 3), "farPathMat");
const ballastMat = texMat(tiled(tileTex("#7c7368", "ballast"), 600, 4), "ballastMat");
const groundMat = texMat(tiled(tileTex("#a49883", "grnd"), 3000, 3000), "groundMat");

const Instanced: React.FC<{ geo: THREE.BufferGeometry; color: string; mats: THREE.Matrix4[]; shadow?: boolean }> = ({ geo, color, mats, shadow = true }) => {
  const im = useMemo(() => {
    const m = new THREE.InstancedMesh(geo, flatMat(color), mats.length);
    mats.forEach((x, i) => m.setMatrixAt(i, x)); m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; return m;
  }, [geo, color, mats, shadow]);
  return <primitive object={im} />;
};
const T = (x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, ry = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(sx, sy, sz));
const UNIT = new THREE.BoxGeometry(1, 1, 1);

export const Ground: React.FC<{ outerDisc?: boolean }> = memo(({ outerDisc = true }) => {
  const dashes = useMemo(() => Array.from({ length: 200 }, (_, i) => T(-300 + i * 3, -0.134, 6.6, 1.4, 0.01, 0.12)), []);
  const kerbA = useMemo(() => Array.from({ length: 600 }, (_, i) => T(-300 + i + 0.5, -0.07, 2.15, 0.98, 0.17, 0.3)), []);
  const zebra = useMemo(() => Array.from({ length: 9 }, (_, i) => T(-14, -0.133, 2.9 + i * 0.9, 3.2, 0.01, 0.45)), []);
  const sleepers = useMemo(() => [13, 16.3].flatMap((z) => Array.from({ length: 500 }, (_, i) => T(-150 + i * 0.6, -0.02, z, 0.22, 0.12, 2.5))), []);
  const posts = useMemo(() => Array.from({ length: 240 }, (_, i) => T(-120 + i, 1.25, 11.45, 0.05, 0.9, 0.05)), []);
  return (
    <group>
      {outerDisc && (
        <mesh position={[0, -0.2, 0]} material={groundMat} receiveShadow><cylinderGeometry args={[6000, 6000, 0.05, 48]} /></mesh>
      )}
      {/* footpath, both sides of the instanced near tiles, and the far footpath */}
      {/* sits BELOW the near tiles' grout base (-0.015): its huge, heavily repeated triangles turn to noise at mm scale */}
      <mesh position={[0, -0.045, -0.45]} material={pathMat} receiveShadow><boxGeometry args={[600, 0.05, 5.4]} /></mesh>
      <mesh position={[0, -0.03, 11.15]} material={farPathMat} receiveShadow><boxGeometry args={[600, 0.05, 0.9]} /></mesh>
      {/* road with lane dashes, painted kerb (black/yellow), zebra crossing */}
      <mesh position={[0, -0.16, 6.6]} material={roadMat} receiveShadow><boxGeometry args={[600, 0.05, 8.6]} /></mesh>
      <Instanced geo={UNIT} color={PAL.white} mats={dashes} shadow={false} />
      <Instanced geo={UNIT} color={PAL.white} mats={zebra} shadow={false} />
      <Instanced geo={UNIT} color="#f2c230" mats={kerbA.filter((_, i) => i % 2 === 0)} />
      <Instanced geo={UNIT} color="#24272c" mats={kerbA.filter((_, i) => i % 2 === 1)} />
      <Box p={[0, -0.07, 10.95]} s={[600, 0.17, 0.3]} c="#d8d2c4" />
      {/* rail corridor: low wall + iron railing, ballast, sleepers, rails, catenary masts + wires */}
      <Box p={[0, 0.4, 11.45]} s={[600, 0.8, 0.18]} c="#c9c1b2" />
      <Box p={[0, 1.7, 11.45]} s={[600, 0.05, 0.05]} c="#2b2f36" /><Box p={[0, 1.2, 11.45]} s={[600, 0.04, 0.04]} c="#2b2f36" />
      <Instanced geo={UNIT} color="#2b2f36" mats={posts} />
      <mesh position={[0, -0.09, 14.65]} material={ballastMat} receiveShadow><boxGeometry args={[600, 0.12, 6.2]} /></mesh>
      <Instanced geo={UNIT} color="#6a5a4c" mats={sleepers} />
      {[13, 16.3].flatMap((z) => [-0.75, 0.75].map((o) => <Box key={`${z}${o}`} p={[0, 0.08, z + o]} s={[600, 0.12, 0.08]} c="#8d96a0" />))}
      {Array.from({ length: 14 }, (_, i) => -195 + i * 30).map((x) => (
        <group key={x}>
          <Box p={[x, 4, 11.9]} s={[0.35, 8, 0.35]} c="#7c8ea0" /><Box p={[x, 4, 17.7]} s={[0.35, 8, 0.35]} c="#7c8ea0" />
          <Box p={[x, 7.6, 14.8]} s={[0.3, 0.4, 6.2]} c="#7c8ea0" />
          {[13, 16.3].map((z) => <Box key={z} p={[x, 6.9, z]} s={[0.08, 0.9, 0.08]} c="#5c6670" />)}
        </group>
      ))}
      {[13, 16.3].map((z) => <Box key={z} p={[0, 6.4, z]} s={[600, 0.03, 0.03]} c="#2b2f36" shadow={false} />)}
      {[13, 16.3].map((z) => <Box key={`m${z}`} p={[0, 7.3, z]} s={[600, 0.03, 0.03]} c="#2b2f36" shadow={false} />)}
      {/* far compound wall with painted ads */}
      <Box p={[0, 1.1, 18.4]} s={[600, 2.2, 0.3]} c="#d7cdb9" />
      {Array.from({ length: 16 }, (_, i) => -60 + i * 8).map((x, i) => (
        <mesh key={x} position={[x, 1.15, 18.24]} material={texMat(posterTex(pick(["CHAI TIME", "DIL SE", "SALE 50%", "BIG FILM", "VOTE", "TUITION", "YOGA", "CRICKET"], `ad${i}`), pick(["#e0483f", "#3b7fd4", "#f2992e", "#2f9c8e", "#8e6cc9"], `ada${i}`), pick(["#f4d35e", "#ffffff", "#58b04a"], `adb${i}`), `ad${i}`), `adm${i}`)}>
          <boxGeometry args={[2.6, 1.5, 0.02]} />
        </mesh>
      ))}
    </group>
  );
});

// =====================================================================================
// CITY ROWS: shop fronts with name boards, awnings, goods; balconies, AC units, clothes, water tanks
// =====================================================================================
type ShopKind = "kirana" | "medical" | "sweets" | "tailor" | "vada" | "xerox" | "mobile" | "hardware" | "juice" | "shutter";
const SHOPS: { name: string; hindi?: string; bg: string; fg: string; kind: ShopKind; awn: [string, string] }[] = [
  { name: "LAXMI KIRANA STORES", hindi: "लक्ष्मी किराना स्टोर्स", bg: "#e0483f", fg: "#fff7e0", kind: "kirana", awn: ["#e0483f", "#f4efe6"] },
  { name: "SAI MEDICAL & GENERAL", bg: "#1f8a4c", fg: "#ffffff", kind: "medical", awn: ["#1f8a4c", "#f4efe6"] },
  { name: "GUPTA SWEETS", hindi: "गुप्ता स्वीट्स", bg: "#f2992e", fg: "#5a1a0c", kind: "sweets", awn: ["#f2992e", "#fff3d6"] },
  { name: "ROYAL TAILORS", bg: "#2b4570", fg: "#f4d35e", kind: "tailor", awn: ["#2b4570", "#d6ecff"] },
  { name: "MUMBAI VADA PAV", hindi: "मुंबई वडा पाव", bg: "#f4d35e", fg: "#b3261e", kind: "vada", awn: ["#b3261e", "#f4d35e"] },
  { name: "SHREE XEROX & PRINT", bg: "#ffffff", fg: "#2b4570", kind: "xerox", awn: ["#3b7fd4", "#ffffff"] },
  { name: "STAR MOBILE REPAIR", bg: "#8e6cc9", fg: "#ffffff", kind: "mobile", awn: ["#8e6cc9", "#f7c6ec"] },
  { name: "NEW INDIA HARDWARE", bg: "#3b7fd4", fg: "#ffffff", kind: "hardware", awn: ["#3b7fd4", "#f4d35e"] },
  { name: "FRESH JUICE CENTRE", bg: "#58b04a", fg: "#fffbe8", kind: "juice", awn: ["#58b04a", "#f4d35e"] },
  { name: "AMAR CYCLE MART", bg: "#e9e1d4", fg: "#b3261e", kind: "shutter", awn: ["#b3261e", "#e9e1d4"] },
  { name: "JAI HIND STATIONERY", bg: "#2f9c8e", fg: "#ffffff", kind: "kirana", awn: ["#2f9c8e", "#f4efe6"] },
  { name: "PATEL BHEL HOUSE", hindi: "पटेल भेल हाउस", bg: "#b3261e", fg: "#f4d35e", kind: "vada", awn: ["#f4d35e", "#b3261e"] },
  { name: "KRISHNA FOOTWEAR", bg: "#1f2630", fg: "#f2992e", kind: "tailor", awn: ["#f2992e", "#1f2630"] },
  { name: "NAAZ BAKERY", hindi: "नाज़ बेकरी", bg: "#f7e7c6", fg: "#8a3b32", kind: "sweets", awn: ["#8a3b32", "#f7e7c6"] },
  { name: "OM FLOUR MILL", bg: "#d9c29a", fg: "#3d2a1a", kind: "shutter", awn: ["#6b4a35", "#d9c29a"] },
  { name: "CITY OPTICIANS", bg: "#0d4a8c", fg: "#ffffff", kind: "mobile", awn: ["#0d4a8c", "#d6ecff"] },
];
const GOODS = ["#e0483f", "#f4d35e", "#3b7fd4", "#58b04a", "#f2992e", "#8e6cc9", "#ffffff", "#2f9c8e", "#c98a5e"];

const Goods: React.FC<{ kind: ShopKind; w: number; seed: string }> = ({ kind, w, seed }) => {
  const iw = w - 0.8, n = Math.max(3, Math.floor(iw / 0.3));
  const shelves = (rows: number[], h = 0.22) => rows.flatMap((y) => Array.from({ length: n }, (_, i) => (
    <Box key={`${y}${i}`} p={[-iw / 2 + (i + 0.5) * (iw / n), y + h / 2, 0.12]} s={[iw / n - 0.04, h * (0.7 + random(`${seed}${y}${i}`) * 0.3), 0.18]} c={pick(GOODS, `${seed}g${y}${i}`)} />
  )));
  const boards = [0.75, 1.3, 1.85].map((y) => <Box key={`b${y}`} p={[0, y, 0.12]} s={[iw, 0.03, 0.3]} c="#7a5236" />);
  switch (kind) {
    case "kirana": return <>{boards}{shelves([0.78, 1.33, 1.88])}
      {[-0.6, -0.15, 0.3].map((x, i) => <Box key={x} p={[x * (w / 4), 0.35, 0.6]} s={[0.4, 0.5, 0.35]} c={["#e7d9b8", "#d6c49a", "#efe4c8"][i]} />)}</>;
    case "medical": return <>
      {boards}{shelves([0.78, 1.33, 1.88], 0.15)}
      <Box p={[0, 0.5, 0.5]} s={[iw, 1.0, 0.5]} c="#a9d6f2" m={glassish} />
      <group position={[iw / 2 - 0.2, 2.55, 0.25]}><Box p={[0, 0, 0]} s={[0.4, 0.12, 0.04]} c="#29d36a" m={glow("#3dff8a")} /><Box p={[0, 0, 0]} s={[0.12, 0.4, 0.04]} c="#29d36a" m={glow("#3dff8a")} /></group></>;
    case "sweets": return <>
      <Box p={[0, 0.5, 0.5]} s={[iw, 1.0, 0.6]} c="#dfe9ee" m={glassish} />
      {Array.from({ length: n * 2 }, (_, i) => <Box key={i} p={[-iw / 2 + ((i % n) + 0.5) * (iw / n), 0.45 + Math.floor(i / n) * 0.3, 0.5]} s={[iw / n - 0.06, 0.08, 0.4]} c={pick(["#f2992e", "#f4d35e", "#ffffff", "#58b04a", "#e78fb3", "#c98a5e"], `${seed}s${i}`)} />)}
      {boards}{shelves([1.33, 1.88], 0.18)}</>;
    case "tailor": return <>{boards}
      {[0.78, 1.33, 1.88].flatMap((y) => Array.from({ length: n }, (_, i) => <Cyl key={`${y}${i}`} p={[-iw / 2 + (i + 0.5) * (iw / n), y + 0.1, 0.12]} r={0.09} h={0.28} c={pick(GOODS, `${seed}t${y}${i}`)} rot={[PI / 2, 0, 0]} seg={6} />))}
      <Box p={[iw / 2 - 0.3, 0.9, 0.5]} s={[0.35, 1.0, 0.25]} c={pick(GOODS, seed + "mq")} /><Box p={[iw / 2 - 0.3, 1.55, 0.5]} s={[0.2, 0.25, 0.2]} c="#e8d5bf" /></>;
    case "vada": return <>
      <Box p={[0, 0.45, 0.55]} s={[iw, 0.9, 0.6]} c="#c0c7cf" />
      <Cyl p={[-iw / 4, 0.98, 0.55]} r={0.32} r2={0.22} h={0.16} c="#2a2a2e" />
      <Cyl p={[-iw / 4, 1.05, 0.55]} r={0.28} h={0.02} c="#c98a2e" />
      {Array.from({ length: 10 }, (_, i) => <Ico key={i} p={[iw / 8 + (i % 5) * 0.09, 0.96 + Math.floor(i / 5) * 0.06, 0.45 + Math.floor(i / 5) * 0.08]} r={0.045} c="#c98a3e" />)}
      {Array.from({ length: 6 }, (_, i) => <Box key={`p${i}`} p={[iw / 2 - 0.25, 0.94 + i * 0.07, 0.6]} s={[0.3, 0.06, 0.22]} c="#e6b878" />)}
      {boards}{shelves([1.33, 1.88], 0.2)}</>;
    case "xerox": return <>{boards}{shelves([1.33, 1.88], 0.2)}
      <Box p={[-iw / 4, 0.55, 0.4]} s={[0.8, 1.1, 0.6]} c="#d9dde2" /><Box p={[-iw / 4, 1.12, 0.4]} s={[0.7, 0.04, 0.5]} c="#3d4756" />
      {Array.from({ length: 5 }, (_, i) => <Box key={i} p={[iw / 4, 0.4 + i * 0.06, 0.4]} s={[0.45, 0.05, 0.32]} c="#f6f6f2" />)}</>;
    case "mobile": return <>
      <Box p={[0, 0.5, 0.5]} s={[iw, 1.0, 0.5]} c="#a9d6f2" m={glassish} />
      {Array.from({ length: n }, (_, i) => <Box key={i} p={[-iw / 2 + (i + 0.5) * (iw / n), 1.02, 0.5]} s={[0.08, 0.02, 0.15]} c="#1f2630" />)}
      {Array.from({ length: 3 }, (_, i) => <mesh key={`po${i}`} position={[-iw / 2 + 0.4 + i * (iw - 0.8) / 2, 1.7, 0.06]} material={texMat(posterTex(["5G SALE", "NEW", "REPAIR"][i], "#8e6cc9", "#7fe9ff", `mp${i}`), `mpm${i}`)}><boxGeometry args={[0.5, 0.7, 0.02]} /></mesh>)}</>;
    case "hardware": return <>{boards}
      {Array.from({ length: n }, (_, i) => <Cyl key={i} p={[-iw / 2 + (i + 0.5) * (iw / n), 0.2, 0.55]} r={0.13} r2={0.16} h={0.32} c={pick(["#3b7fd4", "#e0483f", "#58b04a", "#f2992e"], `${seed}bk${i}`)} />)}
      {Array.from({ length: 6 }, (_, i) => <Cyl key={`pp${i}`} p={[iw / 2 - 0.15 - i * 0.06, 1.2, 0.35]} r={0.025} h={2.3} c={i % 2 ? "#e9eef2" : "#9aa7b4"} />)}
      {shelves([1.33, 1.88], 0.2)}</>;
    case "juice": return <>
      <Box p={[0, 0.45, 0.5]} s={[iw, 0.9, 0.6]} c="#f4efe6" />
      {Array.from({ length: 18 }, (_, i) => <Ico key={i} p={[-iw / 2 + 0.2 + (i % 6) * 0.13, 0.96 + Math.floor(i / 6) * 0.09, 0.45 + Math.floor(i / 6) * 0.05]} r={0.06} c={pick(["#f2992e", "#9ccb4a", "#f4d35e"], `${seed}f${i}`)} />)}
      <Box p={[iw / 2 - 0.3, 1.1, 0.5]} s={[0.25, 0.35, 0.25]} c="#d9dde2" />
      {boards}{shelves([1.33, 1.88], 0.18)}</>;
    default: return <mesh position={[0, 1.4, 0.03]} material={texMat(tiled(shutterTex("#8d969e", seed), Math.max(1, Math.round(w / 1.2)), 2), `sh${seed}${w}`)}><boxGeometry args={[w - 0.6, 2.8, 0.05]} /></mesh>;
  }
};
const glassish = new THREE.MeshStandardMaterial({ color: "#cfe8f4", transparent: true, opacity: 0.35, roughness: 0.15, flatShading: true, depthWrite: false });

/** Shop front, origin = front-bottom-centre of the building, facing +z. */
const ShopFront: React.FC<{ w: number; shop: (typeof SHOPS)[number]; seed: string }> = ({ w, shop, seed }) => {
  const sign = texMat(signTex(shop.name, { bg: shop.bg, fg: shop.fg, hindi: shop.hindi, border: shade(shop.bg, 0.55) }), `sign${shop.name}`);
  const awn = texMat(tiled(stripeTex(...shop.awn), Math.max(1, Math.round(w / 1.2)), 1), `awn${shop.awn.join()}${w}`);
  return (
    <group>
      <Box p={[0, 0.12, 0.35]} s={[w, 0.24, 0.7]} c="#a59d90" />
      <Box p={[0, 1.55, -0.02]} s={[w - 0.5, 2.9, 0.04]} c="#2c2622" shadow={false} />
      {[-1, 1].map((s) => <Box key={s} p={[s * (w / 2 - 0.15), 1.6, 0.05]} s={[0.3, 3.2, 0.14]} c={shade("#d8cbb8", 0.9 + random(seed + s) * 0.15)} />)}
      <group position={[0, 0.24, 0]}><Goods kind={shop.kind} w={w} seed={seed} /></group>
      <mesh position={[0, 3.45, 0.12]} material={faced(shade(shop.bg, 0.7), sign, "+z")} castShadow><boxGeometry args={[w - 0.1, 0.8, 0.12]} /></mesh>
      <mesh position={[0, 3.02, 0.62]} rotation={[0.28, 0, 0]} material={faced(shop.awn[0], awn, "+y", "+z")} castShadow><boxGeometry args={[w - 0.25, 0.05, 1.15]} /></mesh>
      <Box p={[0, 2.92, 1.18]} s={[w - 0.25, 0.12, 0.03]} c={shop.awn[0]} />
      <Box p={[0, 2.86, 0.12]} s={[w * 0.5, 0.04, 0.05]} c="#ffffff" m={glow("#fffaf0")} />
    </group>
  );
};

type Bld = { x: number; w: number; h: number; d: number; seed: string; near: boolean; shop?: number; wallIdx: number };
function makeRow(seed: string, x0: number, x1: number, nearHalf: number, skip?: (x: number, w: number) => boolean): Bld[] {
  const out: Bld[] = []; let x = x0, i = 0;
  while (x < x1) {
    const w = 6 + random(`${seed}w${i}`) * 5, cx = x + w / 2, near = Math.abs(cx) < nearHalf;
    if (!skip?.(cx, w)) out.push({ x: cx, w, d: 10, h: (near ? 10 : 12) + Math.pow(random(`${seed}h${i}`), 1.3) * (near ? 14 : 28), seed: `${seed}${i}`, near, shop: near ? Math.floor(random(`${seed}s${i}`) * SHOPS.length) : undefined, wallIdx: Math.floor(random(`${seed}c${i}`) * 8) });
    x += w + 0.15 + random(`${seed}g${i}`) * 0.3; i++;
  }
  return out;
}
const BACK_ROW = makeRow("bk", -270, 270, 75);
const FAR_ROW = makeRow("fr", -270, 270, 0);

/** Balconies, AC boxes, clothes lines, window grills, roof water tanks: facade life on the +z face. */
const FacadeLife: React.FC<{ b: Bld; shopFloor: boolean }> = ({ b, shopFloor }) => {
  const cols = Math.max(2, Math.round(b.w / 2.6)), rows = Math.max(2, Math.round(b.h / 3.2)), fh = b.h / rows, cw = b.w / cols;
  const items: React.ReactNode[] = [];
  for (let r = 0; r < rows - (shopFloor ? 1 : 0); r++) for (let k = 0; k < cols; k++) {
    const x = -b.w / 2 + (k + 0.5) * cw, y = b.h - (r + 0.5) * fh, q = random(`${b.seed}f${r}.${k}`), key = `${r}.${k}`;
    if (q < 0.28) {
      items.push(<group key={key} position={[x, y - fh / 2 + 0.06, 0]}>
        <Box p={[0, 0, 0.45]} s={[cw * 0.9, 0.12, 0.9]} c="#cfc6b6" />
        <Box p={[0, 0.5, 0.88]} s={[cw * 0.9, 0.04, 0.04]} c="#2b2f36" />
        {Array.from({ length: 7 }, (_, j) => <Box key={j} p={[-cw * 0.45 + (j / 6) * cw * 0.9, 0.27, 0.88]} s={[0.03, 0.5, 0.03]} c="#2b2f36" />)}
        {random(`${b.seed}cl${key}`) > 0.4 && [0, 1, 2, 3].map((j) => <Box key={`c${j}`} p={[-cw * 0.3 + j * cw * 0.2, 0.95, 0.75]} s={[0.32, 0.45, 0.02]} c={pick(GOODS, `${b.seed}cc${key}${j}`)} />)}
        {random(`${b.seed}pl${key}`) > 0.5 && <><Cyl p={[cw * 0.35, 0.2, 0.7]} r={0.12} r2={0.09} h={0.25} c="#b8643a" /><Ico p={[cw * 0.35, 0.45, 0.7]} r={0.18} c="#4f9a3a" /></>}
      </group>);
    } else if (q < 0.55) {
      items.push(<group key={key} position={[x + cw * 0.28, y - fh * 0.15, 0.2]}>
        <Box p={[0, 0, 0]} s={[0.8, 0.5, 0.36]} c="#e9ecef" /><Box p={[0, 0, 0.185]} s={[0.4, 0.4, 0.01]} c="#9aa3ad" />
      </group>);
    } else if (q < 0.75) {
      items.push(<group key={key} position={[x, y, 0.18]}>
        {Array.from({ length: 5 }, (_, j) => <Box key={j} p={[-0.6 + j * 0.3, 0, 0.15]} s={[0.03, fh * 0.55, 0.03]} c="#2f3a46" />)}
        <Box p={[0, fh * 0.28, 0.0]} s={[1.3, 0.04, 0.34]} c="#2f3a46" /><Box p={[0, -fh * 0.28, 0.0]} s={[1.3, 0.04, 0.34]} c="#2f3a46" />
      </group>);
    }
  }
  return (
    <group>
      {items}
      <Cyl p={[b.w * 0.25, b.h + 1.3, -b.d * 0.2]} r={0.75} h={1.5} c="#1f2630" />
      <Cyl p={[b.w * 0.25, b.h + 2.1, -b.d * 0.2]} r={0.3} h={0.15} c="#1f2630" />
      {random(b.seed + "dish") > 0.5 && <Cyl p={[-b.w * 0.3, b.h + 1.0, 0]} r={0.4} r2={0.05} h={0.2} c="#e9eef2" rot={[0.9, 0, 0]} />}
      <Box p={[0, b.h + 0.9, b.d / 2 - 0.1]} s={[b.w, 0.4, 0.1]} c={shade("#e9eef2", 0.95)} />
    </group>
  );
};

export const CityRows: React.FC = memo(() => (
  <group>
    {BACK_ROW.map((b) => (
      <group key={b.seed} position={[b.x, 0, -3.0 - b.d / 2]}>
        <FlatBuilding position={[0, 0, 0]} w={b.w} d={b.d} h={b.h} seed={b.seed} wall={b.wallIdx} />
        {b.near && <group position={[0, 0, b.d / 2]}>
          <FacadeLife b={b} shopFloor />
          {b.shop !== undefined && <group position={[0, 0, 0.02]}><ShopFront w={b.w} shop={SHOPS[b.shop]} seed={b.seed} /></group>}
        </group>}
      </group>
    ))}
    {FAR_ROW.map((b) => (
      <group key={b.seed} position={[b.x, 0, 19.5 + b.d / 2]}>
        <FlatBuilding position={[0, 0, 0]} w={b.w} d={b.d} h={b.h} seed={b.seed} wall={b.wallIdx} />
        {Math.abs(b.x) < 70 && <group position={[0, 0, -b.d / 2]} rotation={[0, PI, 0]}><FacadeLife b={b} shopFloor={false} /></group>}
      </group>
    ))}
    {/* distant towers in the haze: a full 360° ring, so no direction ever shows an empty horizon */}
    {Array.from({ length: 56 }, (_, i) => {
      const a = (i / 56) * PI * 2 + random(`tw${i}`) * 0.08, r = 170 + random(`tr${i}`) * 90;
      const h = 40 + Math.pow(random(`th${i}`), 1.5) * 90, w = 14 + random(`tww${i}`) * 12;
      return <FlatBuilding key={i} position={[Math.cos(a) * r, 0, Math.sin(a) * r]} w={w} d={w * 0.9} h={h} seed={`tw${i}`} antenna={h > 70} wall={i % 8} />;
    })}
  </group>
));

// =====================================================================================
// STREET FURNITURE: poles + wires, lamps, trees with guards, parked bikes, a handcart, a sleeping dog
// =====================================================================================
export const StreetFurniture: React.FC = memo(() => (
  <group>
    {Array.from({ length: 13 }, (_, i) => -132 + i * 22).map((x) => (
      <group key={x} position={[x, 0, 1.95]}>
        <Box p={[0, 4.2, 0]} s={[0.22, 8.4, 0.22]} c="#9aa3ad" />
        <Box p={[0, 7.9, 0]} s={[0.12, 0.12, 1.6]} c="#5c6670" />
        <Box p={[0, 6.2, -0.3]} s={[0.6, 0.8, 0.4]} c="#6f7a84" />
        {[-0.6, 0, 0.6].map((z) => <Box key={z} p={[0, 8.0, z]} s={[0.06, 0.12, 0.06]} c="#e9eef2" />)}
        {i_bin(x) && <Cyl p={[0.6, 0.35, 0]} r={0.25} r2={0.2} h={0.7} c="#3f9a3a" />}
      </group>
    ))}
    {[-0.6, 0, 0.6].map((z) => <Box key={z} p={[0, 8.05, 1.95 + z]} s={[600, 0.025, 0.025]} c="#22262b" shadow={false} />)}
    {/* sagging service cables from poles to buildings */}
    {Array.from({ length: 12 }, (_, i) => -110 + i * 20).map((x) => (
      <Box key={`cb${x}`} p={[x + 3, 6.6, -0.6]} s={[0.025, 0.025, 5.2]} c="#22262b" r={[0.25, 0.3, 0]} shadow={false} />
    ))}
    {[-30, -18, 18, 30, 44, -44].map((x) => <group key={`l${x}`} position={[x, 0, 1.75]}>{React.createElement(PRIMS.lamp)}</group>)}
    {[[-9, -2.9, "coconut"], [8.5, -2.95, "leaf"], [-14, 1.85, "coconut"], [22, 1.6, "leaf"], [-25, 1.6, "leaf"], [36, -2.9, "coconut"], [-38, 1.6, "coconut"], [54, 1.6, "leaf"], [-56, -2.9, "leaf"]].map(([x, z, k]) => (
      <group key={`t${x}`} position={[x as number, 0, z as number]}>
        {React.createElement(PRIMS[k as string])}
        <Cyl p={[0, 0.25, 0]} r={0.55} h={0.5} c="#b86b5a" seg={8} /><Cyl p={[0, 0.5, 0]} r={0.58} h={0.06} c="#f4efe6" seg={8} />
      </group>
    ))}
    {/* parked motorbikes along the kerb */}
    {[6.6, 7.3, 8.0, -7.6, -8.3].map((x, i) => <Motorbike key={x} p={[x, -0.14, 2.75]} yaw={0.35} c={pick(["#1f2630", "#e0483f", "#3b7fd4", "#9aa7b4"], `mb${i}`)} />)}
    {/* banana handcart (thela) */}
    <group position={[-6.2, 0, 0.6]} rotation={[0, 0.2, 0]}>
      <Box p={[0, 0.85, 0]} s={[1.8, 0.08, 0.9]} c="#8a5a3a" />
      {[-0.75, 0.75].map((x) => <Cyl key={x} p={[x, 0.32, 0.52]} r={0.32} h={0.06} c="#3d4756" rot={[PI / 2, 0, 0]} seg={10} />)}
      {[-0.75, 0.75].map((x) => <Cyl key={`b${x}`} p={[x, 0.32, -0.52]} r={0.32} h={0.06} c="#3d4756" rot={[PI / 2, 0, 0]} seg={10} />)}
      {Array.from({ length: 14 }, (_, i) => <Box key={i} p={[-0.7 + (i % 7) * 0.23, 0.97 + Math.floor(i / 7) * 0.12, -0.15 + Math.floor(i / 7) * 0.25]} s={[0.2, 0.09, 0.3]} c={i % 3 ? "#f2d03b" : "#d6c22e"} r={[0, 0, 0.3]} />)}
      <Box p={[1.15, 0.95, 0]} s={[0.6, 0.05, 0.05]} c="#8a5a3a" />
      <Box p={[0, 1.9, 0]} s={[2.0, 0.04, 1.2]} c="#2e7fc9" /><Box p={[0.9, 1.4, 0]} s={[0.04, 1.0, 0.04]} c="#5c6670" />
    </group>
    {/* a sleeping street dog */}
    <group position={[4.6, 0, -2.3]} rotation={[0, 0.6, 0]}>
      <Box p={[0, 0.14, 0]} s={[0.62, 0.24, 0.3]} c="#c79a6a" /><Box p={[0.36, 0.12, 0.05]} s={[0.2, 0.17, 0.2]} c="#c79a6a" />
      <Box p={[0.45, 0.1, 0.06]} s={[0.07, 0.07, 0.1]} c="#3d2a1a" /><Box p={[-0.36, 0.08, -0.05]} s={[0.22, 0.05, 0.06]} c="#c79a6a" r={[0, 0.6, 0]} />
      <Box p={[0.32, 0.22, 0.13]} s={[0.06, 0.08, 0.04]} c="#8a5a3a" />
    </group>
  </group>
));
function i_bin(x: number) { return Math.round(x) % 44 === 0; }

const Motorbike: React.FC<{ p: V3; yaw?: number; c: string }> = ({ p, yaw = 0, c }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    {[-0.6, 0.6].map((x) => <Cyl key={x} p={[x, 0.3, 0]} r={0.3} h={0.1} c="#1f2630" rot={[PI / 2, 0, 0]} seg={10} />)}
    {[-0.6, 0.6].map((x) => <Cyl key={`h${x}`} p={[x, 0.3, 0]} r={0.12} h={0.12} c="#c9ced4" rot={[PI / 2, 0, 0]} seg={8} />)}
    <Box p={[0, 0.62, 0]} s={[1.0, 0.3, 0.3]} c={c} /><Box p={[-0.2, 0.83, 0]} s={[0.6, 0.1, 0.28]} c="#1f2630" />
    <Box p={[0.55, 0.85, 0]} s={[0.08, 0.5, 0.08]} c="#5c6670" r={[0, 0, -0.3]} /><Box p={[0.65, 1.1, 0]} s={[0.06, 0.06, 0.7]} c="#1f2630" />
    <Box p={[0.72, 0.95, 0]} s={[0.08, 0.14, 0.18]} c="#fff8e0" m={glow("#fff8e0")} />
    <Box p={[-0.2, 0.42, 0.18]} s={[0.5, 0.12, 0.1]} c="#c9ced4" />
  </group>
);

// =====================================================================================
// VEHICLES
// =====================================================================================
const SKINS = ["#c78a5c", "#b7794f", "#d49a6a", "#9c6a45", "#e0b08a", "#8a5a3a"];
const plate = (text: string, commercial: boolean) => texMat(signTex(text, { bg: commercial ? "#f4d35e" : "#f4f4ef", fg: "#151515", border: "#151515", w: 256, h: 64 }), `plate${text}`);
const led = (text: string) => texMat(signTex(text, { bg: "#121212", fg: "#ffae3b", border: "#3a3a3a", w: 512, h: 96 }), `led${text}`, { emissive: new THREE.Color("#ffae3b"), emissiveIntensity: 0.35, emissiveMap: signTex(text, { bg: "#121212", fg: "#ffae3b", border: "#3a3a3a", w: 512, h: 96 }) });
const winMat = texMat(windowTex("#2c4a63", "#cfd6dc"), "winMat", { roughness: 0.3 });
const trainWin = texMat(windowTex("#253d52", "#8d96a0"), "trainWin", { roughness: 0.3 });

/** Minimal 7-box person for vehicle windows / doors (faces +z). */
const Mini: React.FC<{ p: V3; skin: string; top: string; yaw?: number; armUp?: boolean }> = ({ p, skin, top, yaw = 0, armUp }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <Box p={[0, 0.4, 0]} s={[0.32, 0.8, 0.18]} c="#3d4756" />
    <Box p={[0, 1.1, 0]} s={[0.42, 0.6, 0.22]} c={top} />
    <Box p={[0, 1.55, 0]} s={[0.24, 0.26, 0.24]} c={skin} /><Box p={[0, 1.68, -0.02]} s={[0.26, 0.06, 0.26]} c="#1f1a17" />
    <Box p={[0.26, armUp ? 1.55 : 1.05, 0]} s={[0.11, 0.55, 0.11]} c={skin} r={[0, 0, armUp ? -0.35 : 0]} />
    <Box p={[-0.26, 1.05, 0]} s={[0.11, 0.55, 0.11]} c={skin} />
  </group>
);

const TrainCar: React.FC<{ k: number; front: boolean; rear: boolean }> = memo(({ k, front, rear }) => {
  const L = 20.4, doors = [-6, 0, 6], wins: number[] = [];
  for (let x = -9.3; x <= 9.3; x += 1.2) if (doors.every((d) => Math.abs(x - d) > 1.0)) wins.push(x);
  const dest = led("CHURCHGATE  FAST");
  return (
    <group>
      <Box p={[0, 0.85, 0]} s={[19.6, 0.5, 3.0]} c="#2a2d33" />
      {[-7, 7].map((bx) => <group key={bx}>
        <Box p={[bx, 0.55, 0]} s={[2.8, 0.4, 2.6]} c="#3d4148" />
        {[-0.9, 0.9].flatMap((wx) => [-1.25, 1.25].map((wz) => <Cyl key={`${wx}${wz}`} p={[bx + wx, 0.45, wz]} r={0.45} h={0.12} c="#555b63" rot={[PI / 2, 0, 0]} seg={10} />))}
      </group>)}
      <Box p={[0, 1.55, 0]} s={[L, 0.8, 3.62]} c="#8a2f3b" />
      <Box p={[0, 1.98, 0]} s={[L, 0.08, 3.64]} c="#f4d35e" />
      <Box p={[0, 2.85, 0]} s={[L, 1.66, 3.6]} c="#efe9dc" />
      <Box p={[0, 3.58, 0]} s={[L, 0.06, 3.62]} c="#8a2f3b" />
      <Box p={[0, 3.75, 0]} s={[L, 0.14, 3.3]} c="#9aa3ad" /><Box p={[0, 3.86, 0]} s={[L - 0.2, 0.1, 2.5]} c="#aab3bc" />
      {[-7.5, -2.5, 2.5, 7.5].map((x) => <Box key={x} p={[x, 3.98, 0]} s={[1.2, 0.16, 0.8]} c="#7c8ea0" />)}
      {k === 1 && <group position={[0, 3.95, 0]}>
        <Box p={[0, 0.05, 0]} s={[1.6, 0.1, 1.2]} c="#3d4148" />
        <Box p={[0, 0.65, 0]} s={[0.06, 1.3, 0.06]} c="#2b2f36" r={[0, 0, 0.7]} /><Box p={[0, 0.65, 0]} s={[0.06, 1.3, 0.06]} c="#2b2f36" r={[0, 0, -0.7]} />
        <Box p={[0, 1.42, 0]} s={[0.12, 0.06, 1.6]} c="#2b2f36" />
      </group>}
      {[-1, 1].map((side) => <group key={side}>
        {wins.map((x) => <group key={x}>
          <mesh position={[x, 2.75, side * 1.805]} material={trainWin}><boxGeometry args={[0.95, 0.78, 0.04]} /></mesh>
          {[-0.28, 0, 0.28].map((b) => <Box key={b} p={[x + b, 2.75, side * 1.83]} s={[0.025, 0.78, 0.02]} c="#6f7a84" shadow={false} />)}
          {random(`tw${k}${x}${side}`) > 0.35 && <Box p={[x + (random(`th${k}${x}`) - 0.5) * 0.4, 2.7, side * 1.55]} s={[0.24, 0.26, 0.24]} c={pick(SKINS, `ts${k}${x}`)} />}
        </group>)}
        {doors.map((d) => <group key={d}>
          <Box p={[d, 2.25, side * 1.812]} s={[1.3, 2.3, 0.04]} c="#1b1d22" shadow={false} />
          {[-0.67, 0.67].map((e) => <Box key={e} p={[d + e, 2.25, side * 1.83]} s={[0.06, 2.3, 0.04]} c="#f4d35e" shadow={false} />)}
          <Box p={[d, 2.25, side * 1.7]} s={[0.04, 2.0, 0.04]} c="#c9ced4" />
          {side === -1 && random(`dp${k}${d}`) > 0.25 && <Mini p={[d + 0.25, 1.15, -1.7]} skin={pick(SKINS, `dps${k}${d}`)} top={pick(GOODS, `dpt${k}${d}`)} yaw={PI} armUp />}
          {side === -1 && random(`dq${k}${d}`) > 0.5 && <Mini p={[d - 0.3, 1.15, -1.62]} skin={pick(SKINS, `dqs${k}${d}`)} top={pick(GOODS, `dqt${k}${d}`)} yaw={PI} />}
        </group>)}
        <mesh position={[-3, 3.35, side * 1.815]} material={faced("#121212", dest, side > 0 ? "+z" : "-z")}><boxGeometry args={[1.8, 0.28, 0.03]} /></mesh>
        <mesh position={[3, 1.55, side * 1.815]} material={texMat(signTex(`${2400 + k * 7} M`, { bg: "#8a2f3b", fg: "#f4efe6", border: "#8a2f3b", w: 256, h: 64 }), `carno${k}`)}><boxGeometry args={[0.9, 0.22, 0.02]} /></mesh>
      </group>)}
      {[front ? 1 : 0, rear ? -1 : 0].filter(Boolean).map((e) => (
        <group key={e} position={[e * (L / 2 + 0.02), 0, 0]}>
          <Box p={[0, 2.85, 0]} s={[0.04, 1.0, 2.8]} c="#203040" m={trainWin} />
          <mesh position={[0, 3.45, 0]} material={faced("#121212", dest, e > 0 ? "+x" : "-x")}><boxGeometry args={[0.04, 0.3, 1.8]} /></mesh>
          {[-1.1, 1.1].map((z) => <Box key={z} p={[0, 1.6, z]} s={[0.05, 0.22, 0.32]} c="#fff" m={glow(e > 0 ? "#fff6d8" : "#ff3b30")} />)}
          <Box p={[0, 1.25, 0]} s={[0.06, 0.2, 3.62]} c="#f4d35e" />
        </group>
      ))}
      <Box p={[L / 2 + 0.3, 2.2, 0]} s={[0.6, 2.4, 1.4]} c="#2a2d33" />
    </group>
  );
});
export const LocalTrain: React.FC<{ x: number; z: number; dir: 1 | -1 }> = ({ x, z, dir }) => (
  <group position={[x, 0, z]} rotation={[0, dir > 0 ? 0 : PI, 0]}>
    {[0, 1, 2, 3, 4, 5].map((k) => <group key={k} position={[k * -21, 0, 0]}><TrainCar k={k} front={k === 0} rear={k === 5} /></group>)}
  </group>
);

export const CityBus: React.FC<{ route?: string }> = memo(({ route = "83  COLABA" }) => {
  const r = "#c8312b", L = 11, sb = led(route), wins = Array.from({ length: 8 }, (_, i) => -4.5 + i * 1.15);
  return (
    <group>
      <Box p={[0, 0.78, 0]} s={[L, 0.95, 2.5]} c={r} />
      <Box p={[0, 1.3, 0]} s={[L, 0.1, 2.52]} c="#efe9dc" />
      <Box p={[0, 1.85, 0]} s={[L - 0.1, 1.0, 2.44]} c="#203040" />
      <Box p={[0, 2.65, 0]} s={[L, 0.6, 2.5]} c={r} />
      <Box p={[0, 3.0, 0]} s={[L - 0.4, 0.12, 2.3]} c="#e8e8e8" /><Box p={[-1.5, 3.15, 0]} s={[3.2, 0.2, 1.6]} c="#d6dadf" />
      {[-1, 1].map((side) => <group key={side}>
        {wins.map((x) => <group key={x}>
          <mesh position={[x, 1.85, side * 1.235]} material={winMat}><boxGeometry args={[1.0, 0.9, 0.03]} /></mesh>
          <Box p={[x + 0.56, 1.85, side * 1.24]} s={[0.1, 1.0, 0.04]} c={r} />
          {random(`bp${x}${side}`) > 0.3 && <Box p={[x, 1.8, side * 1.0]} s={[0.24, 0.26, 0.24]} c={pick(SKINS, `bps${x}${side}`)} />}
        </group>)}
        {[-3.6, 3.6].map((x) => <group key={x}>
          <Cyl p={[x, 0.5, side * 1.15]} r={0.5} h={0.3} c="#1f2630" rot={[PI / 2, 0, 0]} seg={10} />
          <Cyl p={[x, 0.5, side * 1.31]} r={0.26} h={0.04} c="#c9ced4" rot={[PI / 2, 0, 0]} seg={8} />
          <Box p={[x, 1.05, side * 1.26]} s={[1.3, 0.08, 0.05]} c="#1f2630" />
        </group>)}
      </group>)}
      {/* left (kerb) side doors with a commuter on the step */}
      {[4.1, -0.9].map((x) => <group key={x}>
        <Box p={[x, 1.4, -1.255]} s={[1.0, 2.2, 0.03]} c="#1b1d22" shadow={false} />
        <Box p={[x, 0.42, -1.2]} s={[1.0, 0.1, 0.25]} c="#9aa3ad" />
      </group>)}
      <Mini p={[-0.9, 0.45, -1.15]} skin={SKINS[2]} top="#3b7fd4" yaw={PI} armUp />
      <mesh position={[1.8, 2.65, -1.27]} material={faced("#121212", sb, "-z")}><boxGeometry args={[2.4, 0.32, 0.03]} /></mesh>
      {/* front: windscreen, route board, lights, bumper, mirrors, plate */}
      <Box p={[L / 2 + 0.01, 1.9, 0]} s={[0.04, 1.15, 2.2]} c="#203040" m={winMat} />
      <mesh position={[L / 2 + 0.02, 2.7, 0]} material={faced("#121212", sb, "+x")}><boxGeometry args={[0.03, 0.34, 2.0]} /></mesh>
      {[-0.9, 0.9].map((z) => <Box key={z} p={[L / 2 + 0.02, 0.75, z]} s={[0.04, 0.2, 0.3]} c="#fff" m={glow("#fff6d8")} />)}
      <Box p={[L / 2 + 0.08, 0.38, 0]} s={[0.16, 0.25, 2.5]} c="#1f2630" />
      <mesh position={[L / 2 + 0.17, 0.42, 0]} material={faced("#f4d35e", plate("MH 01 CP 0832", true), "+x")}><boxGeometry args={[0.02, 0.16, 0.6]} /></mesh>
      {[-1, 1].map((s) => <Box key={s} p={[L / 2 + 0.25, 2.1, s * 1.35]} s={[0.08, 0.4, 0.06]} c="#1f2630" />)}
      {[-0.9, 0.9].map((z) => <Box key={`t${z}`} p={[-L / 2 - 0.02, 0.8, z]} s={[0.04, 0.25, 0.25]} c="#ff3b30" m={glow("#ff3b30")} />)}
    </group>
  );
});

export const AutoRick: React.FC<{ driver?: boolean; plateNo?: string }> = memo(({ driver = true, plateNo = "MH 02 AU 4521" }) => {
  const Y = "#f2c230", K = "#1f2630", pl = plate(plateNo, true);
  return (
    <group>
      <Box p={[0.05, 0.52, 0]} s={[2.1, 0.5, 1.3]} c={Y} />
      <Box p={[0.05, 0.25, 0]} s={[2.0, 0.12, 1.2]} c={K} />
      <Box p={[1.15, 0.78, 0]} s={[0.35, 0.95, 0.5]} c={Y} />
      <Box p={[1.0, 1.38, 0]} s={[0.05, 0.6, 1.15]} c="#203040" m={winMat} />
      <Box p={[0.05, 1.78, 0]} s={[2.1, 0.08, 1.38]} c={K} />
      <Box p={[-0.85, 1.3, 0]} s={[0.4, 0.95, 1.36]} c={K} />
      {[[0.98, 0.66], [0.98, -0.66], [-0.6, 0.66], [-0.6, -0.66]].map(([x, z], i) => <Box key={i} p={[x, 1.35, z]} s={[0.05, 0.85, 0.05]} c={K} />)}
      <Box p={[-0.55, 0.95, 0]} s={[0.35, 0.35, 1.15]} c="#6b3f22" /><Box p={[-0.7, 1.25, 0]} s={[0.1, 0.45, 1.15]} c="#6b3f22" />
      <Box p={[0.82, 1.05, 0]} s={[0.05, 0.05, 0.6]} c="#3d4756" />
      <Box p={[0.85, 1.12, 0.45]} s={[0.12, 0.12, 0.14]} c="#1f2630" /><Box p={[0.92, 1.14, 0.45]} s={[0.01, 0.05, 0.09]} c="#ff3b30" m={glow("#ff5040")} />
      <Cyl p={[1.34, 1.05, 0]} r={0.09} h={0.05} c="#fff" rot={[0, 0, PI / 2]} mat={glow("#fff6d8")} />
      <Box p={[1.0, 1.75, 0.68]} s={[0.04, 0.04, 0.2]} c={K} /><Box p={[1.0, 1.75, 0.8]} s={[0.04, 0.1, 0.08]} c="#c9ced4" />
      {[[1.05, 0], [-0.75, 0.56], [-0.75, -0.56]].map(([x, z], i) => <group key={i}>
        <Cyl p={[x, 0.24, z]} r={0.24} h={0.14} c={K} rot={[PI / 2, 0, 0]} seg={10} />
        <Cyl p={[x, 0.24, z + (z >= 0 ? 0.075 : -0.075)]} r={0.1} h={0.02} c="#c9ced4" rot={[PI / 2, 0, 0]} seg={8} />
      </group>)}
      <Cyl p={[-1.12, 0.6, 0]} r={0.22} h={0.1} c={K} rot={[0, 0, PI / 2]} seg={10} />
      <mesh position={[1.34, 0.5, 0]} material={faced(Y, pl, "+x")}><boxGeometry args={[0.02, 0.13, 0.5]} /></mesh>
      <mesh position={[-1.07, 0.38, 0]} material={faced(Y, pl, "-x")}><boxGeometry args={[0.02, 0.13, 0.5]} /></mesh>
      {[-0.45, 0.45].map((z) => <Box key={z} p={[-1.07, 0.55, z]} s={[0.03, 0.1, 0.12]} c="#ff3b30" m={glow("#ff3b30")} />)}
      {driver && <group position={[0.4, 0.55, 0]} rotation={[0, PI / 2, 0]}>
        <Box p={[0, 0.55, 0]} s={[0.4, 0.55, 0.22]} c="#c9a46a" />
        <Box p={[0, 1.0, 0]} s={[0.24, 0.26, 0.24]} c={SKINS[1]} /><Box p={[0, 1.13, -0.02]} s={[0.26, 0.06, 0.26]} c="#1f1a17" />
        <Box p={[0, 0.25, 0.2]} s={[0.32, 0.16, 0.45]} c="#4b4f58" />
        {[-1, 1].map((s) => <Box key={s} p={[s * 0.24, 0.55, 0.25]} s={[0.1, 0.1, 0.45]} c={SKINS[1]} />)}
      </group>}
    </group>
  );
});

const Scooter: React.FC<{ c: string; rider: PersonLook | null }> = memo(({ c, rider }) => (
  <group>
    <Motorbike p={[0, 0, 0]} c={c} />
    {rider && <group position={[-0.15, 0.55, 0]} rotation={[0, PI / 2, 0]}>
      <Box p={[0, 0.55, 0]} s={[0.42, 0.6, 0.24]} c={rider.top} />
      <Box p={[0, 1.02, 0]} s={[0.26, 0.28, 0.26]} c={rider.skin} />
      <Box p={[0, 1.1, 0]} s={[0.32, 0.22, 0.32]} c={rider.cap ?? "#e0483f"} />
      <Box p={[0, 1.08, 0.15]} s={[0.26, 0.1, 0.02]} c="#203040" />
      {[-1, 1].map((s) => <Box key={s} p={[s * 0.25, 0.6, 0.3]} s={[0.11, 0.11, 0.55]} c={rider.top} />)}
      {[-1, 1].map((s) => <Box key={`l${s}`} p={[s * 0.12, 0.15, 0.25]} s={[0.16, 0.16, 0.5]} c={rider.bottom} />)}
    </group>}
  </group>
));

const HatchCar: React.FC<{ c: string; plateNo: string }> = memo(({ c, plateNo }) => (
  <group>
    <Box p={[0, 0.6, 0]} s={[3.7, 0.7, 1.65]} c={c} />
    <Box p={[-0.2, 1.2, 0]} s={[2.3, 0.6, 1.55]} c="#203040" m={winMat} />
    <Box p={[-0.2, 1.52, 0]} s={[2.2, 0.06, 1.5]} c={c} />
    {[-1.2, 1.2].flatMap((x) => [-0.8, 0.8].map((z) => <group key={`${x}${z}`}>
      <Cyl p={[x, 0.32, z]} r={0.32} h={0.2} c="#1f2630" rot={[PI / 2, 0, 0]} seg={10} />
      <Cyl p={[x, 0.32, z + Math.sign(z) * 0.105]} r={0.15} h={0.02} c="#c9ced4" rot={[PI / 2, 0, 0]} seg={8} />
    </group>))}
    {[-0.55, 0.55].map((z) => <Box key={z} p={[1.86, 0.72, z]} s={[0.04, 0.14, 0.32]} c="#fff" m={glow("#fff6d8")} />)}
    {[-0.6, 0.6].map((z) => <Box key={`t${z}`} p={[-1.86, 0.75, z]} s={[0.04, 0.14, 0.25]} c="#ff3b30" m={glow("#ff3b30")} />)}
    <mesh position={[1.87, 0.45, 0]} material={faced(c, plate(plateNo, false), "+x")}><boxGeometry args={[0.02, 0.12, 0.5]} /></mesh>
    <mesh position={[-1.87, 0.45, 0]} material={faced(c, plate(plateNo, false), "-x")}><boxGeometry args={[0.02, 0.12, 0.5]} /></mesh>
    {[-1, 1].map((s) => <Box key={s} p={[0.75, 1.15, s * 0.9]} s={[0.12, 0.1, 0.1]} c={c} />)}
  </group>
));

const RIDER_A: PersonLook = { skin: SKINS[0], top: "#3b7fd4", bottom: "#3d4756", cap: "#1f2630" };
const RIDER_B: PersonLook = { skin: SKINS[3], top: "#f2992e", bottom: "#1f2630", cap: "#e0483f" };
/** Looping lane traffic: position along x wraps over [-200, 200]. Near lanes go +x (India drives on the left). */
const loopX = (vt: number, speed: number, at0: number, x0: number) => { const span = 400; const u = (((x0 + 200 + (vt - at0) * speed) % span) + span) % span; return u - 200; };

export const Traffic: React.FC<{ vt: number }> = ({ vt }) => (
  <group>
    <group position={[loopX(vt, 8, 21, -45), -0.12, 5.0]}><CityBus /></group>
    <group position={[loopX(vt, 7.5, 21, -210 + 400), -0.12, 5.0]}><CityBus route="221  ANDHERI STN" /></group>
    <group position={[-loopX(vt, 9, 27, -45), -0.12, 8.3]} rotation={[0, PI, 0]}><AutoRick plateNo="MH 03 AV 7715" /></group>
    <group position={[-loopX(vt, 8.5, 20, 60), -0.12, 8.6]} rotation={[0, PI, 0]}><AutoRick plateNo="MH 02 BT 1190" /></group>
    <group position={[loopX(vt, 11, 20, -90), -0.12, 3.6]}><Scooter c="#3b7fd4" rider={RIDER_A} /></group>
    <group position={[-loopX(vt, 10, 20, 20), -0.12, 9.4]} rotation={[0, PI, 0]}><Scooter c="#e9eef2" rider={RIDER_B} /></group>
    <group position={[loopX(vt, 9.5, 20, 30), -0.12, 6.1]}><HatchCar c="#e9eef2" plateNo="MH 01 DX 5520" /></group>
    <group position={[-loopX(vt, 8, 20, -120), -0.12, 7.4]} rotation={[0, PI, 0]}><HatchCar c="#c8312b" plateNo="MH 04 KS 3018" /></group>
    <group position={[loopX(vt, 7, 20, 120), -0.12, 4.2]}><AutoRick plateNo="MH 02 CE 6402" /></group>
  </group>
);
export const ParkedAuto: React.FC<{ p: V3; yaw?: number; plateNo?: string }> = ({ p, yaw = 0, plateNo }) => (
  <group position={p} rotation={[0, yaw, 0]}><AutoRick driver={false} plateNo={plateNo} /></group>
);

// =====================================================================================
// LIFE: walkers on the footpath, crows overhead
// =====================================================================================
const WALKERS: { look: PersonLook; z: number; dir: 1 | -1; speed: number; x0: number }[] = [
  { look: { skin: SKINS[0], top: "#f4efe6", bottom: "#2b4570", collar: "#f4efe6", buttons: true, pocket: "#e8e2d4", watch: "#2b2f36", shoe: "#3d2a1a" }, z: 1.15, dir: 1, speed: 1.3, x0: -18 },
  { look: { skin: SKINS[2], top: "#e78fb3", bottom: "#e78fb3", saree: "#8e6cc9", bindi: true, longHair: true, bangles: "#e0483f", chappal: true }, z: 1.45, dir: -1, speed: 1.1, x0: 14 },
  { look: { skin: SKINS[3], top: "#58b04a", bottom: "#3d4756", bag: "#2b4570", specs: true, watch: "#c9a44a" }, z: 1.3, dir: -1, speed: 1.4, x0: 40 },
  { look: { skin: SKINS[4], top: "#f2992e", bottom: "#f4efe6", dupatta: "#e0483f", longHair: true, bindi: true, chappal: true }, z: 1.05, dir: 1, speed: 1.0, x0: -45 },
  { look: { skin: SKINS[5], top: "#3d4756", bottom: "#c9a46a", cap: "#f4efe6", beard: true, chappal: true }, z: 1.5, dir: 1, speed: 1.2, x0: 5 },
];
export const Walkers: React.FC<{ vt: number }> = ({ vt }) => (
  <group>
    {WALKERS.map((w, i) => {
      const span = 110, u = ((((w.x0 + 55) + (vt - 20) * w.speed) % span) + span) % span, x = w.dir * (u - 55);
      const ph = vt * w.speed * 4.2 + i, sw = Math.sin(ph) * 0.45;
      return <BlockyPerson key={i} position={[x, Math.abs(Math.cos(ph)) * 0.02, w.z]} yaw={w.dir > 0 ? PI / 2 : -PI / 2} look={w.look}
        pose={{ step: sw, lArm: { pitch: sw * 0.6 }, rArm: { pitch: -sw * 0.6 }, headYaw: 0.25 * Math.sin(vt * 0.4 + i) }} />;
    })}
  </group>
);

const Crow: React.FC<{ flap: number }> = ({ flap }) => (
  <group>
    <Box p={[0, 0, 0]} s={[0.16, 0.14, 0.42]} c="#1d2026" /><Box p={[0, 0.05, 0.24]} s={[0.12, 0.12, 0.12]} c="#2a2e35" />
    <Box p={[0, 0.03, 0.34]} s={[0.04, 0.04, 0.1]} c="#3d4148" /><Box p={[0, 0.0, -0.28]} s={[0.12, 0.03, 0.18]} c="#1d2026" />
    {[-1, 1].map((s) => <group key={s} rotation={[0, 0, s * flap]}><Box p={[s * 0.25, 0, 0]} s={[0.42, 0.02, 0.22]} c="#1d2026" /></group>)}
  </group>
);
export const Crows: React.FC<{ vt: number }> = ({ vt }) => (
  <group>
    {Array.from({ length: 7 }, (_, i) => {
      const r = 10 + random(`cr${i}`) * 22, h = 9 + random(`ch${i}`) * 16, w = (0.12 + random(`cw${i}`) * 0.1) * (i % 2 ? 1 : -1);
      const a = vt * w + i * 1.3, cx = (random(`cxx${i}`) - 0.5) * 30, cz = 6 + (random(`czz${i}`) - 0.5) * 20;
      return <group key={i} position={[cx + Math.cos(a) * r, h + Math.sin(vt * 0.5 + i) * 1.2, cz + Math.sin(a) * r]} rotation={[0, -a + (w > 0 ? 0 : PI), 0]} scale={1.3}>
        <Crow flap={0.55 * Math.sin(vt * (9 + i))} />
      </group>;
    })}
  </group>
);

// =====================================================================================
// ATMOSPHERE: kettle/pot steam, warm dust motes in the sun
// =====================================================================================
export const Steam: React.FC<{ vt: number; at: V3; rate?: number; spread?: number }> = ({ vt, at, rate = 0.45, spread = 1 }) => {
  const steamMats = useMemo(() => Array.from({ length: 16 }, () => new THREE.MeshLambertMaterial({ color: "#ffffff", emissive: "#d8e4ea", emissiveIntensity: 0.4, transparent: true, depthWrite: false, flatShading: true })), []);
  return <group position={at}>
    {steamMats.map((m, i) => {
      const age = (((vt * rate + i / steamMats.length) % 1) + 1) % 1;
      m.opacity = 0.2 * Math.min(1, age * 6) * (1 - age);
      const sway = Math.sin(vt * 1.3 + i * 2.1) * 0.07 * age * spread;
      return <mesh key={i} material={m} position={[sway + (random(`st${i}`) - 0.5) * 0.06, age * 0.5, (random(`sz${i}`) - 0.5) * 0.06 + age * 0.04]}
        scale={0.018 + age * 0.06 * spread} rotation={[i, age * 2, i * 0.5]}><icosahedronGeometry args={[1, 0]} /></mesh>;
    })}
  </group>;
};

const moteGeo = new THREE.BoxGeometry(1, 1, 1);
const moteMat = new THREE.MeshBasicMaterial({ color: "#fff0cc", transparent: true, opacity: 0.45, depthWrite: false });
const MOTES = Array.from({ length: 220 }, (_, i) => ({ x: 0.2 + random(`mx${i}`) * 1.6, y: 0.15 + random(`my${i}`) * 2.1, z: -0.4 + random(`mz${i}`) * 1.7, s: 0.0008 + Math.pow(random(`ms${i}`), 3) * 0.0028, ph: random(`mp${i}`) * 9 }));
export const DustMotes: React.FC<{ vt: number }> = ({ vt }) => {
  const im = useMemo(() => { const m = new THREE.InstancedMesh(moteGeo, moteMat, MOTES.length); m.frustumCulled = false; return m; }, []);
  const mat = new THREE.Matrix4();
  MOTES.forEach((q, i) => {
    const x = q.x + Math.sin(vt * 0.21 + q.ph) * 0.06, y = q.y + Math.sin(vt * 0.13 + q.ph * 2) * 0.05 + ((vt * 0.004 + q.ph) % 0.1), z = q.z + Math.cos(vt * 0.17 + q.ph) * 0.05;
    mat.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(q.ph + vt * 0.3, q.ph, 0)), new THREE.Vector3(q.s, q.s, q.s));
    im.setMatrixAt(i, mat);
  });
  im.instanceMatrix.needsUpdate = true;
  return <primitive object={im} />;
};

// re-exports used by the stall
export { boardTex, labelTex, posterTex, signTex, texMat, tiled, glow, shade, pick, GOODS, SKINS };

// =====================================================================================
// THE WHOLE STREET AS ONE PIECE (engine v4.8): what video 05 built around the tapri, minus the tapri itself.
// Local frame: street runs along x, footpath at z ~ 0 (top y = 0), road z 2.2..11 (top y ~ -0.13), rail corridor z 11..18.
// `vt` drives traffic, trains, walkers, crows and dust. Repeat it every STREET_TILE metres for endless runs.
// =====================================================================================
export const STREET_TILE = 540;
const trainX = (vt: number, speed: number, phase: number) => { const span = 700; return ((((vt + phase) * speed) % span) + span) % span - 350; };
export const MumbaiStreetStatic: React.FC = memo(() => (
  <group>
    <Ground />
    <CityRows />
    <StreetFurniture />
    <ParkedAuto p={[3.8, -0.12, 2.9]} plateNo="MH 02 AU 4521" />
    <ParkedAuto p={[-24.5, -0.12, 3.0]} yaw={PI} plateNo="MH 01 BK 2207" />
    <ParkedAuto p={[41, -0.12, 2.9]} plateNo="MH 04 GT 8831" />
  </group>
));
export const MumbaiStreetLife: React.FC<{ vt: number }> = ({ vt }) => (
  <group>
    <LocalTrain x={trainX(vt, 16, 0)} z={13} dir={1} />
    <LocalTrain x={-trainX(vt, 14, 21)} z={16.3} dir={-1} />
    <Traffic vt={vt} />
    <Walkers vt={vt} />
    <Crows vt={vt} />
    <DustMotes vt={vt} />
  </group>
);
