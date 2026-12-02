// COSMIC STARFIELD, NEBULA BACKDROP, TIDAL DISRUPTION & SOLAR SYSTEM CANNIBALIZATION VFX (Engine v4.5):
//   - CosmicStarfield: 2,400+ bright multi-color glowing stars + sweeping Milky Way / deep cosmic nebula band
//   - TidalPlasmaStream: 900 fine pin-sharp 2-axis spaghettified micro-chunks peeling off a planet/star into a black hole
//   - EarthRocheBreakup: official India boundaries (procEarthTexture / world_ind.json) stretching past Roche limit
//   - SunBinarySiphon: blazing Sun pouring a massive plasma bridge into a black hole's accretion disk & polar jets
import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { procEarthTexture } from "./planetTextures";
import { BlackHoleFX } from "./BlackHoleFX";
import { fbmCloudTexture, glowSpriteTexture, makeBillboardMaterial } from "./VolumetricKit";
import type { V3 } from "../physics/sim";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Reusable cinema-grade deep space sky: 2,400 bright multi-color glowing stars + sweeping Milky Way
 * nebula band (100% procedural via VolumetricKit, 2 draw calls total, zero gl_PointSize issues!).
 */
export const CosmicStarfield: React.FC<{
  radius?: number;
  count?: number;
  seed?: string;
}> = ({ radius = 140, count = 2400, seed = "csf" }) => {
  const starRef = useRef<THREE.InstancedMesh>(null!);
  const nebRef = useRef<THREE.InstancedMesh>(null!);
  const NEB_N = 64;

  const { starGeo, starMat, starAlpha, starRot, nebGeo, nebMat, nebAlpha, nebRot, stars, nebs } = useMemo(() => {
    const sTex = glowSpriteTexture();
    const sG = new THREE.PlaneGeometry(1, 1);
    const sA = new THREE.InstancedBufferAttribute(new Float32Array(count), 1);
    const sR = new THREE.InstancedBufferAttribute(new Float32Array(count), 1);
    sG.setAttribute("aAlpha", sA);
    sG.setAttribute("aRot", sR);
    const sM = makeBillboardMaterial(sTex, true);

    const nTex = fbmCloudTexture();
    const nG = new THREE.PlaneGeometry(1, 1);
    const nA = new THREE.InstancedBufferAttribute(new Float32Array(NEB_N), 1);
    const nR = new THREE.InstancedBufferAttribute(new Float32Array(NEB_N), 1);
    nG.setAttribute("aAlpha", nA);
    nG.setAttribute("aRot", nR);
    const nM = makeBillboardMaterial(nTex, true);

    const stArr = Array.from({ length: count }, (_, i) => {
      // Concentrate ~35% of stars softly along a tilted Milky Way galactic plane!
      const milky = i < count * 0.35;
      const a = random(`${seed}a${i}`) * Math.PI * 2;
      const b = milky
        ? (random(`${seed}b${i}`) - 0.5) * 0.36 + Math.sin(a) * 0.42
        : Math.asin(2 * random(`${seed}b${i}`) - 1);
      const r = radius * (0.85 + random(`${seed}r${i}`) * 0.4);
      // Power-law star magnitudes: lots of crisp pinpoint stars + occasional bright hero stars
      const mag = Math.pow(random(`${seed}m${i}`), 3.2);
      const sz = radius * (0.006 + mag * 0.024);
      const tint = random(`${seed}c${i}`);
      return {
        pos: [Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r] as V3,
        sz,
        alpha: 0.45 + mag * 0.55,
        tint,
      };
    });

    const nbArr = Array.from({ length: NEB_N }, (_, i) => {
      const a = (i / NEB_N) * Math.PI * 2 + (random(`${seed}na${i}`) - 0.5) * 0.25;
      const b = Math.sin(a) * 0.42 + (random(`${seed}nb${i}`) - 0.5) * 0.24;
      const r = radius * 1.15;
      return {
        pos: [Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r] as V3,
        sz: radius * (0.28 + random(`${seed}ns${i}`) * 0.26),
        rot: random(`${seed}nr${i}`) * Math.PI * 2,
        tint: i % 3,
      };
    });

    return {
      starGeo: sG, starMat: sM, starAlpha: sA, starRot: sR,
      nebGeo: nG, nebMat: nM, nebAlpha: nA, nebRot: nR,
      stars: stArr, nebs: nbArr,
    };
  }, [radius, count, seed]);

  useEffect(() => () => {
    starGeo.dispose(); starMat.dispose(); nebGeo.dispose(); nebMat.dispose();
  }, [starGeo, starMat, nebGeo, nebMat]);

  useLayoutEffect(() => {
    if (!starRef.current || !nebRef.current) return;
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const s = stars[i];
      dummy.position.set(...s.pos);
      dummy.scale.setScalar(s.sz);
      dummy.updateMatrix();
      starRef.current.setMatrixAt(i, dummy.matrix);
      starAlpha.setX(i, s.alpha);
      starRot.setX(i, 0);
      if (s.tint < 0.2) col.set("#a6dcff");       // hot blue-white O/B star
      else if (s.tint < 0.35) col.set("#ffe4b5"); // warm gold K/G star
      else if (s.tint < 0.42) col.set("#f3c6ff"); // subtle violet tint
      else col.set("#ffffff");
      starRef.current.setColorAt(i, col);
    }
    starAlpha.needsUpdate = true;
    starRef.current.instanceMatrix.needsUpdate = true;
    if (starRef.current.instanceColor) starRef.current.instanceColor.needsUpdate = true;

    for (let i = 0; i < NEB_N; i++) {
      const n = nebs[i];
      dummy.position.set(...n.pos);
      dummy.scale.setScalar(n.sz);
      dummy.updateMatrix();
      nebRef.current.setMatrixAt(i, dummy.matrix);
      nebAlpha.setX(i, 0.085);
      nebRot.setX(i, n.rot);
      col.set(n.tint === 0 ? "#1e4b8f" : n.tint === 1 ? "#3e2a70" : "#1a5c78");
      nebRef.current.setColorAt(i, col);
    }
    nebAlpha.needsUpdate = true;
    nebRot.needsUpdate = true;
    nebRef.current.instanceMatrix.needsUpdate = true;
    if (nebRef.current.instanceColor) nebRef.current.instanceColor.needsUpdate = true;
  }, [count, stars, nebs, starAlpha, starRot, nebAlpha, nebRot]);

  return (
    <group>
      <instancedMesh ref={nebRef} args={[nebGeo, nebMat, NEB_N]} frustumCulled={false} />
      <instancedMesh ref={starRef} args={[starGeo, starMat, count]} frustumCulled={false} />
    </group>
  );
};

