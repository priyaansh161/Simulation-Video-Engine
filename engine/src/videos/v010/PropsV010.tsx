// EPISODE 10 DESTRUCTIBLE TARGETS, COLLATERAL ENVIRONMENT REACTIONS & ENGINE v5.2 ARABIAN SEA COAST:
// Every medium/heavy punch visibly impacts BOTH its primary target AND surrounding street props:
//   - Traffic signals bend, flicker out, and topple onto the asphalt (`ReactiveTrafficSignal`)
//   - Streetlamps sway, lean, and shear off (`ReactiveStreetLamp`)
//   - Storefront glass shatters across the sidewalk (`ReactiveGlassBurst`)
//   - Marine Drive concrete tetrapod seawall + upgraded Engine v5.2 Arabian Sea crown splash (`MarineDriveCoastV010`)
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { surfaceMat } from "../../three/Flat";
import { GlossyCar, GlossyCityBus } from "../../worlds/CinematicCity";
import { TrafficSignalPost } from "../../three/DiegeticScreen";
import { EmberSwarm, RadiantBlastDome, StylizedFlame, VolumetricSmokeColumn } from "../../three/CinematicVFX";
import { ArabianSeaBoats } from "../../worlds/OceanShipWorld";
import { AntiliaTower, BandraWorliSeaLink, GatewayOfIndia, TajMahalPalace } from "../../worlds/MumbaiLandmarks";
import type { V3 } from "../../physics/sim";

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

/** PUNCH #4 TARGET (100 kJ): Thick boulevard hardwood tree beside the chai kiosk — shears clean in half! */
export const DestructibleTree: React.FC<{ position: V3; hitK: number; dir?: V3 }> = ({
  position,
  hitK,
  dir = [0, 0, -1],
}) => {
  const splinters = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        vx: (random(`tsx${i}`) - 0.5) * 8.5 + dir[0] * 7.0,
        vy: 2.2 + random(`tsy${i}`) * 5.8,
        vz: (random(`tsz${i}`) - 0.5) * 6.5 + dir[2] * 9.5,
        rx: (random(`trx${i}`) - 0.5) * 14,
        ry: (random(`try${i}`) - 0.5) * 14,
        leaf: i >= 10,
        sz: i >= 10 ? 0.24 + random(`tsl${i}`) * 0.22 : 0.12 + random(`tsw${i}`) * 0.16,
      })),
    [dir[0], dir[2]],
  );

  const hit = hitK >= 0;
  const k = Math.max(0, hitK);

  return (
    <group position={position}>
      {/* Planter curb */}
      <mesh position={[0, 0.18, 0]} castShadow receiveShadow material={surfaceMat("#8a95a3", "matte")}>
        <boxGeometry args={[1.65, 0.36, 1.65]} />
      </mesh>
      <mesh position={[0, 0.37, 0]} receiveShadow material={surfaceMat("#5a402e", "matte")}>
        <boxGeometry args={[1.38, 0.04, 1.38]} />
      </mesh>
      {/* Lower splintered stump stays rooted */}
      <mesh position={[0, 0.92, 0]} castShadow material={surfaceMat("#6e4628", "matte")}>
        <cylinderGeometry args={[0.20, 0.25, 1.24, 8]} />
      </mesh>
      {hit && (
        <mesh position={[0, 1.56, 0]} material={surfaceMat("#d9b482", "matte")}>
          <coneGeometry args={[0.19, 0.26, 6]} />
        </mesh>
      )}

      {/* Upper trunk + lush multi-crown foliage (intact until hitK >= 0, then shears & rockets forward!) */}
      <group
        position={
          !hit
            ? [0, 1.54, 0]
            : [
                dir[0] * k * 14.5,
                Math.max(0.65, 1.54 + 4.8 * k - 4.9 * k * k),
                dir[2] * k * 14.5,
              ]
        }
        rotation={!hit ? [0, 0, 0] : [dir[2] * Math.min(k * 4.4, 2.3), k * 1.4, -dir[0] * Math.min(k * 4.4, 2.3)]}
      >
        <mesh position={[0, 1.05, 0]} castShadow material={surfaceMat("#6e4628", "matte")}>
          <cylinderGeometry args={[0.14, 0.20, 2.1, 8]} />
        </mesh>
        <mesh position={[0, 2.55, 0]} castShadow material={surfaceMat("#38b349", "foliage")}>
          <icosahedronGeometry args={[1.65, 0]} />
        </mesh>
        <mesh position={[0.92, 2.25, 0.45]} castShadow material={surfaceMat("#54c242", "foliage")}>
          <icosahedronGeometry args={[1.05, 0]} />
        </mesh>
        <mesh position={[-0.85, 2.35, -0.45]} castShadow material={surfaceMat("#72d654", "foliage")}>
          <icosahedronGeometry args={[1.0, 0]} />
        </mesh>
      </group>

      {/* Flying wood splinters & fluttering green leaf shower */}
      {hit &&
        k < 3.4 &&
        splinters.map((s, i) => {
          const py = Math.max(0.12, 1.6 + s.vy * k - (s.leaf ? 2.1 : 4.9) * k * k);
          return (
            <mesh
              key={i}
              position={[s.vx * Math.min(k, 2.2), py, s.vz * Math.min(k, 2.2)]}
              rotation={[s.rx * k, s.ry * k, i]}
              castShadow={!s.leaf}
              material={surfaceMat(s.leaf ? (i % 2 ? "#4ec044" : "#72d654") : "#c89660", s.leaf ? "foliage" : "matte")}
            >
              <boxGeometry args={s.leaf ? [s.sz, 0.04, s.sz * 1.3] : [s.sz * 0.4, s.sz * 0.4, s.sz * 3.2]} />
            </mesh>
          );
        })}
    </group>
  );
};

