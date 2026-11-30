// Zone: FARMLAND. Patchwork of crop fields (striped rows), pasture with fences, two farmsteads (barn, silo, house), a windmill, hay bales,
// tractors, hedgerow tree lines and a dirt road. Local to the zone centre; footprint about 600 x 600 m. Mostly instanced and flat, so it is cheap.
import React, { useMemo } from "react";
import { PAL, flatMat } from "../../three/Flat";
import { GroundBlob, GroundRect, Instanced, inBlob, rnd, type Inst, type V3 } from "./common";

const CROPS = ["#c9c45a", "#8fb85a", "#6aa84f", "#d9b24a", "#4f9a46", "#b7a24a"];
const HALF = 290, BASE = 335, SEED = 4.1;
/** Extent [lo, hi] along a road line that lies inside the blob, so roads end in the pasture fringe (axis "z": x fixed at c, runs in z). */
const chord = (c: number, axis: "x" | "z") => {
  let lo = 1e9, hi = -1e9;
  for (let s = -450; s <= 450; s += 6) if (inBlob(axis === "z" ? c : s, axis === "z" ? s : c, BASE, SEED, 6)) { lo = Math.min(lo, s); hi = Math.max(hi, s); }
  return [lo, hi];
};

const Farmstead: React.FC<{ p: V3; yaw: number; seed: string }> = ({ p, yaw, seed }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <mesh position={[0, 4, 0]} castShadow receiveShadow material={flatMat("#b23a32")}><boxGeometry args={[16, 8, 11]} /></mesh>
    <mesh position={[0, 9.4, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.55, 1, 1]} castShadow material={flatMat("#5d4a3c")}><coneGeometry args={[8.6, 4.6, 4]} /></mesh>
    <mesh position={[0, 3, 5.55]} material={flatMat("#f1ece2")}><boxGeometry args={[6, 6, 0.2]} /></mesh>
    <mesh position={[21, 8, -2]} castShadow material={flatMat("#aab4bd")}><cylinderGeometry args={[3, 3, 16, 8]} /></mesh>
    <mesh position={[21, 17, -2]} castShadow material={flatMat("#8892a0")}><sphereGeometry args={[3, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    <mesh position={[-22, 3, 8]} castShadow receiveShadow material={flatMat("#e9e1d4")}><boxGeometry args={[10, 6, 8]} /></mesh>
    <mesh position={[-22, 7.2, 8]} rotation={[0, Math.PI / 4, 0]} castShadow material={flatMat("#8a3b32")}><coneGeometry args={[7.6, 3.4, 4]} /></mesh>
    <mesh position={[0, 0.05, 16]} rotation={[-Math.PI / 2, 0, 0]} material={flatMat("#a98c63")}><planeGeometry args={[60, 20]} /></mesh>
    {rnd(seed) > -1 && <mesh position={[10, 1.3, 14]} castShadow material={flatMat("#2f8f4a")}><boxGeometry args={[4, 2.4, 2.2]} /></mesh>}
  </group>
);

const Windmill: React.FC<{ p: V3; t: number }> = ({ p, t }) => (
  <group position={p}>
    <mesh position={[0, 9, 0]} castShadow material={flatMat("#e8e2d2")}><cylinderGeometry args={[1.6, 3, 18, 6]} /></mesh>
    <group position={[0, 17, 2.4]} rotation={[0, 0, t * 0.9]}>
      {[0, 1, 2, 3].map((i) => <mesh key={i} position={[0, 0, 0]} rotation={[0, 0, (i * Math.PI) / 2]}><group><mesh position={[0, 5.5, 0]} castShadow material={flatMat("#f4f1ea")}><boxGeometry args={[1.4, 10, 0.2]} /></mesh></group></mesh>)}
    </group>
  </group>
);

export const Farmland: React.FC<{ t: number; center: V3 }> = ({ t }) => {
  const d = useMemo(() => {
    const fields: { x: number; z: number; w: number; d: number; c: string; rows: boolean }[] = [];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { // jittered 100 m grid, with 100 m gaps skipped for roads
      const w = 78 + rnd(`fw${i}${j}`) * 14, dd = 78 + rnd(`fd${i}${j}`) * 14;
      fields.push({ x: -HALF + 50 + i * 100 + (rnd(`fx${i}${j}`) - 0.5) * 6, z: -HALF + 50 + j * 100 + (rnd(`fz${i}${j}`) - 0.5) * 6, w, d: dd, c: CROPS[Math.floor(rnd(`fc${i}${j}`) * CROPS.length)], rows: rnd(`fr${i}${j}`) > 0.25 });
    }
    const rows: Inst[] = [], fence: Inst[] = [], bales: Inst[] = [], trunks: Inst[] = [], crowns: Inst[] = [], sheep: Inst[] = [], tractors: Inst[] = [];
    fields.splice(0, fields.length, ...fields.filter((f) => inBlob(f.x, f.z, BASE, SEED, Math.max(f.w, f.d) * 0.5)));
    fields.forEach((f, k) => {
      if (f.rows) for (let r = 0; r < 12; r++) rows.push({ p: [f.x - f.w / 2 + 4 + r * ((f.w - 8) / 11), 0.45, f.z], s: [1.6, 0.5, f.d - 8], c: shade(f.c) });
      // post-and-rail fence on the far edge of each field
      for (let p = 0; p < 8; p++) fence.push({ p: [f.x - f.w / 2 + p * (f.w / 7), 0.8, f.z + f.d / 2 + 1.4], s: [0.25, 1.6, 0.25], c: "#7a5a3a" });
      fence.push({ p: [f.x, 1.2, f.z + f.d / 2 + 1.4], s: [f.w, 0.15, 0.15], c: "#8a6a48" });
      if (k % 5 === 0) for (let b = 0; b < 5; b++) bales.push({ p: [f.x - 20 + b * 10, 1.3, f.z + (b % 2) * 8], s: [2.6, 2.6, 2.6], c: "#e0c46a", ry: b });
      if (k % 7 === 3) tractors.push({ p: [f.x, 1.2, f.z], s: [4.2, 2.4, 2.2], c: ["#2f8f4a", "#c0392b", "#2a6fb0"][k % 3], ry: 0.4 + k });
      if (!f.rows) for (let s = 0; s < 7; s++) sheep.push({ p: [f.x + (rnd(`sx${k}${s}`) - 0.5) * 60, 0.7, f.z + (rnd(`sz${k}${s}`) - 0.5) * 60], s: [1.8, 1.1, 1], c: "#f2efe8", ry: s });
    });
    for (let i = 0; i < 110; i++) { // hedgerow tree lines along the 100 m gaps
      const lane = i % 2 === 0, a = -HALF + (Math.floor(i / 2) % 6) * 100 + 100, b = -HALF + rnd(`hb${i}`) * 2 * HALF, h = 4.5 + rnd(`hh${i}`) * 3;
      const x = lane ? a : b, z = lane ? b : a;
      if (!inBlob(x, z, BASE, SEED, 8)) continue;
      trunks.push({ p: [x, h / 2, z], s: [0.4, h, 0.4], c: PAL.brown });
      crowns.push({ p: [x, h + 1.6, z], s: [2.8, 4.6, 2.8], c: ["#3f8f3a", "#58b04a", "#2f7a38"][i % 3] });
    }
    return { fields, rows, fence, bales, trunks, crowns, sheep, tractors };
  }, []);
  return (
    <group>
      <GroundBlob base={BASE + 40} seed={SEED} colors={["#6fae4f", "#7db856", "#8bbf5c"]} layer={1} />
      {/* dirt roads in the gaps between fields */}
      {[0, 1, 2, 3, 4].map((i) => { const c = -HALF + 100 + i * 100, [lo, hi] = chord(c, "x"); return <GroundRect key={`rz${i}`} x={(lo + hi) / 2} z={c} w={hi - lo} d={7} color="#a98c63" layer={10} y={0.03} />; })}
      {[0, 1, 2, 3, 4].map((i) => { const c = -HALF + 100 + i * 100, [lo, hi] = chord(c, "z"); return <GroundRect key={`rx${i}`} x={c} z={(lo + hi) / 2} w={7} d={hi - lo} color="#a98c63" layer={10} y={0.03} />; })}
      {d.fields.map((f, i) => <GroundRect key={i} x={f.x} z={f.z} w={f.w} d={f.d} color={f.c} layer={8} y={0.02} />)}
      <Farmstead p={[-150, 0, -150]} yaw={0.2} seed="fa" />
      <Farmstead p={[160, 0, 120]} yaw={-0.4} seed="fb" />
      <Windmill p={[60, 0, -60]} t={t} />
      <Instanced items={d.rows} /><Instanced items={d.fence} /><Instanced items={d.bales} kind="cyl" /><Instanced items={d.tractors} />
      <Instanced items={d.sheep} /><Instanced items={d.trunks} kind="cyl" /><Instanced items={d.crowns} kind="cone" />
    </group>
  );
};

function shade(hex: string) {
  const n = parseInt(hex.slice(1), 16), f = (v: number) => Math.max(0, Math.round(v * 0.82)).toString(16).padStart(2, "0");
  return `#${f((n >> 16) & 255)}${f((n >> 8) & 255)}${f(n & 255)}`;
}
