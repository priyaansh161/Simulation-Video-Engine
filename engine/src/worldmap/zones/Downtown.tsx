// Zone: DOWNTOWN on the shore (map centre (500, 0, -1000)). A 5 x 3 grid of blocks (70 m pitch, 12 m streets); every block holds one
// tall tower (14 total) plus low-rises. The 14 towers are COLLAPSIBLE: each is 5 stacked storeys; on `collapseAt + i*0.28` the static
// tower is replaced by 5 physics storey bodies (shared physics layer) that fold and pancake, with a big impact per tower.
// The video adds `downtownCollapse(center, at)` to its SceneDef and draws PhysicsImpacts; this zone draws the standing towers + dust.
import React, { useMemo } from "react";
import { PAL, flatMat } from "../../three/Flat";
import type { BodyDef, ImpactDef } from "../../physics/sim";
import { CrossStreet, GroundRect, Instanced, Slope, Street, rnd, type Inst, type V3 } from "./common";

const COLS = [PAL.concrete, PAL.steel, PAL.marble, PAL.sandstone, PAL.grey, PAL.tan, PAL.glass];
const STOREYS = 5, PITCH = 70, GAP = 0.28;
export type Tower = { i: number; x: number; z: number; w: number; d: number; h: number; c: string };

/** The 14 towers in zone-local coordinates (deterministic). Block (col 0..4, row 0..2), one block skipped for a plaza. */
export const TOWERS: Tower[] = (() => {
  const out: Tower[] = []; let i = 0;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
    if (r === 1 && c === 2) continue; // central plaza
    const bx = (c - 2) * PITCH, bz = (r - 1) * PITCH, h = 70 + rnd(`dt${r}${c}`) * 100, w = 20 + rnd(`dw${r}${c}`) * 6;
    out.push({ i: i++, x: bx - 15, z: bz - 15, w, d: w - 1 + rnd(`dd${r}${c}`) * 2, h, c: COLS[(r * 5 + c) % COLS.length] });
  }
  return out;
})();

const towerAt = (tw: Tower) => (i: number) => tw.h / STOREYS * (i + 0.5);

/** Physics hook: storey bodies (fold + pancake) and one big impact per tower. World coords = map coords (`center` offsets the zone). */
export function downtownCollapse(center: V3, at: number): { bodies: BodyDef[]; impacts: ImpactDef[] } {
  const bodies: BodyDef[] = [], impacts: ImpactDef[] = [];
  TOWERS.forEach((tw) => {
    const t0 = at + tw.i * GAP, sh = tw.h / STOREYS, y = towerAt(tw), dir = tw.i % 2 ? 1 : -1;
    for (let j = 0; j < STOREYS; j++) {
      const top = j / (STOREYS - 1); // upper storeys get pushed sideways and spun so the tower folds instead of stacking neatly
      bodies.push({
        id: `tw${tw.i}c${j}`, shape: { kind: "box", size: [tw.w, sh, tw.d] }, pos: [center[0] + tw.x, y(j), center[2] + tw.z],
        vel: [dir * 3.5 * top * top, -6 * (0.3 + top), (rnd(`tv${tw.i}${j}`) - 0.5) * 4 * top], angVel: [(rnd(`ta${tw.i}${j}`) - 0.5) * 1.6 * top, 0, dir * 0.9 * top],
        mass: tw.w * tw.d * sh * 400, restitution: 0.04, friction: 0.9, spawnAt: t0 + j * 0.06, life: 20, color: j % 2 ? tw.c : PAL.concrete,
      });
    }
    impacts.push({ id: `twHit${tw.i}`, at: t0 + 1.0, pos: [center[0] + tw.x, 0.08, center[2] + tw.z], mass: 4e6, speed: 14, maxRadius: 16, color: PAL.concrete });
  });
  return { bodies, impacts };
}

