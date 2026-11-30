// Zones: LAND (the always-mounted ground: grass plane + beach slope into the endless ocean) and COAST + HARBOUR (dock, boats, buoys,
// breakwater, sheds, cranes, containers, lighthouse islet, beach props). Zone centre is (0, 0, -1000); the shoreline is at map z = -940
// (local +60); sea level is y = SEA (default -1.5), land sits at y = 0 so the sea never pokes through the grass.
import React from "react";
import { Model } from "../../three/Model";
import { PAL, flatMat } from "../../three/Flat";
import { FlatBoat } from "../../videos/v003/PropsV3"; // flat cargo/fishing boat with hull-crush parameter (video 03 precedent)
import { GroundRect, Slope, rnd, type V3 } from "./common";
import { LAND } from "./layout";

export const SEA = -1.5;
export const SHORE_Z = -940;

const Bx: React.FC<{ p: V3; s: V3; c: string; r?: V3 }> = ({ p, s, c, r }) => <mesh position={p} rotation={r} castShadow receiveShadow material={flatMat(c)}><boxGeometry args={s} /></mesh>;
const Cy: React.FC<{ p: V3; r: number; r2?: number; h: number; c: string; seg?: number }> = ({ p, r, r2, h, c, seg = 8 }) => <mesh position={p} castShadow receiveShadow material={flatMat(c)}><cylinderGeometry args={[r2 ?? r, r, h, seg]} /></mesh>;

/** Ground for the whole land region (x +-6000, z +1500 .. shoreline) + the beach slope. Mount it always (radius 1e5). */
export const Land: React.FC<{ t: number; center: V3 }> = () => {
  const depth = 1500 - SHORE_Z, zc = (1500 + SHORE_Z) / 2 - 0; // map coords; this zone is centred at the origin
  return (
    <group>
      <mesh position={[(LAND.x0 + LAND.x1) / 2, -0.15, zc]} receiveShadow material={flatMat("#4aa143")}><boxGeometry args={[LAND.x1 - LAND.x0, 0.3, depth]} /></mesh>
      <Slope position={[(LAND.x0 + LAND.x1) / 2, 0, SHORE_Z - 18]} w={LAND.x1 - LAND.x0} len={36} drop={2.6} axis="z-" />
      <Slope position={[LAND.x1 + 18, 0, zc]} w={depth} len={36} drop={2.6} axis="x+" />
      <Slope position={[LAND.x0 - 18, 0, zc]} w={depth} len={36} drop={2.6} axis="x-" />
      <GroundRect x={(LAND.x0 + LAND.x1) / 2} z={SHORE_Z - 3} w={LAND.x1 - LAND.x0} d={7} color="#e3d2aa" layer={1} y={0.01} />
    </group>
  );
};

/** One mooring buoy (red/white). */
const Buoy: React.FC<{ p: V3; t: number; i: number }> = ({ p, t, i }) => (
  <group position={[p[0], SEA + Math.sin(t * 1.6 + i) * 0.12, p[2]]} rotation={[Math.sin(t * 1.3 + i) * 0.05, 0, 0]}>
    <Cy p={[0, 0.4, 0]} r={0.9} r2={0.6} h={0.9} c={i % 2 ? PAL.red : PAL.yellow} seg={6} />
    <Cy p={[0, 1.2, 0]} r={0.25} h={0.7} c={PAL.white} seg={5} />
  </group>
);

export const Lighthouse: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    {/* rocky islet (faceted rocks + sand cap) rising out of the sea */}
    <Cy p={[0, SEA - 1.5 + 2.5, 0]} r={20} r2={17} h={5} c="#7c8ea0" seg={9} />
    <Cy p={[0, 1.2, 0]} r={15} r2={13} h={1.5} c="#d9c29a" seg={9} />
    {[0, 1, 2, 3, 4, 5].map((i) => <Model key={i} name={(["rockA", "rockB", "rockC", "rockD", "rockE", "rockA"] as const)[i]} position={[Math.cos(i * 1.1) * 15, SEA - 0.5, Math.sin(i * 1.1) * 15]} height={3 + (i % 3)} yaw={i} />)}
    <Cy p={[0, 7.4, 0]} r={3.6} r2={2.4} h={13.2} c={PAL.white} seg={8} />
    <Cy p={[0, 8.6, 0]} r={3.2} r2={2.9} h={2.2} c={PAL.red} seg={8} />
    <Cy p={[0, 13.4, 0]} r={2.3} r2={2.3} h={2.2} c={PAL.red} seg={8} />
    <Cy p={[0, 16.4, 0]} r={1.9} r2={1.9} h={3.6} c="#fff1b8" seg={8} />
    <mesh position={[0, 19.2, 0]} castShadow material={flatMat(PAL.red)}><coneGeometry args={[2.6, 2.4, 8]} /></mesh>
  </group>
);

