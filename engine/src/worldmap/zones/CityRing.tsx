// CITY RING: the residential neighbourhood that wraps the city (r ~ 380 .. 800 m around the downtown centre). Same 70 m street grid
// as City.tsx so streets run on from the downtown, rows of houses facing every street, parks, shops near the centre, gardens and street
// trees, thinning to scattered homesteads at the rim, then the Countryside takes over. Natural blob outline. Local to the city centre.
import React, { useMemo } from "react";
import { PAL } from "../../three/Flat";
import { GroundPatches } from "./Countryside";
import { Instanced, inBlob, rnd, type Inst } from "./common";
import { FOOTPRINTS } from "./layout";

const CITY_BASE = 340, CITY_SEED = 6.4, BASE = 800, SEED = 7.1, PITCH = 70, CX = 480, CZ = -600;
const WALLS = ["#e9e1d4", "#d8c9a8", "#c9d6e2", "#e6b9a0", "#c7d9b5", "#f0e2c6"], ROOFS = ["#8a3b32", "#4d5b73", "#6b4a35", "#5d3a55"];
const LEAF = ["#3f8f3a", "#58b04a", "#2f7a38"], LAWN = ["#4aa143", "#5db04e", "#3f9a3a", "#55a84a"], CARS = ["#e0483f", "#3b7fd4", "#f4d35e", "#2f9c8e", "#9aa7b4", "#f2f2f2"];
const inSpine = (x: number, z: number) => FOOTPRINTS.slice(0, 2).some((f) => f.kind === "rect" && x > f.x0 - 20 && x < f.x1 + 20 && z > f.z0 - 20 && z < f.z1 + 20);
const K0 = -12, K1 = 11;

