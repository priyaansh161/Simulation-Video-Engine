// GTA V ZERO-CUT CONTINUOUS CHARACTER-SWITCH ENGINE (Engine v5.1 — Episode 09):
// Zero cuts, zero black cards! Just like GTA V:
//   1. Pulls smoothly BACK & UP out of Character A's POV, revealing Character A's full 3D blocky body in their unique clothes!
//   2. Classic 3-beat rapid vertical ascent through translucent cloud wisps onto the real curved India satellite map (PlanetPullOut)!
//   3. Glides smoothly across the official Indian coastline / Western Ghats / Arabian Sea / Thar Desert!
//   4. Plunges smoothly down through the cloud layer directly onto Character B's full 3D blocky body in their unique clothes,
//      then sweeps straight into Character B's eyes (first-person POV)!
import React from "react";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { AimedCamera } from "../../three/AimedCamera";
import { PlanetPullOut, pullOutCam, type SkyPreset } from "../../worlds/PlanetPullOut";
import { FrameKick } from "../../three/SpaceKit";
import { PostFX } from "../../three/PostFX";
import { flatMat } from "../../three/Flat";
import { C, FONT, glow } from "../../theme";
import { CAST, type CastKey } from "./Characters";
import type { V3 } from "../../physics/sim";

export const GTA_SAT_ALT = 150_000; // Shared 150 km satellite glide altitude for pixel-exact Act seams!

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (x: number) => {
  const k = cl(x);
  return k * k * (3 - 2 * k);
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpV3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

/**
 * GTA V signature 3-step altitude easing (`0..1`): gives that iconic punchy 3-hop zoom-out / drop-in feel
 * while staying 100% smooth and continuous (zero jumps or pops!).
 */
export function gtaSteppedAlt(u: number, lowAlt: number, highAlt: number): number {
  const c = cl(u);
  // Subtle 3-beat rhythmic cadence blended with smooth log climb
  const rhythm = c + 0.045 * Math.sin(c * Math.PI * 6);
  const s = smooth(cl(rhythm));
  return Math.exp(lerp(Math.log(Math.max(1, lowAlt)), Math.log(Math.max(2, highAlt)), s));
}

/**
 * Compute camera pose pulling smoothly OUT of a character's POV (`u = 0` = inside eyes, `u = 1` = high sky `460 m` looking straight down!).
 * For `u > 0.04`, hide POV hands and render `BlockyCharacter3D` right at `charFeetPos` so the viewer sees the character shrink below!
 */
export function gtaDepartCam(
  povPos: V3,
  povLook: V3,
  charFeetPos: V3,
  u: number
): { pos: V3; look: V3; fov: number; showBody3D: boolean; showPovHands: boolean; cloudVeil: number } {
  const k = cl(u);
  // Compute backward direction behind character's head
  const fwd = new THREE.Vector3(povLook[0] - povPos[0], 0, povLook[2] - povPos[2]);
  if (fwd.lengthSq() < 0.001) fwd.set(0, 0, -1);
  fwd.normalize();

  // Phase A (0..0.38): smoothly swing back & slightly 3/4 to the right so full outfit, hat/glasses & world appear clearly!
  const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
  const revealPos: V3 = [
    povPos[0] - fwd.x * 5.8 + right.x * 2.4,
    povPos[1] + 3.4,
    povPos[2] - fwd.z * 5.8 + right.z * 2.4,
  ];
  const revealLook: V3 = [charFeetPos[0], charFeetPos[1] + 1.15, charFeetPos[2]];

  if (k <= 0.38) {
    const s = smooth(k / 0.38);
    return {
      pos: lerpV3(povPos, revealPos, s),
      look: lerpV3(povLook, revealLook, s),
      fov: lerp(56, 62, s),
      showBody3D: k > 0.05,
      showPovHands: k <= 0.05,
      cloudVeil: 0,
    };
  }

  // Phase B (0.38..1.0): punch rapidly skyward (3.4 m -> 520 m!) looking straight down as the world zooms out into clouds!
  const su = (k - 0.38) / 0.62;
  const alt = gtaSteppedAlt(su, 3.4, 520);
  const backDist = lerp(5.8, 38, smooth(su));
  const sideDist = lerp(2.4, 8, smooth(su));
  const pos: V3 = [
    charFeetPos[0] - fwd.x * backDist + right.x * sideDist,
    charFeetPos[1] + alt,
    charFeetPos[2] - fwd.z * backDist + right.z * sideDist,
  ];
  const look: V3 = [charFeetPos[0], charFeetPos[1] + 1.0, charFeetPos[2]];
  // Soft volumetric cloud-bank veil rises cleanly during the final 0.22 of ascent to mask the handoff to 150 km satellite map!
  const cloudVeil = smooth((su - 0.72) / 0.28);

  return {
    pos,
    look,
    fov: lerp(62, 68, smooth(su)),
    showBody3D: true,
    showPovHands: false,
    cloudVeil,
  };
}

/**
 * Compute camera pose plunging smoothly DOWN from the clouds (`u = 0` = high sky `520 m`) directly onto Character B's
 * full 3D blocky body (`u = 0.62` = hovering 6 m behind/above showing their distinct clothes!) and gliding seamlessly
 * straight into Character B's eyes (`u = 1.0` = exact POV)!
 */
export function gtaArriveCam(
  povPos: V3,
  povLook: V3,
  charFeetPos: V3,
  u: number
): { pos: V3; look: V3; fov: number; showBody3D: boolean; showPovHands: boolean; cloudVeil: number } {
  const res = gtaDepartCam(povPos, povLook, charFeetPos, 1 - cl(u));
  return res;
}

/**
 * High-altitude Satellite Map Glide across India (`PlanetPullOut` at 150 km) from Character A's coordinates
 * to Character B's coordinates! Pixel-locked at `u = 0` and `u = 1` so Act boundaries share the exact same frame!
 */
export const GtaSatelliteGlide: React.FC<{
  from: CastKey;
  to: CastKey;
  u: number;       // 0..1 glide progress across India map!
  t: number;       // animation clock
  sky: SkyPreset;
  altOverride?: number;
}> = ({ from, to, u, t, sky, altOverride }) => {
  const a = CAST[from];
  const b = CAST[to];
  const s = smooth(u);
  const lat = lerp(a.lat, b.lat, s);
  const lon = lerp(a.lon, b.lon, s);
  // Subtle parabolic altitude arc (150 km -> 240 km -> 150 km) so the glide feels dynamic like GTA V!
  const alt = altOverride ?? GTA_SAT_ALT + Math.sin(s * Math.PI) * 95_000;
  const cam = pullOutCam(alt, { heading: 0.08 * Math.sin(s * Math.PI), elevLow: 1.35, elevHigh: 1.48, look: [0, 0, 0], fov: 54 });

  return (
    <>
      <AimedCamera makeDefault position={cam.pos} look={cam.look} fov={cam.fov} near={cam.near} far={cam.far} />
      <FrameKick />
      <PlanetPullOut alt={alt} cam={cam.pos} far={cam.far} vt={t} lat={lat} lon={lon} sky={sky} lights sprawl={false} inner={200} />
      {/* Glowing GTA-style pulsing radar ring dead-center over the gliding tracking point! */}
      <mesh position={[0, 1200, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[12000 + Math.sin(t * 8) * 1800, 15500 + Math.sin(t * 8) * 1800, 28]} />
        <meshBasicMaterial color={b.accent} transparent opacity={0.85} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <PostFX ao={0} strength={0.32} />
    </>
  );
};

/**
 * Exterior Flat Low-Poly Commercial Jet (`Flight AS-409`) climbing steeply through clouds!
 * Used when the GTA V camera dives straight from the sky into Maya's oval window 14A (and pulls back out when leaving Maya!).
 */
export const ExteriorAirliner: React.FC<{
  position?: V3;
  rotation?: V3;
  t: number;
  flamedOut?: boolean;
}> = ({ position = [0, 0, 0] as V3, rotation = [0.24, 0, 0] as V3, t, flamedOut = false }) => {
  const fanRot = flamedOut ? 4.2 : t * 26;
  return (
    <group position={position} rotation={rotation}>
      {/* Sleek white fuselage */}
      <mesh castShadow material={flatMat("#eef3f8")}>
        <boxGeometry args={[3.8, 3.9, 36]} />
      </mesh>
      {/* Nose cone */}
      <mesh position={[0, -0.25, -20.5]} rotation={[Math.PI / 2, 0, 0]} castShadow material={flatMat("#e4ecf4")}>
        <coneGeometry args={[1.95, 5.2, 8]} />
      </mesh>
      {/* Awkward Scale cyan/pink airline livery stripe along fuselage */}
      <mesh position={[0, -0.5, 0]} material={flatMat("#2898c8")}>
        <boxGeometry args={[3.9, 0.55, 34]} />
      </mesh>
      <mesh position={[0, -0.95, 0]} material={flatMat("#f3a4d8")}>
        <boxGeometry args={[3.9, 0.25, 34]} />
      </mesh>
      {/* Cockpit dark windshield */}
      <mesh position={[0, 0.72, -17.6]} material={flatMat("#16293d")}>
        <boxGeometry args={[2.9, 0.9, 1.4]} />
      </mesh>
      {/* Glowing cabin window strip + Maya's highlighted emerald window 14A! */}
      {[-1.93, 1.93].map((sx, i) => (
        <group key={i}>
          <mesh position={[sx, 0.55, -2]} material={flatMat("#b8ebff")}>
            <boxGeometry args={[0.06, 0.52, 24]} />
          </mesh>
          <mesh position={[sx * 1.01, 0.55, -0.3]}>
            <boxGeometry args={[0.08, 0.65, 0.9]} />
            <meshBasicMaterial color="#38c9b8" toneMapped={false} />
          </mesh>
        </group>
      ))}
      {/* Swept Wings (flexing upward under +1g unopposed lift!) */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 1.8, -0.6, -2]} rotation={[0, -side * 0.36, side * 0.12]}>
          <mesh position={[side * 9.5, 0, 0]} castShadow material={flatMat("#e6edf5")}>
            <boxGeometry args={[19.5, 0.42, 4.4]} />
          </mesh>
          {/* Upturned cyan winglet */}
          <mesh position={[side * 19.3, 1.15, 0.2]} rotation={[0, 0, -side * 0.22]} material={flatMat("#2898c8")}>
            <boxGeometry args={[0.3, 2.5, 1.6]} />
          </mesh>
          {/* Underslung turbofan engine nacelle */}
          <group position={[side * 6.5, -1.1, -1.4]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow material={flatMat("#edf2f7")}>
              <cylinderGeometry args={[1.15, 1.1, 3.8, 10]} />
            </mesh>
            <mesh position={[0, 0, -1.92]} rotation={[0, 0, fanRot]} material={flatMat("#333d4a")}>
              <boxGeometry args={[1.8, 0.22, 0.1]} />
            </mesh>
          </group>
        </group>
      ))}
      {/* Vertical Tail Fin with Awkward Scale cyan livery + horizontal stabilizers */}
      <mesh position={[0, 4.8, 15.2]} rotation={[-0.35, 0, 0]} castShadow material={flatMat("#2898c8")}>
        <boxGeometry args={[0.45, 7.6, 5.4]} />
      </mesh>
      <mesh position={[0, 1.2, 16.0]} castShadow material={flatMat("#dce4ee")}>
        <boxGeometry args={[12.5, 0.32, 2.8]} />
      </mesh>
    </group>
  );
};

