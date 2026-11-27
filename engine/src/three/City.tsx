// Procedural low-poly night city that streams around the camera: infinite street, deterministic per block.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";

export const BLOCK = 22; // metres between buildings along the street
export const STREET_HALF = 13; // building facade distance from centre line

/** One shared window texture: a grid of lit/unlit windows. */
function useWindowTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 1024;
    const g = c.getContext("2d")!;
    g.fillStyle = "#081530"; g.fillRect(0, 0, 512, 1024);
    for (let y = 0; y < 32; y++) for (let x = 0; x < 16; x++) {
      const r = random(`win${x}-${y}`);
      g.fillStyle = r > 0.7 ? (r > 0.93 ? "#bff6ff" : r > 0.8 ? "#ffd9b0" : "#ffc98a") : "#102347";
      g.fillRect(6 + x * 32, 8 + y * 32, 18, 20);
    }
    // pre-made variants by height bucket (10 m steps) so nothing is allocated per frame
    return Array.from({ length: 10 }, (_, k) => {
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(19 / 22, (15 + k * 10) / 48);
      t.offset.set(random(`off${k}x`), random(`off${k}y`));
      return t;
    });
  }, []);
}

export type Building = { key: string; x: number; z: number; w: number; d: number; h: number; tint: number };

export function buildingsAround(camZ: number, behind = 4, ahead = 34, clear?: [number, number]): Building[] {
  const out: Building[] = [];
  const i0 = Math.floor(-camZ / BLOCK) - behind;
  for (let i = i0; i < i0 + behind + ahead; i++) {
    for (const side of [-1, 1]) {
      const s = `${i}:${side}`;
      if (clear && -i * BLOCK > clear[0] && -i * BLOCK < clear[1]) continue;
      const w = 12 + random(s + "w") * 8;
      const h = 14 + Math.pow(random(s + "h"), 1.6) * 70;
      out.push({ key: s, x: side * (STREET_HALF + w / 2), z: -i * BLOCK, w, d: BLOCK - 3, h, tint: random(s + "t") });
    }
  }
  return out;
}

/** day: daylight palette (windows mostly dark, lamps off). clear: [zMin, zMax] stretch with no buildings (a plaza). */
export const City: React.FC<{ camZ: number; day?: boolean; clear?: [number, number] }> = ({ camZ, day = false, clear }) => {
  const tex = useWindowTexture();
  const blds = buildingsAround(camZ, 4, 34, clear);
  const lampsStart = Math.floor(-camZ / 30) - 2;
  return (
    <group>
      {blds.map((b) => {
        const m = tex[Math.min(9, Math.max(0, Math.round((b.h - 15) / 10)))];
        return (
          <mesh key={b.key} position={[b.x, b.h / 2, b.z]}>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial color={day ? (b.tint > 0.5 ? "#9db7d8" : "#c3cfe0") : b.tint > 0.5 ? "#16335f" : "#1b2c52"} emissive="#ffffff" emissiveMap={m}
              emissiveIntensity={day ? 0.12 : 1.0} roughness={0.85} metalness={0.05} />
          </mesh>
        );
      })}
      {/* road, sidewalks */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, camZ - 300]}>
        <planeGeometry args={[2 * STREET_HALF - 6, 1400]} />
        <meshStandardMaterial color={day ? "#4d5a70" : "#1a2d55"} roughness={0.45} metalness={0.35} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} rotation={[-Math.PI / 2, 0, 0]} position={[s * (STREET_HALF - 1.5), 0.15, camZ - 300]}>
          <planeGeometry args={[3, 1400]} />
          <meshStandardMaterial color={day ? "#a7b1c2" : "#2a4b80"} roughness={0.9} />
        </mesh>
      ))}
      {/* lane dashes */}
      {Array.from({ length: 70 }).map((_, k) => {
        const z = Math.floor(camZ / 12) * 12 - k * 12 + 24;
        return (
          <mesh key={k} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, z]}>
            <planeGeometry args={[0.3, 5]} />
            <meshBasicMaterial color={day ? "#f2f2f2" : "#5f9fc0"} />
          </mesh>
        );
      })}
      {/* street lamps: emissive heads, bloom does the glow */}
      {Array.from({ length: 30 }).map((_, k) => {
        const z = -(lampsStart + k) * 30;
        return [-1, 1].map((s) => (
          <group key={`${k}${s}`} position={[s * (STREET_HALF - 2.2), 0, z]}>
            <mesh position={[0, 3.5, 0]}><cylinderGeometry args={[0.12, 0.16, 7, 6]} /><meshStandardMaterial color="#0e2347" /></mesh>
            <mesh position={[-s * 0.9, 7, 0]}><boxGeometry args={[2, 0.15, 0.3]} /><meshStandardMaterial color="#0e2347" /></mesh>
            <mesh position={[-s * 1.7, 6.8, 0]}><sphereGeometry args={[0.35, 10, 8]} /><meshBasicMaterial color={day ? "#d8dde6" : "#ffe2b8"} toneMapped={!day ? false : true} /></mesh>
          </group>
        ));
      })}
    </group>
  );
};
