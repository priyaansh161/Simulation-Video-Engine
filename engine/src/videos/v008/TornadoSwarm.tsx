// RICH INSTANCED TORNADO PARTICLE SWARM (Engine v4.9-5.0 · v008):
// 1,180+ flat low-poly particles circling the tornado across 3 physically-motivated layers:
//   1. 620 fine dust motes & ground-skimming inflow wind streaks
//   2. 340 organic green leaves, twigs & wood splinters (bright green halo at EF 0.4 -> EF 1.6!)
//   3. 220 tumbling urban micro-debris (shingles, cardboard/paper scraps, glass glints, masonry chunks)
// Smoothly shifts color with `heat` (0 -> 1: dusty storm -> warm amber -> Venus orange -> solar plasma)
// and scales cleanly from street EF 0.0 (r=2.4 m) up to EF 7.0+ mega-wedge!
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";

export type TornadoSwarmProps = {
  center: [number, number];
  coreRadius: number;
  windSpeed: number;
  height: number;
  t: number;
  /** 0..1 foliage density (peaks around EF 0.8..2.0 when trees strip green). */
  foliage?: number;
  /** 0..1 aerodynamic friction heating (0 = cool storm dust, 0.5 = amber, 1 = glowing orange/gold). */
  heat?: number;
  /** 0..1 overall visibility/intensity fade-in (e.g. 0 before touchdown). */
  intensity?: number;
  spin?: 1 | -1;
};

const DUST_N = 620;
const LEAF_N = 340;
const DEBRIS_N = 220;

const DUST_COLS = ["#c4beb2", "#b3ada2", "#d6d0c4", "#9ca3ab", "#a89f91"];
const LEAF_COLS = ["#46a845", "#5cb84d", "#2f8a32", "#72c45a", "#8a6a3a", "#6e4a30"];
const DEBRIS_COLS = ["#b84a39", "#d9c7a8", "#8fb3d1", "#eef2f6", "#5a6470", "#e0b36a", "#9ce4ff", "#c9855f"];

function smooth01(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
}

