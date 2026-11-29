// Planets as PAINTED LOW-POLY BALLS (engine v4): no image textures. A faceted icosphere whose triangles are coloured by a
// per-planet paint function (bands, caps, continents, maria), flat shaded. <PlanetBall kind="jupiter" radius spin position />.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { SOLAR, type PlanetKind } from "../worldmap/solarSystem";

type Paint = (d: THREE.Vector3) => string;
const hash = (a: number, b: number, c: number, s: string) => random(`${s}${Math.round(a * 6)},${Math.round(b * 6)},${Math.round(c * 6)}`);
/** Cheap blob noise on the sphere: nearest-cell random, 2 octaves. */
const blob = (d: THREE.Vector3, s: string, f = 2.2) => 0.6 * hash(d.x * f, d.y * f, d.z * f, s) + 0.4 * hash(d.x * f * 2.1, d.y * f * 2.1, d.z * f * 2.1, s + "b");
const band = (lat: number, cols: string[]) => cols[Math.max(0, Math.min(cols.length - 1, Math.floor(((lat + 1) / 2) * cols.length)))];

const PAINT: Record<PlanetKind, Paint> = {
  mercury: (d) => (blob(d, "mc", 3) > 0.74 ? "#6f6a66" : blob(d, "mq", 5) > 0.7 ? "#b3aca4" : "#938d86"),
  venus: (d) => { const w = Math.sin(d.y * 9 + blob(d, "vn", 1.4) * 3); return w > 0.35 ? "#f6ecc9" : w > -0.2 ? "#e9d49a" : "#d9bd7c"; },
  earth: (d) => {
    const lat = Math.abs(d.y); if (lat > 0.88) return "#f2f6fa";
    const land = blob(d, "ec", 1.5) + 0.1 * Math.sin(d.x * 4);
    if (land > 0.62) return lat > 0.7 ? "#d8e0d0" : blob(d, "ed", 3) > 0.55 ? "#c9b27a" : "#4f9a46";
    return blob(d, "eo", 5) > 0.8 ? "#5ea3d8" : "#2f6fc0";
  },
  moon: (d) => (blob(d, "mm", 1.5) > 0.66 ? "#85858a" : blob(d, "mk", 4.5) > 0.78 ? "#a9a9ac" : "#c9c9cc"),
  mars: (d) => { if (Math.abs(d.y) > 0.9) return "#f4f1ec"; return blob(d, "mr", 1.7) > 0.62 ? "#8a4a30" : blob(d, "mz", 4) > 0.7 ? "#c2683a" : "#cf7a46"; },
  jupiter: (d) => {
    if (d.z > 0.78 && d.y < -0.18 && d.y > -0.4 && d.x > -0.25 && d.x < 0.25) return "#c8502f"; // great red spot (faces +z)
    return band(d.y + (blob(d, "jw", 3) - 0.5) * 0.06, ["#e9d9bc", "#c98b55", "#f0e2c6", "#a9704a", "#e8c79a", "#c58a5e", "#f0e2c6", "#b98355", "#e9d9bc"]);
  },
  saturn: (d) => band(d.y + (blob(d, "sw", 3) - 0.5) * 0.04, ["#e8d49a", "#d6bc7c", "#f0e0aa", "#cfb372", "#e6cf92", "#d9c083", "#efdba3"]),
  uranus: (d) => (Math.abs(d.y) > 0.8 ? "#a9e6ec" : blob(d, "ur", 2) > 0.7 ? "#8fd8e2" : "#9ee0e8"),
  neptune: (d) => (Math.abs(d.y + 0.15) < 0.07 ? "#7fa8ff" : blob(d, "nb", 2) > 0.72 ? "#3a5fd0" : "#2c4fb8"),
  sun: () => "#ffd24a",
};

