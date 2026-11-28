// Spiky low-poly grass tufts (flat look signature). Deterministic scatter of dark/bright cones on the ground.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";

export const Tufts: React.FC<{ count?: number; area?: number; avoid?: number }> = ({ count = 900, area = 70, avoid = 5 }) => {
  const mesh = useMemo(() => {
    const geo = new THREE.ConeGeometry(0.12, 0.6, 4), mat = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 1 });
    const im = new THREE.InstancedMesh(geo, mat, count), m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      let x = (random(`tx${i}`) - 0.5) * area * 2, z = (random(`tz${i}`) - 0.5) * area * 2 - 6;
      if (Math.abs(z + 2) < avoid) z += (z > -2 ? 1 : -1) * (avoid + 1); // keep the road clear
      const s = 0.6 + random(`ts${i}`) * 1.4;
      q.setFromEuler(new THREE.Euler((random(`ta${i}`) - 0.5) * 0.4, random(`tb${i}`) * 6, (random(`tc${i}`) - 0.5) * 0.4));
      m.compose(new THREE.Vector3(x, 0.25 * s, z), q, new THREE.Vector3(s, s, s)); im.setMatrixAt(i, m);
      im.setColorAt(i, c.setHSL(0.3 + random(`th${i}`) * 0.05, 0.6, 0.12 + random(`tl${i}`) * 0.25));
    }
    im.castShadow = true; im.frustumCulled = false; return im;
  }, [count, area, avoid]);
  return <primitive object={mesh} />;
};
