// Countryside filler: the land between zones is never bare grass. 100 m cells (jittered) outside every zone footprint get a field,
// meadow with tree clumps, grove, farmstead, hamlet, pond or scrub; roads link the zones. Fully static + instanced (a few draw calls),
// deterministic, so every video that mounts the land gets the same continuous countryside.
import React, { useMemo } from "react";
import * as THREE from "three";
import { PAL } from "../../three/Flat";
import { Instanced, rnd, type Inst } from "./common";
import { FOOTPRINTS, LAND, inFootprint } from "./layout";

const CELL = 100;
const FIELD = ["#c9c45a", "#8fb85a", "#6aa84f", "#d9b24a", "#4f9a46", "#b7a24a"], MEADOW = ["#5db04e", "#4aa143", "#6bb85a", "#55a84a"];
const LEAF = ["#3f8f3a", "#58b04a", "#2f7a38", "#2f5d46"], WALLS = ["#e9e1d4", "#d8c9a8", "#c9d6e2", "#e6b9a0"], ROOFS = ["#8a3b32", "#4d5b73", "#6b4a35", "#5d3a55"];
type Patch = { x: number; z: number; w: number; d: number; c: string; ry?: number };

/** Instanced flat ground patches (one draw call) with polygon offset: below zone ground layers, above the land plane. */
const GroundPatches: React.FC<{ items: Patch[]; y?: number; off?: number }> = ({ items, y = 0.02, off = 0.6 }) => {
  const mesh = useMemo(() => {
    const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ flatShading: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -off, polygonOffsetUnits: -off }), Math.max(1, items.length));
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
    items.forEach((p, i) => {
      e.set(-Math.PI / 2, 0, p.ry ?? 0, "YXZ"); q.setFromEuler(e);
      m.compose(new THREE.Vector3(p.x, y, p.z), q, new THREE.Vector3(p.w, p.d, 1)); im.setMatrixAt(i, m); im.setColorAt(i, c.set(p.c));
    });
    im.count = items.length; im.receiveShadow = true; im.frustumCulled = false; im.instanceMatrix.needsUpdate = true;
    return im;
  }, [items, y, off]);
  return <primitive object={mesh} />;
};

