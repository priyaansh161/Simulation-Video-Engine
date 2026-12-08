// INTERACTIVE CONNECTED BLOCKY POV FRED (Engine v5.1 — Episode 09):
// Binding rules:
//   - Always shows connected Minecraft-style blocky torso/shoulders linking arms & legs/boots (never disembodied limbs!).
//   - Interactive hands tailored to each Fred around the world:
//       * "chaiAndBall"  : left hand holds hot cutting-chai glass, right hand bounces/releases red cricket ball!
//       * "pokeChai"     : left hand holds tilting chai glass, right finger reaches forward to poke a floating chai sphere!
//       * "floatStreet"  : floating body with wristwatch + sneakers visible below (+ optional floating soda can in desert!)
//       * "reachWater"   : left arm steadying on rail, right hand palm-up catching floating Western Ghats waterfall globes!
//       * "gripRail"     : both hands gripping steel bridge wing rail on MV SCALE container ship!
//       * "cabinSeat"    : sitting in Flight AS-409 seat 14A, left arm on armrest, right hand batting floating tray cup!
//       * "brace"        : vertical forearms pulled protectively across face/chest during the T=60s 118 km/h plunge!
import React, { useMemo } from "react";
import * as THREE from "three";
import { flatMat, PAL } from "../../three/Flat";
import { FloatingChaiCluster } from "../../three/ZeroGFluidFX";
import { CAST, type CastKey } from "./Characters";
import type { V3 } from "../../physics/sim";

export type V009FredPose =
  | "none"
  | "chaiAndBall"
  | "pokeChai"
  | "floatStreet"
  | "reachWater"
  | "gripRail"
  | "cabinSeat"
  | "brace";

const SKIN = "#f2c29b";
const SHIRT = "#2898c8";
const SLEEVE = "#1f7ea8";
const PANTS = "#2e4875";
const BOOT = "#3d4756";
const SOLE = "#eef2f6";
const WATCH_BAND = "#1f2630";

const glassMat = new THREE.MeshStandardMaterial({
  color: "#d8eef7",
  transparent: true,
  opacity: 0.42,
  roughness: 0.16,
  flatShading: true,
  depthWrite: false,
});
const chaiMat = new THREE.MeshStandardMaterial({ color: "#b8763e", roughness: 0.25, flatShading: true });

