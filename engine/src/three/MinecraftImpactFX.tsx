// MINECRAFT-GRADE LOW-POLY IMPACT FX (Engine v5.1):
// Owner rule: low-poly is NOT cheap! Multi-layered, crisp, physical low-poly impacts:
//   - Crisp core flash (0..0.18 s)
//   - Expanding faceted ground dust shockwave ring
//   - Billowing tiered low-poly smoke clouds that rise, expand, and softly shrink away
//   - Ballistic masonry chunks & glittering cyan-white window glass shards that bounce ONCE under 9.81 m/s^2
//     and settle cleanly to rest on the ground (never spinning forever, never uniform little cubes!).
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { V3 } from "../physics/sim";

const G = 9.81;

export type ImpactBurstSpec = {
  id: string;
  at: number;        // impact time (s)
  pos: V3;           // ground contact world pos
  scale?: number;    // 1.0 = auto/car, 2.2 = 11-ton bus, 3.0 = desert truck/boulder
  palette?: "urban" | "desert" | "water";
};

const PALETTES = {
  urban: {
    dust: ["#d9d1c5", "#bfb6a8", "#9e968c", "#ece7df"],
    debris: ["#5c636e", "#7a828e", "#a89f91", "#3a404a", "#c95b45"],
    flash: "#fff4d6",
    glass: "#bceeff",
  },
  desert: {
    dust: ["#e6c38c", "#d6a96e", "#c49052", "#f2d8ae"],
    debris: ["#b5673b", "#8f5334", "#c98b55", "#6e4733", "#a85d38"],
    flash: "#fff2cc",
    glass: "#e8f6ff",
  },
  water: {
    dust: ["#ffffff", "#d9f4ff", "#a6e2ff", "#eefaff"],
    debris: ["#6ec9f5", "#a8e4ff", "#ffffff", "#3a9fd4", "#d6f4ff"],
    flash: "#ffffff",
    glass: "#e0f7ff",
  },
};

