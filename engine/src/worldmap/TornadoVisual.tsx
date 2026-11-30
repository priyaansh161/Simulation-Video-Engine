// Cartoony tornado that fits the flat low-poly world: a stack of tapered, semi-transparent faceted rings (the funnel) twisting at different
// speeds and snaking sideways, a dusty debris skirt at the base, white wind streaks and a dark cap cloud. No textures, ~120 flat meshes.
// `core` is the radius of maximum wind (same number the physics uses), so the funnel is the size of the real wind field.
import React from "react";
import * as THREE from "three";
import { flatMat } from "../three/Flat";

const tm = new Map<string, THREE.Material>();
const tmat = (c: string, o: number) => { const k = `${c}${o}`; if (!tm.has(k)) tm.set(k, new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 1, transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false })); return tm.get(k)!; };

const N = 16;
export const TornadoVisual: React.FC<{ x: number; z: number; t: number; core?: number; height?: number; strength?: number }> = ({ x, z, t, core = 22, height = 130, strength = 1 }) => {
  const H = height, layerH = H / N, rAt = (y: number) => core * (0.3 + 1.5 * Math.pow(y / H, 1.6));
  return (
    <group position={[x, 0, z]}>
      {Array.from({ length: N }, (_, k) => {
        const y0 = k * layerH, y1 = y0 + layerH + 0.4, wob = k / N, ox = Math.sin(k * 0.5 - t * 1.8) * core * 0.45 * wob, oz = Math.cos(k * 0.45 - t * 1.5) * core * 0.4 * wob;
        return (
          <mesh key={k} position={[ox, (y0 + y1) / 2, oz]} rotation={[0, t * (5.5 - k * 0.22) * strength + k * 0.6, 0]} material={tmat(k % 2 ? "#a4adb5" : "#7f8995", 0.8)}>
            <cylinderGeometry args={[rAt(y1), rAt(y0), y1 - y0, 9, 1, true]} />
          </mesh>
        );
      })}
      {Array.from({ length: 8 }, (_, i) => { // small dust skirt hugging the ground (kept low and thin so the damage stays visible)
        const a = (i / 8) * Math.PI * 2 + t * 3.2, r = core * (0.7 + (i % 3) * 0.25), s = core * (0.08 + (i % 4) * 0.02);
        return <mesh key={`d${i}`} position={[Math.cos(a) * r, s * 0.35, Math.sin(a) * r]} scale={[1, 0.5, 1]} material={tmat(i % 2 ? "#8a7a62" : "#a39580", 0.32)}><icosahedronGeometry args={[s, 0]} /></mesh>;
      })}
      {Array.from({ length: 22 }, (_, i) => { // wind streaks (flat white bars flying around the funnel)
        const y = ((i * 37) % 100) / 100 * H * 0.9 + 4, r = rAt(y) * (1.05 + (i % 3) * 0.12), a = (i / 22) * Math.PI * 2 + t * (6 + (i % 4)) ;
        return <mesh key={`w${i}`} position={[Math.cos(a) * r, y, Math.sin(a) * r]} rotation={[0, -a, 0]} material={tmat("#f2f4f6", 0.85)}><boxGeometry args={[core * 0.45, 0.35, 0.35]} /></mesh>;
      })}
      {Array.from({ length: 5 }, (_, i) => { // small dark cap cloud (just a lid on the funnel, never a roof over the scene)
        const a = (i / 5) * Math.PI * 2 + t * 0.25, r = rAt(H) * (0.3 + (i % 2) * 0.22);
        return <mesh key={`c${i}`} position={[Math.cos(a) * r, H + 3, Math.sin(a) * r]} scale={[1, 0.4, 1]} material={flatMat("#59616b")}><icosahedronGeometry args={[core * (0.75 + (i % 3) * 0.12), 0]} /></mesh>;
      })}
    </group>
  );
};
