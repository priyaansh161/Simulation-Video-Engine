// High-performance flat low-poly renderer for BakedPiece[] (engine v4).
// Batches thousands of destructible LEGO-style pieces & their sub-parts into ~7 InstancedMesh draw calls
// with real shadows, flat shading, and subtle deterministic pre-break wind rattle/sway.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import type { Baked, BakedPiece, PieceShape, V3 } from "../physics/sim";

type BucketKey = "box" | "glow" | "ico" | "cone4" | "cone7" | "cyl6" | "cyl8" | "taper6";
const BUCKET_KEYS: BucketKey[] = ["box", "glow", "ico", "cone4", "cone7", "cyl6", "cyl8", "taper6"];

type DrawSlot = {
  pieceIdx: number;
  bucket: BucketKey;
  slotIdx: number;
  localMat: THREE.Matrix4;
  color: string;
};

function bucketAndScale(shape: PieceShape, glow?: boolean): { bucket: BucketKey; scale: V3 } {
  if (shape.kind === "box") {
    return { bucket: glow ? "glow" : "box", scale: shape.size };
  }
  if (shape.kind === "ball") {
    return { bucket: "ico", scale: [shape.r, shape.r, shape.r] };
  }
  if (shape.kind === "cone") {
    const b: BucketKey = (shape.seg ?? 7) <= 5 ? "cone4" : "cone7";
    return { bucket: b, scale: [shape.r, shape.h, shape.r] };
  }
  // cylinder
  const r2 = shape.r2 ?? shape.r;
  if (Math.abs(r2 - shape.r) > 0.02 * Math.max(shape.r, 0.1)) {
    return { bucket: "taper6", scale: [Math.max(shape.r, r2), shape.h, Math.max(shape.r, r2)] };
  }
  const b: BucketKey = (shape.seg ?? 8) <= 6 ? "cyl6" : "cyl8";
  return { bucket: b, scale: [shape.r, shape.h, shape.r] };
}

function makeBucketGeometry(key: BucketKey): THREE.BufferGeometry {
  switch (key) {
    case "box":
    case "glow":
      return new THREE.BoxGeometry(1, 1, 1);
    case "ico":
      return new THREE.IcosahedronGeometry(1, 0);
    case "cone4":
      return new THREE.ConeGeometry(1, 1, 4);
    case "cone7":
      return new THREE.ConeGeometry(1, 1, 7);
    case "cyl6":
      return new THREE.CylinderGeometry(1, 1, 1, 6);
    case "cyl8":
      return new THREE.CylinderGeometry(1, 1, 1, 8);
    case "taper6":
      return new THREE.CylinderGeometry(0.68, 1, 1, 6);
  }
}

function pieceHash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
}

/**
 * Renders every BakedPiece in `sim.pieces` at time `t` (seconds).
 * Intact pieces gently rattle/sway as local field stress rises; broken pieces follow their baked Rapier rigid-body transforms.
 */