export const MinecraftImpactBurst: React.FC<{
  spec: ImpactBurstSpec;
  t: number;
  floorY?: number;
}> = ({ spec, t, floorY }) => {
  const age = t - spec.at;
  const sc = spec.scale ?? 1.0;
  const pal = PALETTES[spec.palette ?? "urban"];
  const fy = floorY ?? spec.pos[1];

  const PUFF_N = 36;
  const DEBRIS_N = 44;
  const GLASS_N = spec.palette === "urban" ? 28 : 10;

  const puffRef = useRef<THREE.InstancedMesh>(null!);
  const debrisRef = useRef<THREE.InstancedMesh>(null!);
  const glassRef = useRef<THREE.InstancedMesh>(null!);

  const seeds = useMemo(() => {
    const puffs = Array.from({ length: PUFF_N }, (_, i) => ({
      a: (i / PUFF_N) * Math.PI * 2 + random(`${spec.id}pa${i}`) * 0.45,
      ring: i < 20, // inner 20 form expanding radial ground ring; upper 16 billow upward!
      spd: (i < 20 ? 5.5 + random(`${spec.id}ps${i}`) * 7.5 : 1.5 + random(`${spec.id}ps${i}`) * 3.8) * sc,
      up: (i < 20 ? 1.2 + random(`${spec.id}pu${i}`) * 2.2 : 4.2 + random(`${spec.id}pu${i}`) * 6.5) * sc,
      r0: (0.45 + random(`${spec.id}pr${i}`) * 0.65) * sc,
      life: 1.45 + random(`${spec.id}pl${i}`) * 1.45,
      col: pal.dust[i % pal.dust.length],
      rot: [random(`${spec.id}px${i}`) * 6, random(`${spec.id}py${i}`) * 6, 0] as V3,
    }));
    const debris = Array.from({ length: DEBRIS_N }, (_, i) => ({
      a: random(`${spec.id}da${i}`) * Math.PI * 2,
      vHoriz: (2.8 + random(`${spec.id}dh${i}`) * 9.5) * Math.sqrt(sc),
      vUp: (4.5 + random(`${spec.id}dv${i}`) * 10.5) * Math.sqrt(sc),
      sx: (0.14 + random(`${spec.id}dx${i}`) * 0.34) * Math.min(1.6, sc),
      sy: (0.10 + random(`${spec.id}dy${i}`) * 0.22) * Math.min(1.6, sc),
      sz: (0.14 + random(`${spec.id}dz${i}`) * 0.32) * Math.min(1.6, sc),
      spin: [(random(`${spec.id}rx${i}`) - 0.5) * 9, (random(`${spec.id}ry${i}`) - 0.5) * 9, (random(`${spec.id}rz${i}`) - 0.5) * 9] as V3,
      col: pal.debris[i % pal.debris.length],
      restitution: 0.25 + random(`${spec.id}re${i}`) * 0.2,
    }));
    const glass = Array.from({ length: GLASS_N }, (_, i) => ({
      a: random(`${spec.id}ga${i}`) * Math.PI * 2,
      vHoriz: (4.5 + random(`${spec.id}gh${i}`) * 11.0) * Math.sqrt(sc),
      vUp: (5.2 + random(`${spec.id}gv${i}`) * 9.2) * Math.sqrt(sc),
      s: (0.10 + random(`${spec.id}gs${i}`) * 0.18) * Math.min(1.5, sc),
      spin: [(random(`${spec.id}grx${i}`) - 0.5) * 14, (random(`${spec.id}gry${i}`) - 0.5) * 14, (random(`${spec.id}grz${i}`) - 0.5) * 14] as V3,
    }));
    return { puffs, debris, glass };
  }, [spec.id, sc, pal.dust, pal.debris, GLASS_N]);

  const { puffGeo, boxGeo, glassGeo, puffMat, debrisMat, glassMat } = useMemo(
    () => ({
      puffGeo: new THREE.IcosahedronGeometry(1, 0),
      boxGeo: new THREE.BoxGeometry(1, 1, 1),
      glassGeo: new THREE.BoxGeometry(1, 0.08, 0.7),
      puffMat: new THREE.MeshStandardMaterial({
        flatShading: true,
        roughness: 0.95,
        transparent: true,
        opacity: 0.82,
      }),
      debrisMat: new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.9 }),
      glassMat: new THREE.MeshStandardMaterial({
        color: pal.glass,
        emissive: pal.glass,
        emissiveIntensity: 0.35,
        flatShading: true,
        roughness: 0.15,
        metalness: 0.2,
        transparent: true,
        opacity: 0.78,
      }),
    }),
    [pal.glass]
  );

  useLayoutEffect(() => {
    const pm = puffRef.current;
    const dm = debrisRef.current;
    const gm = glassRef.current;
    if (!pm || !dm || !gm) return;
    const m = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const eul = new THREE.Euler();
    const scl = new THREE.Vector3();
    const col = new THREE.Color();

    // 1. Expanding dust ring + rising billowing smoke puffs
    for (let i = 0; i < PUFF_N; i++) {
      const p = seeds.puffs[i];
      if (age < 0 || age > p.life) {
        m.makeScale(0, 0, 0);
        pm.setMatrixAt(i, m);
        continue;
      }
      const u = age / p.life;
      // Fast outward burst with exponential air drag (1 - exp(-k*t))
      const dragT = (1 - Math.exp(-age * 2.1)) / 2.1;
      const dist = p.spd * dragT;
      const y = fy + 0.35 * sc + p.up * dragT + (p.ring ? 0 : age * 0.85 * sc);
      // Crisp Minecraft pop-in then smooth shrink-out
      const sizeK = u < 0.12 ? u / 0.12 : Math.pow(1 - (u - 0.12) / 0.88, 1.15);
      const r = p.r0 * (0.65 + 1.15 * Math.sqrt(u)) * sizeK;
      pos.set(spec.pos[0] + Math.cos(p.a) * dist, y, spec.pos[2] + Math.sin(p.a) * dist);
      eul.set(p.rot[0] + age * 0.7, p.rot[1] + age * 0.5, 0);
      quat.setFromEuler(eul);
      scl.set(r, r * (p.ring ? 0.68 : 1.0), r);
      m.compose(pos, quat, scl);
      pm.setMatrixAt(i, m);
      pm.setColorAt(i, col.set(p.col));
    }
    pm.instanceMatrix.needsUpdate = true;
    if (pm.instanceColor) pm.instanceColor.needsUpdate = true;

    // 2. Ballistic debris chunks that bounce once and settle cleanly at rest!
    for (let i = 0; i < DEBRIS_N; i++) {
      const d = seeds.debris[i];
      if (age < 0 || age > 12) {
        m.makeScale(0, 0, 0);
        dm.setMatrixAt(i, m);
        continue;
      }
      const tBounce1 = (2 * d.vUp) / G;
      const vUp2 = d.vUp * d.restitution;
      const tBounce2 = tBounce1 + (2 * vUp2) / G;
      let yRel = 0;
      let horizDist = 0;
      let spinT = 0;
      if (age < tBounce1) {
        yRel = d.vUp * age - 0.5 * G * age * age;
        horizDist = d.vHoriz * age;
        spinT = age;
      } else if (age < tBounce2) {
        const dt2 = age - tBounce1;
        yRel = vUp2 * dt2 - 0.5 * G * dt2 * dt2;
        horizDist = d.vHoriz * tBounce1 + d.vHoriz * 0.45 * dt2;
        spinT = tBounce1 + dt2 * 0.45;
      } else {
        // Resting cleanly on the ground (zero infinite spinning!)
        yRel = 0;
        horizDist = d.vHoriz * tBounce1 + d.vHoriz * 0.45 * (tBounce2 - tBounce1);
        spinT = tBounce1 + (tBounce2 - tBounce1) * 0.45;
      }
      pos.set(
        spec.pos[0] + Math.cos(d.a) * horizDist,
        fy + d.sy * 0.5 + Math.max(0, yRel),
        spec.pos[2] + Math.sin(d.a) * horizDist
      );
      eul.set(d.spin[0] * spinT, d.spin[1] * spinT, d.spin[2] * spinT);
      quat.setFromEuler(eul);
      scl.set(d.sx, d.sy, d.sz);
      m.compose(pos, quat, scl);
      dm.setMatrixAt(i, m);
      dm.setColorAt(i, col.set(d.col));
    }
    dm.instanceMatrix.needsUpdate = true;
    if (dm.instanceColor) dm.instanceColor.needsUpdate = true;

    // 3. Glittering window glass shards that arc and settle cleanly
    for (let i = 0; i < GLASS_N; i++) {
      const g = seeds.glass[i];
      if (age < 0 || age > 10) {
        m.makeScale(0, 0, 0);
        gm.setMatrixAt(i, m);
        continue;
      }
      const tLand = (2 * g.vUp) / G;
      const clampedT = Math.min(age, tLand);
      const yRel = Math.max(0, g.vUp * clampedT - 0.5 * G * clampedT * clampedT);
      const dist = g.vHoriz * clampedT;
      pos.set(spec.pos[0] + Math.cos(g.a) * dist, fy + 0.04 + yRel, spec.pos[2] + Math.sin(g.a) * dist);
      eul.set(g.spin[0] * clampedT, g.spin[1] * clampedT, g.spin[2] * clampedT);
      quat.setFromEuler(eul);
      scl.set(g.s, g.s, g.s);
      m.compose(pos, quat, scl);
      gm.setMatrixAt(i, m);
    }
    gm.instanceMatrix.needsUpdate = true;
  }, [age, fy, sc, seeds, spec.pos, GLASS_N]);

  if (age < 0 || age > 12) return null;

  const flashOp = age < 0.22 ? Math.pow(1 - age / 0.22, 1.6) * 0.92 : 0;
  const ringOp = age < 0.9 ? (1 - age / 0.9) * 0.72 : 0;
  const ringR = (0.8 + age * 14.5) * sc;

  return (
    <group>
      {/* Brief crisp impact flash */}
      {flashOp > 0.02 && (
        <mesh position={[spec.pos[0], fy + 0.65 * sc, spec.pos[2]]} scale={(1.1 + age * 7.0) * sc}>
          <icosahedronGeometry args={[1, 0]} />
          <meshBasicMaterial color={pal.flash} transparent opacity={flashOp} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
      {/* Expanding faceted shockwave dust ring */}
      {ringOp > 0.02 && (
        <mesh position={[spec.pos[0], fy + 0.14, spec.pos[2]]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[ringR * 0.74, ringR, 14]} />
          <meshBasicMaterial color={pal.dust[0]} transparent opacity={ringOp} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
      <instancedMesh ref={puffRef} args={[puffGeo, puffMat, PUFF_N]} frustumCulled={false} />
      <instancedMesh ref={debrisRef} args={[boxGeo, debrisMat, DEBRIS_N]} castShadow receiveShadow frustumCulled={false} />
      <instancedMesh ref={glassRef} args={[glassGeo, glassMat, GLASS_N]} frustumCulled={false} />
    </group>
  );
};
