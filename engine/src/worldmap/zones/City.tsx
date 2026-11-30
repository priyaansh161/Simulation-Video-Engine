// Zone: CITY. A real city district around the collapsible downtown towers (Downtown.tsx stays the centre): 70 m street grid, blocks of
// mid-rise and low-rise buildings (height falls off with distance from the centre), parks with ponds, a stadium, street trees, lamps,
// cars on every street, rooftop plant. Natural blob outline with a suburban fringe (no square footprint). Local to the zone centre
// (same centre as Downtown). Instanced, so it is cheap from altitude.
import React, { useMemo } from "react";
import { PAL, flatMat } from "../../three/Flat";
import { GroundBlob, GroundRect, Instanced, inBlob, layerMat, rnd, type Inst, type V3 } from "./common";

const BASE = 340, SEED = 6.4, PITCH = 70;
const COLS = ["#c9d1d9", "#a9b4c0", "#d8cfc2", "#b9a999", "#9fb0c4", "#d9d9d6", "#c4b5a2", "#8fa0b3"], CARS = ["#e0483f", "#3b7fd4", "#f4d35e", "#2f9c8e", "#9aa7b4", "#f2f2f2", "#2a2a2e"];
const LEAF = ["#3f8f3a", "#58b04a", "#2f7a38"];
const lines = Array.from({ length: 10 }, (_, k) => 35 + (k - 5) * PITCH);              // street centre lines: -315 .. 315
const inDowntown = (i: number, j: number) => Math.abs(i) <= 2 && Math.abs(j) <= 1;       // Downtown.tsx owns these 15 blocks
const chord = (c: number, axis: "x" | "z") => {
  let lo = 1e9, hi = -1e9;
  for (let s = -420; s <= 420; s += 6) if (inBlob(axis === "z" ? c : s, axis === "z" ? s : c, BASE, SEED, 4)) { lo = Math.min(lo, s); hi = Math.max(hi, s); }
  return [lo, hi];
};

let _cache: ReturnType<typeof build> | null = null;
const build = () => {
    const bodies: Inst[] = [], bands: Inst[] = [], roofs: Inst[] = [], masts: Inst[] = [], trunks: Inst[] = [], crowns: Inst[] = [], cars: Inst[] = [], lamps: Inst[] = [], lawns: { x: number; z: number; c: string }[] = [], ponds: V3[] = [];
    let stadium: V3 | null = null;
    for (let i = -5; i <= 4; i++) for (let j = -5; j <= 4; j++) {
      const bx = i * PITCH, bz = j * PITCH, dist = Math.hypot(bx, bz), id = `${i}_${j}`;
      if (inDowntown(i, j) || !inBlob(bx, bz, BASE, SEED, 38)) continue;
      const roll = rnd(`bk${id}`);
      if (!stadium && dist > 120 && dist < 240 && roll < 0.5) { stadium = [bx, 0, bz]; continue; }
      if (roll < 0.12) { // park block
        lawns.push({ x: bx, z: bz, c: ["#5fb856", "#55a84a", "#6bc255"][(i + j) & 1 ? 0 : 1] });
        for (let k = 0; k < 14; k++) { const x = bx + (rnd(`px${id}${k}`) - 0.5) * 50, z = bz + (rnd(`pz${id}${k}`) - 0.5) * 50, h = 5 + rnd(`ph${id}${k}`) * 3; trunks.push({ p: [x, h / 2, z], s: [0.4, h, 0.4], c: PAL.brown }); crowns.push({ p: [x, h + 1.6, z], s: [2.8, 4.6, 2.8], c: LEAF[k % 3] }); }
        if (roll < 0.06) ponds.push([bx + 8, 0, bz - 6]);
        continue;
      }
      const tall = Math.max(0, 1 - dist / 300), n = dist < 200 ? 2 : 3; // 2x2 or 3x3 buildings per block
      const cell = 52 / n;
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
        const x = bx - 26 + cell * (a + 0.5) + (rnd(`jx${id}${a}${b}`) - 0.5) * 3, z = bz - 26 + cell * (b + 0.5) + (rnd(`jz${id}${a}${b}`) - 0.5) * 3;
        const w = cell * (0.7 + rnd(`w${id}${a}${b}`) * 0.2), h = 9 + rnd(`h${id}${a}${b}`) * 14 + tall * tall * (30 + rnd(`t${id}${a}${b}`) * 90), c = COLS[Math.floor(rnd(`c${id}${a}${b}`) * COLS.length)];
        bodies.push({ p: [x, h / 2, z], s: [w, h, w], c });
        for (let k = 1; k <= Math.min(5, Math.floor(h / 12)); k++) bands.push({ p: [x, k * 11, z], s: [w + 0.3, 3.4, w + 0.3], c: PAL.navy });
        roofs.push({ p: [x + w * 0.2, h + 0.9, z - w * 0.15], s: [w * 0.35, 1.8, w * 0.35], c: "#8a929a" });
        if (h > 70 && rnd(`m${id}${a}${b}`) > 0.5) masts.push({ p: [x, h + 6, z], s: [0.35, 12, 0.35], c: PAL.red });
      }
    }
    // cars and lamps along street lines, clipped to the blob
    lines.forEach((c, li) => {
      const alongZ = (axis: "x" | "z") => { const [lo, hi] = chord(c, axis); for (let s = Math.ceil(lo / 14) * 14; s < hi; s += 14) { const ok = rnd(`cr${axis}${li}${s}`); if (ok < 0.55) { const lane = ok < 0.27 ? -2.2 : 2.2, dist = Math.hypot(axis === "z" ? c : s, axis === "z" ? s : c); if (dist < 330) cars.push({ p: axis === "z" ? [c + lane, 0.8, s] : [s, 0.8, c + lane], s: axis === "z" ? [1.9, 1.5, 4.4] : [4.4, 1.5, 1.9], c: CARS[Math.floor(rnd(`cc${axis}${li}${s}`) * 7)] }); } if (s % 28 === 0) lamps.push({ p: axis === "z" ? [c + 6.2, 3.5, s] : [s, 3.5, c + 6.2], s: [0.25, 7, 0.25], c: "#555a60" }); } };
      alongZ("z"); alongZ("x");
    });
    return { bodies, bands, roofs, masts, trunks, crowns, cars, lamps, lawns, ponds, stadium };
};
/** Deterministic layout (cached): shared by the renderer, the solids registry and physics. */
export const cityLayout = () => (_cache ??= build());