let _cache: ReturnType<typeof build> | null = null;
const build = () => {
    const bodies: Inst[] = [], roofs: Inst[] = [], trunks: Inst[] = [], crowns: Inst[] = [], cars: Inst[] = [], shops: Inst[] = [], hedges: Inst[] = [];
    const lawns: { x: number; z: number; w: number; d: number; c: string }[] = [], shoulder: typeof lawns = [], asphalt: typeof lawns = [], dashes: typeof lawns = [];
    const blockOk = (i: number, j: number) => {
      const bx = i * PITCH, bz = j * PITCH;
      return bz + CZ > -905 && !inBlob(bx, bz, CITY_BASE, CITY_SEED, 38) && !(Math.abs(i) <= 2 && Math.abs(j) <= 1) && inBlob(bx, bz, BASE, SEED, 36) && !inSpine(bx + CX, bz + CZ);
    };
    for (let i = K0; i <= K1; i++) for (let j = K0; j <= K1; j++) {
      if (!blockOk(i, j)) continue;
      const bx = i * PITCH, bz = j * PITCH, dist = Math.hypot(bx, bz), t = Math.min(1, Math.max(0, (dist - 380) / 420)), id = `${i}_${j}`, roll = rnd(`rb${id}`);
      lawns.push({ x: bx, z: bz, w: 56, d: 56, c: roll < 0.1 ? "#5fb856" : LAWN[Math.floor(rnd(`rl${id}`) * 4)] });
      if (roll < 0.1) { // park
        for (let k = 0; k < 12; k++) { const x = bx + (rnd(`px${id}${k}`) - 0.5) * 48, z = bz + (rnd(`pz${id}${k}`) - 0.5) * 48, h = 5 + rnd(`ph${id}${k}`) * 3; trunks.push({ p: [x, h / 2, z], s: [0.4, h, 0.4], c: PAL.brown }); crowns.push({ p: [x, h + 1.6, z], s: [2.8, 4.6, 2.8], c: LEAF[k % 3] }); }
        continue;
      }
      if (roll < 0.17 && dist < 600) { // shops / apartments strip
        for (let k = 0; k < 3; k++) { const h = 9 + rnd(`sh${id}${k}`) * 9; shops.push({ p: [bx - 16 + k * 16, h / 2, bz + (k % 2 ? 6 : -6)], s: [13, h, 17], c: ["#d8cfc2", "#c9d1d9", "#b9a999", "#d9c9a8"][k % 4] }); }
        continue;
      }
      for (const side of [-1, 1]) for (let k = 0; k < 4; k++) {
        if (rnd(`ho${id}${side}${k}`) < t * 0.55) continue; // thin out toward the rim
        const hx = bx - 21 + k * 14 + (rnd(`jx${id}${side}${k}`) - 0.5) * 2, hz = bz + side * 17, w = 8.5 + rnd(`hw${id}${side}${k}`) * 2, dd = 7 + rnd(`hd${id}${side}${k}`) * 1.2, h = 4.6 + rnd(`hh${id}${side}${k}`) * 1.4, yaw = side > 0 ? Math.PI : 0;
        bodies.push({ p: [hx, h / 2, hz], s: [w, h, dd], c: WALLS[Math.floor(rnd(`hc${id}${side}${k}`) * 6)] });
        roofs.push({ p: [hx, h + 1.5, hz], s: [w * 0.78, 3, dd * 0.88], c: ROOFS[Math.floor(rnd(`hr${id}${side}${k}`) * 4)], ry: yaw });
        if (k % 2 === 0) { const th = 3.5 + rnd(`th${id}${side}${k}`) * 2.5; trunks.push({ p: [hx + 6, th / 2, hz + side * 7], s: [0.3, th, 0.3], c: PAL.brown }); crowns.push({ p: [hx + 6, th + 1.4, hz + side * 7], s: [2.2, 3.8, 2.2], c: LEAF[(k + i) & 1 ? 0 : 1] }); }
        if (k === 1 && rnd(`hg${id}${side}`) > 0.5) hedges.push({ p: [hx, 0.5, hz + side * 9.4], s: [9, 1, 0.8], c: "#2f7a38" });
      }
    }
    // streets: instanced 20 m segments for every grid line, only beside an accepted block (so streets end in the fringe, not as straight spokes)
    const near = (x: number, z: number) => { const i = Math.round(x / PITCH), j = Math.round(z / PITCH); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (blockOk(i + a, j + b)) return true; return false; };
    for (let k = K0; k <= K1; k++) {
      const c = 35 + k * PITCH;
      for (let s = K0 * PITCH; s < (K1 + 1) * PITCH; s += 20) {
        for (const ax of ["z", "x"] as const) {
          const x = ax === "z" ? c : s + 10, z = ax === "z" ? s + 10 : c;
          if (z + CZ < -905 || !near(x, z) || !inBlob(x, z, BASE, SEED, 10) || inBlob(x, z, CITY_BASE, CITY_SEED, 0) && Math.abs(x) < 190 && Math.abs(z) < 150) continue;
          if (inBlob(x, z, CITY_BASE, CITY_SEED, 10)) continue; // city draws its own streets
          if (inSpine(x + CX, z + CZ)) continue;
          const alongZ = ax === "z";
          shoulder.push({ x, z, w: alongZ ? 15 : 21, d: alongZ ? 21 : 15, c: "#b9b4a8" }); asphalt.push({ x, z, w: alongZ ? 11 : 21, d: alongZ ? 21 : 11, c: "#4d5560" });
          if (rnd(`rc${x}${z}`) < 0.4) cars.push({ p: alongZ ? [x + (rnd(`rl${x}${z}`) < 0.5 ? -2.2 : 2.2), 0.8, z] : [x, 0.8, z + (rnd(`rl${x}${z}`) < 0.5 ? -2.2 : 2.2)], s: alongZ ? [1.9, 1.5, 4.4] : [4.4, 1.5, 1.9], c: CARS[Math.floor(rnd(`rcc${x}${z}`) * 6)] });
        }
      }
    }
    return { bodies, roofs, trunks, crowns, cars, shops, hedges, lawns, shoulder, asphalt, dashes };
};
/** Deterministic layout (cached): shared by the renderer, the solids registry and physics. */
export const cityRingLayout = () => (_cache ??= build());

export const CityRing: React.FC = () => {
  const d = cityRingLayout();
  const P = (items: { x: number; z: number; w: number; d: number; c: string }[], y: number, off: number) => <GroundPatches items={items} y={y} off={off} />;
  return (
    <group>
      {P(d.lawns, 0.025, 0.7)}{P(d.shoulder, 0.03, 0.9)}{P(d.asphalt, 0.04, 1.0)}
      <Instanced items={d.bodies} facade="house" /><Instanced items={d.roofs} kind="cone" /><Instanced items={d.shops} facade="shop" /><Instanced items={d.hedges} />
      <Instanced items={d.trunks} kind="cyl" /><Instanced items={d.crowns} kind="cone" /><Instanced items={d.cars} />
    </group>
  );
};
