// REUSABLE SANDBOX CITY WORLD (engine v4):
// Multi-block flat low-poly city (Main Avenue + Cross-Street Intersection + Suburban Houses + Downtown Mid/High-Rises
// + Park Trees + Street Furniture & Vehicles) built from modular destructible assemblies.
// Reuse this world for ANY disaster simulation by passing `buildSandboxCityPieces()` to `SceneDef.pieces`
// and mounting `<SandboxCityBackdrop />` alongside `<DestructiblePieces />`.
import { CityDetail } from "./WorldDetail";
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { DestructiblePieceDef } from "../physics/sim";
import {
  makeDestructibleBench,
  makeDestructibleBuilding,
  makeDestructibleBush,
  makeDestructibleBusStop,
  makeDestructibleCar,
  makeDestructibleFenceRow,
  makeDestructibleHouse,
  makeDestructibleHydrant,
  makeDestructibleLamp,
  makeDestructibleMailbox,
  makeDestructibleSign,
  makeDestructibleTrafficLight,
  makeDestructibleTrashcan,
  makeDestructibleTree,
} from "../destructible/kit";
import { PAL } from "../three/Flat";
import { SkyDome } from "../three/Props";
import { SunRig } from "../kit/SunRig";
import { FlatCity } from "../kit/FlatCity";

/**
 * Generates ~650–700 modular destructible LEGO-style pieces across the active downtown + suburban blocks.
 * Deterministic and stateless: every simulation bakes fresh from this clean initial city.
 */
