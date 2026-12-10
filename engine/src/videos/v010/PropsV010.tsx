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
import { ArchitecturalTower, GlossyCar, GlossyCityBus } from "../../worlds/CinematicCity";
import { TrafficSignalPost } from "../../three/DiegeticScreen";
import { EmberSwarm, RadiantBlastDome, StylizedFlame, VolumetricSmokeColumn } from "../../three/CinematicVFX";
import { ArabianSeaBoats } from "../../worlds/OceanShipWorld";
import { AntiliaTower, BandraWorliSeaLink, GatewayOfIndia, TajMahalPalace } from "../../worlds/MumbaiLandmarks";
import type { V3 } from "../../physics/sim";

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

/**
 * v2: one physical model for every thrown object (owner: "no inconsistencies in how things work").
 * Ballistic flight -> bounces (restitution e, keeping `keepH` of horizontal speed per bounce) ->
 * slides under friction to a full stop. `spin` tumbles in the air, then settles to the nearest
 * resting angle (multiple of `restStep`, offset by `restOffset`). Pure function of k, so it rewinds.
 */
export function thrown(
  k: number,
  o: { vh: number; vup: number; y0: number; yRest: number; g?: number; e?: number; bounces?: number; keepH?: number; decel: number; spinRate: number; restStep: number; restOffset?: number },
): { d: number; y: number; spin: number } {
  const g = o.g ?? 9.81;
  const e = o.e ?? 0.3;
  const keepH = o.keepH ?? 0.7;
  let t = Math.max(0, k);
  let d = 0, vh = o.vh, vup = o.vup, y0 = o.y0, spinAcc = 0, spinRate = o.spinRate;
  for (let b = 0; b <= (o.bounces ?? 1); b++) {
    const tl = (vup + Math.sqrt(vup * vup + 2 * g * Math.max(0, y0 - o.yRest))) / g;
    if (t <= tl) {
      return { d: d + vh * t, y: y0 + vup * t - 0.5 * g * t * t, spin: spinAcc + spinRate * t };
    }
    t -= tl;
    d += vh * tl;
    spinAcc += spinRate * tl;
    const vLand = g * tl - vup;
    vup = vLand * e;
    vh *= keepH;
    spinRate *= 0.5;
    y0 = o.yRest;
  }
  // slide to rest
  const ts = vh / o.decel;
  const s = Math.min(t, ts);
  const dSlide = vh * s - 0.5 * o.decel * s * s;
  const spinEnd = spinAcc + spinRate * ts * 0.5;
  const off = o.restOffset ?? 0;
  const rest = off + Math.round((spinEnd - off) / o.restStep) * o.restStep;
  const u = s / Math.max(1e-6, ts);
  const spinNow = spinAcc + spinRate * (s - 0.5 * s * s / Math.max(1e-6, ts));
  return { d: d + dSlide, y: o.yRest, spin: spinNow + (rest - spinEnd) * u * u };
}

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
      {(() => {
        const tr = thrown(k, { vh: 7.5, vup: 2.6, y0: 1.54, yRest: 0.55, e: 0.18, bounces: 1, decel: 7, spinRate: 3.2, restStep: Math.PI, restOffset: Math.PI / 2 });
        const tilt = hit ? Math.min(tr.spin, Math.PI / 2 + 0.0) : 0;
        return (
      <group
        position={!hit ? [0, 1.54, 0] : [dir[0] * tr.d, tr.y, dir[2] * tr.d]}
        rotation={!hit ? [0, 0, 0] : [dir[2] * -tilt, k > 0 ? Math.min(k, 1.2) * 0.4 : 0, dir[0] * tilt]}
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
        );
      })()}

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
            : (() => {
                const tr = thrown(k, { vh: 26, vup: 5.5, y0: 0.28, yRest: 0.12, e: 0.25, bounces: 2, decel: 9, spinRate: 7.2, restStep: Math.PI, restOffset: Math.PI / 2 });
                return [dir[0] * tr.d, tr.y, dir[2] * tr.d] as V3;
              })()
        }
        rotation={
          !hit
            ? [0, 0, 0]
            : (() => {
                const sp = thrown(k, { vh: 26, vup: 5.5, y0: 0.28, yRest: 0.12, e: 0.25, bounces: 2, decel: 9, spinRate: 7.2, restStep: Math.PI, restOffset: Math.PI / 2 }).spin;
                return [dir[2] * -sp, Math.min(k, 1.5) * 1.4, dir[0] * sp] as V3;
              })()
        }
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
  const tr = thrown(k, { vh: 17, vup: 6.5, y0: position[1], yRest: position[1], e: 0.35, bounces: 2, keepH: 0.62, decel: 7.5, spinRate: 4.6, restStep: 2 * Math.PI, restOffset: Math.PI });
  const pos: V3 = !hit ? position : [position[0] - tr.d * 0.05, tr.y + (Math.abs(Math.sin(tr.spin)) * 0.75), position[2] - tr.d];
  // end-over-end about world X (travel is -Z); rests upside down ("flips the car")
  const rot: V3 = !hit ? [0, Math.PI * 0.5, 0] : [-tr.spin, Math.PI * 0.5 + Math.min(k, 1.2) * 0.35, 0];
  return (
    <group position={pos} rotation={rot}>
      <GlossyCar position={[0, 0, 0]} yaw={0} color={color} />
    </group>
  );
};

