// FULL CONNECTED BLOCKY POV FRED (v007):
// Binding rule: Fred always shows a connected Minecraft-style blocky torso/chest linking his arms and legs/boots
// (never disembodied floating hands or feet!), and defensive `brace` pulls both forearms VERTICALLY across
// his face/chest (natural defensive guard, never pointing hands straight forward).
import React, { useMemo } from "react";
import * as THREE from "three";
import { flatMat, PAL } from "../../three/Flat";
import type { FredPose } from "../../three/BlockyFred";
import type { V3 } from "../../physics/sim";

const SKIN = "#f2c29b";
const SHIRT = "#2898c8";
const SLEEVE = "#1f7ea8";
const PANTS = "#2e4875";
const BOOT = "#3d4756";
const SOLE = "#eef2f6";
const WATCH_BAND = "#1f2630";

export const ConnectedPovFredRig: React.FC<{
  camPos: V3;
  camLook: V3;
  pose: FredPose;
  t: number;
  pull?: number;
  scale?: number;
}> = ({ camPos, camLook, pose, t, pull = 0, scale = 1 }) => {
  const mat = useMemo(() => {
    const eye = new THREE.Vector3(...camPos);
    const tgt = new THREE.Vector3(...camLook);
    const m = new THREE.Matrix4().lookAt(eye, tgt, new THREE.Vector3(0, 1, 0));
    const q = new THREE.Quaternion().setFromRotationMatrix(m);
    const e = new THREE.Euler().setFromQuaternion(q, "YXZ");
    return { pos: camPos, rot: [e.x, e.y, e.z] as V3 };
  }, [camPos[0], camPos[1], camPos[2], camLook[0], camLook[1], camLook[2]]);

  const bob = Math.sin(t * 2.6) * 0.012;
  const tremor = Math.sin(t * 36) * 0.01 * Math.min(1, pull);

  const showLeftWatch = pose === "checkWatch";
  const showRightReach = pose === "reach";
  const showBrace = pose === "brace";
  const showBody = pose === "float" || pose === "lookDown";
  const active = showLeftWatch || showRightReach || showBrace || showBody;
  if (!active) return null;

  return (
    <group position={mat.pos} rotation={mat.rot} scale={scale}>
      {/* Connected lower chest/shoulders visible in POV whenever Fred's arms or legs are in frame */}
      <group position={[tremor * 0.4, pose === "lookDown" ? -0.84 : -0.62 + bob, pose === "lookDown" ? -0.34 : -0.46]} rotation={[showBody ? -0.52 : -0.18, 0, 0]}>
        <mesh position={[0, 0, 0]} material={flatMat(SHIRT)}>
          <boxGeometry args={[0.56, 0.44, 0.24]} />
        </mesh>
        <mesh position={[0, 0.22, -0.02]} material={flatMat(PAL.white)}>
          <boxGeometry args={[0.26, 0.05, 0.25]} />
        </mesh>
        {/* Left & right shoulder blocks bridging torso -> arms */}
        <mesh position={[-0.34, 0.12, -0.04]} material={flatMat(SLEEVE)}>
          <boxGeometry args={[0.18, 0.20, 0.20]} />
        </mesh>
        <mesh position={[0.34, 0.12, -0.04]} material={flatMat(SLEEVE)}>
          <boxGeometry args={[0.18, 0.20, 0.20]} />
        </mesh>
      </group>

      {/* LEFT ARM + GLOWING WRISTWATCH (connected to left shoulder) */}
      {showLeftWatch && (
        <group position={[-0.32 + tremor, -0.34 + bob, -0.76]} rotation={[-0.08, 0.65, -0.16]} scale={0.76}>
          <mesh position={[0, -0.02, 0.34]} material={flatMat(SLEEVE)}>
            <boxGeometry args={[0.16, 0.16, 0.38]} />
          </mesh>
          <mesh position={[0, 0, -0.02]} material={flatMat(SKIN)}>
            <boxGeometry args={[0.14, 0.14, 0.36]} />
          </mesh>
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
          <mesh position={[0, 0, -0.26]} material={flatMat(SKIN)}>
            <boxGeometry args={[0.135, 0.125, 0.14]} />
          </mesh>
          <mesh position={[0.08, 0.02, -0.24]} material={flatMat(SKIN)}>
            <boxGeometry args={[0.05, 0.05, 0.09]} />
          </mesh>
        </group>
      )}

      {/* RIGHT ARM REACHING FORWARD — taps 3 console buttons sequentially then flips lever! */}
      {showRightReach && (
        <group
          position={[
            0.30 + tremor - Math.sin(t * 2.2) * 0.14,
            -0.32 + bob - Math.max(0, Math.sin(t * 4.5)) * 0.055,
            -0.78 - Math.max(0, Math.sin(t * 4.5)) * 0.04,
          ]}
          rotation={[-0.10 - Math.max(0, Math.sin(t * 4.5)) * 0.14, -0.22 - Math.sin(t * 2.2) * 0.18, 0.12]}
          scale={0.76}
        >
          <mesh position={[0, -0.02, 0.34]} material={flatMat(SLEEVE)}>
            <boxGeometry args={[0.16, 0.16, 0.38]} />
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

      {/* DEFENSIVE GUARD: VERTICAL FOREARMS PULLED ACROSS FACE/CHEST (binding rule!) */}
      {showBrace && (
        <group position={[tremor * 1.4, -0.16 + bob, -0.74]} scale={0.78}>
          {/* Left vertical forearm + elbow + upper arm connecting back to shoulder */}
          <group position={[-0.22, -0.02, 0]} rotation={[0.12, 0.18, -0.26]}>
            {/* Upper arm back to left shoulder */}
            <mesh position={[-0.12, -0.24, 0.16]} rotation={[0.55, 0, 0.35]} material={flatMat(SLEEVE)}>
              <boxGeometry args={[0.16, 0.36, 0.16]} />
            </mesh>
            {/* Vertical forearm shielding left side of face/chest */}
            <mesh position={[0, 0.06, 0]} material={flatMat(SKIN)}>
              <boxGeometry args={[0.145, 0.38, 0.145]} />
            </mesh>
            {/* Wristwatch on vertical forearm */}
            <mesh position={[0, 0.14, 0]} material={flatMat(WATCH_BAND)}>
              <boxGeometry args={[0.16, 0.075, 0.16]} />
            </mesh>
            <mesh position={[0, 0.14, 0.084]}>
              <boxGeometry args={[0.075, 0.06, 0.016]} />
              <meshBasicMaterial color="#7fe9ff" toneMapped={false} />
            </mesh>
            {/* Closed fist at top */}
            <mesh position={[0, 0.28, 0.01]} material={flatMat(SKIN)}>
              <boxGeometry args={[0.14, 0.13, 0.14]} />
            </mesh>
          </group>
          {/* Right vertical forearm + elbow + upper arm connecting back to shoulder */}
          <group position={[0.22, -0.04, 0.02]} rotation={[0.14, -0.18, 0.26]}>
            <mesh position={[0.12, -0.24, 0.16]} rotation={[0.55, 0, -0.35]} material={flatMat(SLEEVE)}>
              <boxGeometry args={[0.16, 0.36, 0.16]} />
            </mesh>
            <mesh position={[0, 0.06, 0]} material={flatMat(SKIN)}>
              <boxGeometry args={[0.145, 0.38, 0.145]} />
            </mesh>
            <mesh position={[0, 0.28, 0.01]} material={flatMat(SKIN)}>
              <boxGeometry args={[0.14, 0.13, 0.14]} />
            </mesh>
          </group>
        </group>
      )}

      {/* FULL CONNECTED TORSO -> HIPS -> LEGS & BOOTS (for lookDown & float poses!) */}
      {showBody && (
        <group position={[0, pose === "lookDown" ? -0.68 : -0.52, pose === "lookDown" ? -0.82 : -0.96]}>
          {/* Connected hip/waist band bridging chest torso down to both legs */}
          <mesh position={[0, 0.04, 0.24]} rotation={[pose === "lookDown" ? -0.62 : -0.25, 0, 0]} material={flatMat(SHIRT)}>
            <boxGeometry args={[0.48, 0.34, 0.22]} />
          </mesh>
          <mesh position={[0, -0.08, 0.08]} material={flatMat(PANTS)}>
            <boxGeometry args={[0.46, 0.16, 0.22]} />
          </mesh>
          {/* Left leg + boot */}
          <group
            position={[-0.14, -0.08, 0.04]}
            rotation={[pose === "float" ? -0.42 + Math.sin(t * 4.5) * 0.22 : -0.85, 0.06, 0.05]}
          >
            <mesh position={[0, -0.24, 0]} material={flatMat(PANTS)}>
              <boxGeometry args={[0.19, 0.52, 0.19]} />
            </mesh>
            <mesh position={[0, -0.54, -0.04]} material={flatMat(BOOT)}>
              <boxGeometry args={[0.20, 0.14, 0.28]} />
            </mesh>
            <mesh position={[0, -0.62, -0.04]} material={flatMat(SOLE)}>
              <boxGeometry args={[0.21, 0.04, 0.29]} />
            </mesh>
          </group>
          {/* Right leg + boot */}
          <group
            position={[0.14, -0.08, 0.04]}
            rotation={[pose === "float" ? -0.35 + Math.cos(t * 4.1) * 0.22 : -0.82, -0.06, -0.05]}
          >
            <mesh position={[0, -0.24, 0]} material={flatMat(PANTS)}>
              <boxGeometry args={[0.19, 0.52, 0.19]} />
            </mesh>
            <mesh position={[0, -0.54, -0.04]} material={flatMat(BOOT)}>
              <boxGeometry args={[0.20, 0.14, 0.28]} />
            </mesh>
            <mesh position={[0, -0.62, -0.04]} material={flatMat(SOLE)}>
              <boxGeometry args={[0.21, 0.04, 0.29]} />
            </mesh>
          </group>
          {/* Steadying arms connected to shoulders during float */}
          {pose === "float" && (
            <>
              <group position={[-0.44, 0.24 + bob, 0.28]} rotation={[-0.35, 0.32, -0.38]}>
                <mesh position={[0, 0, 0.24]} material={flatMat(SLEEVE)}><boxGeometry args={[0.15, 0.15, 0.32]} /></mesh>
                <mesh position={[0, 0, -0.06]} material={flatMat(SKIN)}><boxGeometry args={[0.13, 0.13, 0.30]} /></mesh>
                <mesh position={[0, 0.075, -0.11]}><boxGeometry args={[0.08, 0.014, 0.055]} /><meshBasicMaterial color="#7fe9ff" toneMapped={false} /></mesh>
              </group>
              <group position={[0.44, 0.24 - bob, 0.28]} rotation={[-0.35, -0.32, 0.38]}>
                <mesh position={[0, 0, 0.24]} material={flatMat(SLEEVE)}><boxGeometry args={[0.15, 0.15, 0.32]} /></mesh>
                <mesh position={[0, 0, -0.06]} material={flatMat(SKIN)}><boxGeometry args={[0.13, 0.13, 0.30]} /></mesh>
              </group>
            </>
          )}
        </group>
      )}
    </group>
  );
};
