// Mixamo character (FBX) with deterministic, speed-blended animation.
// Animation time is set from the video clock every frame (mixer.setTime), never from wall-clock,
// so every render tab produces identical frames.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import { continueRender, delayRender, staticFile } from "remotion";

const cache = new Map<string, Promise<THREE.Group>>();
function loadFBX(file: string) {
  if (!cache.has(file)) cache.set(file, new FBXLoader().loadAsync(staticFile(file)));
  return cache.get(file)!;
}

/** Load several FBX files. The returned `release` must be called once the loaded model has been drawn,
 * otherwise Remotion may capture the frame before the character appears. */
export function useFBXs(files: string[]) {
  const [groups, setGroups] = useState<THREE.Group[] | null>(null);
  const [handle] = useState(() => delayRender(`Loading ${files.join(", ")}`, { timeoutInMilliseconds: 120000 }));
  useEffect(() => {
    Promise.all(files.map(loadFBX)).then(setGroups);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const released = useRef(false);
  const release = () => { if (!released.current) { released.current = true; continueRender(handle); } };
  return { groups, release };
}

/** Remove root motion (hips sliding forward) so code controls where the character goes. */
function inPlace(clip: THREE.AnimationClip) {
  const c = clip.clone();
  for (const tr of c.tracks) {
    if (tr.name.endsWith("Hips.position")) {
      const v = tr.values;
      const x0 = v[0], z0 = v[2];
      for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 2] = z0; }
    }
  }
  return c;
}

export type CharacterProps = {
  /** clip name -> weight (0..1). Names: "idle" | "jog" | "run" | "stumble" */
  weights: Partial<Record<"idle" | "jog" | "run" | "stumble", number>>;
  /** seconds into each clip (usually stride-phase based, so legs match ground speed) */
  times: Partial<Record<"idle" | "jog" | "run" | "stumble", number>>;
  position: THREE.Vector3Tuple;
  rotationY?: number;
  lean?: number;
  glow?: number;
};

export const Remy: React.FC<CharacterProps> = ({ weights, times, position, rotationY = Math.PI, lean = 0, glow = 0 }) => {
  const { groups: g, release } = useFBXs(["models/remy_running.fbx", "models/remy_jog.fbx", "models/remy_idle.fbx", "models/remy_stumble.fbx"]);
  const advance = useThree((st) => st.advance);
  const rig = useMemo(() => {
    if (!g) return null;
    const model = SkeletonUtils.clone(g[0]) as THREE.Group;
    model.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.frustumCulled = false;
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        mats.forEach((mat) => { (mat as THREE.MeshStandardMaterial).roughness = 0.7; });
      }
    });
    // normalise to a real human height regardless of the file's units
    const box = new THREE.Box3().setFromObject(model);
    model.scale.setScalar(1.75 / Math.max(1e-6, box.max.y - box.min.y));
    const mixer = new THREE.AnimationMixer(model);
    const pick = (x: THREE.Group) => x.animations.find((a) => a.duration > 0 && a.tracks.length > 0)!; // skip empty "Take 001"
    const clips = {
      run: inPlace(pick(g[0])),
      jog: inPlace(pick(g[1])),
      idle: inPlace(pick(g[2])),
      stumble: pick(g[3]), // keep its own motion for the gag
    };
    const actions = Object.fromEntries(
      Object.entries(clips).map(([k, c]) => {
        const a = mixer.clipAction(c);
        a.play();
        a.setEffectiveWeight(0);
        return [k, a];
      }),
    ) as Record<keyof typeof clips, THREE.AnimationAction>;
    const mats: THREE.MeshStandardMaterial[] = [];
    model.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => mats.push(x as THREE.MeshStandardMaterial)); });
    return { model, mixer, actions, clips, mats };
  }, [g]);

  useEffect(() => {
    if (!rig) return;
    // draw one frame with the character in place, then let Remotion capture
    requestAnimationFrame(() => { advance(performance.now()); release(); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rig]);

  if (!rig) return null;
  for (const k of Object.keys(rig.actions) as (keyof typeof rig.actions)[]) {
    const a = rig.actions[k];
    a.setEffectiveWeight(weights[k] ?? 0);
    const dur = rig.clips[k].duration;
    a.time = k === "stumble" ? Math.min(dur - 0.001, Math.max(0, times[k] ?? 0)) : (((times[k] ?? 0) % dur) + dur) % dur;
  }
  rig.mixer.update(0); // apply poses for the times we just set
  rig.mats.forEach((m) => { m.emissive?.set("#7fe9ff"); m.emissiveIntensity = glow * 0.5; });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <group rotation={[lean, 0, 0]}>
        <primitive object={rig.model} />
      </group>
    </group>
  );
};

/** Clip lengths (s) for stride-phase maths; filled once loaded. */
export const CLIP_HINT = { runStrideM: 2.6, jogStrideM: 1.6 };
