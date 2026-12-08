// ZERO-G FLUID & ATMOSPHERIC FX (Engine v5.1):
// Physically accurate zero-gravity liquids & adiabatic condensation mist:
//   1. FloatingChaiCluster   - golden cutting chai pulling from Fred's glass, pinching by surface tension into
//                              wobbling glossy spheres, then splitting into orbiting micro-droplets on finger poke!
//   2. ZeroGWaterfall        - 45 m Western Ghats basalt cliff waterfall: normal parabolic fall -> straight
//                              horizontal 4.5 m/s jet breaking into 240 floating water spheres + lifting plunge pool
//                              -> roaring white foaming collapse when gravity returns!
//   3. ReboundingOceanFX     - faceted Arabian Sea with hydraulic rebound columns, floating ocean spheres, and a
//                              skyscraper-tall multi-tier low-poly splash dome for the 250 m ship snap-back!
//   4. CondensationMistFX    - translucent adiabatic fog wisps & shimmering frost crystals (dew-point flash -> -40 C).
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { V3 } from "../physics/sim";
import { flatMat } from "./Flat";

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (x: number) => {
  const k = cl(x);
  return k * k * (3 - 2 * k);
};

// Shared glossy low-poly liquid materials (crisp faceted highlights, no blurry sprites)
const chaiMat = new THREE.MeshStandardMaterial({
  color: "#b8763e",
  emissive: "#6b3d17",
  emissiveIntensity: 0.16,
  roughness: 0.14,
  metalness: 0.08,
  flatShading: true,
});
const waterMat = new THREE.MeshStandardMaterial({
  color: "#3fb2e6",
  emissive: "#1a6d9c",
  emissiveIntensity: 0.22,
  roughness: 0.12,
  metalness: 0.1,
  flatShading: true,
  transparent: true,
  opacity: 0.88,
});
const foamMat = new THREE.MeshStandardMaterial({
  color: "#eef9ff",
  emissive: "#b8e6ff",
  emissiveIntensity: 0.25,
  roughness: 0.35,
  flatShading: true,
  transparent: true,
  opacity: 0.85,
});
const seaDeepMat = new THREE.MeshStandardMaterial({
  color: "#14608c",
  emissive: "#0a334d",
  emissiveIntensity: 0.15,
  roughness: 0.24,
  metalness: 0.14,
  flatShading: true,
});

