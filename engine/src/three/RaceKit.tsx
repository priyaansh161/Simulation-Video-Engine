// ENGINE v5.5 RACE KIT (3D side). Built from the 2026-12-11 benchmark study (BENCHMARK_INTENSITY.md):
//  - RaceAvenue: an endless avenue along -Z that KEEPS its damage. Blocks stream in around the camera and the hero, and
//    every car, bin, person, window and metre of road reacts to the moment the hero passed it (lib/wake.ts). Cut back to
//    the same street later and the wreckage is still there: the "home base" that lets viewers measure escalation.
//  - WakeReact: wrap any prop to make it rock, slide or flip according to its wake stage.
//  - RoadTrail: dust wake, lifted litter, cracks and a glowing melt line along the hero's path (persistent, cooling).
//  - RaceRunner: the hero (ArticulatedFred) with stride, motion ghosts, a standing shock cone above Mach 1 and heat glow.
//  - RivalModel: flat low-poly rivals by kind (bicycle, motorbike, supercar, train, helicopter, airliner, jet, rocket, probe).
// Everything is a pure function of (track, t): deterministic across render tabs. Hero runs from z = 0 towards -Z on x = 0.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { V3 } from "../physics/sim";
import type { Track, RivalKind, RaceEvent } from "../lib/race";
import { mach, stagnationTempK, C_SOUND, rivalGap, screenGap } from "../lib/race";
import { WAKE_LADDER, roadState, stageIndex, wakeAt } from "../lib/wake";
import { FlatBuilding } from "./FlatBuildings";
import { GlossyCar } from "../worlds/CinematicCity";
import { NpcActor, CROWD_LOOKS, type NpcBehavior } from "./NpcDirector";
import { ArticulatedFred, posePanicSprint, type ArticulatedPose } from "./ArticulatedFred";
import { PAL, surfaceMat } from "./Flat";

export const BLOCK_LEN = 32;           // metres of avenue per streamed block
export const ROAD_HALF = 7;            // carriageway half-width
export const KERB_X = 5.4;             // parked-car lane centre
export const WALK_X = 9.2;             // sidewalk centre
export const FACADE_X = 13;            // building front line

const S = { rock: stageIndex("rock"), shove: stageIndex("shove"), flip: stageIndex("flip"), windows: stageIndex("windows"),
  spill: stageIndex("spill"), stagger: stageIndex("stagger"), knock: stageIndex("knockdown"), litter: stageIndex("litter") };

const mat = (c: string, k: Parameters<typeof surfaceMat>[1] = "matte") => surfaceMat(c, k);

// ---------------------------------------------------------------------------------------------------------------------
// WakeReact: rock / shove / flip any prop. `side` = +1 if the prop sits at +x of the path (it is thrown towards +x).
// ---------------------------------------------------------------------------------------------------------------------
export function wakeTransform(stage: number, k: number, load: number, side: number, seed: string): { pos: V3; rot: V3 } {
  if (k < 0 || stage < S.rock) return { pos: [0, 0, 0], rot: [0, 0, 0] };
  const r = (n: string) => random(seed + n);
  if (stage >= S.flip) {
    // Ballistic tumble outwards, then rest on its roof/side. Launch speed grows with the load (soft log).
    const vOut = 6 + 5 * Math.log10(load / WAKE_LADDER[S.flip].pa + 1) * 3, vy = 5 + r("vy") * 4, g = 9.81;
    const tl = (2 * vy) / g, kk = Math.min(k, tl);
    const slide = k > tl ? Math.min(1.2, (k - tl) * 2) * (1.2 - Math.min(1.2, (k - tl) * 2) / 2) : 0;
    const x = side * (vOut * kk + slide * 3), y = Math.max(0, vy * kk - 0.5 * g * kk * kk);
    const spin = Math.min(kk / tl, 1) * Math.PI * (r("sp") > 0.5 ? 1 : 2) * side;
    return { pos: [x, y, (r("z") - 0.5) * 2 * kk], rot: [0, (r("yaw") - 0.5) * 1.2 * Math.min(1, k), spin] };
  }
  if (stage >= S.shove) {
    const u = 1 - Math.exp(-k * 2.5), dist = 1.5 + 3 * r("d");
    return { pos: [side * dist * u, 0, (r("z") - 0.5) * u], rot: [0, (r("yaw") - 0.5) * 0.9 * u, side * 0.12 * Math.exp(-k * 3) * Math.sin(k * 14)] };
  }
  // Rock: damped roll about the long axis.
  const amp = 0.05 + 0.06 * Math.min(1, load / WAKE_LADDER[S.windows].pa);
  return { pos: [0, 0, 0], rot: [0, 0, side * amp * Math.exp(-k * 2.2) * Math.sin(k * 11)] };
}