export function buildSandboxCityPieces(): DestructiblePieceDef[] {
  const out: DestructiblePieceDef[] = [];
  const add = (items: DestructiblePieceDef[]) => {
    for (let i = 0; i < items.length; i++) out.push(items[i]);
  };

  const SW = 0.14; // sidewalk elevation

  // ---- 1. FOREGROUND SUBURBAN HOUSES (South of intersection: z = +18 .. -16) ----
  // West row (facing +x toward Main Avenue)
  add(makeDestructibleHouse({ id: "houseW1", pos: [-19.5, 0, 5], yaw: Math.PI / 2, wallColor: "#e8e1d4", roofColor: "#b84a39" }));
  add(makeDestructibleHouse({ id: "houseW2", pos: [-19.5, 0, -9.5], yaw: Math.PI / 2, wallColor: "#dfbe99", roofColor: "#4d5b73" }));
  // East row (facing -x toward Main Avenue)
  add(makeDestructibleHouse({ id: "houseE1", pos: [19.5, 0, 6.5], yaw: -Math.PI / 2, wallColor: "#d9c7a8", roofColor: "#7d4f38" }));
  add(makeDestructibleHouse({ id: "houseE2", pos: [19.5, 0, -8.5], yaw: -Math.PI / 2, wallColor: "#c9d6df", roofColor: "#c2633e" }));
  // Extra suburban houses along the cross street (west & east flanks)
  add(makeDestructibleHouse({ id: "houseCW", pos: [-37, 0, -10.5], yaw: Math.PI, wallColor: "#e5c29f", roofColor: "#3d5a58" }));
  add(makeDestructibleHouse({ id: "houseCE", pos: [37, 0, -10.5], yaw: Math.PI, wallColor: "#d6ccb8", roofColor: "#b84a39" }));

  // Front yard wooden fences + mailboxes + bushes around foreground houses
  add(makeDestructibleFenceRow("fenceW1", [-12.2, 0, 10.5], -Math.PI / 2, 5));
  add(makeDestructibleFenceRow("fenceW2", [-12.2, 0, -4.2], -Math.PI / 2, 5));
  add(makeDestructibleFenceRow("fenceE1", [12.2, 0, 11.8], -Math.PI / 2, 5));
  add(makeDestructibleFenceRow("fenceE2", [12.2, 0, -3.5], -Math.PI / 2, 4));
  add(makeDestructibleMailbox("mbW1", [-10.8, SW, 6.2], Math.PI / 2));
  add(makeDestructibleMailbox("mbW2", [-10.8, SW, -8.0], Math.PI / 2));
  add(makeDestructibleMailbox("mbE1", [10.8, SW, 7.6], -Math.PI / 2));
  add(makeDestructibleMailbox("mbE2", [10.8, SW, -7.2], -Math.PI / 2));

  // Bushes / garden shrubs
  const bushCoords: [number, number, number][] = [
    [-13.5, 9.5, 1.0], [-13.5, 1.2, 0.9], [-13.5, -5.2, 1.1], [-13.5, -13.5, 0.95],
    [13.5, 10.8, 1.05], [13.5, 2.5, 0.85], [13.5, -4.5, 1.0], [13.5, -13.2, 0.9],
    [-14.5, -40.5, 1.2], [14.5, -40.5, 1.1],
  ];
  bushCoords.forEach(([bx, bz, sc], i) => add(makeDestructibleBush(`bush${i}`, [bx, 0, bz], sc)));

  // ---- 2. HERO DOWNTOWN BUILDINGS (North of intersection: z = -44 .. -110) ----
  // Flanking Main Avenue — detailed floor-by-floor facades + rooftop gear
  add(makeDestructibleBuilding({ id: "bldNW1", pos: [-21, 0, -48], w: 14, d: 13, floors: 4, lod: "hero", wallColor: "#c9855f" }));
  add(makeDestructibleBuilding({ id: "bldNE1", pos: [21, 0, -48], w: 14, d: 13, floors: 5, lod: "hero", wallColor: "#8fb3d1" }));
  add(makeDestructibleBuilding({ id: "bldNW2", pos: [-21.5, 0, -68], w: 15, d: 14, floors: 6, lod: "hero", wallColor: "#d9c7a8" }));
  add(makeDestructibleBuilding({ id: "bldNE2", pos: [21.5, 0, -68], w: 15, d: 14, floors: 7, lod: "hero", wallColor: "#b86b5a" }));
  add(makeDestructibleBuilding({ id: "bldNW3", pos: [-22, 0, -89], w: 16, d: 15, floors: 8, lod: "hero", wallColor: "#e8e1d4" }));
  add(makeDestructibleBuilding({ id: "bldNE3", pos: [22, 0, -89], w: 16, d: 15, floors: 6, lod: "hero", wallColor: "#9bb8a0" }));
  add(makeDestructibleBuilding({ id: "bldNW4", pos: [-22, 0, -110], w: 16, d: 14, floors: 7, lod: "hero", wallColor: "#e0b36a" }));
  add(makeDestructibleBuilding({ id: "bldNE4", pos: [22, 0, -110], w: 16, d: 14, floors: 9, lod: "hero", wallColor: "#a8a3b8" }));

  // ---- 3. SECOND-ROW / OUTER MID-LOD DESTRUCTIBLE BUILDINGS (visible on zoom-out & mega-scale!) ----
  const outerBlds: [string, number, number, number, number, number, string][] = [
    ["outSW1", -41, 8, 15, 14, 5, "#8fb3d1"],
    ["outSE1", 41, 9, 15, 14, 6, "#e0b36a"],
    ["outNW1", -44, -46, 16, 15, 7, "#a8a3b8"],
    ["outNE1", 44, -46, 16, 15, 6, "#d9c7a8"],
    ["outNW2", -45, -70, 17, 15, 9, "#c9855f"],
    ["outNE2", 45, -70, 17, 15, 8, "#8fb3d1"],
    ["outNW3", -45, -94, 17, 16, 8, "#9bb8a0"],
    ["outNE3", 45, -94, 17, 16, 10, "#b86b5a"],
    ["outBackW", -20, -134, 18, 16, 10, "#c9855f"],
    ["outBackE", 20, -134, 18, 16, 11, "#8fb3d1"],
  ];
  outerBlds.forEach(([bid, x, z, w, d, fl, col]) => {
    add(makeDestructibleBuilding({ id: bid, pos: [x, 0, z], w, d, floors: fl, lod: "mid", wallColor: col }));
  });

  // ---- 4. DESTRUCTIBLE TREES (Street-lined & Park Pockets — pine, leafy, birch) ----
  const trees: [number, number, "pine" | "leaf" | "birch", number][] = [
    // Foreground street trees (right in the opening street view!)
    [-11.8, 12.5, "leaf", 1.0],
    [11.8, 13.5, "pine", 0.95],
    [-12.0, -1.8, "birch", 0.95],
    [12.0, -1.2, "leaf", 1.05],
    [-12.2, -16.5, "pine", 1.0],
    [12.2, -16.2, "birch", 0.92],
    // Cross-street & north corner park trees
    [-26, -17, "pine", 1.1],
    [26, -17, "leaf", 1.05],
    [-12.5, -39.5, "leaf", 1.0],
    [12.5, -39.5, "pine", 1.05],
    [-12.5, -57.5, "birch", 0.95],
    [12.5, -57.5, "leaf", 1.0],
    [-12.5, -78.0, "pine", 1.1],
    [12.5, -78.0, "birch", 0.95],
    [-12.5, -99.0, "leaf", 1.05],
    [12.5, -99.0, "pine", 1.0],
    // Backyard / side-block trees visible during zoom-out
    [-31, 4, "pine", 1.15],
    [31, 3, "leaf", 1.1],
    [-33, -39, "pine", 1.2],
    [33, -39, "birch", 1.1],
    [-33, -60, "leaf", 1.15],
    [33, -60, "pine", 1.15],
  ];
  trees.forEach(([tx, tz, kind, sc], i) => {
    add(makeDestructibleTree({ id: `tree${i}`, pos: [tx, 0, tz], yaw: i * 1.1, kind, scale: sc }));
  });

  // ---- 5. VEHICLES (Parked Cars & City Buses along Main Avenue & Cross Street) ----
  const cars: [string, number, number, number, "sedan" | "pickup" | "sports" | "bus", string][] = [
    // Opening foreground street cars (clearly visible at t=0!)
    ["car1", -4.4, 7.5, Math.PI / 2, "sedan", PAL.red],
    ["car2", 4.5, 2.5, -Math.PI / 2, "sports", PAL.orange],
    ["car3", -4.5, -6.5, Math.PI / 2, "pickup", PAL.blue],
    ["bus1", 4.3, -11.5, -Math.PI / 2, "bus", PAL.red],
    // Cross street vehicles
    ["car4", -17.5, -25.2, 0, "sedan", PAL.yellow],
    ["car5", 16.5, -30.6, Math.PI, "pickup", PAL.teal],
    // Downtown avenue vehicles (picked up early by the advancing tornado!)
    ["car6", -4.4, -44.0, Math.PI / 2, "sedan", PAL.white],
    ["car7", 4.5, -52.5, -Math.PI / 2, "sports", PAL.yellow],
    ["car8", -4.5, -63.0, Math.PI / 2, "pickup", PAL.red],
    ["bus2", 4.3, -73.0, -Math.PI / 2, "bus", PAL.blue],
    ["car9", -4.4, -84.0, Math.PI / 2, "sedan", PAL.teal],
    ["car10", 4.5, -94.0, -Math.PI / 2, "sedan", PAL.orange],
    ["car11", -28.0, -25.2, 0, "sedan", PAL.blue],
    ["car12", 29.0, -30.8, Math.PI, "sports", PAL.red],
  ];
  cars.forEach(([cid, x, z, yaw, kind, col]) => {
    add(makeDestructibleCar({ id: cid, pos: [x, 0.04, z], yaw, kind, color: col }));
  });

  // ---- 6. STREET-LEVEL DETAILS (Lamps, Traffic Lights, Bus Stops, Benches, Bins, Hydrants, Signs) ----
  // 4-corner traffic lights at the Main Avenue x Cross Street intersection
  add(makeDestructibleTrafficLight("tlSW", [-7.6, SW, -19.4], 0));
  add(makeDestructibleTrafficLight("tlSE", [7.6, SW, -19.4], Math.PI));
  add(makeDestructibleTrafficLight("tlNW", [-7.6, SW, -36.6], 0));
  add(makeDestructibleTrafficLight("tlNE", [7.6, SW, -36.6], Math.PI));

  // Bus stops + benches
  add(makeDestructibleBusStop("stopE1", [9.2, SW, -3.5], -Math.PI / 2));
  add(makeDestructibleBench("benchE1", [9.0, SW, -7.8], -Math.PI / 2));
  add(makeDestructibleBusStop("stopW2", [-9.2, SW, -55.0], Math.PI / 2));
  add(makeDestructibleBench("benchW2", [-9.0, SW, -59.5], Math.PI / 2));
  add(makeDestructibleBench("benchW1", [-9.0, SW, 2.2], Math.PI / 2));
  add(makeDestructibleBench("benchE2", [9.0, SW, -43.5], -Math.PI / 2));

  // Street lamps on both sidewalks every ~22 m
  const lampZs = [12, -10, -41, -63, -85, -107];
  lampZs.forEach((z, i) => {
    add(makeDestructibleLamp(`lampW${i}`, [-7.4, SW, z], 0, false));
    add(makeDestructibleLamp(`lampE${i}`, [7.4, SW, z - 6], Math.PI, false));
  });

  // Trash cans, road signs, fire hydrants (clutter that starts flying at EF0-EF1!)
  const bins: [number, number, string][] = [
    [-7.9, 9.2, PAL.green], [7.9, 5.5, PAL.blue], [-7.9, -14.5, PAL.grey],
    [7.9, -15.5, PAL.green], [-7.9, -43.0, PAL.blue], [7.9, -50.0, PAL.green],
    [-7.9, -68.0, PAL.grey], [7.9, -76.0, PAL.blue], [-7.9, -92.0, PAL.green],
  ];
  bins.forEach(([x, z, col], i) => add(makeDestructibleTrashcan(`bin${i}`, [x, SW, z], i, col)));

  const signs: [number, number, number, string][] = [
    [-7.6, 4.0, 0, PAL.red], [7.6, -17.2, Math.PI, PAL.yellow],
    [-7.6, -38.8, 0, PAL.yellow], [7.6, -60.0, Math.PI, PAL.red],
    [-7.6, -80.0, 0, PAL.blue], [7.6, -100.0, Math.PI, PAL.red],
  ];
  signs.forEach(([x, z, yw, col], i) => add(makeDestructibleSign(`sign${i}`, [x, SW, z], yw, col)));

  const hydrants: [number, number][] = [
    [-7.5, 0.2], [7.5, -17.8], [-7.5, -45.5], [7.5, -67.0], [-7.5, -88.0],
  ];
  hydrants.forEach(([x, z], i) => add(makeDestructibleHydrant(`hyd${i}`, [x, SW, z])));

  return out;
}

