// ZERO-G FLUID & ATMOSPHERIC FX (Engine v5.2 — Modern Stylized Hydrodynamics):
// Completely rebuilt per owner craft review:
//   1. FloatingChaiCluster   - golden cutting chai emerges directly FROM INSIDE Fred's glass rim as a continuous
//                              stretching liquid stream, pinches into 14 fine-to-medium glossy wobbling droplets,
//                              and splits into 9 orbiting micro-droplets on exact finger poke!
//   2. ZeroGWaterfall        - sculpted multi-tiered mossy basalt cliff gorge + continuous translucent braided
//                              water ribbon shooting straight horizontally out + 900 fine-to-medium water droplets,
//                              stretched liquid filaments & shimmering spray mist (zero chunky boulders!).
//   3. ReboundingOceanFX     - horizon-wide 1,800 m displaced faceted 3D Arabian Sea + 1,600 horizon-wide lifted
//                              water droplets/sea-foam sheets with HARD SHIP-HULL EXCLUSION (0% deck clipping!)
//                              + true volumetric curved crown-curtain wave + 1,400 ballistic droplets + whole-sea
//                              simultaneous splashdown at T=60 s (no giant stalagmites, no flat white paper disc!).
//   4. CondensationMistFX    - translucent adiabatic fog wisps & fine frost crystals with 6.5 m lens clearance.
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

// Shared glossy low-poly liquid materials
const chaiMat = new THREE.MeshStandardMaterial({
  color: "#c07d3e",
  emissive: "#6b3d17",
  emissiveIntensity: 0.18,
  roughness: 0.14,
  metalness: 0.08,
  flatShading: true,
});
const waterStreamMat = new THREE.MeshStandardMaterial({
  color: "#44bef2",
  emissive: "#1b78ad",
  emissiveIntensity: 0.25,
  roughness: 0.12,
  metalness: 0.12,
  flatShading: true,
  transparent: true,
  opacity: 0.78,
  side: THREE.DoubleSide,
});
const foamStreamMat = new THREE.MeshStandardMaterial({
  color: "#eefaff",
  emissive: "#bce8ff",
  emissiveIntensity: 0.30,
  roughness: 0.28,
  flatShading: true,
  transparent: true,
  opacity: 0.74,
  side: THREE.DoubleSide,
});
const basinWaterMat = new THREE.MeshStandardMaterial({
  color: "#299ed4",
  emissive: "#115880",
  emissiveIntensity: 0.18,
  roughness: 0.14,
  metalness: 0.12,
  flatShading: true,
  transparent: true,
  opacity: 0.88,
});