/** PUNCH #7 TARGET (100 MJ, Mach 24.2): 11-ton red Mumbai BEST Bus aligned cleanly in its road lane & launching airborne! */
const busThrow = (k: number) =>
  thrown(k, { vh: 21, vup: 10, y0: 0, yRest: 0, e: 0.22, bounces: 1, keepH: 0.6, decel: 8, spinRate: 1.1, restStep: Math.PI, restOffset: Math.PI / 2 });

export const DestructibleBestBus: React.FC<{
  position: V3;
  yaw?: number;
  hitK: number;
  pushDir?: V3;
}> = ({ position, yaw = Math.PI / 2, hitK, pushDir = [0, 0, 1] }) => {
  const hit = hitK >= 0;
  const k = Math.max(0, hitK);
  const pos: V3 = !hit
    ? position
    : [
        position[0] + pushDir[0] * busThrow(k).d + Math.min(k, 2) * 0.8,
        busThrow(k).y + Math.abs(Math.sin(busThrow(k).spin)) * 0.9,
        position[2] + pushDir[2] * busThrow(k).d,
      ];
  const rot: V3 = !hit ? [0, yaw, 0] : [0, yaw - Math.min(k, 2.5) * 0.35, busThrow(k).spin];
  return (
    <group position={pos} rotation={rot}>
      <GlossyCityBus position={[0, 0, 0]} color="#e0352b" stripe="#fff3d6" />
    </group>
  );
};

/** PUNCH #8 TARGET (1 GJ): Native CinematicCity ArchitecturalTower flush on the real building line (x = -16.0, ZERO footpath overlap!) */
export const DestructibleCornerBuilding: React.FC<{ position: V3; hitK: number }> = ({ position, hitK }) => {
  const chunks = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => {
        const col = i % 7;
        const row = Math.floor(i / 7);
        const isGlass = i % 4 === 1;
        return {
          x0: -6.0 + col * 2.0,
          y0: 1.4 + row * 1.9,
          z0: (random(`cbz${i}`) - 0.5) * 12.0,
          vx: -(6.0 + random(`cbvx${i}`) * 18.0),
          vy: 3.0 + random(`cbvy${i}`) * 12.0,
          vz: (random(`cbvz${i}`) - 0.5) * 14.0,
          rx: (random(`cbrx${i}`) - 0.5) * 9.0,
          ry: (random(`cbry${i}`) - 0.5) * 9.0,
          isGlass,
          sz: isGlass ? 0.65 + random(`cbg${i}`) * 0.5 : 0.95 + random(`cbs${i}`) * 0.85,
          c: isGlass ? "#7bc6f2" : i % 3 === 0 ? "#f0e4ce" : "#d8c4a6",
        };
      }),
    [],
  );

  const hit = hitK >= 0;
  const k = Math.max(0, hitK);

  return (
    <group position={position}>
      {!hit ? (
        <ArchitecturalTower
          position={[0, 0, 0]}
          w={16}
          d={16}
          h={12.5}
          wall="#f0e4ce"
          seed="v010_bldg8"
          shop={{ name: "MUMBAI BAKERY", hindi: "मुंबई बेकरी", bg: "#d93626", fg: "#fff5d6", awn: ["#d93626", "#f4d35e"] }}
        />
      ) : (
        <>
          {/* Sheared concrete rubble mound inside its real lot */}
          <mesh position={[0, 1.3, 0]} castShadow receiveShadow material={surfaceMat("#b8ad9b", "matte")}>
            <boxGeometry args={[14.5, 2.6, 14.5]} />
          </mesh>
          {/* 42 tumbling masonry chunks & glittering glass shards */}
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
                <boxGeometry args={c.isGlass ? [c.sz, c.sz * 0.8, 0.06] : [c.sz, c.sz * 0.72, c.sz * 0.9]} />
              </mesh>
            );
          })}
          <VolumetricSmokeColumn
            position={[4.0, 1.0, 0]}
            radius={6.2}
            height={26}
            count={38}
            t={k * 1.9}
            smokeColor="#5a5d66"
            fireGlow={Math.max(0.1, 0.65 - k * 0.15)}
            opacity={Math.min(0.85, k * 2.2)}
            seed="p8smk"
          />
          <EmberSwarm position={[4.0, 1.5, 0]} radius={11} height={16} count={90} t={k * 1.4} seed="p8emb" />
        </>
      )}
    </group>
  );
};