/** Instanced flat grass tufts scattered strictly on grass lawns (never on roads, sidewalks, or buildings). */
const YardGrass: React.FC = () => {
  const mesh = useMemo(() => {
    const n = 550;
    const im = new THREE.InstancedMesh(
      new THREE.ConeGeometry(0.11, 0.52, 4),
      new THREE.MeshStandardMaterial({ flatShading: true, roughness: 1 }),
      n,
    );
    const m = new THREE.Matrix4(), c = new THREE.Color();
    let k = 0;
    for (let i = 0; i < n * 4 && k < n; i++) {
      const x = (random(`ygx${i}`) - 0.5) * 140;
      const z = 45 - random(`ygz${i}`) * 210;
      // Skip Main Avenue & sidewalks
      if (Math.abs(x) < 11.2) continue;
      // Skip Cross Street & sidewalks
      if (z > -38.5 && z < -17.5) continue;
      // Skip foreground house & hero building footprints roughly
      if (Math.abs(x) > 14 && Math.abs(x) < 28 && z < -40 && z > -120) continue;
      if (Math.abs(x) > 15 && Math.abs(x) < 25 && z > -15 && z < 12) continue;
      m.makeScale(1, 0.65 + random(`ygh${i}`) * 1.1, 1).setPosition(x, 0.24, z);
      im.setMatrixAt(k, m);
      im.setColorAt(k, c.set(["#2f8a32", "#46a845", "#5cb84d", "#2a7a30"][k % 4]));
      k++;
    }
    im.count = k;
    im.castShadow = true;
    im.frustumCulled = false;
    return im;
  }, []);
  return <primitive object={mesh} />;
};

