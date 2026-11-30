// Zone: DESERT. Sand floor over the grass land, wide low dunes, layered red mesas, saguaro cacti, scrub, boulders, an oasis with palms,
// an adobe village with a water tower, a straight highway with a truck and a gas station. Local to the zone centre; footprint ~1000 m.
// Everything repeated is instanced, so it stays cheap from altitude.
import React, { useMemo } from "react";
import { PAL, flatMat } from "../../three/Flat";
import { GroundBlob, GroundRect, Instanced, inBlob, layerMat, rnd, type Inst, type V3 } from "./common";

const SAND = ["#e3c98f", "#d9b97a", "#ebd3a0", "#d2ae6f"], MESA = ["#b5553a", "#c4694a", "#a8472f", "#d08a5a", "#9c4a38"];
const HALF = 1000;
const OASIS = { x: 120, z: 150, r: 34 }, VILLAGE = { x: -150, z: 60 }, ROAD_X = -40;
const near = (x: number, z: number, cx: number, cz: number, r: number) => Math.hypot(x - cx, z - cz) < r;
const BASE = 860, SEED = 2.3;
const EXTRA = [{ x: -420, z: -380, r: 60, oasis: true }, { x: 420, z: -330, r: 80, oasis: false }, { x: -300, z: 420, r: 80, oasis: false }, { x: 560, z: 360, r: 60, oasis: true }, { x: -620, z: 80, r: 60, oasis: true }, { x: 160, z: -640, r: 80, oasis: false }];
const clear = (x: number, z: number) => inBlob(x, z, BASE, SEED, 12) && !EXTRA.some((e) => near(x, z, e.x, e.z, e.r + 25)) && !(Math.abs(z) < 18 && x < ROAD_X + 14) && !near(x, z, OASIS.x, OASIS.z, OASIS.r + 30) && !near(x, z, VILLAGE.x, VILLAGE.z, 70) && Math.abs(x - ROAD_X) > 14;