export const Coast: React.FC<{ t: number; center: V3; k?: (t: number) => number }> = ({ t, k }) => {
  const g = k?.(t) ?? 1, sp = Math.sqrt(Math.max(1, g)), bob = (i: number, a = 0.25) => Math.sin(t * 1.9 * sp + i * 1.7) * (a / Math.pow(Math.max(1, g / 4), 0.45));
  const boats: [V3, number][] = [[[-26, SEA + 1.1, -22], 0.1], [[-26, SEA + 1.1, -52], -0.1], [[48, SEA + 1.1, -40], 0.3], [[70, SEA + 1.1, -95], -0.5], [[-70, SEA + 1.1, -80], 0.8], [[10, SEA + 1.1, -130], 0.2]];
  return (
    <group>
      {/* wooden dock on stilts, running out from the beach, with bollards, lamps and crates */}
      <Bx p={[-10, 0.5, 20]} s={[9, 0.5, 100]} c={PAL.brown} />
      {Array.from({ length: 14 }, (_, i) => <Cy key={i} p={[i % 2 ? -14 : -6, (SEA - 2 + 0.3) / 2, 62 - i * 7]} r={0.35} h={2.3 + 1.8} c="#5a3b2a" seg={5} />)}
      {Array.from({ length: 8 }, (_, i) => <Cy key={`b${i}`} p={[i % 2 ? -14.2 : -5.8, 1.1, 58 - i * 11]} r={0.3} h={0.9} c={PAL.dark} seg={6} />)}
      <Model name="lamp" position={[-10, 0.75, 40]} /><Model name="lamp" position={[-10, 0.75, 0]} /><Model name="lamp" position={[-10, 0.75, -26]} />
      <Bx p={[-8, 1.35, 30]} s={[2, 1.6, 2]} c={PAL.yellow} /><Bx p={[-12, 1.15, 12]} s={[1.8, 1.2, 1.8]} c={PAL.teal} /><Bx p={[-9, 1.0, -8]} s={[2.4, 1, 1.4]} c={PAL.orange} />
      {/* moored boats */}
      {boats.map(([p, yaw], i) => <group key={i} position={[p[0], 0, p[2]]} rotation={[0, yaw, 0]} scale={i === 5 ? 1.4 : 0.8}><FlatBoat position={[0, p[1] + bob(i), 0]} t={t} k={g} crush={0} /></group>)}
      {Array.from({ length: 9 }, (_, i) => <Buoy key={i} i={i} t={t} p={[-120 + i * 34 + rnd(`bx${i}`) * 14, 0, -20 - ((i * 37) % 160)]} />)}
      {/* breakwater arm (grey blocks) curving round the harbour */}
      {Array.from({ length: 12 }, (_, i) => <Bx key={i} p={[30 + i * 11, SEA + 0.6 + (i % 2) * 0.2, -150 - Math.sin(i * 0.28) * 12]} s={[11.5, 3.4, 6.5]} c={i % 2 ? PAL.concrete : PAL.grey} r={[0, 0.1 + i * 0.015, 0]} />)}
      {/* quay on the right: sheds, containers, two harbour cranes */}
      <GroundRect x={70} z={30} w={90} d={80} color="#a9b0b8" layer={2} y={0.03} />
      {[[52, 52], [72, 52], [92, 52]].map(([x, z], i) => <group key={i}><Bx p={[x, 3.5, z]} s={[16, 7, 22]} c={[PAL.steel, PAL.concrete, PAL.sandstone][i]} /><Bx p={[x, 7.3, z]} s={[16.6, 0.8, 22.6]} c={PAL.dark} /></group>)}
      {Array.from({ length: 18 }, (_, i) => <Bx key={i} p={[44 + (i % 6) * 5.6, 1.4 + Math.floor(i / 12) * 2.8, 18 - Math.floor((i % 12) / 6) * 2.9 - Math.floor(i / 12) * 0]} s={[5.4, 2.7, 2.5]} c={[PAL.red, PAL.blue, PAL.yellow, PAL.teal, PAL.orange, PAL.purple][i % 6]} />)}
      {[56, 88].map((x, i) => <group key={i} position={[x, 0, -2]}>
        <Bx p={[-5, 9, 0]} s={[1, 18, 1]} c={PAL.orange} /><Bx p={[5, 9, 0]} s={[1, 18, 1]} c={PAL.orange} /><Bx p={[0, 18.4, 0]} s={[12, 1.2, 1.4]} c={PAL.orange} /><Bx p={[3, 18.4, -9]} s={[1, 1, 20]} c={PAL.red} />
      </group>)}
      {/* beach: umbrellas, towels, palms, lifeguard hut */}
      {Array.from({ length: 7 }, (_, i) => { const x = -150 + i * 14, z = 52 + (i % 3) * 3; return <group key={i}><Cy p={[x, 1.2, z]} r={0.08} h={2.4} c={PAL.white} seg={4} /><mesh position={[x, 2.6, z]} castShadow material={flatMat([PAL.red, PAL.yellow, PAL.blue][i % 3])}><coneGeometry args={[1.7, 0.8, 6]} /></mesh><Bx p={[x + 1.6, 0.06, z + 1]} s={[1.6, 0.05, 0.9]} c={[PAL.teal, PAL.orange][i % 2]} /></group>; })}
      {Array.from({ length: 8 }, (_, i) => <Model key={i} name="coconut" position={[-170 + i * 12, 0, 66 + (i % 2) * 5]} yaw={i} />)}
      <Bx p={[-95, 1.6, 58]} s={[4, 3.2, 3.4]} c={PAL.white} /><Bx p={[-95, 3.4, 58]} s={[4.5, 0.4, 3.9]} c={PAL.red} />
      {/* lighthouse on its islet, off to the left */}
      <Lighthouse p={[-130, 0, -75]} />
    </group>
  );
};