export const Countryside: React.FC = () => {
  const d = useMemo(() => {
    const patches: Patch[] = [], roads: Patch[] = [], rows: Inst[] = [], trunks: Inst[] = [], crowns: Inst[] = [], bodies: Inst[] = [], roofs: Inst[] = [], bales: Inst[] = [], rocks: Inst[] = [];
    const tree = (x: number, z: number, s: number, c: string) => { const h = (4 + rnd(`tt${x}${z}`) * 3) * s; trunks.push({ p: [x, h / 2, z], s: [0.4 * s, h, 0.4 * s], c: PAL.brown }); crowns.push({ p: [x, h + 1.6 * s, z], s: [2.8 * s, 4.6 * s, 2.8 * s], c }); };
    const house = (x: number, z: number, id: string, yaw: number) => {
      const w = 8 + rnd(`hw${id}`) * 3, h = 4.6 + rnd(`hh${id}`) * 1.4;
      bodies.push({ p: [x, h / 2, z], s: [w, h, w * 0.8], c: WALLS[Math.floor(rnd(`hc${id}`) * 4)], ry: yaw });
      roofs.push({ p: [x, h + 1.5, z], s: [w * 0.78, 3, w * 0.62], c: ROOFS[Math.floor(rnd(`hr${id}`) * 4)], ry: yaw });
    };
    for (let cx = LAND.x0 + CELL / 2; cx < LAND.x1; cx += CELL) for (let cz = LAND.z0 + 40 + CELL / 2; cz < LAND.z1; cz += CELL) {
      const id = `${cx}_${cz}`, x = cx + (rnd(`jx${id}`) - 0.5) * 16, z = cz + (rnd(`jz${id}`) - 0.5) * 16;
      if (inFootprint(x, z, 45)) continue;
      const r = rnd(`ty${id}`), w = 78 + rnd(`w${id}`) * 18, dd = 78 + rnd(`d${id}`) * 18;
      if (r < 0.34) { // crop field with rows, hedgerow trees on two edges
        const c = FIELD[Math.floor(rnd(`c${id}`) * 6)];
        patches.push({ x, z, w, d: dd, c });
        for (let k = 0; k < 6; k++) rows.push({ p: [x - w / 2 + 6 + k * ((w - 12) / 5), 0.3, z], s: [2.2, 0.5, dd - 10], c: c });
        for (let k = 0; k < 5; k++) tree(x - w / 2 - 2, z - dd / 2 + k * (dd / 4), 0.9, LEAF[k % 4]);
        if (rnd(`b${id}`) > 0.6) bales.push({ p: [x, 1.3, z], s: [2.6, 2.6, 2.6], c: "#e0c46a" });
      } else if (r < 0.58) { // meadow with tree clumps
        patches.push({ x, z, w, d: dd, c: MEADOW[Math.floor(rnd(`c${id}`) * 4)] });
        const n = 4 + Math.floor(rnd(`n${id}`) * 8), gx = x + (rnd(`gx${id}`) - 0.5) * 40, gz = z + (rnd(`gz${id}`) - 0.5) * 40;
        for (let k = 0; k < n; k++) tree(gx + (rnd(`k${id}${k}`) - 0.5) * 36, gz + (rnd(`l${id}${k}`) - 0.5) * 36, 0.8 + rnd(`s${id}${k}`) * 0.7, LEAF[k % 4]);
      } else if (r < 0.72) { // dense grove
        patches.push({ x, z, w, d: dd, c: "#3f8a3a" });
        for (let k = 0; k < 28; k++) tree(x + (rnd(`k${id}${k}`) - 0.5) * 84, z + (rnd(`l${id}${k}`) - 0.5) * 84, 0.9 + rnd(`s${id}${k}`) * 0.9, LEAF[k % 4]);
      } else if (r < 0.82) { // farmstead
        patches.push({ x, z, w, d: dd, c: FIELD[Math.floor(rnd(`c${id}`) * 6)] });
        bodies.push({ p: [x - 10, 4, z], s: [15, 8, 10], c: "#b23a32", ry: 0.2 }); roofs.push({ p: [x - 10, 10, z], s: [12, 4, 8], c: "#5d4a3c", ry: 0.2 });
        house(x + 12, z + 8, id, -0.2); tree(x + 22, z - 10, 1.1, LEAF[0]); tree(x - 26, z + 12, 1, LEAF[1]);
      } else if (r < 0.90) { // hamlet
        patches.push({ x, z, w, d: dd, c: MEADOW[1] });
        for (let k = 0; k < 6; k++) house(x - 28 + (k % 3) * 28 + (rnd(`px${id}${k}`) - 0.5) * 6, z - 14 + Math.floor(k / 3) * 28, `${id}${k}`, (rnd(`py${id}${k}`) - 0.5) * 0.4);
        roads.push({ x, z, w: 6, d: 78, c: "#a98c63" }); tree(x + 40, z + 30, 1, LEAF[2]);
      } else if (r < 0.95) { // pond
        patches.push({ x, z, w, d: dd, c: MEADOW[3] }); patches.push({ x, z, w: 34 + rnd(`pw${id}`) * 14, d: 26 + rnd(`pd${id}`) * 10, c: "#3f9aa8", ry: rnd(`pr${id}`) * 3 });
        for (let k = 0; k < 6; k++) tree(x + Math.cos(k) * 32, z + Math.sin(k) * 26, 0.9, LEAF[k % 4]);
      } else { // scrub + rocks
        patches.push({ x, z, w, d: dd, c: "#7a9a4a" });
        for (let k = 0; k < 10; k++) { const s = 0.8 + rnd(`rs${id}${k}`) * 2; rocks.push({ p: [x + (rnd(`rx${id}${k}`) - 0.5) * 80, s * 0.4, z + (rnd(`rz${id}${k}`) - 0.5) * 80], s: [s * 1.3, s * 0.9, s], c: "#8c8f93", ry: k }); }
      }
    }
    // roads: east-west and north-south country roads across the whole land, broken where a zone supplies its own ground
    // highway network linking every zone: polylines between zone entrances (each zone draws its own streets inside its footprint, so
    // segments inside a footprint are skipped). Wide shoulder + asphalt + dashed centre line; gentle waypoints so they read as roads.
    const shoulder: Patch[] = [], dashes: Patch[] = [];
    const road = (pts: [number, number][], wide = 1) => {
      for (let p = 0; p + 1 < pts.length; p++) {
        const [x0, z0] = pts[p], [x1, z1] = pts[p + 1], len = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(len / 16), ang = Math.atan2(x1 - x0, z1 - z0);
        for (let i = 0; i < n; i++) {
          const a = (i + 0.5) / n, mx = x0 + (x1 - x0) * a, mz = z0 + (z1 - z0) * a;
          if (inFootprint(mx, mz, -6)) continue;
          shoulder.push({ x: mx, z: mz, w: 13 * wide, d: len / n + 1.2, c: "#a89f8a", ry: -ang }); roads.push({ x: mx, z: mz, w: 9.4 * wide, d: len / n + 1.2, c: "#4d5560", ry: -ang });
          if (i % 2 === 0) dashes.push({ x: mx, z: mz, w: 0.5, d: len / n * 0.55, c: "#f4d35e", ry: -ang });
        }
      }
    };
    road([[3, 105], [3, 260], [200, 330], [520, 360], [860, 330]]);              // home street -> desert highway
    road([[3, 105], [-10, 300], [-80, 440], [-30, 520]]);                         // home street -> rainforest
    road([[-130, -490], [-300, -490]]);                                           // suburb cross street -> farmland
    road([[140, -490], [150, -490]]);                                             // suburb cross street -> city
    road([[-975, -430], [-1150, -330], [-1380, -200], [-1570, -70]]);             // farmland -> mountain road
    road([[-640, -815], [-300, -880], [140, -900], [480, -935]]);                 // farmland north edge -> coast -> city docks
    road([[480, -205], [490, -120], [680, -90], [862, -120]]);                    // city -> desert highway
    road([[-400, 135], [-150, 130], [3, 105]]);                                   // rainforest north edge -> home street
    road([[-1580, -70], [-1580, 300], [-1100, 500], [-770, 520]]);                // mountains -> rainforest
    road([[1300, -120], [1700, -200], [2300, -250], [2780, -250]]);               // desert highway east to the coast
    road([[-2780, -150], [-2200, -150]]);                                         // west coast road to the mountains
    road([[860, 880], [900, 1200], [1000, 1480]]);                                // desert highway south
    return { patches, roads, shoulder, dashes, rows, trunks, crowns, bodies, roofs, bales, rocks, fp: FOOTPRINTS.length };
  }, []);
  return (
    <group>
      <GroundPatches items={d.patches} /><GroundPatches items={d.shoulder} y={0.04} off={0.8} /><GroundPatches items={d.roads} y={0.05} off={1.0} /><GroundPatches items={d.dashes} y={0.06} off={1.2} />
      <Instanced items={d.rows} /><Instanced items={d.trunks} kind="cyl" /><Instanced items={d.crowns} kind="cone" />
      <Instanced items={d.bodies} /><Instanced items={d.roofs} kind="cone" /><Instanced items={d.bales} kind="cyl" /><Instanced items={d.rocks} />
    </group>
  );
};
