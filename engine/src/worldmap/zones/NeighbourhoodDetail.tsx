// Neighbourhood polish layer: lawns, driveways, picket fences, bushes, flower beds, chimneys, crosswalks, an outer house row, a pocket
// park with playground, more pedestrians and dog walkers, groves and field patches beyond the houses (no empty plain around the street).
// Authored in map coordinates like the rest of the zone. House spots match the rows in Neighbourhood.tsx. Mostly instanced.
import React, { useMemo } from "react";
import { PAL, flatMat } from "../../three/Flat";
import { FlatNeighbor } from "../../videos/v003/PropsV3";
import { GroundRect, HouseP, Instanced, rnd, type Inst, type V3 } from "./common";

const ROWS = Array.from({ length: 8 }, (_, i) => 60 - i * 30);
const LAWN = ["#4aa143", "#5db04e", "#3f9a3a", "#55a84a"], BUSH = ["#2f7a38", "#3f8f3a", "#58b04a"], FLOWER = ["#e8456b", "#f4d35e", "#f08a3c", "#b45be0", "#ffffff"];
const SHIRTS = [PAL.red, PAL.yellow, PAL.teal, PAL.purple, PAL.orange, PAL.blue, PAL.green], PANTS = [PAL.navy, PAL.dark, PAL.brown];
// [house x, house z offset, yaw, driveway side(+1 = towards +x)]
const LOTS: [number, number, number, number][] = [[-24, -8, 0.2, 1], [26, -20, -0.2, -1], [-58, -4, 0.1, 1], [60, -16, -0.1, -1]];

