// Generalised Mixamo actor: any set of clips, deterministic times, optional hip-height lock (for mid-air).
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import { restyle, type Look } from "../kit/Style";
import { continueRender, delayRender, staticFile } from "remotion";

const cache = new Map<string, Promise<THREE.Group>>();
const load = (f: string) => { if (!cache.has(f)) cache.set(f, new FBXLoader().loadAsync(staticFile(f))); return cache.get(f)!; };

/** Which Mixamo character drives every Actor. Switch to "mannequin" once the plain-mannequin FBX set is in public/models/ (see MANNEQUIN SWAP below). */
export const RIG: "remy" | "mannequin" = "remy";
const stems = ["idle", "jog", "running", "stumble", "jump_a", "jump_b", "jump_down", "laying", "look_around", "stand_up"] as const;
const clipFiles = (prefix: string) => ({
  idle: `models/${prefix}_idle.fbx`, jog: `models/${prefix}_jog.fbx`, run: `models/${prefix}_running.fbx`, stumble: `models/${prefix}_stumble.fbx`,
  jumpA: `models/${prefix}_jump_a.fbx`, jumpB: `models/${prefix}_jump_b.fbx`, jumpDown: `models/${prefix}_jump_down.fbx`,
  laying: `models/${prefix}_laying.fbx`, lookAround: `models/${prefix}_look_around.fbx`, standUp: `models/${prefix}_stand_up.fbx`,
});
void stems;
/*
 * MANNEQUIN SWAP (replace Remy with Mixamo's plain "Y Bot"): in Mixamo pick the character "Y Bot" (featureless mannequin),
 * download these 10 animations as FBX Binary, 30 fps, "Without Skin" (the first one, idle, "With Skin") and save as
 * engine/public/models/mannequin_<stem>.fbx with stems: idle, jog, running, stumble, jump_a, jump_b, jump_down, laying, look_around, stand_up
 * (same Mixamo animation names Remy used). Then: set RIG = "mannequin" above, run `remotion still ClipInfo` to measure the jump clip,
 * put the numbers into CLIP_BY_RIG.mannequin in videos/v001/timeline.ts. restyle(..., mannequin=true) already flattens his colour.
 */
export const REMY_CLIPS = clipFiles(RIG === "remy" ? "remy" : "mannequin");
export type ClipName = keyof typeof REMY_CLIPS;

/** One active pose: a clip at a normalised time 0..1 (or loop seconds), with a weight. */
export type Pose = { clip: ClipName; t: number; normalized?: boolean; weight?: number };

export const Actor: React.FC<{
  poses: Pose[];
  position: THREE.Vector3Tuple;
  rotation?: THREE.Vector3Tuple;
  lockHipY?: boolean; // keep the hips at standing height (clip's own vertical motion removed), e.g. mid-air
  height?: number;
  emissive?: number;
  /** Plant the lowest foot exactly on `position.y` (the platform's real top). Default: on whenever the hips are not locked (i.e. not mid-air). */
  groundLock?: boolean;
  /** Art style: turns Remy into a faceless mannequin in the chosen look. */
  look?: Look;
}> = ({ poses, position, rotation = [0, Math.PI, 0], lockHipY = false, height = 1.75, emissive = 0, groundLock, look }) => {
  const names = Object.keys(REMY_CLIPS) as ClipName[];
  const [groups, setGroups] = useState<THREE.Group[] | null>(null);
  const [handle] = useState(() => delayRender("Loading Remy clips", { timeoutInMilliseconds: 180000 }));
  const released = useRef(false);
  const advance = useThree((s) => s.advance);
  useEffect(() => { Promise.all(names.map((n) => load(REMY_CLIPS[n]))).then(setGroups); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rig = useMemo(() => {
    if (!groups) return null;
    const model = SkeletonUtils.clone(groups[0]) as THREE.Group;
    const box = new THREE.Box3().setFromObject(model);
    model.scale.setScalar(height / Math.max(1e-6, box.max.y - box.min.y));
    if (look) restyle(model, look, true);
    const mats: THREE.MeshStandardMaterial[] = [];
    let hips: THREE.Bone | null = null;
    const feet: THREE.Object3D[] = [];
    model.traverse((o) => {
      if (/(Foot|ToeBase|Toe_End)$/.test(o.name)) feet.push(o);
      const m = o as THREE.Mesh;
      if (m.isMesh) { m.frustumCulled = false; (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => mats.push(x as THREE.MeshStandardMaterial)); }
      if ((o as THREE.Bone).isBone && o.name.endsWith("Hips")) hips = o as THREE.Bone;
    });
    const mixer = new THREE.AnimationMixer(model);
    const actions = {} as Record<ClipName, THREE.AnimationAction>;
    const durs = {} as Record<ClipName, number>;
    names.forEach((n, i) => {
      const src = groups[i].animations.find((a) => a.duration > 0 && a.tracks.length > 0)!.clone();
      for (const tr of src.tracks) if (tr.name.endsWith("Hips.position")) { // remove horizontal root motion
        const v = tr.values, x0 = v[0], z0 = v[2];
        for (let k = 0; k < v.length; k += 3) { v[k] = x0; v[k + 2] = z0; }
      }
      const a = mixer.clipAction(src); a.play(); a.setEffectiveWeight(0);
      actions[n] = a; durs[n] = src.duration;
    });
    // standing hip height from idle, for lockHipY
    actions.idle.setEffectiveWeight(1); actions.idle.time = 0; mixer.update(0);
    const standY = hips ? (hips as THREE.Bone).position.y : 0;
    const lowFoot = () => { model.updateMatrixWorld(true); let m = Infinity; const v = new THREE.Vector3(); feet.forEach((f) => { m = Math.min(m, f.getWorldPosition(v).y); }); return m; };
    const restFoot = lowFoot(); // lowest foot joint height when standing on the floor (sole offset)
    actions.idle.setEffectiveWeight(0);
    return { model, mixer, actions, durs, mats, hips: hips as THREE.Bone | null, standY, lowFoot, restFoot };
  }, [groups, height, look]);

  useEffect(() => { if (rig && !released.current) requestAnimationFrame(() => { advance(performance.now()); released.current = true; continueRender(handle); }); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rig]);
  if (!rig) return null;

  const total = poses.reduce((s, p) => s + (p.weight ?? 1), 0) || 1;
  for (const n of names) rig.actions[n].setEffectiveWeight(0);
  for (const p of poses) {
    const a = rig.actions[p.clip], d = rig.durs[p.clip];
    a.setEffectiveWeight((p.weight ?? 1) / total);
    a.time = p.normalized ? Math.min(d - 1e-3, Math.max(0, p.t * d)) : ((p.t % d) + d) % d;
  }
  rig.mixer.update(0);
  if (lockHipY && rig.hips) rig.hips.position.y = rig.standY;
  // foot contact: shift so the lowest foot joint sits at its standing height above `position.y`
  const dy = (groundLock ?? !lockHipY) && rig.restFoot < Infinity ? rig.restFoot - rig.lowFoot() : 0;
  rig.mats.forEach((m) => { m.emissive?.set("#7fe9ff"); m.emissiveIntensity = emissive; });
  return (
    <group position={[position[0], position[1] + dy, position[2]]} rotation={rotation}>
      <primitive object={rig.model} />
    </group>
  );
};