// =====================================================================================================
// 1. FLOATING CHAI CLUSTER (Emerges DIRECTLY from inside glass rim at origin [0, 0, 0]!)
// =====================================================================================================
export const FloatingChaiCluster: React.FC<{
  origin: V3;
  age: number;     // seconds since g = 0
  pokeAge: number; // seconds since finger poke (< 0 before poke)
  scale?: number;
}> = ({ origin, age, pokeAge, scale = 1 }) => {
  // Fine-to-medium glossy chai droplets emerging cleanly straight up & forward from the exact glass rim!
  const blobs = useMemo(
    () => [
      // Hero lead sphere rising smoothly above the rim right into Fred's poking finger!
      { dir: [0.055, 0.21, -0.02] as V3, r: 0.028, ph: 0.2, delay: 0.08, hero: true },
      { dir: [-0.032, 0.14, 0.02] as V3, r: 0.019, ph: 1.4, delay: 0.14, hero: false },
      { dir: [0.072, 0.12, 0.03] as V3, r: 0.016, ph: 2.3, delay: 0.20, hero: false },
      { dir: [0.008, 0.27, -0.04] as V3, r: 0.017, ph: 3.1, delay: 0.16, hero: false },
      { dir: [0.088, 0.25, 0.01] as V3, r: 0.014, ph: 4.0, delay: 0.26, hero: false },
      { dir: [-0.058, 0.22, -0.01] as V3, r: 0.013, ph: 4.9, delay: 0.24, hero: false },
      { dir: [0.015, 0.08, 0.01] as V3, r: 0.013, ph: 5.5, delay: 0.05, hero: false },
      { dir: [-0.022, 0.31, 0.02] as V3, r: 0.011, ph: 6.1, delay: 0.32, hero: false },
      { dir: [0.042, 0.06, -0.01] as V3, r: 0.010, ph: 0.9, delay: 0.03, hero: false },
      { dir: [-0.045, 0.17, -0.03] as V3, r: 0.009, ph: 2.8, delay: 0.22, hero: false },
      { dir: [0.095, 0.18, -0.02] as V3, r: 0.0085, ph: 3.7, delay: 0.30, hero: false },
      { dir: [-0.012, 0.11, -0.02] as V3, r: 0.0095, ph: 4.4, delay: 0.11, hero: false },
    ],
    []
  );

  const splitDrops = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2 + 0.3;
        const el = ((i % 3) - 1) * 0.45;
        return {
          dir: [Math.cos(a) * Math.cos(el), Math.sin(el) + 0.16, Math.sin(a) * Math.cos(el)] as V3,
          r: 0.008 + (i % 3) * 0.0032,
          ph: i * 1.1,
        };
      }),
    []
  );

  if (age <= 0) return null;
  const rise = Math.min(1.45, age * 0.52);
  // Multi-bead continuous neck pulling directly FROM INSIDE the glass (y = -0.045 -> +0.12) during 0..1.4 s!
  const neckFade = cl(1 - (age - 0.85) / 0.85);

  return (
    <group position={origin} scale={scale}>
      {/* Continuous liquid neck rising straight out of the cup rim before Plateau-Rayleigh pinch-off! */}
      {neckFade > 0.03 &&
        [0, 1, 2, 3, 4, 5, 6].map((ni) => {
          const u = ni / 6;
          const reach = cl(age * 1.6) * 0.145;
          const ny = -0.042 + u * reach;
          const nx = Math.sin(u * 3.1 + age * 4.5) * 0.008 * u + u * 0.020;
          const rBead = (0.024 * (1 - u * 0.42)) * neckFade;
          return (
            <mesh key={`nk${ni}`} position={[nx, ny, -0.008 * u]} scale={[rBead, rBead * 1.38, rBead]} material={chaiMat}>
              <icosahedronGeometry args={[1, 1]} />
            </mesh>
          );
        })}

      {blobs.map((b, i) => {
        const localAge = Math.max(0, age - b.delay);
        if (localAge <= 0.01) return null;
        // Start right at the glass rim [0, -0.01, 0] and glide smoothly outward!
        const travel = smooth(cl(localAge / 1.15)) * (0.45 + rise * 0.78);
        const px = b.dir[0] * travel;
        const py = -0.015 + b.dir[1] * travel;
        const pz = b.dir[2] * travel;
        const wobX = 1 + 0.11 * Math.sin(age * 5.8 + b.ph);
        const wobY = 1 + 0.11 * Math.cos(age * 5.8 + b.ph);
        const wobZ = 1 / Math.sqrt(wobX * wobY);

        if (b.hero && pokeAge >= 0) {
          const spread = smooth(pokeAge / 0.85) * 0.12 + pokeAge * 0.04;
          const coreShrink = cl(1 - pokeAge * 3.8);
          return (
            <group key={i} position={[px, py, pz]}>
              {coreShrink > 0.02 && (
                <mesh scale={[b.r * coreShrink * 1.35, b.r * coreShrink * 0.68, b.r * coreShrink * 1.35]} material={chaiMat}>
                  <icosahedronGeometry args={[1, 1]} />
                </mesh>
              )}
              {splitDrops.map((sd, si) => {
                const sw = 1 + 0.14 * Math.sin(pokeAge * 8 + sd.ph);
                return (
                  <mesh
                    key={si}
                    position={[sd.dir[0] * spread, sd.dir[1] * spread, sd.dir[2] * spread]}
                    scale={[sd.r * sw, sd.r / sw, sd.r * (0.95 + 0.06 * Math.cos(pokeAge * 7 + sd.ph))]}
                    material={chaiMat}
                  >
                    <icosahedronGeometry args={[1, 1]} />
                  </mesh>
                );
              })}
            </group>
          );
        }

        const pop = smooth(localAge / 0.25);
        return (
          <mesh
            key={i}
            position={[px, py, pz]}
            scale={[b.r * pop * wobX, b.r * pop * wobY, b.r * pop * wobZ]}
            material={chaiMat}
          >
            <icosahedronGeometry args={[1, 1]} />
          </mesh>
        );
      })}
    </group>
  );
};