export const DestructiblePieces: React.FC<{ sim: Baked; t: number }> = ({ sim, t }) => {
  const pieces = sim.pieces ?? [];

  // Build static slot layout + InstancedMeshes once per baked simulation
  const { meshes, slots, pieceSeeds } = useMemo(() => {
    const counts: Record<BucketKey, number> = { box: 0, glow: 0, ico: 0, cone4: 0, cone7: 0, cyl6: 0, cyl8: 0, taper6: 0 };
    const slotList: DrawSlot[] = [];
    const seeds = new Float32Array(pieces.length);
    const tmpPos = new THREE.Vector3();
    const tmpQuat = new THREE.Quaternion();
    const tmpEuler = new THREE.Euler();
    const tmpScale = new THREE.Vector3();

    const addPart = (pieceIdx: number, shape: PieceShape, pos: V3, rot: V3 | undefined, color: string, glow?: boolean) => {
      const { bucket, scale } = bucketAndScale(shape, glow);
      const slotIdx = counts[bucket]++;
      tmpPos.set(pos[0], pos[1], pos[2]);
      if (rot) {
        tmpEuler.set(rot[0], rot[1], rot[2], "XYZ");
        tmpQuat.setFromEuler(tmpEuler);
      } else {
        tmpQuat.identity();
      }
      tmpScale.set(scale[0], scale[1], scale[2]);
      const localMat = new THREE.Matrix4().compose(tmpPos, tmpQuat, tmpScale);
      slotList.push({ pieceIdx, bucket, slotIdx, localMat, color });
    };

    for (let i = 0; i < pieces.length; i++) {
      const d = pieces[i].def;
      seeds[i] = pieceHash(d.id) * Math.PI * 2;
      if (!d.colliderOnly) {
        addPart(i, d.shape, [0, 0, 0], undefined, d.color, d.glow);
      }
      if (d.subParts) {
        for (let j = 0; j < d.subParts.length; j++) {
          const sp = d.subParts[j];
          addPart(i, sp.shape, sp.pos, sp.rot, sp.color, sp.glow);
        }
      }
    }

    const matStd = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 1, metalness: 0 });
    const matGlow = new THREE.MeshBasicMaterial({ color: "#fff1b8" });
    const built: Partial<Record<BucketKey, THREE.InstancedMesh>> = {};
    const c = new THREE.Color();

    for (const k of BUCKET_KEYS) {
      const n = counts[k];
      if (n === 0) continue;
      const im = new THREE.InstancedMesh(makeBucketGeometry(k), k === "glow" ? matGlow : matStd, n);
      im.castShadow = k !== "glow";
      im.receiveShadow = k !== "glow";
      im.frustumCulled = false;
      built[k] = im;
    }

    for (let i = 0; i < slotList.length; i++) {
      const s = slotList[i];
      const im = built[s.bucket]!;
      if (s.bucket !== "glow") {
        im.setColorAt(s.slotIdx, c.set(s.color));
      }
    }
    for (const k of BUCKET_KEYS) {
      const im = built[k];
      if (im && im.instanceColor) im.instanceColor.needsUpdate = true;
    }

    return { meshes: built, slots: slotList, pieceSeeds: seeds };
  }, [pieces]);

  // Scratch math objects reused across frames
  const scratch = useMemo(() => ({
    pieceMats: Array.from({ length: pieces.length }, () => new THREE.Matrix4()),
    pos: new THREE.Vector3(),
    quat: new THREE.Quaternion(),
    rattleQ: new THREE.Quaternion(),
    rattleE: new THREE.Euler(),
    one: new THREE.Vector3(1, 1, 1),
    outMat: new THREE.Matrix4(),
  }), [pieces.length]);

  useLayoutEffect(() => {
    if (pieces.length === 0) return;
    const f = Math.max(0, Math.round(t * sim.fps));
    const { pieceMats, pos, quat, rattleQ, rattleE, one, outMat } = scratch;

    // 1. Compute world matrix for each piece once
    for (let i = 0; i < pieces.length; i++) {
      const bp: BakedPiece = pieces[i];
      const d = bp.def;
      if (bp.breakFrame >= 0 && f >= bp.breakFrame && bp.data) {
        const k = Math.min(bp.frames - 1, f - bp.breakFrame);
        const o = k * 7;
        pos.set(bp.data[o], bp.data[o + 1], bp.data[o + 2]);
        quat.set(bp.data[o + 3], bp.data[o + 4], bp.data[o + 5], bp.data[o + 6]);
      } else {
        pos.set(d.pos[0], d.pos[1], d.pos[2]);
        quat.set(bp.restQuat[0], bp.restQuat[1], bp.restQuat[2], bp.restQuat[3]);
        // Subtle deterministic pre-break wind rattle / sway as stress ramps from 25% -> 100%
        const sf = Math.min(bp.stress.length - 1, f);
        const sNorm = bp.stress[sf] / 255;
        const sway = d.swayAmp ?? 0.35;
        if (sNorm > 0.22 && sway > 0.01) {
          const k = (sNorm - 0.22) / 0.78;
          const ph = pieceSeeds[i];
          const vib = k * k * sway;
          pos.x += Math.sin(t * 21 + ph) * 0.045 * vib;
          pos.z += Math.cos(t * 18.5 + ph * 1.3) * 0.045 * vib;
          rattleE.set(
            Math.sin(t * 14 + ph) * 0.09 * vib,
            Math.cos(t * 11 + ph * 0.7) * 0.04 * vib,
            Math.cos(t * 15.5 + ph * 1.7) * 0.09 * vib,
          );
          rattleQ.setFromEuler(rattleE);
          quat.multiply(rattleQ);
        }
      }
      pieceMats[i].compose(pos, quat, one);
    }

    // 2. Write every slot's composed matrix into its InstancedMesh
    for (let i = 0; i < slots.length; i++) {
      const sl = slots[i];
      outMat.multiplyMatrices(pieceMats[sl.pieceIdx], sl.localMat);
      meshes[sl.bucket]!.setMatrixAt(sl.slotIdx, outMat);
    }

    for (const k of BUCKET_KEYS) {
      const im = meshes[k];
      if (im) im.instanceMatrix.needsUpdate = true;
    }
  }, [pieces, sim.fps, t, meshes, slots, scratch, pieceSeeds]);

  return (
    <>
      {BUCKET_KEYS.map((k) => {
        const im = meshes[k];
        return im ? <primitive key={k} object={im} /> : null;
      })}
    </>
  );
};
