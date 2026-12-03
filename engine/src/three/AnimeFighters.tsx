// ARTICULATED FLAT LOW-POLY ANIME FIGHTERS & DUAL FIRST-PERSON POV RIGS (Engine v4.5 · Ep 04):
//   - BlockyGojo & GojoPovRig (white spiky hair, dark jujutsu coat, blindfold / glowing cyan Six Eyes,
//     Blue/Red/Purple palm orbs, crossed-finger Domain Expansion sign, full connected torso + legs!)
//   - BlockyMinato & MinatoPovRig (spiky golden hair, white Hokage cloak with red flame hem,
//     3-pronged Flying Raijin kunai, spinning cyan Rasengan, Sage/KCM golden plasma aura, TBB charge,
//     full connected torso + natural vertical-forearm guard!)
import React, { useMemo } from "react";
import * as THREE from "three";
import { flatMat, PAL } from "./Flat";
import { FlyingRaijinKunai, InfinityBarrierFX, PlasmaOrb } from "./AnimePlasmaFX";
import type { V3 } from "../physics/sim";

export type GojoPose =
  | "floatIdle"
  | "infinityFlick"
  | "castBlue"
  | "castRed"
  | "blindfoldOff"
  | "mergePurple"
  | "firePurple"
  | "domainSign"
  | "brace"
  | "knockback"
  | "victory";

export type MinatoPose =
  | "standReady"
  | "kunaiThrow"
  | "rasenganDive"
  | "guidingThunder"
  | "kcmCharge"
  | "tbbCharge"
  | "tbbFire"
  | "brace"
  | "frozenVoid"
  | "kneelAftermath";

const SKIN = "#f2c8a4";
// Gojo Satoru palette
const GOJO_COAT = "#151a26";
const GOJO_COLLAR = "#1e2638";
const GOJO_HAIR = "#eef5ff";
const GOJO_HAIR_HI = "#d6e6ff";
const GOJO_BLINDFOLD = "#0d1017";
const GOJO_EYES = "#63ecff";

// Minato Namikaze palette
const MINATO_CLOAK = "#f4f6fa";
const MINATO_FLAME = "#d93626";
const MINATO_VEST = "#2b4238";
const MINATO_SUIT = "#203354";
const MINATO_HAIR = "#f7cc38";
const MINATO_HAIR_SHADE = "#d9a71c";
const MINATO_KCM = "#ffb41f";
const MINATO_KCM_HI = "#fff08a";