let _cache: ReturnType<typeof build> | null = null;
const build = () => {
    const dunes: Inst[] = [], mesas: Inst[] = [], trunks: Inst[] = [], arms: Inst[] = [], scrub: Inst[] = [], rocks: Inst[] = [], palmT: Inst[] = [], palmL: Inst[] = [], huts: Inst[] = [], roofs: Inst[] = [];
    for (let i = 0; i < 1100; i++) { // dunes in drifting rows
      const x = (rnd(`dx${i}`) - 0.5) * 2 * HALF, z = (rnd(`dz${i}`) - 0.5) * 2 * HALF, r = 40 + rnd(`dr${i}`) * 70;
      if (!clear(x, z) || Math.abs(x - ROAD_X) < r * 0.55 + 10 || (Math.abs(z) < r * 0.5 + 16 && x < 0) || near(x, z, OASIS.x, OASIS.z, r + 40) || near(x, z, VILLAGE.x, VILLAGE.z, r + 60) || !inBlob(x, z, BASE, SEED, r * 0.4)) continue;
      dunes.push({ p: [x, r * 0.06, z], s: [r, r * 0.12, r * 0.5], c: SAND[i % 4], ry: 0.5 + rnd(`dy${i}`) * 0.4 });
    }
    for (let m = 0; m < 48; m++) { // mesas: stacked strata, each layer slightly narrower
      const mx = (rnd(`mx${m}`) < 0.5 ? -1 : 1) * (250 + rnd(`mxx${m}`) * 600), mz = (rnd(`mz${m}`) - 0.5) * 2 * (HALF - 80), w = 50 + rnd(`mw${m}`) * 60, dd = 40 + rnd(`md${m}`) * 50, n = 4 + (m % 3);
      if (!inBlob(mx, mz, BASE, SEED, w * 0.7)) continue;
      for (let k = 0; k < n; k++) { const f = 1 - k * 0.07; mesas.push({ p: [mx, 5 + k * 9, mz], s: [w * f, 9, dd * f], c: MESA[(k + m) % 5], ry: m * 0.7 }); }
      mesas.push({ p: [mx + w * 0.7, 6, mz + dd * 0.2], s: [w * 0.35, 12, dd * 0.4], c: MESA[(m + 2) % 5], ry: m * 0.7 + 0.3 }); // talus step
    }
    for (let i = 0; i < 2700; i++) { // saguaro cacti (trunk + two arms)
      const x = (rnd(`cx${i}`) - 0.5) * 2 * HALF, z = (rnd(`cz${i}`) - 0.5) * 2 * HALF, h = 3 + rnd(`ch${i}`) * 4;
      if (!clear(x, z)) continue;
      trunks.push({ p: [x, h / 2, z], s: [0.55, h, 0.55], c: "#4f8a4a" });
      arms.push({ p: [x + 0.9, h * 0.62, z], s: [1.4, 0.45, 0.45], c: "#4f8a4a" }, { p: [x + 1.55, h * 0.8, z], s: [0.45, h * 0.35, 0.45], c: "#4f8a4a" });
      if (i % 2) arms.push({ p: [x - 0.9, h * 0.5, z], s: [1.4, 0.45, 0.45], c: "#4f8a4a" }, { p: [x - 1.55, h * 0.66, z], s: [0.45, h * 0.3, 0.45], c: "#4f8a4a" });
    }
    for (let i = 0; i < 3800; i++) { // dry scrub + tumbleweed clumps
      const x = (rnd(`sx${i}`) - 0.5) * 2 * HALF, z = (rnd(`sz${i}`) - 0.5) * 2 * HALF, s = 0.6 + rnd(`ss${i}`);
      if (!clear(x, z)) continue;
      scrub.push({ p: [x, s * 0.4, z], s: [s * 1.4, s * 0.8, s * 1.4], c: ["#8c8a4a", "#a0894a", "#7a7a42"][i % 3], ry: i });
    }
    for (let i = 0; i < 1400; i++) {
      const x = (rnd(`rx${i}`) - 0.5) * 2 * HALF, z = (rnd(`rz${i}`) - 0.5) * 2 * HALF, s = 0.8 + rnd(`rs${i}`) * 3;
      if (!clear(x, z)) continue;
      rocks.push({ p: [x, s * 0.4, z], s: [s * 1.4, s * 0.9, s], c: ["#a8826a", "#8e6b55", "#b89578"][i % 3], ry: i });
    }
    for (let i = 0; i < 14; i++) { // oasis palms
      const a = (i / 14) * Math.PI * 2, rr = OASIS.r + 3 + rnd(`pp${i}`) * 12, x = OASIS.x + Math.cos(a) * rr, z = OASIS.z + Math.sin(a) * rr, h = 8 + rnd(`ph${i}`) * 4;
      palmT.push({ p: [x, h / 2, z], s: [0.5, h, 0.5], c: "#8a6a48" });
      for (let l = 0; l < 4; l++) palmL.push({ p: [x + Math.cos(l * 1.6) * 1.6, h + 0.2, z + Math.sin(l * 1.6) * 1.6], s: [3.4, 0.7, 1.1], c: "#3f8f3a", ry: -l * 1.6 });
    }
    for (let i = 0; i < 16; i++) { // adobe village
      const x = VILLAGE.x + ((i % 4) - 1.5) * 24 + (rnd(`vx${i}`) - 0.5) * 8, z = VILLAGE.z + (Math.floor(i / 4) - 1.5) * 22 + (rnd(`vz${i}`) - 0.5) * 6, w = 8 + rnd(`vw${i}`) * 5, h = 4 + rnd(`vh${i}`) * 2.5;
      huts.push({ p: [x, h / 2, z], s: [w, h, w * 0.8], c: ["#d9b98a", "#cfa97a", "#e0c79e"][i % 3] });
      roofs.push({ p: [x, h + 0.25, z], s: [w + 0.8, 0.5, w * 0.8 + 0.8], c: "#a8613f" });
    }
    return { dunes, mesas, trunks, arms, scrub, rocks, palmT, palmL, huts, roofs };
};
/** Deterministic layout (cached): shared by the renderer, the solids registry and physics. */
export const desertLayout = () => (_cache ??= build());