// =====================================================================================================
// 1. FLOATING CHAI CLUSTER (Camera-space or world-space cutting chai spheres + interactive poke split!)
// =====================================================================================================
export const FloatingChaiCluster: React.FC<{
  origin: V3;
  age: number;     // seconds since g = 0 (can be slow-motion physical age or visual age)
  pokeAge: number; // seconds since Fred's finger pokes the hero sphere (< 0 before poke)
  scale?: number;
}> = ({ origin, age, pokeAge, scale = 1 }) => {
  const blobs = useMemo(
    () => [
      // Hero lead sphere (splits on poke!)
      { dir: [0.06, 0.22, -0.05] as V3, r: 0.036, ph: 0.2, hero: true },
      { dir: [-0.08, 0.16, 0.04] as V3, r: 0.025, ph: 1.4, hero: false },
      { dir: [0.12, 0.13, 0.06] as V3, r: 0.021, ph: 2.3, hero: false },
      { dir: [-0.02, 0.29, -0.08] as V3, r: 0.022, ph: 3.1, hero: false },
      { dir: [0.09, 0.27, 0.02] as V3, r: 0.018, ph: 4.0, hero: false },
      { dir: [-0.11, 0.24, -0.02] as V3, r: 0.017, ph: 4.9, hero: false },
      { dir: [0.01, 0.10, 0.05] as V3, r: 0.015, ph: 5.5, hero: false },
      { dir: [-0.05, 0.34, 0.03] as V3, r: 0.014, ph: 6.1, hero: false },
    ],
    []
  );

  const splitDrops = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2 + 0.3;
        const el = (i % 3 - 1) * 0.45;
        return {
          dir: [Math.cos(a) * Math.cos(el), Math.sin(el) + 0.18, Math.sin(a) * Math.cos(el)] as V3,
          r: 0.012 + (i % 3) * 0.004,
          ph: i * 1.1,
        };
      }),
    []
  );

  if (age <= 0) return null;
  const rise = Math.min(1.6, age * 0.55);
  // Early pinching ribbon (0..0.9 s) pulling cleanly out of the glass rim before snapping into pure spheres
  const ribbonK = cl(1 - (age - 0.35) / 0.65);

  return (
    <group position={origin} scale={scale}>
      {ribbonK > 0.03 && (
        <mesh position={[0.02 * rise, 0.07 * rise, -0.01 * rise]} rotation={[0.18, 0, -0.14]} material={chaiMat}>
          <cylinderGeometry args={[0.011 * ribbonK, 0.022 * ribbonK, 0.14 * cl(age * 2.2), 8]} />
        </mesh>
      )}
      {blobs.map((b, i) => {
        const px = b.dir[0] * (0.35 + rise * 1.15);
        const py = b.dir[1] * (0.25 + rise * 1.25);
        const pz = b.dir[2] * (0.35 + rise * 1.15);
        const wobX = 1 + 0.14 * Math.sin(age * 6.5 + b.ph);
        const wobY = 1 + 0.14 * Math.cos(age * 6.5 + b.ph);
        const wobZ = 1 / Math.sqrt(wobX * wobY);

        if (b.hero && pokeAge >= 0) {
          // Hero sphere ripples & splits cleanly into 7 orbiting mini-droplets when Fred pokes it!
          const spread = smooth(pokeAge / 0.85) * 0.15 + pokeAge * 0.045;
          const coreShrink = cl(1 - pokeAge * 3.8);
          return (
            <group key={i} position={[px, py, pz]}>
              {coreShrink > 0.02 && (
                <mesh scale={[b.r * coreShrink * 1.35, b.r * coreShrink * 0.72, b.r * coreShrink * 1.35]} material={chaiMat}>
                  <icosahedronGeometry args={[1, 1]} />
                </mesh>
              )}
              {splitDrops.map((sd, si) => {
                const sw = 1 + 0.16 * Math.sin(pokeAge * 9 + sd.ph);
                return (
                  <mesh
                    key={si}
                    position={[sd.dir[0] * spread, sd.dir[1] * spread, sd.dir[2] * spread]}
                    scale={[sd.r * sw, sd.r / sw, sd.r * (0.95 + 0.08 * Math.cos(pokeAge * 8 + sd.ph))]}
                    material={chaiMat}
                    castShadow
                  >
                    <icosahedronGeometry args={[1, 1]} />
                  </mesh>
                );
              })}
            </group>
          );
        }

        const pop = smooth(age / 0.35);
        return (
          <mesh
            key={i}
            position={[px, py, pz]}
            scale={[b.r * pop * wobX, b.r * pop * wobY, b.r * pop * wobZ]}
            material={chaiMat}
            castShadow
          >
            <icosahedronGeometry args={[1, 1]} />
          </mesh>
        );
      })}
    </group>
  );
};

