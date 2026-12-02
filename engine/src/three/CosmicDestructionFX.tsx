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
      {/* Directional tidal teardrop bulge pulling toward the black hole (KtoefCOBcgg 5:13 inspiration!) */}
      <mesh position={[sunRadius * 0.65, 0, 0]} scale={[1.35, 0.72, 0.72]}>
        <icosahedronGeometry args={[sunRadius * 0.68, 2]} />
        <meshBasicMaterial color="#ffe57f" toneMapped={false} />
      </mesh>
      <mesh scale={1.14}>
        <icosahedronGeometry args={[sunRadius, 2]} />
        <meshBasicMaterial
          color="#ff7b1a"
          transparent
          opacity={0.34}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>

    <TidalPlasmaStream
      from={[sunPos[0] + sunRadius * 1.05, sunPos[1], sunPos[2]]}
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

/**
 * Curved Earth horizon centered directly under the Indian subcontinent (official world_ind.json boundaries!).
 * Replaces any flat square ground box during high-altitude atmospheric ascent so the viewer watches the city
 * shrink smoothly into India, with the Arabian Sea & Bay of Bengal flanking both coasts and a heated amber limb!
 */
export const CurvedIndiaPlanet: React.FC<{
  radius?: number;
  centerY?: number;
  centerZ?: number;
  heat?: number;
  t: number;
}> = ({ radius = 580, centerY = -580.4, centerZ = -16, heat = 0.5, t }) => {
  const earthTex = useMemo(() => procEarthTexture(), []);
  const h = clamp01(heat);
  // Sphere UV mapping: lon 78°E (central India), lat 21°N placed right at the North pole (+Y) zenith!
  // Base sphere has +Y = 90°N; pitch X by -(90°-21°)=-69° (-1.204 rad) & rotate Y so India sits squarely under [0,0,-16]!
  return (
    <group position={[0, centerY, centerZ]}>
      <mesh rotation={[-1.20, -2.92 + t * 0.0005, 0.05]}>
        <sphereGeometry args={[radius, 56, 40]} />
        <meshStandardMaterial
          map={earthTex}
          roughness={0.88}
          emissive="#ff4e14"
          emissiveIntensity={h * 0.24}
        />
      </mesh>
      {/* Heated amber-orange atmospheric horizon limb (KtoefCOBcgg 3:03 inspiration!) */}
      <mesh scale={1.012}>
        <sphereGeometry args={[radius, 40, 28]} />
        <meshBasicMaterial
          color={h > 0.35 ? "#ff7b24" : "#4ea8de"}
          transparent
          opacity={0.14 + h * 0.16}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
};

/**
 * Earth Devoured From the Surface / Inside Out (Engine v4.5 — physically continuous!):
 * The black hole NEVER teleports outside an intact Earth. It sits EMBEDDED inside India / Earth's core,
 * cracking the entire planet with glowing orange magma fissures, boiling the Arabian Sea & Bay of Bengal
 * inward, and collapsing fractured molten continental chunks & lava spirals directly into the blazing horizon!
 */
export const EarthSurfaceDevour: React.FC<{
  center?: V3;
  earthRadius?: number;
  bhRadius: number;
  t: number;
  /** 0 = embedded on India surface boiling oceans; 0.5 = half-sunk cracking entire globe; 1.0 = Earth collapsed into horizon! */
  consumption: number;
  tempC?: number;
  seed?: string;
}> = ({ center = [0, 0, 0], earthRadius = 6.2, bhRadius, t, consumption, tempC = 32_700_000, seed = "esd" }) => {
  const earthTex = useMemo(() => procEarthTexture(), []);
  const chunkRef = useRef<THREE.InstancedMesh>(null!);
  const c = clamp01(consumption);

  // Singularity sinks continuously from the Indian surface (+0.85 * R) straight into Earth's core (0) as c goes 0 -> 0.55!
  const sinkFrac = Math.max(0, 1 - c * 1.85);
  const bhLocal: V3 = [0, earthRadius * 0.72 * sinkFrac, earthRadius * 0.42 * sinkFrac];
  // Earth radius collapses dramatically once consumption crosses 0.45 (Earth Roche/core collapse -> 0 at c=1!)
  const earthScale = c < 0.42 ? 1 - c * 0.16 : Math.max(0.001, (1 - (c - 0.42) / 0.58) * 0.93);

  const CHUNK_N = 520;
  const { chunkGeo, chunkMat, chunks } = useMemo(() => {
    const g = new THREE.BoxGeometry(1, 1, 1);
    const m = new THREE.MeshBasicMaterial({ toneMapped: false });
    const arr = Array.from({ length: CHUNK_N }, (_, i) => {
      const th = random(`${seed}t${i}`) * Math.PI * 2;
      const ph = Math.acos(2 * random(`${seed}p${i}`) - 1);
      return {
        dir: [Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)] as V3,
        phase: random(`${seed}q${i}`),
        spd: 0.35 + random(`${seed}s${i}`) * 0.55,
        sz: 0.08 + random(`${seed}z${i}`) * 0.22,
        kind: i % 5,
      };
    });
    return { chunkGeo: g, chunkMat: m, chunks: arr };
  }, [seed]);

  useEffect(() => () => { chunkGeo.dispose(); chunkMat.dispose(); }, [chunkGeo, chunkMat]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    if (!chunkRef.current) return;
    const bx = bhLocal[0], by = bhLocal[1], bz = bhLocal[2];
    for (let i = 0; i < CHUNK_N; i++) {
      const ch = chunks[i];
      const u = (ch.phase + t * ch.spd) % 1;
      const pull = u * u;
      // Start on Earth's surface shell (at current earthRadius * earthScale), spiral straight into embedded black hole!
      const startR = earthRadius * Math.max(0.32, earthScale) * (1.02 + (1 - pull) * 0.28);
      const sx = ch.dir[0] * startR;
      const sy = ch.dir[1] * startR;
      const sz = ch.dir[2] * startR;

      const swirl = pull * 4.4;
      const cosA = Math.cos(swirl), sinA = Math.sin(swirl);
      const dx = sx - bx, dz = sz - bz;
      const rx = dx * cosA - dz * sinA;
      const rz = dx * sinA + dz * cosA;

      const px = bx + rx * (1 - pull * 0.94);
      const py = by + (sy - by) * (1 - pull * 0.94);
      const pz = bz + rz * (1 - pull * 0.94);

      const fade = u < 0.08 ? u / 0.08 : u > 0.88 ? (1 - u) / 0.12 : 1;
      const vis = c > 0.96 ? (1 - c) / 0.04 : 1;
      const sc = ch.sz * fade * vis * (0.6 + c * 0.75);

      dummy.position.set(px, py, pz);
      dummy.lookAt(bx, by, bz);
      dummy.scale.set(sc * (1 - pull * 0.5), sc * (1 - pull * 0.5), sc * (1.2 + pull * 5.2));
      dummy.updateMatrix();
      chunkRef.current.setMatrixAt(i, dummy.matrix);

      // Ocean cyan steam early -> fiery molten orange/red crust chunks -> white-hot plasma near horizon!
      if (u > 0.86) col.set("#ffffff");
      else if (c < 0.35 && ch.kind === 0) col.set("#7fe9ff"); // boiling Arabian Sea / Bay of Bengal vapor!
      else if (ch.kind < 3) col.set("#ff6a14");
      else if (ch.kind === 3) col.set("#ffd25a");
      else col.set("#b91c1c");
      chunkRef.current.setColorAt(i, col);
    }
    chunkRef.current.instanceMatrix.needsUpdate = true;
    if (chunkRef.current.instanceColor) chunkRef.current.instanceColor.needsUpdate = true;
  }, [bhLocal[0], bhLocal[1], bhLocal[2], earthRadius, earthScale, t, c, chunks, dummy, col]);

  return (
    <group position={center}>
      {/* Earth globe (world_ind.json India facing the embedded singularity) cracking & collapsing inward! */}
      {earthScale > 0.015 && (
        <group scale={earthScale} rotation={[0.26, -2.92 + t * 0.03, 0.05]}>
          <mesh>
            <sphereGeometry args={[earthRadius, 48, 34]} />
            <meshStandardMaterial
              map={earthTex}
              roughness={0.82}
              emissive="#ff440e"
              emissiveIntensity={0.18 + c * 0.95}
            />
          </mesh>
          {/* Emissive glowing orange magma fracture web spreading over Earth's crust (KtoefCOBcgg 3:03 & 5:54!) */}
          <mesh scale={1.012}>
            <icosahedronGeometry args={[earthRadius, 3]} />
            <meshBasicMaterial
              color="#ff781a"
              wireframe
              transparent
              opacity={Math.min(0.85, 0.14 + c * 0.85)}
              toneMapped={false}
            />
          </mesh>
          {/* Heated amber-orange atmospheric limb */}
          <mesh scale={1.055}>
            <sphereGeometry args={[earthRadius, 36, 24]} />
            <meshBasicMaterial
              color={c > 0.3 ? "#ff7b24" : "#67c8ff"}
              transparent
              opacity={0.22 + c * 0.22}
              side={THREE.BackSide}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}

      {/* 520 molten crust slabs + boiling ocean plasma spiraling straight into the embedded singularity */}
      <instancedMesh ref={chunkRef} args={[chunkGeo, chunkMat, CHUNK_N]} frustumCulled={false} />

      {/* The Black Hole embedded RIGHT inside India -> sinking into Earth's core! */}
      <BlackHoleFX
        position={bhLocal}
        radius={bhRadius}
        t={t}
        tempC={tempC}
        hawkingStrength={0}
        diskStrength={1}
        lensingStrength={1}
        jetStrength={0.72 + c * 0.28}
        diskTilt={[0.28, 0, -0.18]}
        seed={`${seed}bh`}
      />
    </group>
  );
};