export const City: React.FC<{ t: number; center: V3 }> = () => {
  const d = cityLayout();
  return (
    <group>
      <GroundBlob base={BASE + 40} seed={SEED} colors={["#7f9a6a", "#8d9a88", "#9aa0a0", "#a3a8ab"]} layer={1} />
      {lines.map((x) => { const [lo, hi] = chord(x, "z"); return <group key={`sx${x}`}><GroundRect x={x} z={(lo + hi) / 2} w={15} d={hi - lo} color="#b9b4a8" layer={10} y={0.03} /><GroundRect x={x} z={(lo + hi) / 2} w={11} d={hi - lo} color="#4d5560" layer={11} y={0.04} /></group>; })}
      {lines.map((z) => { const [lo, hi] = chord(z, "x"); return <group key={`sz${z}`}><GroundRect x={(lo + hi) / 2} z={z} w={hi - lo} d={15} color="#b9b4a8" layer={10} y={0.03} /><GroundRect x={(lo + hi) / 2} z={z} w={hi - lo} d={11} color="#4d5560" layer={11} y={0.04} /></group>; })}
      {lines.flatMap((x) => lines.map((z) => ({ x, z }))).filter(({ x, z }) => inBlob(x, z, BASE, SEED, 10)).map(({ x, z }) => <GroundRect key={`i${x}_${z}`} x={x} z={z} w={11} d={11} color="#4d5560" layer={12} y={0.045} />)}
      {d.lawns.map((l, i) => <GroundRect key={`p${i}`} x={l.x} z={l.z} w={56} d={56} color={l.c} layer={5} y={0.03} />)}
      {d.ponds.map((p, i) => <mesh key={i} position={[p[0], 0.2, p[2]]} rotation={[-Math.PI / 2, 0, 0]} material={layerMat("#3f9aa8", 14)}><circleGeometry args={[12, 9]} /></mesh>)}
      {d.stadium && (
        <group position={d.stadium}>
          <mesh position={[0, 4, 0]} castShadow receiveShadow material={flatMat("#c9ced4")}><cylinderGeometry args={[27, 22, 8, 14]} /></mesh>
          <mesh position={[0, 8.1, 0]} rotation={[-Math.PI / 2, 0, 0]} material={flatMat("#4aa143")}><circleGeometry args={[17, 14]} /></mesh>
          {[0, 1, 2, 3].map((k) => <mesh key={k} position={[Math.cos(k * 1.57 + 0.78) * 25, 15, Math.sin(k * 1.57 + 0.78) * 25]} material={flatMat("#8a929a")}><cylinderGeometry args={[0.4, 0.4, 14, 5]} /></mesh>)}
        </group>
      )}
      <Instanced cls="building" items={d.bodies} facade="tower" /><Instanced items={d.roofs} /><Instanced items={d.masts} />
      <Instanced cls="tree" items={d.trunks} kind="cyl" /><Instanced cls="tree" items={d.crowns} kind="cone" /><Instanced cls="car" items={d.cars} /><Instanced items={d.lamps} kind="cyl" />
    </group>
  );
};