/**
 * 900 fine pin-sharp 2-axis spaghettified micro-chunks peeling off a planet/star limb
 * and spiraling smoothly into the black hole accretion disk, shifting crimson at the horizon rim!
 */
export const TidalPlasmaStream: React.FC<{
  from: V3;
  to: V3;
  t: number;
  arch?: V3;
  chunkSize?: number;
  count?: number;
  palette?: "earth" | "moon" | "sun";
  seed?: string;
}> = ({ from, to, t, arch = [0, 3.5, 2.5], chunkSize = 0.09, count = 900, palette = "earth", seed = "tps" }) => {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const { geo, mat, seeds } = useMemo(() => {
    const g = new THREE.BoxGeometry(1, 1, 1);
    const m = new THREE.MeshBasicMaterial({ toneMapped: false });
    const arr = Array.from({ length: count }, (_, i) => ({
      phase: random(`${seed}p${i}`),
      spd: 0.65 + random(`${seed}s${i}`) * 0.75,
      spread: (random(`${seed}r${i}`) - 0.5) * 2,
      spreadY: (random(`${seed}y${i}`) - 0.5) * 2,
      sz: 0.45 + random(`${seed}z${i}`) * 0.85,
      kind: i % 5,
    }));
    return { geo: g, mat: m, seeds: arr };
  }, [count, seed]);

  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    if (!ref.current) return;
    const p0 = new THREE.Vector3(...from);
    const p2 = new THREE.Vector3(...to);
    const p1 = p0.clone().add(p2).multiplyScalar(0.5).add(new THREE.Vector3(...arch));
    const pt = new THREE.Vector3();
    const nxt = new THREE.Vector3();
    const dir = new THREE.Vector3();
    const up = new THREE.Vector3(0, 0, 1);
    const q = new THREE.Quaternion();

    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const u = (s.phase + t * 0.36 * s.spd) % 1;
      const inv = 1 - u;
      pt.set(
        inv * inv * p0.x + 2 * inv * u * p1.x + u * u * p2.x,
        inv * inv * p0.y + 2 * inv * u * p1.y + u * u * p2.y,
        inv * inv * p0.z + 2 * inv * u * p1.z + u * u * p2.z,
      );
      const u2 = Math.min(1, u + 0.02);
      const inv2 = 1 - u2;
      nxt.set(
        inv2 * inv2 * p0.x + 2 * inv2 * u2 * p1.x + u2 * u2 * p2.x,
        inv2 * inv2 * p0.y + 2 * inv2 * u2 * p1.y + u2 * u2 * p2.y,
        inv2 * inv2 * p0.z + 2 * inv2 * u2 * p1.z + u2 * u2 * p2.z,
      );

      const ribbonW = (1 - u * 0.78) * chunkSize * 12;
      const swirl = u * 10 + t * 2.5 + s.phase * 6.28;
      pt.x += Math.cos(swirl) * ribbonW * 0.5 * s.spread;
      pt.y += Math.sin(swirl) * ribbonW * 0.5 * s.spreadY;

      dir.copy(nxt).sub(pt).normalize();
      q.setFromUnitVectors(up, dir);

      dummy.position.copy(pt);
      dummy.quaternion.copy(q);

      const stretch = 1.6 + u * 7.0;
      const pinch = Math.max(0.24, 1 - u * 0.65);
      const fade = u < 0.08 ? u / 0.08 : u > 0.9 ? (1 - u) / 0.1 : 1;
      const b = chunkSize * s.sz * fade;
      dummy.scale.set(b * pinch, b * pinch, b * stretch);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);

      if (u > 0.87) {
        col.set(u > 0.93 ? "#991b1b" : "#ff451a");
      } else if (palette === "moon") {
        col.set(s.kind === 0 ? "#ffffff" : s.kind < 3 ? "#cfd8e3" : "#8d99ae");
      } else if (palette === "sun") {
        col.set(s.kind === 0 ? "#ffffff" : s.kind < 3 ? "#ffe066" : "#ff7b1a");
      } else {
        col.set(s.kind === 0 ? "#7fe9ff" : s.kind < 3 ? "#ff8c24" : s.kind === 3 ? "#ffd26a" : "#ffffff");
      }
      ref.current.setColorAt(i, col);
    }
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, [from[0], from[1], from[2], to[0], to[1], to[2], arch[0], arch[1], arch[2], t, chunkSize, count, palette, seeds, dummy, col]);

  return <instancedMesh ref={ref} args={[geo, mat, count]} frustumCulled={false} />;
};