/** PUNCH #9 TARGET (10 GJ): Native CinematicCity 28-story glass ArchitecturalTower flush on the real east building line (x = +16.0!) */
export const DestructibleSkyscraper: React.FC<{ position: V3; hitK: number; t: number }> = ({
  position,
  hitK,
  t,
}) => {
  const hit = hitK >= 0;
  const k = Math.max(0, hitK);
  const tilt = hit ? Math.min(0.38, k * k * 0.075) : 0;
  const dropY = hit ? Math.min(9.5, k * k * 1.5) : 0;

  return (
    <group position={position}>
      {/* Real native CinematicCity glass ArchitecturalTower shearing & tilting right in its real lot! */}
      <group position={[0, -dropY, 0]} rotation={[tilt * 0.45, 0, -tilt]}>
        <ArchitecturalTower
          position={[0, 0, 0]}
          w={17}
          d={18}
          h={68}
          wall="#8cc2eb"
          glassTower
          seed="v010_tower9"
          shop={{ name: "STAR MOBILE 5G", bg: "#2673d9", fg: "#ffffff", awn: ["#2673d9", "#d6ecff"] }}
        />
      </group>

      {hit && (
        <>
          <RadiantBlastDome
            position={[-7.5, 2.0, 0]}
            radius={Math.min(7.5, 1.0 + k * 6.5)}
            domeRadius={Math.min(24, 2.0 + Math.pow(k, 0.5) * 16.0)}
            t={t}
            intensity={Math.max(0, 1 - k / 3.4)}
          />
          <StylizedFlame position={[-8.2, 1.2, -3.0]} scale={2.5} height={7.0} t={t} seed={91} />
          <StylizedFlame position={[-8.2, 1.4, 3.2]} scale={2.2} height={5.8} t={t} seed={92} />
          <VolumetricSmokeColumn
            position={[-7.0, 1.8, 0]}
            radius={7.6}
            height={42}
            count={46}
            t={k * 1.7}
            smokeColor="#474b54"
            fireGlow={Math.max(0.2, 0.85 - k * 0.14)}
            opacity={Math.min(0.90, k * 2.0)}
            seed="p9smk"
          />
          <EmberSwarm position={[-7.0, 2.5, 0]} radius={16} height={30} count={130} t={t} seed="p9emb" />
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
 * ICONIC CURVED MUMBAI MARINE DRIVE ("QUEEN'S NECKLACE") & ARABIAN SEA (Act 3 Punches #10, #11, #12):
 *   - Graceful crescent-curved Marine Drive seawall & tiled promenade wrapping around Back Bay (17 arc segments!)
 *   - Row of 17 pastel Art Deco Marine Drive apartment buildings + tall South Mumbai skyline & landmarks directly behind the 6-lane boulevard!
 *   - Signature curved-neck Queen's Necklace streetlamps, swaying coconut palms, Kaali-Peeli taxis & BEST buses!
 *   - Vibrant sapphire-blue Arabian Sea (roughness 0.58 -> ZERO blinding mirror sun-blob glare!) + shore foam & chunky tetrapods!
 */
export const MarineDriveCoastV010: React.FC<{
  t: number;
  k10: number;
  k11: number;
  k12: number;
}> = ({ t, k10, k11, k12 }) => {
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

  // Curved Queen's Necklace bay arc centered at (0, 0, -280) with radius R = 280 m (passes cleanly through [0, 0, 0] tangent to X!)
  const BAY_R = 280;
  const arcSegs = useMemo(
    () =>
      Array.from({ length: 17 }, (_, i) => {
        const ang = (i - 8) * 0.085; // spans ~82 degrees graceful bay curve!
        const cx = Math.sin(ang) * BAY_R;
        const cz = -BAY_R + Math.cos(ang) * BAY_R; // 0 at center, curves toward -Z (Back Bay crescent!) on both flanks!
        const artDecoPal = ["#f4e6cf", "#f0cfa8", "#e8b99a", "#dfecd9", "#f5ebd6", "#d8e4ec"];
        const bH = 16 + ((i * 5) % 10);
        return {
          ang,
          cx,
          cz,
          bWall: artDecoPal[i % artDecoPal.length],
          bAccent: i % 2 === 0 ? "#e06d53" : "#2f78a8",
          bH,
          hasSkyscraper: i % 2 === 0,
          skyH: 48 + ((i * 19) % 44),
          skyCol: ["#8cc2eb", "#cfdbe6", "#f0e4ce", "#b2cde0"][i % 4],
        };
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
  const crownH =
    k12 >= 0
      ? 82 * Math.sin(clamp(k12 / 3.8, 0, 1) * Math.PI * 0.72)
      : 44 * Math.sin(clamp(Math.max(0, k11) / 3.2, 0, 1) * Math.PI * 0.75);
  const crownR =
    k12 >= 0 ? 18 + Math.pow(Math.max(0, k12), 0.55) * 46 : 10 + Math.pow(Math.max(0, k11), 0.55) * 26;

  return (
    <group>
      {/* Rich sunlit sapphire-blue Arabian Sea (roughness 0.58 -> NO mirror whiteout glare!) */}
      <mesh geometry={seaGeo} position={[0, -0.4 + Math.sin(t * 1.5) * 0.12, -420]} receiveShadow>
        <meshStandardMaterial color="#1476b8" roughness={0.58} metalness={0.04} />
      </mesh>
      {/* Vast land base slab behind the crescent so there is ZERO horizon gap behind the city! */}
      <mesh position={[0, 1.0, 210]} receiveShadow material={surfaceMat("#b5b0a4", "matte")}>
        <boxGeometry args={[1200, 2.0, 420]} />
      </mesh>

      {/* CURVED QUEEN'S NECKLACE MARINE DRIVE: Promenade + Parapet + Tetrapods + 6-Lane Road + Palms + Art Deco Skyline! */}
      {arcSegs.map((s, i) => {
        const blown = k10 >= 0 && i === 8;
        const bk = Math.max(0, k10);
        return (
          <group key={i} position={[s.cx, 0, s.cz]} rotation={[0, s.ang, 0]}>
            {/* Tiled sunlit concrete Marine Drive promenade (z = 0..11) */}
            <mesh position={[0, 1.2, 5.5]} receiveShadow material={surfaceMat("#dfd6c5", "matte")}>
              <boxGeometry args={[25.5, 2.4, 11.2]} />
            </mesh>
            {/* Sea-facing concrete Marine Drive sitting parapet wall (z = 0.35) */}
            <mesh position={[0, 2.75, 0.35]} castShadow receiveShadow material={surfaceMat("#cbc2b2", "matte")}>
              <boxGeometry args={[25.5, 0.82, 0.72]} />
            </mesh>
            {/* White surf foam strip gently lapping against the tetrapods */}
            <mesh position={[0, -0.15, -3.2 + Math.sin(t * 2.2 + i) * 0.45]} rotation={[-Math.PI / 2, 0, 0]} userData={{ noAO: true }}>
              <planeGeometry args={[25.8, 2.6]} />
              <meshBasicMaterial color="#dcf4ff" transparent opacity={0.55} depthWrite={false} />
            </mesh>
            {/* Iconic Mumbai concrete tetrapods armor blocks along waterline (z = -2.2) */}
            {[-8, -2, 4, 10].map((tx, ti) => (
              <mesh
                key={ti}
                position={[
                  tx + (blown ? (tx >= 0 ? 1 : -1) * bk * 18 : 0),
                  blown ? Math.max(0.6, 0.8 + 15 * bk - 4.9 * bk * bk) : 0.72,
                  blown ? -2.2 - bk * 24 : -2.2,
                ]}
                rotation={[ti * 0.6 + (blown ? bk * 5 : 0), i * 0.7, 0.35]}
                castShadow
                material={surfaceMat("#9ba2ab", "matte")}
              >
                <icosahedronGeometry args={[1.18, 0]} />
              </mesh>
            ))}
            {/* 6-Lane Marine Drive Coastal Boulevard Asphalt + Yellow Median & Lane Dashes (z = 11..29) */}
            <mesh position={[0, 2.42, 20.0]} receiveShadow material={surfaceMat("#3c434f", "asphalt")}>
              <boxGeometry args={[26.2, 0.14, 18.2]} />
            </mesh>
            <mesh position={[0, 2.51, 20.0]} material={surfaceMat("#f6c438", "matte")}>
              <boxGeometry args={[25.8, 0.04, 0.32]} />
            </mesh>
            {/* Signature Queen's Necklace Curved Streetlamp + Coconut Palm Tree along the promenade! */}
            <group position={[-6.0, 2.42, 9.6]}>
              <mesh position={[0, 3.8, 0]} castShadow material={surfaceMat("#424d5c", "metal")}>
                <cylinderGeometry args={[0.09, 0.13, 7.6, 6]} />
              </mesh>
              <mesh position={[0, 7.6, -0.9]} castShadow material={surfaceMat("#424d5c", "metal")}>
                <boxGeometry args={[0.14, 0.14, 2.0]} />
              </mesh>
              <mesh position={[0, 7.45, -1.7]} userData={{ noAO: true }}>
                <sphereGeometry args={[0.34, 8, 8]} />
                <meshBasicMaterial color="#ffe5a3" toneMapped={false} />
              </mesh>
            </group>
            {/* Swaying Mumbai Coconut Palm Tree */}
            <group position={[5.5, 2.42, 10.2]} rotation={[0, i * 1.1, Math.sin(t * 1.4 + i) * 0.04]}>
              <mesh position={[0, 3.8, 0]} castShadow material={surfaceMat("#8a623f", "matte")}>
                <cylinderGeometry args={[0.16, 0.28, 7.6, 6]} />
              </mesh>
              {[0, 1.05, 2.1, 3.15, 4.2, 5.25].map((pa) => (
                <mesh key={pa} position={[Math.cos(pa) * 1.4, 7.5, Math.sin(pa) * 1.4]} rotation={[0.42 * Math.sin(pa), -pa, -0.42 * Math.cos(pa)]} castShadow material={surfaceMat("#3da644", "foliage")}>
                  <boxGeometry args={[2.9, 0.16, 0.62]} />
                </mesh>
              ))}
            </group>
            {/* Iconic Warm Pastel Mumbai Art Deco Marine Drive Apartment Building directly across the road (z = 38)! */}
            <group position={[0, 2.4, 38.5]}>
              <mesh position={[0, s.bH * 0.5, 0]} castShadow receiveShadow material={surfaceMat(s.bWall, "matte")}>
                <boxGeometry args={[22.2, s.bH, 14.5]} />
              </mesh>
              {/* Art Deco horizontal curved balcony bands & accent trim */}
              {[4.8, 8.8, 12.8].filter((by) => by < s.bH - 1.5).map((by) => (
                <group key={by}>
                  <mesh position={[0, by, -7.55]} castShadow material={surfaceMat("#faf3e6", "matte")}>
                    <boxGeometry args={[20.4, 0.95, 0.9]} />
                  </mesh>
                  <mesh position={[0, by + 0.52, -7.75]} material={surfaceMat(s.bAccent, "paint")}>
                    <boxGeometry args={[20.6, 0.22, 0.55]} />
                  </mesh>
                  {/* Warm sunlit Art Deco windows */}
                  {[-7.2, -3.6, 0, 3.6, 7.2].map((wx) => (
                    <mesh key={wx} position={[wx, by + 1.45, -7.28]} material={surfaceMat("#2b5678", "glass")}>
                      <boxGeometry args={[2.1, 1.75, 0.12]} />
                    </mesh>
                  ))}
                </group>
              ))}
              {/* Ground-floor awning & dark shopfront */}
              <mesh position={[0, 1.8, -7.30]} material={surfaceMat("#23364a", "glass")}>
                <boxGeometry args={[19.5, 3.0, 0.12]} />
              </mesh>
              <mesh position={[0, 3.45, -7.95]} rotation={[-0.25, 0, 0]} castShadow material={surfaceMat(s.bAccent, "paint")}>
                <boxGeometry args={[20.5, 0.12, 1.4]} />
              </mesh>
            </group>
            {/* Tall South Mumbai Glass Skyscrapers rising behind the Art Deco waterfront row (z = 68)! */}
            {s.hasSkyscraper && (
              <mesh position={[0, 2.4 + s.skyH * 0.5, 68.0]} castShadow receiveShadow material={surfaceMat(s.skyCol, "glass")}>
                <boxGeometry args={[19.0, s.skyH, 18.0]} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Moving/braking Marine Drive Kaali-Peeli Taxis & Red BEST Bus along the coastal boulevard! */}
      <GlossyCar position={[((t * 9.5) % 140) - 70, 2.48, 15.6]} yaw={0} color="#f5c22c" />
      <GlossyCar position={[70 - ((t * 11.0) % 140), 2.48, 24.4]} yaw={Math.PI} color="#2882db" />
      <GlossyCityBus position={[-28 + ((t * 7.2) % 110), 2.48, 15.8]} yaw={0} color="#e0352b" stripe="#fff3d6" />

      {/* Iconic Mumbai Landmarks behind the skyline + Harbor Boats on the Arabian Sea */}
      <group position={[95, 2.4, 96]} scale={0.95}>
        <AntiliaTower position={[0, 0, 0]} />
      </group>
      <group position={[-110, 2.4, 78]}>
        <GatewayOfIndia position={[0, 0, 0]} />
      </group>
      <group position={[-155, 2.4, 95]}>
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
        <group position={[0, -0.2, -58]}>
          <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} userData={{ noAO: true }}>
            <circleGeometry args={[Math.max(4, crownR * 0.86), 36]} />
            <meshBasicMaterial color="#082848" transparent opacity={0.85} />
          </mesh>
          <VolumetricSmokeColumn
            position={[0, 2, 0]}
            radius={crownR * 0.42}
            height={Math.max(22, crownH * 1.15)}
            count={26}
            t={kSea * 1.6}
            smokeColor="#e6f5ff"
            fireGlow={k12 >= 0 ? 0.45 : 0.15}
            opacity={0.34}
            seed="seastm"
          />
          <mesh position={[0, crownH * 0.48, 0]} userData={{ noAO: true }}>
            <cylinderGeometry args={[crownR * 1.32, crownR * 0.88, Math.max(4, crownH), 36, 1, true]} />
            <meshStandardMaterial
              color="#58b8eb"
              emissive="#9ce4ff"
              emissiveIntensity={0.28}
              roughness={0.28}
              metalness={0.05}
              transparent
              opacity={0.68 * crownScale}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, crownH * 0.96, 0]} rotation={[Math.PI / 2, 0, 0]} userData={{ noAO: true }}>
            <torusGeometry args={[crownR * 1.32, Math.max(1.2, crownR * 0.09), 10, 36]} />
            <meshBasicMaterial color="#eef9ff" transparent opacity={0.88 * crownScale} />
          </mesh>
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
