// Countryside filler: the land between zones is never bare grass. 100 m cells (jittered) outside every zone footprint get a field,
// meadow with tree clumps, grove, farmstead, hamlet, pond or scrub; roads link the zones. Fully static + instanced (a few draw calls),
// deterministic, so every video that mounts the land gets the same continuous countryside.
import React, { useMemo } from "react";
import * as THREE from "three";
import { PAL } from "../../three/Flat";
import { Instanced, rnd, type Inst } from "./common";
import { BIOMES, FOOTPRINTS, LAND, biomeWeight, inFootprint } from "./layout";

const CELL = 100;
const FIELD = ["#c9c45a", "#8fb85a", "#6aa84f", "#d9b24a", "#4f9a46", "#b7a24a"], MEADOW = ["#5db04e", "#4aa143", "#6bb85a", "#55a84a"];
const LEAF = ["#3f8f3a", "#58b04a", "#2f7a38", "#2f5d46"], WALLS = ["#e9e1d4", "#d8c9a8", "#c9d6e2", "#e6b9a0"], ROOFS = ["#8a3b32", "#4d5b73", "#6b4a35", "#5d3a55"];
type Patch = { x: number; z: number; w: number; d: number; c: string; ry?: number; round?: boolean; y?: number; off?: number };
const PatchSet: React.FC<{ items: Patch[]; round: boolean; y: number; off: number }> = ({ items, round, y, off }) => {
  const mesh = useMemo(() => {
    const im = new THREE.InstancedMesh(round ? new THREE.CircleGeometry(0.5, 11) : new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ flatShading: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -off, polygonOffsetUnits: -off }), Math.max(1, items.length));
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
    items.forEach((p, i) => {
      e.set(-Math.PI / 2, 0, p.ry ?? 0, "YXZ"); q.setFromEuler(e);
      m.compose(new THREE.Vector3(p.x, y, p.z), q, new THREE.Vector3(p.w, p.d, 1)); im.setMatrixAt(i, m); im.setColorAt(i, c.set(p.c));
    });
    im.count = items.length; im.receiveShadow = true; im.frustumCulled = false; im.instanceMatrix.needsUpdate = true;
    return im;
  }, [items, round, y, off]);
  return <primitive object={mesh} />;
};
/** Instanced flat ground patches (square and round, one draw call each) with polygon offset: below zone ground layers, above the land plane. */
export const GroundPatches: React.FC<{ items: Patch[]; y?: number; off?: number }> = ({ items, y = 0.02, off = 0.6 }) => {
  const groups = useMemo(() => {
    const g = new Map<string, { y: number; off: number; sq: Patch[]; rd: Patch[] }>();
    for (const p of items) { const yy = p.y ?? y, oo = p.off ?? off, k = `${yy}|${oo}`; if (!g.has(k)) g.set(k, { y: yy, off: oo, sq: [], rd: [] }); (p.round ? g.get(k)!.rd : g.get(k)!.sq).push(p); }
    return [...g.values()];
  }, [items, y, off]);
  return <>{groups.map((g, i) => <React.Fragment key={i}>{g.sq.length > 0 && <PatchSet items={g.sq} round={false} y={g.y} off={g.off} />}{g.rd.length > 0 && <PatchSet items={g.rd} round y={g.y} off={g.off} />}</React.Fragment>)}</>;
};