export const TornadoSwarm: React.FC<TornadoSwarmProps> = ({
  center,
  coreRadius,
  windSpeed,
  height,
  t,
  foliage = 0.7,
  heat = 0,
  intensity = 1,
  spin = 1,
}) => {
  const [cx, cz] = center;
  const dustRef = useRef<THREE.InstancedMesh>(null!);
  const leafRef = useRef<THREE.InstancedMesh>(null!);
  const debrisRef = useRef<THREE.InstancedMesh>(null!);

  const dustSeeds = useMemo(() => Array.from({ length: DUST_N }, (_, i) => ({
    inflow: i < 180,
    a0: random(`tsda${i}`) * Math.PI * 2,
    h0: random(`tsdh${i}`),
    rK: i < 180 ? (1.1 + random(`tsdr${i}`) * 2.4) : (0.55 + random(`tsdr${i}`) * 1.45),
    spd: 0.65 + random(`tsds${i}`) * 0.95,
    sc: 0.14 + random(`tsdz${i}`) * 0.34,
    ci: i % DUST_COLS.length,
  })), []);

  const leafSeeds = useMemo(() => Array.from({ length: LEAF_N }, (_, i) => ({
    a0: random(`tsla${i}`) * Math.PI * 2,
    h0: random(`tslh${i}`),
    rK: 0.72 + random(`tslr${i}`) * 1.65,
    spd: 0.75 + random(`tsls${i}`) * 0.95,
    sx: 0.16 + random(`tslx${i}`) * 0.34,
    sy: 0.03 + random(`tsly${i}`) * 0.06,
    sz: 0.12 + random(`tslz${i}`) * 0.24,
    ci: i % LEAF_COLS.length,
  })), []);

  const debrisSeeds = useMemo(() => Array.from({ length: DEBRIS_N }, (_, i) => ({
    a0: random(`tsba${i}`) * Math.PI * 2,
    h0: random(`tsbh${i}`),
    rK: 0.80 + random(`tsbr${i}`) * 1.35,
    spd: 0.55 + random(`tsbs${i}`) * 0.85,
    sx: 0.28 + random(`tsbx${i}`) * 0.78,
    sy: 0.06 + random(`tsby${i}`) * 0.24,
    sz: 0.24 + random(`tsbz${i}`) * 0.65,
    ci: i % DEBRIS_COLS.length,
  })), []);

  const dustMat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 1, transparent: true, opacity: 0.72, depthWrite: false });
    m.userData.noAO = true;
    return m;
  }, []);
  const leafMat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.95 });
    m.userData.noAO = true;
    return m;
  }, []);
  const debrisMat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.9 });
    return m;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);
  const hotAmber = useMemo(() => new THREE.Color("#ff7b1a"), []);
  const hotGold = useMemo(() => new THREE.Color("#ffe38a"), []);

  useLayoutEffect(() => {
    const vis = smooth01(intensity);
    const wNorm = Math.min(1, Math.max(0, (windSpeed - 18) / 140));
    const spinRate = (1.8 + wNorm * 5.2) * spin;
    const sizeUnit = Math.pow(Math.max(1, coreRadius / 3.5), 0.62);
    const hHeat = Math.max(0, Math.min(1, heat));

    // Smoothly shift emissive glow from cool storm (0) -> warm amber (0.5) -> molten solar gold (1.0)
    if (hHeat > 0.02) {
      const em = col.copy(hotAmber).lerp(hotGold, Math.max(0, (hHeat - 0.55) / 0.45));
      dustMat.emissive.copy(em);
      dustMat.emissiveIntensity = hHeat * 0.85;
      debrisMat.emissive.copy(em);
      debrisMat.emissiveIntensity = hHeat * 0.95;
    } else {
      dustMat.emissive.set("#000000");
      dustMat.emissiveIntensity = 0;
      debrisMat.emissive.set("#000000");
      debrisMat.emissiveIntensity = 0;
    }

    const spineAt = (y: number): [number, number] => {
      const hf = Math.min(1.15, y / Math.max(10, height));
      return [
        cx + Math.sin(t * 1.4 + y * 0.045) * coreRadius * 0.14 * hf,
        cz + Math.cos(t * 1.15 + y * 0.04) * coreRadius * 0.14 * hf,
      ];
    };

    // 1. Dust motes & ground inflow streaks
    const dm = dustRef.current;
    if (dm) {
      for (let i = 0; i < DUST_N; i++) {
        const s = dustSeeds[i];
        const life = (s.h0 + t * (s.inflow ? 0.24 : 0.14) * (0.75 + wNorm * 0.85) * s.spd) % 1;
        const env = smooth01(life / 0.14) * (1 - smooth01((life - 0.78) / 0.22));
        if (vis < 0.01) {
          dummy.scale.setScalar(0.0001);
          dummy.position.set(0, -9999, 0);
        } else if (s.inflow) {
          // Ground-skimming dust streaks rushing inward toward the touchdown core
          const inward = 1 - life;
          const r = coreRadius * (0.65 + s.rK * (0.35 + 0.85 * inward));
          const y = 0.22 + (1 - inward) * Math.min(8, coreRadius * 0.65) + Math.sin(t * 4 + i) * 0.18;
          const ang = s.a0 + t * spinRate * 0.72 * s.spd;
          dummy.position.set(cx + Math.cos(ang) * r, y, cz + Math.sin(ang) * r);
          dummy.rotation.set(0, -ang, 0);
          const sc = s.sc * sizeUnit * env * vis;
          dummy.scale.set(sc * 0.9, sc * 0.42, sc * (2.4 + wNorm * 2.2));
        } else {
          const y = 0.5 + life * height * 0.86;
          const [sx, sz] = spineAt(y);
          const r = coreRadius * (0.52 + 1.35 * Math.pow(life, 1.3)) * s.rK;
          const ang = s.a0 + t * spinRate * (1.28 - life * 0.55) * s.spd;
          dummy.position.set(sx + Math.cos(ang) * r, y, sz + Math.sin(ang) * r);
          dummy.rotation.set(t * 2.2 * s.spd + i, ang, t * 1.6 * s.spd);
          const sc = s.sc * sizeUnit * (0.65 + life * 0.95) * env * vis;
          dummy.scale.set(sc * 1.2, sc * 0.72, sc);
        }
        dummy.updateMatrix();
        dm.setMatrixAt(i, dummy.matrix);
        col.set(DUST_COLS[s.ci]);
        if (hHeat > 0.02) col.lerp(hotAmber, Math.min(1, hHeat * 1.15));
        dm.setColorAt(i, col);
      }
      dm.instanceMatrix.needsUpdate = true;
      if (dm.instanceColor) dm.instanceColor.needsUpdate = true;
    }

    // 2. Green leaves, twigs & wooden splinters
    const lm = leafRef.current;
    if (lm) {
      const fVis = vis * smooth01(foliage);
      for (let i = 0; i < LEAF_N; i++) {
        const s = leafSeeds[i];
        const life = (s.h0 + t * (0.11 + wNorm * 0.14) * s.spd) % 1;
        const env = smooth01(life / 0.1) * (1 - smooth01((life - 0.82) / 0.18));
        if (fVis < 0.01) {
          dummy.scale.setScalar(0.0001);
          dummy.position.set(0, -9999, 0);
        } else {
          const y = 0.4 + life * height * 0.72;
          const [sx, sz] = spineAt(y);
          const r = coreRadius * (0.68 + 1.25 * Math.pow(life, 1.25)) * s.rK;
          const ang = s.a0 + t * spinRate * (1.35 - life * 0.5) * s.spd;
          dummy.position.set(sx + Math.cos(ang) * r, y, sz + Math.sin(ang) * r);
          dummy.rotation.set(t * 6.5 * s.spd + i, ang * 1.4, t * 5.2 * s.spd);
          const sc = sizeUnit * env * fVis;
          dummy.scale.set(s.sx * sc, s.sy * sc, s.sz * sc);
        }
        dummy.updateMatrix();
        lm.setMatrixAt(i, dummy.matrix);
        lm.setColorAt(i, col.set(LEAF_COLS[s.ci]));
      }
      lm.instanceMatrix.needsUpdate = true;
      if (lm.instanceColor) lm.instanceColor.needsUpdate = true;
    }

    // 3. Tumbling urban micro-debris (shingles, scraps, glass, masonry, embers)
    const bm = debrisRef.current;
    if (bm) {
      const dVis = vis * smooth01((windSpeed - 22) / 35);
      for (let i = 0; i < DEBRIS_N; i++) {
        const s = debrisSeeds[i];
        const life = (s.h0 + t * (0.09 + wNorm * 0.12) * s.spd) % 1;
        const env = smooth01(life / 0.1) * (1 - smooth01((life - 0.84) / 0.16));
        if (dVis < 0.01) {
          dummy.scale.setScalar(0.0001);
          dummy.position.set(0, -9999, 0);
        } else {
          const y = 0.6 + life * height * 0.68;
          const [sx, sz] = spineAt(y);
          const r = coreRadius * (0.76 + 1.15 * Math.pow(life, 1.35)) * s.rK;
          const ang = s.a0 + t * spinRate * (1.15 - life * 0.45) * s.spd;
          dummy.position.set(sx + Math.cos(ang) * r, y, sz + Math.sin(ang) * r);
          dummy.rotation.set(t * 4.8 * s.spd + i, ang, t * 3.9 * s.spd);
          const sc = sizeUnit * env * dVis;
          dummy.scale.set(s.sx * sc, s.sy * sc, s.sz * sc);
        }
        dummy.updateMatrix();
        bm.setMatrixAt(i, dummy.matrix);
        col.set(DEBRIS_COLS[s.ci]);
        if (hHeat > 0.02) col.lerp(hHeat > 0.6 ? hotGold : hotAmber, Math.min(1, hHeat * 1.1));
        bm.setColorAt(i, col);
      }
      bm.instanceMatrix.needsUpdate = true;
      if (bm.instanceColor) bm.instanceColor.needsUpdate = true;
    }
  });

  return (
    <group>
      <instancedMesh ref={dustRef} args={[undefined, undefined, DUST_N]} material={dustMat} frustumCulled={false}>
        <icosahedronGeometry args={[1, 0]} />
      </instancedMesh>
      <instancedMesh ref={leafRef} args={[undefined, undefined, LEAF_N]} material={leafMat} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      <instancedMesh ref={debrisRef} args={[undefined, undefined, DEBRIS_N]} material={debrisMat} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
    </group>
  );
};
