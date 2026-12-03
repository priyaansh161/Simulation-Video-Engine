// High-performance flat low-poly renderer for BakedPiece[] (Engine v4.6).
// Batches thousands of destructible LEGO-style pieces & their sub-parts into ~7 InstancedMesh draw calls
// with real shadows, flat shading, deterministic pre-break wind rattle/sway, thermal melt glow, permanent swallowing,
// AND Engine v4.6 PROCEDURAL PANEL SHATTERING:
//   - Large walls, roof panels, and floor slabs (maxDim >= 2.35 m) render crisp & intact until breakFrame.
//   - The exact frame they break, the giant stiff slab shatters into 16 small tumbling masonry/concrete chunks
//     (0.35 - 1.25 m) + 6 glittering broken window glass shards bursting outward along the Rapier trajectory!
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

type ShatterChunk = {
  pieceIdx: number;
  localPos: V3;
  size: V3;
  scatterVel: V3;
  spin: V3;
  color: string;
  isGlass: boolean;
  slotIdx: number;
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

/** Decide whether a rigid box piece is a large wall/roof/floor panel that should shatter into smaller debris on break! */
function isShatterablePanel(bp: BakedPiece): boolean {
  const d = bp.def;
  if (d.colliderOnly || d.shape.kind !== "box") return false;
  const [sx, sy, sz] = d.shape.size;
  const maxD = Math.max(sx, sy, sz);
  const surf = sx * sy + sy * sz + sx * sz;
  // Exclude small props/vehicles (cars/autos ~2.5m with many subParts) while catching all walls, facades, floors & roofs!
  const idLow = d.id.toLowerCase();
  if (idLow.includes("car") || idLow.includes("auto") || idLow.includes("bus") || idLow.includes("truck")) {
    return false;
  }
  return maxD >= 2.35 && surf >= 4.2;
}

export const DestructiblePieces: React.FC<{
  sim: Baked;
  t: number;
  heat?: number;
  heatOrigin?: V3;
  heatRadius?: number;
  consumeOriginAt?: (t: number) => V3;
  consumeRadiusAt?: (t: number) => number;
}> = ({ sim, t, heat = 0, heatOrigin = [0, 2, -16], heatRadius = 60, consumeOriginAt, consumeRadiusAt }) => {
  const pieces = sim.pieces ?? [];

  // Pre-compute deterministic first-swallow frame per broken piece so swallowed objects NEVER bounce back out!
  const swallowFrames = useMemo(() => {
    const arr = new Int32Array(pieces.length).fill(-1);
    if (!consumeOriginAt || !consumeRadiusAt) return arr;
    for (let i = 0; i < pieces.length; i++) {
      const bp = pieces[i];
      if (bp.breakFrame < 0 || !bp.data) continue;
      for (let k = 0; k < bp.frames; k++) {
        const tk = (bp.breakFrame + k) / sim.fps;
        const c = consumeOriginAt(tk);
        const rCap = consumeRadiusAt(tk);
        const o = k * 7;
        const dx = bp.data[o] - c[0];
        const dy = bp.data[o + 1] - c[1];
        const dz = bp.data[o + 2] - c[2];
        if (dx * dx + dy * dy + dz * dz <= rCap * rCap) {
          arr[i] = bp.breakFrame + k;
          break;
        }
      }
    }
    return arr;
  }, [pieces, sim.fps, consumeOriginAt, consumeRadiusAt]);

  // Build static slot layout + Engine v4.6 procedural shatter chunks (rubble bricks + broken window glass shards!)
  const { meshes, slots, pieceSeeds, matStd, shatterFlags, shatterChunks, rubbleMesh, glassMesh, matRubble } = useMemo(() => {
    const counts: Record<BucketKey, number> = { box: 0, glow: 0, ico: 0, cone4: 0, cone7: 0, cyl6: 0, cyl8: 0, taper6: 0 };
    const slotList: DrawSlot[] = [];
    const seeds = new Float32Array(pieces.length);
    const shFlags = new Uint8Array(pieces.length);
    const chunks: ShatterChunk[] = [];
    let rubbleCount = 0;
    let glassCount = 0;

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
      const bp = pieces[i];
      const d = bp.def;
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

      // Generate smaller fractured masonry chunks + broken glass shards for every large breakable panel!
      if (bp.breakFrame >= 0 && isShatterablePanel(bp) && d.shape.kind === "box") {
        shFlags[i] = 1;
        const [sx, sy, sz] = d.shape.size;
        // Identify the 2 largest axes of the panel so chunks tile realistically across the wall/roof!
        const dims = [
          { ax: 0, len: sx },
          { ax: 1, len: sy },
          { ax: 2, len: sz },
        ].sort((a, b) => b.len - a.len);
        const uAx = dims[0].ax;
        const vAx = dims[1].ax;
        const wAx = dims[2].ax;

        const nu = Math.min(5, Math.max(3, Math.round(dims[0].len / 2.2)));
        const nv = Math.min(3, Math.max(2, Math.round(dims[1].len / 1.8)));
        const hasWindows = Boolean(d.subParts && d.subParts.length > 0);

        // 1. Concrete / brick / wall rubble chunks tiled cleanly across the broken slab
        for (let iu = 0; iu < nu; iu++) {
          for (let iv = 0; iv < nv; iv++) {
            const h1 = pieceHash(`${d.id}_c_${iu}_${iv}_1`);
            const h2 = pieceHash(`${d.id}_c_${iu}_${iv}_2`);
            const h3 = pieceHash(`${d.id}_c_${iu}_${iv}_3`);
            const localPos: V3 = [0, 0, 0];
            localPos[uAx] = ((iu + 0.5) / nu - 0.5) * dims[0].len * 0.92 + (h1 - 0.5) * 0.35;
            localPos[vAx] = ((iv + 0.5) / nv - 0.5) * dims[1].len * 0.92 + (h2 - 0.5) * 0.25;
            localPos[wAx] = (h3 - 0.5) * Math.min(0.4, dims[2].len);

            // Crisp small low-poly masonry chunk size (0.35 m .. 1.35 m — NEVER giant 14m walls!)
            const szOut: V3 = [0.5, 0.5, 0.5];
            szOut[uAx] = Math.min(1.35, Math.max(0.38, (dims[0].len / nu) * (0.42 + h1 * 0.44)));
            szOut[vAx] = Math.min(1.15, Math.max(0.32, (dims[1].len / nv) * (0.42 + h2 * 0.42)));
            szOut[wAx] = Math.min(0.55, Math.max(0.20, dims[2].len * (0.65 + h3 * 0.45)));

            // Mix wall color with raw broken concrete gray/dark mortar edges for tactile fracture detail
            const chunkCol = h3 < 0.28 ? "#8c949e" : h3 < 0.44 ? "#5a626e" : d.color;
            chunks.push({
              pieceIdx: i,
              localPos,
              size: szOut,
              scatterVel: [
                (h1 - 0.5) * 7.5 + localPos[0] * 0.35,
                1.2 + h2 * 4.8 + localPos[1] * 0.25,
                (h3 - 0.5) * 7.5 + localPos[2] * 0.35,
              ],
              spin: [(h1 - 0.5) * 9.5, (h2 - 0.5) * 9.5, (h3 - 0.5) * 9.5],
              color: chunkCol,
              isGlass: false,
              slotIdx: rubbleCount++,
            });
          }
        }

        // 2. Glittering shattered window glass shards if this facade had windows!
        if (hasWindows) {
          const glassN = Math.min(8, Math.max(4, nu + 2));
          for (let g = 0; g < glassN; g++) {
            const h1 = pieceHash(`${d.id}_g_${g}_1`);
            const h2 = pieceHash(`${d.id}_g_${g}_2`);
            const h3 = pieceHash(`${d.id}_g_${g}_3`);
            const localPos: V3 = [0, 0, 0];
            localPos[uAx] = (h1 - 0.5) * dims[0].len * 0.85;
            localPos[vAx] = (h2 - 0.5) * dims[1].len * 0.78;
            localPos[wAx] = (h3 > 0.5 ? 1 : -1) * (dims[2].len * 0.52);
            chunks.push({
              pieceIdx: i,
              localPos,
              size: [0.18 + h1 * 0.36, 0.20 + h2 * 0.38, 0.045],
              scatterVel: [(h1 - 0.5) * 11.5, 2.0 + h2 * 6.5, (h3 - 0.5) * 11.5],
              spin: [(h1 - 0.5) * 15, (h2 - 0.5) * 15, (h3 - 0.5) * 15],
              color: h3 > 0.65 ? "#fff1b8" : h3 > 0.25 ? "#8ce0ff" : "#56a8e8",
              isGlass: true,
              slotIdx: glassCount++,
            });
          }
        }
      }
    }

    const matStd = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 1, metalness: 0 });
    const matRubble = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.95, metalness: 0.04 });
    const matGlass = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.82, toneMapped: false });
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
      if (s.bucket !== "glow") im.setColorAt(s.slotIdx, c.set(s.color));
    }
    for (const k of BUCKET_KEYS) {
      const im = built[k];
      if (im && im.instanceColor) im.instanceColor.needsUpdate = true;
    }

    const rMesh = rubbleCount > 0
      ? new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), matRubble, rubbleCount)
      : null;
    if (rMesh) {
      rMesh.castShadow = false;
      rMesh.receiveShadow = true;
      rMesh.frustumCulled = false;
    }

    const gMesh = glassCount > 0
      ? new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), matGlass, glassCount)
      : null;
    if (gMesh) {
      gMesh.frustumCulled = false;
    }

    for (let i = 0; i < chunks.length; i++) {
      const ch = chunks[i];
      if (ch.isGlass && gMesh) gMesh.setColorAt(ch.slotIdx, c.set(ch.color));
      else if (!ch.isGlass && rMesh) rMesh.setColorAt(ch.slotIdx, c.set(ch.color));
    }
    if (rMesh?.instanceColor) rMesh.instanceColor.needsUpdate = true;
    if (gMesh?.instanceColor) gMesh.instanceColor.needsUpdate = true;

    return {
      meshes: built,
      slots: slotList,
      pieceSeeds: seeds,
      matStd,
      shatterFlags: shFlags,
      shatterChunks: chunks,
      rubbleMesh: rMesh,
      glassMesh: gMesh,
      matRubble,
    };
  }, [pieces]);

  const scratch = useMemo(() => ({
    pieceMats: Array.from({ length: pieces.length }, () => new THREE.Matrix4()),
    piecePos: Array.from({ length: pieces.length }, () => new THREE.Vector3()),
    pieceQuat: Array.from({ length: pieces.length }, () => new THREE.Quaternion()),
    pieceHeat: new Float32Array(pieces.length),
    pieceShrink: new Float32Array(pieces.length),
    pos: new THREE.Vector3(),
    quat: new THREE.Quaternion(),
    rattleQ: new THREE.Quaternion(),
    rattleE: new THREE.Euler(),
    chunkLocal: new THREE.Vector3(),
    chunkQ: new THREE.Quaternion(),
    chunkE: new THREE.Euler(),
    scl: new THREE.Vector3(1, 1, 1),
    outMat: new THREE.Matrix4(),
    baseCol: new THREE.Color(),
    redCol: new THREE.Color("#e8240c"),
    oraCol: new THREE.Color("#ff7b14"),
    whtCol: new THREE.Color("#fff0a8"),
  }), [pieces.length]);

  useLayoutEffect(() => {
    if (pieces.length === 0) return;
    const f = Math.max(0, Math.round(t * sim.fps));
    const {
      pieceMats, piecePos, pieceQuat, pieceHeat, pieceShrink,
      pos, quat, rattleQ, rattleE, chunkLocal, chunkQ, chunkE,
      scl, outMat, baseCol, redCol, oraCol, whtCol,
    } = scratch;
    const hGlob = Math.max(0, Math.min(1, heat));
    const [hx, hy, hz] = heatOrigin;
    const invR = 1 / Math.max(1, heatRadius);

    if (hGlob > 0.02) {
      matStd.emissive.set("#ff3b0a");
      matStd.emissiveIntensity = hGlob * 0.42;
      matRubble.emissive.set("#ff3b0a");
      matRubble.emissiveIntensity = hGlob * 0.45;
    } else {
      matStd.emissive.set("#000000");
      matStd.emissiveIntensity = 0;
      matRubble.emissive.set("#000000");
      matRubble.emissiveIntensity = 0;
    }

    const bhNow = consumeOriginAt ? consumeOriginAt(t) : null;

    // 1. Compute world matrix + local thermal intensity + swallow/spaghettification for every piece
    for (let i = 0; i < pieces.length; i++) {
      const bp: BakedPiece = pieces[i];
      const d = bp.def;
      const sfSwallow = swallowFrames[i];

      if (sfSwallow >= 0 && f >= sfSwallow) {
        pieceHeat[i] = 1;
        pieceShrink[i] = 0;
        pos.set(0, -9999, 0);
        quat.identity();
        piecePos[i].copy(pos);
        pieceQuat[i].copy(quat);
        scl.setScalar(0.0001);
        pieceMats[i].compose(pos, quat, scl);
        continue;
      }

      const isBroken = bp.breakFrame >= 0 && f >= bp.breakFrame && Boolean(bp.data);
      if (isBroken && bp.data) {
        const k = Math.min(bp.frames - 1, f - bp.breakFrame);
        const o = k * 7;
        pos.set(bp.data[o], bp.data[o + 1], bp.data[o + 2]);
        quat.set(bp.data[o + 3], bp.data[o + 4], bp.data[o + 5], bp.data[o + 6]);
      } else {
        pos.set(d.pos[0], d.pos[1], d.pos[2]);
        quat.set(bp.restQuat[0], bp.restQuat[1], bp.restQuat[2], bp.restQuat[3]);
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

      let lh = 0;
      if (hGlob > 0.01) {
        const dist = Math.hypot(pos.x - hx, pos.y - hy, pos.z - hz);
        const prox = Math.max(0, Math.min(1, 1.25 - dist * invR));
        lh = Math.min(1, hGlob * (0.35 + 0.85 * prox));
      }
      pieceHeat[i] = lh;
      const meltShrink = lh > 0.82 ? Math.max(0.001, 1 - ((lh - 0.82) / 0.18)) : 1;

      if (sfSwallow >= 0 && bhNow && f >= sfSwallow - 14) {
        const u = Math.max(0, Math.min(1, (f - (sfSwallow - 14)) / 14));
        const pull = u * u;
        pos.x = pos.x + (bhNow[0] - pos.x) * pull * 0.85;
        pos.y = pos.y + (bhNow[1] - pos.y) * pull * 0.85;
        pos.z = pos.z + (bhNow[2] - pos.z) * pull * 0.85;
        const shrink = Math.max(0.001, (1 - pull) * meltShrink);
        pieceShrink[i] = shrink;
        scl.set(shrink * (1 - pull * 0.45), shrink * (1 + pull * 1.35), shrink * (1 - pull * 0.45));
      } else {
        pieceShrink[i] = meltShrink;
        scl.setScalar(meltShrink);
      }

      piecePos[i].copy(pos);
      pieceQuat[i].copy(quat);

      // Engine v4.6: Hide the giant intact panel the instant it breaks so its shattered rubble chunks take over!
      if (isBroken && shatterFlags[i] === 1) {
        scl.setScalar(0.0001);
        pos.set(0, -9999, 0);
      }
      pieceMats[i].compose(pos, quat, scl);
    }

    // 2. Write intact/small-prop slots
    for (let i = 0; i < slots.length; i++) {
      const sl = slots[i];
      outMat.multiplyMatrices(pieceMats[sl.pieceIdx], sl.localMat);
      const im = meshes[sl.bucket]!;
      im.setMatrixAt(sl.slotIdx, outMat);
      if (hGlob > 0.01 && sl.bucket !== "glow") {
        const lh = pieceHeat[sl.pieceIdx];
        baseCol.set(sl.color);
        if (lh > 0.04) {
          if (lh < 0.45) baseCol.lerp(redCol, lh / 0.45);
          else if (lh < 0.78) baseCol.copy(redCol).lerp(oraCol, (lh - 0.45) / 0.33);
          else baseCol.copy(oraCol).lerp(whtCol, (lh - 0.78) / 0.22);
        }
        im.setColorAt(sl.slotIdx, baseCol);
      }
    }

    for (const k of BUCKET_KEYS) {
      const im = meshes[k];
      if (im) {
        im.instanceMatrix.needsUpdate = true;
        if (hGlob > 0.01 && im.instanceColor) im.instanceColor.needsUpdate = true;
      }
    }

    // 3. Write Engine v4.6 shattered masonry rubble chunks + glittering window glass shards!
    if (shatterChunks.length > 0) {
      for (let i = 0; i < shatterChunks.length; i++) {
        const ch = shatterChunks[i];
        const bp = pieces[ch.pieceIdx];
        const targetMesh = ch.isGlass ? glassMesh : rubbleMesh;
        if (!targetMesh) continue;

        const isBroken = bp.breakFrame >= 0 && f >= bp.breakFrame && pieceShrink[ch.pieceIdx] > 0.01;
        if (!isBroken) {
          pos.set(0, -9999, 0);
          quat.identity();
          scl.setScalar(0.0001);
          outMat.compose(pos, quat, scl);
          targetMesh.setMatrixAt(ch.slotIdx, outMat);
          continue;
        }

        const age = Math.max(0, (f - bp.breakFrame) / sim.fps);
        const spread = 1 - Math.exp(-age * 1.45);
        const pPos = piecePos[ch.pieceIdx];
        const pQuat = pieceQuat[ch.pieceIdx];

        const shrink = pieceShrink[ch.pieceIdx];
        // Slight shrink on glass shards as they scatter so they twinkle delicately
        const gFade = ch.isGlass ? Math.max(0.25, 1 - age * 0.08) : 1;

        // Start chunk on the exact fractured grid spot of the panel, then burst outward & tumble!
        chunkLocal.set(ch.localPos[0], ch.localPos[1], ch.localPos[2]).applyQuaternion(pQuat);
        const drift = spread * 1.85;
        // Rest on the ground at roughly half the chunk's thinnest side instead of sinking to a fixed 0.18 m.
        const floorY = Math.max(0.18, 0.5 * Math.min(ch.size[0], ch.size[1], ch.size[2]) * shrink * gFade);
        pos.set(
          pPos.x + chunkLocal.x + ch.scatterVel[0] * drift * 0.45,
          Math.max(floorY, pPos.y + chunkLocal.y + ch.scatterVel[1] * drift * 0.35 - age * age * 0.45),
          pPos.z + chunkLocal.z + ch.scatterVel[2] * drift * 0.45,
        );

        // Tumble that settles: same spin rate at the moment of breaking, then friction bleeds it off
        // (angle = spin * tau * (1 - e^(-age/tau))), so landed rubble comes to rest instead of
        // spinning on the street forever (owner report 2026-12-03).
        const SPIN_TAU = 0.8;
        const spinT = SPIN_TAU * (1 - Math.exp(-age / SPIN_TAU));
        chunkE.set(spinT * ch.spin[0], spinT * ch.spin[1], spinT * ch.spin[2]);
        chunkQ.setFromEuler(chunkE).premultiply(pQuat);
        scl.set(ch.size[0] * shrink * gFade, ch.size[1] * shrink * gFade, ch.size[2] * shrink * gFade);
        outMat.compose(pos, chunkQ, scl);
        targetMesh.setMatrixAt(ch.slotIdx, outMat);

        if (hGlob > 0.01 && !ch.isGlass) {
          const lh = pieceHeat[ch.pieceIdx];
          baseCol.set(ch.color);
          if (lh > 0.04) {
            if (lh < 0.45) baseCol.lerp(redCol, lh / 0.45);
            else if (lh < 0.78) baseCol.copy(redCol).lerp(oraCol, (lh - 0.45) / 0.33);
            else baseCol.copy(oraCol).lerp(whtCol, (lh - 0.78) / 0.22);
          }
          targetMesh.setColorAt(ch.slotIdx, baseCol);
        }
      }
      if (rubbleMesh) {
        rubbleMesh.instanceMatrix.needsUpdate = true;
        if (hGlob > 0.01 && rubbleMesh.instanceColor) rubbleMesh.instanceColor.needsUpdate = true;
      }
      if (glassMesh) {
        glassMesh.instanceMatrix.needsUpdate = true;
      }
    }
  }, [
    pieces, sim.fps, t, meshes, slots, scratch, pieceSeeds,
    heat, heatOrigin[0], heatOrigin[1], heatOrigin[2], heatRadius,
    matStd, matRubble, swallowFrames, consumeOriginAt,
    shatterFlags, shatterChunks, rubbleMesh, glassMesh,
  ]);

  return (
    <>
      {BUCKET_KEYS.map((k) => {
        const im = meshes[k];
        return im ? <primitive key={k} object={im} /> : null;
      })}
      {rubbleMesh && <primitive object={rubbleMesh} />}
      {glassMesh && <primitive object={glassMesh} />}
    </>
  );
};
