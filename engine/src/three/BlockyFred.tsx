// MINECRAFT-STYLE BLOCKY POV FRED (Engine v4.5 · Awkward Scale protagonist):
// Zero textures, pure faceted flatMat boxes matching three/Flat.tsx PAL.
// Includes blocky wristwatch (visible in POV reach/brace!) + low-poly baseball cap.
import React, { useMemo } from "react";
import * as THREE from "three";
import { flatMat, PAL } from "./Flat";
import type { V3 } from "../physics/sim";

export type FredPose = "idle" | "lookDown" | "checkWatch" | "reach" | "brace" | "float";

export type BlockyFredProps = {
  pose?: FredPose;
  t: number;
  pull?: number;
  tidalStretch?: number;
  showHead?: boolean;
  position?: V3;
  rotation?: V3;
  scale?: number;
  /** Walk cycle phase in radians (legs + arms swing); omit when standing. */
  walkPhase?: number;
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
  walkPhase,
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
  if (walkPhase !== undefined) {
    const sw = Math.sin(walkPhase) * 0.45;
    lLegX += sw; rLegX -= sw;
    if (pose === "idle") { lArmX -= sw * 0.6; rArmX += sw * 0.6; }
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
}> = ({ camPos, camLook, pose, t, pull = 0 }) => {
  // True camera-space basis (right, up, forward) so Fred's hands, glowing watch, defensive brace arms,
  // and dangling ascent boots ALWAYS sit cleanly in the exact first-person POV foreground!
  const mat = useMemo(() => {
    const eye = new THREE.Vector3(...camPos);
    const tgt = new THREE.Vector3(...camLook);
    const m = new THREE.Matrix4().lookAt(eye, tgt, new THREE.Vector3(0, 1, 0));
    const q = new THREE.Quaternion().setFromRotationMatrix(m);
    const e = new THREE.Euler().setFromQuaternion(q, "YXZ");
    return { pos: camPos, rot: [e.x, e.y, e.z] as V3 };
  }, [camPos[0], camPos[1], camPos[2], camLook[0], camLook[1], camLook[2]]);

  const bob = Math.sin(t * 2.6) * 0.014;
  const tremor = Math.sin(t * 36) * 0.012 * Math.min(1, pull);

  const showLeftWatch = pose === "checkWatch";
  const showRightReach = pose === "reach";
  const showBrace = pose === "brace";
  const showFeet = pose === "float" || pose === "lookDown";

  return (
    <group position={mat.pos} rotation={mat.rot}>
      {/* LEFT ARM + GLOWING WRISTWATCH (clean Minecraft-style POV arm + watch in lower-left!) */}
      {showLeftWatch && (
        <group position={[-0.36 + tremor, -0.34 + bob, -0.82]} rotation={[-0.12, 0.72, -0.18]} scale={0.72}>
          {/* Cyan sleeve cuff */}
          <mesh position={[0, 0, 0.28]} material={flatMat(SLEEVE)}>
            <boxGeometry args={[0.16, 0.16, 0.26]} />
          </mesh>
          {/* Peach forearm */}
          <mesh position={[0, 0, -0.02]} material={flatMat(SKIN)}>
            <boxGeometry args={[0.14, 0.14, 0.36]} />
          </mesh>
          {/* Wristwatch strap + glowing cyan digital face angled cleanly toward Fred's eyes */}
          <mesh position={[0, 0, -0.10]} material={flatMat(WATCH_BAND)}>
            <boxGeometry args={[0.16, 0.16, 0.085]} />
          </mesh>
          <mesh position={[0.084, 0.015, -0.10]}>
            <boxGeometry args={[0.016, 0.085, 0.068]} />
            <meshBasicMaterial color="#7fe9ff" toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.084, -0.10]}>
            <boxGeometry args={[0.085, 0.016, 0.068]} />
            <meshBasicMaterial color="#7fe9ff" toneMapped={false} />
          </mesh>
          {/* Blocky hand + thumb */}
          <mesh position={[0, 0, -0.26]} material={flatMat(SKIN)}>
            <boxGeometry args={[0.135, 0.125, 0.14]} />
          </mesh>
          <mesh position={[0.08, 0.02, -0.24]} material={flatMat(SKIN)}>
            <boxGeometry args={[0.05, 0.05, 0.09]} />
          </mesh>
        </group>
      )}

      {/* RIGHT ARM REACHING FORWARD (sleek Minecraft-style hand in lower-right foreground!) */}
      {showRightReach && (
        <group
          position={[0.38 + tremor, -0.32 + bob + Math.sin(t * 3.1) * 0.016, -0.84]}
          rotation={[-0.12, -0.32, 0.14]}
          scale={0.72}
        >
          <mesh position={[0, 0, 0.28]} material={flatMat(SLEEVE)}>
            <boxGeometry args={[0.16, 0.16, 0.26]} />
          </mesh>
          <mesh position={[0, 0, -0.02]} material={flatMat(SKIN)}>
            <boxGeometry args={[0.14, 0.14, 0.36]} />
          </mesh>
          <mesh position={[0, 0, -0.10]} material={flatMat(WATCH_BAND)}>
            <boxGeometry args={[0.155, 0.155, 0.05]} />
          </mesh>
          <mesh position={[0, 0, -0.26]} material={flatMat(SKIN)}>
            <boxGeometry args={[0.14, 0.125, 0.15]} />
          </mesh>
        </group>
      )}

      {/* DEFENSIVE BRACE: BOTH BLOCKY ARMS RAISED IN FRONT OF FACE ON NEAR-MISSES! */}
      {showBrace && (
        <group position={[tremor * 1.4, -0.20 + bob, -0.78]} scale={0.76}>
          <group position={[-0.28, 0.02, 0]} rotation={[0.16, 0.68, -0.45]}>
            <mesh position={[0, 0, 0.24]} material={flatMat(SLEEVE)}>
              <boxGeometry args={[0.16, 0.16, 0.26]} />
            </mesh>
            <mesh position={[0, 0, -0.04]} material={flatMat(SKIN)}>
              <boxGeometry args={[0.145, 0.145, 0.34]} />
            </mesh>
            <mesh position={[0, 0, -0.11]} material={flatMat(WATCH_BAND)}>
              <boxGeometry args={[0.16, 0.16, 0.075]} />
            </mesh>
            <mesh position={[0.084, 0.02, -0.11]}>
              <boxGeometry args={[0.016, 0.07, 0.065]} />
              <meshBasicMaterial color="#7fe9ff" toneMapped={false} />
            </mesh>
            <mesh position={[0, 0, -0.25]} material={flatMat(SKIN)}>
              <boxGeometry args={[0.14, 0.125, 0.14]} />
            </mesh>
          </group>
          <group position={[0.28, -0.02, 0.02]} rotation={[0.20, -0.68, 0.45]}>
            <mesh position={[0, 0, 0.24]} material={flatMat(SLEEVE)}>
              <boxGeometry args={[0.16, 0.16, 0.26]} />
            </mesh>
            <mesh position={[0, 0, -0.04]} material={flatMat(SKIN)}>
              <boxGeometry args={[0.145, 0.145, 0.34]} />
            </mesh>
            <mesh position={[0, 0, -0.25]} material={flatMat(SKIN)}>
              <boxGeometry args={[0.14, 0.125, 0.14]} />
            </mesh>
          </group>
        </group>
      )}

      {/* DANGLING BOOTS & LEGS (during upward gravity float or look-down at the coin!) */}
      {showFeet && (
        <group position={[0, pose === "lookDown" ? -0.44 : -0.46, pose === "lookDown" ? -0.92 : -1.05]}>
          {/* Left leg + boot */}
          <group
            position={[-0.20, 0, 0]}
            rotation={[pose === "float" ? -0.42 + Math.sin(t * 4.5) * 0.22 : -0.9, 0.06, 0.05]}
          >
            <mesh position={[0, -0.22, 0]} material={flatMat(PANTS)}>
              <boxGeometry args={[0.19, 0.52, 0.19]} />
            </mesh>
            <mesh position={[0, -0.52, -0.04]} material={flatMat(BOOT)}>
              <boxGeometry args={[0.20, 0.14, 0.28]} />
            </mesh>
            <mesh position={[0, -0.60, -0.04]} material={flatMat(SOLE)}>
              <boxGeometry args={[0.21, 0.04, 0.29]} />
            </mesh>
          </group>
          {/* Right leg + boot */}
          <group
            position={[0.20, 0, 0]}
            rotation={[pose === "float" ? -0.35 + Math.cos(t * 4.1) * 0.22 : -0.88, -0.06, -0.05]}
          >
            <mesh position={[0, -0.22, 0]} material={flatMat(PANTS)}>
              <boxGeometry args={[0.19, 0.52, 0.19]} />
            </mesh>
            <mesh position={[0, -0.52, -0.04]} material={flatMat(BOOT)}>
              <boxGeometry args={[0.20, 0.14, 0.28]} />
            </mesh>
            <mesh position={[0, -0.60, -0.04]} material={flatMat(SOLE)}>
              <boxGeometry args={[0.21, 0.04, 0.29]} />
            </mesh>
          </group>
          {/* Subtle steadying arms at outer edges during float */}
          {pose === "float" && (
            <>
              <group position={[-0.56, 0.18 + bob, 0.35]} rotation={[-0.35, 0.32, -0.38]}>
                <mesh position={[0, 0, 0.2]} material={flatMat(SLEEVE)}><boxGeometry args={[0.15, 0.15, 0.26]} /></mesh>
                <mesh position={[0, 0, -0.06]} material={flatMat(SKIN)}><boxGeometry args={[0.13, 0.13, 0.30]} /></mesh>
                <mesh position={[0, 0.075, -0.11]}><boxGeometry args={[0.08, 0.014, 0.055]} /><meshBasicMaterial color="#7fe9ff" toneMapped={false} /></mesh>
              </group>
              <group position={[0.56, 0.18 - bob, 0.35]} rotation={[-0.35, -0.32, 0.38]}>
                <mesh position={[0, 0, 0.2]} material={flatMat(SLEEVE)}><boxGeometry args={[0.15, 0.15, 0.26]} /></mesh>
                <mesh position={[0, 0, -0.06]} material={flatMat(SKIN)}><boxGeometry args={[0.13, 0.13, 0.30]} /></mesh>
              </group>
            </>
          )}
        </group>
      )}
    </group>
  );
};