// =====================================================================================================
// 2. ZERO-G WESTERN GHATS WATERFALL (45 m basalt cliff -> horizontal 4.5 m/s floating spheres -> collapse!)
// =====================================================================================================
export const ZeroGWaterfall: React.FC<{
  position?: V3;
  rotation?: V3;
  t: number;        // continuous animation clock (s)
  zeroGAge: number; // seconds since gravity turned off (< 0 = normal 9.81 m/s^2 waterfall!)
  snapAge?: number; // seconds since T=60s gravity returned (< 0 = still in zero-g)
}> = ({ position = [0, 0, -28], rotation = [0, 0, 0], t, zeroGAge, snapAge = -1 }) => {
  const CLIFF_H = 38;
  const V_LIP = 5.4; // visual horizontal crest speed (scaled cleanly for dramatic readability at 8..14 s)
  const SPHERE_N = 260;
  const POOL_N = 44;

  const sphereRef = useRef<THREE.InstancedMesh>(null!);
  const poolRef = useRef<THREE.InstancedMesh>(null!);

  const seeds = useMemo(() => {
    const spheres = Array.from({ length: SPHERE_N }, (_, i) => ({
      xOff: (random(`wfx${i}`) - 0.5) * 11.5,
      yOff: (random(`wfy${i}`) - 0.5) * 1.4,
      phase: random(`wfp${i}`),
      spdJit: 0.84 + random(`wfv${i}`) * 0.34,
      r: 0.38 + random(`wfr${i}`) * 0.85,
      driftY: (random(`wfdy${i}`) - 0.38) * 1.6,
      foam: random(`wff${i}`) > 0.72,
    }));
    const pool = Array.from({ length: POOL_N }, (_, i) => ({
      x: (random(`wpx${i}`) - 0.5) * 26,
      z: 4 + random(`wpz${i}`) * 18,
      r: 0.85 + random(`wpr${i}`) * 1.9,
      upSpd: 0.55 + random(`wpu${i}`) * 1.15,
      ph: random(`wpp${i}`) * Math.PI * 2,
    }));
    return { spheres, pool };
  }, []);

  const icoGeo = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  const blobMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        flatShading: true,
        roughness: 0.14,
        metalness: 0.1,
        transparent: true,
        opacity: 0.86,
      }),
    []
  );

  useLayoutEffect(() => {
    const sm = sphereRef.current;
    const pm = poolRef.current;
    if (!sm || !pm) return;
    const m = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const eul = new THREE.Euler();
    const scl = new THREE.Vector3();
    const col = new THREE.Color();

    // 1. Waterfall parcels: normal parabolic plunge before zeroG; STRAIGHT HORIZONTAL + breaking globes during zeroG;
    //    roaring vertical collapse when snapAge >= 0!
    for (let i = 0; i < SPHERE_N; i++) {
      const s = seeds.spheres[i];
      const cycle = 8.5;
      const travelT = ((t * 0.9 + s.phase * cycle) % cycle); // age of this parcel since leaving cliff lip (z = 0, y = CLIFF_H)
      let x = s.xOff;
      let y = CLIFF_H + s.yOff;
      let z = 0;
      let r = s.r;

      if (zeroGAge < 0) {
        // Normal gravity waterfall: curves downward cleanly into plunge pool
        const fallT = (travelT % 2.9);
        z = V_LIP * 0.75 * fallT;
        y = CLIFF_H - 0.5 * 9.81 * fallT * fallT;
        if (y < 0.4) {
          m.makeScale(0, 0, 0);
          sm.setMatrixAt(i, m);
          continue;
        }
        r = s.r * (0.9 + 0.3 * (fallT / 2.9));
      } else if (snapAge < 0) {
        // ZERO-G: shoots STRAIGHT OUT horizontally off the cliff ledge, breaking into wobbling floating spheres!
        const reachT = Math.min(travelT, zeroGAge + 1.2);
        z = V_LIP * s.spdJit * reachT;
        // Slight upward centrifugal/mist drift + gentle spread as Plateau-Rayleigh instability pinches spheres
        y = CLIFF_H + s.yOff + s.driftY * Math.sqrt(reachT) + 0.02 * zeroGAge * zeroGAge;
        // Keep a gorgeous spread right through the jungle canopy & past Fred's POV overlook (z = 16..34)
        const wob = 1 + 0.14 * Math.sin(t * 5 + i);
        r = s.r * (0.78 + 0.45 * cl(reachT / 4.5));
        pos.set(x + Math.sin(t * 0.7 + i) * 0.45, y, z);
        eul.set(t * 0.4 + i, t * 0.5 + i * 0.7, 0);
        quat.setFromEuler(eul);
        scl.set(r * wob, r / wob, r * (1.15 - 0.15 * cl(reachT / 2)));
        m.compose(pos, quat, scl);
        sm.setMatrixAt(i, m);
        sm.setColorAt(i, col.set(s.foam ? "#dcf6ff" : i % 3 === 0 ? "#5cc8f2" : "#2f9fd6"));
        continue;
      } else {
        // T=60s SNAP-BACK: suspended horizontal river (z = 2..46 m) crashes straight down under 9.81 m/s^2!
        const zInit = 2 + s.phase * 44;
        const yInit = CLIFF_H + s.yOff + s.driftY * 1.4;
        const dropY = yInit - 0.5 * 9.81 * snapAge * snapAge * (0.85 + 0.3 * s.spdJit);
        if (dropY <= 0.6) {
          // Billowing white splash foam exploding upward where water slams the canyon floor!
          const hitT = Math.sqrt((2 * yInit) / (9.81 * (0.85 + 0.3 * s.spdJit)));
          const post = Math.max(0, snapAge - hitT);
          y = 0.8 + post * 7.5 * (0.6 + s.phase) - 0.5 * 4.0 * post * post;
          z = zInit + Math.sin(i * 2.1) * post * 5.0;
          x = s.xOff + Math.cos(i * 1.7) * post * 6.5;
          r = s.r * (1.8 + post * 1.4) * cl(1 - post / 3.2);
          pos.set(x, Math.max(0.4, y), z);
          quat.identity();
          scl.setScalar(Math.max(0.001, r));
          m.compose(pos, quat, scl);
          sm.setMatrixAt(i, m);
          sm.setColorAt(i, col.set("#f0fbff"));
          continue;
        }
        z = zInit;
        y = dropY;
        pos.set(x, y, z);
        quat.identity();
        scl.set(r * 0.8, r * (1.4 + snapAge * 0.9), r * 0.8);
        m.compose(pos, quat, scl);
        sm.setMatrixAt(i, m);
        sm.setColorAt(i, col.set(s.foam ? "#eefaff" : "#4ebef0"));
        continue;
      }

      pos.set(x, y, z);
      quat.identity();
      scl.set(r, r * 1.55, r);
      m.compose(pos, quat, scl);
      sm.setMatrixAt(i, m);
      sm.setColorAt(i, col.set(s.foam ? "#e6f8ff" : "#38a9e0"));
    }
    sm.instanceMatrix.needsUpdate = true;
    if (sm.instanceColor) sm.instanceColor.needsUpdate = true;

    // 2. Plunge pool lifting blobs in zero-g (or splashing down on snap-back)
    for (let i = 0; i < POOL_N; i++) {
      const p = seeds.pool[i];
      if (zeroGAge <= 0) {
        m.makeScale(0, 0, 0);
        pm.setMatrixAt(i, m);
        continue;
      }
      let y = 0.6 + zeroGAge * p.upSpd;
      if (snapAge >= 0) {
        y = Math.max(0.5, y - 0.5 * 9.81 * snapAge * snapAge);
      }
      const wob = 1 + 0.14 * Math.sin(t * 3.5 + p.ph);
      pos.set(p.x + Math.sin(t * 0.5 + p.ph) * 0.8, y, p.z);
      eul.set(t * 0.3 + p.ph, t * 0.25, 0);
      quat.setFromEuler(eul);
      scl.set(p.r * wob, p.r * 0.72 / wob, p.r);
      m.compose(pos, quat, scl);
      pm.setMatrixAt(i, m);
      pm.setColorAt(i, col.set(i % 3 === 0 ? "#b8ecff" : "#2e96cc"));
    }
    pm.instanceMatrix.needsUpdate = true;
    if (pm.instanceColor) pm.instanceColor.needsUpdate = true;
  }, [t, zeroGAge, snapAge, seeds]);

  return (
    <group position={position} rotation={rotation}>
      {/* Terraced mossy warm-slate Western Ghats basalt cliff face with lush green shelves */}
      <mesh position={[0, CLIFF_H / 2 - 1, -8]} castShadow receiveShadow material={flatMat("#5c6361")}>
        <boxGeometry args={[46, CLIFF_H + 2, 16]} />
      </mesh>
      <mesh position={[-18, CLIFF_H * 0.46, -2]} castShadow receiveShadow material={flatMat("#515956")}>
        <boxGeometry args={[16, CLIFF_H * 0.92, 12]} />
      </mesh>
      <mesh position={[18, CLIFF_H * 0.44, -2]} castShadow receiveShadow material={flatMat("#555e5b")}>
        <boxGeometry args={[16, CLIFF_H * 0.88, 12]} />
      </mesh>
      {/* Mossy terraced rock ledges catching sunlight on the cliff face */}
      <mesh position={[-11, CLIFF_H * 0.62, 0.8]} castShadow receiveShadow material={flatMat("#34803a")}>
        <boxGeometry args={[12, 1.8, 4.5]} />
      </mesh>
      <mesh position={[12, CLIFF_H * 0.38, 1.2]} castShadow receiveShadow material={flatMat("#2e7535")}>
        <boxGeometry args={[13, 1.8, 5.0]} />
      </mesh>
      {/* Mossy lush green plateau cap & overhang */}
      <mesh position={[0, CLIFF_H + 0.8, -8]} receiveShadow material={flatMat("#286e30")}>
        <boxGeometry args={[52, 2.2, 18]} />
      </mesh>
      {/* Flowing upper river channel approaching the cliff lip */}
      <mesh position={[0, CLIFF_H + 1.35, -7]} material={waterMat}>
        <boxGeometry args={[12.5, 1.3, 16]} />
      </mesh>
      {/* Turquoise rocky plunge pool basin at cliff base */}
      <mesh position={[0, 0.08, 12]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={waterMat}>
        <circleGeometry args={[17, 14]} />
      </mesh>
      {/* Crest foam sheet right at lip */}
      <mesh position={[0, CLIFF_H + 0.5, 0.8]} material={foamMat}>
        <boxGeometry args={[12.2, 1.1, 1.8]} />
      </mesh>
      <instancedMesh ref={sphereRef} args={[icoGeo, blobMat, SPHERE_N]} frustumCulled={false} />
      <instancedMesh ref={poolRef} args={[icoGeo, blobMat, POOL_N]} frustumCulled={false} />
    </group>
  );
};