export const InteractivePovFred: React.FC<{
  camPos: V3;
  camLook: V3;
  pose: V009FredPose;
  t: number;
  scale?: number;
  character?: CastKey;
  // Optional interactive props state:
  zeroGAge?: number;       // >= 0 triggers chai floating out of glass & ball rising away!
  pokeAge?: number;        // >= 0 triggers finger poke + chai sphere splitting into 7 droplets!
  ballBouncePhase?: number;// normal gravity bounce cycle when zeroGAge < 0
  showFeet?: boolean;      // show blocky legs/sneakers below torso
  sodaCan?: boolean;       // floating red soda can beside Kabir in Thar Desert!
  watchHot?: boolean;      // wristwatch turns coral red during danger/snap-back
  tremor?: number;         // 0..1 tension shake (ship rebound / jet climb / snap-back drop)
  shirtColor?: string;     // optional override
  sleeveColor?: string;    // optional override
}> = ({
  camPos,
  camLook,
  pose,
  t,
  scale = 1,
  character = "fred",
  zeroGAge = -1,
  pokeAge = -1,
  ballBouncePhase = 0,
  showFeet = false,
  sodaCan = false,
  watchHot = false,
  tremor = 0,
  shirtColor,
  sleeveColor,
}) => {
  const ch = CAST[character];
  const sShirt = shirtColor ?? ch.shirt;
  const sSleeve = sleeveColor ?? ch.sleeve;
  const sSkin = ch.skin;
  const sCollar = ch.collar;
  const sPants = ch.pants;
  const sBoot = ch.boot;
  const sSole = ch.sole;
  const mat = useMemo(() => {
    const eye = new THREE.Vector3(...camPos);
    const tgt = new THREE.Vector3(...camLook);
    const m = new THREE.Matrix4().lookAt(eye, tgt, new THREE.Vector3(0, 1, 0));
    const q = new THREE.Quaternion().setFromRotationMatrix(m);
    const e = new THREE.Euler().setFromQuaternion(q, "YXZ");
    return { pos: camPos, rot: [e.x, e.y, e.z] as V3 };
  }, [camPos[0], camPos[1], camPos[2], camLook[0], camLook[1], camLook[2]]);

  if (pose === "none") return null;

  // Calm, steady, weighty breathing sway — ZERO high-frequency hand jitter!
  const bob = Math.sin(t * 1.15) * 0.0045;
  const shake = 0;
  void tremor;
  const watchCol = watchHot ? "#ff5a6e" : "#7fe9ff";

  // Cricket ball trajectory (normal bounce vs climbing smoothly away into zero-g!)
  const ballNormalY = -Math.abs(Math.sin(ballBouncePhase * Math.PI)) * 0.42;
  const ballZeroGY = zeroGAge >= 0 ? Math.min(2.6, zeroGAge * 0.62) : 0;
  const ballPos: V3 =
    zeroGAge >= 0
      ? [0.24 - Math.min(0.18, zeroGAge * 0.06), -0.18 + ballZeroGY, -0.78 - Math.min(0.45, zeroGAge * 0.14)]
      : [0.28, -0.26 + ballNormalY, -0.72];

  // Cutting chai fill drains smoothly as liquid floats DIRECTLY out of the glass rim into FloatingChaiCluster!
  const chaiFill = zeroGAge < 0 ? 0.78 : Math.max(0.06, 0.78 - zeroGAge * 0.42);
  // Compute EXACT camera-space coordinates of the chai glass rim so liquid emerges from INSIDE the cup (zero offset!)
  const leftHandPos: V3 = [-0.22, -0.24 + bob, -0.62];
  const leftHandRot: V3 = [zeroGAge >= 0 ? -0.06 : -0.02, 0.30, zeroGAge >= 0 ? -0.10 : -0.04];
  const leftHandScale = 0.78;
  const localRim = new THREE.Vector3(0.04, 0.115, -0.28).multiplyScalar(leftHandScale);
  localRim.applyEuler(new THREE.Euler(leftHandRot[0], leftHandRot[1], leftHandRot[2], "XYZ"));
  const glassRimPos: V3 = [leftHandPos[0] + localRim.x, leftHandPos[1] + localRim.y, leftHandPos[2] + localRim.z];

  // Finger poke extension curve reaching straight to the floating hero chai sphere emerging above glassRimPos!
  const pokeReach = pokeAge >= -0.9 && pokeAge < 2.2 ? Math.max(0, Math.sin(Math.min(1, (pokeAge + 0.9) / 1.15) * Math.PI * 0.5)) : 0;

  return (
    <group position={mat.pos} rotation={mat.rot} scale={scale}>
      {/* ==================== CONNECTED CHEST TORSO & SHOULDERS ==================== */}
      <group
        position={[shake * 0.3, showFeet ? -0.74 : -0.62 + bob, showFeet ? -0.34 : -0.44]}
        rotation={[showFeet ? -0.48 : -0.18, 0, 0]}
      >
        <mesh material={flatMat(sShirt)}>
          <boxGeometry args={[0.56, 0.44, 0.24]} />
        </mesh>
        <mesh position={[0, 0.22, -0.02]} material={flatMat(sCollar)}>
          <boxGeometry args={[0.26, 0.05, 0.25]} />
        </mesh>
        {/* Left & right blocky shoulder connectors */}
        <mesh position={[-0.34, 0.12, -0.04]} material={flatMat(sSleeve)}>
          <boxGeometry args={[0.18, 0.20, 0.20]} />
        </mesh>
        <mesh position={[0.34, 0.12, -0.04]} material={flatMat(sSleeve)}>
          <boxGeometry args={[0.18, 0.20, 0.20]} />
        </mesh>
      </group>

      {/* ==================== VISIBLE FLOATING LEGS & SNEAKERS ==================== */}
      {showFeet && (
        <group position={[shake * 0.25, -1.06 + bob, -0.58]} rotation={[-0.34, 0, 0]}>
          {[-0.14, 0.14].map((lx, i) => {
            const kick = Math.sin(t * 1.9 + i * Math.PI) * 0.16;
            return (
              <group key={i} position={[lx, 0, 0]} rotation={[kick, 0, 0]}>
                <mesh position={[0, -0.18, 0]} material={flatMat(sPants)}>
                  <boxGeometry args={[0.20, 0.48, 0.20]} />
                </mesh>
                {/* Sneaker */}
                <mesh position={[0, -0.46, -0.06]} material={flatMat(sBoot)}>
                  <boxGeometry args={[0.21, 0.13, 0.30]} />
                </mesh>
                <mesh position={[0, -0.535, -0.06]} material={flatMat(sSole)}>
                  <boxGeometry args={[0.22, 0.04, 0.31]} />
                </mesh>
              </group>
            );
          })}
        </group>
      )}

      {/* ==================== 1. CHAI & CRICKET BALL / POKE CHAI ==================== */}
      {(pose === "chaiAndBall" || pose === "pokeChai") && (
        <>
          {/* Left arm holding hot Mumbai cutting-chai glass prominently in lower-left foreground */}
          <group
            position={leftHandPos}
            rotation={leftHandRot}
            scale={leftHandScale}
          >
            <mesh position={[0, -0.02, 0.34]} material={flatMat(sSleeve)}>
              <boxGeometry args={[0.16, 0.16, 0.38]} />
            </mesh>
            <mesh position={[0, 0, -0.02]} material={flatMat(sSkin)}>
              <boxGeometry args={[0.14, 0.14, 0.36]} />
            </mesh>
            {/* Glowing cyan wristwatch */}
            <mesh position={[0, 0, -0.10]} material={flatMat(WATCH_BAND)}>
              <boxGeometry args={[0.16, 0.16, 0.085]} />
            </mesh>
            <mesh position={[0, 0.084, -0.10]}>
              <boxGeometry args={[0.085, 0.016, 0.068]} />
              <meshBasicMaterial color={watchCol} toneMapped={false} />
            </mesh>
            <mesh position={[0, 0, -0.25]} material={flatMat(sSkin)}>
              <boxGeometry args={[0.14, 0.13, 0.14]} />
            </mesh>
            {/* Fluted Mumbai Cutting Chai Glass gripped in left hand */}
            <group position={[0.04, 0.06, -0.28]} rotation={[0.06, 0, zeroGAge >= 0 ? -0.14 : 0.04]}>
              <mesh material={glassMat}>
                <cylinderGeometry args={[0.046, 0.036, 0.115, 8]} />
              </mesh>
              {chaiFill > 0.05 && (
                <mesh position={[0, -0.055 + (0.10 * chaiFill) / 2, 0]} material={chaiMat}>
                  <cylinderGeometry args={[0.035 + 0.008 * chaiFill, 0.033, 0.10 * chaiFill, 8]} />
                </mesh>
              )}
              {/* Gentle rising steam puffs before zero-g */}
              {zeroGAge < 0.2 &&
                [0, 1, 2].map((si) => {
                  const st = (t * 0.9 + si * 0.33) % 1;
                  return (
                    <mesh key={si} position={[Math.sin(t * 3 + si) * 0.015, 0.07 + st * 0.14, 0]} scale={0.016 * (1 - st * 0.6)}>
                      <icosahedronGeometry args={[1, 0]} />
                      <meshBasicMaterial color="#ffffff" transparent opacity={0.35 * (1 - st)} depthWrite={false} />
                    </mesh>
                  );
                })}
            </group>
          </group>

          {/* True zero-g cutting chai emerging DIRECTLY out of the glass rim (`glassRimPos`) & pinching into wobbling spheres! */}
          {zeroGAge >= 0 && (
            <FloatingChaiCluster origin={glassRimPos} age={zeroGAge} pokeAge={pokeAge} scale={1.12} />
          )}

          {/* Right arm: either bouncing/releasing cricket ball OR reaching forward to poke the floating chai sphere! */}
          {pose === "chaiAndBall" ? (
            <group
              position={[0.31, -0.34 + bob + (zeroGAge < 0 ? Math.sin(ballBouncePhase * Math.PI * 2) * 0.04 : 0.08), -0.66]}
              rotation={[-0.08 + (zeroGAge >= 0 ? 0.22 : 0), -0.32, 0.1]}
              scale={0.78}
            >
              <mesh position={[0, -0.02, 0.34]} material={flatMat(sSleeve)}>
                <boxGeometry args={[0.16, 0.16, 0.38]} />
              </mesh>
              <mesh position={[0, 0, -0.02]} material={flatMat(sSkin)}>
                <boxGeometry args={[0.14, 0.14, 0.36]} />
              </mesh>
              <mesh position={[0, 0, -0.25]} material={flatMat(sSkin)}>
                <boxGeometry args={[0.14, 0.125, 0.14]} />
              </mesh>
            </group>
          ) : (
            <group
              position={[0.24 - pokeReach * 0.28, -0.26 + pokeReach * 0.24 + bob, -0.64 - pokeReach * 0.12]}
              rotation={[0.08 + pokeReach * 0.14, -0.20 - pokeReach * 0.45, 0.08]}
              scale={0.76}
            >
              <mesh position={[0, -0.02, 0.34]} material={flatMat(sSleeve)}>
                <boxGeometry args={[0.16, 0.16, 0.38]} />
              </mesh>
              <mesh position={[0, 0, -0.02]} material={flatMat(sSkin)}>
                <boxGeometry args={[0.14, 0.14, 0.36]} />
              </mesh>
              <mesh position={[0, 0, -0.25]} material={flatMat(sSkin)}>
                <boxGeometry args={[0.13, 0.12, 0.13]} />
              </mesh>
              {/* Extended blocky index finger poking the floating chai sphere! */}
              <mesh position={[-0.03, 0.02, -0.36]} material={flatMat(sSkin)}>
                <boxGeometry args={[0.045, 0.045, 0.14]} />
              </mesh>
            </group>
          )}

          {/* Glossy Red Leather/Rubber Cricket Ball with Crisp White Seam */}
          {ballPos[1] < 1.9 && (
            <group position={ballPos} rotation={[t * 2.2, t * 3.1, 0]}>
              <mesh castShadow material={flatMat("#cf302a")}>
                <icosahedronGeometry args={[0.046, 1]} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.045, 0.0045, 6, 12]} />
                <meshBasicMaterial color="#f5f7fa" />
              </mesh>
            </group>
          )}
        </>
      )}

      {/* ==================== 2. FLOAT STREET / DESERT (Watch + Balance Arms + Optional Soda Can) ==================== */}
      {pose === "floatStreet" && (
        <>
          <group position={[-0.36 + shake, -0.34 + bob, -0.68]} rotation={[0.08 + Math.sin(t * 1.4) * 0.06, 0.46, -0.22]} scale={0.76}>
            <mesh position={[0, -0.02, 0.34]} material={flatMat(sSleeve)}><boxGeometry args={[0.16, 0.16, 0.38]} /></mesh>
            <mesh position={[0, 0, -0.02]} material={flatMat(sSkin)}><boxGeometry args={[0.14, 0.14, 0.36]} /></mesh>
            <mesh position={[0, 0, -0.10]} material={flatMat(WATCH_BAND)}><boxGeometry args={[0.16, 0.16, 0.085]} /></mesh>
            <mesh position={[0, 0.084, -0.10]}>
              <boxGeometry args={[0.085, 0.016, 0.068]} />
              <meshBasicMaterial color={watchCol} toneMapped={false} />
            </mesh>
            <mesh position={[0, 0, -0.25]} material={flatMat(sSkin)}><boxGeometry args={[0.14, 0.125, 0.14]} /></mesh>
          </group>
          <group position={[0.36 + shake, -0.34 - bob, -0.68]} rotation={[0.06 + Math.cos(t * 1.3) * 0.06, -0.44, 0.22]} scale={0.76}>
            <mesh position={[0, -0.02, 0.34]} material={flatMat(sSleeve)}><boxGeometry args={[0.16, 0.16, 0.38]} /></mesh>
            <mesh position={[0, 0, -0.02]} material={flatMat(sSkin)}><boxGeometry args={[0.14, 0.14, 0.36]} /></mesh>
            <mesh position={[0, 0, -0.25]} material={flatMat(sSkin)}><boxGeometry args={[0.14, 0.125, 0.14]} /></mesh>
          </group>
          {/* Floating red aluminum soda can tumbling gently beside Fred's right hand in Thar Desert */}
          {sodaCan && (
            <group position={[0.26 + Math.sin(t * 1.1) * 0.05, -0.10 + Math.cos(t * 1.4) * 0.06, -0.92]} rotation={[t * 0.55, t * 0.8, 0.3]}>
              <mesh material={flatMat("#d9382e")}><cylinderGeometry args={[0.036, 0.036, 0.125, 8]} /></mesh>
              <mesh position={[0, 0.064, 0]} material={flatMat("#d6dde6")}><cylinderGeometry args={[0.033, 0.036, 0.01, 8]} /></mesh>
              <mesh position={[0, 0.01, 0]} material={flatMat("#f4fbff")}><cylinderGeometry args={[0.037, 0.037, 0.025, 8]} /></mesh>
            </group>
          )}
        </>
      )}

      {/* ==================== 3. REACH WATER (Western Ghats Waterfall) ==================== */}
      {pose === "reachWater" && (
        <>
          <group position={[-0.38, -0.38 + bob, -0.64]} rotation={[-0.18, 0.35, -0.15]} scale={0.76}>
            <mesh position={[0, -0.02, 0.34]} material={flatMat(sSleeve)}><boxGeometry args={[0.16, 0.16, 0.38]} /></mesh>
            <mesh position={[0, 0, -0.02]} material={flatMat(sSkin)}><boxGeometry args={[0.14, 0.14, 0.36]} /></mesh>
            <mesh position={[0, 0, -0.10]} material={flatMat(WATCH_BAND)}><boxGeometry args={[0.16, 0.16, 0.085]} /></mesh>
            <mesh position={[0, 0.084, -0.10]}><boxGeometry args={[0.085, 0.016, 0.068]} /><meshBasicMaterial color={watchCol} toneMapped={false} /></mesh>
            <mesh position={[0, 0, -0.25]} material={flatMat(sSkin)}><boxGeometry args={[0.14, 0.125, 0.14]} /></mesh>
          </group>
          {/* Right hand extended palm-up catching floating shimmering blue water globes! */}
          <group position={[0.28, -0.24 + Math.sin(t * 1.6) * 0.03, -0.78]} rotation={[0.16, -0.22, 0.12]} scale={0.78}>
            <mesh position={[0, -0.02, 0.34]} material={flatMat(sSleeve)}><boxGeometry args={[0.16, 0.16, 0.38]} /></mesh>
            <mesh position={[0, 0, -0.02]} material={flatMat(sSkin)}><boxGeometry args={[0.14, 0.14, 0.36]} /></mesh>
            <mesh position={[0, 0, -0.25]} material={flatMat(sSkin)}><boxGeometry args={[0.15, 0.11, 0.16]} /></mesh>
            {/* Close-up shimmering blue water sphere hovering right above Fred's open palm! */}
            <mesh position={[-0.02, 0.13 + Math.sin(t * 3.2) * 0.025, -0.26]} scale={[0.048, 0.042, 0.048]}>
              <icosahedronGeometry args={[1, 1]} />
              <meshStandardMaterial color="#58ccf7" emissive="#2586ba" emissiveIntensity={0.28} roughness={0.1} flatShading transparent opacity={0.88} />
            </mesh>
          </group>
        </>
      )}

      {/* ==================== 4. GRIP RAIL (Arabian Sea Container Ship MV SCALE) ==================== */}
      {pose === "gripRail" && (
        <>
          {[-1, 1].map((side) => (
            <group
              key={side}
              position={[side * 0.32 + shake, -0.34 + bob, -0.72]}
              rotation={[-0.14, -side * 0.18, side * 0.1]}
              scale={0.78}
            >
              <mesh position={[0, -0.02, 0.34]} material={flatMat(sSleeve)}><boxGeometry args={[0.16, 0.16, 0.38]} /></mesh>
              <mesh position={[0, 0, -0.02]} material={flatMat(sSkin)}><boxGeometry args={[0.14, 0.14, 0.36]} /></mesh>
              {side === -1 && (
                <>
                  <mesh position={[0, 0, -0.10]} material={flatMat(WATCH_BAND)}><boxGeometry args={[0.16, 0.16, 0.085]} /></mesh>
                  <mesh position={[0, 0.084, -0.10]}><boxGeometry args={[0.085, 0.016, 0.068]} /><meshBasicMaterial color={watchCol} toneMapped={false} /></mesh>
                </>
              )}
              <mesh position={[0, 0, -0.26]} material={flatMat(sSkin)}><boxGeometry args={[0.14, 0.14, 0.14]} /></mesh>
            </group>
          ))}
        </>
      )}

      {/* ==================== 5. CABIN SEAT 14A (Maya — cleanly INSIDE cabin, ZERO window wall clipping!) ==================== */}
      {pose === "cabinSeat" && (
        <>
          <group position={[-0.21, -0.28 + bob, -0.36]} rotation={[-0.24, 0.28, -0.10]} scale={0.62}>
            <mesh position={[0, -0.02, 0.26]} material={flatMat(sSleeve)}><boxGeometry args={[0.15, 0.15, 0.36]} /></mesh>
            <mesh position={[0, -0.01, 0.06]} material={flatMat(sCollar)}><boxGeometry args={[0.16, 0.16, 0.055]} /></mesh>
            <mesh position={[0, 0, -0.05]} material={flatMat(sSkin)}><boxGeometry args={[0.13, 0.13, 0.22]} /></mesh>
            <mesh position={[0, 0, -0.08]} material={flatMat(WATCH_BAND)}><boxGeometry args={[0.145, 0.145, 0.075]} /></mesh>
            <mesh position={[0, 0.076, -0.08]}><boxGeometry args={[0.075, 0.014, 0.06]} /><meshBasicMaterial color={watchCol} toneMapped={false} /></mesh>
            <mesh position={[0, 0, -0.18]} material={flatMat(sSkin)}><boxGeometry args={[0.13, 0.12, 0.12]} /></mesh>
          </group>
          <group
            position={[0.22, -0.25 + Math.sin(t * 1.3) * 0.012, -0.38]}
            rotation={[-0.08 + Math.sin(t * 1.1) * 0.03, -0.28, 0.10]}
            scale={0.62}
          >
            <mesh position={[0, -0.02, 0.26]} material={flatMat(sSleeve)}><boxGeometry args={[0.15, 0.15, 0.36]} /></mesh>
            <mesh position={[0, -0.01, 0.06]} material={flatMat(sCollar)}><boxGeometry args={[0.16, 0.16, 0.055]} /></mesh>
            <mesh position={[0, 0, -0.05]} material={flatMat(sSkin)}><boxGeometry args={[0.13, 0.13, 0.22]} /></mesh>
            <mesh position={[0, 0, -0.18]} material={flatMat(sSkin)}><boxGeometry args={[0.13, 0.115, 0.12]} /></mesh>
          </group>
        </>
      )}

      {/* ==================== 6. DEFENSIVE BRACE (Vertical Forearms Framed Left/Right — Center Action Clear!) ==================== */}
      {pose === "brace" && (
        <group position={[shake * 1.4, -0.26 + bob, -0.72]} scale={0.74}>
          <group position={[-0.36, -0.02, 0]} rotation={[0.12, 0.22, -0.24]}>
            <mesh position={[-0.12, -0.24, 0.16]} rotation={[0.55, 0, 0.35]} material={flatMat(sSleeve)}>
              <boxGeometry args={[0.16, 0.36, 0.16]} />
            </mesh>
            <mesh position={[0, 0.06, 0]} material={flatMat(sSkin)}>
              <boxGeometry args={[0.145, 0.38, 0.145]} />
            </mesh>
            <mesh position={[0, 0.14, 0]} material={flatMat(WATCH_BAND)}>
              <boxGeometry args={[0.16, 0.075, 0.16]} />
            </mesh>
            <mesh position={[0, 0.14, 0.084]}>
              <boxGeometry args={[0.075, 0.06, 0.016]} />
              <meshBasicMaterial color={watchCol} toneMapped={false} />
            </mesh>
            <mesh position={[0, 0.28, 0.01]} material={flatMat(sSkin)}>
              <boxGeometry args={[0.14, 0.13, 0.14]} />
            </mesh>
          </group>
          <group position={[0.36, -0.04, 0.02]} rotation={[0.14, -0.22, 0.24]}>
            <mesh position={[0.12, -0.24, 0.16]} rotation={[0.55, 0, -0.35]} material={flatMat(sSleeve)}>
              <boxGeometry args={[0.16, 0.36, 0.16]} />
            </mesh>
            <mesh position={[0, 0.06, 0]} material={flatMat(sSkin)}>
              <boxGeometry args={[0.145, 0.38, 0.145]} />
            </mesh>
            <mesh position={[0, 0.28, 0.01]} material={flatMat(sSkin)}>
              <boxGeometry args={[0.14, 0.13, 0.14]} />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
};
