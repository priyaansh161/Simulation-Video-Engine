// INDIAN NEIGHBORHOOD BOXING GYM ("SHAKTI BOXING CLUB") — Engine v5.4 (Act 1 & Act 5 Quiet Callback):
// Sits seamlessly on the sunlit corner sidewalk of CinematicCity (open front shutter facing -X onto the live Mumbai avenue!).
// Includes:
//   - Warm plaster/brick walls + destructible brick breach wall on -Z (blasts into 28 flying brick chunks on Punch #3!)
//   - Ceiling steel I-beam + rattling steel chain + 45 kg red-black leather heavy punching bag (swings on #1/#2, snaps & rockets out on #3!)
//   - Wooden bench (with optional folded red hand-wraps for Act 5 callback), dumbbell rack, rubber mats, water cooler, posters
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { surfaceMat } from "../../three/Flat";
import { signTex, texMat } from "../../three/PixelTex";
import type { V3 } from "../../physics/sim";

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export const GymV010: React.FC<{
  position?: V3;
  yaw?: number;
  /** Seconds since Punch #1 (negative = untouched). */
  k1?: number;
  /** Seconds since Punch #2 (negative = untouched). */
  k2?: number;
  /** Seconds since Punch #3 wall breach (negative = intact bag & wall!). */
  k3?: number;
  /** Show Fred's unwrapped red hand-wraps resting neatly on the bench (Act 5 quiet callback!). */
  wrapsOnBench?: boolean;
  /** Show Fred's training partner's dropped duffle bag near the doorway after Punch #3! */
  droppedDuffle?: boolean;
}> = ({
  position = [13.2, 0.13, 18.0],
  yaw = 0,
  k1 = -1,
  k2 = -1,
  k3 = -1,
  wrapsOnBench = false,
  droppedDuffle = false,
}) => {
  const posterMat = useMemo(
    () =>
      texMat(
        signTex("SHAKTI BOXING CLUB", { bg: "#1c3b6e", fg: "#f4fbff", hindi: "शक्ति बॉक्सिंग क्लब", border: "#e0483f" }),
        "v010_gym_poster",
      ),
    [],
  );
  const rulesMat = useMemo(
    () =>
      texMat(
        signTex("HEAVY BAG · 45 KG", { bg: "#e8dcc4", fg: "#1f2630", border: "#b85d24" }),
        "v010_gym_rules",
      ),
    [],
  );

  // Brick breach blocks on the -Z wall (center [0, 1.8, -3.5]): intact when k3 < 0, blast outward along -Z when k3 >= 0!
  const breachBricks = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => {
        const col = i % 7;
        const row = Math.floor(i / 7);
        return {
          bx: -1.15 + col * 0.38 + (row % 2) * 0.12,
          by: 1.05 + row * 0.42,
          vx: (random(`gbx${i}`) - 0.5) * 6.5,
          vy: 1.8 + random(`gby${i}`) * 4.8,
          vz: -(10.5 + random(`gbz${i}`) * 9.5),
          rx: (random(`grx${i}`) - 0.5) * 11,
          ry: (random(`gry${i}`) - 0.5) * 11,
          shade: i % 3 === 0 ? "#cf583c" : i % 2 === 0 ? "#de6848" : "#bd4c32",
        };
      }),
    [],
  );

  // Heavy bag pendulum swing physics (Punches #1 & #2): POSITIVE X-rotation pushes the bottom (y=-2.18) AWAY along -Z toward the wall!
  let bagSwingX = 0;
  if (k1 >= 0 && k2 < 0) {
    bagSwingX = Math.sin(k1 * 4.6) * Math.exp(-k1 * 1.4) * 0.26; // gentle 100 J warm-up push away along -Z!
  } else if (k2 >= 0 && k3 < 0) {
    bagSwingX = Math.sin(k2 * 5.8) * Math.exp(-k2 * 0.9) * 1.05; // violent 1 kJ heavyweight push away along -Z!
  }

  const breached = k3 >= 0;
  const bagFlyK = Math.max(0, k3);

  return (
    <group position={position} rotation={[0, yaw, 0]}>
      {/* Warm interior gym lighting + glowing overhead LED tube fixtures (bright & crisp with zero wall glare!) */}
      <pointLight position={[0.0, 3.85, -0.4]} color="#fff3d6" intensity={8.5} distance={14} decay={2} />
      <pointLight position={[1.4, 3.65, 1.8]} color="#ffeed0" intensity={5.5} distance={12} decay={2} />
      {[-1.5, 1.5].map((lz) => (
        <group key={`led${lz}`} position={[0.2, 4.24, lz]}>
          <mesh material={surfaceMat("#cfd8e3", "metal")}>
            <boxGeometry args={[3.6, 0.08, 0.22]} />
          </mesh>
          <mesh position={[0, -0.05, 0]} userData={{ noAO: true }}>
            <boxGeometry args={[3.4, 0.05, 0.14]} />
            <meshBasicMaterial color="#fff3d6" toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* Rubberized athletic-slate gym floor mat + concrete slab */}
      <mesh position={[0, 0.05, 0]} receiveShadow material={surfaceMat("#4a576b", "matte")}>
        <boxGeometry args={[7.2, 0.10, 7.2]} />
      </mesh>
      {/* Vibrant boxing-ring cobalt blue & red training mat inlays */}
      <mesh position={[0, 0.11, -0.3]} receiveShadow material={surfaceMat("#2d82db", "matte")}>
        <boxGeometry args={[4.4, 0.02, 4.4]} />
      </mesh>
      <mesh position={[0, 0.115, -0.3]} receiveShadow material={surfaceMat("#f04854", "matte")}>
        <boxGeometry args={[4.0, 0.015, 0.12]} />
      </mesh>

      {/* Back (+X) warm sunlit cream plaster wall & South (+Z) wall */}
      <mesh position={[3.5, 2.2, 0]} castShadow receiveShadow material={surfaceMat("#e4d8be", "matte")}>
        <boxGeometry args={[0.28, 4.4, 7.2]} />
      </mesh>
      <mesh position={[0, 2.2, 3.5]} castShadow receiveShadow material={surfaceMat("#dcd0b4", "matte")}>
        <boxGeometry args={[7.2, 4.4, 0.28]} />
      </mesh>

      {/* North (-Z) warm terracotta wall: 100% SOLID & SEAMLESS until Punch #3 (`breached`), THEN swaps cleanly to hole + exploding bricks! */}
      {!breached ? (
        <mesh position={[0, 2.2, -3.5]} castShadow receiveShadow material={surfaceMat("#d45c3e", "matte")}>
          <boxGeometry args={[7.2, 4.4, 0.30]} />
        </mesh>
      ) : (
        <>
          <mesh position={[-2.45, 2.2, -3.5]} castShadow receiveShadow material={surfaceMat("#d45c3e", "matte")}>
            <boxGeometry args={[2.3, 4.4, 0.30]} />
          </mesh>
          <mesh position={[2.45, 2.2, -3.5]} castShadow receiveShadow material={surfaceMat("#d45c3e", "matte")}>
            <boxGeometry args={[2.3, 4.4, 0.30]} />
          </mesh>
          <mesh position={[0, 3.65, -3.5]} castShadow receiveShadow material={surfaceMat("#d45c3e", "matte")}>
            <boxGeometry args={[2.7, 1.5, 0.30]} />
          </mesh>
          <mesh position={[0, 0.45, -3.5]} castShadow receiveShadow material={surfaceMat("#d45c3e", "matte")}>
            <boxGeometry args={[2.7, 0.90, 0.30]} />
          </mesh>
          {/* 28 exploding terracotta brick chunks blasting straight out into the sunlit street on Punch #3! */}
          {breachBricks.map((b, i) => {
            const bk = Math.min(3.5, bagFlyK);
            const py = Math.max(0.18, b.by + b.vy * bk - 4.9 * bk * bk);
            const settled = py <= 0.19;
            const spin = settled ? 0.8 : bk;
            return (
              <mesh
                key={i}
                position={[b.bx + b.vx * Math.min(bk, 1.6), py, -3.5 + b.vz * Math.min(bk, 1.8)]}
                rotation={[b.rx * spin, b.ry * spin, b.rx * 0.5 * spin]}
                castShadow
                material={surfaceMat(b.shade, "matte")}
              >
                <boxGeometry args={[0.35, 0.32, 0.28]} />
              </mesh>
            );
          })}
        </>
      )}

      {/* Roof slab + rolled-up open metal front shutter on -X facing the live sunlit Mumbai street! */}
      <mesh position={[0, 4.45, 0]} castShadow receiveShadow material={surfaceMat("#56606d", "matte")}>
        <boxGeometry args={[7.4, 0.28, 7.4]} />
      </mesh>
      {/* Open shutter drum box & pillars on -X */}
      <mesh position={[-3.5, 4.0, 0]} castShadow material={surfaceMat("#3c4654", "metal")}>
        <boxGeometry args={[0.42, 0.55, 7.2]} />
      </mesh>
      {[-3.45, 3.45].map((pz) => (
        <mesh key={pz} position={[-3.5, 2.0, pz]} castShadow material={surfaceMat("#4a5566", "metal")}>
          <boxGeometry args={[0.28, 4.0, 0.28]} />
        </mesh>
      ))}
      {/* Overhead steel I-beam supporting the punching bag */}
      <mesh position={[0, 4.18, -1.2]} castShadow material={surfaceMat("#2b3340", "metal")}>
        <boxGeometry args={[7.0, 0.22, 0.24]} />
      </mesh>
      {/* Exterior Shakti Boxing Club signboard above open shutter */}
      <mesh position={[-3.74, 4.25, 0]} rotation={[0, -Math.PI / 2, 0]} material={posterMat}>
        <planeGeometry args={[5.4, 0.95]} />
      </mesh>

      {/* Interior Gym Posters on +X wall */}
      <mesh position={[3.34, 2.55, -0.6]} rotation={[0, -Math.PI / 2, 0]} material={posterMat}>
        <planeGeometry args={[2.8, 1.1]} />
      </mesh>
      <mesh position={[3.34, 2.45, 1.9]} rotation={[0, -Math.PI / 2, 0]} material={rulesMat}>
        <planeGeometry args={[1.6, 0.95]} />
      </mesh>

      {/* Wooden Gym Bench + Optional Red Hand-Wraps (Act 5 quiet callback!) */}
      <group position={[2.4, 0.10, 1.2]}>
        <mesh position={[0, 0.44, 0]} castShadow receiveShadow material={surfaceMat("#a86538", "paint")}>
          <boxGeometry args={[0.62, 0.10, 2.1]} />
        </mesh>
        {[-0.85, 0.85].map((lz) => (
          <mesh key={lz} position={[0, 0.22, lz]} castShadow material={surfaceMat("#262e3a", "metal")}>
            <boxGeometry args={[0.52, 0.44, 0.10]} />
          </mesh>
        ))}
        {wrapsOnBench && (
          <group position={[0, 0.54, -0.25]}>
            <mesh position={[0, 0, 0]} castShadow material={surfaceMat("#d93626", "matte")}>
              <boxGeometry args={[0.22, 0.08, 0.28]} />
            </mesh>
            <mesh position={[0.04, 0.02, 0.24]} rotation={[0, 0.4, 0]} castShadow material={surfaceMat("#f4f6fa", "matte")}>
              <boxGeometry args={[0.16, 0.05, 0.20]} />
            </mesh>
          </group>
        )}
      </group>

      {/* Steel Dumbbell Rack along +Z wall */}
      <group position={[0.8, 0.10, 2.95]}>
        <mesh position={[0, 0.48, 0]} castShadow material={surfaceMat("#262e3a", "metal")}>
          <boxGeometry args={[2.4, 0.92, 0.52]} />
        </mesh>
        {[-0.85, -0.3, 0.3, 0.85].map((dx, i) => (
          <group key={i} position={[dx, 0.98, 0]}>
            <mesh material={surfaceMat("#cbd5e1", "metal")} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.03, 0.03, 0.42, 6]} />
            </mesh>
            {[-0.17, 0.17].map((wx) => (
              <mesh key={wx} position={[wx, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={surfaceMat("#1b212b", "metal")}>
                <cylinderGeometry args={[0.10 + i * 0.012, 0.10 + i * 0.012, 0.08, 8]} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Water Dispenser Cooler */}
      <group position={[2.7, 0.10, -2.5]}>
        <mesh position={[0, 0.50, 0]} castShadow material={surfaceMat("#e9eef5", "paint")}>
          <boxGeometry args={[0.48, 1.0, 0.48]} />
        </mesh>
        <mesh position={[0, 1.28, 0]} castShadow material={surfaceMat("#63c5f2", "glass")}>
          <cylinderGeometry args={[0.18, 0.18, 0.54, 8]} />
        </mesh>
      </group>

      {/* Training Partner's Dropped Gym Duffle Bag near the doorway after Punch #3! */}
      {droppedDuffle && (
        <group position={[-2.6, 0.28, -1.6]} rotation={[0, 0.65, 0.18]}>
          <mesh castShadow material={surfaceMat("#e63b30", "matte")}>
            <boxGeometry args={[0.68, 0.34, 0.36]} />
          </mesh>
          <mesh position={[0, 0.18, 0]} material={surfaceMat("#1e2530", "matte")}>
            <boxGeometry args={[0.24, 0.05, 0.38]} />
          </mesh>
        </group>
      )}

      {/* 45 KG RED-BLACK HEAVY PUNCHING BAG & STEEL CHAIN (pivots from ceiling beam [0, 4.08, -1.2]) */}
      {!breached ? (
        <group position={[0, 4.08, -1.2]} rotation={[bagSwingX, 0, 0]}>
          {/* Steel chain links */}
          {[0.25, 0.55, 0.85, 1.15].map((cy) => (
            <mesh key={cy} position={[0, -cy, 0]} material={surfaceMat("#9aa7b4", "metal")}>
              <boxGeometry args={[0.05, 0.24, 0.05]} />
            </mesh>
          ))}
          {/* Heavy leather bag (center ~1.55 m height — perfect chest/punch height for Fred!) */}
          <mesh position={[0, -2.18, 0]} castShadow receiveShadow material={surfaceMat("#e33232", "paint")}>
            <cylinderGeometry args={[0.26, 0.27, 1.48, 10]} />
          </mesh>
          <mesh position={[0, -1.62, 0]} material={surfaceMat("#1e242e", "paint")}>
            <cylinderGeometry args={[0.275, 0.275, 0.24, 10]} />
          </mesh>
          <mesh position={[0, -2.78, 0]} material={surfaceMat("#1e242e", "paint")}>
            <cylinderGeometry args={[0.275, 0.275, 0.20, 10]} />
          </mesh>
        </group>
      ) : (
        <>
          {/* Snapped dangling ceiling chain swaying wildly */}
          <group position={[0, 4.08, -1.2]} rotation={[Math.sin(bagFlyK * 11) * Math.exp(-bagFlyK * 0.7) * 0.85, 0, 0]}>
            <mesh position={[0, -0.35, 0]} material={surfaceMat("#9aa7b4", "metal")}>
              <boxGeometry args={[0.05, 0.65, 0.05]} />
            </mesh>
          </group>
          {/* Burst heavy leather bag rocketing straight through the brick wall at 21.1 m/s (76 km/h)! */}
          <group
            position={[0, Math.max(0.32, 1.85 + 2.4 * bagFlyK - 4.9 * bagFlyK * bagFlyK), -1.2 - bagFlyK * 19.5]}
            rotation={[bagFlyK * 8.5, bagFlyK * 3.2, bagFlyK * 5.1]}
          >
            <mesh castShadow material={surfaceMat("#c92a2a", "paint")}>
              <cylinderGeometry args={[0.26, 0.27, 1.48, 10]} />
            </mesh>
            <mesh position={[0, 0.56, 0]} material={surfaceMat("#1e242e", "paint")}>
              <cylinderGeometry args={[0.275, 0.275, 0.24, 10]} />
            </mesh>
          </group>
          {/* Flying white/tan bag stuffing & shredded leather patches */}
          {Array.from({ length: 18 }, (_, i) => {
            const bk = clamp(bagFlyK, 0, 2.2);
            const sx = (random(`stx${i}`) - 0.5) * 4.2 * bk;
            const sy = Math.max(0.12, 1.65 + (1.5 + random(`sty${i}`) * 3.2) * bk - 4.2 * bk * bk);
            const sz = -1.2 - (5.5 + random(`stz${i}`) * 11.0) * bk;
            return (
              <mesh
                key={`st${i}`}
                position={[sx, sy, sz]}
                rotation={[bk * (6 + i), bk * 4, i]}
                material={surfaceMat(i % 3 === 0 ? "#c92a2a" : "#efe6d5", "matte")}
              >
                <boxGeometry args={[0.14, 0.08, 0.16]} />
              </mesh>
            );
          })}
        </>
      )}
    </group>
  );
};
