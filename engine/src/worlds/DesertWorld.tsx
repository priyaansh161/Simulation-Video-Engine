// REUSABLE DESERT WORLD (engine v4):
// Sun-baked flat low-poly desert highway & roadside outpost (hollow gas station, hollow adobe ranch houses,
// wooden water tower, saguaro cacti, sandstone boulder piles, utility poles, fences, desert scrub, vehicles,
// distant red-rock mesas & sand ridges). Driven by the exact same untouched Rapier physics & force fields!
import { DesertDetail } from "./WorldDetail";
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { DestructiblePieceDef } from "../physics/sim";
import {
  makeDestructibleAdobe,
  makeDestructibleBench,
  makeDestructibleCactus,
  makeDestructibleCar,
  makeDestructibleFenceRow,
  makeDestructibleGasStation,
  makeDestructibleMailbox,
  makeDestructibleRockPile,
  makeDestructibleScrub,
  makeDestructibleSign,
  makeDestructibleTrashcan,
  makeDestructibleUtilityPole,
  makeDestructibleWaterTower,
} from "../destructible/kit";
import { PAL } from "../three/Flat";
import { SkyDome } from "../three/Props";
import { SunRig } from "../kit/SunRig";

export function buildDesertPieces(): DestructiblePieceDef[] {
  const out: DestructiblePieceDef[] = [];
  const add = (items: DestructiblePieceDef[]) => {
    for (let i = 0; i < items.length; i++) out.push(items[i]);
  };

  // ---- 1. HOLLOW ROADSIDE STRUCTURES (zero solid cubes!) ----
  // Hero roadside gas station & diner right on the east side of the highway
  add(makeDestructibleGasStation("gasE", [18.5, 0, -14], -Math.PI / 2));
  // Hollow desert adobe ranch houses & shacks along both sides of the valley
  add(makeDestructibleAdobe("adobeW1", [-17.5, 0, 2.5], Math.PI / 2, 1.0));
  add(makeDestructibleAdobe("adobeW2", [-20.0, 0, -32], Math.PI / 2 + 0.15, 1.1));
  add(makeDestructibleAdobe("adobeE2", [21.5, 0, -48], -Math.PI / 2 - 0.1, 1.05));
  add(makeDestructibleAdobe("adobeW3", [-24.0, 0, -68], Math.PI / 2, 1.15));
  add(makeDestructibleAdobe("adobeE3", [23.0, 0, -84], -Math.PI / 2, 1.0));
  // Wooden water towers (tall landmarks that collapse leg-by-leg & tank-by-roof!)
  add(makeDestructibleWaterTower("wtW", [-25, 0, -16], 0.2));
  add(makeDestructibleWaterTower("wtE", [28, 0, -64], -0.3));

  // Wooden corral fences
  add(makeDestructibleFenceRow("dfW1", [-11.5, 0, 10], -Math.PI / 2, 6));
  add(makeDestructibleFenceRow("dfW2", [-12.5, 0, -24], -Math.PI / 2, 5));
  add(makeDestructibleFenceRow("dfE1", [11.5, 0, 8], -Math.PI / 2, 5));
  add(makeDestructibleFenceRow("dfE2", [12.5, 0, -42], -Math.PI / 2, 5));

  // ---- 2. VEHICLES ON THE DESERT HIGHWAY & OUTPOST ----
  const vehicles: [string, number, number, number, "sedan" | "pickup" | "sports" | "bus", string][] = [
    ["dcar1", -3.8, 7.5, Math.PI / 2, "pickup", PAL.orange],
    ["dcar2", 4.1, 1.5, -Math.PI / 2, "sedan", PAL.teal],
    ["dcar3", 14.5, -13.5, -Math.PI / 2, "pickup", PAL.red], // parked under gas canopy!
    ["dcar4", -4.0, -18.0, Math.PI / 2, "sports", PAL.yellow],
    ["dbus1", 4.0, -36.0, -Math.PI / 2, "bus", PAL.white],
    ["dcar5", -3.9, -56.0, Math.PI / 2, "pickup", PAL.blue],
    ["dcar6", 4.2, -74.0, -Math.PI / 2, "sedan", PAL.red],
    ["dcar7", -13.5, -31.0, 0.2, "pickup", PAL.tan],
  ];
  vehicles.forEach(([vid, x, z, yaw, kind, col]) => {
    add(makeDestructibleCar({ id: vid, pos: [x, 0.04, z], yaw, kind, color: col }));
  });

  // ---- 3. WOODEN UTILITY POLES, HIGHWAY SIGNS, MAILBOXES, BENCHES, BINS ----
  const poleZs = [12, -8, -28, -48, -68, -88, -108];
  poleZs.forEach((z, i) => {
    add(makeDestructibleUtilityPole(`upW${i}`, [-8.2, 0, z], 0));
    if (i % 2 === 0) add(makeDestructibleSign(`dsign${i}`, [7.8, 0, z - 5], Math.PI, i % 4 === 0 ? PAL.yellow : PAL.red));
  });
  add(makeDestructibleMailbox("dmb1", [-9.5, 0, 4.5], Math.PI / 2));
  add(makeDestructibleMailbox("dmb2", [9.5, 0, -2.5], -Math.PI / 2));
  add(makeDestructibleTrashcan("dbin1", [10.5, 0, -10.5], 0, PAL.dark));
  add(makeDestructibleTrashcan("dbin2", [-9.2, 0, 1.0], 1, PAL.tan));
  add(makeDestructibleBench("dbench1", [11.2, 0, -18.5], -Math.PI / 2));

  // ---- 4. SAGUARO CACTI (segmented trunks + snapping arms across the desert!) ----
  for (let i = 0; i < 36; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const x = side * (11.5 + random(`dcx${i}`) * 46);
    const z = 14 - random(`dcz${i}`) * 124;
    // Avoid gas station / adobe pads
    if (Math.abs(x - 18.5) < 10 && Math.abs(z + 14) < 10) continue;
    if (Math.abs(x + 17.5) < 7 && Math.abs(z - 2.5) < 7) continue;
    if (Math.abs(x + 20) < 7 && Math.abs(z + 32) < 7) continue;
    add(makeDestructibleCactus({ id: `cac${i}`, pos: [x, 0, z], yaw: random(`dcy${i}`) * Math.PI * 2, scale: 0.8 + random(`dcs${i}`) * 0.75 }));
  }

  // ---- 5. STACKED SANDSTONE BOULDER PILES ----
  const rockPiles: [number, number, number][] = [
    [-14, 11, 1.0], [15, 11, 0.9], [-28, -5, 1.3], [32, -26, 1.4],
    [-34, -44, 1.5], [34, -56, 1.35], [-16, -54, 1.15], [16, -68, 1.2],
    [-36, -78, 1.55], [36, -92, 1.4], [-18, -94, 1.25], [15, -104, 1.1],
  ];
  rockPiles.forEach(([rx, rz, sc], i) => add(makeDestructibleRockPile(`drk${i}`, [rx, 0, rz], sc)));

  // ---- 6. DESERT SCRUB & TUMBLEWEEDS (whip up instantly into swirling clouds!) ----
  for (let i = 0; i < 64; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const x = side * (8.5 + random(`dsx${i}`) * 48);
    const z = 18 - random(`dsz${i}`) * 130;
    add(makeDestructibleScrub(`scrub${i}`, [x, 0, z], 0.7 + random(`dss${i}`) * 0.85));
  }

  return out;
}

