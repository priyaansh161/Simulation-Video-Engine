// Loader for the GLB model library. Normalises any model to a target height, feet-on-origin, so
// `position.y + height` is its exact top surface (use `topOf()` for platforms Remy lands on).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import { useThree } from "@react-three/fiber";
import { continueRender, delayRender, staticFile } from "remotion";
import { restyle, type Look } from "../kit/Style";
import { MODELS, type ModelName } from "./models";
import { PRIMS } from "./Flat";

const cache = new Map<string, Promise<THREE.Group>>();
const load = (file: string) => { if (!cache.has(file)) cache.set(file, new GLTFLoader().loadAsync(staticFile(file)).then((g) => g.scene)); return cache.get(file)!; };

/** Exact top surface of a model placed at `base` y with the given height. */
export const topOf = (base: number, name: ModelName, height?: number) => base + (height ?? MODELS[name].h);

/** The pack's items live under the first node that has more than one child. */
function packParent(root: THREE.Object3D) { let n = root; while (n.children.length === 1) n = n.children[0]; return n; }

export const Model: React.FC<{
  name: ModelName; position?: THREE.Vector3Tuple; height?: number; yaw?: number; tint?: string; emissive?: number; scaleXZ?: number; look?: Look;
}> = ({ name, position = [0, 0, 0], height, yaw = 0, tint, emissive = 0, scaleXZ = 1, look }) => {
  // ENGINE v3 RULE: everything is built from flat primitives in code (Flat.tsx). The GLB path below is a legacy fallback only.
  const Prim = PRIMS[name];
  if (Prim) {
    const natural = (MODELS[name] as { h: number }).h, k = (height ?? natural) / natural;
    return <group position={position} rotation={[0, yaw, 0]} scale={[k * scaleXZ, k, k * scaleXZ]}><Prim tint={tint} seed={yaw} /></group>;
  }
  return <GlbModel name={name} position={position} height={height} yaw={yaw} tint={tint} emissive={emissive} scaleXZ={scaleXZ} look={look} />;
};

const GlbModel: React.FC<{
  name: ModelName; position: THREE.Vector3Tuple; height?: number; yaw: number; tint?: string; emissive: number; scaleXZ: number; look?: Look;
}> = ({ name, position, height, yaw, tint, emissive, scaleXZ, look }) => {
  const def = MODELS[name] as { file: string; h: number; pick?: number[]; yaw?: number };
  const [src, setSrc] = useState<THREE.Group | null>(null);
  const [handle] = useState(() => delayRender(`model ${name}`, { timeoutInMilliseconds: 120000 }));
  const advance = useThree((s) => s.advance);
  useEffect(() => { load(def.file).then((g) => setSrc(g)); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // release the render only after the loaded model has been committed and drawn once (else blank frames)
  useEffect(() => { if (src) requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);
  const obj = useMemo(() => {
    if (!src) return null;
    const root = SkeletonUtils.clone(src) as THREE.Group;
    if (def.pick) { const p = packParent(root); const keep = def.pick.map((i) => p.children[i]); [...p.children].forEach((c) => { if (!keep.includes(c)) p.remove(c); }); }
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3()), ctr = box.getCenter(new THREE.Vector3());
    const s = (height ?? def.h) / Math.max(1e-6, size.y);
    const wrap = new THREE.Group();
    root.position.set(-ctr.x, -box.min.y, -ctr.z);
    const inner = new THREE.Group(); inner.add(root); inner.scale.set(s * scaleXZ, s, s * scaleXZ);
    wrap.add(inner);
    root.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh) return;
      m.frustumCulled = false;
      m.material = (Array.isArray(m.material) ? m.material : [m.material]).map((mt) => {
        const sm = (mt as THREE.MeshStandardMaterial).clone(); sm.side = THREE.DoubleSide;
        if (sm.map && sm.alphaTest === 0 && sm.transparent) sm.alphaTest = 0.4;
        if (tint && sm.color) sm.color.lerp(new THREE.Color(tint), 0.35);
        if (emissive && sm.map) { sm.emissive = new THREE.Color("#ffd27a"); sm.emissiveMap = sm.map; sm.emissiveIntensity = emissive; }
        return sm;
      }) as THREE.Material[];
      if (Array.isArray(m.material) && m.material.length === 1) m.material = m.material[0];
    });
    if (look) restyle(root, look);
    return wrap;
  }, [src, name, height, tint, emissive, scaleXZ, look]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!obj) return null;
  return <group position={position} rotation={[0, yaw + (def.yaw ?? 0), 0]}><primitive object={obj} /></group>;
};