// =====================================================================================================
// 3. REBOUNDING ARABIAN SEA OCEAN FX (Hydraulically surging wave columns + floating domes + 250 m Splash!)
// =====================================================================================================
export const ReboundingOceanFX: React.FC<{
  t: number;
  reboundProgress: number; // 0 = calm sea, 0..1 = detached ocean swelling & lifting around ship
  shipY: number;           // ship altitude (m)
  splashAge?: number;      // >= 0 during T=60s container ship slam into collapsing sea!
}> = ({ t, reboundProgress, shipY, splashAge = -1 }) => {
  const DROP_N = 280;
  const WALL_N = 32;
  const dropRef = useRef<THREE.InstancedMesh>(null!);
  const wallRef = useRef<THREE.InstancedMesh>(null!);

  const seeds = useMemo(() => {
    const drops = Array.from({ length: DROP_N }, (_, i) => {
      const a = random(`oda${i}`) * Math.PI * 2;
      const dist = 26 + random(`odd${i}`) * 150;
      return {
        x: Math.cos(a) * dist,
        z: Math.sin(a) * dist,
        yFrac: random(`ody${i}`),
        r: 1.2 + random(`odr${i}`) * 3.8,
        ph: random(`odp${i}`) * Math.PI * 2,
        foam: random(`odf${i}`) > 0.65,
      };
    });
    const walls = Array.from({ length: WALL_N }, (_, i) => {
      const a = (i / WALL_N) * Math.PI * 2 + random(`owa${i}`) * 0.16;
      const dist = 36 + (i % 3) * 34 + random(`owd${i}`) * 24;
      return {
        x: Math.cos(a) * dist,
        z: Math.sin(a) * dist,
        w: 16 + random(`oww${i}`) * 24,
        h: 12 + random(`owh${i}`) * 26,
        d: 14 + random(`owz${i}`) * 20,
        yaw: a,
        ph: random(`owp${i}`) * Math.PI * 2,
      };
    });
    return { drops, walls };
  }, []);

  const icoGeo = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  const colGeo = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  const sprayMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        flatShading: true,
        roughness: 0.16,
        metalness: 0.1,
        transparent: true,
        opacity: 0.85,
      }),
    []
  );

  useLayoutEffect(() => {
    const dm = dropRef.current;
    const wm = wallRef.current;
    if (!dm || !wm) return;
    const m = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const eul = new THREE.Euler();
    const scl = new THREE.Vector3();
    const col = new THREE.Color();

    // 1. Towering detached ocean wave walls/mounds rising off the sea surface
    for (let i = 0; i < WALL_N; i++) {
      const w = seeds.walls[i];
      if (reboundProgress <= 0.01 && splashAge < 0) {
        m.makeScale(0, 0, 0);
        wm.setMatrixAt(i, m);
        continue;
      }
      if (splashAge >= 0) {
        // Skyscraper-tall ring of crisp faceted splash spires erupting outward from ship impact!
        const ringR = 28 + Math.min(2.4, splashAge) * 22 + (i % 3) * 10;
        const a = w.yaw;
        const hPop = Math.max(0.5, (68 + (i % 4) * 26) * Math.sin(cl(splashAge / 3.4) * Math.PI));
        pos.set(Math.cos(a) * ringR, hPop * 0.45, Math.sin(a) * ringR);
        eul.set(0.15 * Math.sin(a), a, 0.15 * Math.cos(a));
        quat.setFromEuler(eul);
        scl.set(w.w * 0.44, hPop * 0.55, w.d * 0.44);
        m.compose(pos, quat, scl);
        wm.setMatrixAt(i, m);
        wm.setColorAt(i, col.set(i % 2 === 0 ? "#dff6ff" : "#3aaae0"));
        continue;
      }
      const liftY = reboundProgress * (shipY * 0.72 + w.h * 0.85) + Math.sin(t * 1.4 + w.ph) * 2.5;
      pos.set(w.x, liftY, w.z);
      eul.set(Math.sin(t * 0.6 + w.ph) * 0.15, w.yaw, Math.cos(t * 0.5 + w.ph) * 0.12);
      quat.setFromEuler(eul);
      scl.set(w.w * 0.6, w.h * 0.55 * (0.5 + reboundProgress * 0.7), w.d * 0.6);
      m.compose(pos, quat, scl);
      wm.setMatrixAt(i, m);
      wm.setColorAt(i, col.set(i % 3 === 0 ? "#1f78ab" : "#156391"));
    }
    wm.instanceMatrix.needsUpdate = true;
    if (wm.instanceColor) wm.instanceColor.needsUpdate = true;

    // 2. Floating ocean water spheres & giant spray droplets hanging around the airborne ship
    for (let i = 0; i < DROP_N; i++) {
      const d = seeds.drops[i];
      if (reboundProgress <= 0.01 && splashAge < 0) {
        m.makeScale(0, 0, 0);
        dm.setMatrixAt(i, m);
        continue;
      }
      if (splashAge >= 0) {
        const a = Math.atan2(d.z, d.x);
        const spd = 28 + (i % 7) * 9;
        const vUp = 58 + (i % 5) * 16;
        const y = vUp * splashAge - 0.5 * 9.81 * splashAge * splashAge;
        if (y < 0) {
          m.makeScale(0, 0, 0);
          dm.setMatrixAt(i, m);
          continue;
        }
        const dist = 20 + spd * splashAge;
        pos.set(Math.cos(a) * dist, y, Math.sin(a) * dist);
        quat.identity();
        scl.setScalar(d.r * (1.2 + splashAge * 0.35));
        m.compose(pos, quat, scl);
        dm.setMatrixAt(i, m);
        dm.setColorAt(i, col.set(d.foam ? "#ffffff" : "#62ccf7"));
        continue;
      }
      const y = (d.yFrac * (shipY + 55)) * reboundProgress + Math.sin(t * 1.8 + d.ph) * 2.2;
      const wob = 1 + 0.12 * Math.sin(t * 4 + d.ph);
      pos.set(d.x + Math.sin(t * 0.4 + d.ph) * 2.0, Math.max(1.5, y), d.z);
      eul.set(t * 0.3 + d.ph, t * 0.4, 0);
      quat.setFromEuler(eul);
      scl.set(d.r * wob, d.r / wob, d.r);
      m.compose(pos, quat, scl);
      dm.setMatrixAt(i, m);
      dm.setColorAt(i, col.set(d.foam ? "#d9f5ff" : i % 3 === 0 ? "#4ab7e8" : "#1f7fb3"));
    }
    dm.instanceMatrix.needsUpdate = true;
    if (dm.instanceColor) dm.instanceColor.needsUpdate = true;
  }, [t, reboundProgress, shipY, splashAge, seeds]);

  return (
    <group>
      {/* Endless Arabian Sea base ocean plane extending to the horizon */}
      <mesh position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={seaDeepMat}>
        <circleGeometry args={[2800, 48]} />
      </mesh>
      {/* Subtle low-poly foam swell rings around the ship's sea footprint */}
      <mesh position={[0, 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]} material={foamMat}>
        <ringGeometry args={[24, 52 + reboundProgress * 35 + Math.max(0, splashAge) * 45, 22]} />
      </mesh>
      <instancedMesh ref={wallRef} args={[colGeo, sprayMat, WALL_N]} frustumCulled={false} />
      <instancedMesh ref={dropRef} args={[icoGeo, sprayMat, DROP_N]} frustumCulled={false} />
    </group>
  );
};

