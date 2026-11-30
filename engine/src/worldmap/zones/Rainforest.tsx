// Zone: RAINFOREST. Dense layered canopy (flat-disc crowns on tall trunks, giant emergent trees), ferns and palms in the understory,
// a winding river, a lagoon, a stepped stone temple in a clearing and a few huts. Natural blob outline (no square footprint).
// Local to the zone centre; footprint ~700 m. All repeated props are instanced.
import React, { useMemo } from "react";
import { PAL, flatMat } from "../../three/Flat";
import { GroundBlob, Instanced, inBlob, layerMat, rnd, type Inst, type V3 } from "./common";

const BASE = 520, SEED = 5.7;
const LAGOON = { x: 110, z: -130, r: 30 }, TEMPLE = { x: -120, z: 90 };
const riverX = (z: number) => 40 * Math.sin(z / 75) + 20 * Math.sin(z / 31 + 1) - 20;
const GREENS = ["#2f7a38", "#2a6b34", "#3f8f3a", "#256030", "#4b9a40"], FERN = ["#58b04a", "#6bc255", "#3f9a3a"];
const clear = (x: number, z: number, pad = 0) =>
  Math.abs(x - riverX(z)) > 12 + pad && Math.hypot(x - LAGOON.x, z - LAGOON.z) > LAGOON.r + 8 + pad && Math.hypot(x - TEMPLE.x, z - TEMPLE.z) > 42 + pad;

let _cache: ReturnType<typeof build> | null = null;
const build = () => {
    const trunks: Inst[] = [], crowns: Inst[] = [], crowns2: Inst[] = [], giantT: Inst[] = [], giantC: Inst[] = [], ferns: Inst[] = [], palmT: Inst[] = [], palmL: Inst[] = [], rocks: Inst[] = [], flowers: Inst[] = [];
    for (let i = 0, n = 0; i < 14000 && n < 3600; i++) {
      const x = (rnd(`tx${i}`) - 0.5) * 2 * BASE * 1.15, z = (rnd(`tz${i}`) - 0.5) * 2 * BASE * 1.15;
      if (!inBlob(x, z, BASE, SEED, 14) || !clear(x, z)) continue;
      n++;
      const s = 0.8 + rnd(`ts${i}`) * 0.9, h = (9 + rnd(`th${i}`) * 7) * s, c = GREENS[i % 5];
      trunks.push({ p: [x, h / 2, z], s: [0.9 * s, h, 0.9 * s], c: "#5b4632" });
      crowns.push({ p: [x, h + 1.2 * s, z], s: [6.2 * s, 2.6 * s, 6.2 * s], c });
      crowns2.push({ p: [x + 1.2 * s, h + 3.4 * s, z - 0.8 * s], s: [4 * s, 2.2 * s, 4 * s], c: GREENS[(i + 2) % 5] });
    }
    for (let i = 0; i < 140; i++) { // giant emergent trees poking above the canopy
      const x = (rnd(`gx${i}`) - 0.5) * 2 * BASE, z = (rnd(`gz${i}`) - 0.5) * 2 * BASE, h = 34 + rnd(`gh${i}`) * 22;
      if (!inBlob(x, z, BASE, SEED, 30) || !clear(x, z, 8)) continue;
      giantT.push({ p: [x, h / 2, z], s: [2.4, h, 2.4], c: "#6b5440" }, { p: [x, 2.5, z], s: [5.5, 5, 5.5], c: "#6b5440" });
      giantC.push({ p: [x, h + 2, z], s: [15, 5, 15], c: GREENS[i % 5] }, { p: [x + 2, h + 6, z + 1], s: [9, 4, 9], c: GREENS[(i + 3) % 5] });
    }
    for (let i = 0; i < 3300; i++) { // ferns / broadleaf bushes
      const x = (rnd(`fx${i}`) - 0.5) * 2 * BASE * 1.15, z = (rnd(`fz${i}`) - 0.5) * 2 * BASE * 1.15, s = 0.8 + rnd(`fs${i}`) * 1.4;
      if (!inBlob(x, z, BASE, SEED, 6) || !clear(x, z, -4)) continue;
      ferns.push({ p: [x, s * 0.5, z], s: [s * 1.6, s, s * 1.6], c: FERN[i % 3], ry: i });
      if (i % 9 === 0) flowers.push({ p: [x + 1, s * 1.1, z], s: [0.7, 0.7, 0.7], c: ["#e8456b", "#f4d35e", "#f08a3c", "#b45be0"][i % 4] });
    }
    for (let i = 0; i < 200; i++) { // palms along the river and lagoon
      const z = (rnd(`pz${i}`) - 0.5) * 2 * BASE * 0.9, side = i % 2 ? 1 : -1, x = riverX(z) + side * (16 + rnd(`px${i}`) * 14), h = 7 + rnd(`ph${i}`) * 4;
      if (!inBlob(x, z, BASE, SEED, 10)) continue;
      palmT.push({ p: [x, h / 2, z], s: [0.45, h, 0.45], c: "#8a6a48" });
      for (let l = 0; l < 4; l++) palmL.push({ p: [x + Math.cos(l * 1.6) * 1.8, h + 0.2, z + Math.sin(l * 1.6) * 1.8], s: [3.6, 0.7, 1.1], c: "#3f9a3a", ry: -l * 1.6 });
    }
    for (let i = 0; i < 300; i++) {
      const z = (rnd(`rz${i}`) - 0.5) * 2 * BASE, x = riverX(z) + (rnd(`rx${i}`) < 0.5 ? -1 : 1) * (8 + rnd(`rw${i}`) * 4), s = 0.8 + rnd(`rs${i}`) * 2.2;
      if (!inBlob(x, z, BASE, SEED, 10)) continue;
      rocks.push({ p: [x, s * 0.4, z], s: [s * 1.3, s * 0.9, s], c: ["#6f7a70", "#5f6a62", "#7f8a7e"][i % 3], ry: i });
    }
    const segs = Array.from({ length: 92 }, (_, i) => {
      const z0 = -BASE * 1.15 + i * 13, z1 = z0 + 13, x0 = riverX(z0), x1 = riverX(z1);
      return { cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, len: Math.hypot(x1 - x0, 13) + 2, ang: Math.atan2(x1 - x0, 13), z: z0 };
    }).filter((s) => inBlob(s.cx, s.cz, BASE, SEED, 0));
    return { trunks, crowns, crowns2, giantT, giantC, ferns, palmT, palmL, rocks, flowers, segs };
};
/** Deterministic layout (cached): shared by the renderer, the solids registry and physics. */
export const rainforestLayout = () => (_cache ??= build());