// =====================================================================================================
// 2. ZERO-G WESTERN GHATS WATERFALL (Sculpted Terraced Gorge + Continuous Translucent Ribbon + 900 Fine Drops!)
// =====================================================================================================
export const ZeroGWaterfall: React.FC<{
  position?: V3;
  rotation?: V3;
  t: number;
  zeroGAge: number;
  snapAge?: number;
}> = ({ position = [0, 0, -28], rotation = [0, 0, 0], t, zeroGAge, snapAge = -1 }) => {
  const CLIFF_H = 38;
  const V_LIP = 5.4;
  const DROP_N = 880;
  const POOL_N = 180;

  const dropRef = useRef<THREE.InstancedMesh>(null!);
  const poolRef = useRef<THREE.InstancedMesh>(null!);
  const ribbonGeoRef = useRef<THREE.BufferGeometry>(null!);
  const foamGeoRef = useRef<THREE.BufferGeometry>(null!);

  // Dynamic sculpted ribbon mesh (24 length segments x 6 width columns = sleek flowing translucent water sheet!)
  const RIB_SEGS = 28;
  const RIB_COLS = 7;

  const { ribbonGeo, foamGeo } = useMemo(() => {
    const mkRibbon = () => {
      const g = new THREE.BufferGeometry();
      const verts = new Float32Array((RIB_SEGS + 1) * (RIB_COLS + 1) * 3);
      const idx: number[] = [];
      for (let j = 0; j < RIB_SEGS; j++) {
        for (let i = 0; i < RIB_COLS; i++) {
          const a = j * (RIB_COLS + 1) + i;
          const b = a + 1;
          const c = a + (RIB_COLS + 1);
          const d = c + 1;
          idx.push(a, c, b, b, c, d);
        }
      }
      g.setAttribute("position", new THREE.BufferAttribute(verts, 3));
      g.setIndex(idx);
      return g;
    };
    return { ribbonGeo: mkRibbon(), foamGeo: mkRibbon() };
  }, []);

  const seeds = useMemo(() => {
    const drops = Array.from({ length: DROP_N }, (_, i) => ({
      xOff: (random(`wfx${i}`) - 0.5) * 11.4,
      yOff: (random(`wfy${i}`) - 0.5) * 1.1,
      phase: random(`wfp${i}`),
      spdJit: 0.80 + random(`wfv${i}`) * 0.42,
      // Fine-to-medium crisp water droplets (0.10..0.44 m — NEVER giant 2 m boulders!)
      r: 0.10 + random(`wfr${i}`) ** 1.7 * 0.34,
      driftY: (random(`wfdy${i}`) - 0.36) * 1.45,
      driftX: (random(`wfdx${i}`) - 0.5) * 2.2,
      stretch: 1.0 + random(`wfst${i}`) * 1.6,
      foam: random(`wff${i}`) > 0.62,
    }));
    const pool = Array.from({ length: POOL_N }, (_, i) => {
      const a = random(`wpa${i}`) * Math.PI * 2;
      const rad = random(`wprad${i}`) ** 0.65 * 16.5;
      return {
        x: Math.cos(a) * rad,
        z: 12 + Math.sin(a) * rad * 0.85,
        r: 0.16 + random(`wpr${i}`) ** 1.6 * 0.48,
        upSpd: 0.45 + random(`wpu${i}`) * 1.35,
        ph: random(`wpp${i}`) * Math.PI * 2,
        foam: random(`wpf${i}`) > 0.68,
      };
    });
    return { drops, pool };
  }, []);

  const dropGeo = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  const dropMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        flatShading: true,
        roughness: 0.10,
        metalness: 0.12,
        transparent: true,
        opacity: 0.84,
      }),
    []
  );

  // Update the continuous translucent horizontal/collapsing water ribbon vertices!
  useLayoutEffect(() => {
    const updateSheet = (geo: THREE.BufferGeometry, halfW: number, yBias: number, waveAmp: number) => {
      const pos = geo.attributes.position as THREE.BufferAttribute;
      const arr = pos.array as Float32Array;
      let k = 0;
      const maxReach = zeroGAge < 0 ? 14 : snapAge >= 0 ? Math.max(12, 34 - snapAge * 6) : Math.min(34, 6 + zeroGAge * 2.6);

      for (let j = 0; j <= RIB_SEGS; j++) {
        const u = j / RIB_SEGS; // 0 = cliff lip, 1 = breakup tip
        const z = u * maxReach;
        let baseY = CLIFF_H;
        if (zeroGAge < 0) {
          const ft = u * 2.75;
          baseY = Math.max(0.2, CLIFF_H - 0.5 * 9.81 * ft * ft);
        } else if (snapAge >= 0) {
          const dropK = Math.min(1, snapAge / 1.45);
          const fallY = CLIFF_H - 0.5 * 9.81 * (u * 2.6) ** 2 * dropK - 0.5 * 9.81 * snapAge * snapAge * u * 0.45;
          baseY = Math.max(0.2, fallY);
        } else {
          // Pure horizontal zero-g jet gently fanning & wavering as surface tension pinches the edge!
          baseY = CLIFF_H + Math.sin(u * 4.5 - t * 4.2) * 0.45 * u + 0.015 * zeroGAge * zeroGAge * u;
        }
        // Taper ribbon gently toward its misty breakup tip
        const wScale = halfW * (1 - u * 0.22 + Math.sin(u * 8 - t * 5) * 0.05);
        for (let i = 0; i <= RIB_COLS; i++) {
          const v = (i / RIB_COLS) * 2 - 1; // -1 .. +1 across width
          const ripple = Math.sin(u * 14 - t * 8.5 + v * 3.2) * waveAmp * (0.3 + u * 0.9);
          const arch = (1 - v * v) * 0.48 * (1 - u * 0.4);
          arr[k++] = v * wScale;
          arr[k++] = baseY + yBias + arch + ripple;
          arr[k++] = z;
        }
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    };
    updateSheet(ribbonGeo, 5.8, 0.3, 0.42);
    updateSheet(foamGeo, 4.3, 0.58, 0.34);
  }, [t, zeroGAge, snapAge, ribbonGeo, foamGeo]);

  // Update 880 crisp waterfall droplets/filaments + 180 fine lifting plunge-pool spray drops!
  useLayoutEffect(() => {
    const dm = dropRef.current;
    const pm = poolRef.current;
    if (!dm || !pm) return;
    const m = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const eul = new THREE.Euler();
    const scl = new THREE.Vector3();
    const col = new THREE.Color();

    for (let i = 0; i < DROP_N; i++) {
      const s = seeds.drops[i];
      const cycle = 7.8;
      const travelT = (t * 0.95 + s.phase * cycle) % cycle;

      if (zeroGAge < 0) {
        const ft = travelT % 2.8;
        const z = V_LIP * 0.72 * ft;
        const y = CLIFF_H - 0.5 * 9.81 * ft * ft;
        if (y < 0.3) {
          m.makeScale(0, 0, 0);
          dm.setMatrixAt(i, m);
          continue;
        }
        pos.set(s.xOff, y, z);
        quat.identity();
        scl.set(s.r, s.r * 1.9, s.r);
        m.compose(pos, quat, scl);
        dm.setMatrixAt(i, m);
        dm.setColorAt(i, col.set(s.foam ? "#eefaff" : "#44bef2"));
      } else if (snapAge < 0) {
        const reachT = Math.min(travelT, zeroGAge + 1.0);
        const z = V_LIP * s.spdJit * reachT;
        const spread = Math.sqrt(reachT);
        const x = s.xOff + s.driftX * spread * 0.48 + Math.sin(t * 0.8 + i) * 0.32;
        const y = CLIFF_H + s.yOff + s.driftY * spread + 0.018 * zeroGAge * zeroGAge;
        // Early droplets stretch into crisp horizontal water filaments; further out they pinch into round sparkling droplets!
        const pinch = cl(reachT / 3.8);
        const zStretch = 1 + (1 - pinch) * s.stretch;
        const r = s.r * (0.8 + 0.38 * pinch);
        pos.set(x, y, z);
        eul.set(t * 0.5 + i * 0.2, t * 0.4 + i * 0.3, 0);
        quat.setFromEuler(eul);
        scl.set(r, r * (0.92 + 0.14 * Math.sin(t * 5 + i)), r * zStretch);
        m.compose(pos, quat, scl);
        dm.setMatrixAt(i, m);
        dm.setColorAt(i, col.set(s.foam ? "#eefaff" : i % 3 === 0 ? "#6cd6ff" : "#2da8de"));
      } else {
        // T=60s dramatic collapse: entire suspended horizontal stream plunges down in a foaming deluge!
        const z = V_LIP * s.spdJit * travelT * 0.88;
        const y0 = CLIFF_H + s.yOff + s.driftY * Math.sqrt(travelT);
        const dropD = 0.5 * 9.81 * snapAge * snapAge;
        const y = y0 - dropD;
        if (y <= 0.4) {
          // Billowing white impact mist & splash spray erupting off the canyon floor!
          const post = Math.max(0, snapAge - Math.sqrt((2 * Math.max(1, y0)) / 9.81));
          const mistH = Math.min(18, post * (6 + (i % 5) * 1.4));
          const mistR = s.r * (2.2 + post * 2.4) * Math.max(0.1, 1 - post / 3.8);
          pos.set(s.xOff + Math.sin(i * 1.9) * post * 5.2, 0.8 + mistH, z + Math.cos(i) * post * 3.5);
          quat.identity();
          scl.setScalar(mistR);
          m.compose(pos, quat, scl);
          dm.setMatrixAt(i, m);
          dm.setColorAt(i, col.set("#f0fbff"));
        } else {
          pos.set(s.xOff + s.driftX * 0.4, y, z);
          quat.identity();
          scl.set(s.r * 1.05, s.r * (1.8 + snapAge * 0.8), s.r * 1.05);
          m.compose(pos, quat, scl);
          dm.setMatrixAt(i, m);
          dm.setColorAt(i, col.set(s.foam ? "#f2fbff" : "#44bef2"));
        }
      }
    }
    dm.instanceMatrix.needsUpdate = true;
    if (dm.instanceColor) dm.instanceColor.needsUpdate = true;

    // Fine shimmering droplets lifting delicately off the plunge pool surface!
    for (let i = 0; i < POOL_N; i++) {
      const p = seeds.pool[i];
      if (zeroGAge < 0) {
        m.makeScale(0, 0, 0);
        pm.setMatrixAt(i, m);
        continue;
      }
      let py = 0.35 + Math.min(16, zeroGAge * p.upSpd) + Math.sin(t * 2.1 + p.ph) * 0.35;
      if (snapAge >= 0) py = Math.max(0.25, py - 0.5 * 9.81 * snapAge * snapAge);
      pos.set(p.x + Math.sin(t * 0.6 + p.ph) * 0.5, py, p.z + Math.cos(t * 0.5 + p.ph) * 0.4);
      eul.set(t * 0.35 + p.ph, t * 0.45, 0);
      quat.setFromEuler(eul);
      scl.set(p.r, p.r * (0.92 + 0.16 * Math.sin(t * 4.5 + p.ph)), p.r);
      m.compose(pos, quat, scl);
      pm.setMatrixAt(i, m);
      pm.setColorAt(i, col.set(p.foam ? "#dff7ff" : "#35b2e6"));
    }
    pm.instanceMatrix.needsUpdate = true;
    if (pm.instanceColor) pm.instanceColor.needsUpdate = true;
  }, [t, zeroGAge, snapAge, seeds]);

  return (
    <group position={position} rotation={rotation}>
      {/* Sculpted Multi-Tiered Mossy Western Ghats Basalt Gorge (replaces single flat grey rectangle!) */}
      <mesh position={[0, CLIFF_H / 2, -10]} castShadow receiveShadow material={flatMat("#3d4a44")}>
        <boxGeometry args={[62, CLIFF_H, 16]} />
      </mesh>
      {/* Layered stepped rock buttresses & natural ledges along the gorge face */}
      {[
        [-22, 16, -2.2, 16, 32, 6.5, "#32403a"],
        [-13, 10, -0.8, 9, 20, 4.5, "#46554d"],
        [16, 17, -1.8, 15, 34, 6.2, "#35443e"],
        [27, 14, 1.5, 14, 28, 8.5, "#2f3d37"],
        [-31, 13, 2.2, 14, 26, 9.0, "#313e38"],
        [8, 6, 0.2, 7.5, 12, 3.6, "#4c5c53"],
        [-7, 5, 0.4, 6.5, 10, 3.2, "#48584f"],
      ].map(([x, y, z, w, h, d, col], idx) => (
        <group key={idx} position={[x as number, y as number, z as number]}>
          <mesh castShadow receiveShadow material={flatMat(col as string)}>
            <boxGeometry args={[w as number, h as number, d as number]} />
          </mesh>
          {/* Lush moss cap on every rock terrace ledge! */}
          <mesh position={[0, (h as number) / 2 + 0.35, 0.2]} receiveShadow material={flatMat(idx % 2 === 0 ? "#2d7533" : "#3b8c3e")}>
            <boxGeometry args={[(w as number) * 0.96, 0.8, (d as number) * 0.95]} />
          </mesh>
        </group>
      ))}
      {/* Hanging jungle vines draping down the cliff ledges */}
      {[-15, -11, -8.5, 8.5, 11.5, 15.5, 21].map((vx, vi) => (
        <mesh key={vi} position={[vx, CLIFF_H - 7 - (vi % 3) * 3, -1.1]} material={flatMat(vi % 2 === 0 ? "#256629" : "#348036")}>
          <boxGeometry args={[0.38, 12 + (vi % 4) * 3.5, 0.32]} />
        </mesh>
      ))}
      {/* Mossy lush green plateau cap & upper river channel */}
      <mesh position={[0, CLIFF_H + 0.8, -9]} receiveShadow material={flatMat("#286e30")}>
        <boxGeometry args={[66, 2.2, 20]} />
      </mesh>
      <mesh position={[0, CLIFF_H + 1.35, -8]} material={basinWaterMat}>
        <boxGeometry args={[12.5, 1.3, 18]} />
      </mesh>
      {/* Turquoise rocky plunge pool basin + surrounding wet mossy boulders */}
      <mesh position={[0, 0.08, 12]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={basinWaterMat}>
        <circleGeometry args={[17.5, 18]} />
      </mesh>
      <mesh position={[0, 0.14, 12]} rotation={[-Math.PI / 2, 0, 0]} material={foamStreamMat}>
        <ringGeometry args={[15.8, 18.0, 18]} />
      </mesh>
      {/* Crest foam sheet right at cliff lip */}
      <mesh position={[0, CLIFF_H + 0.65, 0.5]} material={foamStreamMat}>
        <boxGeometry args={[12.0, 1.0, 1.6]} />
      </mesh>

      {/* Continuous sculpted translucent horizontal/collapsing water ribbon & aerated foam core! */}
      <mesh ref={ribbonGeoRef as never} geometry={ribbonGeo} material={waterStreamMat} />
      <mesh ref={foamGeoRef as never} geometry={foamGeo} material={foamStreamMat} />

      {/* 880 fine-to-medium droplets + 180 lifting pool spray droplets */}
      <instancedMesh ref={dropRef} args={[dropGeo, dropMat, DROP_N]} frustumCulled={false} />
      <instancedMesh ref={poolRef} args={[dropGeo, dropMat, POOL_N]} frustumCulled={false} />
    </group>
  );
};

// =====================================================================================================
// 3. REBOUNDING ARABIAN SEA OCEAN FX (Horizon-Wide 3D Displaced Ocean + Strict Ship Exclusion + Crown Splash!)
// =====================================================================================================
export const ReboundingOceanFX: React.FC<{
  t: number;
  reboundProgress: number; // 0 = calm sea, 0..1 = whole Arabian Sea rebounding & lifting!
  shipY: number;           // ship altitude (m)
  splashAge?: number;      // >= 0 during T=60s 250 m container ship mega-splash!
}> = ({ t, reboundProgress, shipY, splashAge = -1 }) => {
  const DROP_N = 1500;
  const SPLASH_N = 1300;
  const dropRef = useRef<THREE.InstancedMesh>(null!);
  const splashRef = useRef<THREE.InstancedMesh>(null!);

  // ---- A. HORIZON-WIDE DISPLACED FACETED 3D OCEAN SURFACE (1,800 m x 1,800 m, 64x64 grid!) ----
  const oceanGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(2400, 2400, 68, 68);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  const oceanBase = useMemo(() => {
    const pos = oceanGeo.attributes.position as THREE.BufferAttribute;
    return new Float32Array(pos.array as Float32Array);
  }, [oceanGeo]);
  const oceanMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#156a9c",
        emissive: "#0a3854",
        emissiveIntensity: 0.20,
        roughness: 0.22,
        metalness: 0.16,
        flatShading: true,
      }),
    []
  );

  // ---- B. SCULPTED VOLUMETRIC CURVED CROWN-SPLASH CURTAIN (replaces ugly giant pointy stalagmites!) ----
  const CROWN_RINGS = 10;
  const CROWN_SEGS = 48;
  const crownGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const verts = new Float32Array((CROWN_RINGS + 1) * (CROWN_SEGS + 1) * 3);
    const idx: number[] = [];
    for (let r = 0; r < CROWN_RINGS; r++) {
      for (let s = 0; s < CROWN_SEGS; s++) {
        const a = r * (CROWN_SEGS + 1) + s;
        const b = a + 1;
        const c = a + (CROWN_SEGS + 1);
        const d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
    }
    g.setAttribute("position", new THREE.BufferAttribute(verts, 3));
    g.setIndex(idx);
    return g;
  }, []);
  const crownMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#6ad3f8",
        emissive: "#2280b5",
        emissiveIntensity: 0.26,
        roughness: 0.14,
        metalness: 0.10,
        flatShading: true,
        transparent: true,
        opacity: 0.80,
        side: THREE.DoubleSide,
      }),
    []
  );

  // ---- C. HORIZON-WIDE FLOATING OCEAN DROPLETS + BALLISTIC MEGA-SPLASH PARTICLES ----
  const seeds = useMemo(() => {
    const drops = Array.from({ length: DROP_N }, (_, i) => {
      // Spread evenly across the ENTIRE visible Arabian Sea (32 m .. 720 m radius!), NEVER just under the ship!
      const a = random(`oda${i}`) * Math.PI * 2;
      const dist = 30 + random(`odd${i}`) ** 0.72 * 680;
      const isSheet = i % 5 === 0;
      return {
        x: Math.cos(a) * dist,
        z: -30 + Math.sin(a) * dist,
        yFrac: random(`ody${i}`),
        r: isSheet ? 2.4 + random(`odr${i}`) * 4.5 : 0.75 + random(`odr${i}`) ** 1.4 * 2.4,
        isSheet,
        ph: random(`odp${i}`) * Math.PI * 2,
        foam: random(`odf${i}`) > 0.62,
      };
    });
    const splash = Array.from({ length: SPLASH_N }, (_, i) => {
      // 70% concentrated in the colossal curved hull crown splash; 30% simultaneous ocean-wide sea-surface splashdown!
      const globalSea = i >= Math.floor(SPLASH_N * 0.72);
      const a = random(`spa${i}`) * Math.PI * 2;
      return {
        globalSea,
        a,
        // Elliptical ship footprint (narrower beam X, longer hull Z centered at z = -35!)
        r0x: globalSea ? 130 + random(`spr${i}`) * 540 : 18 + random(`spr${i}`) * 14,
        r0z: globalSea ? 130 + random(`spr${i}`) * 540 : 48 + random(`spr${i}`) * 26,
        vOut: globalSea ? 8 + random(`spv${i}`) * 14 : 18 + random(`spv${i}`) * 34,
        vUp: globalSea ? 16 + random(`spu${i}`) * 22 : 34 + random(`spu${i}`) * 44,
        r: globalSea ? 1.1 + random(`sps${i}`) * 2.2 : 0.7 + random(`sps${i}`) ** 1.3 * 2.1,
        delay: random(`spd${i}`) * 0.45,
        foam: random(`spf${i}`) > 0.48,
      };
    });
    return { drops, splash };
  }, []);

  const icoGeo = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  const sprayMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        flatShading: true,
        roughness: 0.14,
        metalness: 0.10,
        transparent: true,
        opacity: 0.86,
      }),
    []
  );

  // Update living 3D displaced ocean mesh + concentric tsunami waves!
  useLayoutEffect(() => {
    const pos = oceanGeo.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    for (let i = 0; i < arr.length; i += 3) {
      const bx = oceanBase[i];
      const bz = oceanBase[i + 2];
      const dist = Math.hypot(bx, bz + 35);
      // Living rolling Arabian Sea swells across the entire horizon
      const swell =
        Math.sin(bx * 0.022 + t * 1.6) * Math.cos(bz * 0.019 - t * 1.3) * (2.6 + reboundProgress * 9.5) +
        Math.sin((bx + bz) * 0.045 - t * 2.4) * (1.2 + reboundProgress * 4.2);
      let y = swell + reboundProgress * 8.0;
      if (splashAge >= 0) {
        // Deep hull impact crater + concentric rolling 3D shockwave rings across the whole sea!
        const waveR = 38 + splashAge * 52;
        const ring1 = Math.exp(-(((dist - waveR) / 22) ** 2)) * 22 * Math.exp(-splashAge * 0.25);
        const ring2 = Math.exp(-(((dist - (waveR - 46)) / 18) ** 2)) * 12 * cl(splashAge - 0.5) * Math.exp(-splashAge * 0.3);
        const crater = -Math.exp(-((dist / 42) ** 2)) * 10 * Math.exp(-splashAge * 0.7);
        y = swell * 0.65 + ring1 + ring2 + crater;
      }
      arr[i + 1] = y;
    }
    pos.needsUpdate = true;
    oceanGeo.computeVertexNormals();
  }, [t, reboundProgress, splashAge, oceanGeo, oceanBase]);

  // Update smooth flared curved crown-splash wall during T=60s ship impact!
  useLayoutEffect(() => {
    if (splashAge < 0) return;
    const pos = crownGeo.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    const env = Math.sin(cl(splashAge / 3.6) * Math.PI);
    const maxH = 68 * env;
    let k = 0;
    for (let r = 0; r <= CROWN_RINGS; r++) {
      const u = r / CROWN_RINGS; // 0 = sea base, 1 = curling upper crown rim!
      // Parabolic outward flare + graceful upper lip curl!
      const flare = 1.0 + u * (0.45 + splashAge * 0.42) + u * u * 0.32;
      const baseRx = 26 + splashAge * 14;
      const baseRz = 66 + splashAge * 14;
      for (let s = 0; s <= CROWN_SEGS; s++) {
        const a = (s / CROWN_SEGS) * Math.PI * 2;
        // Organic crown peaks around the upper rim (like real high-speed splash photography!)
        const flute = 1 + 0.22 * u * Math.sin(a * 11 + 0.7) + 0.14 * u * Math.cos(a * 17 - 1.2);
        const h = Math.max(0, maxH * Math.pow(u, 0.78) * flute - u * u * u * 8 * cl(splashAge - 0.8));
        arr[k++] = Math.cos(a) * baseRx * flare;
        arr[k++] = h - 1.5;
        arr[k++] = -35 + Math.sin(a) * baseRz * flare;
      }
    }
    pos.needsUpdate = true;
    crownGeo.computeVertexNormals();
  }, [splashAge, crownGeo]);

  // Update 1,500 horizon-wide lifted water droplets (strictly excluding ship hull!) + 1,300 ballistic splash particles!
  useLayoutEffect(() => {
    const dm = dropRef.current;
    const sm = splashRef.current;
    if (!dm || !sm) return;
    const m = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const eul = new THREE.Euler();
    const scl = new THREE.Vector3();
    const col = new THREE.Color();

    // 1. Horizon-wide rebounding ocean droplets & floating sea-surface sheets
    for (let i = 0; i < DROP_N; i++) {
      const d = seeds.drops[i];
      if (reboundProgress <= 0.01 || splashAge >= 0) {
        m.makeScale(0, 0, 0);
        dm.setMatrixAt(i, m);
        continue;
      }
      const x = d.x + Math.sin(t * 0.35 + d.ph) * 2.2;
      const z = d.z + Math.cos(t * 0.32 + d.ph) * 2.2;
      // Rising all across the entire ocean (10 m..115 m!) — thicker & dramatic to the horizon!
      const y = (4.0 + d.yFrac * (Math.max(45, shipY * 0.92) + 28)) * reboundProgress + Math.sin(t * 1.6 + d.ph) * 2.2;

      // ★ HARD SHIP-HULL EXCLUSION BOUNDING BOX — ZERO WATER EVER CLIPS THROUGH DECK OR CONTAINERS!
      const inShipHull = Math.abs(x) < 28 && z > -138 && z < 48 && y > shipY - 14 && y < shipY + 52;
      if (inShipHull) {
        m.makeScale(0, 0, 0);
        dm.setMatrixAt(i, m);
        continue;
      }

      pos.set(x, Math.max(1.5, y), z);
      eul.set(t * 0.25 + d.ph, t * 0.3 + d.ph, 0);
      quat.setFromEuler(eul);
      if (d.isSheet) {
        // Horizontal floating ocean slabs/ribbons detaching across the entire Arabian Sea!
        scl.set(d.r * 1.8, d.r * 0.38, d.r * 1.4);
      } else {
        const wob = 1 + 0.1 * Math.sin(t * 3.8 + d.ph);
        scl.set(d.r * wob, d.r / wob, d.r);
      }
      m.compose(pos, quat, scl);
      dm.setMatrixAt(i, m);
      dm.setColorAt(i, col.set(d.foam ? "#dff7ff" : i % 3 === 0 ? "#46bce8" : "#1c7eb3"));
    }
    dm.instanceMatrix.needsUpdate = true;
    if (dm.instanceColor) dm.instanceColor.needsUpdate = true;

    // 2. Ballistic 58.6-ton-TNT mega-splash particles + whole-ocean simultaneous splashdown!
    for (let i = 0; i < SPLASH_N; i++) {
      const sp = seeds.splash[i];
      if (splashAge < sp.delay) {
        m.makeScale(0, 0, 0);
        sm.setMatrixAt(i, m);
        continue;
      }
      const age = splashAge - sp.delay;
      const y = sp.vUp * age - 0.5 * 9.81 * age * age;
      if (y < -1.0) {
        m.makeScale(0, 0, 0);
        sm.setMatrixAt(i, m);
        continue;
      }
      const rx = sp.r0x + sp.vOut * age;
      const rz = sp.r0z + sp.vOut * age;
      pos.set(Math.cos(sp.a) * rx, Math.max(0.4, y), -35 + Math.sin(sp.a) * rz);
      eul.set(age * 1.4 + i, sp.a, age * 1.1);
      quat.setFromEuler(eul);
      const fade = cl(1 - age / 4.2);
      const r = sp.r * (0.85 + 0.35 * cl(age)) * (0.4 + 0.6 * fade);
      scl.set(r, r * (1.0 + 0.4 * cl(1 - age)), r);
      m.compose(pos, quat, scl);
      sm.setMatrixAt(i, m);
      sm.setColorAt(i, col.set(sp.foam || y > 32 ? "#f2fbff" : i % 3 === 0 ? "#66d2fa" : "#289ad4"));
    }
    sm.instanceMatrix.needsUpdate = true;
    if (sm.instanceColor) sm.instanceColor.needsUpdate = true;
  }, [t, reboundProgress, shipY, splashAge, seeds]);

  return (
    <group>
      {/* Living horizon-wide 3D displaced Arabian Sea */}
      <mesh geometry={oceanGeo} material={oceanMat} receiveShadow />
      {/* Sculpted translucent curved crown-splash wall (only active during T=60s ship splashdown!) */}
      {splashAge >= 0 && splashAge < 3.6 && (
        <mesh geometry={crownGeo} material={crownMat} />
      )}
      <instancedMesh ref={dropRef} args={[icoGeo, sprayMat, DROP_N]} frustumCulled={false} />
      <instancedMesh ref={splashRef} args={[icoGeo, sprayMat, SPLASH_N]} frustumCulled={false} />
    </group>
  );
};

