// Aerial city for views from high up (engine v2): a street-grid ground texture (roads, blocks, parks, repeating every 1200 m)
// plus an InstancedMesh of buildings on the same grid, dense and tall downtown. From a distance you see tiny streets and blocks, not a flat plane.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";

const PITCH = 60, ROAD = 12, TILE = 1200, N = TILE / PITCH; // 20 blocks per tile
const PAL = ["#d9c7a8", "#c9855f", "#8fb3d1", "#e8e1d4", "#b86b5a", "#9bb8a0", "#e0b36a", "#a8a3b8", "#cfd6dd"];
const cell = (i: number) => ((i % N) + N) % N;
const isPark = (i: number, j: number) => random(`park${cell(i)},${cell(j)}`) > 0.87;

function groundTexture() {
  const S = 1024, k = S / TILE, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d")!;
  g.fillStyle = "#6b717b"; g.fillRect(0, 0, S, S); // asphalt everywhere, blocks painted on top
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const park = isPark(i, j), main = i % 5 === 0 || j % 5 === 0;
    g.fillStyle = park ? (random(`pk${i}${j}`) > 0.5 ? "#5fa84a" : "#4f9a40") : ["#d3cebf", "#c8c3b4", "#dedacd"][Math.floor(random(`bc${i}${j}`) * 3)];
    const m = (main ? ROAD * 1.6 : ROAD) / 2; // block spans from this road line to the next
    g.fillRect((i * PITCH + m) * k, (j * PITCH + m) * k, (PITCH - 2 * m) * k, (PITCH - 2 * m) * k);
    if (park) { g.fillStyle = "#3f8a34"; for (let t = 0; t < 4; t++) g.fillRect((i * PITCH + 10 + random(`tx${i}${j}${t}`) * 36) * k, (j * PITCH + 10 + random(`tz${i}${j}${t}`) * 36) * k, 5 * k, 5 * k); }
  }
  g.strokeStyle = "rgba(244,233,168,0.65)"; g.lineWidth = Math.max(1, 0.7 * k); g.setLineDash([3 * k, 3 * k]); // lane dashes on main roads
  for (let i = 0; i < N; i += 5) { g.beginPath(); g.moveTo(i * PITCH * k, 0); g.lineTo(i * PITCH * k, S); g.stroke(); g.beginPath(); g.moveTo(0, i * PITCH * k); g.lineTo(S, i * PITCH * k); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export const AerialCity: React.FC<{ radius?: number; hMax?: number; hole?: number; opacity?: number; planeSize?: number; y?: number }> = ({ radius = 4200, hMax = 190, hole = 90, opacity = 1, planeSize = 120000, y = -0.6 }) => {
  const tex = useMemo(() => { const t = groundTexture(); t.repeat.set(planeSize / TILE, planeSize / TILE); return t; }, [planeSize]);
  const mesh = useMemo(() => {
    const cells: { x: number; z: number; w: number; d: number; h: number; col: string }[] = [];
    const R = Math.ceil(radius / PITCH);
    for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) {
      const cx = i * PITCH + PITCH / 2, cz = j * PITCH + PITCH / 2, dist = Math.hypot(cx, cz);
      if (dist > radius || dist < hole || isPark(i, j)) continue;
      const main = (i % 5 === 0) || (j % 5 === 0) || ((i + 1) % 5 === 0) || ((j + 1) % 5 === 0);
      const inset = main ? 12 : 8, size = PITCH - 2 * inset - 2, core = Math.max(0, 1 - dist / (radius * 0.55));
      const sub = random(`sub${i},${j}`) > 0.55 ? 2 : 1, hh = (u: number) => 7 + (random(`bh${i},${j},${u}`) ** 2.4) * hMax * (0.12 + core * 0.9) + core * 20;
      for (let u = 0; u < sub; u++) {
        const sx = sub === 2 ? size / 2 - 1 : size, ox = sub === 2 ? (u ? 1 : -1) * (size / 4 + 0.5) : 0;
        cells.push({ x: cx + ox - 0, z: cz, w: sx, d: size * (0.7 + random(`bd${i}${j}${u}`) * 0.3), h: hh(u), col: PAL[Math.floor(random(`bc2${i},${j},${u}`) * PAL.length)] });
      }
    }
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ flatShading: true, roughness: 1 }), cells.length);
    const m = new THREE.Matrix4(), c = new THREE.Color();
    cells.forEach((b, n) => { m.compose(new THREE.Vector3(b.x, b.h / 2, b.z), new THREE.Quaternion(), new THREE.Vector3(b.w, b.h, b.d)); im.setMatrixAt(n, m); im.setColorAt(n, c.set(b.col).offsetHSL(0, 0, (random(`bl${n}`) - 0.5) * 0.1)); });
    im.frustumCulled = false; return im;
  }, [radius, hMax, hole]);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]}><planeGeometry args={[planeSize, planeSize]} /><meshStandardMaterial map={tex} roughness={1} transparent={opacity < 1} opacity={opacity} depthWrite={opacity >= 1} /></mesh>
      <primitive object={mesh} />
    </>
  );
};