export const WakeReact: React.FC<{ track: Track; s: number; d: number; side: number; t: number; seed: string; children: React.ReactNode; position: V3; yaw?: number }> = ({ track, s, d, side, t, seed, children, position, yaw = 0 }) => {
  const w = wakeAt(track, s, d, t);
  const { pos, rot } = wakeTransform(w.stage, w.k, w.load, side, seed);
  return (
    <group position={[position[0] + pos[0], position[1] + pos[1], position[2] + pos[2]]} rotation={[rot[0], yaw + rot[1], rot[2]]}>
      {children}
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// Glass: each building front sheds shards into the street once its load passes the window threshold.
// ---------------------------------------------------------------------------------------------------------------------
const GlassBurst: React.FC<{ track: Track; z0: number; len: number; side: number; h: number; t: number; seed: string; count?: number }> = ({ track, z0, len, side, h, t, seed, count = 60 }) => {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(() => Array.from({ length: count }, (_, i) => ({
    z: z0 - random(`${seed}g${i}z`) * len, y: 2 + random(`${seed}g${i}y`) * Math.min(h - 2, 26),
    vx: -side * (2 + random(`${seed}g${i}vx`) * 7), vy: random(`${seed}g${i}vy`) * 3, s: 0.35 + random(`${seed}g${i}s`) * 0.6,
    r: random(`${seed}g${i}r`), dl: random(`${seed}g${i}dl`) * 0.25,
  })), [count, z0, len, side, h, seed]);
  useLayoutEffect(() => {
    if (!ref.current) return;
    seeds.forEach((p, i) => {
      const w = wakeAt(track, -p.z, FACADE_X, t);
      const k = w.k - p.dl;
      if (w.stage < S.windows || k < 0) dummy.scale.setScalar(0);
      else {
        const tl = (p.vy + Math.sqrt(p.vy * p.vy + 2 * 9.81 * p.y)) / 9.81, kk = Math.min(k, tl);
        dummy.position.set(side * (FACADE_X - 0.1) + p.vx * kk, Math.max(0.03, p.y + p.vy * kk - 4.905 * kk * kk), p.z);
        dummy.rotation.set(k < tl ? kk * 9 * p.r : Math.PI / 2, kk * 7, k < tl ? kk * 11 : p.r * 6);
        dummy.scale.setScalar(p.s);
      }
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false} userData={{ noAO: true }}>
      <planeGeometry args={[1, 0.7]} />
      <meshStandardMaterial color="#cdeeff" emissive="#8fdcff" emissiveIntensity={0.5} transparent opacity={0.85} side={THREE.DoubleSide} metalness={0.5} roughness={0.08} />
    </instancedMesh>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// People on the sidewalk. Reaction from their wake stage: stare -> flinch (coffee flies) -> back away -> knocked over.
// ---------------------------------------------------------------------------------------------------------------------
const Walker: React.FC<{ track: Track; z: number; x: number; t: number; seed: string; heroZ: number }> = ({ track, z, x, t, seed, heroZ }) => {
  const d = Math.abs(x), side = Math.sign(x);
  const w = wakeAt(track, -z, d, t);
  const look = CROWD_LOOKS[Math.floor(random(seed + "l") * CROWD_LOOKS.length)];
  const near = Math.abs(heroZ - z) < 40;
  let behavior: NpcBehavior = near ? "point" : "idle";
  if (w.k >= 0 && w.stage >= S.spill) behavior = w.k < 1.2 ? "flinch" : "backAway";
  const knocked = w.k >= 0 && w.stage >= S.knock;
  const kk = Math.max(0, w.k);
  const fall = knocked ? Math.min(1, kk * 2.5) : 0;
  const slide = knocked ? side * Math.min(3, kk * 4) * (1 - Math.min(1, kk * 4) / 2) : 0;
  const hasCup = random(seed + "cup") > 0.45;
  // Coffee cup: leaves the hand on the "spill" stage.
  let cup: React.ReactNode = null;
  if (hasCup) {
    if (w.k < 0 || w.stage < S.spill) cup = <mesh position={[x + side * 0.35, 1.15, z]} material={mat("#f3efe6")}><cylinderGeometry args={[0.05, 0.04, 0.13, 7]} /></mesh>;
    else {
      const k = Math.min(w.k, 0.9), vx = side * (3 + w.v * 0.02);
      cup = (
        <group position={[x + side * 0.35 + vx * k, Math.max(0.05, 1.15 + 2.5 * k - 4.9 * k * k), z]} rotation={[k * 9, 0, k * 12]}>
          <mesh material={mat("#f3efe6")}><cylinderGeometry args={[0.05, 0.04, 0.13, 7]} /></mesh>
          {w.k < 0.9 && <mesh position={[0, 0.12, 0]} material={mat("#5a3a22")}><sphereGeometry args={[0.07, 5, 4]} /></mesh>}
        </group>
      );
    }
  }
  return (
    <>
      <group position={[x + slide, 0, z]} rotation={[0, 0, -side * fall * (Math.PI / 2)]}>
        <NpcActor position={[0, 0, 0]} yaw={side > 0 ? -Math.PI / 2 : Math.PI / 2} look={look} behavior={knocked ? "idle" : behavior} t={t} phase={random(seed + "p") * 6} lookAt={near && !knocked ? [0, 1.2, heroZ] : undefined} />
      </group>
      {cup}
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// Litter: paper, leaves and cans that lift when the wake passes, then settle.
// ---------------------------------------------------------------------------------------------------------------------
const Litter: React.FC<{ track: Track; z0: number; len: number; t: number; seed: string; count?: number }> = ({ track, z0, len, t, seed, count = 50 }) => {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colors = useMemo(() => ["#f4f1e8", "#e8d9a6", "#c9e3b0", "#d8b48a", "#f3f6fa"], []);
  const seeds = useMemo(() => Array.from({ length: count }, (_, i) => {
    const side = random(`${seed}l${i}sd`) > 0.5 ? 1 : -1;
    return { side, x: side * (2 + random(`${seed}l${i}x`) * 9), z: z0 - random(`${seed}l${i}z`) * len,
      up: 2 + random(`${seed}l${i}up`) * 6, out: 2 + random(`${seed}l${i}o`) * 8, back: 2 + random(`${seed}l${i}b`) * 10, r: random(`${seed}l${i}r`),
      c: colors[Math.floor(random(`${seed}l${i}c`) * colors.length)] };
  }), [count, z0, len, seed, colors]);
  useLayoutEffect(() => {
    if (!ref.current) return;
    seeds.forEach((p, i) => {
      const w = wakeAt(track, -p.z, Math.abs(p.x), t);
      const k = w.k;
      if (k < 0 || w.stage < S.litter) { dummy.position.set(p.x, 0.02, p.z); dummy.rotation.set(-Math.PI / 2, 0, p.r * 6); }
      else {
        const air = Math.min(k, 3.2), drift = 1 - Math.exp(-air * 1.4), fly = Math.sin(Math.min(1, air / 3.2) * Math.PI);
        dummy.position.set(p.x + p.side * p.out * drift, 0.02 + p.up * fly * Math.min(1, w.stage / 4), p.z + p.back * drift);
        dummy.rotation.set(-Math.PI / 2 + air * 5 * p.r, air * 3, air * 7);
      }
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
      ref.current.setColorAt(i, new THREE.Color(p.c));
    });
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false} castShadow userData={{ noAO: true }}>
      <planeGeometry args={[0.32, 0.24]} />
      <meshStandardMaterial side={THREE.DoubleSide} roughness={1} />
    </instancedMesh>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// RoadTrail: dust wake + cracks + glowing melt line under the hero's path. Persistent; the melt line cools over time.
// ---------------------------------------------------------------------------------------------------------------------
export const RoadTrail: React.FC<{ track: Track; t: number; zFrom: number; zTo: number; step?: number }> = ({ track, t, zFrom, zTo, step: minStep = 1.2 }) => {
  const crackRef = useRef<THREE.InstancedMesh>(null!);
  const meltRef = useRef<THREE.InstancedMesh>(null!);
  const dustRef = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const N = 900;
  // Step is a power-of-two multiple of minStep so sample points (and their seeded cracks) stay put from frame to frame.
  const step = minStep * Math.pow(2, Math.max(0, Math.ceil(Math.log2((zFrom - zTo) / N / minStep))));
  const n = Math.max(1, Math.ceil((zFrom - zTo) / step));
  useLayoutEffect(() => {
    let ci = 0, mi = 0, di = 0;
    const col = new THREE.Color();
    for (let i = 0; i < n && i < N; i++) {
      const zi = Math.floor(zFrom / step) * step - i * step;
      const tp = track.passTime(-zi);
      if (!isFinite(tp) || tp > t) continue;
      const v = track.v(tp), road = roadState(v), age = t - tp;
      const r = (s: string) => random(`rt${Math.round(zi * 10)}${s}`);
      if (road.crack && crackRef.current) {
        for (let j = 0; j < 2; j++) {
          dummy.position.set((r("x" + j) - 0.5) * 1.6, 0.03, zi + (r("z" + j) - 0.5) * step);
          dummy.rotation.set(-Math.PI / 2, 0, (r("a" + j) - 0.5) * 2.2);
          dummy.scale.set(0.12 + r("w" + j) * 0.1, step * (0.8 + r("l" + j) * 1.4) * Math.min(1, mach(v) / 3), 1);
          dummy.updateMatrix(); crackRef.current.setMatrixAt(ci++, dummy.matrix);
        }
      }
      if (road.soften && meltRef.current) {
        const heat = Math.max(road.glow, 0.15) * Math.exp(-age / 9);
        dummy.position.set(0, 0.035, zi); dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.scale.set(0.5 + road.glow * 0.9, step * 1.05, 1);
        dummy.updateMatrix(); meltRef.current.setMatrixAt(mi, dummy.matrix);
        col.setRGB(0.12 + 2.6 * heat, 0.05 + 1.1 * heat * heat, 0.03 + 0.25 * heat * heat * heat);
        meltRef.current.setColorAt(mi++, col);
      }
      if (dustRef.current && v > 6) {
        const life = 2.5 + Math.min(6, mach(v) * 3), u = age / life;
        if (u < 1) {
          const grow = 0.3 + Math.min(1.6, v / 150) * Math.sqrt(u) * 2.2;
          dummy.position.set((r("dx") - 0.5) * 2 * u, grow * 0.55, zi + u * 2);
          dummy.rotation.set(r("r1") * 6, r("r2") * 6, 0);
          dummy.scale.setScalar(grow);
          dummy.updateMatrix(); dustRef.current.setMatrixAt(di, dummy.matrix);
          const a = 1 - u * 0.5;
          col.setRGB(0.62 * a, 0.52 * a, 0.40 * a);
          dustRef.current.setColorAt(di++, col);
        }
      }
    }
    for (const [ref, cnt] of [[crackRef, ci], [meltRef, mi], [dustRef, di]] as const) {
      if (!ref.current) continue;
      ref.current.count = cnt;
      ref.current.instanceMatrix.needsUpdate = true;
      if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
    }
  });
  return (
    <group>
      <instancedMesh ref={crackRef} args={[undefined, undefined, N * 2]} frustumCulled={false} userData={{ noAO: true }}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial color="#14171c" />
      </instancedMesh>
      <instancedMesh ref={meltRef} args={[undefined, undefined, N]} frustumCulled={false} userData={{ noAO: true }}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={dustRef} args={[undefined, undefined, N]} frustumCulled={false} userData={{ noAO: true }}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial roughness={1} transparent opacity={0.42} depthWrite={false} flatShading />
      </instancedMesh>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// RaceAvenue: the endless street. Streams blocks around every point in `views` (hero z, camera z, ...).
// ---------------------------------------------------------------------------------------------------------------------
const CAR_COLS = [PAL.red, PAL.blue, PAL.white, "#2c3440", PAL.yellow, PAL.teal, "#b9c2cc", PAL.orange];

const Block: React.FC<{ i: number; track: Track; t: number; heroZ: number; people: boolean }> = ({ i, track, t, heroZ, people }) => {
  const z0 = -i * BLOCK_LEN;
  const r = (s: string) => random(`blk${i}${s}`);
  const cars = [-1, 1].flatMap((side) => [0, 1, 2].filter((j) => r(`c${side}${j}`) > 0.25).map((j) => ({ side, z: z0 - 4 - j * 9.5 - r(`cz${side}${j}`) * 2, j })));
  const walkers = people ? [-1, 1].flatMap((side) => [0, 1].filter((j) => r(`w${side}${j}`) > 0.35).map((j) => ({ side, z: z0 - 6 - j * 14 - r(`wz${side}${j}`) * 6, j }))) : [];
  const bh = (side: number) => 16 + r(`h${side}`) * 34;
  return (
    <group>
      {/* Road, kerbs, sidewalks */}
      <mesh position={[0, 0, z0 - BLOCK_LEN / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mat("#3a3f47", "asphalt")}><planeGeometry args={[ROAD_HALF * 2, BLOCK_LEN]} /></mesh>
      {[-1, 1].map((side) => (
        <React.Fragment key={side}>
          <mesh position={[side * (ROAD_HALF + 3), 0.09, z0 - BLOCK_LEN / 2]} receiveShadow material={mat("#c9ccd1")}><boxGeometry args={[6, 0.18, BLOCK_LEN]} /></mesh>
          <mesh position={[side * 3.5, 0.012, z0 - BLOCK_LEN / 2]} rotation={[-Math.PI / 2, 0, 0]} material={mat("#eef0f2")}><planeGeometry args={[0.15, BLOCK_LEN]} /></mesh>
          {[0, 1, 2, 3].map((k) => (
            <mesh key={k} position={[0, 0.012, z0 - 3 - k * 8]} rotation={[-Math.PI / 2, 0, 0]} material={mat("#f4d35e")}><planeGeometry args={[0.18, 3.2]} /></mesh>
          ))}
          <FlatBuilding position={[side * (FACADE_X + 7), 0, z0 - BLOCK_LEN / 2]} w={14} d={BLOCK_LEN - 3} h={bh(side)} seed={`rb${i}${side}`} />
          <GlassBurst track={track} z0={z0 - 1.5} len={BLOCK_LEN - 3} side={side} h={bh(side)} t={t} seed={`gb${i}${side}`} count={110} />
          {/* Lamp post */}
          <group position={[side * (ROAD_HALF + 0.6), 0.18, z0 - 16]}>
            <mesh position={[0, 3, 0]} material={mat("#4a5260", "metal")}><cylinderGeometry args={[0.08, 0.1, 6, 6]} /></mesh>
            <mesh position={[-side * 0.7, 6, 0]} material={mat("#4a5260", "metal")}><boxGeometry args={[1.4, 0.12, 0.2]} /></mesh>
          </group>
        </React.Fragment>
      ))}
      {cars.map((c) => (
        <WakeReact key={`${c.side}${c.j}`} track={track} s={-c.z} d={KERB_X} side={c.side} t={t} seed={`car${i}${c.side}${c.j}`} position={[c.side * KERB_X, 0, c.z]} yaw={Math.PI / 2}>
          <GlossyCar position={[0, 0, 0]} color={CAR_COLS[Math.floor(r(`cc${c.side}${c.j}`) * CAR_COLS.length)]} taxi={r(`tx${c.side}${c.j}`) > 0.8} />
        </WakeReact>
      ))}
      {/* Bins: tip at "stagger", fly at "shove" */}
      {[-1, 1].map((side) => (
        <WakeReact key={`bin${side}`} track={track} s={-(z0 - 22)} d={ROAD_HALF + 0.9} side={side} t={t} seed={`bin${i}${side}`} position={[side * (ROAD_HALF + 0.9), 0.18, z0 - 22]}>
          <mesh position={[0, 0.5, 0]} castShadow material={mat(PAL.green)}><cylinderGeometry args={[0.32, 0.28, 1, 8]} /></mesh>
        </WakeReact>
      ))}
      {walkers.map((w) => <Walker key={`${w.side}${w.j}`} track={track} z={w.z} x={w.side * WALK_X} t={t} seed={`wk${i}${w.side}${w.j}`} heroZ={heroZ} />)}
      <Litter track={track} z0={z0} len={BLOCK_LEN} t={t} seed={`lt${i}`} count={36} />
    </group>
  );
};

export const RaceAvenue: React.FC<{ track: Track; t: number; views: number[]; ahead?: number; behind?: number; people?: boolean }> = ({ track, t, views, ahead = 260, behind = 120, people = true }) => {
  const heroZ = -track.screenX(t);
  const idx = new Set<number>();
  for (const z of views) {
    const a = Math.floor(-(z + behind) / BLOCK_LEN), b = Math.ceil(-(z - ahead) / BLOCK_LEN);
    for (let i = Math.max(-2, a); i <= b; i++) idx.add(i);
  }
  const list = [...idx].sort((p, q) => p - q);
  const zMax = Math.max(...views) + behind, zMin = Math.min(...views) - ahead;
  return (
    <group>
      {list.map((i) => <Block key={i} i={i} track={track} t={t} heroZ={heroZ} people={people} />)}
      <RoadTrail track={track} t={t} zFrom={Math.min(0, zMax)} zTo={Math.max(zMin, heroZ)} />
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// RaceRunner: the hero. Calm, focused sprint (not panic), ghosts at speed, standing shock cone, heat glow.
// ---------------------------------------------------------------------------------------------------------------------
export function racePose(stride: number, lean = 0.32): ArticulatedPose {
  const p = posePanicSprint(stride);
  return { ...p, expression: "focused", sweat: 0, hipPitch: lean, headPitch: -0.12 };
}

export const RaceRunner: React.FC<{ track: Track; t: number; x?: number; hideHead?: boolean }> = ({ track, t, x = 0, hideHead }) => {
  const z = -track.screenX(t), v = track.v(t), M = mach(v);
  // Stride phase follows screen distance (2.6 m per stride), so feet never skate; above ~12 m/s cadence is capped and
  // ghosts carry the speed instead.
  const stride = (track.screenX(t) / 2.6) * Math.PI;
  const lean = Math.min(0.55, 0.12 + Math.log10(Math.max(1, v)) * 0.12);
  const pose = racePose(stride, lean);
  const ghosts = v > 40 ? Math.min(5, Math.floor(Math.log10(v / 40) * 3) + 1) : 0;
  const T = stagnationTempK(v), heat = Math.max(0, Math.min(1, (T - 600) / 2400));
  const coneOn = v >= C_SOUND * 0.95;
  const halfAngle = coneOn ? Math.asin(Math.min(1, 1 / Math.max(1, M))) : 0;
  const L = 7;
  return (
    <group>
      <ArticulatedFred position={[x, 0.18, z]} rotation={[0, Math.PI, 0]} pose={pose} t={t} hideHead={hideHead} wraps={false} />
      {Array.from({ length: ghosts }, (_, g) => (
        <group key={g} position={[x, 0.18, z + (g + 1) * 0.9]} scale={[1, 1, 1 + g * 0.15]}>
          <mesh position={[0, 1.0, 0]} userData={{ noAO: true }}><boxGeometry args={[0.55, 1.7, 0.4]} /><meshBasicMaterial color="#dff6ff" transparent opacity={0.16 / (g + 1)} depthWrite={false} /></mesh>
        </group>
      ))}
      {coneOn && (
        <group position={[x, 1.0, z - 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh position={[0, -L / 2, 0]} rotation={[Math.PI, 0, 0]} userData={{ noAO: true }}>
            <coneGeometry args={[Math.tan(halfAngle) * L, L, 20, 1, true]} />
            <meshBasicMaterial color="#e8f8ff" transparent opacity={0.22} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </group>
      )}
      {heat > 0 && (
        <mesh position={[x, 1.0, z - 0.35]} userData={{ noAO: true }}>
          <sphereGeometry args={[0.9 + heat * 0.8, 12, 8]} />
          <meshBasicMaterial color={new THREE.Color(1, 0.45 + heat * 0.4, 0.15 + heat * 0.5)} transparent opacity={0.25 + heat * 0.45} toneMapped={false} depthWrite={false} />
        </mesh>
      )}
      {heat > 0 && <pointLight position={[x, 1.2, z - 0.6]} color="#ff9a4a" intensity={heat * 60} distance={18} />}
    </group>
  );
};

/** Rival's z on the avenue at time t (hero z minus the squashed screen gap). */
export function rivalZ(track: Track, ev: RaceEvent, t: number) { return -track.screenX(t) - screenGap(rivalGap(track, ev, t)); }
/** Subject for a Director `follow` two-shot: the midpoint between hero and rival, so both stay in frame. */
export const twoShotSubject = (track: Track, ev: RaceEvent, laneX: number, y = 1.1) => (t: number): V3 =>
  [laneX / 2, y, (-track.screenX(t) + rivalZ(track, ev, t)) / 2];

// ---------------------------------------------------------------------------------------------------------------------
// RivalModel: flat low-poly stand-ins by kind. Nose points to -Z (the running direction). Origin on the ground.
// ---------------------------------------------------------------------------------------------------------------------
const Bx: React.FC<{ p: V3; s: V3; c: string; k?: Parameters<typeof surfaceMat>[1]; r?: V3 }> = ({ p, s, c, k = "paint", r }) => (
  <mesh position={p} rotation={r} castShadow material={mat(c, k)}><boxGeometry args={s} /></mesh>
);
const Cy: React.FC<{ p: V3; r: number; h: number; c: string; k?: Parameters<typeof surfaceMat>[1]; rot?: V3; seg?: number }> = ({ p, r, h, c, k = "paint", rot, seg = 8 }) => (
  <mesh position={p} rotation={rot} castShadow material={mat(c, k)}><cylinderGeometry args={[r, r, h, seg]} /></mesh>
);

export const RivalModel: React.FC<{ kind: RivalKind; color?: string; t?: number }> = ({ kind, color, t = 0 }) => {
  const c = color ?? PAL.red;
  switch (kind) {
    case "bicycle":
      return (
        <group>
          {[-0.55, 0.55].map((z) => <Cy key={z} p={[0, 0.36, z]} r={0.36} h={0.06} c="#1c2026" k="matte" rot={[0, 0, Math.PI / 2]} seg={12} />)}
          <Bx p={[0, 0.62, 0]} s={[0.06, 0.06, 1.1]} c={c} r={[0.35, 0, 0]} />
          <Bx p={[0, 1.25, 0.1]} s={[0.42, 0.7, 0.3]} c="#2b4570" r={[-0.6, 0, 0]} />
          <Bx p={[0, 1.62, -0.25]} s={[0.26, 0.26, 0.3]} c="#f4d35e" />
        </group>
      );
    case "motorbike":
      return (
        <group>
          {[-0.75, 0.75].map((z) => <Cy key={z} p={[0, 0.34, z]} r={0.34} h={0.2} c="#1c2026" k="matte" rot={[0, 0, Math.PI / 2]} seg={12} />)}
          <Bx p={[0, 0.75, 0]} s={[0.4, 0.45, 1.5]} c={c} />
          <Bx p={[0, 1.15, 0.25]} s={[0.45, 0.6, 0.5]} c="#1f2630" r={[-0.8, 0, 0]} />
          <Bx p={[0, 1.42, -0.15]} s={[0.32, 0.32, 0.36]} c="#eef2f6" />
        </group>
      );
    case "car":
    case "supercar":
      return <GlossyCar position={[0, 0, 0]} yaw={Math.PI / 2} color={c} />;
    case "train":
      return (
        <group position={[0, 6, 0]}>
          <Bx p={[0, 0, 12]} s={[3.2, 3.4, 28]} c="#eef2f6" />
          <Bx p={[0, 0.3, -4]} s={[3.0, 2.6, 6]} c="#eef2f6" r={[-0.25, 0, 0]} />
          <Bx p={[1.62, 0.4, 12]} s={[0.05, 0.8, 26]} c="#5ea3d8" k="glass" />
          <Bx p={[-1.62, 0.4, 12]} s={[0.05, 0.8, 26]} c="#5ea3d8" k="glass" />
          <Bx p={[0, -1.2, 12]} s={[3.25, 0.25, 28]} c={c} />
        </group>
      );
    case "helicopter":
      return (
        <group position={[0, 9, 0]}>
          <Bx p={[0, 0, 0]} s={[2.2, 2.2, 4.4]} c={c} />
          <Bx p={[0, 0.4, 3.8]} s={[0.4, 0.4, 4]} c={c} />
          <Bx p={[0, 1.3, 0]} s={[0.12, 0.06, 11]} c="#1f2630" r={[0, t * 40, 0]} />
          <Bx p={[0, 0.2, -1.9]} s={[1.9, 1.2, 0.6]} c="#5ea3d8" k="glass" />
        </group>
      );
    case "airliner":
      return (
        <group position={[0, 30, 0]}>
          <Cy p={[0, 0, 0]} r={3.2} h={60} c="#eef2f6" rot={[Math.PI / 2, 0, 0]} seg={10} />
          <Bx p={[0, -0.6, 2]} s={[60, 0.5, 9]} c="#d6dbe1" r={[0, 0, 0]} />
          <Bx p={[0, 5, 27]} s={[0.5, 9, 6]} c={c} />
          <Bx p={[0, 1, 27]} s={[20, 0.4, 4]} c="#d6dbe1" />
          {[-10, 10, -18, 18].map((x) => <Cy key={x} p={[x, -2.4, 0]} r={1.2} h={4} c="#9aa7b4" k="metal" rot={[Math.PI / 2, 0, 0]} />)}
        </group>
      );
    case "jet":
      return (
        <group position={[0, 6, 0]}>
          <Bx p={[0, 0, 0]} s={[1.6, 1.2, 18]} c={c === PAL.red ? "#1f2630" : c} />
          <Bx p={[0, -0.1, 4]} s={[11, 0.18, 7]} c={c === PAL.red ? "#2b3340" : c} r={[0, 0, 0]} />
          <Bx p={[0, 1.6, 8]} s={[0.2, 3, 3]} c="#2b3340" />
          <Bx p={[0, 0.5, -5]} s={[1, 0.6, 2.4]} c="#5ea3d8" k="glass" />
          {[-0.5, 0.5].map((x) => <mesh key={x} position={[x, 0, 9.4]} userData={{ noAO: true }}><sphereGeometry args={[0.45, 8, 6]} /><meshBasicMaterial color="#ffb060" toneMapped={false} /></mesh>)}
        </group>
      );
    case "rocket":
      return (
        <group position={[0, 4, 0]}>
          <Cy p={[0, 0, 0]} r={0.9} h={14} c="#1f2630" rot={[Math.PI / 2, 0, 0]} />
          <mesh position={[0, 0, -8]} rotation={[-Math.PI / 2, 0, 0]} castShadow material={mat("#1f2630")}><coneGeometry args={[0.9, 2.4, 8]} /></mesh>
          <Bx p={[0, 0, 6]} s={[6, 0.15, 2.4]} c="#2b3340" />
          <Bx p={[0, 1.2, 6]} s={[0.15, 2.2, 2.4]} c="#2b3340" />
          <mesh position={[0, 0, 8.2]} userData={{ noAO: true }}><sphereGeometry args={[0.8, 8, 6]} /><meshBasicMaterial color="#ffd080" toneMapped={false} /></mesh>
        </group>
      );
    case "probe":
      return (
        <group position={[0, 3, 0]}>
          <Bx p={[0, 0, 0]} s={[1.6, 1.6, 1.6]} c="#d9b25a" k="metal" />
          <Cy p={[0, 0, -1.2]} r={1.6} h={0.12} c="#eef2f6" rot={[Math.PI / 2, 0, 0]} seg={12} />
          <Bx p={[2.4, 0, 0]} s={[3, 0.06, 1.2]} c="#2b4570" />
          <Bx p={[-2.4, 0, 0]} s={[3, 0.06, 1.2]} c="#2b4570" />
        </group>
      );
    case "bullet":
      return (
        <group position={[0, 1.4, 0]}>
          <Cy p={[0, 0, 0]} r={0.05} h={0.3} c="#b8763a" k="metal" rot={[Math.PI / 2, 0, 0]} />
          <mesh position={[0, 0, -0.2]} rotation={[-Math.PI / 2, 0, 0]} material={mat("#b8763a", "metal")}><coneGeometry args={[0.05, 0.12, 8]} /></mesh>
        </group>
      );
    case "walker":
    default:
      return <NpcActor position={[0, 0.18, 0]} yaw={Math.PI} look={CROWD_LOOKS[Math.floor(random("rv" + c) * CROWD_LOOKS.length)]} behavior="sprint" t={t} />;
  }
};