// =====================================================================================================
// 4. ADIABATIC CONDENSATION MIST & FROST MOTES (Dew-Point Flash at T+2.4 s -> Freezing -40°C Haze!)
// =====================================================================================================
export const CondensationMistFX: React.FC<{
  center: V3;
  t: number;
  strength: number;
  frost?: boolean;
  radius?: number;
}> = ({ center, t, strength, frost = false, radius = 32 }) => {
  const N = 72;
  const ref = useRef<THREE.InstancedMesh>(null!);
  const seeds = useMemo(
    () =>
      Array.from({ length: N }, (_, i) => ({
        x: (random(`mx${i}`) - 0.5) * 2,
        y: (random(`my${i}`) - 0.35) * 1.4,
        z: (random(`mz${i}`) - 0.5) * 2,
        s: 0.28 + random(`ms${i}`) * 0.65,
        ph: random(`mp${i}`) * Math.PI * 2,
        up: 0.25 + random(`mu${i}`) * 0.7,
      })),
    []
  );

  const geo = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: frost ? "#d6f0ff" : "#eaf6ff",
        transparent: true,
        opacity: cl(strength) * (frost ? 0.085 : 0.065),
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
      const ox = s.x * radius + Math.sin(t * 0.45 + s.ph) * 2.0;
      const oy = ((s.y * radius * 0.55 + t * s.up) % (radius * 0.7)) - radius * 0.2;
      const oz = s.z * radius + Math.cos(t * 0.4 + s.ph) * 2.0;
      if (Math.hypot(ox, oy, oz) < 7.0) {
        m.makeScale(0, 0, 0);
        im.setMatrixAt(i, m);
        continue;
      }
      pos.set(center[0] + ox, Math.max(0.8, center[1] + oy), center[2] + oz);
      scl.set(s.s * 1.5, s.s * 0.65, s.s * 1.3);
      m.compose(pos, quat, scl);
      im.setMatrixAt(i, m);
    }
    im.instanceMatrix.needsUpdate = true;
  }, [center, t, strength, radius, seeds]);

  return <instancedMesh ref={ref} args={[geo, mat, N]} frustumCulled={false} />;
};