/** Distant flat low-poly red-sandstone mesas, buttes, and sand dunes around the horizon (avoids camera pullback corridor!). */
const DesertMesas: React.FC = () => {
  const mesas = useMemo(() => {
    const list: { x: number; z: number; rTop: number; rBot: number; h: number; col: string; rot: number }[] = [];
    const cols = ["#c0603a", "#b35432", "#c9764a", "#a64c2e", "#cf8d59"];
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * Math.PI * 2 + random(`dma${i}`) * 0.14;
      const dist = 155 + random(`dmd${i}`) * 420;
      const x = Math.cos(a) * dist;
      const z = -40 + Math.sin(a) * dist;
      // Keep the southwest pullback camera corridor wide open
      if (z > 25 && Math.abs(x + 24) < 75) continue;
      const rBot = 24 + random(`dmr${i}`) * 58;
      list.push({
        x, z,
        rTop: rBot * (0.45 + random(`dmt${i}`) * 0.35),
        rBot,
        h: 18 + random(`dmh${i}`) ** 1.4 * 78,
        col: cols[i % cols.length],
        rot: random(`dmo${i}`) * Math.PI,
      });
    }
    return list;
  }, []);

  return (
    <>
      {mesas.map((m, i) => (
        <mesh key={i} position={[m.x, m.h / 2 - 0.5, m.z]} rotation={[0, m.rot, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[m.rTop, m.rBot, m.h, 7]} />
          <meshStandardMaterial color={m.col} flatShading roughness={1} />
        </mesh>
      ))}
    </>
  );
};