/** Articulated 3rd-person Gojo Satoru (seen from Minato's POV & wide pullback shots). */
export const BlockyGojo: React.FC<{
  position: V3;
  rotation?: V3;
  pose: GojoPose;
  t: number;
  blindfold?: boolean;
  infinityStrength?: number;
  infinityImpactDir?: V3;
  orbScale?: number;
  scale?: number;
}> = ({
  position,
  rotation = [0, 0, 0],
  pose,
  t,
  blindfold = true,
  infinityStrength = 0.75,
  infinityImpactDir,
  orbScale = 1,
  scale = 1.05,
}) => {
  const hover = Math.sin(t * 2.8) * 0.08;
  let torsoPitch = 0;
  let lArmX = 0.12, lArmZ = 0.14;
  let rArmX = 0.12, rArmZ = -0.14;
  let lLegX = -0.08, rLegX = 0.14;

  if (pose === "infinityFlick") {
    rArmX = 1.45; rArmZ = 0.1; lArmX = 0.18;
  } else if (pose === "castBlue") {
    rArmX = 1.55; rArmZ = -0.05; lArmX = 0.25; torsoPitch = -0.06;
  } else if (pose === "castRed") {
    rArmX = 1.62; rArmZ = 0.0; lArmX = -0.18; torsoPitch = -0.1;
  } else if (pose === "blindfoldOff") {
    lArmX = 2.15; lArmZ = 0.35; rArmX = 0.15;
  } else if (pose === "mergePurple") {
    lArmX = 1.45; lArmZ = -0.52; rArmX = 1.45; rArmZ = 0.52;
  } else if (pose === "firePurple") {
    lArmX = 1.58; lArmZ = 0.18; rArmX = 1.58; rArmZ = -0.18; torsoPitch = -0.12;
  } else if (pose === "domainSign") {
    rArmX = 1.85; rArmZ = 0.32; lArmX = 0.12;
  } else if (pose === "brace") {
    // Natural vertical forearms pulled across face/chest
    lArmX = 1.72; lArmZ = 0.55; rArmX = 1.72; rArmZ = -0.55; torsoPitch = -0.16;
  } else if (pose === "knockback") {
    torsoPitch = 0.38; lArmX = 1.1; lArmZ = -0.7; rArmX = 1.1; rArmZ = 0.7; lLegX = -0.4; rLegX = -0.2;
  }

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group position={[0, 0.86 + hover, 0]}>
        {/* LEGS */}
        <group position={[-0.14, 0, 0]} rotation={[lLegX, 0, 0.04]}>
          <mesh position={[0, -0.36, 0]} castShadow material={flatMat(GOJO_COAT)}>
            <boxGeometry args={[0.20, 0.68, 0.21]} />
          </mesh>
          <mesh position={[0, -0.74, -0.03]} castShadow material={flatMat("#0c0f14")}>
            <boxGeometry args={[0.21, 0.14, 0.29]} />
          </mesh>
        </group>
        <group position={[0.14, 0, 0]} rotation={[rLegX, 0, -0.04]}>
          <mesh position={[0, -0.36, 0]} castShadow material={flatMat(GOJO_COAT)}>
            <boxGeometry args={[0.20, 0.68, 0.21]} />
          </mesh>
          <mesh position={[0, -0.74, -0.03]} castShadow material={flatMat("#0c0f14")}>
            <boxGeometry args={[0.21, 0.14, 0.29]} />
          </mesh>
        </group>

        {/* TORSO + HIGH COLLAR + ARMS + HEAD */}
        <group rotation={[torsoPitch, 0, 0]}>
          <mesh position={[0, 0.35, 0]} castShadow material={flatMat(GOJO_COAT)}>
            <boxGeometry args={[0.48, 0.68, 0.25]} />
          </mesh>
          {/* High Jujutsu collar */}
          <mesh position={[0, 0.70, 0.01]} castShadow material={flatMat(GOJO_COLLAR)}>
            <boxGeometry args={[0.36, 0.12, 0.28]} />
          </mesh>
          {/* Silver coat buttons */}
          <mesh position={[0.07, 0.52, -0.13]} material={flatMat("#a5b4fc")}>
            <boxGeometry args={[0.045, 0.045, 0.02]} />
          </mesh>

          {/* LEFT ARM */}
          <group position={[-0.34, 0.60, 0]} rotation={[lArmX, 0, lArmZ]}>
            <mesh position={[0, -0.28, 0]} castShadow material={flatMat(GOJO_COAT)}>
              <boxGeometry args={[0.18, 0.56, 0.18]} />
            </mesh>
            <mesh position={[0, -0.60, 0]} castShadow material={flatMat(SKIN)}>
              <boxGeometry args={[0.15, 0.13, 0.15]} />
            </mesh>
            {pose === "mergePurple" && (
              <PlasmaOrb position={[0, -0.78, -0.08]} radius={0.32 * orbScale} kind="blue" t={t} sparkCount={55} withLight={false} seed="gb3" />
            )}
          </group>

          {/* RIGHT ARM */}
          <group position={[0.34, 0.60, 0]} rotation={[rArmX, 0, rArmZ]}>
            <mesh position={[0, -0.28, 0]} castShadow material={flatMat(GOJO_COAT)}>
              <boxGeometry args={[0.18, 0.56, 0.18]} />
            </mesh>
            <mesh position={[0, -0.60, 0]} castShadow material={flatMat(SKIN)}>
              <boxGeometry args={[0.15, 0.13, 0.15]} />
            </mesh>
            {pose === "castBlue" && (
              <PlasmaOrb position={[0, -0.85, -0.1]} radius={0.38 * orbScale} kind="blue" t={t} sparkCount={70} seed="gcb" />
            )}
            {pose === "castRed" && (
              <PlasmaOrb position={[0, -0.82, -0.1]} radius={0.34 * orbScale} kind="red" t={t} sparkCount={70} seed="gcr" />
            )}
            {pose === "mergePurple" && (
              <PlasmaOrb position={[0, -0.78, -0.08]} radius={0.32 * orbScale} kind="red" t={t} sparkCount={55} withLight={false} seed="gr3" />
            )}
          </group>

          {/* HEAD + SPIKY WHITE HAIR + BLINDFOLD / SIX EYES */}
          <group position={[0, 0.92, 0]}>
            <mesh castShadow material={flatMat(SKIN)}>
              <boxGeometry args={[0.37, 0.37, 0.37]} />
            </mesh>
            {/* Spiky snow-white hair crown */}
            <mesh position={[0, 0.21, 0.02]} castShadow material={flatMat(GOJO_HAIR)}>
              <boxGeometry args={[0.42, 0.18, 0.42]} />
            </mesh>
            {[-0.14, 0, 0.14].map((hx, idx) => (
              <mesh key={idx} position={[hx, 0.34 + (idx === 1 ? 0.04 : 0), -0.02]} rotation={[0.18, 0, hx * -0.8]} castShadow material={flatMat(idx === 1 ? GOJO_HAIR : GOJO_HAIR_HI)}>
                <coneGeometry args={[0.09, 0.22, 4]} />
              </mesh>
            ))}
            <mesh position={[0, 0.05, 0.18]} material={flatMat(GOJO_HAIR_HI)}>
              <boxGeometry args={[0.39, 0.28, 0.08]} />
            </mesh>

            {/* Blindfold OR glowing electric-cyan Six Eyes! */}
            {blindfold ? (
              <mesh position={[0, 0.04, -0.01]} material={flatMat(GOJO_BLINDFOLD)}>
                <boxGeometry args={[0.40, 0.14, 0.40]} />
              </mesh>
            ) : (
              <>
                <mesh position={[-0.085, 0.02, -0.192]}>
                  <boxGeometry args={[0.075, 0.055, 0.018]} />
                  <meshBasicMaterial color={GOJO_EYES} toneMapped={false} />
                </mesh>
                <mesh position={[0.085, 0.02, -0.192]}>
                  <boxGeometry args={[0.075, 0.055, 0.018]} />
                  <meshBasicMaterial color={GOJO_EYES} toneMapped={false} />
                </mesh>
              </>
            )}
          </group>
        </group>

        {/* Subtle Infinity spatial barrier around Gojo */}
        {infinityStrength > 0.02 && (
          <InfinityBarrierFX position={[0, 0.35, 0]} radius={1.32} t={t} strength={infinityStrength} impactDir={infinityImpactDir} />
        )}
      </group>
    </group>
  );
};