/** Standing tower: 5 storey boxes + two glazing bands each. */
const StandingTower: React.FC<{ tw: Tower }> = ({ tw }) => {
  const sh = tw.h / STOREYS;
  return (
    <group position={[tw.x, 0, tw.z]}>
      {Array.from({ length: STOREYS }, (_, j) => (
        <group key={j} position={[0, towerAt(tw)(j), 0]}>
          <mesh castShadow receiveShadow material={flatMat(j % 2 ? tw.c : PAL.concrete)}><boxGeometry args={[tw.w, sh, tw.d]} /></mesh>
          {[-0.22, 0.22].map((f) => <mesh key={f} position={[0, f * sh, 0]} castShadow material={flatMat(PAL.navy)}><boxGeometry args={[tw.w + 0.3, sh * 0.26, tw.d + 0.3]} /></mesh>)}
        </group>
      ))}
      <mesh position={[0, tw.h + 0.6, 0]} castShadow material={flatMat(PAL.dark)}><boxGeometry args={[tw.w * 0.5, 1.2, tw.d * 0.5]} /></mesh>
    </group>
  );
};

/** Dust cloud that grows and fades after a tower lets go (pure function of time since the collapse). */
const Dust: React.FC<{ tw: Tower; k: number }> = ({ tw, k }) => {
  if (k < 0 || k > 9) return null;
  const e = 1 - Math.exp(-k * 0.7), o = Math.max(0, 0.8 * (1 - k / 9));
  return (
    <group position={[tw.x, 0, tw.z]}>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 + rnd(`du${tw.i}${i}`), r = (6 + rnd(`dr${tw.i}${i}`) * 10) * e * 1.6, s = (6 + rnd(`dz${tw.i}${i}`) * 8) * (0.4 + e) * (tw.h / 110);
        return <mesh key={i} position={[Math.cos(a) * r, 3 + e * (8 + (i % 4) * 5), Math.sin(a) * r]} scale={s} rotation={[i, i * 2, 0]}>
          <icosahedronGeometry args={[1, 0]} /><meshStandardMaterial color={i % 2 ? "#d9d3c7" : "#b5ad9e"} flatShading roughness={1} transparent opacity={o} depthWrite={false} />
        </mesh>;
      })}
    </group>
  );
};

export const Downtown: React.FC<{ t: number; center: V3; collapseAt?: number }> = ({ t, collapseAt = 1e9 }) => {
  const lows = useMemo(() => {
    const out: Inst[] = [], glass: Inst[] = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
      const bx = (c - 2) * PITCH, bz = (r - 1) * PITCH;
      for (const [ox, oz] of [[16, 14], [16, -18], [-16, 16]] as const) {
        if (r === 1 && c === 2) continue;
        const h = 8 + rnd(`lr${r}${c}${ox}${oz}`) * 24, w = 15 + rnd(`lw${r}${c}${ox}${oz}`) * 4;
        out.push({ p: [bx + ox, h / 2, bz + oz], s: [w, h, w], c: COLS[Math.floor(rnd(`lc${r}${c}${ox}${oz}`) * COLS.length)] });
        glass.push({ p: [bx + ox, h * 0.62, bz + oz], s: [w + 0.3, h * 0.2, w + 0.3], c: PAL.navy });
      }
    }
    return { out, glass };
  }, []);
  const streetsX = [-105, -35, 35, 105], streetsZ = [-35, 35];
  return (
    <group>
      {/* quay slab + sloped sand skirts on the three seaward sides (no slab edge ever shows) */}
      <mesh position={[0, -2, 0]} receiveShadow material={flatMat("#aab1b9")}><boxGeometry args={[390, 4, 300]} /></mesh>
      <Slope position={[0, 0, -150]} w={420} len={26} drop={2.6} axis="z-" />
      <Slope position={[195, 0, 0]} w={330} len={26} drop={2.6} axis="x+" />
      <Slope position={[-195, 0, 0]} w={330} len={26} drop={2.6} axis="x-" />
      {streetsX.map((x) => <Street key={x} x={x} z0={150} z1={-150} roadW={11} walkW={15} />)}
      {streetsZ.map((z) => <CrossStreet key={z} z={z} x0={-190} x1={190} w={11} />)}
      <GroundRect x={0} z={0} w={50} d={50} color="#6aa84f" layer={1} y={0.02} />
      <Instanced items={lows.out} /><Instanced items={lows.glass} />
      {TOWERS.map((tw) => {
        const k = t - (collapseAt + tw.i * GAP);
        return k < 0 ? <StandingTower key={tw.i} tw={tw} /> : <Dust key={tw.i} tw={tw} k={k} />;
      })}
    </group>
  );
};