/** PUNCH #5 TARGET (1 MJ, Mach 2.4): Bolted steel streetlamp right between Fred & the Police Sergeant! */
export const DestructibleLamppost: React.FC<{ position: V3; hitK: number; dir?: V3 }> = ({
  position,
  hitK,
  dir = [0, 0, -1],
}) => {
  const hit = hitK >= 0;
  const k = Math.max(0, hitK);
  return (
    <group position={position}>
      {/* Bolted flange base left behind on curb */}
      <mesh position={[0, 0.14, 0]} castShadow material={surfaceMat("#3e4957", "metal")}>
        <cylinderGeometry args={[0.16, 0.22, 0.28, 8]} />
      </mesh>
      {/* Steel pole + luminaire arm (shears off and rockets like a spinning javelin!) */}
      <group
        position={
          !hit
            ? [0, 0.28, 0]
            : [
                dir[0] * k * 24.0,
                Math.max(0.25, 0.28 + 6.8 * k - 4.9 * k * k),
                dir[2] * k * 24.0,
              ]
        }
        rotation={!hit ? [0, 0, 0] : [dir[2] * k * 7.2, k * 2.1, -dir[0] * k * 7.2]}
      >
        <mesh position={[0, 3.3, 0]} castShadow material={surfaceMat("#4a5869", "metal")}>
          <cylinderGeometry args={[0.08, 0.12, 6.6, 8]} />
        </mesh>
        <mesh position={[-0.85, 6.5, 0]} castShadow material={surfaceMat("#4a5869", "metal")}>
          <boxGeometry args={[1.8, 0.12, 0.14]} />
        </mesh>
        <mesh position={[-1.65, 6.4, 0]} userData={{ noAO: true }}>
          <boxGeometry args={[0.56, 0.12, 0.30]} />
          <meshBasicMaterial color={hit && k > 0.12 ? "#556070" : "#fff7d8"} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};

/** PUNCH #6 TARGET (10 MJ, Mach 7.7): Glossy parked sedan cartwheeling 40 m down the avenue! */
export const DestructibleSedan: React.FC<{ position: V3; hitK: number; color?: string }> = ({
  position,
  hitK,
  color = "#2f82db",
}) => {
  const hit = hitK >= 0;
  const k = Math.max(0, hitK);
  const pos: V3 = !hit
    ? position
    : [
        position[0] - k * 1.4,
        Math.max(0.0, position[1] + 9.2 * k - 4.9 * k * k),
        position[2] - k * 24.5,
      ];
  const rot: V3 = !hit ? [0, Math.PI * 0.5, 0] : [k * 4.2, Math.PI * 0.5 + k * 2.4, k * 3.1];
  return (
    <group position={pos} rotation={rot}>
      <GlossyCar position={[0, 0, 0]} yaw={0} color={color} />
    </group>
  );
};

/** PUNCH #7 TARGET (100 MJ, Mach 24.2): 11-ton red Mumbai BEST Bus launching airborne! */
export const DestructibleBestBus: React.FC<{ position: V3; hitK: number }> = ({ position, hitK }) => {
  const hit = hitK >= 0;
  const k = Math.max(0, hitK);
  const pos: V3 = !hit
    ? position
    : [
        position[0] + k * 2.0,
        Math.max(0.0, position[1] + 9.5 * k - 4.7 * k * k),
        position[2] - k * 22.0,
      ];
  const rot: V3 = !hit ? [0, 0.08, 0] : [k * 2.1, 0.08 - k * 1.1, k * 1.5];
  return (
    <group position={pos} rotation={rot}>
      <GlossyCityBus position={[0, 0, 0]} color="#e0352b" stripe="#fff3d6" />
    </group>
  );
};

/** PUNCH #8 TARGET (1 GJ, Tomahawk warhead): 3-story concrete corner building shattering into masonry & glass! */
export const DestructibleCornerBuilding: React.FC<{ position: V3; hitK: number }> = ({ position, hitK }) => {
  const chunks = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => {
        const col = i % 6;
        const row = Math.floor(i / 6);
        const isGlass = i % 4 === 1;
        return {
          x0: -3.2 + col * 1.28,
          y0: 1.2 + row * 1.65,
          z0: (random(`cbz${i}`) - 0.5) * 4.0,
          vx: (random(`cbvx${i}`) - 0.5) * 14.0 - 4.5,
          vy: 2.5 + random(`cbvy${i}`) * 11.0,
          vz: -(6.0 + random(`cbvz${i}`) * 15.0),
          rx: (random(`cbrx${i}`) - 0.5) * 9.0,
          ry: (random(`cbry${i}`) - 0.5) * 9.0,
          isGlass,
          sz: isGlass ? 0.55 + random(`cbg${i}`) * 0.45 : 0.75 + random(`cbs${i}`) * 0.72,
          c: isGlass ? "#7bc6f2" : i % 3 === 0 ? "#d9cfc0" : "#b8b0a2",
        };
      }),
    [],
  );

  const hit = hitK >= 0;
  const k = Math.max(0, hitK);

  return (
    <group position={position}>
      {!hit ? (
        <>
          {/* Intact 3-story concrete shop corner building */}
          <mesh position={[0, 5.4, 0]} castShadow receiveShadow material={surfaceMat("#d9cfc0", "matte")}>
            <boxGeometry args={[8.4, 10.8, 7.6]} />
          </mesh>
          {/* Ground glass storefronts & warm awning */}
          <mesh position={[0, 1.8, 3.84]} material={surfaceMat("#2d5a80", "glass")}>
            <boxGeometry args={[7.4, 3.1, 0.12]} />
          </mesh>
          <mesh position={[0, 3.55, 4.35]} rotation={[0.25, 0, 0]} castShadow material={surfaceMat("#e0483f", "paint")}>
            <boxGeometry args={[7.8, 0.10, 1.1]} />
          </mesh>
          {/* Upper floors reflective windows */}
          {[5.4, 8.6].map((wy) =>
            [-2.4, 0, 2.4].map((wx) => (
              <mesh key={`${wy}_${wx}`} position={[wx, wy, 3.84]} material={surfaceMat("#3c74a4", "glass")}>
                <boxGeometry args={[1.6, 1.9, 0.10]} />
              </mesh>
            )),
          )}
          {/* Roof parapet & black water tank */}
          <mesh position={[0, 10.95, 0]} castShadow material={surfaceMat("#8b95a3", "matte")}>
            <boxGeometry args={[8.6, 0.36, 7.8]} />
          </mesh>
          <mesh position={[2.2, 11.8, -1.5]} castShadow material={surfaceMat("#1e2530", "matte")}>
            <cylinderGeometry args={[0.75, 0.75, 1.4, 8]} />
          </mesh>
        </>
      ) : (
        <>
          {/* Sheared concrete rubble base mound */}
          <mesh position={[0, 1.1, 0]} castShadow receiveShadow material={surfaceMat("#9e9688", "matte")}>
            <boxGeometry args={[7.8, 2.2, 7.0]} />
          </mesh>
          {/* 36 tumbling masonry chunks & glittering glass shards (spin eases out on landing!) */}
          {chunks.map((c, i) => {
            const py = Math.max(c.sz * 0.45, c.y0 + c.vy * k - 4.9 * k * k);
            const landed = py <= c.sz * 0.46 && k > 0.35;
            const tSpin = landed ? 0.85 : k;
            const travel = Math.min(k, landed ? 1.4 : k);
            return (
              <mesh
                key={i}
                position={[c.x0 + c.vx * travel, py, c.z0 + c.vz * travel]}
                rotation={[c.rx * tSpin, c.ry * tSpin, i * 0.3]}
                castShadow={!c.isGlass}
                material={surfaceMat(c.c, c.isGlass ? "glass" : "matte")}
              >
                <boxGeometry args={c.isGlass ? [c.sz, c.sz * 0.8, 0.05] : [c.sz, c.sz * 0.72, c.sz * 0.9]} />
              </mesh>
            );
          })}
          {/* Engine v5.4 Volumetric Smoke Plume & Embers rising out of the shattered corner */}
          <VolumetricSmokeColumn
            position={[0, 0.8, 0]}
            radius={4.6}
            height={22}
            count={36}
            t={k * 1.9}
            smokeColor="#5a5d66"
            fireGlow={Math.max(0.1, 0.65 - k * 0.15)}
            opacity={Math.min(0.85, k * 2.2)}
            seed="p8smk"
          />
          <EmberSwarm position={[0, 1.2, 0]} radius={9} height={14} count={80} t={k * 1.4} seed="p8emb" />
        </>
      )}
    </group>
  );
};

