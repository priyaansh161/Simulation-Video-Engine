// MINECRAFT-STYLE BLOCKY POV FRED (Engine v4.5 · Awkward Scale protagonist):
// Zero textures, pure faceted flatMat boxes matching three/Flat.tsx PAL.
// Includes blocky wristwatch (visible in POV reach/brace!) + low-poly baseball cap.
import React, { useMemo } from "react";
import { flatMat, PAL } from "./Flat";
import type { V3 } from "../physics/sim";

export type FredPose = "idle" | "lookDown" | "reach" | "brace" | "float";

export type BlockyFredProps = {
  pose?: FredPose;
  t: number;
  pull?: number;
  tidalStretch?: number;
  showHead?: boolean;
  position?: V3;
  rotation?: V3;
  scale?: number;
};

const SKIN = "#f2c29b";
const SHIRT = "#2898c8";
const SLEEVE = "#1f7ea8";
const PANTS = "#2e4875";
const BOOT = "#3d4756";
const SOLE = "#eef2f6";
const HAIR = "#3a2a20";
const CAP_MAIN = "#1c3b6e";
const CAP_BRIM = "#2898c8";
const WATCH_BAND = "#1f2630";

export const BlockyFred: React.FC<BlockyFredProps> = ({
  pose = "idle",
  t,
  pull = 0,
  tidalStretch = 0,
  showHead = false,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => {
  const breathe = Math.sin(t * 2.4) * 0.014;
  const tremor = pull > 0.15 ? Math.sin(t * 28) * 0.012 * Math.min(1, pull) : 0;
  const stretchY = 1 + Math.min(0.28, tidalStretch * 0.25);
  const squeezeXZ = 1 / Math.sqrt(stretchY);

  let torsoPitch = -pull * 0.22;
  let lLegX = 0, rLegX = 0;
  let lArmX = 0.08, lArmZ = 0.08;
  let rArmX = 0.08, rArmZ = -0.08;

  if (pose === "lookDown") {
    torsoPitch = -0.08 - pull * 0.15;
    lLegX = 0.06;
    rLegX = -0.05;
    lArmX = 0.35;
    rArmX = 0.42;
  } else if (pose === "reach") {
    // Right forearm reaches forward & inward into lower-right POV showing cyan sleeve + wristwatch + hand!
    torsoPitch = -0.04 - pull * 0.12;
    rArmX = 1.68 + Math.sin(t * 3.6) * 0.04 + pull * 0.08;
    rArmZ = 0.34;
    lArmX = 0.42 + pull * 0.18;
    lArmZ = 0.12;
  } else if (pose === "brace") {
    // Both forearms lifted & angled INWARD to shield chest/face during near-misses & high G!
    torsoPitch = -0.16 - pull * 0.2;
    lArmX = 1.65 + tremor * 2.2;
    lArmZ = 0.48;
    rArmX = 1.72 - tremor * 2.2;
    rArmZ = -0.48;
    lLegX = -0.18;
    rLegX = 0.22;
  } else if (pose === "float") {
    torsoPitch = 0.12 + Math.sin(t * 1.9) * 0.06;
    lLegX = -0.25 + Math.sin(t * 4.2) * 0.22;
    rLegX = -0.18 + Math.cos(t * 3.8) * 0.22;
    lArmX = 1.05 + Math.sin(t * 3.4) * 0.14;
    lArmZ = -0.32;
    rArmX = 1.15 + Math.cos(t * 3.1) * 0.14;
    rArmZ = 0.32;
  }

  return (
    <group position={position} rotation={rotation} scale={[scale * squeezeXZ, scale * stretchY, scale * squeezeXZ]}>
      <group position={[tremor * 0.4, 0.78 + breathe, 0]}>
        {/* LEFT LEG */}
        <group position={[-0.13, 0, 0]} rotation={[lLegX, 0, 0.03]}>
          <mesh position={[0, -0.32, 0]} castShadow receiveShadow material={flatMat(PANTS)}>
            <boxGeometry args={[0.21, 0.62, 0.22]} />
          </mesh>
          <mesh position={[0, -0.68, -0.03]} castShadow receiveShadow material={flatMat(BOOT)}>
            <boxGeometry args={[0.22, 0.14, 0.30]} />
          </mesh>
          <mesh position={[0, -0.76, -0.03]} castShadow receiveShadow material={flatMat(SOLE)}>
            <boxGeometry args={[0.23, 0.04, 0.31]} />
          </mesh>
        </group>

        {/* RIGHT LEG */}
        <group position={[0.13, 0, 0]} rotation={[rLegX, 0, -0.03]}>
          <mesh position={[0, -0.32, 0]} castShadow receiveShadow material={flatMat(PANTS)}>
            <boxGeometry args={[0.21, 0.62, 0.22]} />
          </mesh>
          <mesh position={[0, -0.68, -0.03]} castShadow receiveShadow material={flatMat(BOOT)}>
            <boxGeometry args={[0.22, 0.14, 0.30]} />
          </mesh>
          <mesh position={[0, -0.76, -0.03]} castShadow receiveShadow material={flatMat(SOLE)}>
            <boxGeometry args={[0.23, 0.04, 0.31]} />
          </mesh>
        </group>

        {/* TORSO + ARMS + WATCH + CAP */}
        <group rotation={[torsoPitch, 0, 0]}>
          <mesh position={[0, 0.32, 0]} castShadow receiveShadow material={flatMat(SHIRT)}>
            <boxGeometry args={[0.48, 0.62, 0.25]} />
          </mesh>
          <mesh position={[0, 0.61, -0.01]} material={flatMat(PAL.white)}>
            <boxGeometry args={[0.24, 0.05, 0.26]} />
          </mesh>

          {/* LEFT ARM (with Minecraft-style wristwatch!) */}
          <group position={[-0.34, 0.56, 0]} rotation={[lArmX, 0, lArmZ]}>
            <mesh position={[0, -0.10, 0]} castShadow receiveShadow material={flatMat(SLEEVE)}>
              <boxGeometry args={[0.19, 0.22, 0.20]} />
            </mesh>
            <mesh position={[0, -0.38, 0]} castShadow receiveShadow material={flatMat(SKIN)}>
              <boxGeometry args={[0.17, 0.36, 0.17]} />
            </mesh>
            {/* Blocky wristwatch strap + glowing cyan digital face */}
            <mesh position={[0, -0.49, 0]} castShadow material={flatMat(WATCH_BAND)}>
              <boxGeometry args={[0.195, 0.065, 0.195]} />
            </mesh>
            <mesh position={[0, -0.49, -0.102]}>
              <boxGeometry args={[0.095, 0.055, 0.018]} />
              <meshBasicMaterial color="#7fe9ff" toneMapped={false} />
            </mesh>
            <mesh position={[0, -0.59, -0.02]} castShadow receiveShadow material={flatMat(SKIN)}>
              <boxGeometry args={[0.16, 0.10, 0.19]} />
            </mesh>
          </group>

          {/* RIGHT ARM (with matching blocky smart-band so POV reach shows accessory!) */}
          <group position={[0.34, 0.56, 0]} rotation={[rArmX, 0, rArmZ]}>
            <mesh position={[0, -0.10, 0]} castShadow receiveShadow material={flatMat(SLEEVE)}>
              <boxGeometry args={[0.19, 0.22, 0.20]} />
            </mesh>
            <mesh position={[0, -0.38, 0]} castShadow receiveShadow material={flatMat(SKIN)}>
              <boxGeometry args={[0.17, 0.36, 0.17]} />
            </mesh>
            {/* Blocky wristwatch strap + glowing cyan dial */}
            <mesh position={[0, -0.49, 0]} castShadow material={flatMat(WATCH_BAND)}>
              <boxGeometry args={[0.195, 0.065, 0.195]} />
            </mesh>
            <mesh position={[0, -0.49, 0.102]}>
              <boxGeometry args={[0.095, 0.055, 0.018]} />
              <meshBasicMaterial color="#7fe9ff" toneMapped={false} />
            </mesh>
            <mesh position={[0, -0.59, -0.02]} castShadow receiveShadow material={flatMat(SKIN)}>
              <boxGeometry args={[0.16, 0.10, 0.19]} />
            </mesh>
          </group>

          {/* HEAD + BASEBALL CAP (3rd-person showcase/overview) */}
          {showHead && (
            <group position={[0, 0.84, 0]}>
              <mesh castShadow receiveShadow material={flatMat(SKIN)}>
                <boxGeometry args={[0.38, 0.38, 0.38]} />
              </mesh>
              <mesh position={[0, 0.03, 0.17]} material={flatMat(HAIR)}>
                <boxGeometry args={[0.39, 0.24, 0.08]} />
              </mesh>
              {/* Flat low-poly baseball cap (crown + cyan front visor brim + button) */}
              <mesh position={[0, 0.17, 0.0]} castShadow material={flatMat(CAP_MAIN)}>
                <boxGeometry args={[0.42, 0.14, 0.42]} />
              </mesh>
              <mesh position={[0, 0.11, -0.25]} castShadow material={flatMat(CAP_BRIM)}>
                <boxGeometry args={[0.40, 0.045, 0.22]} />
              </mesh>
              <mesh position={[0, 0.25, 0]} material={flatMat(CAP_BRIM)}>
                <boxGeometry args={[0.07, 0.03, 0.07]} />
              </mesh>
              {/* Flat pixel eyes facing -Z */}
              <mesh position={[-0.08, 0.01, -0.195]} material={flatMat(PAL.black)}>
                <boxGeometry args={[0.055, 0.055, 0.02]} />
              </mesh>
              <mesh position={[0.08, 0.01, -0.195]} material={flatMat(PAL.black)}>
                <boxGeometry args={[0.055, 0.055, 0.02]} />
              </mesh>
            </group>
          )}
        </group>
      </group>
    </group>
  );
};

export const PovFredRig: React.FC<{
  camPos: V3;
  camLook: V3;
  pose: FredPose;
  t: number;
  pull?: number;
  tidalStretch?: number;
}> = ({ camPos, camLook, pose, t, pull = 0, tidalStretch = 0 }) => {
  const { pos, yaw } = useMemo(() => {
    const dx = camLook[0] - camPos[0];
    const dz = camLook[2] - camPos[2];
    const yw = Math.atan2(-dx, -dz);
    const fwdX = -Math.sin(yw);
    const fwdZ = -Math.cos(yw);
    return {
      pos: [camPos[0] - fwdX * 0.14, camPos[1] - 1.62, camPos[2] - fwdZ * 0.14] as V3,
      yaw: yw,
    };
  }, [camPos[0], camPos[1], camPos[2], camLook[0], camLook[2]]);

  return (
    <BlockyFred
      pose={pose}
      t={t}
      pull={pull}
      tidalStretch={tidalStretch}
      showHead={false}
      position={pos}
      rotation={[0, yaw, 0]}
    />
  );
};
