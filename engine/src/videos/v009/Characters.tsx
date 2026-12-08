// FULL 3D BLOCKY CAST & DISTINCT OUTFITS (Engine v5.1 — Episode 09):
// Five unmistakable protagonists with distinct clothes, accessories, and skin/hair tones,
// shared seamlessly between exterior GTA V sky-swoop camera shots (`BlockyCharacter3D`)
// and first-person POV hands/torso/legs (`InteractivePovFred`)!
import React from "react";
import { flatMat } from "../../three/Flat";
import type { V3 } from "../../physics/sim";

export type CastKey = "fred" | "ruby" | "prince" | "maya" | "kabir";

export type CharacterStyle = {
  key: CastKey;
  name: string;
  location: string;
  lat: number;
  lon: number;
  accent: string;      // UI badge color
  skin: string;
  hair: string;
  shirt: string;
  sleeve: string;
  collar: string;      // collar / scarf / stripe accent
  pants: string;
  boot: string;
  sole: string;
  hat?: string;        // cap / safari hat / captain's cap
  backpack?: string;
  glasses?: boolean;
  ponytail?: boolean;
  hiVisStripes?: boolean;
};

export const CAST: Record<CastKey, CharacterStyle> = {
  fred: {
    key: "fred",
    name: "FRED",
    location: "MUMBAI STREET · 19.08°N",
    lat: 19.08,
    lon: 72.88,
    accent: "#2898c8",
    skin: "#f2c29b",
    hair: "#241d18",
    shirt: "#2898c8",    // Signature Awkward Scale sky-blue polo
    sleeve: "#1f7ea8",
    collar: "#eef6fc",   // Crisp white collar
    pants: "#2e4875",    // Dark indigo denim jeans
    boot: "#3d4756",     // Slate sneakers
    sole: "#eef2f6",
    hat: "#1f7ea8",      // Blue baseball cap
  },
  ruby: {
    key: "ruby",
    name: "RUBY",
    location: "WESTERN GHATS RAINFOREST · 14.5°N",
    lat: 14.5,
    lon: 74.3,
    accent: "#e85662",
    skin: "#e8b48c",
    hair: "#2b1914",
    shirt: "#d64550",    // Crimson-coral adventure field jacket
    sleeve: "#b83540",
    collar: "#f5d799",   // Warm tan inner tee / collar
    pants: "#9c8b68",    // Khaki expedition cargo pants
    boot: "#523a24",     // Brown leather hiking boots
    sole: "#2a2018",
    hat: "#7a6646",      // Khaki safari brim hat
    backpack: "#4a6342", // Olive jungle backpack
    ponytail: true,
  },
  prince: {
    key: "prince",
    name: "PRINCE",
    location: "ARABIAN SEA · MV SCALE · 15.2°N",
    lat: 15.2,
    lon: 71.8,
    accent: "#f4c430",
    skin: "#c9926b",
    hair: "#1a1715",
    shirt: "#e8a825",    // High-vis marine officer gold-yellow windbreaker
    sleeve: "#1e3358",   // Deep navy contrast sleeves
    collar: "#7fe9ff",   // Cyan reflective marine stripes
    pants: "#1a2840",    // Navy maritime deck trousers
    boot: "#1e232b",     // Black steel-toe deck boots
    sole: "#4a5566",
    hat: "#f5f8fc",      // Crisp white merchant-navy officer cap
    hiVisStripes: true,
  },
  maya: {
    key: "maya",
    name: "MAYA",
    location: "FLIGHT AS-409 · SEAT 14A · 10.7 KM",
    lat: 17.6,
    lon: 72.1,
    accent: "#38c9b8",
    skin: "#e3ad84",
    hair: "#1d1614",
    shirt: "#2a9d8f",    // Emerald-teal cozy travel sweater
    sleeve: "#218075",
    collar: "#f4c430",   // Warm mustard-gold travel scarf
    pants: "#353d4a",    // Charcoal travel joggers
    boot: "#eef2f6",     // Crisp white slip-on travel sneakers
    sole: "#c8d2dc",
    ponytail: true,
  },
  kabir: {
    key: "kabir",
    name: "KABIR",
    location: "THAR DESERT HIGHWAY · 26.9°N",
    lat: 26.9,
    lon: 70.9,
    accent: "#f2992e",
    skin: "#d69c72",
    hair: "#1c1816",
    shirt: "#d97736",    // Terracotta-amber desert kurta/overshirt
    sleeve: "#b85d24",
    collar: "#f2e6cf",   // Cream woven collar placket
    pants: "#c2a87a",    // Sand-khaki linen utility trousers
    boot: "#6e472b",     // Chestnut desert boots
    sole: "#3b2718",
    glasses: true,       // Dark aviator sunglasses
  },
};