/** PUNCH #9 TARGET (10 GJ, 2.4 tons TNT): 28-story Mumbai glass skyscraper — sheared base + towering fire & smoke! */
export const DestructibleSkyscraper: React.FC<{ position: V3; hitK: number; t: number }> = ({
  position,
  hitK,
  t,
}) => {
  const hit = hitK >= 0;
  const k = Math.max(0, hitK);
  const tilt = hit ? Math.min(0.42, k * k * 0.085) : 0;
  const dropY = hit ? Math.min(8.5, k * k * 1.45) : 0;

  return (
    <group position={position}>
      {/* Sheared lower podium */}
      <mesh position={[0, 2.2, 0]} castShadow receiveShadow material={surfaceMat("#2b3646", "matte")}>
        <boxGeometry args={[15.2, 4.4, 15.2]} />
      </mesh>
      {/* Upper 28-story reflective glass shaft (shears & leans dramatically into billowing dust!) */}
      <group position={[0, 4.4 - dropY, 0]} rotation={[tilt * 0.65, 0, -tilt]}>
        <mesh position={[0, 34, 0]} castShadow receiveShadow material={surfaceMat("#356d9c", "glass")}>
          <boxGeometry args={[14.4, 68, 14.4]} />
        </mesh>
        {[12, 24, 36, 48, 60].map((ly) => (
          <mesh key={ly} position={[0, ly, 0]} material={surfaceMat("#dbe5f0", "metal")}>
            <boxGeometry args={[14.9, 0.65, 14.9]} />
          </mesh>
        ))}
        <mesh position={[0, 71, 0]} castShadow material={surfaceMat("#5a6778", "metal")}>
          <boxGeometry args={[10.5, 6.2, 10.5]} />
        </mesh>
      </group>

      {hit && (
        <>
          <RadiantBlastDome
            position={[0, 1.5, 6.5]}
            radius={Math.min(7.5, 1.0 + k * 6.5)}
            domeRadius={Math.min(24, 2.0 + Math.pow(k, 0.5) * 16.0)}
            t={t}
            intensity={Math.max(0, 1 - k / 3.4)}
          />
          <StylizedFlame position={[-3.2, 1.0, 6.8]} scale={2.4} height={6.5} t={t} seed={91} />
          <StylizedFlame position={[3.6, 1.2, 6.2]} scale={2.0} height={5.2} t={t} seed={92} />
          <VolumetricSmokeColumn
            position={[0, 1.5, 5.5]}
            radius={7.2}
            height={38}
            count={46}
            t={k * 1.7}
            smokeColor="#474b54"
            fireGlow={Math.max(0.2, 0.85 - k * 0.14)}
            opacity={Math.min(0.90, k * 2.0)}
            seed="p9smk"
          />
          <EmberSwarm position={[0, 2.0, 5.5]} radius={16} height={28} count={130} t={t} seed="p9emb" />
        </>
      )}
    </group>
  );
};