// =====================================================================================================
// 4. ADIABATIC CONDENSATION MIST & RISING FROST CRYSTALS (Dew-point flash -> freezing twilight!)
// =====================================================================================================
export const CondensationMistFX: React.FC<{
  center: V3;
  t: number;
  strength: number; // 0 = clear, 0.35 = Mumbai street dew-point mist, 0.85 = freezing desert twilight frost!
  radius?: number;
  frost?: boolean;
}> = ({ center, t, strength, radius = 36, frost = false }) => {
  const N = 160;
  const ref = useRef<THREE.InstancedMesh>(null!);
  const seeds = useMemo(
    () =>
      Array.from({ length: N }, (_, i) => ({
        a: random(`cma${i}`) * Math.PI * 2,
        // Keep a clean 6.5 m lens exclusion bubble so no large polygons ever clip near Fred's eyes!
        d: 6.5 + Math.sqrt(random(`cmd${i}`)) * radius,
        y0: random(`cmy${i}`) * 20,
        up: 0.45 + random(`cmu${i}`) * 1.4,
        s: frost ? 0.045 + random(`cms${i}`) * 0.095 : 0.32 + random(`cms${i}`) * 0.65,
        ph: random(`cmp${i}`) * Math.PI * 2,
      })),
    [radius, frost]
  );

  const geo = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: frost ? "#e0f7ff" : "#eaf5fc",
        transparent: true,
        opacity: cl(strength * (frost ? 0.52 : 0.14), 0, 0.55),
        depthWrite: false,
      }),
    [frost, strength]
  );

  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const m = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const scl = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      const s = seeds[i];
      if (strength <= 0.01) {
        m.makeScale(0, 0, 0);
        im.setMatrixAt(i, m);
        continue;
      }
      const y = ((s.y0 + t * s.up) % 22) - 2;
      pos.set(
        center[0] + Math.cos(s.a + t * 0.04) * s.d,
        center[1] + y,
        center[2] + Math.sin(s.a + t * 0.04) * s.d
      );
      quat.setFromEuler(new THREE.Euler(t * 0.2 + s.ph, t * 0.3, 0));
      const sc = s.s * (0.65 + 0.5 * strength);
      scl.set(sc, frost ? sc : sc * 0.32, sc);
      m.compose(pos, quat, scl);
      im.setMatrixAt(i, m);
    }
    im.instanceMatrix.needsUpdate = true;
  }, [center[0], center[1], center[2], t, strength, seeds, frost]);

  if (strength <= 0.01) return null;
  return <instancedMesh ref={ref} args={[geo, mat, N]} frustumCulled={false} />;
};
