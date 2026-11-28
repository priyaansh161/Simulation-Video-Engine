// Moon / Mars ground (engine v2): displaced, cratered terrain with real relief + scattered library rocks.
// Built once per (kind, seed). Deterministic (Remotion random). Flat landing pad of radius `pad` at the origin.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { fbm } from "./planetTextures";
import { Model } from "./Model";
import type { ModelName } from "./models";

const KINDS = { moon: { lo: [0.16, 0.16, 0.16], hi: [0.42, 0.41, 0.4], rough: 1 }, mars: { lo: [0.3, 0.13, 0.07], hi: [0.6, 0.32, 0.18], rough: 1 }, europa: { lo: [0.62, 0.66, 0.7], hi: [0.95, 0.97, 0.98], rough: 1 }, titan: { lo: [0.3, 0.19, 0.08], hi: [0.62, 0.4, 0.16], rough: 1 } } as const;
const ROCKS: ModelName[] = ["rockA", "rockB", "rockC", "rockD", "rockE"];

export function terrainHeight(x: number, z: number, seed: number, pad: number, craters: { x: number; z: number; r: number }[]) {
  let h = (fbm(x * 0.012 + seed, z * 0.012, 3, 5) - 0.5) * 14 + (fbm(x * 0.08, z * 0.08 + seed, 7, 3) - 0.5) * 1.2;
  for (const c of craters) {
    const d = Math.hypot(x - c.x, z - c.z) / c.r;
    if (d < 1.4) h += d < 1 ? -c.r * 0.22 * (1 - d * d) : c.r * 0.07 * Math.exp(-((d - 1) * (d - 1)) * 18);
  }
  const k = Math.min(1, Math.max(0, (Math.hypot(x, z) - pad) / (pad * 1.5)));
  return h * k * k * (3 - 2 * k);
}

export const makeCraters = (seed: number, size: number, pad: number) =>
  Array.from({ length: 34 }, (_, i) => ({ x: (random(`cx${seed}${i}`) - 0.5) * size, z: (random(`cz${seed}${i}`) - 0.5) * size, r: 6 + random(`cr${seed}${i}`) ** 2 * 60 })).filter((c) => Math.hypot(c.x, c.z) > pad + c.r);

export const Terrain: React.FC<{ kind?: "moon" | "mars" | "europa" | "titan"; size?: number; seed?: number; pad?: number; rocks?: number; y?: number }> = ({ kind = "moon", size = 600, seed = 1, pad = 12, rocks = 40, y = 0 }) => {
  const { geo, rockList } = useMemo(() => {
    const craters = makeCraters(seed, size, pad);
    const seg = 220, g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position, col = new Float32Array(pos.count * 3), K = KINDS[kind];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i), h = terrainHeight(x, z, seed, pad, craters);
      pos.setY(i, h);
      const t = Math.min(1, Math.max(0, 0.5 + h / 18 + (fbm(x * 0.2, z * 0.2, 11, 3) - 0.5) * 0.5));
      for (let k = 0; k < 3; k++) col[i * 3 + k] = K.lo[k] + (K.hi[k] - K.lo[k]) * t;
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
    const rockList = Array.from({ length: rocks }, (_, i) => {
      const a = random(`ra${seed}${i}`) * Math.PI * 2, d = pad + 4 + random(`rd${seed}${i}`) ** 1.5 * size * 0.45, x = Math.cos(a) * d, z = Math.sin(a) * d;
      return { x, z, y: terrainHeight(x, z, seed, pad, craters) - 0.15, s: 0.4 + random(`rs${seed}${i}`) ** 3 * 4, r: random(`rr${seed}${i}`) * 6.28, m: ROCKS[Math.floor(random(`rm${seed}${i}`) * ROCKS.length)] };
    });
    return { geo: g, rockList };
  }, [kind, size, seed, pad, rocks]);
  return (
    <group position={[0, y, 0]}>
      <mesh geometry={geo}><meshStandardMaterial vertexColors roughness={1} flatShading={false} /></mesh>
      {rockList.map((r, i) => <Model key={i} look="flat" name={r.m} height={r.s} position={[r.x, r.y, r.z]} yaw={r.r} tint={kind === "mars" ? "#b5562b" : kind === "titan" ? "#a8742f" : kind === "europa" ? "#dfe8ee" : "#8a8a88"} />)}
    </group>
  );
};
