// Zone: NEIGHBOURHOOD. The home street (z +90 .. -160, local = map coords when centred at the origin), houses, parked cars, trees,
// bus stops, pigeons, pedestrians. One hero house on the left (x=-24, z=-38) can cave in: the roof/walls slump on `collapseAt` and the
// rubble comes from the shared physics layer (bodies + impacts from `heroHouseCollapse`, drawn by the video via PhysicsImpacts).
import React, { useMemo } from "react";
import { Model } from "../../three/Model";
import { FlatPigeon, PAL } from "../../three/Flat";
import type { BodyDef, ImpactDef } from "../../physics/sim";
import { FlatNeighbor } from "../../videos/v003/PropsV3"; // flat box pedestrian (precedent from video 03)
import { CrossStreet, HouseP, Street, type V3 } from "./common";
import { NeighbourhoodDetail } from "./NeighbourhoodDetail";

export const HERO_HOUSE: V3 = [-24, 0, -38];
const TREES = ["pine2", "leaf", "coconut", "birch", "pine", "birch2"] as const;
const CARS = ["bmw", "saratoga", "sports", "pickup", "bus"] as const;
const CAR_COLS = ["#e0483f", "#3b7fd4", "#f4d35e", "#2f9c8e", "#9aa7b4"];
const ss = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };

export type NeighbourhoodOpts = {
  k?: (t: number) => number;   // gravity multiple at act time t (pedestrians hunch / flatten, pigeons settle)
  collapseAt?: number;         // act time (s) when the hero roof caves in (default: never)
};

/** Physics hook: roof planks + dust impact for the hero house. Add the result to the video's SceneDef (world coords = map coords). */
export function heroHouseCollapse(center: V3, at: number): { bodies: BodyDef[]; impacts: ImpactDef[] } {
  const [hx, , hz] = [HERO_HOUSE[0] + center[0], 0, HERO_HOUSE[2] + center[2]], bodies: BodyDef[] = [];
  const cols = ["#8a3b32", PAL.tan, PAL.brown, "#5d3a55"];
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2, rr = 1 + (i % 4) * 1.5;
    bodies.push({
      id: `hh${i}`, shape: { kind: "box", size: [1.5 + (i % 3) * 0.5, 0.4, 1.4 + (i % 2) * 0.7] },
      pos: [hx + Math.cos(a) * rr, 7.4 + (i % 3) * 0.9, hz + Math.sin(a) * rr * 0.8], vel: [Math.cos(a) * 1.8, -3, Math.sin(a) * 1.8],
      angVel: [2.4 + (i % 3), -2.2, 1.6], mass: 160, restitution: 0.12, friction: 0.85, spawnAt: at + 0.15 + (i % 6) * 0.1, life: 16, color: cols[i % 4],
    });
  }
  return { bodies, impacts: [{ id: "heroHouse", at: at + 0.7, pos: [hx, 0.08, hz], mass: 9000, speed: 15, maxRadius: 5, color: PAL.tan }] };
}