export const Desert: React.FC<{ t: number; center: V3 }> = () => {
  const d = desertLayout();
  return (
    <group>
      <GroundBlob base={BASE + 90} seed={SEED} colors={["#b9b46a", "#d6c27f", "#e3c98f", "#e6cf98"]} layer={1} />
      {/* highway (north-south) with dashes */}
      <GroundRect x={ROAD_X} z={0} w={11} d={1562} color="#55595e" layer={12} y={0.04} />
      <GroundRect x={(-782 + ROAD_X) / 2} z={0} w={742} d={11} color="#55595e" layer={12} y={0.04} />
      {Array.from({ length: 60 }, (_, i) => <GroundRect key={i} x={ROAD_X} z={-770 + i * 26} w={0.5} d={9} color={PAL.yellow} layer={13} y={0.05} />)}
      {[[ROAD_X, -781], [ROAD_X, 781], [-782, 0]].map(([x, z], i) => (
        <group key={`rb${i}`}>
          <mesh position={[x, 0.06, z]} rotation={[-Math.PI / 2, 0, 0]} material={layerMat("#55595e", 14)}><circleGeometry args={[15, 14]} /></mesh>
          <mesh position={[x, 0.07, z]} rotation={[-Math.PI / 2, 0, 0]} material={layerMat("#6aa84f", 15)}><circleGeometry args={[6, 10]} /></mesh>
        </group>
      ))}
      {/* oasis */}
      <mesh position={[OASIS.x, 0.5, OASIS.z]} rotation={[-Math.PI / 2, 0, 0]} material={layerMat("#3f9aa8", 10)}><circleGeometry args={[OASIS.r, 9]} /></mesh>
      <mesh position={[OASIS.x, 0.3, OASIS.z]} rotation={[-Math.PI / 2, 0, 0]} material={layerMat("#6aa84f", 9)}><circleGeometry args={[OASIS.r + 9, 9]} /></mesh>
      {/* village water tower, gas station, truck */}
      <group position={[VILLAGE.x + 40, 0, VILLAGE.z - 30]}>
        {[[-2, -2], [2, -2], [-2, 2], [2, 2]].map(([x, z], i) => <mesh key={i} position={[x, 5, z]} material={flatMat("#6b4a35")}><boxGeometry args={[0.4, 10, 0.4]} /></mesh>)}
        <mesh position={[0, 11, 0]} castShadow material={flatMat("#9aa7b4")}><cylinderGeometry args={[3.4, 3.4, 4, 8]} /></mesh>
        <mesh position={[0, 13.6, 0]} material={flatMat("#7a8794")}><coneGeometry args={[3.6, 1.8, 8]} /></mesh>
      </group>
      <group position={[ROAD_X + 14, 0, 20]}>
        <mesh position={[0, 1.8, 0]} castShadow receiveShadow material={flatMat("#f1ece2")}><boxGeometry args={[10, 3.6, 7]} /></mesh>
        <mesh position={[-6, 3.6, 7]} castShadow material={flatMat("#c0392b")}><boxGeometry args={[16, 0.6, 12]} /></mesh>
        {[-10, -2].map((x) => <mesh key={x} position={[x, 1.8, 7]} material={flatMat("#c0392b")}><boxGeometry args={[0.8, 3.6, 0.8]} /></mesh>)}
      </group>
      <mesh position={[ROAD_X + 2.4, 1.6, -60]} castShadow material={flatMat("#d9d9d9")}><boxGeometry args={[2.6, 3.2, 11]} /></mesh>
      <mesh position={[ROAD_X + 2.4, 1.2, -67.5]} castShadow material={flatMat("#2a6fb0")}><boxGeometry args={[2.6, 2.4, 3]} /></mesh>
      <Instanced items={d.dunes} kind="cone" /><Instanced items={d.mesas} /><Instanced cls="tree" items={d.trunks} kind="cyl" /><Instanced items={d.arms} />
      <Instanced cls="tree" items={d.scrub} /><Instanced items={d.rocks} /><Instanced cls="tree" items={d.palmT} kind="cyl" /><Instanced cls="tree" items={d.palmL} />
      <Outposts />
      <Instanced cls="house" items={d.huts} facade="house" /><Instanced cls="house" items={d.roofs} />
    </group>
  );
};

/** Extra desert outposts (second/third oases, more adobe villages) so the big desert has landmarks every few hundred metres. */
export const Outposts: React.FC = () => (
  <group>
    {EXTRA.map((e, i) => e.oasis ? (
      <group key={i} position={[e.x, 0, e.z]}>
        <mesh position={[0, 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]} material={layerMat("#6aa84f", 9)}><circleGeometry args={[32, 9]} /></mesh>
        <mesh position={[0, 0.5, 0]} rotation={[-Math.PI / 2, 0, 0]} material={layerMat("#3f9aa8", 10)}><circleGeometry args={[20, 9]} /></mesh>
        {Array.from({ length: 8 }, (_, k) => { const a = (k / 8) * Math.PI * 2, h = 8 + (k % 3) * 2; return <group key={k} position={[Math.cos(a) * 26, 0, Math.sin(a) * 26]}><mesh position={[0, h / 2, 0]} castShadow material={flatMat("#8a6a48")}><cylinderGeometry args={[0.3, 0.45, h, 5]} /></mesh><mesh position={[0, h + 0.8, 0]} castShadow material={flatMat("#3f9a3a")}><coneGeometry args={[3.2, 1.4, 6]} /></mesh></group>; })}
      </group>
    ) : (
      <group key={i} position={[e.x, 0, e.z]}>
        {Array.from({ length: 8 }, (_, k) => { const w = 7 + ((k * 3) % 4), h = 3.6 + (k % 3); return <group key={k} position={[((k % 4) - 1.5) * 20, 0, (Math.floor(k / 4) - 0.5) * 22]}><mesh position={[0, h / 2, 0]} castShadow receiveShadow material={flatMat(["#d9b98a", "#cfa97a", "#e0c79e"][k % 3])}><boxGeometry args={[w, h, w * 0.8]} /></mesh><mesh position={[0, h + 0.25, 0]} material={flatMat("#a8613f")}><boxGeometry args={[w + 0.8, 0.5, w * 0.8 + 0.8]} /></mesh></group>; })}
      </group>
    ))}
  </group>
);