/**
 * Earth crossing its Roche limit around the coin-sized black hole (official Indian boundaries via world_ind.json!).
 */
export const EarthRocheBreakup: React.FC<{
  earthPos: V3;
  bhPos: V3;
  earthRadius: number;
  bhRadius: number;
  t: number;
  disruption: number;
  tempC?: number;
}> = ({ earthPos, bhPos, earthRadius, bhRadius, t, disruption, tempC = 32_700_000 }) => {
  const earthTex = useMemo(() => procEarthTexture(), []);
  const d = clamp01(disruption);
  const shrink = Math.max(0.28, 1 - d * 0.52);
  const stretchX = 1 + d * 0.36;
  const squeezeYZ = 1 / Math.sqrt(stretchX);

  return (
    <group>
      <group
        position={earthPos}
        scale={[shrink * stretchX, shrink * squeezeYZ, shrink * squeezeYZ]}
        rotation={[0.22, -2.95 + t * 0.08, 0.06]}
      >
        <mesh>
          <sphereGeometry args={[earthRadius, 40, 28]} />
          <meshStandardMaterial
            map={earthTex}
            roughness={0.82}
            emissive="#ff551a"
            emissiveIntensity={d * 0.32}
          />
        </mesh>
        {d > 0.1 && (
          <mesh scale={1.012}>
            <icosahedronGeometry args={[earthRadius, 2]} />
            <meshBasicMaterial color="#ff8c24" wireframe transparent opacity={d * 0.42} toneMapped={false} />
          </mesh>
        )}
      </group>

      <TidalPlasmaStream
        from={[earthPos[0] + earthRadius * shrink * 0.85, earthPos[1], earthPos[2]]}
        to={bhPos}
        arch={[0, earthRadius * 0.72, earthRadius * 0.55]}
        t={t}
        chunkSize={earthRadius * 0.022}
        count={900}
        palette="earth"
        seed="erb"
      />

      <BlackHoleFX
        position={bhPos}
        radius={bhRadius}
        t={t}
        tempC={tempC}
        hawkingStrength={0}
        diskStrength={1}
        lensingStrength={1}
        jetStrength={0.65 + d * 0.35}
        diskTilt={[0.32, 0, -0.22]}
        seed="erbh"
      />
    </group>
  );
};

export const SunBinarySiphon: React.FC<{
  sunPos: V3;
  bhPos: V3;
  sunRadius: number;
  bhRadius: number;
  t: number;
}> = ({ sunPos, bhPos, sunRadius, bhRadius, t }) => (
  <group>
    <group position={sunPos} rotation={[0, t * 0.15, 0]}>
      <mesh>
        <icosahedronGeometry args={[sunRadius, 3]} />
        <meshBasicMaterial color="#ffcf4d" toneMapped={false} />
      </mesh>
      <mesh scale={1.12}>
        <icosahedronGeometry args={[sunRadius, 2]} />
        <meshBasicMaterial
          color="#ff7b1a"
          transparent
          opacity={0.32}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>

    <TidalPlasmaStream
      from={[sunPos[0] + sunRadius * 0.85, sunPos[1], sunPos[2]]}
      to={bhPos}
      arch={[0, sunRadius * 0.9, sunRadius * 0.5]}
      t={t}
      chunkSize={sunRadius * 0.024}
      count={950}
      palette="sun"
      seed="sbs"
    />

    <BlackHoleFX
      position={bhPos}
      radius={bhRadius}
      t={t}
      tempC={406_000_000}
      hawkingStrength={0}
      diskStrength={1}
      lensingStrength={1}
      jetStrength={1}
      diskTilt={[0.28, 0, -0.18]}
      seed="sbbh"
    />
  </group>
);