/**
 * Full 3D Minecraft-style blocky character rendered in the world whenever the GTA V camera
 * pulls UP out of their POV or swoops DOWN toward them before seamlessly entering their eyes!
 * Anchor: feet at y = 0, eye height at y = 1.62 m (matching POV camera eye!).
 */
export const BlockyCharacter3D: React.FC<{
  character: CastKey;
  position: V3;
  yaw?: number;
  t: number;
  floating?: boolean;
  seated?: boolean;
  bracing?: boolean;
  scale?: number;
}> = ({ character, position, yaw = 0, t, floating = false, seated = false, bracing = false, scale = 1 }) => {
  const ch = CAST[character];
  const floatTilt = floating ? Math.sin(t * 1.6) * 0.16 : 0;
  const armWave = floating ? Math.sin(t * 2.4) * 0.25 : 0;
  const legKick = floating ? Math.sin(t * 2.0) * 0.22 : 0;

  return (
    <group position={position} rotation={[floatTilt * 0.6, yaw, floatTilt * 0.45]} scale={scale}>
      {/* ---- LEGS & BOOTS (y = 0 .. 0.78) ---- */}
      {[-0.13, 0.13].map((lx, i) => (
        <group
          key={i}
          position={[lx, 0.78, 0]}
          rotation={[seated ? -1.35 : i === 0 ? legKick : -legKick, 0, floating ? (i === 0 ? -0.1 : 0.1) : 0]}
        >
          <mesh position={[0, -0.30, 0]} castShadow material={flatMat(ch.pants)}>
            <boxGeometry args={[0.21, 0.60, 0.22]} />
          </mesh>
          <mesh position={[0, -0.66, 0.03]} castShadow material={flatMat(ch.boot)}>
            <boxGeometry args={[0.22, 0.16, 0.28]} />
          </mesh>
          <mesh position={[0, -0.75, 0.03]} material={flatMat(ch.sole)}>
            <boxGeometry args={[0.23, 0.05, 0.29]} />
          </mesh>
        </group>
      ))}

      {/* ---- TORSO & DISTINCT OUTFIT DETAILS (y = 0.78 .. 1.40) ---- */}
      <group position={[0, 1.09, 0]}>
        <mesh castShadow material={flatMat(ch.shirt)}>
          <boxGeometry args={[0.48, 0.62, 0.25]} />
        </mesh>
        {/* Collar / Travel Scarf / Placket trim */}
        <mesh position={[0, 0.29, 0.01]} material={flatMat(ch.collar)}>
          <boxGeometry args={[0.32, 0.09, 0.28]} />
        </mesh>
        {/* Prince's Hi-Vis reflective safety stripes */}
        {ch.hiVisStripes && (
          <>
            <mesh position={[0, 0.06, 0]} material={flatMat("#7fe9ff")}>
              <boxGeometry args={[0.50, 0.06, 0.27]} />
            </mesh>
            <mesh position={[0, -0.12, 0]} material={flatMat("#7fe9ff")}>
              <boxGeometry args={[0.50, 0.06, 0.27]} />
            </mesh>
          </>
        )}
        {/* Ruby's Olive Jungle Expedition Backpack */}
        {ch.backpack && (
          <group position={[0, 0.04, -0.20]}>
            <mesh castShadow material={flatMat(ch.backpack)}>
              <boxGeometry args={[0.38, 0.46, 0.18]} />
            </mesh>
            <mesh position={[0, 0.16, -0.09]} material={flatMat("#c2a87a")}>
              <boxGeometry args={[0.30, 0.10, 0.04]} />
            </mesh>
          </group>
        )}
      </group>

      {/* ---- ARMS (Distinct sleeves + wristwatch!) ---- */}
      {[-1, 1].map((side) => (
        <group
          key={side}
          position={[side * 0.33, 1.32, 0]}
          rotation={[
            bracing ? -1.75 : floating ? -0.45 + side * armWave : seated ? -0.65 : 0.08 * side,
            0,
            floating ? side * 0.48 : side * 0.08,
          ]}
        >
          <mesh position={[0, -0.13, 0]} castShadow material={flatMat(ch.sleeve)}>
            <boxGeometry args={[0.17, 0.28, 0.18]} />
          </mesh>
          <mesh position={[0, -0.40, 0]} castShadow material={flatMat(ch.skin)}>
            <boxGeometry args={[0.15, 0.28, 0.16]} />
          </mesh>
          {side === -1 && (
            <mesh position={[0, -0.44, 0]} material={flatMat("#1f2630")}>
              <boxGeometry args={[0.17, 0.06, 0.18]} />
            </mesh>
          )}
        </group>
      ))}

      {/* ---- HEAD, HAIR, HAT / GLASSES (eye height y = 1.62 m!) ---- */}
      <group position={[0, 1.58, 0]}>
        <mesh castShadow material={flatMat(ch.skin)}>
          <boxGeometry args={[0.34, 0.34, 0.34]} />
        </mesh>
        {/* Crisp blocky eyes */}
        <mesh position={[-0.08, 0.02, 0.175]} material={flatMat("#1a1d24")}>
          <boxGeometry args={[0.05, 0.05, 0.02]} />
        </mesh>
        <mesh position={[0.08, 0.02, 0.175]} material={flatMat("#1a1d24")}>
          <boxGeometry args={[0.05, 0.05, 0.02]} />
        </mesh>
        {/* Hair cap */}
        <mesh position={[0, 0.14, -0.02]} castShadow material={flatMat(ch.hair)}>
          <boxGeometry args={[0.36, 0.12, 0.36]} />
        </mesh>
        <mesh position={[0, 0.02, -0.17]} castShadow material={flatMat(ch.hair)}>
          <boxGeometry args={[0.36, 0.32, 0.06]} />
        </mesh>
        {/* Ruby & Maya's dark ponytail / bob */}
        {ch.ponytail && (
          <mesh position={[0, -0.06, -0.24]} castShadow material={flatMat(ch.hair)}>
            <boxGeometry args={[0.18, 0.28, 0.12]} />
          </mesh>
        )}
        {/* Kabir's aviator sunglasses */}
        {ch.glasses && (
          <group position={[0, 0.03, 0.18]}>
            <mesh position={[-0.085, 0, 0]} material={flatMat("#111722")}><boxGeometry args={[0.11, 0.07, 0.025]} /></mesh>
            <mesh position={[0.085, 0, 0]} material={flatMat("#111722")}><boxGeometry args={[0.11, 0.07, 0.025]} /></mesh>
            <mesh position={[0, 0.015, 0]} material={flatMat("#d9a441")}><boxGeometry args={[0.07, 0.02, 0.02]} /></mesh>
          </group>
        )}
        {/* Distinct Hats: Fred cap, Ruby safari hat, Prince officer cap */}
        {ch.hat && (
          <group position={[0, 0.19, 0]}>
            <mesh castShadow material={flatMat(ch.hat)}>
              <boxGeometry args={[0.38, 0.10, 0.38]} />
            </mesh>
            {/* Brim: wide all-round for Ruby's safari hat, front visor for Fred/Prince */}
            <mesh
              position={[0, -0.03, ch.key === "ruby" ? 0 : 0.16]}
              material={flatMat(ch.key === "prince" ? "#1e3358" : ch.hat)}
            >
              <boxGeometry args={[ch.key === "ruby" ? 0.56 : 0.36, 0.035, ch.key === "ruby" ? 0.56 : 0.22]} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
};
