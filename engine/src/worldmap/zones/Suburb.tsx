// Zone: SUBURB STRIP. The street keeps going from the neighbourhood (z -160) to the shore (z -800): rows of houses, lawns, trees, parked
// cars, cross streets and a few fields. Everything is instanced (one draw call per kind), so it stays cheap when seen from 150 m up.
// Local coordinates: zone centre is (0, 0, -480); local z spans +320 .. -320.
import React, { useMemo } from "react";
import { PAL } from "../../three/Flat";
import { CrossStreet, GroundRect, Instanced, Street, rnd, type Inst, type V3 } from "./common";

const WALLS = ["#e9e1d4", "#d8c9a8", "#c9d6e2", "#e6b9a0", "#c7d9b5", "#f0e2c6"], ROOFS = ["#8a3b32", "#4d5b73", "#6b4a35", "#5d3a55"];
const LEAF = ["#3f8f3a", "#58b04a", "#2f7a38"], LAWN = ["#4aa143", "#5db04e", "#3f9a3a"];
const CARS = ["#e0483f", "#3b7fd4", "#f4d35e", "#2f9c8e", "#9aa7b4", "#f2f2f2"];

let _cache: ReturnType<typeof build> | null = null;
const build = () => {
    const bodies: Inst[] = [], roofs: Inst[] = [], windows: Inst[] = [], trunks: Inst[] = [], crowns: Inst[] = [], lawns: Inst[] = [], cars: Inst[] = [], fields: { x: number; z: number; w: number; d: number; c: string }[] = [];
    const crossAt = [-250, -370, -490, -610, -730].map((z) => z + 480), lots: { x: number; z: number; yaw: number; id: string }[] = [];
    const isCross = (z: number) => crossAt.some((c) => Math.abs(z - c) < 12);
    // house columns: the main street (x=-24/26) and two outer rows (x=-62/66, -100/104), every 30 m, skipping cross streets
    for (let i = 0; i < 21; i++) {
      const z = 290 - i * 30;
      if (!isCross(z)) { lots.push({ x: -24, z: z - 8, yaw: 0.2, id: `a${i}` }, { x: 26, z: z - 20, yaw: -0.2, id: `b${i}` }); }
      if (!isCross(z)) { lots.push({ x: -62, z: z - 4, yaw: 0.1, id: `c${i}` }, { x: 64, z: z - 16, yaw: -0.1, id: `d${i}` }, { x: -100, z: z - 10, yaw: 0, id: `e${i}` }, { x: 102, z: z - 2, yaw: 0, id: `f${i}` }); }
      // parked cars along the main street
      cars.push({ p: [i % 2 ? 7.6 : -1.9, 0.75, z - 17], s: [4.6, 1.5, 1.9], c: CARS[i % 6], ry: Math.PI / 2 });
      // street trees
      for (const x of [-9, 13]) { const h = 4 + rnd(`st${i}${x}`) * 2; trunks.push({ p: [x, h / 2, z - 3], s: [0.35, h, 0.35], c: PAL.brown }); crowns.push({ p: [x, h + 1.6, z - 3], s: [2.4, 4.2, 2.4], c: LEAF[i % 3] }); }
    }
    lots.forEach((l, i) => {
      const w = 8 + rnd(`lw${l.id}`) * 2, dd = 6.5 + rnd(`ld${l.id}`) * 1.5, c = Math.cos(l.yaw), s = Math.sin(l.yaw);
      bodies.push({ p: [l.x, 2.6, l.z], s: [w, 5.2, dd], c: WALLS[Math.floor(rnd(`lc${l.id}`) * 6)], ry: l.yaw });
      roofs.push({ p: [l.x, 6.8, l.z], s: [6.9 * (w / 9), 3.2, 6.9 * (dd / 7)], c: ROOFS[Math.floor(rnd(`lr${l.id}`) * 4)], ry: l.yaw });
      for (const sx of [-2.6, 2.6]) windows.push({ p: [l.x + sx * c + (dd / 2 + 0.05) * s, 3, l.z - sx * s + (dd / 2 + 0.05) * c], s: [1.5, 1.4, 0.15], c: PAL.navy, ry: l.yaw });
      lawns.push({ p: [l.x, 0.03, l.z], s: [w + 14, 0.04, dd + 18], c: LAWN[i % 3] });
      for (const [ox, oz] of [[-6.5, 5], [7, -4.5]] as const) { const h = 3.5 + rnd(`tt${l.id}${ox}`) * 2.5; trunks.push({ p: [l.x + ox, h / 2, l.z + oz], s: [0.3, h, 0.3], c: PAL.brown }); crowns.push({ p: [l.x + ox, h + 1.4, l.z + oz], s: [2.2, 3.8, 2.2], c: LEAF[(i + 1) % 3] }); }
    });
    // fields and parks past the house rows: big flat patches of different greens / crops
    for (let i = 0; i < 14; i++) { const side = -1, x = side * (170 + rnd(`fx${i}`) * 220), z = 300 - rnd(`fz${i}`) * 600; fields.push({ x, z, w: 70 + rnd(`fw${i}`) * 90, d: 50 + rnd(`fd${i}`) * 80, c: ["#8fb85a", "#6aa84f", "#c9c45a", "#4f9a46"][i % 4] }); }
    return { bodies, roofs, windows, trunks, crowns, lawns, cars, fields, crossAt };
};
/** Deterministic layout (cached): shared by the renderer, the solids registry and physics. */
export const suburbLayout = () => (_cache ??= build());

export const SuburbStrip: React.FC<{ t: number; center: V3 }> = () => {
  const d = suburbLayout();
  return (
    <group>
      <Street z0={320} z1={-320} />
      {d.crossAt.map((z, i) => <CrossStreet key={i} z={z} x0={-130} x1={130} />)}
      {d.fields.map((f, i) => <GroundRect key={i} x={f.x} z={f.z} w={f.w} d={f.d} color={f.c} layer={1} y={0.01} />)}
      <Instanced items={d.lawns} /><Instanced cls="house" items={d.bodies} facade="house" /><Instanced cls="house" items={d.roofs} kind="cone" /><Instanced cls="house" items={d.windows} />
      <Instanced cls="tree" items={d.trunks} kind="cyl" /><Instanced cls="tree" items={d.crowns} kind="cone" /><Instanced cls="car" items={d.cars} />
    </group>
  );
};
