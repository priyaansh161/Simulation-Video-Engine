// FLAT LOW-POLY MUSHROOM EXPLOSIONS & HIGH-DENSITY MICRO-PARTICLE SWARMS (Engine v4.5):
// Matches Awkward Scale's flat low-poly art style: semi-translucent faceted smoke billows (opacity 0.72)
// so the blazing internal fireball lobes shine right through the mushroom cap, plus 360 pin-sharp sparks
// and dynamic blast <pointLight> illumination!
import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { V3 } from "../physics/sim";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export const VoxelExplosion: React.FC<{
  origin: V3;
  k: number;
  scale?: number;
  life?: number;
  seed?: string;
  palette?: "fire" | "hawking";
}> = ({ origin, k, scale = 1, life = 3.6, seed = "vx", palette = "fire" }) => {
  const billowRef = useRef<THREE.InstancedMesh>(null!);
  const coreRef = useRef<THREE.InstancedMesh>(null!);
  const sparkRef = useRef<THREE.InstancedMesh>(null!);

  const BILLOW_N = 150;
  const CORE_N = 95;
  const SPARK_N = 360;

  const {
    billowGeo, billowMat,
    coreGeo, coreMat,
    sparkGeo, sparkMat,
    billows, cores, sparks,
  } = useMemo(() => {
    // Semi-translucent flat-shaded billows so internal fire & lightning shine cleanly through!
    const bGeo = new THREE.IcosahedronGeometry(1, 1);
    const bMat = new THREE.MeshStandardMaterial({
      flatShading: true,
      roughness: 0.96,
      metalness: 0.02,
      transparent: true,
      opacity: 0.72,
    });

    const cGeo = new THREE.IcosahedronGeometry(1, 1);
    const cMat = new THREE.MeshBasicMaterial({ toneMapped: false });

    const spGeo = new THREE.BoxGeometry(1, 1, 1);
    const spMat = new THREE.MeshBasicMaterial({ toneMapped: false });

    const bl = Array.from({ length: BILLOW_N }, (_, i) => {
      const th = random(`${seed}ba${i}`) * Math.PI * 2;
      const part = i < 48 ? "skirt" : i < 82 ? "stem" : "cap";
      return {
        th,
        part,
        rFrac: 0.25 + random(`${seed}br${i}`) * 0.85,
        hFrac: random(`${seed}bh${i}`),
        sz: (part === "cap" ? 0.92 : part === "skirt" ? 0.68 : 0.62) * (0.6 + random(`${seed}bz${i}`) * 0.75),
        delay: random(`${seed}bd${i}`) * 0.16,
        spin: (random(`${seed}bp${i}`) - 0.5) * 1.8,
        shade: random(`${seed}bc${i}`),
      };
    });

    const cr = Array.from({ length: CORE_N }, (_, i) => {
      const th = random(`${seed}ca${i}`) * Math.PI * 2;
      const part = i < 32 ? "stem" : "cap";
      return {
        th,
        part,
        rFrac: 0.15 + random(`${seed}cr${i}`) * 0.82,
        hFrac: random(`${seed}ch${i}`),
        sz: (part === "cap" ? 0.78 : 0.56) * (0.55 + random(`${seed}cz${i}`) * 0.7),
        delay: random(`${seed}cd${i}`) * 0.1,
        hot: random(`${seed}ct${i}`),
      };
    });

    const sp = Array.from({ length: SPARK_N }, (_, i) => {
      const th = random(`${seed}ea${i}`) * Math.PI * 2;
      const spd = 4.0 + random(`${seed}es${i}`) * 15.0;
      const vy = 4.5 + random(`${seed}ev${i}`) * 14.5;
      return {
        vx: Math.cos(th) * spd,
        vy,
        vz: Math.sin(th) * spd,
        sz: 0.028 + random(`${seed}ez${i}`) * 0.048,
        len: 2.4 + random(`${seed}el${i}`) * 4.8,
        hot: i % 3 === 0,
      };
    });

    return {
      billowGeo: bGeo, billowMat: bMat,
      coreGeo: cGeo, coreMat: cMat,
      sparkGeo: spGeo, sparkMat: spMat,
      billows: bl, cores: cr, sparks: sp,
    };
  }, [seed]);

  useEffect(() => () => {
    billowGeo.dispose(); billowMat.dispose();
    coreGeo.dispose(); coreMat.dispose();
    sparkGeo.dispose(); sparkMat.dispose();
  }, [billowGeo, billowMat, coreGeo, coreMat, sparkGeo, sparkMat]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    if (!billowRef.current || !coreRef.current || !sparkRef.current) return;
    const uG = clamp01(k / life);

    for (let i = 0; i < BILLOW_N; i++) {
      const b = billows[i];
      const tk = k - b.delay;
      if (tk <= 0 || k > life) {
        dummy.scale.setScalar(0);
      } else {
        const u = clamp01(tk / (life - b.delay));
        const ease = 1 - Math.pow(1 - u, 2.5);
        let x = 0, y = 0, z = 0;
        if (b.part === "skirt") {
          const r = (1.8 + ease * 5.0 * b.rFrac) * scale;
          x = Math.cos(b.th) * r;
          z = Math.sin(b.th) * r;
          y = (0.28 + b.hFrac * 0.72 * ease) * scale;
        } else if (b.part === "stem") {
          const r = (0.45 + b.rFrac * 1.15 * (0.7 + 0.35 * ease)) * scale;
          x = Math.cos(b.th) * r;
          z = Math.sin(b.th) * r;
          y = (0.7 + b.hFrac * 4.2 * ease) * scale;
        } else {
          const roll = b.hFrac * Math.PI + u * 1.8;
          const capR = (1.35 + ease * 3.1 * b.rFrac + Math.sin(roll) * 0.55) * scale;
          x = Math.cos(b.th) * capR;
          z = Math.sin(b.th) * capR;
          y = (3.1 + ease * 3.8 + Math.cos(roll) * 1.1) * scale;
        }
        const shrink = u > 0.74 ? 1 - (u - 0.74) / 0.26 : 1;
        const pop = u < 0.14 ? u / 0.14 : 1;
        const s = b.sz * scale * (0.5 + 0.85 * ease) * pop * shrink;
        dummy.position.set(x, y, z);
        dummy.rotation.set(tk * b.spin, b.th, tk * b.spin * 0.6);
        dummy.scale.set(s * 1.15, s * 0.92, s * 1.15);

        if (palette === "hawking") {
          if (b.part === "skirt") col.set(b.shade > 0.5 ? "#5a6b82" : "#3f4e63");
          else if (u < 0.35 && b.shade > 0.55) col.set("#5c7fa3");
          else col.set(b.shade > 0.5 ? "#2f3a4d" : "#1d2433");
        } else {
          if (b.part === "skirt") col.set(b.shade > 0.5 ? "#7a6f64" : "#595149");
          else if (u < 0.38 && b.hFrac < 0.45) col.set(b.shade > 0.5 ? "#6e3824" : "#4a271c");
          else col.set(b.shade > 0.5 ? "#353942" : "#20232a");
        }
        billowRef.current.setColorAt(i, col);
      }
      dummy.updateMatrix();
      billowRef.current.setMatrixAt(i, dummy.matrix);
    }
    billowRef.current.instanceMatrix.needsUpdate = true;
    if (billowRef.current.instanceColor) billowRef.current.instanceColor.needsUpdate = true;

    for (let i = 0; i < CORE_N; i++) {
      const c = cores[i];
      const tk = k - c.delay;
      if (tk <= 0 || k > life * 0.75) {
        dummy.scale.setScalar(0);
      } else {
        const u = clamp01(tk / (life * 0.75 - c.delay));
        const ease = 1 - Math.pow(1 - u, 2.8);
        let x = 0, y = 0, z = 0;
        if (c.part === "stem") {
          const r = (0.5 + c.rFrac * 1.25) * scale;
          x = Math.cos(c.th) * r;
          z = Math.sin(c.th) * r;
          y = (0.7 + c.hFrac * 3.9 * ease) * scale;
        } else {
          const r = (1.0 + ease * 2.9 * c.rFrac) * scale;
          x = Math.cos(c.th) * r;
          z = Math.sin(c.th) * r;
          y = (2.4 + ease * 3.2 + (c.hFrac - 0.5) * 1.8) * scale;
        }
        const fade = u < 0.12 ? u / 0.12 : Math.pow(1 - (u - 0.12) / 0.88, 1.15);
        const s = c.sz * scale * (0.68 + 0.88 * ease) * fade;
        dummy.position.set(x, y, z);
        dummy.rotation.set(tk * 2 + i, c.th, i);
        dummy.scale.setScalar(Math.max(0.001, s));

        if (palette === "hawking") {
          if (c.hot > 0.65 || u < 0.22) col.set("#ffffff");
          else if (c.hot > 0.3) col.set("#7fe9ff");
          else col.set("#f3a4d8");
        } else {
          if (c.hot > 0.72 || u < 0.18) col.set("#fffbe0");
          else if (c.hot > 0.38) col.set("#ffb833");
          else if (c.hot > 0.14) col.set("#ff5e1a");
          else col.set("#c92a14");
        }
        coreRef.current.setColorAt(i, col);
      }
      dummy.updateMatrix();
      coreRef.current.setMatrixAt(i, dummy.matrix);
    }
    coreRef.current.instanceMatrix.needsUpdate = true;
    if (coreRef.current.instanceColor) coreRef.current.instanceColor.needsUpdate = true;

    for (let i = 0; i < SPARK_N; i++) {
      const e = sparks[i];
      if (k <= 0 || k > life) {
        dummy.scale.setScalar(0);
      } else {
        const drag = 1 - Math.exp(-k * 1.5);
        const px = e.vx * drag * 0.7 * scale;
        const pz = e.vz * drag * 0.7 * scale;
        const py = Math.max(0.05, (e.vy * k - 5.8 * k * k) * scale);
        const vyNow = e.vy - 11.6 * k;
        dummy.position.set(px, py, pz);
        dummy.lookAt(origin[0] + px + e.vx * 0.1, origin[1] + py + vyNow * 0.1, origin[2] + pz + e.vz * 0.1);
        const fade = clamp01(1 - uG * 1.15);
        const s = e.sz * scale * fade;
        dummy.scale.set(s, s, s * e.len);
        col.set(
          palette === "hawking"
            ? (e.hot ? "#ffffff" : i % 2 ? "#7fe9ff" : "#f3a4d8")
            : (e.hot ? "#fff9d6" : i % 2 ? "#ffb833" : "#ff5a1f"),
        );
        sparkRef.current.setColorAt(i, col);
      }
      dummy.updateMatrix();
      sparkRef.current.setMatrixAt(i, dummy.matrix);
    }
    sparkRef.current.instanceMatrix.needsUpdate = true;
    if (sparkRef.current.instanceColor) sparkRef.current.instanceColor.needsUpdate = true;
  }, [k, life, scale, palette, origin[0], origin[1], origin[2], billows, cores, sparks, dummy, col]);

  if (k < 0 || k > life) return null;

  const flashOp = k < 0.24 ? 1 - k / 0.24 : 0;
  const lightInt = Math.max(0, 1 - k / (life * 0.7)) * 22 * scale;
  const ringR = scale * (0.9 + 11.5 * (1 - Math.exp(-k * 3.6)));
  const ringOp = clamp01(1 - k / (life * 0.55));
  const lightCol = palette === "hawking" ? "#7fe9ff" : "#ff8c2b";

  return (
    <group position={origin}>
      {lightInt > 0.2 && <pointLight position={[0, 2.8 * scale, 0]} color={lightCol} intensity={lightInt} distance={38 * scale} decay={1.5} />}
      {flashOp > 0.01 && (
        <mesh position={[0, 1.4 * scale, 0]} scale={scale * (1.6 + k * 9.5)}>
          <icosahedronGeometry args={[1, 1]} />
          <meshBasicMaterial color={palette === "hawking" ? "#dff8ff" : "#fff9e0"} transparent opacity={flashOp} toneMapped={false} depthWrite={false} />
        </mesh>
      )}
      {ringOp > 0.01 && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.09, 0]}>
          <ringGeometry args={[ringR * 0.90, ringR, 48]} />
          <meshBasicMaterial color={lightCol} transparent opacity={ringOp * 0.85} side={THREE.DoubleSide} toneMapped={false} depthWrite={false} />
        </mesh>
      )}
      {/* Render blazing core first, then semi-translucent flat smoke billows around it so fire glows through! */}
      <instancedMesh ref={coreRef} args={[coreGeo, coreMat, CORE_N]} frustumCulled={false} />
      <instancedMesh ref={billowRef} args={[billowGeo, billowMat, BILLOW_N]} frustumCulled={false} />
      <instancedMesh ref={sparkRef} args={[sparkGeo, sparkMat, SPARK_N]} frustumCulled={false} />
    </group>
  );
};

