// Procedural flat-style buildings (channel look): boxes with banded colours, a clean lit/unlit window grid, roof slab, parapet, antenna.
// No photo textures, so they always match trees and cars. Roof top = position.y + h (+0.5 parapet slab).
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { withJitter } from "./Flat";

const WALLS = ["#d9c7a8", "#c9855f", "#8fb3d1", "#e8e1d4", "#b86b5a", "#9bb8a0", "#e0b36a", "#a8a3b8"];
const texCache = new Map<string, THREE.CanvasTexture>();
function facade(cols: number, rows: number, wall: string, seed: string) {
  const key = `${cols}-${rows}-${wall}-${seed}`;
  if (!texCache.has(key)) {
    const cw = 32, ch = 40, c = document.createElement("canvas"); c.width = cols * cw; c.height = rows * ch;
    const g = c.getContext("2d")!; g.fillStyle = wall; g.fillRect(0, 0, c.width, c.height);
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const lit = random(`${seed}${r}${k}`) > 0.62;
      g.fillStyle = lit ? "#ffe9a6" : "#4d7aa8"; g.fillRect(k * cw + 7, r * ch + 8, cw - 14, ch - 16);
      g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(k * cw + 7, r * ch + ch - 10, cw - 14, 2);
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.anisotropy = 4; texCache.set(key, t);
  }
  return texCache.get(key)!;
}

export const FlatBuilding: React.FC<{ position: [number, number, number]; w?: number; d?: number; h?: number; seed?: string; wall?: number; antenna?: boolean }> = ({ position, w = 10, d = 10, h = 30, seed = "b", wall, antenna }) => {
  const col = WALLS[(wall ?? Math.floor(random(seed + "w") * WALLS.length)) % WALLS.length];
  const mats = useMemo(() => {
    const cols = Math.max(2, Math.round(w / 2.6)), rows = Math.max(2, Math.round(h / 3.2)), colsD = Math.max(2, Math.round(d / 2.6));
    const side = (c: number) => withJitter(new THREE.MeshStandardMaterial({ map: facade(c, rows, col, seed + c), roughness: 1, flatShading: true }), 3.2);
    const roof = new THREE.MeshStandardMaterial({ color: "#6b7280", roughness: 1 });
    return [side(colsD), side(colsD), roof, roof, side(cols), side(cols)]; // box faces: +x -x +y -y +z -z
  }, [w, d, h, col, seed]);
  const aH = (antenna ?? h > 40) ? Math.max(3, h * 0.12) : 0;
  return (
    <group position={position}>
      <mesh position={[0, h / 2, 0]} material={mats} castShadow receiveShadow><boxGeometry args={[w, h, d]} /></mesh>
      <mesh position={[0, h + 0.25, 0]} castShadow><boxGeometry args={[w + 0.6, 0.5, d + 0.6]} /><meshStandardMaterial color="#e9eef2" roughness={1} flatShading /></mesh>
      {aH > 0 && <mesh position={[w * 0.2, h + 0.5 + aH / 2, d * 0.1]} castShadow><boxGeometry args={[0.35, aH, 0.35]} /><meshStandardMaterial color="#c9d2da" flatShading /></mesh>}
    </group>
  );
};

/** Small house: walls with windows + 4-sided pitched roof + door. */
export const FlatHouse: React.FC<{ position: [number, number, number]; yaw?: number; seed?: string; roof?: string }> = ({ position, yaw = 0, seed = "h", roof }) => {
  const wall = WALLS[Math.floor(random(seed + "hw") * 4)], rc = roof ?? ["#8a3b32", "#4d5b73", "#6b4a35"][Math.floor(random(seed + "hr") * 3)];
  const mat = useMemo(() => withJitter(new THREE.MeshStandardMaterial({ map: facade(4, 2, wall, seed), roughness: 1, flatShading: true }), 1.6), [wall, seed]);
  return (
    <group position={position} rotation={[0, yaw, 0]}>
      <mesh position={[0, 2.6, 0]} material={mat} castShadow receiveShadow><boxGeometry args={[9, 5.2, 7]} /></mesh>
      <mesh position={[0, 5.2 + 1.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[6.9, 3.2, 4]} /><meshStandardMaterial color={rc} roughness={1} flatShading /></mesh>
      <mesh position={[0, 1.1, 3.52]}><boxGeometry args={[1.3, 2.2, 0.1]} /><meshStandardMaterial color="#5a3b2a" flatShading /></mesh>
    </group>
  );
};

/** A seeded row of buildings (skyline) between x0 and x1 at depth z. */
export const FlatSkyline: React.FC<{ z: number; x0: number; x1: number; seed: string; hMin?: number; hMax?: number; gap?: number }> = ({ z, x0, x1, seed, hMin = 18, hMax = 60, gap = 3 }) => {
  const items = useMemo(() => {
    const out: { x: number; w: number; d: number; h: number; i: number }[] = []; let x = x0, i = 0;
    while (x < x1) { const w = 8 + random(`${seed}w${i}`) * 10; out.push({ x: x + w / 2, w, d: 9 + random(`${seed}d${i}`) * 8, h: hMin + random(`${seed}h${i}`) ** 1.4 * (hMax - hMin), i }); x += w + gap; i++; }
    return out;
  }, [x0, x1, seed, hMin, hMax, gap]);
  return <>{items.map((b) => <FlatBuilding key={b.i} position={[b.x, 0, z]} w={b.w} d={b.d} h={b.h} seed={`${seed}${b.i}`} />)}</>;
};