export const Rainforest: React.FC<{ t: number; center: V3 }> = () => {
  const d = rainforestLayout();
  return (
    <group>
      <GroundBlob base={BASE + 30} seed={SEED} colors={["#4f8f45", "#3a7a3a", "#2f6b34", "#285c2e"]} layer={1} />
      {/* river: rotated strips following the centreline, bank strip under it */}
      {d.segs.map((s, i) => (
        <group key={i} position={[s.cx, 0.2, s.cz]} rotation={[0, s.ang, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} material={layerMat("#8a7a52", 12)}><planeGeometry args={[19, s.len]} /></mesh>
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={layerMat("#2f8fa8", 14)}><planeGeometry args={[13, s.len]} /></mesh>
        </group>
      ))}
      <mesh position={[LAGOON.x, 0.2, LAGOON.z]} rotation={[-Math.PI / 2, 0, 0]} material={layerMat("#8a7a52", 12)}><circleGeometry args={[LAGOON.r + 5, 10]} /></mesh>
      <mesh position={[LAGOON.x, 0.22, LAGOON.z]} rotation={[-Math.PI / 2, 0, 0]} material={layerMat("#2a86a0", 14)}><circleGeometry args={[LAGOON.r, 10]} /></mesh>
      {/* clearing + stepped stone temple */}
      <mesh position={[TEMPLE.x, 0.2, TEMPLE.z]} rotation={[-Math.PI / 2, 0, 0]} material={layerMat("#a8946a", 12)}><circleGeometry args={[46, 10]} /></mesh>
      <group position={[TEMPLE.x, 0, TEMPLE.z]}>
        {[0, 1, 2, 3, 4].map((k) => <mesh key={k} position={[0, 2.2 + k * 4.4, 0]} castShadow receiveShadow material={flatMat(k % 2 ? "#9aa597" : "#8a9788")}><boxGeometry args={[34 - k * 6, 4.4, 34 - k * 6]} /></mesh>)}
        <mesh position={[0, 24, 0]} castShadow material={flatMat("#7a8878")}><boxGeometry args={[7, 4, 7]} /></mesh>
        <mesh position={[0, 11, 17.2]} material={flatMat("#6c7a6a")}><boxGeometry args={[6, 22, 0.8]} /></mesh>
        {[[-22, 18], [22, 18], [-22, -18], [22, -18]].map(([x, z], i) => <mesh key={i} position={[x, 3, z]} castShadow material={flatMat("#8a9788")}><cylinderGeometry args={[1.4, 1.6, 6, 6]} /></mesh>)}
      </group>
      {/* huts by the lagoon */}
      {[0, 1, 2, 3].map((i) => (
        <group key={i} position={[LAGOON.x - 52 + i * 15, 0, LAGOON.z + 46 + (i % 2) * 9]}>
          <mesh position={[0, 1.8, 0]} castShadow material={flatMat("#8a5a34")}><cylinderGeometry args={[3.4, 3.4, 3.6, 7]} /></mesh>
          <mesh position={[0, 5, 0]} castShadow material={flatMat("#c9a25a")}><coneGeometry args={[4.6, 3.4, 7]} /></mesh>
        </group>
      ))}
      <mesh position={[LAGOON.x - 52, 0.5, LAGOON.z + 28]} material={flatMat(PAL.brown)}><boxGeometry args={[7, 1, 2.2]} /></mesh>
      <Instanced cls="tree" items={d.trunks} kind="cyl" /><Instanced cls="tree" items={d.crowns} kind="cyl" /><Instanced cls="tree" items={d.crowns2} kind="cyl" />
      <Instanced cls="tree" items={d.giantT} kind="cyl" /><Instanced cls="tree" items={d.giantC} kind="cyl" /><Instanced cls="tree" items={d.ferns} kind="cone" /><Instanced cls="tree" items={d.flowers} />
      <Instanced cls="tree" items={d.palmT} kind="cyl" /><Instanced cls="tree" items={d.palmL} /><Instanced items={d.rocks} />
    </group>
  );
};
