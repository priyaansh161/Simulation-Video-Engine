// REUSABLE INDIAN CITY AVENUE DESTRUCTIBLE WORLD (Engine v4.5):
// Extends SandboxCity with authentic flat low-poly Indian street identity (zero textures, pure PAL colors):
//   - Yellow-and-green 3-wheeler autorickshaws
//   - Roadside chai/tea-stall with striped awning & counter
//   - Black & blue Sintex-style rooftop water tanks on buildings & houses
//   - Micro-debris right beside Fred's boots (glinting 5-rupee coins, brass keys, dry neem leaves, litter)
//   - Black-and-white striped Indian roadside kerbs & yellow/black median bollards
import React from "react";
import type { DestructiblePieceDef, V3 } from "../physics/sim";
import { PAL, flatMat } from "../three/Flat";
import { buildSandboxCityPieces, SandboxCityBackdrop } from "./SandboxCity";

function makeAutoRickshaw(id: string, pos: V3, yaw = 0): DestructiblePieceDef {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const q: [number, number, number, number] = [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)];
  void c; void s;
  return {
    id,
    groupId: id,
    shape: { kind: "box", size: [1.35, 1.55, 2.5] },
    pos: [pos[0], pos[1] + 0.85, pos[2]],
    quat: q,
    color: "#228b3b", // classic Indian auto green body
    mass: 360,
    area: 3.4,
    breakForce: 3800,
    subParts: [
      // Lower green body shell
      { shape: { kind: "box", size: [1.34, 0.58, 2.45] }, pos: [0, -0.32, 0], color: "#228b3b" },
      // Iconic bright yellow roof canopy
      { shape: { kind: "box", size: [1.38, 0.24, 2.38] }, pos: [0, 0.62, 0.04], color: "#f4c430" },
      // Front yellow nose fairing + dark windshield
      { shape: { kind: "box", size: [1.22, 0.62, 0.24] }, pos: [0, 0.16, -1.08], color: "#f4c430" },
      { shape: { kind: "box", size: [1.08, 0.42, 0.08] }, pos: [0, 0.34, -1.18], color: PAL.glass },
      // Thin rear roof pillars
      { shape: { kind: "box", size: [0.1, 0.72, 0.1] }, pos: [-0.58, 0.22, 1.08], color: "#1f2630" },
      { shape: { kind: "box", size: [0.1, 0.72, 0.1] }, pos: [0.58, 0.22, 1.08], color: "#1f2630" },
      // 3 tiny dark wheels (1 front, 2 rear)
      { shape: { kind: "box", size: [0.22, 0.42, 0.42] }, pos: [0, -0.62, -0.95], color: PAL.black },
      { shape: { kind: "box", size: [0.22, 0.42, 0.42] }, pos: [-0.62, -0.62, 0.82], color: PAL.black },
      { shape: { kind: "box", size: [0.22, 0.42, 0.42] }, pos: [0.62, -0.62, 0.82], color: PAL.black },
    ],
  };
}

function makeRooftopWaterTank(id: string, pos: V3, color = "#1f2630"): DestructiblePieceDef {
  return {
    id,
    groupId: id,
    shape: { kind: "cyl", r: 0.78, h: 1.55 },
    pos: [pos[0], pos[1] + 0.78, pos[2]],
    color,
    mass: 420,
    area: 2.6,
    breakForce: 4600,
    subParts: [
      { shape: { kind: "cyl", r: 0.82, h: 0.12 }, pos: [0, 0.42, 0], color: "#2d3748" },
      { shape: { kind: "cyl", r: 0.82, h: 0.12 }, pos: [0, -0.15, 0], color: "#2d3748" },
      { shape: { kind: "cyl", r: 0.34, h: 0.16 }, pos: [0, 0.84, 0], color: "#3d4756" },
    ],
  };
}

function makeTeaStall(id: string, pos: V3): DestructiblePieceDef[] {
  return [
    // Striped terracotta/cream awning (tears loose early in Act 1 S02!)
    {
      id: `${id}:awning`,
      groupId: id,
      shape: { kind: "box", size: [3.2, 0.14, 1.8] },
      pos: [pos[0], pos[1] + 2.55, pos[2]],
      color: "#d95b38",
      mass: 28,
      area: 5.8,
      breakForce: 420,
      subParts: [
        { shape: { kind: "box", size: [0.65, 0.16, 1.82] }, pos: [-0.95, 0.01, 0], color: PAL.white },
        { shape: { kind: "box", size: [0.65, 0.16, 1.82] }, pos: [0.95, 0.01, 0], color: PAL.white },
      ],
    },
    // Wooden chai counter
    {
      id: `${id}:counter`,
      groupId: id,
      shape: { kind: "box", size: [2.6, 1.05, 0.95] },
      pos: [pos[0], pos[1] + 0.52, pos[2] - 0.25],
      color: PAL.tan,
      mass: 85,
      area: 2.5,
      breakForce: 1400,
      subParts: [
        { shape: { kind: "box", size: [2.72, 0.1, 1.05] }, pos: [0, 0.56, 0], color: PAL.brown },
        // Silver kettle on counter
        { shape: { kind: "cyl", r: 0.16, h: 0.26 }, pos: [0.45, 0.72, 0], color: PAL.grey },
      ],
    },
  ];
}

/**
 * Full Indian City Avenue destructible piece set: SandboxCity + autorickshaws + tea-stall +
 * rooftop water tanks + foreground coins/keys/leaves micro-debris!
 */