/**
 * High-density pin-sharp micro-particle plasma & debris swarm (1,100 fine pixel-scale streaks)
 * spiraling inward with 2-axis Hawking spaghettification & crimson gravitational redshift near the rim!
 */
export const InfallPlasmaSwarm: React.FC<{
  center: V3;
  t: number;
  outerRadius: number;
  innerRadius: number;
  tempC: number;
  count?: number;
  seed?: string;
}> = ({ center, t, outerRadius, innerRadius, tempC, count = 1100, seed = "sw" }) => {
  const ref = useRef<THREE.InstancedMesh>(null!);

  const { geo, mat, seeds } = useMemo(() => {
    const g = new THREE.BoxGeometry(1, 1, 1);
    const m = new THREE.MeshBasicMaterial({ toneMapped: false });
    const arr = Array.from({ length: count }, (_, i) => ({
      a0: random(`${seed}a${i}`) * Math.PI * 2,
      phase: random(`${seed}p${i}`),
      yOff: (random(`${seed}y${i}`) - 0.5) * 0.22,
      spd: 0.65 + random(`${seed}s${i}`) * 1.05,
      sz: 0.014 + random(`${seed}z${i}`) * 0.028,
      tilt: (random(`${seed}t${i}`) - 0.5) * 0.16,
    }));
    return { geo: g, mat: m, seeds: arr };
  }, [count, seed]);

  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    if (!ref.current) return;
    const span = Math.max(0.2, outerRadius - innerRadius);

    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const u = (s.phase + t * 0.24 * s.spd) % 1;
      const r = outerRadius - span * Math.pow(u, 0.85);
      const ang = s.a0 + t * s.spd * (1.2 + 5.2 * u * u);
      const x = Math.cos(ang) * r;
      const z = Math.sin(ang) * r;
      const y = s.yOff * outerRadius * (1 - u * 0.85) + Math.sin(ang + s.a0) * r * s.tilt;

      dummy.position.set(x, y, z);
      dummy.rotation.set(0, -ang, s.tilt);

      const stretch = 1.4 + u * u * 7.5;
      const pinch = Math.max(0.28, 1 - u * 0.6);
      const base = s.sz * Math.max(0.28, outerRadius * 0.22);
      const vanish = u > 0.92 ? (1 - u) / 0.08 : 1;
      dummy.scale.set(base * pinch * vanish, base * pinch * vanish, base * stretch * vanish);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);

      if (u > 0.85) {
        col.set(u > 0.93 ? "#991b1b" : "#ff451a");
      } else if (tempC < 400) {
        col.set(i % 4 === 0 ? "#dff6ff" : i % 2 ? "#b8c0c8" : "#8c8275");
      } else if (tempC < 3000) {
        col.set(i % 4 === 0 ? "#fff4cc" : i % 2 ? "#ff9e2c" : "#e84a1a");
      } else if (tempC < 50000) {
        col.set(i % 4 === 0 ? "#ffffff" : i % 2 ? "#7fe9ff" : "#3a9bdc");
      } else {
        col.set(i % 4 === 0 ? "#ffffff" : i % 2 ? "#7fe9ff" : "#d896ff");
      }
      ref.current.setColorAt(i, col);
    }
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, [t, outerRadius, innerRadius, tempC, count, seeds, dummy, col]);

  return (
    <group position={center}>
      <instancedMesh ref={ref} args={[geo, mat, count]} frustumCulled={false} />
    </group>
  );
};

