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
    const bodies: Inst[] = [], roofs: Inst[] = [], trunks: Inst[] = [], crowns: Inst[] = [], cars: Inst[] = [], shops: Inst[] = [], hedges: Inst[] = [], details: Inst[] = [], fence: Inst[] = [], drives: { x: number; z: number; w: number; d: number; c: string }[] = [];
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
        bodies.push({ p: [hx, h / 2, hz], s: [w, h, dd], c: WALLS[Math.floor(rnd(`hc${id}${side}${k}`) * 6)], meta: ROOFS[Math.floor(rnd(`hr${id}${side}${k}`) * 4)] });
        roofs.push({ p: [hx, h + 1.5, hz], s: [w * 0.78, 3, dd * 0.88], c: ROOFS[Math.floor(rnd(`hr${id}${side}${k}`) * 4)], ry: yaw });
        if (k % 2 === 0) { const th = 3.5 + rnd(`th${id}${side}${k}`) * 2.5; trunks.push({ p: [hx + 6, th / 2, hz + side * 7], s: [0.3, th, 0.3], c: PAL.brown }); crowns.push({ p: [hx + 6, th + 1.4, hz + side * 7], s: [2.2, 3.8, 2.2], c: LEAF[(k + i) & 1 ? 0 : 1] }); }
        if (k === 1 && rnd(`hg${id}${side}`) > 0.5) hedges.push({ p: [hx, 0.5, hz + side * 9.4], s: [9, 1, 0.8], c: "#2f7a38" });
        { // house detail: door + step, chimney, garage + driveway + car, front fence, hedge, back yard (trees, shed, pool, flowers), mailbox
          const sx = side, wall = WALLS[Math.floor(rnd(`hc${id}${side}${k}`) * 6)], dxs = rnd(`dr${id}${side}${k}`) < 0.5 ? -1 : 1;
          details.push({ p: [hx - dxs * w * 0.22, 1.1, hz + sx * (dd / 2 + 0.07)], s: [1.3, 2.2, 0.16], c: "#5a3b2a" }, { p: [hx - dxs * w * 0.22, 0.15, hz + sx * (dd / 2 + 0.6)], s: [2.2, 0.3, 1.1], c: "#b9b4a8" }, { p: [hx + w * 0.2, h + 3.4, hz - sx * 0.6], s: [1, 2.8, 1], c: "#7a4a3a" });
          const gx = hx + dxs * (w / 2 + 1.9), hasGarage = rnd(`gar${id}${side}${k}`) < 0.55, drx = hasGarage ? gx : hx - dxs * w * 0.22;
          if (hasGarage) { bodies.push({ p: [gx, 1.5, hz], s: [3.8, 3, dd * 0.82], c: wall }); details.push({ p: [gx, 3.15, hz], s: [4.2, 0.3, dd * 0.82 + 0.5], c: "#6b5d52" }, { p: [gx, 1.1, hz + sx * (dd * 0.41 + 0.07)], s: [3, 2.2, 0.16], c: "#d8d8d4" }); }
          const dz0 = hz + sx * (dd / 2 + 0.6), dz1 = bz + sx * 27, dl = Math.abs(dz1 - dz0);
          drives.push({ x: drx, z: (dz0 + dz1) / 2, w: 3.4, d: dl, c: "#9a9a96" });
          if (rnd(`car${id}${side}${k}`) < 0.55) cars.push({ p: [drx, 0.8, (dz0 + dz1) / 2], s: [1.9, 1.5, 4.4], c: CARS[Math.floor(rnd(`cc${id}${side}${k}`) * 6)] });
          for (let p = -3; p <= 3; p++) { const fx = hx + p * 2.3; if (Math.abs(fx - drx) < 2.4) continue; fence.push({ p: [fx, 0.5, bz + sx * 26.4], s: [0.18, 1, 0.18], c: PAL.white }); }
          fence.push({ p: [hx, 0.75, bz + sx * 26.4], s: [14, 0.12, 0.12], c: PAL.white });
          if (k < 3) hedges.push({ p: [hx + 7, 0.65, bz + sx * 14], s: [0.9, 1.3, 25], c: "#2f7a38" });
          for (let q = 0; q < 2; q++) { const tx = hx - 5 + q * 10 + (rnd(`yx${id}${side}${k}${q}`) - 0.5) * 3, tz = hz - sx * (8 + rnd(`yz${id}${side}${k}${q}`) * 6), th = 4.5 + rnd(`yh${id}${side}${k}${q}`) * 4; trunks.push({ p: [tx, th / 2, tz], s: [0.35, th, 0.35], c: PAL.brown }); crowns.push({ p: [tx, th + 1.8, tz], s: [3.1, 5, 3.1], c: LEAF[(k + q + i) % 3] }); }
          if (rnd(`shd${id}${side}${k}`) < 0.35) details.push({ p: [hx + 3.5, 1.2, hz - sx * 11.5], s: [3, 2.4, 2.6], c: ["#9aa7b4", "#a8613f", "#d8cfc2"][k % 3] }, { p: [hx + 3.5, 2.6, hz - sx * 11.5], s: [3.4, 0.4, 3], c: "#5d4a3c" });
          if (rnd(`pol${id}${side}${k}`) < 0.12) details.push({ p: [hx - 3, 0.12, hz - sx * 10], s: [6.5, 0.3, 4], c: "#3fb4d8" }, { p: [hx - 3, 0.08, hz - sx * 10], s: [7.5, 0.2, 5], c: "#e8e2d2" });
          for (let q = 0; q < 3; q++) details.push({ p: [hx - dxs * w * 0.22 + (q - 1) * 1.1 + dxs * 2.4, 0.3, hz + sx * (dd / 2 + 1.3)], s: [0.5, 0.5, 0.5], c: ["#e8456b", "#f4d35e", "#b45be0"][q] });
          details.push({ p: [drx + 2.2, 0.55, bz + sx * 27.2], s: [0.35, 1.1, 0.35], c: "#3b7fd4" });
        }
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
    return { bodies, roofs, trunks, crowns, cars, shops, hedges, details, fence, drives, lawns, shoulder, asphalt, dashes };
};
/** Deterministic layout (cached): shared by the renderer, the solids registry and physics. */
export const cityRingLayout = () => (_cache ??= build());

export const CityRing: React.FC = () => {
  const d = cityRingLayout();
  const P = (items: { x: number; z: number; w: number; d: number; c: string }[], y: number, off: number) => <GroundPatches items={items} y={y} off={off} />;
  return (
    <group>
      {P(d.lawns, 0.025, 0.7)}{P(d.drives, 0.028, 0.8)}{P(d.shoulder, 0.03, 0.9)}{P(d.asphalt, 0.04, 1.0)}
      <Instanced cls="house" items={d.bodies} facade="house" /><Instanced cls="house" items={d.roofs} kind="cone" /><Instanced cls="building" items={d.shops} facade="shop" /><Instanced cls="tree" items={d.hedges} />
      <Instanced cls="tree" items={d.trunks} kind="cyl" /><Instanced cls="tree" items={d.crowns} kind="cone" /><Instanced cls="car" items={d.cars} /><Instanced cls="house" items={d.details} /><Instanced cls="tree" items={d.fence} />
    </group>
  );
};