export const NeighbourhoodDetail: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const d = useMemo(() => {
    const posts: Inst[] = [], rails: Inst[] = [], bushes: Inst[] = [], flowers: Inst[] = [], chimneys: Inst[] = [], stripes: Inst[] = [], trunks: Inst[] = [], crowns: Inst[] = [];
    const lawns: { x: number; z: number; w: number; d: number; c: string }[] = [], drives: { x: number; z: number; w: number }[] = [], patches: { x: number; z: number; w: number; d: number; c: string }[] = [];
    for (const z of ROWS) for (const [hx, oz, , side] of LOTS) {
      const zz = z + oz, id = `${hx}${z}`;
      if (hx === -24 && z === -30) { lawns.push({ x: hx, z: zz, w: 18, d: 20, c: LAWN[0] }); continue; } // hero lot: no chimney or fence (it collapses)
      lawns.push({ x: hx, z: zz, w: 18, d: 20, c: LAWN[Math.floor(rnd(`l${id}`) * 4)] });
      drives.push({ x: hx + side * -11, z: zz + 6, w: 3.6 });
      // picket fence along the street-facing edge
      const fx = hx + (hx < 0 ? 8 : -8) * (Math.abs(hx) < 30 ? 1 : 0) + (Math.abs(hx) < 30 ? 0 : hx < 0 ? 8 : -8);
      for (let p = 0; p < 6; p++) posts.push({ p: [fx, 0.5, zz - 8 + p * 3.2], s: [0.18, 1, 0.18], c: PAL.white });
      rails.push({ p: [fx, 0.7, zz - 0.4], s: [0.12, 0.14, 16], c: PAL.white });
      for (let b = 0; b < 4; b++) {
        const bx = hx + (b % 2 ? 5.2 : -5.2), bz = zz + (b < 2 ? 4.2 : -4.2), s = 0.9 + rnd(`b${id}${b}`) * 0.8;
        bushes.push({ p: [bx, s * 0.5, bz], s: [s * 1.5, s, s * 1.5], c: BUSH[b % 3], ry: b });
        if (b % 2 === 0) for (let f = 0; f < 4; f++) flowers.push({ p: [bx + (f - 1.5) * 0.7, 0.3, bz + 1.4], s: [0.45, 0.45, 0.45], c: FLOWER[(b + f + z) & 3 ? Math.abs(f + b) % 5 : 0] });
      }
      chimneys.push({ p: [hx + 2.4, 8.3, zz - 1], s: [1.1, 2.6, 1.1], c: "#7a4a3a" });
    }
    // crosswalk stripes at the cross street
    for (let i = 0; i < 9; i++) stripes.push({ p: [-1.6 + i * 1.3, 0.045, -156], s: [0.7, 0.03, 3], c: PAL.white }, { p: [-1.6 + i * 1.3, 0.045, -174], s: [0.7, 0.03, 3], c: PAL.white });
    // groves and field patches beyond the houses
    for (let i = 0; i < 70; i++) {
      const side = i % 2 ? 1 : -1, x = side * (120 + rnd(`gx${i}`) * 230), z = 95 - rnd(`gz${i}`) * 255, h = 4.5 + rnd(`gh${i}`) * 3;
      trunks.push({ p: [x, h / 2, z], s: [0.4, h, 0.4], c: PAL.brown });
      crowns.push({ p: [x, h + 1.6, z], s: [2.6 + rnd(`gc${i}`), 4.4, 2.6 + rnd(`gc${i}`)], c: BUSH[i % 3] });
    }
    for (let i = 0; i < 10; i++) patches.push({ x: (i % 2 ? 1 : -1) * (170 + rnd(`px${i}`) * 140), z: 70 - rnd(`pz${i}`) * 220, w: 50 + rnd(`pw${i}`) * 60, d: 40 + rnd(`pd${i}`) * 60, c: ["#8fb85a", "#6aa84f", "#c9c45a", "#5db04e"][i % 4] });
    return { posts, rails, bushes, flowers, chimneys, stripes, trunks, crowns, lawns, drives, patches };
  }, []);
  const walkers = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ p: [i % 2 ? 10.1 : -3.5, 0.03, 80 - i * 15 - rnd(`wz${i}`) * 6] as V3, yaw: (i % 2 ? -1 : 1) * (0.1 + rnd(`wy${i}`) * 0.4), shirt: SHIRTS[i % 7], pants: PANTS[i % 3] })), []);
  return (
    <group>
      {d.patches.map((p, i) => <GroundRect key={`p${i}`} x={p.x} z={p.z} w={p.w} d={p.d} color={p.c} layer={1} y={0.02} />)}
      {d.lawns.map((l, i) => <GroundRect key={`l${i}`} x={l.x} z={l.z} w={l.w} d={l.d} color={l.c} layer={3} y={0.03} />)}
      {d.drives.map((v, i) => <GroundRect key={`d${i}`} x={v.x} z={v.z} w={20} d={v.w} color="#9a9a96" layer={4} y={0.04} />)}
      {/* outer house row, one street further out each side */}
      {ROWS.map((z, i) => (
        <group key={z}>
          <HouseP position={[-96, 0, z - 10]} seed={`o${z}`} yaw={0.05} /><HouseP position={[98, 0, z - 4]} seed={`p${z}`} yaw={-0.05} />
          <GroundRect x={-96} z={z - 10} w={18} d={20} color={LAWN[i % 4]} layer={3} y={0.03} /><GroundRect x={98} z={z - 4} w={18} d={20} color={LAWN[(i + 1) % 4]} layer={3} y={0.03} />
        </group>
      ))}
      {/* pocket park with playground on the right, between the second and third rows */}
      <GroundRect x={46} z={-86} w={34} d={30} color="#5fb856" layer={3} y={0.035} />
      <group position={[46, 0, -86]}>
        <mesh position={[-8, 1.2, 0]} castShadow material={flatMat("#d94a3a")}><boxGeometry args={[0.3, 2.4, 6]} /></mesh>
        <mesh position={[-8, 2.5, 0]} castShadow material={flatMat("#d94a3a")}><boxGeometry args={[0.3, 0.3, 6.4]} /></mesh>
        <mesh position={[0, 0.9, 6]} rotation={[0.35, 0, 0]} castShadow material={flatMat("#3b7fd4")}><boxGeometry args={[2, 0.25, 6]} /></mesh>
        <mesh position={[0, 1.8, 3]} castShadow material={flatMat("#f4d35e")}><boxGeometry args={[3, 3.6, 3]} /></mesh>
        <mesh position={[9, 0.5, -3]} castShadow material={flatMat("#8a5a34")}><cylinderGeometry args={[2.2, 2.2, 0.5, 8]} /></mesh>
        <mesh position={[9, 1.1, -3]} material={flatMat("#d94a3a")}><boxGeometry args={[0.2, 1.2, 0.2]} /></mesh>
      </group>
      {walkers.map((w, i) => <FlatNeighbor key={i} position={w.p} yaw={w.yaw} shirt={w.shirt} pants={w.pants} k={k} t={t} seed={`w${i}`} />)}
      {/* dog walkers: a box dog beside every fourth walker */}
      {walkers.filter((_, i) => i % 4 === 1).map((w, i) => <mesh key={`dog${i}`} position={[w.p[0] + (w.p[0] > 0 ? -0.9 : 0.9), 0.3, w.p[2] + 0.4]} castShadow material={flatMat(["#8a5a34", "#e8e2d2", "#2a2a2e"][i % 3])}><boxGeometry args={[0.4, 0.45, 0.9]} /></mesh>)}
      <Instanced items={d.posts} /><Instanced items={d.rails} /><Instanced items={d.bushes} /><Instanced items={d.flowers} /><Instanced items={d.chimneys} />
      <Instanced items={d.stripes} /><Instanced items={d.trunks} kind="cyl" /><Instanced items={d.crowns} kind="cone" />
    </group>
  );
};