/**
 * Thermal Melting Disintegration Swarm (Engine v4.5):
 * Hundreds of tiny glowing red -> molten orange -> white-hot flat cubes peeling straight off
 * overheated streetlights, vehicles & downtown towers and spiraling upward into the black hole!
 */
export const ThermalMeltCubes: React.FC<{
  origin: V3;
  bhPos: V3;
  t: number;
  intensity: number;
  spreadRadius?: number;
  maxHeight?: number;
  count?: number;
  seed?: string;
}> = ({ origin, bhPos, t, intensity, spreadRadius = 34, maxHeight = 28, count = 650, seed = "tmc" }) => {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const { geo, mat, seeds } = useMemo(() => {
    const g = new THREE.BoxGeometry(1, 1, 1);
    const m = new THREE.MeshBasicMaterial({ toneMapped: false });
    const arr = Array.from({ length: count }, (_, i) => {
      const a = random(`${seed}a${i}`) * Math.PI * 2;
      const r = (0.14 + Math.pow(random(`${seed}r${i}`), 0.7) * 0.86) * spreadRadius;
      return {
        sx: Math.cos(a) * r,
        sy: 0.4 + random(`${seed}y${i}`) * maxHeight,
        sz: Math.sin(a) * r,
        phase: random(`${seed}p${i}`),
        spd: 0.28 + random(`${seed}s${i}`) * 0.45,
        sz0: 0.12 + random(`${seed}z${i}`) * 0.28,
        spin: (random(`${seed}w${i}`) - 0.5) * 6,
      };
    });
    return { geo: g, mat: m, seeds: arr };
  }, [count, spreadRadius, maxHeight, seed]);

  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    if (!ref.current) return;
    const k = clamp01(intensity);
    const [ox, oy, oz] = origin;
    const [bx, by, bz] = bhPos;

    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      if (k <= 0.02 || i / count > k * 1.05) {
        dummy.scale.setScalar(0.0001);
        dummy.updateMatrix();
        ref.current.setMatrixAt(i, dummy.matrix);
        continue;
      }
      const u = (s.phase + t * s.spd) % 1;
      const pull = u * u;
      // Spiral inward from heated building/streetlight spot -> blazing accretion core
      const swirlAng = pull * 3.8 + s.phase * 6.28;
      const rx = ox + s.sx - bx;
      const rz = oz + s.sz - bz;
      const rad = Math.hypot(rx, rz) * (1 - pull * 0.92);
      const baseAng = Math.atan2(rz, rx) + swirlAng;

      const px = bx + Math.cos(baseAng) * rad;
      const pz = bz + Math.sin(baseAng) * rad;
      const py = (oy + s.sy) * (1 - pull) + by * pull + Math.sin(u * Math.PI) * 3.5;

      const fade = u < 0.08 ? u / 0.08 : u > 0.88 ? (1 - u) / 0.12 : 1;
      const sc = s.sz0 * fade * (0.55 + k * 0.65);
      dummy.position.set(px, py, pz);
      dummy.rotation.set(t * s.spin, t * s.spin * 0.7, t * s.spin * 0.4);
      dummy.scale.set(sc, sc, sc * (1 + pull * 2.4));
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);

      // Heat ramp: cherry red -> molten orange -> white-hot yellow as cube accelerates into accretion disk
      if (u < 0.25) col.set("#dc2626");
      else if (u < 0.55) col.set("#ff6a14");
      else if (u < 0.82) col.set("#ffd25a");
      else col.set("#ffffff");
      ref.current.setColorAt(i, col);
    }
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, [origin[0], origin[1], origin[2], bhPos[0], bhPos[1], bhPos[2], t, intensity, count, seeds, dummy, col]);

  if (intensity <= 0.02) return null;
  return <instancedMesh ref={ref} args={[geo, mat, count]} frustumCulled={false} />;
};