export function buildIndianSandboxCityPieces(): DestructiblePieceDef[] {
  const out = buildSandboxCityPieces();
  const SW = 0.14;

  // 1. Yellow-green Indian autorickshaws right along the foreground avenue (outside LabGarage z=8.5..19.5!)
  out.push(makeAutoRickshaw("auto1", [4.2, 0.04, 4.5], Math.PI));
  out.push(makeAutoRickshaw("auto2", [-4.3, 0.04, 1.5], 0.08));
  out.push(makeAutoRickshaw("auto3", [4.4, 0.04, -5.5], Math.PI - 0.06));
  out.push(makeAutoRickshaw("auto4", [-4.2, 0.04, -38.0], 0));

  // 2. Roadside Indian chai/tea-stall on the right sidewalk
  out.push(...makeTeaStall("chai1", [9.2, SW, 6.0]));

  // 3. Iconic Sintex-style black & blue rooftop water tanks on buildings!
  out.push(makeRooftopWaterTank("tankNW1", [-19.5, 16.2, -46.5], "#1f2630"));
  out.push(makeRooftopWaterTank("tankNE1", [20.5, 20.2, -47.0], "#2b6cb0"));
  out.push(makeRooftopWaterTank("tankNW2", [-20.0, 24.2, -67.0], "#1f2630"));
  out.push(makeRooftopWaterTank("tankNE2", [20.5, 28.2, -66.5], "#1f2630"));
  out.push(makeRooftopWaterTank("tankNW3", [-21.0, 32.2, -88.0], "#2b6cb0"));
  out.push(makeRooftopWaterTank("tankNE3", [21.0, 24.2, -88.5], "#1f2630"));

  // 4. Foreground micro-props right near the street singularity (coins, keys, dry neem leaves, wrappers!)
  const microCoords: [number, number, string, [number, number, number]][] = [
    [-1.4, 9.2, PAL.yellow, [0.16, 0.04, 0.16]],  // 5-rupee coin
    [0.8, 8.4, PAL.yellow, [0.15, 0.04, 0.15]],   // 1-rupee coin
    [-0.5, 7.6, "#d4af37", [0.22, 0.05, 0.10]],   // brass keychain
    [1.6, 7.2, PAL.leaf, [0.24, 0.03, 0.14]],     // dry neem leaf
    [-2.1, 6.5, PAL.leaf, [0.22, 0.03, 0.13]],
    [0.3, 6.2, PAL.white, [0.26, 0.04, 0.20]],    // street paper wrapper
    [-1.1, 5.4, PAL.yellow, [0.16, 0.04, 0.16]],
    [2.0, 5.1, PAL.leaf, [0.24, 0.03, 0.15]],
    [-0.2, 4.4, "#d4af37", [0.20, 0.05, 0.09]],
    [1.2, 3.8, PAL.white, [0.25, 0.04, 0.18]],
  ];
  microCoords.forEach(([x, z, col, sz], i) => {
    out.push({
      id: `micro_${i}`,
      groupId: "micro",
      shape: { kind: "box", size: sz },
      pos: [x, 0.08, z],
      color: col,
      mass: 0.25,
      area: 0.12,
      breakForce: 0.15, // lifts immediately at 1.7 G in Act 1 S01!
    });
  });

  return out;
}

/** Indian Avenue visual backdrop: SandboxCityBackdrop + black-and-white striped kerbs & Indian avenue sign gantry. */
export const IndianSandboxBackdrop: React.FC<{
  storm?: number;
  night?: number;
  groundHeat?: number;
  hideGround?: boolean;
  focus?: V3;
  /** Engine v4.9 detail layer (people, cows, carts, boards, bunting). Published videos pin it off. */
  detail?: boolean;
  sky?: boolean;
}> = ({ storm = 0, night = 0, groundHeat = 0, hideGround = false, focus, detail = true, sky = true }) => (
  <group>
    <SandboxCityBackdrop storm={storm} night={night} groundHeat={groundHeat} hideGround={hideGround} focus={focus} detail={detail} flavor="indian" sky={sky} />
    {/* Iconic Indian black-and-white striped roadside kerbs along both sides of Main Avenue */}
    {Array.from({ length: 28 }, (_, i) => {
      const z = 18 - i * 3.2;
      if (z < -16 && z > -38) return null; // skip cross-street intersection
      const col = i % 2 === 0 ? PAL.white : PAL.black;
      return (
        <group key={i}>
          <mesh position={[-7.15, 0.15, z]} receiveShadow material={flatMat(col)}>
            <boxGeometry args={[0.26, 0.16, 2.9]} />
          </mesh>
          <mesh position={[7.15, 0.15, z]} receiveShadow material={flatMat(col)}>
            <boxGeometry args={[0.26, 0.16, 2.9]} />
          </mesh>
        </group>
      );
    })}
    {/* Overhead green Indian highway/avenue directional gantry ahead of intersection */}
    <group position={[0, 0, -41]}>
      <mesh position={[-8.2, 3.8, 0]} castShadow material={flatMat(PAL.grey)}>
        <cylinderGeometry args={[0.16, 0.20, 7.6, 6]} />
      </mesh>
      <mesh position={[8.2, 3.8, 0]} castShadow material={flatMat(PAL.grey)}>
        <cylinderGeometry args={[0.16, 0.20, 7.6, 6]} />
      </mesh>
      <mesh position={[0, 7.2, 0]} castShadow material={flatMat("#1d7a46")}>
        <boxGeometry args={[17.2, 1.55, 0.24]} />
      </mesh>
      <mesh position={[0, 7.2, 0.15]} material={flatMat(PAL.white)}>
        <boxGeometry args={[15.8, 0.22, 0.04]} />
      </mesh>
    </group>
  </group>
);
