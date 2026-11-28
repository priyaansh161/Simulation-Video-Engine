// Cheap flat-look city: one InstancedMesh of palette boxes scattered on a ring (for views from high up). Engine v2.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";

const PAL = ["#d9c7a8", "#c9855f", "#8fb3d1", "#e8e1d4", "#b86b5a", "#9bb8a0", "#e0b36a", "#a8a3b8"];
export const FlatCity: React.FC<{ count?: number; rInner?: number; rOuter?: number; hMax?: number; seed?: string; avoid?: [number, number, number][] }> = ({ count = 1400, rInner = 60, rOuter = 3000, hMax = 90, seed = "fc", avoid = [] }) => {
  const mesh = useMemo(() => {
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ flatShading: true, roughness: 1 }), count);
    const m = new THREE.Matrix4(), c = new THREE.Color(); let n = 0;
    for (let i = 0; i < count * 2 && n < count; i++) {
      const a = random(`${seed}a${i}`) * Math.PI * 2, d = rInner + random(`${seed}d${i}`) ** 0.8 * (rOuter - rInner), x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (avoid.some(([ax, az, ar]) => Math.hypot(x - ax, z - az) < ar)) continue;
      const w = 10 + random(`${seed}w${i}`) * 26, dd = 10 + random(`${seed}e${i}`) * 26, h = 6 + random(`${seed}h${i}`) ** 2.2 * hMax * (1.2 - d / rOuter);
      m.compose(new THREE.Vector3(x, h / 2, z), new THREE.Quaternion(), new THREE.Vector3(w, h, dd)); im.setMatrixAt(n, m);
      im.setColorAt(n, c.set(PAL[Math.floor(random(`${seed}c${i}`) * PAL.length)]).offsetHSL(0, 0, (random(`${seed}l${i}`) - 0.5) * 0.12)); n++;
    }
    im.count = n; im.frustumCulled = false; return im;
  }, [count, rInner, rOuter, hMax, seed, avoid]);
  return <primitive object={mesh} />;
};