const geoCache = new Map<string, THREE.BufferGeometry>();
/** Faceted painted sphere (unit radius). detail 2 = 320 triangles: clearly low-poly yet round. */
export function paintedSphere(kind: PlanetKind, detail = 2) {
  const key = `${kind}${detail}`;
  if (!geoCache.has(key)) {
    const g = new THREE.IcosahedronGeometry(1, detail).toNonIndexed(), pos = g.attributes.position, col = new Float32Array(pos.count * 3);
    const c = new THREE.Color(), d = new THREE.Vector3(), v = new THREE.Vector3(), paint = PAINT[kind];
    for (let t = 0; t < pos.count; t += 3) {
      d.set(0, 0, 0); for (let k = 0; k < 3; k++) d.add(v.set(pos.getX(t + k), pos.getY(t + k), pos.getZ(t + k)));
      d.normalize(); c.set(paint(d)); c.offsetHSL(0, 0, (hash(d.x, d.y, d.z, kind + "j") - 0.5) * 0.04); // faint facet jitter
      for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (t + k) * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    geoCache.set(key, g);
  }
  return geoCache.get(key)!;
}

const BALL_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, metalness: 0 });

export const PlanetBall: React.FC<{
  kind: PlanetKind; radius: number; spin?: number; position?: [number, number, number]; tilt?: boolean; detail?: number; glow?: string; ring?: boolean;
}> = ({ kind, radius, spin = 0, position = [0, 0, 0], tilt = true, detail = 2, glow, ring = true }) => {
  const geo = useMemo(() => paintedSphere(kind, kind === "sun" ? 3 : detail), [kind, detail]);
  const td = SOLAR[kind].tiltDeg, tiltRad = tilt ? (Math.min(td, 90) * Math.PI) / 180 * (td > 90 ? -1 : 1) : 0;
  const halo = glow ?? (kind === "earth" ? "#6fb4ff" : kind === "venus" ? "#fff0b8" : undefined);
  const ringMats = useMemo(() => [["#cdb780", 0.95], ["#8f7f5c", 0.9], ["#e0cd98", 0.85]].map(([c, o]) => new THREE.MeshStandardMaterial({ color: c as string, flatShading: true, roughness: 1, side: THREE.DoubleSide, transparent: true, opacity: o as number })), []);
  return (
    <group position={position} rotation={[0, 0, tiltRad]}>
      {kind === "sun" ? (
        <>
          <mesh geometry={geo} scale={radius}><meshBasicMaterial vertexColors toneMapped={false} /></mesh>
          {[1.18, 1.5, 2.0].map((s, i) => <mesh key={i} scale={radius * s}><icosahedronGeometry args={[1, 2]} /><meshBasicMaterial color="#ffb53a" transparent opacity={[0.28, 0.14, 0.07][i]} side={THREE.BackSide} depthWrite={false} toneMapped={false} /></mesh>)}
        </>
      ) : (
        <mesh geometry={geo} scale={radius} rotation={[0, spin, 0]} material={BALL_MAT} castShadow receiveShadow />
      )}
      {halo && <mesh scale={radius * 1.04}><icosahedronGeometry args={[1, 2]} /><meshBasicMaterial color={halo} transparent opacity={0.16} side={THREE.BackSide} depthWrite={false} /></mesh>}
      {kind === "saturn" && ring && (
        <group rotation={[Math.PI / 2, 0, 0]}>
          {[[1.25, 1.55], [1.6, 1.78], [1.84, 2.3]].map(([a, b], i) => <mesh key={i} material={ringMats[i]}><ringGeometry args={[radius * a, radius * b, 40]} /></mesh>)}
        </group>
      )}
    </group>
  );
};

/** Flat orbit track (thin annulus in the xz plane). */
export const OrbitRing: React.FC<{ radius: number; color?: string; opacity?: number; thickness?: number; y?: number }> = ({ radius, color = "#6fd8ff", opacity = 0.5, thickness, y = 0 }) => {
  const w = thickness ?? Math.max(0.15, radius * 0.003);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]}>
      <ringGeometry args={[radius - w / 2, radius + w / 2, 96]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
    </mesh>
  );
};
