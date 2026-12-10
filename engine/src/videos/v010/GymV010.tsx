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

/**
 * v2: 45 kg bag after Punch #3. Ballistic at 19.5 m/s until it lands (~0.86 s, ~17 m out),
 * then tumbles and slides to a stop under friction (~9 m/s^2), resting ~38 m from the bag hook.
 */
export function bagFlight(k: number): { pos: V3; rot: V3 } {
  const V = 19.5, TL = 0.855, DEC = 9.0;
  if (k <= TL) {
    return {
      pos: [0, Math.max(0.27 + 0.47 * Math.abs(Math.cos(k * 8.5)), 1.85 + 2.4 * k - 4.9 * k * k), -1.2 - V * k],
      rot: [k * 8.5, k * 3.2, k * 5.1],
    };
  }
  const sMax = V / DEC;
  const s = Math.min(k - TL, sMax);
  const d = V * s - 0.5 * DEC * s * s;
  const dMax = V * sMax - 0.5 * DEC * sMax * sMax;
  // tumbles end over end, then comes to rest lying on its side
  const rxRaw = TL * 8.5 + d * 1.2;
  const rxFinal = Math.PI / 2 + Math.round((TL * 8.5 + dMax * 1.2 - Math.PI / 2) / Math.PI) * Math.PI;
  const u = s / sMax;
  const rx = rxRaw + (rxFinal - (TL * 8.5 + dMax * 1.2)) * u * u;
  return {
    pos: [0, 0.27 + 0.47 * Math.abs(Math.cos(rx)), -1.2 - V * TL - d],
    rot: [rx, TL * 3.2, TL * 5.1],
  };
}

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

  // v2: the breach section of the -Z wall is 160 real bricks (running bond). Bricks inside an irregular
  // outline around the bag blast out on Punch #3; edge bricks shake loose and drop a moment later;
  // the rest stay. Gives a ragged hole instead of a clean rectangular cut. Pure function of k3, so it rewinds.
  const breachBricks = useMemo(() => {
    const out: {
      bx: number; by: number; mode: "fly" | "loose" | "stay"; delay: number;
      vx: number; vy: number; vz: number; rx: number; ry: number; shade: string;
    }[] = [];
    const BW = 0.34, BH = 0.2;
    const shades = ["#d45c3e", "#cf583b", "#d86142", "#cc5639"];
    for (let row = 0; row < 16; row++) {
      for (let col = 0; col < 10; col++) {
        const off = row % 2 ? BW / 2 : 0;
        const bx = -1.7 + BW / 2 + col * BW + off;
        if (bx > 1.7) continue;
        const by = 0.2 + BH / 2 + row * BH;
        const dx = bx, dy = by - 1.55;
        const ang = Math.atan2(dy, dx);
        const r = 0.92 * (1 + 0.22 * Math.sin(ang * 3 + 1.3) + 0.12 * Math.sin(ang * 7 + 0.4));
        const d = Math.hypot(dx, dy * 1.05);
        const id = `${row}_${col}`;
        const mode = d < r ? "fly" : d < r + 0.34 && random(`gl${id}`) < 0.45 ? "loose" : "stay";
        out.push({
          bx, by, mode,
          delay: 0.25 + random(`gd${id}`) * 1.4,
          vx: mode === "fly" ? dx * 3.2 + (random(`gbx${id}`) - 0.5) * 3 : (random(`gbx${id}`) - 0.5) * 0.6,
          vy: mode === "fly" ? 1.2 + random(`gby${id}`) * 3.6 : 0,
          vz: mode === "fly" ? -(8 + random(`gbz${id}`) * 10) : -(0.4 + random(`gbz${id}`) * 0.8),
          rx: (random(`grx${id}`) - 0.5) * 11,
          ry: (random(`gry${id}`) - 0.5) * 11,
          shade: shades[(row * 7 + col * 3) % shades.length],
        });
      }
    }
    return out;
  }, []);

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

      {/* North (-Z) terracotta wall: solid frame + 160-brick breach panel (ragged hole on Punch #3). */}
      <mesh position={[-2.65, 2.2, -3.5]} castShadow receiveShadow material={surfaceMat("#d45c3e", "matte")}>
        <boxGeometry args={[1.9, 4.4, 0.30]} />
      </mesh>
      <mesh position={[2.65, 2.2, -3.5]} castShadow receiveShadow material={surfaceMat("#d45c3e", "matte")}>
        <boxGeometry args={[1.9, 4.4, 0.30]} />
      </mesh>
      <mesh position={[0, 3.9, -3.5]} castShadow receiveShadow material={surfaceMat("#d45c3e", "matte")}>
        <boxGeometry args={[3.4, 1.0, 0.30]} />
      </mesh>
      <mesh position={[0, 0.1, -3.5]} castShadow receiveShadow material={surfaceMat("#d45c3e", "matte")}>
        <boxGeometry args={[3.4, 0.2, 0.30]} />
      </mesh>
      {breachBricks.map((b, i) => {
        let x = b.bx, y = b.by, z = -3.5, rx = 0, ry = 0, rz = 0;
        if (breached && b.mode === "fly") {
          // bricks burst when the bag actually reaches the wall (~0.12 s after the hit)
          const bk = Math.min(3.5, Math.max(0, bagFlyK - 0.12));
          const yy = b.by + b.vy * bk - 4.9 * bk * bk;
          const settled = yy <= 0.1;
          const tk = settled ? Math.min(bk, 1.6) : bk;
          x = b.bx + b.vx * Math.min(bk, 1.6) * 0.55;
          y = Math.max(0.1, yy);
          z = -3.5 + b.vz * Math.min(bk, 1.8) * 0.55;
          rx = b.rx * tk; ry = b.ry * tk; rz = b.rx * 0.5 * tk;
        } else if (breached && b.mode === "loose") {
          const lk = bagFlyK - b.delay;
          if (lk < 0) {
            // shudder in place before letting go
            const sh = Math.sin(bagFlyK * 55 + i) * 0.012 * Math.min(1, bagFlyK * 4);
            x = b.bx + sh; y = b.by + sh * 0.5;
          } else {
            const fall = Math.min(lk, 2.5);
            y = Math.max(0.1, b.by - 4.9 * fall * fall);
            z = -3.5 + b.vz * Math.min(fall, 0.8);
            x = b.bx + b.vx * Math.min(fall, 0.8);
            const ts = y <= 0.1 ? 0.9 : fall * 2.2;
            rx = b.rx * 0.3 * ts; ry = b.ry * 0.3 * ts;
          }
        }
        return (
          <mesh key={i} position={[x, y, z]} rotation={[rx, ry, rz]} castShadow receiveShadow material={surfaceMat(b.shade, "matte")}>
            <boxGeometry args={[0.34, 0.2, 0.30]} />
          </mesh>
        );
      })}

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
          <group position={bagFlight(bagFlyK).pos} rotation={bagFlight(bagFlyK).rot}>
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