function lerpHex(a: string, b: string, k: number): string {
  const ca = new THREE.Color(a), cb = new THREE.Color(b);
  return "#" + ca.lerp(cb, Math.max(0, Math.min(1, k))).getHexString();
}

/**
 * Static city ground, road grid, intersection markings, sidewalks, outer distant skyline, sun & sky.
 * `storm` (0..1) smoothly darkens the sky, fog, and sun from bright toy-diorama day to dramatic storm overcast.
 */
export const SandboxCityBackdrop: React.FC<{
  focus?: [number, number, number];
  storm?: number;
  night?: number;
  groundHeat?: number;
  sunExtent?: number;
  hideGround?: boolean;
  /** Engine v4.9 detail layer (people, birds, clouds, clutter). Published videos pin it off. */
  detail?: boolean;
  flavor?: "city" | "indian";
  /** false = no fog/sky dome (PlanetPullOut brings an altitude-aware sky). */
  sky?: boolean;
}> = ({ focus = [0, 0, -35], storm = 0, night = 0, groundHeat = 0, sunExtent = 95, hideGround = false, detail = true, flavor = "city", sky = true }) => {
  const s = Math.max(0, Math.min(1, storm));
  const n = Math.max(0, Math.min(1, night));
  const h = Math.max(0, Math.min(1, groundHeat));
  const skyTop = lerpHex(lerpHex("#3a87d6", "#1d2a3d", s), "#040814", n);
  const skyHor = lerpHex(lerpHex("#cfe6f6", "#5e6d7e", s), h > 0.2 ? "#3d1f16" : "#0b1426", n);
  const fogCol = lerpHex(lerpHex("#c8e2f4", "#556475", s), h > 0.2 ? "#2e1712" : "#0a1222", n);
  const sunCol = lerpHex(lerpHex("#fff3d1", "#c5d4e6", s), "#ff8c42", n * 0.65);
  const sunInt = Math.max(0.45, (2.4 - s * 0.95) * (1 - n * 0.62));
  const hemiInt = Math.max(0.32, (1.25 - s * 0.3) * (1 - n * 0.55));

  // Dashed lane lines along Main Avenue (avoiding intersection z = -34..-22)
  const dashes = useMemo(() => {
    const zs: number[] = [];
    for (let z = 60; z >= -240; z -= 6.5) {
      if (z > -35 && z < -21) continue;
      zs.push(z);
    }
    return zs;
  }, []);

  // Cross-street dashes
  const crossDashes = useMemo(() => {
    const xs: number[] = [];
    for (let x = -160; x <= 160; x += 6.5) {
      if (Math.abs(x) < 11) continue;
      xs.push(x);
    }
    return xs;
  }, []);

  return (
    <>
      {sky && <fog attach="fog" args={[fogCol, 85, 780 - s * 220]} />}
      {sky && <SkyDome top={skyTop} horizon={skyHor} radius={18000} />}
      <hemisphereLight args={[lerpHex("#bfe0ff", "#768a9e", s), "#47783b", hemiInt]} />
      <SunRig target={[focus[0], 0, focus[2]]} offset={[-55, 68, 45]} extent={sunExtent} intensity={sunInt} color={sunCol} />

      {/* Base lush green city ground (scorches dark-ember when heated; hidden when curved planet takes over!) */}
      {!hideGround && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[4000, 4000]} />
          <meshStandardMaterial
            color={lerpHex("#44993d", "#2a1b18", h)}
            emissive="#ff3b0a"
            emissiveIntensity={h * 0.14}
            flatShading
            roughness={1}
          />
        </mesh>
      )}

      {/* Main Avenue sidewalks (raised 14 cm curbs) */}
      <mesh position={[-8.5, 0.07, -120]} receiveShadow>
        <boxGeometry args={[4, 0.14, 520]} />
        <meshStandardMaterial color="#c4bfb4" flatShading roughness={1} />
      </mesh>
      <mesh position={[8.5, 0.07, -120]} receiveShadow>
        <boxGeometry args={[4, 0.14, 520]} />
        <meshStandardMaterial color="#c4bfb4" flatShading roughness={1} />
      </mesh>

      {/* Cross Street sidewalks */}
      <mesh position={[0, 0.065, -20.25]} receiveShadow>
        <boxGeometry args={[520, 0.13, 3.5]} />
        <meshStandardMaterial color="#c4bfb4" flatShading roughness={1} />
      </mesh>
      <mesh position={[0, 0.065, -35.75]} receiveShadow>
        <boxGeometry args={[520, 0.13, 3.5]} />
        <meshStandardMaterial color="#c4bfb4" flatShading roughness={1} />
      </mesh>

      {/* Main Avenue asphalt road */}
      <mesh position={[0, 0.025, -120]} receiveShadow>
        <boxGeometry args={[13, 0.05, 520]} />
        <meshStandardMaterial color="#4e5662" flatShading roughness={1} />
      </mesh>

      {/* Cross Street asphalt road */}
      <mesh position={[0, 0.028, -28]} receiveShadow>
        <boxGeometry args={[520, 0.05, 12]} />
        <meshStandardMaterial color="#4e5662" flatShading roughness={1} />
      </mesh>

      {/* Yellow center dashes on Main Avenue */}
      {dashes.map((z) => (
        <mesh key={`d${z}`} position={[0, 0.06, z]}>
          <boxGeometry args={[0.24, 0.02, 2.8]} />
          <meshStandardMaterial color="#f4d35e" flatShading roughness={1} />
        </mesh>
      ))}

      {/* Yellow center dashes on Cross Street */}
      {crossDashes.map((x) => (
        <mesh key={`cd${x}`} position={[x, 0.06, -28]}>
          <boxGeometry args={[2.8, 0.02, 0.24]} />
          <meshStandardMaterial color="#f4d35e" flatShading roughness={1} />
        </mesh>
      ))}

      {/* White crosswalk zebra stripes at the 4 sides of the intersection */}
      {[-4.5, -2.7, -0.9, 0.9, 2.7, 4.5].map((x) => (
        <React.Fragment key={`cw${x}`}>
          <mesh position={[x, 0.062, -20.6]}><boxGeometry args={[0.75, 0.02, 2.2]} /><meshStandardMaterial color="#eef2f6" flatShading roughness={1} /></mesh>
          <mesh position={[x, 0.062, -35.4]}><boxGeometry args={[0.75, 0.02, 2.2]} /><meshStandardMaterial color="#eef2f6" flatShading roughness={1} /></mesh>
        </React.Fragment>
      ))}
      {[-32.2, -30.5, -28.8, -27.1, -25.4, -23.7].map((z) => (
        <React.Fragment key={`cwx${z}`}>
          <mesh position={[-8.2, 0.062, z]}><boxGeometry args={[2.2, 0.02, 0.75]} /><meshStandardMaterial color="#eef2f6" flatShading roughness={1} /></mesh>
          <mesh position={[8.2, 0.062, z]}><boxGeometry args={[2.2, 0.02, 0.75]} /><meshStandardMaterial color="#eef2f6" flatShading roughness={1} /></mesh>
        </React.Fragment>
      ))}

      {/* Driveways leading to foreground houses */}
      {[-15, 15].map((x) => (
        <React.Fragment key={`drv${x}`}>
          <mesh position={[x, 0.03, 5]} receiveShadow><boxGeometry args={[9, 0.04, 3.6]} /><meshStandardMaterial color="#8f97a0" flatShading roughness={1} /></mesh>
          <mesh position={[x, 0.03, -9]} receiveShadow><boxGeometry args={[9, 0.04, 3.6]} /><meshStandardMaterial color="#8f97a0" flatShading roughness={1} /></mesh>
        </React.Fragment>
      ))}

      <YardGrass />

      {/* Outer sprawling flat city skyline so wide bird's-eye shots reach the horizon (avoids the active hero zone & camera corridor!) */}
      <FlatCity
        count={950}
        rInner={82}
        rOuter={950}
        hMax={82}
        seed="sandbox-skyline"
        avoid={[
          [0, -45, 78],
          [0, -105, 64],
          [0, 5, 62],
          [-26, 56, 54],
          [-34, 96, 60],
          [-22, 134, 62],
        ]}
      />
      {detail && <CityDetail focus={focus} storm={s} night={n} indian={flavor === "indian"} clouds={sky} />}
    </>
  );
};