let _cache: ReturnType<typeof build> | null = null;
const build = () => {
    const dunes: Inst[] = [], cactT: Inst[] = [], cactA: Inst[] = [];
    const patches: Patch[] = [], roads: Patch[] = [], rows: Inst[] = [], trunks: Inst[] = [], crowns: Inst[] = [], bodies: Inst[] = [], roofs: Inst[] = [], bales: Inst[] = [], rocks: Inst[] = [];
    const tree = (x: number, z: number, s: number, c: string) => { const h = (4 + rnd(`tt${x}${z}`) * 3) * s; trunks.push({ p: [x, h / 2, z], s: [0.4 * s, h, 0.4 * s], c: PAL.brown }); crowns.push({ p: [x, h + 1.6 * s, z], s: [2.8 * s, 4.6 * s, 2.8 * s], c }); };
    const house = (x: number, z: number, id: string, yaw: number) => {
      const w = 8 + rnd(`hw${id}`) * 3, h = 4.6 + rnd(`hh${id}`) * 1.4;
      bodies.push({ p: [x, h / 2, z], s: [w, h, w * 0.8], c: WALLS[Math.floor(rnd(`hc${id}`) * 4)], ry: yaw });
      roofs.push({ p: [x, h + 1.5, z], s: [w * 0.78, 3, w * 0.62], c: ROOFS[Math.floor(rnd(`hr${id}`) * 4)], ry: yaw });
    };
    for (let cx = LAND.x0 + CELL / 2; cx < LAND.x1; cx += CELL) for (let cz = LAND.z0 + 40 + CELL / 2; cz < LAND.z1; cz += CELL) {
      const id = `${cx}_${cz}`, x = cx + (rnd(`jx${id}`) - 0.5) * 16, z = cz + (rnd(`jz${id}`) - 0.5) * 16;
      const w = 78 + rnd(`w${id}`) * 18, dd = 78 + rnd(`d${id}`) * 18;
      if (inFootprint(x, z, 45)) continue;
      // biome fringes: sand / rock / jungle cells appear with probability = influence, so each biome fades in gradually (patchwork that thickens)
      const wD = biomeWeight(BIOMES[0], x, z), wM = biomeWeight(BIOMES[1], x, z), wR = biomeWeight(BIOMES[2], x, z), bw = Math.max(wD, wM, wR);
      if (bw > 0.06 && rnd(`bio${id}`) < Math.min(0.97, bw * 1.2)) {
        const mix = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
        if (bw === wD) { // desert: sand patch, dunes, cacti, scrub, boulders, ever sparser grass toward the outside
          const k = Math.min(1, wD * 1.4);
          for (let q = 0; q < 3; q++) patches.push({ x: x + (rnd(`ox${id}${q}`) - 0.5) * 70, z: z + (rnd(`oz${id}${q}`) - 0.5) * 70, w: 70 + rnd(`ow${id}${q}`) * 60, d: 60 + rnd(`od${id}${q}`) * 60, c: mix(MEADOW[1], ["#e3c98f", "#d9b97a", "#ebd3a0"][(q + Math.floor(rnd(`c${id}`) * 3)) % 3], Math.min(1, k * (0.7 + q * 0.2))), ry: rnd(`or${id}${q}`) * 3, round: true });
          for (let q = 0; q < 2 + Math.floor(wD * 3); q++) { const r0 = 22 + rnd(`dr${id}${q}`) * 30; dunes.push({ p: [x + (rnd(`dx${id}${q}`) - 0.5) * 70, r0 * 0.06, z + (rnd(`dz${id}${q}`) - 0.5) * 70], s: [r0, r0 * 0.14, r0 * 0.5], c: "#dcc088", ry: rnd(`dy${id}${q}`) * 3 }); }
          for (let q = 0; q < Math.round(2 + wD * 8); q++) { const cx0 = x + (rnd(`kx${id}${q}`) - 0.5) * 80, cz0 = z + (rnd(`kz${id}${q}`) - 0.5) * 80, h = 3 + rnd(`kh${id}${q}`) * 4; cactT.push({ p: [cx0, h / 2, cz0], s: [0.55, h, 0.55], c: "#4f8a4a" }); cactA.push({ p: [cx0 + 0.9, h * 0.62, cz0], s: [1.4, 0.45, 0.45], c: "#4f8a4a" }, { p: [cx0 + 1.55, h * 0.8, cz0], s: [0.45, h * 0.35, 0.45], c: "#4f8a4a" }); }
          for (let q = 0; q < 6; q++) { const s0 = 0.6 + rnd(`ss${id}${q}`); rocks.push({ p: [x + (rnd(`sx${id}${q}`) - 0.5) * 84, s0 * 0.4, z + (rnd(`sz${id}${q}`) - 0.5) * 84], s: [s0 * 1.4, s0 * 0.9, s0], c: ["#a8826a", "#b89578"][q & 1], ry: q }); }
          if (wD > 0.55 && rnd(`mesa${id}`) > 0.93) for (let q = 0; q < 4; q++) bodies.push({ p: [x, 5 + q * 9, z], s: [50 - q * 4, 9, 40 - q * 3], c: ["#b5553a", "#c4694a", "#a8472f", "#d08a5a"][q], ry: rnd(`mry${id}`) * 3 });
        } else if (bw === wM) { // mountains: rocky ground, pines, boulders, snow patches high up
          const k = Math.min(1, wM * 1.3);
          for (let q = 0; q < 3; q++) patches.push({ x: x + (rnd(`ox${id}${q}`) - 0.5) * 70, z: z + (rnd(`oz${id}${q}`) - 0.5) * 70, w: 70 + rnd(`ow${id}${q}`) * 60, d: 60 + rnd(`od${id}${q}`) * 60, c: wM > 0.85 && q === 2 && rnd(`sn${id}`) > 0.5 ? "#c9ced2" : mix(MEADOW[2], ["#8a8d70", "#8f8f80", "#7f8466"][(q + Math.floor(rnd(`c${id}`) * 3)) % 3], Math.min(1, k * (0.7 + q * 0.2))), ry: rnd(`or${id}${q}`) * 3, round: true });
          for (let q = 0; q < Math.round(8 + wM * 18); q++) { const px = x + (rnd(`kx${id}${q}`) - 0.5) * 90, pz = z + (rnd(`kz${id}${q}`) - 0.5) * 90, s0 = 0.9 + rnd(`ks${id}${q}`) * 0.9; trunks.push({ p: [px, 2.2 * s0, pz], s: [0.7 * s0, 4.4 * s0, 0.7 * s0], c: "#4a3a2a" }); crowns.push({ p: [px, 8 * s0, pz], s: [5 * s0, 11 * s0, 5 * s0], c: ["#2f5d46", "#2a5340", "#356b4c"][q % 3] }); }
          for (let q = 0; q < Math.round(4 + wM * 10); q++) { const s0 = 1 + rnd(`rs${id}${q}`) * 3; rocks.push({ p: [x + (rnd(`rx${id}${q}`) - 0.5) * 90, s0 * 0.4, z + (rnd(`rz${id}${q}`) - 0.5) * 90], s: [s0 * 1.3, s0 * 0.9, s0], c: ["#7d8187", "#8c8f93", "#6c7076"][q % 3], ry: q }); }
        } else { // rainforest: dark green ground, dense tall trees, ferns
          for (let q = 0; q < 3; q++) patches.push({ x: x + (rnd(`ox${id}${q}`) - 0.5) * 70, z: z + (rnd(`oz${id}${q}`) - 0.5) * 70, w: 70 + rnd(`ow${id}${q}`) * 60, d: 60 + rnd(`od${id}${q}`) * 60, c: mix(MEADOW[0], ["#2f6b34", "#285c2e", "#357a3a"][q], Math.min(1, wR * 1.3)), ry: rnd(`or${id}${q}`) * 3, round: true });
          for (let q = 0; q < Math.round(10 + wR * 22); q++) { const px = x + (rnd(`kx${id}${q}`) - 0.5) * 92, pz = z + (rnd(`kz${id}${q}`) - 0.5) * 92, s0 = 0.9 + rnd(`ks${id}${q}`) * 1.0, h = (9 + rnd(`kh${id}${q}`) * 7) * s0; trunks.push({ p: [px, h / 2, pz], s: [0.8 * s0, h, 0.8 * s0], c: "#5b4632" }); crowns.push({ p: [px, h + 2 * s0, pz], s: [5.2 * s0, 7 * s0, 5.2 * s0], c: ["#2f7a38", "#2a6b34", "#3f8f3a", "#256030"][q % 4] }); }
        }
        continue;
      }
      for (let q = 0, nq = 3 + Math.floor(rnd(`nt${id}`) * 6); q < nq; q++) tree(x + (rnd(`tx${id}${q}`) - 0.5) * 96, z + (rnd(`tz${id}${q}`) - 0.5) * 96, 0.8 + rnd(`ts${id}${q}`) * 0.9, LEAF[q % 4]); // no bare patches: scattered trees everywhere
      const r = rnd(`ty${id}`);
      if (r < 0.5) { // crop field with rows, hedgerow trees on two edges
        const c = FIELD[Math.floor(rnd(`c${id}`) * 6)];
        patches.push({ x, z, w, d: dd, c });
        for (let k = 0; k < 6; k++) rows.push({ p: [x - w / 2 + 6 + k * ((w - 12) / 5), 0.3, z], s: [2.2, 0.5, dd - 10], c: c });
        for (let k = 0; k < 5; k++) tree(x - w / 2 - 2, z - dd / 2 + k * (dd / 4), 0.9, LEAF[k % 4]);
        if (rnd(`b${id}`) > 0.6) bales.push({ p: [x, 1.3, z], s: [2.6, 2.6, 2.6], c: "#e0c46a" });
      } else if (r < 0.66) { // meadow with tree clumps
        patches.push({ x, z, w: w * 1.25, d: dd * 1.25, c: MEADOW[Math.floor(rnd(`c${id}`) * 4)], ry: rnd(`or${id}`) * 3, round: true });
        const n = 4 + Math.floor(rnd(`n${id}`) * 8), gx = x + (rnd(`gx${id}`) - 0.5) * 40, gz = z + (rnd(`gz${id}`) - 0.5) * 40;
        for (let k = 0; k < n; k++) tree(gx + (rnd(`k${id}${k}`) - 0.5) * 36, gz + (rnd(`l${id}${k}`) - 0.5) * 36, 0.8 + rnd(`s${id}${k}`) * 0.7, LEAF[k % 4]);
      } else if (r < 0.76) { // dense grove
        patches.push({ x, z, w: w * 1.25, d: dd * 1.25, c: "#3f8a3a", ry: rnd(`or${id}`) * 3, round: true });
        for (let k = 0; k < 28; k++) tree(x + (rnd(`k${id}${k}`) - 0.5) * 84, z + (rnd(`l${id}${k}`) - 0.5) * 84, 0.9 + rnd(`s${id}${k}`) * 0.9, LEAF[k % 4]);
      } else if (r < 0.85) { // farmstead
        patches.push({ x, z, w, d: dd, c: FIELD[Math.floor(rnd(`c${id}`) * 6)] });
        bodies.push({ p: [x - 10, 4, z], s: [15, 8, 10], c: "#b23a32", ry: 0.2 }); roofs.push({ p: [x - 10, 10, z], s: [12, 4, 8], c: "#5d4a3c", ry: 0.2 });
        house(x + 12, z + 8, id, -0.2); tree(x + 22, z - 10, 1.1, LEAF[0]); tree(x - 26, z + 12, 1, LEAF[1]);
      } else if (r < 0.92) { // hamlet
        patches.push({ x, z, w, d: dd, c: MEADOW[1] });
        for (let k = 0; k < 6; k++) house(x - 28 + (k % 3) * 28 + (rnd(`px${id}${k}`) - 0.5) * 6, z - 14 + Math.floor(k / 3) * 28, `${id}${k}`, (rnd(`py${id}${k}`) - 0.5) * 0.4);
        roads.push({ x, z, w: 6, d: 78, c: "#a98c63" }); tree(x + 40, z + 30, 1, LEAF[2]);
      } else if (r < 0.96) { // pond
        patches.push({ x, z, w, d: dd, c: MEADOW[3] }); patches.push({ x, z, w: 34 + rnd(`pw${id}`) * 14, d: 26 + rnd(`pd${id}`) * 10, c: "#3f9aa8", ry: rnd(`pr${id}`) * 3 });
        for (let k = 0; k < 6; k++) tree(x + Math.cos(k) * 32, z + Math.sin(k) * 26, 0.9, LEAF[k % 4]);
      } else { // scrub + rocks
        patches.push({ x, z, w, d: dd, c: "#7a9a4a" });
        for (let k = 0; k < 10; k++) { const s = 0.8 + rnd(`rs${id}${k}`) * 2; rocks.push({ p: [x + (rnd(`rx${id}${k}`) - 0.5) * 80, s * 0.4, z + (rnd(`rz${id}${k}`) - 0.5) * 80], s: [s * 1.3, s * 0.9, s], c: "#8c8f93", ry: k }); }
      }
    }
    // roads: east-west and north-south country roads across the whole land, broken where a zone supplies its own ground
    // Highway network. Every road ends in a roundabout (never abruptly) at a zone gate, a junction with another road, or the perimeter loop.
    // Segments inside a zone footprint are skipped (zones draw their own streets) unless `hi` (perimeter/shore roads draw above everything).
    const shoulder: Patch[] = [], dashes: Patch[] = [];
    const road = (pts: [number, number][], hi = false) => {
      const y0 = hi ? 0.09 : 0.04, o0 = hi ? 9 : 0.8;
      for (let p = 0; p + 1 < pts.length; p++) {
        const [x0, z0] = pts[p], [x1, z1] = pts[p + 1], len = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(len / 16), ang = Math.atan2(x1 - x0, z1 - z0);
        for (let i = 0; i < n; i++) {
          const a = (i + 0.5) / n, mx = x0 + (x1 - x0) * a, mz = z0 + (z1 - z0) * a;
          if (!hi && inFootprint(mx, mz, -6)) continue;
          shoulder.push({ x: mx, z: mz, w: 13, d: len / n + 1.2, c: "#a89f8a", ry: -ang, y: y0, off: o0 }); roads.push({ x: mx, z: mz, w: 9.4, d: len / n + 1.2, c: "#4d5560", ry: -ang, y: y0 + 0.01, off: o0 + 0.2 });
          if (i % 2 === 0) dashes.push({ x: mx, z: mz, w: 0.5, d: len / n * 0.55, c: "#f4d35e", ry: -ang, y: y0 + 0.02, off: o0 + 0.4 });
        }
      }
    };
    const ends: [number, number][] = [];
    const rb = (x: number, z: number) => ends.push([x, z]);
    // spine / city / zone gates
    road([[3, 108], [3, 260], [300, 400], [900, 470], [1560, 450]]); rb(3, 108); rb(1618, 450);                 // home street -> desert west gate
    road([[3, 260], [-60, 330], [-97, 549]]); rb(-97, 549);                                                       // -> rainforest east gate
    road([[-130, -490], [-700, -440], [-1190, -95]]); rb(-130, -490); rb(-1190, -95);                              // suburb -> mountains east gate
    road([[-400, -905], [-1000, -905], [-1500, -850], [-1656, -709]]); rb(-400, -905); rb(-1656, -709);            // coast road -> mountains north gate
    road([[1215, -565], [1500, -420], [1690, 100], [1650, 440]]); rb(1215, -565);                                  // city ring -> desert west road
    road([[-922, 770], [-1250, 700], [-1544, 577]]); rb(-922, 770); rb(-1544, 577);                                // rainforest west -> mountains south gate
    road([[-863, 991], [-1000, 1080], [-1178, 1130]]); rb(-863, 991); rb(-1178, 1130);                             // rainforest -> farmland gate
    road([[2360, -352], [2360, -905]]); rb(2360, -340);                                                            // desert highway north -> shore road
    road([[2360, 1255], [2360, 1380]]); rb(2360, 1243);                                                            // desert highway south -> perimeter
    road([[3182, 450], [3340, 450]]); rb(3182, 450);                                                               // desert east gate -> east road
    road([[-2612, -40], [-2940, -40]]); rb(-2612, -40);                                                            // mountains west gate -> west road
    road([[-480, 1212], [-480, 1380]]); rb(-480, 1212);                                                            // rainforest south gate -> perimeter
    road([[3, 260], [40, 800], [40, 1380]]);                                                                       // north-south artery -> perimeter
    // perimeter loop (west, south, east) and the shore road (split around the coast band); all draw above zone ground
    road([[-2940, -905], [-2940, 1380], [3340, 1380], [3340, -905]], true);
    road([[-2940, -905], [-400, -905]], true); road([[400, -905], [3340, -905]], true); rb(400, -905);
    // roundabouts at every end
    for (const [x, z] of ends) { roads.push({ x, z, w: 30, d: 30, c: "#4d5560", round: true, y: 0.1, off: 9.6 }); patches.push({ x, z, w: 13, d: 13, c: "#4aa143", round: true, y: 0.11, off: 9.8 }); }
    return { dunes, cactT, cactA, patches, roads, shoulder, dashes, rows, trunks, crowns, bodies, roofs, bales, rocks, fp: FOOTPRINTS.length };
};
/** Deterministic layout (cached): shared by the renderer, the solids registry and physics. */
export const countrysideLayout = () => (_cache ??= build());

export const Countryside: React.FC = () => {
  const d = countrysideLayout();
  return (
    <group>
      <GroundPatches items={d.patches} /><GroundPatches items={d.shoulder} y={0.04} off={0.8} /><GroundPatches items={d.roads} y={0.05} off={1.0} /><GroundPatches items={d.dashes} y={0.06} off={1.2} />
      <Instanced items={d.dunes} kind="cone" /><Instanced cls="tree" items={d.cactT} kind="cyl" /><Instanced cls="tree" items={d.cactA} />
      <Instanced items={d.rows} /><Instanced cls="tree" items={d.trunks} kind="cyl" /><Instanced cls="tree" items={d.crowns} kind="cone" />
      <Instanced cls="house" items={d.bodies} facade="house" /><Instanced cls="house" items={d.roofs} kind="cone" /><Instanced items={d.bales} kind="cyl" /><Instanced items={d.rocks} />
    </group>
  );
};