export const Neighbourhood: React.FC<{ t: number; center: V3; opts?: NeighbourhoodOpts }> = ({ t, opts = {} }) => {
  const k = opts.k?.(t) ?? 1, tc = opts.collapseAt ?? 1e9;
  const sink = ss((t - tc) / 1.3), squash = ss((t - tc - 0.5) / 1.1);
  const rows = useMemo(() => Array.from({ length: 8 }, (_, i) => 60 - i * 30), []);
  const people: [V3, number, string, string][] = [
    [[-3.3, 0.03, -9], 0.25, PAL.red, PAL.navy], [[10.1, 0.03, -13], -0.4, PAL.yellow, PAL.dark], [[-3.6, 0.03, -22], 0.15, PAL.teal, PAL.brown],
    [[10.1, 0.03, -29], -0.3, PAL.purple, PAL.navy], [[-3.5, 0.03, -38], 0.4, PAL.orange, PAL.dark], [[10.1, 0.03, -46], -0.2, PAL.blue, PAL.dark],
    [[-3.4, 0.03, -58], 0.1, PAL.green, PAL.navy], [[10.1, 0.03, -68], -0.5, PAL.red, PAL.brown],
  ];
  const pigeonAlt = Math.max(0.05, k < 1.55 ? 0.5 + Math.abs(Math.sin(t * 9)) * 0.7 : 0.5 - ss((k - 1.55) / 0.45) * 0.45);
  return (
    <group>
      <Street z0={95} z1={-175} />
      <CrossStreet z={-165} x0={-110} x1={110} />
      {rows.map((z) => {
        const n = Math.abs(Math.round(z / 30)), side = n % 2 ? 1 : -1, isHero = z === -30;
        return (
          <group key={z}>
            <Model name={TREES[n % 6]} position={[-9 - (n % 3), 0, z]} yaw={z} tint="#3f8f3a" />
            <Model name={TREES[(n + 3) % 6]} position={[13 + (n % 3), 0, z - 14]} yaw={z} tint="#3f8f3a" />
            <Model name="lamp" position={[-3.6, 0, z - 8]} /><Model name="lamp2" position={[9.6, 0, z - 22]} yaw={Math.PI} />
            {n % 4 === 0 && <><Model name="busStop" position={[-4.2, 0, z - 14]} yaw={Math.PI / 2} /><Model name="bench" position={[-3.9, 0, z - 20]} yaw={Math.PI / 2} /></>}
            {n % 4 === 2 && <><Model name="busStop" position={[10.0, 0, z - 6]} yaw={-Math.PI / 2} /><Model name="bench" position={[9.9, 0, z - 12]} yaw={-Math.PI / 2} /></>}
            {n % 2 === 0 && <Model name="trashcan" position={[-3.9, 0, z - 2]} tint={["#3f9a3a", "#3b7fd4", "#9aa7b4"][n % 3]} />}
            {n % 3 === 0 && <Model name="hydrant" position={[10, 0, z - 26]} />}
            {n % 3 === 1 && <Model name="mailbox" position={[-3.8, 0, z - 4]} yaw={Math.PI / 2} />}
            {n % 2 === 1 && <Model name="signPost" position={[10, 0, z - 2]} />}
            <Model name={CARS[n % 5]} position={[side > 0 ? 7.6 : -1.9, 0, z - 17]} yaw={Math.PI / 2} tint={CAR_COLS[n % 5]} />
            {n % 3 === 2 && <Model name="sports" position={[side > 0 ? -1.9 : 7.6, 0, z - 6]} yaw={-Math.PI / 2} tint="#f2992e" />}
            {isHero ? <HouseP position={[HERO_HOUSE[0], 0, HERO_HOUSE[2]]} seed="hero" yaw={0.2} roofSink={sink} wallSquash={squash} /> : <HouseP position={[-24, 0, z - 8]} seed={`h${z}`} yaw={0.2} />}
            <HouseP position={[26, 0, z - 20]} seed={`g${z}`} yaw={-0.2} />
            <HouseP position={[-58, 0, z - 4]} seed={`i${z}`} yaw={0.1} /><HouseP position={[60, 0, z - 16]} seed={`j${z}`} yaw={-0.1} />
            {n % 5 === 0 && <FlatPigeon position={[1.5 + (n % 4), 0.05, z - 5]} headTilt={0.2} rotY={n} />}
          </group>
        );
      })}
      {people.map(([p, yaw, shirt, pants], i) => <FlatNeighbor key={i} position={p} yaw={yaw} shirt={shirt} pants={pants} k={k} t={t} seed={`a${i}`} />)}
      <NeighbourhoodDetail t={t} k={k} />
      <FlatPigeon position={[1.2, pigeonAlt, -10]} headTilt={k > 1.8 ? 0.5 : 0.1} rotY={0.7} />
      <FlatPigeon position={[3.1, Math.max(0.05, pigeonAlt * 0.6), -19]} headTilt={0.3} rotY={-1.1} />
    </group>
  );
};