/** Articulated 3rd-person Minato Namikaze (seen from Gojo's POV & wide shots) — supports Base, Sage, and KCM! */
export const BlockyMinato: React.FC<{
  position: V3;
  rotation?: V3;
  pose: MinatoPose;
  t: number;
  kcm?: number; // 0 = base, 0..1 = KCM golden plasma cloak overdrive
  sage?: boolean;
  scale?: number;
}> = ({
  position,
  rotation = [0, 0, 0],
  pose,
  t,
  kcm = 0,
  sage = false,
  scale = 1.0,
}) => {
  const breathe = pose === "frozenVoid" ? 0 : Math.sin(t * 3.4) * 0.02;
  const k = Math.max(0, Math.min(1, kcm));
  const isKcm = k > 0.15;

  let torsoPitch = 0;
  let lArmX = 0.2, lArmZ = 0.18;
  let rArmX = 0.4, rArmZ = -0.18;
  let lLegX = -0.1, rLegX = 0.12;
  let yOff = 0.80;

  if (pose === "kunaiThrow") {
    rArmX = 1.65; rArmZ = -0.12; lArmX = 0.9; torsoPitch = -0.12;
  } else if (pose === "rasenganDive") {
    rArmX = 1.75; rArmZ = 0.08; lArmX = -0.45; torsoPitch = -0.35; lLegX = 0.4; rLegX = -0.3;
  } else if (pose === "guidingThunder") {
    lArmX = 1.55; lArmZ = 0.15; rArmX = 1.55; rArmZ = -0.15; torsoPitch = -0.18;
  } else if (pose === "kcmCharge") {
    lArmX = 0.85; lArmZ = -0.55; rArmX = 0.85; rArmZ = 0.55; torsoPitch = 0.12;
  } else if (pose === "tbbCharge" || pose === "tbbFire") {
    lArmX = 1.62; lArmZ = 0.22; rArmX = 1.62; rArmZ = -0.22; torsoPitch = -0.14;
  } else if (pose === "brace") {
    lArmX = 1.72; lArmZ = 0.56; rArmX = 1.72; rArmZ = -0.56; torsoPitch = -0.18;
  } else if (pose === "frozenVoid") {
    rArmX = 1.68; lArmX = 0.65; torsoPitch = -0.14;
  } else if (pose === "kneelAftermath") {
    yOff = 0.46; torsoPitch = -0.28; lLegX = -0.95; rLegX = 0.85; lArmX = 0.4; rArmX = 0.85;
  }

  const cloakCol = isKcm ? MINATO_KCM : MINATO_CLOAK;
  const vestCol = isKcm ? "#f59e0b" : MINATO_VEST;
  const suitCol = isKcm ? "#d97706" : MINATO_SUIT;
  const skinCol = isKcm ? MINATO_KCM_HI : SKIN;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group position={[0, yOff + breathe, 0]}>
        {/* LEGS */}
        <group position={[-0.13, 0, 0]} rotation={[lLegX, 0, 0.04]}>
          <mesh position={[0, -0.34, 0]} castShadow material={flatMat(suitCol)}>
            <boxGeometry args={[0.20, 0.64, 0.20]} />
          </mesh>
          <mesh position={[0, -0.70, -0.02]} castShadow material={flatMat("#1a202c")}>
            <boxGeometry args={[0.21, 0.13, 0.28]} />
          </mesh>
        </group>
        <group position={[0.13, 0, 0]} rotation={[rLegX, 0, -0.04]}>
          <mesh position={[0, -0.34, 0]} castShadow material={flatMat(suitCol)}>
            <boxGeometry args={[0.20, 0.64, 0.20]} />
          </mesh>
          <mesh position={[0, -0.70, -0.02]} castShadow material={flatMat("#1a202c")}>
            <boxGeometry args={[0.21, 0.13, 0.28]} />
          </mesh>
        </group>

        {/* TORSO + HOKAGE FLAME CLOAK + ARMS + HEAD */}
        <group rotation={[torsoPitch, 0, 0]}>
          {/* Inner Jonin flak vest */}
          <mesh position={[0, 0.34, 0]} castShadow material={flatMat(vestCol)}>
            <boxGeometry args={[0.46, 0.62, 0.24]} />
          </mesh>
          {/* Iconic Fourth Hokage white cloak flowing behind & over shoulders! */}
          <mesh position={[0, 0.44, 0.14]} rotation={[0.14 + Math.sin(t * 7) * 0.05, 0, 0]} castShadow material={flatMat(cloakCol)}>
            <boxGeometry args={[0.58, 0.88, 0.08]} />
          </mesh>
          {/* Red flame-tooth hem along bottom of Hokage cloak */}
          <mesh position={[0, 0.02, 0.20]} rotation={[0.14, 0, 0]} material={flatMat(isKcm ? "#1a1400" : MINATO_FLAME)}>
            <boxGeometry args={[0.59, 0.16, 0.09]} />
          </mesh>
          {/* Shoulder cloak mantle */}
          <mesh position={[0, 0.62, 0]} castShadow material={flatMat(cloakCol)}>
            <boxGeometry args={[0.62, 0.14, 0.30]} />
          </mesh>

          {/* LEFT ARM */}
          <group position={[-0.35, 0.56, 0]} rotation={[lArmX, 0, lArmZ]}>
            <mesh position={[0, -0.25, 0]} castShadow material={flatMat(cloakCol)}>
              <boxGeometry args={[0.19, 0.50, 0.19]} />
            </mesh>
            <mesh position={[0, -0.54, 0]} castShadow material={flatMat(skinCol)}>
              <boxGeometry args={[0.15, 0.13, 0.15]} />
            </mesh>
          </group>

          {/* RIGHT ARM + KUNAI OR RASENGAN */}
          <group position={[0.35, 0.56, 0]} rotation={[rArmX, 0, rArmZ]}>
            <mesh position={[0, -0.25, 0]} castShadow material={flatMat(cloakCol)}>
              <boxGeometry args={[0.19, 0.50, 0.19]} />
            </mesh>
            <mesh position={[0, -0.54, 0]} castShadow material={flatMat(skinCol)}>
              <boxGeometry args={[0.15, 0.13, 0.15]} />
            </mesh>
            {(pose === "standReady" || pose === "kunaiThrow" || pose === "frozenVoid") && (
              <FlyingRaijinKunai position={[0, -0.62, -0.14]} rotation={[Math.PI / 2, 0, 0]} scale={1.15} />
            )}
            {pose === "rasenganDive" && (
              <PlasmaOrb position={[0, -0.74, -0.12]} radius={isKcm ? 0.52 : 0.32} kind="rasengan" t={t} sparkCount={65} seed="mras3" />
            )}
          </group>

          {/* HEAD + SPIKY GOLDEN HAIR + KONOHA HEADBAND */}
          <group position={[0, 0.88, 0]}>
            <mesh castShadow material={flatMat(skinCol)}>
              <boxGeometry args={[0.36, 0.36, 0.36]} />
            </mesh>
            {/* Spiky yellow hair crown + twin side bangs framing face */}
            <mesh position={[0, 0.19, 0.02]} castShadow material={flatMat(MINATO_HAIR)}>
              <boxGeometry args={[0.42, 0.16, 0.42]} />
            </mesh>
            {[-0.16, -0.05, 0.06, 0.16].map((hx, idx) => (
              <mesh key={idx} position={[hx, 0.30, 0.02]} rotation={[-0.25, 0, hx * -1.4]} castShadow material={flatMat(idx % 2 ? MINATO_HAIR : MINATO_HAIR_SHADE)}>
                <coneGeometry args={[0.085, 0.22, 4]} />
              </mesh>
            ))}
            {/* Signature long yellow bangs framing cheeks */}
            <mesh position={[-0.19, -0.04, -0.12]} material={flatMat(MINATO_HAIR)}>
              <boxGeometry args={[0.065, 0.32, 0.09]} />
            </mesh>
            <mesh position={[0.19, -0.04, -0.12]} material={flatMat(MINATO_HAIR)}>
              <boxGeometry args={[0.065, 0.32, 0.09]} />
            </mesh>
            {/* Forehead protector band & metal plate */}
            <mesh position={[0, 0.10, -0.01]} material={flatMat("#1d2b44")}>
              <boxGeometry args={[0.38, 0.085, 0.38]} />
            </mesh>
            <mesh position={[0, 0.10, -0.20]} material={flatMat("#cbd5e1")}>
              <boxGeometry args={[0.20, 0.075, 0.025]} />
            </mesh>
            {/* Eyes (blue / orange Sage / glowing golden KCM) */}
            <mesh position={[-0.08, 0.0, -0.186]}>
              <boxGeometry args={[0.065, 0.048, 0.018]} />
              <meshBasicMaterial color={isKcm ? "#ff4500" : sage ? "#ff7b00" : "#38bdf8"} toneMapped={false} />
            </mesh>
            <mesh position={[0.08, 0.0, -0.186]}>
              <boxGeometry args={[0.065, 0.048, 0.018]} />
              <meshBasicMaterial color={isKcm ? "#ff4500" : sage ? "#ff7b00" : "#38bdf8"} toneMapped={false} />
            </mesh>
          </group>

          {/* KCM GOLDEN PLASMA MANTLE & FLARING CHAKRA TAILS */}
          {isKcm && (
            <group>
              <pointLight color="#ffb71c" intensity={14 * k} distance={18} decay={1.6} />
              <mesh position={[0, 0.35, 0]} scale={[1.15, 1.35, 1.15]}>
                <icosahedronGeometry args={[0.82, 1]} />
                <meshBasicMaterial color="#ffb71c" transparent opacity={0.28 * k} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} />
              </mesh>
              {[-1, 0, 1].map((ti) => (
                <mesh
                  key={ti}
                  position={[ti * 0.42, 0.35 + Math.abs(ti) * 0.2, 0.72]}
                  rotation={[0.75 + Math.sin(t * 9 + ti) * 0.18, ti * 0.42, 0]}
                >
                  <coneGeometry args={[0.16, 1.65 * k, 5]} />
                  <meshBasicMaterial color={ti === 0 ? "#fff08a" : "#ff9e1b"} transparent opacity={0.62 * k} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} />
                </mesh>
              ))}
            </group>
          )}
        </group>
      </group>
    </group>
  );
};