/**
 * Volumetric cloud-punch veil: soft layered icy-white sky clouds rushing past the lens right as the GTA V
 * camera punches upward/downward through the cloud deck between ground worlds and the 150 km India satellite map!
 * Never a dark screen or abrupt cut!
 */
export const GtaCloudVeil: React.FC<{ strength: number; t: number }> = ({ strength, t }) => {
  const k = cl(strength);
  if (k <= 0.01) return null;
  const drift = (t * 40) % 120;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity: k,
        background: `radial-gradient(circle at ${50 + Math.sin(t * 2) * 8}% ${50 + Math.cos(t * 2) * 6}%, rgba(235, 247, 255, 0.96) 0%, rgba(196, 224, 245, 0.94) 55%, rgba(154, 198, 232, 0.92) 100%)`,
      }}
    >
      {/* Subtle fast-moving cloud streaks giving authentic vertical speed rush! */}
      <div
        style={{
          position: "absolute",
          inset: -60,
          opacity: 0.45 * k,
          backgroundImage:
            "radial-gradient(ellipse 340px 140px at 22% 30%, rgba(255,255,255,0.9), transparent 70%), radial-gradient(ellipse 420px 160px at 78% 68%, rgba(255,255,255,0.85), transparent 70%), radial-gradient(ellipse 300px 120px at 52% 20%, rgba(255,255,255,0.9), transparent 70%)",
          transform: `scale(${1 + k * 0.22}) translateY(${drift * 0.25}px)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Sleek non-blocking GTA V character-switch locator pill in bottom-right safe zone (above bottom 150 px!). */
export const GtaSwitchBanner: React.FC<{
  active: boolean;
  from: CastKey;
  to: CastKey;
  customRoute?: string;
}> = ({ active, from, to, customRoute }) => {
  if (!active) return null;
  const dst = CAST[to];
  return (
    <div
      style={{
        position: "absolute",
        right: 48,
        bottom: 174,
        padding: "14px 26px",
        borderRadius: 14,
        background: "rgba(6, 18, 40, 0.82)",
        border: `2px solid ${dst.accent}`,
        boxShadow: glow(dst.accent, 0.7),
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        gap: 14,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          width: 14,
          height: 14,
          borderRadius: 99,
          background: dst.accent,
          boxShadow: glow(dst.accent, 1.0),
        }}
      />
      <div>
        <div style={{ fontFamily: FONT.mono, fontSize: 12, letterSpacing: 2.5, color: C.textDim }}>
          {customRoute ?? `${CAST[from].name} → ${dst.name}`}
        </div>
        <div style={{ fontFamily: FONT.title, fontSize: 22, letterSpacing: 1.5, color: C.text }}>
          {dst.location}
        </div>
      </div>
    </div>
  );
};