/**
 * COLLATERAL ENVIRONMENT REACTIONS (Owner feedback!):
 *   - Traffic signals bend away from shockwaves, flicker/spark dark, and snap/topple onto the asphalt!
 *   - Nearby streetlamps visibly whip/tilt and fall!
 *   - Storefront glass shards shower across the sidewalk!
 */
export const ReactiveTrafficSignal: React.FC<{
  position: V3;
  yaw?: number;
  baseState: "green" | "yellow" | "red";
  walk?: boolean;
  /** Seconds since a nearby shockwave hit this corner (negative = untouched). */
  blastK: number;
  /** Shockwave severity: 0.4 = violent whip & flicker, >= 0.85 = snaps & topples onto the asphalt! */
  severity?: number;
  /** Direction vector pushing the signal away from blast. */
  pushDir?: [number, number];
}> = ({ position, yaw = 0, baseState, walk = false, blastK, severity = 1.0, pushDir = [0, -1] }) => {
  const hit = blastK >= 0;
  const k = Math.max(0, blastK);

  let tiltX = 0;
  let tiltZ = 0;
  let state: "green" | "yellow" | "red" = baseState;
  let walkNow = walk;

  if (hit) {
    if (severity >= 0.85) {
      // Snaps at base and topples heavily onto the asphalt with bounce!
      const fall = clamp(k / 0.85, 0, 1);
      const bounce = k > 0.85 ? Math.sin((k - 0.85) * 14) * Math.exp(-(k - 0.85) * 4.5) * 0.09 : 0;
      const ang = (fall * fall * 1.46) - Math.abs(bounce);
      tiltX = pushDir[1] * ang;
      tiltZ = -pushDir[0] * ang;
      // Signal flickers red/yellow briefly as wiring arcs, then stays dead red
      state = k < 0.25 && Math.floor(k * 24) % 2 === 0 ? "yellow" : "red";
      walkNow = false;
    } else {
      // Whip-sway and permanent bent lean from shockwave gust!
      const sway = Math.sin(k * 16) * Math.exp(-k * 2.4) * 0.28 * severity + 0.18 * severity * clamp(k * 4, 0, 1);
      tiltX = pushDir[1] * sway;
      tiltZ = -pushDir[0] * sway;
      state = Math.floor(k * 18) % 3 === 0 ? "yellow" : "red";
      walkNow = false;
    }
  }

  return (
    <group position={position} rotation={[tiltX, 0, tiltZ]}>
      <TrafficSignalPost position={[0, 0, 0]} yaw={yaw} state={state} walk={walkNow} />
      {/* Electrical spark burst at snapped base */}
      {hit && k < 0.45 && (
        <pointLight position={[0, 0.5, 0]} color="#7fe9ff" intensity={18 * (1 - k / 0.45)} distance={10} decay={2} />
      )}
    </group>
  );
};