// ============================================================================
// FIRST-PERSON POV RIGS (FULL CONNECTED CHEST/TORSO + ARMS + LEGS, ZERO FLOATING LIMBS!)
// ============================================================================

function useCameraBasis(camPos: V3, camLook: V3) {
  return useMemo(() => {
    const eye = new THREE.Vector3(...camPos);
    const tgt = new THREE.Vector3(...camLook);
    const m = new THREE.Matrix4().lookAt(eye, tgt, new THREE.Vector3(0, 1, 0));
    const q = new THREE.Quaternion().setFromRotationMatrix(m);
    const e = new THREE.Euler().setFromQuaternion(q, "YXZ");
    return { pos: camPos, rot: [e.x, e.y, e.z] as V3 };
  }, [camPos[0], camPos[1], camPos[2], camLook[0], camLook[1], camLook[2]]);
}

export type GojoPovAction =
  | "idle"
  | "flickKunai"
  | "castBlue"
  | "castRed"
  | "removeBlindfold"
  | "mergePurple"
  | "firePurple"
  | "domainSign"
  | "brace"
  | "palmTouch";

/** First-person POV body & hands for Gojo Satoru (with connected dark chest/torso + live palm plasma orbs!). */
export const GojoPovRig: React.FC<{
  camPos: V3;
  camLook: V3;
  action: GojoPovAction;
  t: number;
  orbProgress?: number; // 0..1 animation progress for merging Blue+Red or expanding orb
  sixEyesGlow?: number; // 0..1 cyan peripheral glow once blindfold is off
}> = ({ camPos, camLook, action, t, orbProgress = 1, sixEyesGlow = 0 }) => {
  const mat = useCameraBasis(camPos, camLook);
  const bob = Math.sin(t * 2.8) * 0.012;
  const mergeGap = action === "mergePurple" ? 0.34 * (1 - Math.min(1, orbProgress)) + 0.05 : 0.36;

  return (
    <group position={mat.pos} rotation={mat.rot}>
      {/* CONNECTED FULL-BODY DARK JUJUTSU CHEST/TORSO + LOWER LEGS (visible when glancing down / floating!) */}
      <group position={[0, -0.84 + bob, -0.18]} rotation={[0.14, 0, 0]}>
        <mesh material={flatMat(GOJO_COAT)}>
          <boxGeometry args={[0.52, 0.50, 0.22]} />
        </mesh>
        <mesh position={[0, 0.24, -0.02]} material={flatMat(GOJO_COLLAR)}>
          <boxGeometry args={[0.36, 0.08, 0.24]} />
        </mesh>
        {/* Connected legs below torso */}
        <mesh position={[-0.14, -0.50, -0.06]} rotation={[-0.25, 0, 0.04]} material={flatMat(GOJO_COAT)}>
          <boxGeometry args={[0.18, 0.54, 0.19]} />
        </mesh>
        <mesh position={[0.14, -0.50, -0.06]} rotation={[-0.18, 0, -0.04]} material={flatMat(GOJO_COAT)}>
          <boxGeometry args={[0.18, 0.54, 0.19]} />
        </mesh>
      </group>

      {/* IDLE / CASUAL FLOATING HANDS */}
      {action === "idle" && (
        <>
          <group position={[-0.44, -0.38 + bob, -0.68]} rotation={[-0.12, 0.26, -0.1]} scale={0.72}>
            <mesh position={[0, 0, 0.22]} material={flatMat(GOJO_COAT)}><boxGeometry args={[0.15, 0.15, 0.44]} /></mesh>
            <mesh position={[0, 0, -0.08]} material={flatMat(SKIN)}><boxGeometry args={[0.12, 0.11, 0.14]} /></mesh>
          </group>
          <group position={[0.44, -0.38 - bob, -0.68]} rotation={[-0.12, -0.26, 0.1]} scale={0.72}>
            <mesh position={[0, 0, 0.22]} material={flatMat(GOJO_COAT)}><boxGeometry args={[0.15, 0.15, 0.44]} /></mesh>
            <mesh position={[0, 0, -0.08]} material={flatMat(SKIN)}><boxGeometry args={[0.12, 0.11, 0.14]} /></mesh>
          </group>
        </>
      )}

      {/* FLICK KUNAI / CAST BLUE / CAST RED (Right hand extended forward in POV!) */}
      {(action === "flickKunai" || action === "castBlue" || action === "castRed" || action === "palmTouch") && (
        <group position={[0.30, -0.28 + bob, -0.78]} rotation={[-0.08, -0.22, 0.08]} scale={0.72}>
          <mesh position={[0, 0, 0.30]} material={flatMat(GOJO_COAT)}><boxGeometry args={[0.16, 0.16, 0.56]} /></mesh>
          <mesh position={[0, 0, -0.06]} material={flatMat(SKIN)}><boxGeometry args={[0.13, 0.12, 0.16]} /></mesh>
          {/* Extended index + middle fingers */}
          <mesh position={[0.02, 0.02, -0.19]} material={flatMat(SKIN)}><boxGeometry args={[0.055, 0.045, 0.13]} /></mesh>
          {action === "castBlue" && (
            <PlasmaOrb position={[0.02, 0.02, -0.34]} radius={0.13 * orbProgress} kind="blue" t={t} sparkCount={55} withLight={false} seed="gpB" />
          )}
          {action === "castRed" && (
            <PlasmaOrb position={[0.02, 0.02, -0.34]} radius={0.11 * orbProgress} kind="red" t={t} sparkCount={55} withLight={false} seed="gpR" />
          )}
          {action === "palmTouch" && (
            <PlasmaOrb position={[0, 0, -0.26]} radius={0.10} kind="blue" t={t} intensity={0.65} sparkCount={35} withLight={false} seed="gpT" />
          )}
        </group>
      )}

      {/* REMOVE BLINDFOLD (Left hand sweeping across top of POV pulling black cloth up!) */}
      {action === "removeBlindfold" && (
        <group position={[-0.22, 0.08 + orbProgress * 0.24, -0.74]} rotation={[0.25, 0.48, -0.35]} scale={0.72}>
          <mesh position={[0, 0, 0.26]} material={flatMat(GOJO_COAT)}><boxGeometry args={[0.15, 0.15, 0.48]} /></mesh>
          <mesh position={[0, 0, -0.04]} material={flatMat(SKIN)}><boxGeometry args={[0.13, 0.11, 0.14]} /></mesh>
          {/* Pulled-up black blindfold cloth strip */}
          <mesh position={[0.14, 0.02, -0.08]} rotation={[0, 0, -0.18]} material={flatMat(GOJO_BLINDFOLD)}>
            <boxGeometry args={[0.58, 0.12, 0.03]} />
          </mesh>
        </group>
      )}

      {/* MERGE / FIRE HOLLOW PURPLE (Left hand Blue + Right hand Red colliding into Violet!) */}
      {(action === "mergePurple" || action === "firePurple") && (
        <group position={[0, -0.26 + bob, -0.82]} scale={0.74}>
          <group position={[-mergeGap, 0, 0]} rotation={[-0.08, 0.24, -0.1]}>
            <mesh position={[0, 0, 0.30]} material={flatMat(GOJO_COAT)}><boxGeometry args={[0.15, 0.15, 0.56]} /></mesh>
            <mesh position={[0, 0, -0.05]} material={flatMat(SKIN)}><boxGeometry args={[0.13, 0.12, 0.15]} /></mesh>
          </group>
          <group position={[mergeGap, 0, 0]} rotation={[-0.08, -0.24, 0.1]}>
            <mesh position={[0, 0, 0.30]} material={flatMat(GOJO_COAT)}><boxGeometry args={[0.15, 0.15, 0.56]} /></mesh>
            <mesh position={[0, 0, -0.05]} material={flatMat(SKIN)}><boxGeometry args={[0.13, 0.12, 0.15]} /></mesh>
          </group>
          {action === "mergePurple" && orbProgress < 0.82 && (
            <>
              <PlasmaOrb position={[-mergeGap, 0.04, -0.28]} radius={0.12} kind="blue" t={t} sparkCount={45} withLight={false} seed="mpB" />
              <PlasmaOrb position={[mergeGap, 0.04, -0.28]} radius={0.12} kind="red" t={t} sparkCount={45} withLight={false} seed="mpR" />
            </>
          )}
          {(action === "firePurple" || orbProgress >= 0.72) && (
            <PlasmaOrb
              position={[0, 0.04, -0.36]}
              radius={action === "firePurple" ? 0.20 : 0.16 * ((orbProgress - 0.72) / 0.28)}
              kind="purple"
              t={t}
              sparkCount={90}
              withLightning
              withLight={false}
              seed="mpP"
            />
          )}
        </group>
      )}

      {/* DOMAIN EXPANSION: UNLIMITED VOID — ICONIC CROSSED FINGERS IN CENTER FOREGROUND! */}
      {action === "domainSign" && (
        <group position={[0.18, -0.18 + bob, -0.72]} rotation={[0.25, -0.18, 0.12]} scale={0.78}>
          <mesh position={[0.04, -0.24, 0.18]} rotation={[0.85, 0, 0]} material={flatMat(GOJO_COAT)}>
            <boxGeometry args={[0.15, 0.15, 0.46]} />
          </mesh>
          {/* Palm */}
          <mesh position={[0, 0, 0]} material={flatMat(SKIN)}>
            <boxGeometry args={[0.12, 0.14, 0.08]} />
          </mesh>
          {/* Index finger straight up */}
          <mesh position={[-0.02, 0.15, 0]} material={flatMat(SKIN)}>
            <boxGeometry args={[0.036, 0.17, 0.036]} />
          </mesh>
          {/* Middle finger crossed cleanly over index finger! */}
          <mesh position={[0.005, 0.14, -0.026]} rotation={[0, 0, 0.34]} material={flatMat(SKIN)}>
            <boxGeometry args={[0.036, 0.17, 0.036]} />
          </mesh>
          {/* Curled ring/pinky fingers */}
          <mesh position={[0.04, 0.03, -0.03]} material={flatMat(SKIN)}>
            <boxGeometry args={[0.055, 0.07, 0.055]} />
          </mesh>
        </group>
      )}

      {/* NATURAL VERTICAL-FOREARM DEFENSIVE GUARD (across chest/face, NEVER pointing straight forward!) */}
      {action === "brace" && (
        <group position={[0, -0.22 + bob, -0.72]} scale={0.74}>
          <group position={[-0.24, 0, 0]} rotation={[0.22, 0.32, -0.35]}>
            <mesh position={[0, -0.18, 0.10]} material={flatMat(GOJO_COAT)}><boxGeometry args={[0.15, 0.42, 0.15]} /></mesh>
            <mesh position={[0, 0.08, 0.06]} material={flatMat(SKIN)}><boxGeometry args={[0.13, 0.12, 0.13]} /></mesh>
          </group>
          <group position={[0.24, -0.02, 0.04]} rotation={[0.24, -0.32, 0.35]}>
            <mesh position={[0, -0.18, 0.10]} material={flatMat(GOJO_COAT)}><boxGeometry args={[0.15, 0.42, 0.15]} /></mesh>
            <mesh position={[0, 0.08, 0.06]} material={flatMat(SKIN)}><boxGeometry args={[0.13, 0.12, 0.13]} /></mesh>
          </group>
        </group>
      )}
    </group>
  );
};