function lerpHex(a: string, b: string, k: number): string {
  const ca = new THREE.Color(a), cb = new THREE.Color(b);
  return "#" + ca.lerp(cb, Math.max(0, Math.min(1, k))).getHexString();
}

export const DesertBackdrop: React.FC<{
  focus?: [number, number, number];
  storm?: number;
  sunExtent?: number;
  /** Engine v4.9 detail layer (people, birds, clouds, clutter). Published videos pin it off. */
  detail?: boolean;
}> = ({ focus = [0, 0, -35], storm = 0, sunExtent = 95, detail = true }) => {
  const s = Math.max(0, Math.min(1, storm));
  const skyTop = lerpHex("#3a8cd6", "#5e4a35", s);
  const skyHor = lerpHex("#f2d8b1", "#9e7d58", s);
  const fogCol = lerpHex("#e8cba0", "#8f6f4c", s);
  const sunCol = lerpHex("#fff1c2", "#e6c396", s);

  const dashes = useMemo(() => {
    const zs: number[] = [];
    for (let z = 60; z >= -260; z -= 7) zs.push(z);
    return zs;
  }, []);

  return (
    <>
      <fog attach="fog" args={[fogCol, 90, 760 - s * 280]} />
      <SkyDome top={skyTop} horizon={skyHor} radius={18000} />
      <hemisphereLight args={[lerpHex("#ffe8c2", "#b39574", s), "#9e7142", 1.25 - s * 0.25]} />
      <SunRig target={[focus[0], 0, focus[2]]} offset={[-60, 62, 42]} extent={sunExtent} intensity={2.5 - s * 0.8} color={sunCol} />

      {/* Sun-baked flat desert sand floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[4000, 4000]} />
        <meshStandardMaterial color="#dbb474" flatShading roughness={1} />
      </mesh>

      {/* Subtle flat sand dunes flanking the outer valley */}
      {[[-72, -30, 55, 6, 90], [78, -60, 62, 7, 110], [-85, -120, 70, 9, 85], [88, 10, 52, 5.5, 80]].map(([x, z, sx, sy, sz], i) => (
        <mesh key={i} position={[x, sy * 0.22, z]} scale={[sx, sy, sz]} receiveShadow>
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={i % 2 ? "#d4aa68" : "#cfa15d"} flatShading roughness={1} />
        </mesh>
      ))}

      {/* Sandy highway gravel shoulders */}
      <mesh position={[0, 0.015, -120]} receiveShadow>
        <boxGeometry args={[16.5, 0.03, 520]} />
        <meshStandardMaterial color="#bfa070" flatShading roughness={1} />
      </mesh>

      {/* Weathered 2-lane desert highway */}
      <mesh position={[0, 0.03, -120]} receiveShadow>
        <boxGeometry args={[11.6, 0.04, 520]} />
        <meshStandardMaterial color="#585b61" flatShading roughness={1} />
      </mesh>

      {/* Faded yellow highway center dashes */}
      {dashes.map((z) => (
        <mesh key={`hd${z}`} position={[0, 0.055, z]}>
          <boxGeometry args={[0.24, 0.02, 3.0]} />
          <meshStandardMaterial color="#f0c850" flatShading roughness={1} />
        </mesh>
      ))}

      <DesertMesas />
      {detail && <DesertDetail focus={focus} storm={s} />}
    </>
  );
};