export const ReactiveStreetLamp: React.FC<{
  position: V3;
  armSign?: 1 | -1;
  blastK: number;
  topple?: boolean;
  pushDir?: [number, number];
}> = ({ position, armSign = -1, blastK, topple = false, pushDir = [0, -1] }) => {
  const hit = blastK >= 0;
  const k = Math.max(0, blastK);
  let rx = 0;
  let rz = 0;
  if (hit) {
    if (topple) {
      const f = clamp(k / 0.78, 0, 1);
      const ang = f * f * 1.48;
      rx = pushDir[1] * ang;
      rz = -pushDir[0] * ang;
    } else {
      const ang = 0.26 * clamp(k * 4, 0, 1) + Math.sin(k * 15) * Math.exp(-k * 2.2) * 0.24;
      rx = pushDir[1] * ang;
      rz = -pushDir[0] * ang;
    }
  }
  return (
    <group position={position} rotation={[rx, 0, rz]}>
      <mesh position={[0, 3.6, 0]} castShadow material={surfaceMat("#3e4957", "metal")}>
        <cylinderGeometry args={[0.07, 0.095, 7.2, 6]} />
      </mesh>
      <mesh position={[armSign * 0.9, 7.15, 0]} castShadow material={surfaceMat("#3e4957", "metal")}>
        <boxGeometry args={[1.9, 0.10, 0.12]} />
      </mesh>
      <mesh position={[armSign * 1.65, 7.06, 0]} userData={{ noAO: true }}>
        <boxGeometry args={[0.56, 0.12, 0.30]} />
        <meshBasicMaterial color={hit && topple && k > 0.2 ? "#485260" : "#fff7d8"} toneMapped={false} />
      </mesh>
    </group>
  );
};