export type MinatoPovAction =
  | "gripKunai"
  | "fanKunai"
  | "rasengan"
  | "guidingThunder"
  | "kcmIgnite"
  | "chargeTBB"
  | "brace"
  | "frozenVoid"
  | "kneel";

/** First-person POV body & hands for Minato Namikaze (connected white Hokage cloak chest + kunai/Rasengan/KCM!). */
export const MinatoPovRig: React.FC<{
  camPos: V3;
  camLook: V3;
  action: MinatoPovAction;
  t: number;
  kcm?: number;
  orbProgress?: number;
}> = ({ camPos, camLook, action, t, kcm = 0, orbProgress = 1 }) => {
  const mat = useCameraBasis(camPos, camLook);
  const bob = action === "frozenVoid" ? 0 : Math.sin(t * 3.4) * 0.014;
  const k = Math.max(0, Math.min(1, kcm));
  const isKcm = k > 0.15;

  const sleeveCol = isKcm ? MINATO_KCM : MINATO_CLOAK;
  const trimCol = isKcm ? "#1a1200" : MINATO_FLAME;
  const handCol = isKcm ? MINATO_KCM_HI : SKIN;
  const vestCol = isKcm ? "#f59e0b" : MINATO_VEST;

  return (
    <group position={mat.pos} rotation={mat.rot}>
      {/* CONNECTED FULL-BODY TORSO + JONIN VEST + LEGS (visible when glancing down / airborne!) */}
      <group position={[0, -0.84 + bob, -0.18]} rotation={[0.14, 0, 0]}>
        <mesh material={flatMat(vestCol)}>
          <boxGeometry args={[0.50, 0.48, 0.22]} />
        </mesh>
        <mesh position={[-0.22, 0.04, -0.02]} material={flatMat(sleeveCol)}>
          <boxGeometry args={[0.13, 0.44, 0.24]} />
        </mesh>
        <mesh position={[0.22, 0.04, -0.02]} material={flatMat(sleeveCol)}>
          <boxGeometry args={[0.13, 0.44, 0.24]} />
        </mesh>
        <mesh position={[-0.14, -0.48, -0.06]} rotation={[-0.22, 0, 0.04]} material={flatMat(isKcm ? "#d97706" : MINATO_SUIT)}>
          <boxGeometry args={[0.18, 0.52, 0.18]} />
        </mesh>
        <mesh position={[0.14, -0.48, -0.06]} rotation={[-0.18, 0, -0.04]} material={flatMat(isKcm ? "#d97706" : MINATO_SUIT)}>
          <boxGeometry args={[0.18, 0.52, 0.18]} />
        </mesh>
      </group>

      {/* GRIP KUNAI / FAN KUNAI / FROZEN VOID */}
      {(action === "gripKunai" || action === "fanKunai" || action === "frozenVoid") && (
        <>
          <group position={[0.38, -0.32 + bob, -0.80]} rotation={[-0.10, -0.28, 0.14]} scale={0.70}>
            <mesh position={[0, 0, 0.26]} material={flatMat(sleeveCol)}><boxGeometry args={[0.16, 0.16, 0.48]} /></mesh>
            <mesh position={[0, 0, 0.04]} material={flatMat(trimCol)}><boxGeometry args={[0.17, 0.17, 0.07]} /></mesh>
            <mesh position={[0, 0, -0.06]} material={flatMat(handCol)}><boxGeometry args={[0.13, 0.12, 0.14]} /></mesh>
            <FlyingRaijinKunai position={[0, 0.02, -0.24]} rotation={[0.12, 0.15, 0]} scale={0.95} />
          </group>
          {action === "fanKunai" && (
            <group position={[-0.38, -0.30 - bob, -0.80]} rotation={[-0.10, 0.28, -0.16]} scale={0.70}>
              <mesh position={[0, 0, 0.26]} material={flatMat(sleeveCol)}><boxGeometry args={[0.16, 0.16, 0.48]} /></mesh>
              <mesh position={[0, 0, 0.04]} material={flatMat(trimCol)}><boxGeometry args={[0.17, 0.17, 0.07]} /></mesh>
              <mesh position={[0, 0, -0.06]} material={flatMat(handCol)}><boxGeometry args={[0.13, 0.12, 0.14]} /></mesh>
              <FlyingRaijinKunai position={[-0.04, 0.02, -0.24]} rotation={[0.1, -0.25, 0.15]} scale={0.90} />
              <FlyingRaijinKunai position={[0.05, 0.03, -0.24]} rotation={[0.1, 0.05, -0.1]} scale={0.90} />
            </group>
          )}
        </>
      )}

      {/* RASENGAN / ODAMA RASENGAN IN RIGHT PALM */}
      {action === "rasengan" && (
        <group position={[0.32, -0.28 + bob, -0.82]} rotation={[-0.12, -0.22, 0.1]} scale={0.72}>
          <mesh position={[0, 0, 0.28]} material={flatMat(sleeveCol)}><boxGeometry args={[0.16, 0.16, 0.50]} /></mesh>
          <mesh position={[0, 0, 0.05]} material={flatMat(trimCol)}><boxGeometry args={[0.17, 0.17, 0.07]} /></mesh>
          <mesh position={[0, 0, -0.06]} material={flatMat(handCol)}><boxGeometry args={[0.13, 0.12, 0.15]} /></mesh>
          <PlasmaOrb position={[0, 0.04, -0.26]} radius={(isKcm ? 0.17 : 0.13) * orbProgress} kind="rasengan" t={t} sparkCount={65} withLight={false} seed="mpRas" />
        </group>
      )}

      {/* GUIDING THUNDER / KCM IGNITE / CHARGE TAILED BEAST BOMB (Both hands in foreground!) */}
      {(action === "guidingThunder" || action === "kcmIgnite" || action === "chargeTBB") && (
        <group position={[0, -0.28 + bob, -0.82]} scale={0.72}>
          <group position={[-0.28, 0, 0]} rotation={[-0.12, 0.28, -0.14]}>
            <mesh position={[0, 0, 0.28]} material={flatMat(sleeveCol)}><boxGeometry args={[0.16, 0.16, 0.50]} /></mesh>
            <mesh position={[0, 0, 0.05]} material={flatMat(trimCol)}><boxGeometry args={[0.17, 0.17, 0.07]} /></mesh>
            <mesh position={[0, 0, -0.06]} material={flatMat(handCol)}><boxGeometry args={[0.13, 0.12, 0.15]} /></mesh>
          </group>
          <group position={[0.28, 0, 0]} rotation={[-0.12, -0.28, 0.14]}>
            <mesh position={[0, 0, 0.28]} material={flatMat(sleeveCol)}><boxGeometry args={[0.16, 0.16, 0.50]} /></mesh>
            <mesh position={[0, 0, 0.05]} material={flatMat(trimCol)}><boxGeometry args={[0.17, 0.17, 0.07]} /></mesh>
            <mesh position={[0, 0, -0.06]} material={flatMat(handCol)}><boxGeometry args={[0.13, 0.12, 0.15]} /></mesh>
          </group>
          {action === "kcmIgnite" && (
            <PlasmaOrb position={[0, 0.02, -0.24]} radius={0.18 * orbProgress} kind="gold" t={t} sparkCount={75} withLight={false} seed="mpKcm" />
          )}
          {action === "chargeTBB" && (
            <PlasmaOrb position={[0, 0.04, -0.34]} radius={0.18 * orbProgress} kind="tbb" t={t} sparkCount={85} withLightning withLight={false} seed="mpTbb" />
          )}
        </group>
      )}

      {/* NATURAL VERTICAL-FOREARM DEFENSIVE GUARD (across chest/face!) */}
      {action === "brace" && (
        <group position={[0, -0.22 + bob, -0.72]} scale={0.74}>
          <group position={[-0.24, 0, 0]} rotation={[0.22, 0.34, -0.38]}>
            <mesh position={[0, -0.18, 0.10]} material={flatMat(sleeveCol)}><boxGeometry args={[0.15, 0.42, 0.15]} /></mesh>
            <mesh position={[0, 0.08, 0.06]} material={flatMat(handCol)}><boxGeometry args={[0.13, 0.12, 0.13]} /></mesh>
          </group>
          <group position={[0.24, -0.02, 0.04]} rotation={[0.24, -0.34, 0.38]}>
            <mesh position={[0, -0.18, 0.10]} material={flatMat(sleeveCol)}><boxGeometry args={[0.15, 0.42, 0.15]} /></mesh>
            <mesh position={[0, 0.08, 0.06]} material={flatMat(handCol)}><boxGeometry args={[0.13, 0.12, 0.13]} /></mesh>
          </group>
        </group>
      )}

      {/* KNEEL AFTERMATH (left hand braced downward on cracked street) */}
      {action === "kneel" && (
        <group position={[-0.32, -0.36 + bob, -0.74]} rotation={[0.45, 0.25, -0.15]} scale={0.72}>
          <mesh position={[0, 0, 0.24]} material={flatMat(sleeveCol)}><boxGeometry args={[0.15, 0.15, 0.46]} /></mesh>
          <mesh position={[0, 0, -0.05]} material={flatMat(handCol)}><boxGeometry args={[0.13, 0.12, 0.14]} /></mesh>
        </group>
      )}
    </group>
  );
};