/** Glittering broken storefront glass shards spraying across the street on Mach 2.4+ blasts! */
export const ReactiveGlassBurst: React.FC<{ origin: V3; blastK: number; count?: number; seed?: string }> = ({
  origin,
  blastK,
  count = 32,
  seed = "gl",
}) => {
  const shards = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x0: (random(`${seed}x${i}`) - 0.5) * 6.0,
        y0: 1.4 + random(`${seed}y${i}`) * 3.8,
        z0: (random(`${seed}z${i}`) - 0.5) * 6.0,
        vx: (random(`${seed}vx${i}`) - 0.5) * 14.0,
        vy: 1.5 + random(`${seed}vy${i}`) * 5.2,
        vz: (random(`${seed}vz${i}`) - 0.5) * 14.0,
        sz: 0.12 + random(`${seed}sz${i}`) * 0.24,
      })),
    [count, seed],
  );
  if (blastK < 0 || blastK > 2.6) return null;
  const k = blastK;
  return (
    <group position={origin}>
      {shards.map((s, i) => {
        const py = Math.max(0.06, s.y0 + s.vy * k - 4.9 * k * k);
        return (
          <mesh
            key={i}
            position={[s.x0 + s.vx * Math.min(k, 1.6), py, s.z0 + s.vz * Math.min(k, 1.6)]}
            rotation={[k * (9 + i), k * (7 - i * 0.4), i]}
            material={surfaceMat("#9ee2ff", "glass")}
          >
            <boxGeometry args={[s.sz, s.sz * 1.2, 0.025]} />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * MARINE DRIVE SEAWALL & UPGRADED ENGINE v5.2 ARABIAN SEA (Act 3 Punches #10, #11, #12):
 *   - Concrete Marine Drive promenade + tetrapods + railing + Mumbai skyline landmarks (Antilia, Taj, Gateway, Sea Link)
 *   - Horizon-wide displaced 3D Arabian Sea + surrounding `ArabianSeaBoats`
 *   - Punch #10 (100 GJ, 2x MOAB): 90 m seawater spray curtain
 *   - Punches #11 & #12 (1 TJ -> 10 TJ): sculpted translucent crown-curtain splash + 700 ballistic water droplets!
 */
export const MarineDriveCoastV010: React.FC<{
  t: number;
  /** Seconds since Punch #10 seawall hit (negative = intact). */
  k10: number;
  /** Seconds since Punch #11 ocean crown hit (negative = calm sea). */
  k11: number;
  /** Seconds since Punch #12 harbor mega crown hit. */
  k12: number;
}> = ({ t, k10, k11, k12 }) => {
  // 700 ballistic seawater crown droplets for Engine v5.2 ocean cavity splash!
  const drops = useMemo(
    () =>
      Array.from({ length: 560 }, (_, i) => {
        const a = random(`mdA${i}`) * Math.PI * 2;
        const spd = 8.0 + random(`mdS${i}`) * 26.0;
        const vy = 16.0 + random(`mdV${i}`) * 44.0;
        const sz = 0.45 + random(`mdZ${i}`) * 1.15;
        return { a, spd, vy, sz, foam: i % 3 === 0 };
      }),
    [],
  );

  const seaGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(2400, 2400, 48, 48);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);

  const kSea = k12 >= 0 ? k12 : k11;
  const crownActive = kSea >= 0;
  const crownScale = crownActive ? Math.min(1, Math.pow(kSea / 1.4, 0.55)) : 0;
  const crownH = k12 >= 0 ? 78 * Math.sin(clamp(k12 / 3.8, 0, 1) * Math.PI * 0.72) : 42 * Math.sin(clamp(Math.max(0, k11) / 3.2, 0, 1) * Math.PI * 0.75);
  const crownR = k12 >= 0 ? 18 + Math.pow(Math.max(0, k12), 0.55) * 46 : 10 + Math.pow(Math.max(0, k11), 0.55) * 26;

  return (
    <group>
      {/* Horizon-wide displaced 3D Arabian Sea */}
      <mesh
        geometry={seaGeo}
        position={[0, -0.4 + Math.sin(t * 1.5) * 0.14, -460]}
        receiveShadow
        material={surfaceMat("#166aa8", "glass")}
      />
      {/* Marine Drive concrete promenade & seawall running along X at z = 0..+24 */}
      <mesh position={[0, 1.2, 12]} receiveShadow material={surfaceMat("#c8c2b4", "matte")}>
        <boxGeometry args={[460, 2.4, 24]} />
      </mesh>
      <mesh position={[0, 2.45, 22]} receiveShadow material={surfaceMat("#353c46", "asphalt")}>
        <boxGeometry args={[460, 0.12, 16]} />
      </mesh>
      {/* Concrete seawall parapet & iconic Mumbai tetrapod armor blocks along z = -1.5 */}
      <mesh position={[0, 2.75, 0.2]} castShadow receiveShadow material={surfaceMat("#b8b2a6", "matte")}>
        <boxGeometry args={[460, 0.78, 0.65]} />
      </mesh>
      {Array.from({ length: 42 }, (_, i) => {
        const tx = -120 + i * 6.0;
        const blown = k10 >= 0 && Math.abs(tx) < 18;
        const bk = Math.max(0, k10);
        return (
          <mesh
            key={i}
            position={[
              tx + (blown ? (tx >= 0 ? 1 : -1) * bk * 18 : 0),
              blown ? Math.max(0.6, 0.9 + 14 * bk - 4.9 * bk * bk) : 0.75,
              blown ? -2.2 - bk * 22 : -2.2,
            ]}
            rotation={[i * 0.5 + (blown ? bk * 5 : 0), i * 0.9, 0.4]}
            castShadow
            material={surfaceMat("#949ba4", "matte")}
          >
            <icosahedronGeometry args={[1.15, 0]} />
          </mesh>
        );
      })}

      {/* Iconic Mumbai Skyline Landmarks behind Marine Drive (+Z) & Harbor Boats on Arabian Sea (-Z)! */}
      <group position={[110, 2.4, 95]} scale={0.95}>
        <AntiliaTower position={[0, 0, 0]} />
      </group>
      <group position={[-95, 2.4, 72]}>
        <GatewayOfIndia position={[0, 0, 0]} />
      </group>
      <group position={[-145, 2.4, 92]}>
        <TajMahalPalace position={[0, 0, 0]} />
      </group>
      <group position={[210, 0, -240]}>
        <BandraWorliSeaLink position={[0, 0, 0]} />
      </group>
      <ArabianSeaBoats t={t} baseY={-0.3} zeroGAge={-1} />

      {/* Punch #10 (100 GJ, 2x MOAB): Towering 90 m seawater spray curtain behind the breached seawall! */}
      {k10 >= 0 && k10 < 4.5 && (
        <group position={[0, 0, -4]}>
          <VolumetricSmokeColumn
            position={[0, 1.0, -2]}
            radius={12}
            height={85 * clamp(k10 / 0.85, 0.15, 1)}
            count={40}
            t={k10 * 2.2}
            smokeColor="#e4f4ff"
            fireGlow={0.05}
            opacity={0.78 * Math.max(0, 1 - k10 / 4.5)}
            seed="p10spr"
          />
        </group>
      )}

      {/* Punches #11 & #12 (1 TJ -> 10 TJ): Sculpted Translucent Crown-Curtain Ocean Splash + Ballistic Droplets! */}
      {crownActive && (
        <group position={[0, -0.2, -55]}>
          {/* Dark recessed water crater cavity */}
          <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} userData={{ noAO: true }}>
            <circleGeometry args={[Math.max(4, crownR * 0.86), 36]} />
            <meshBasicMaterial color="#082848" transparent opacity={0.85} />
          </mesh>
          {/* Glowing steam & cyan ionization core */}
          <VolumetricSmokeColumn
            position={[0, 2, 0]}
            radius={crownR * 0.45}
            height={Math.max(25, crownH * 1.45)}
            count={44}
            t={kSea * 1.6}
            smokeColor="#e6f5ff"
            fireGlow={k12 >= 0 ? 0.55 : 0.20}
            opacity={0.82}
            seed="seastm"
          />
          {/* Sculpted curved translucent water crown curtain wall (flared open cylinder) */}
          <mesh position={[0, crownH * 0.48, 0]} userData={{ noAO: true }}>
            <cylinderGeometry args={[crownR * 1.32, crownR * 0.88, Math.max(4, crownH), 36, 1, true]} />
            <meshStandardMaterial
              color="#58b8eb"
              emissive="#9ce4ff"
              emissiveIntensity={0.28}
              roughness={0.18}
              metalness={0.08}
              transparent
              opacity={0.68 * crownScale}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          {/* Frothy white crown lip rim */}
          <mesh position={[0, crownH * 0.96, 0]} rotation={[Math.PI / 2, 0, 0]} userData={{ noAO: true }}>
            <torusGeometry args={[crownR * 1.32, Math.max(1.2, crownR * 0.09), 10, 36]} />
            <meshBasicMaterial color="#eef9ff" transparent opacity={0.88 * crownScale} />
          </mesh>
          {/* Ballistic seawater & foam droplets arching outward from the crown lip */}
          {drops.slice(0, 180).map((d, i) => {
            const dk = Math.min(kSea, 3.8);
            const r = crownR * 0.85 + d.spd * dk;
            const py = Math.max(0.2, d.vy * dk - 4.9 * dk * dk);
            return (
              <mesh
                key={i}
                position={[Math.cos(d.a) * r, py, Math.sin(d.a) * r]}
                scale={d.sz * (k12 >= 0 ? 1.35 : 0.9)}
                userData={{ noAO: true }}
              >
                <icosahedronGeometry args={[0.7, 0]} />
                <meshBasicMaterial
                  color={d.foam ? "#f4fbff" : "#5ac2f5"}
                  transparent
                  opacity={Math.max(0, 0.85 * (1 - dk / 4.2))}
                />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};
