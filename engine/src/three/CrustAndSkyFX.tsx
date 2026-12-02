// FRACTAL CRACKING BEDROCK, FINE CRUST SHARDS, SCULPTED 3D STORM CLOUDS & FORKED LIGHTNING (Engine v4.5):
//   - BedrockFissures: ~700 tiny connected jagged fractal segments + branching forks (zero straight spokes!)
//   - LiftingCrustSlabs: 280 small fractured asphalt/basalt shards spiraling cleanly around the center
//   - StormCloudDeck: sculpted 3D cumulonimbus cloud billows (real heavy mass!) + soft FBM wisps
//   - BranchingLightning: razor-thin 26-segment high-frequency main bolt + 4 organic forked sub-branches
import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { V3 } from "../physics/sim";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

type CrackSeg = { x: number; z: number; len: number; yaw: number; w: number; order: number; hot: boolean };

/**
 * Organic fractal cracking bedrock / asphalt fissures:
 * ~700 short randomly-angled connected micro-segments + secondary branching forks (zero straight lines!).
 */
export const BedrockFissures: React.FC<{
  center?: V3;
  radius: number;
  progress: number;
  seed?: string;
}> = ({ center = [0, 0.08, 0], radius, progress, seed = "fis" }) => {
  const rimRef = useRef<THREE.InstancedMesh>(null!);
  const lavaRef = useRef<THREE.InstancedMesh>(null!);

  const segs = useMemo(() => {
    const out: CrackSeg[] = [];
    const ARMS = 14;
    const STEPS = 28; // 28 short jagged micro-segments per main crack!

    const traceBranch = (
      x0: number, z0: number, ang0: number,
      steps: number, stepLen: number, baseW: number,
      orderStart: number, orderEnd: number, tag: string, canFork: boolean,
    ) => {
      let cx = x0, cz = z0, ang = ang0;
      for (let s = 0; s < steps; s++) {
        const frac = s / Math.max(1, steps - 1);
        const len = stepLen * (0.65 + random(`${tag}l${s}`) * 0.75);
        // Sharp organic random kink at EVERY micro-segment!
        ang += (random(`${tag}k${s}`) - 0.5) * 0.95;
        // Gently bias outward so it doesn't loop back into center
        const outAng = Math.atan2(cz, cx);
        let diff = outAng - ang;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        ang += diff * 0.22;

        const nx = cx + Math.cos(ang) * len;
        const nz = cz + Math.sin(ang) * len;
        const w = Math.max(0.04, baseW * (1 - frac * 0.78));
        const ord = orderStart + frac * (orderEnd - orderStart);
        out.push({
          x: (cx + nx) * 0.5,
          z: (cz + nz) * 0.5,
          len: len * 1.15,
          yaw: -ang,
          w,
          order: ord,
          hot: ord < 0.42,
        });

        // Spawn jagged secondary fork cracks off the main fracture!
        if (canFork && s > 4 && s < steps - 6 && s % 8 === 0) {
          const side = random(`${tag}fs${s}`) > 0.5 ? 1 : -1;
          const forkAng = ang + side * (0.45 + random(`${tag}fa${s}`) * 0.55);
          traceBranch(
            nx, nz, forkAng,
            10, stepLen * 0.78, w * 0.78,
            ord, Math.min(1, ord + 0.35), `${tag}f${s}_`, false,
          );
        }
        cx = nx;
        cz = nz;
      }
    };

    for (let i = 0; i < ARMS; i++) {
      const ang0 = (i / ARMS) * Math.PI * 2 + (random(`${seed}a${i}`) - 0.5) * 0.25;
      const r0 = radius * 0.13;
      traceBranch(
        Math.cos(ang0) * r0, Math.sin(ang0) * r0, ang0,
        STEPS, (radius * 0.88) / STEPS, 0.34 * (radius / 26),
        0, 0.95, `${seed}m${i}_`, true,
      );
    }
    return out;
  }, [radius, seed]);

  const { geo, rimMat, lavaMat } = useMemo(() => ({
    geo: new THREE.BoxGeometry(1, 1, 1),
    rimMat: new THREE.MeshStandardMaterial({ color: "#151920", flatShading: true, roughness: 1 }),
    lavaMat: new THREE.MeshBasicMaterial({ toneMapped: false }),
  }), []);

  useEffect(() => () => { geo.dispose(); rimMat.dispose(); lavaMat.dispose(); }, [geo, rimMat, lavaMat]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    if (!rimRef.current || !lavaRef.current) return;
    const p = clamp01(progress);
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      const lp = clamp01((p - s.order * 0.7) / 0.22);
      if (lp <= 0.01) {
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        rimRef.current.setMatrixAt(i, dummy.matrix);
        lavaRef.current.setMatrixAt(i, dummy.matrix);
      } else {
        dummy.position.set(s.x, 0, s.z);
        dummy.rotation.set(0, s.yaw, 0);
        dummy.scale.set(s.len * lp, 0.05, s.w * 2.4);
        dummy.updateMatrix();
        rimRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(s.x, 0.032, s.z);
        dummy.scale.set(s.len * lp, 0.035, s.w * (0.75 + 0.45 * p));
        dummy.updateMatrix();
        lavaRef.current.setMatrixAt(i, dummy.matrix);
        col.set(s.order < 0.24 ? "#fff4c2" : s.order < 0.56 ? "#ff771a" : "#c93812");
        lavaRef.current.setColorAt(i, col);
      }
    }
    rimRef.current.instanceMatrix.needsUpdate = true;
    lavaRef.current.instanceMatrix.needsUpdate = true;
    if (lavaRef.current.instanceColor) lavaRef.current.instanceColor.needsUpdate = true;
  }, [progress, segs, dummy, col]);

  const p = clamp01(progress);
  if (p <= 0.01) return null;

  return (
    <group position={center}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[radius * 0.18 * p, 24]} />
        <meshBasicMaterial color="#ff6b1a" transparent opacity={0.85 * p} toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <circleGeometry args={[radius * 0.10 * p, 20]} />
        <meshBasicMaterial color="#fff3c4" transparent opacity={0.9 * p} toneMapped={false} />
      </mesh>
      <pointLight position={[0, 3, 0]} color="#ff6b1a" intensity={10 * p} distance={radius * 2.2} decay={1.6} />
      <instancedMesh ref={rimRef} args={[geo, rimMat, segs.length]} frustumCulled={false} />
      <instancedMesh ref={lavaRef} args={[geo, lavaMat, segs.length]} frustumCulled={false} />
    </group>
  );
};

/** 280 small fractured asphalt & basalt shards peeling cleanly around the central singularity. */
export const LiftingCrustSlabs: React.FC<{
  center: V3;
  t: number;
  liftProgress: number;
  radius?: number;
  count?: number;
  seed?: string;
}> = ({ center, t, liftProgress, radius = 26, count = 280, seed = "slab" }) => {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const { geo, mat, shards } = useMemo(() => {
    const g = new THREE.BoxGeometry(1, 1, 1);
    const m = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.92 });
    const arr = Array.from({ length: count }, (_, i) => {
      const a = random(`${seed}a${i}`) * Math.PI * 2;
      const r = radius * (0.42 + Math.pow(random(`${seed}r${i}`), 0.8) * 0.58);
      return {
        a,
        r,
        w: 0.35 + random(`${seed}w${i}`) * 0.95,
        h: 0.14 + random(`${seed}h${i}`) * 0.38,
        d: 0.35 + random(`${seed}d${i}`) * 0.95,
        delay: random(`${seed}dl${i}`) * 0.45,
        spin: (random(`${seed}sp${i}`) - 0.5) * 3.8,
        hot: i % 4 === 0,
      };
    });
    return { geo: g, mat: m, shards: arr };
  }, [count, radius, seed]);

  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    if (!ref.current) return;
    const lp = clamp01(liftProgress);
    for (let i = 0; i < count; i++) {
      const s = shards[i];
      const u = clamp01((lp - s.delay) / (1 - s.delay));
      if (u <= 0.005) {
        dummy.scale.setScalar(0);
      } else {
        const pullR = s.r * (1 - u * 0.52);
        const ang = s.a + u * u * 2.8 + t * 0.25 * u;
        const y = Math.pow(u, 1.35) * radius * 0.62;
        dummy.position.set(Math.cos(ang) * pullR, y, Math.sin(ang) * pullR);
        dummy.rotation.set(u * 2.2 * s.spin, ang, u * 1.8 * s.spin);
        const fade = u > 0.88 ? (1 - u) / 0.12 : 1;
        dummy.scale.set(s.w * fade, s.h * fade, s.d * fade);
        col.set(s.hot && u > 0.25 ? "#ff7a29" : i % 3 === 0 ? "#5a6370" : "#3a404a");
        ref.current.setColorAt(i, col);
      }
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, [t, liftProgress, radius, count, shards, dummy, col]);

  if (liftProgress <= 0.01) return null;
  return (
    <group position={center}>
      <instancedMesh ref={ref} args={[geo, mat, count]} frustumCulled={false} castShadow receiveShadow />
    </group>
  );
};

/**
 * Flat low-poly sculpted 3D storm thunderheads matching Awkward Scale's art style,
 * tuned to semi-translucent opacity (0.58) so forked lightning & the glowing black hole shine right through!
 */
export const StormCloudDeck: React.FC<{
  center: V3;
  t: number;
  baseY: number;
  thickness: number;
  radius: number;
  underGlow?: number;
  count?: number;
  seed?: string;
}> = ({ center, t, baseY, thickness, radius, underGlow = 0.7, count = 170, seed = "cld" }) => {
  const billowRef = useRef<THREE.InstancedMesh>(null!);

  const { bGeo, bMat, billows } = useMemo(() => {
    const bg = new THREE.IcosahedronGeometry(1, 1);
    const bm = new THREE.MeshStandardMaterial({
      flatShading: true,
      roughness: 0.96,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    });

    const bArr = Array.from({ length: count }, (_, i) => {
      const a = random(`${seed}ba${i}`) * Math.PI * 2;
      const r = radius * (0.42 + Math.pow(random(`${seed}br${i}`), 0.72) * 0.58);
      const yFrac = random(`${seed}by${i}`);
      return {
        a, r, yFrac,
        sx: radius * (0.11 + random(`${seed}bsx${i}`) * 0.14),
        sy: radius * (0.07 + random(`${seed}bsy${i}`) * 0.09),
        sz: radius * (0.11 + random(`${seed}bsz${i}`) * 0.14),
        spd: 0.05 + random(`${seed}bsp${i}`) * 0.08,
        shade: random(`${seed}bsh${i}`),
      };
    });

    return { bGeo: bg, bMat: bm, billows: bArr };
  }, [count, radius, seed]);

  useEffect(() => () => { bGeo.dispose(); bMat.dispose(); }, [bGeo, bMat]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    if (!billowRef.current) return;
    for (let i = 0; i < count; i++) {
      const p = billows[i];
      const ang = p.a + t * p.spd;
      dummy.position.set(Math.cos(ang) * p.r, baseY + p.yFrac * thickness, Math.sin(ang) * p.r);
      dummy.rotation.set(p.shade * 2, ang, p.yFrac * 2);
      dummy.scale.set(p.sx, p.sy, p.sz);
      dummy.updateMatrix();
      billowRef.current.setMatrixAt(i, dummy.matrix);

      if (p.yFrac < 0.28 && underGlow > 0.15) {
        col.set(p.yFrac < 0.14 ? "#d9652b" : "#804738");
      } else if (p.yFrac > 0.72) {
        col.set(p.shade > 0.5 ? "#5b708f" : "#42536e");
      } else {
        col.set(p.shade > 0.5 ? "#334157" : "#222b3b");
      }
      billowRef.current.setColorAt(i, col);
    }
    billowRef.current.instanceMatrix.needsUpdate = true;
    if (billowRef.current.instanceColor) billowRef.current.instanceColor.needsUpdate = true;
  }, [t, baseY, thickness, underGlow, count, billows, dummy, col]);

  return (
    <group position={center}>
      <instancedMesh ref={billowRef} args={[bGeo, bMat, count]} frustumCulled={false} />
    </group>
  );
};

/**
 * Razor-thin photographic forked 3D lightning bolt:
 * 26 high-frequency jagged micro-segments on the main channel + 4 organic forked sub-branches!
 */
export const BranchingLightning: React.FC<{
  from: V3;
  to: V3;
  t: number;
  period?: number;
  offset?: number;
  thickness?: number;
  color?: string;
  alwaysOn?: boolean;
  seed?: string;
}> = ({ from, to, t, period = 1.6, offset = 0, thickness = 0.085, color = "#7fe9ff", alwaysOn = false, seed = "lt" }) => {
  const cycle = Math.floor((t + offset) / period);
  const phase = ((t + offset) % period + period) % period;
  const visible = alwaysOn || phase < 0.26;

  const segs = useMemo(() => {
    const out: { mid: V3; len: number; w: number; quat: [number, number, number, number] }[] = [];
    const up = new THREE.Vector3(0, 1, 0);

    const buildBolt = (a: THREE.Vector3, b: THREE.Vector3, steps: number, wBase: number, tag: string, forks: boolean) => {
      const span = a.distanceTo(b);
      const pts: THREE.Vector3[] = [];
      let driftX = 0, driftZ = 0;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const pt = a.clone().lerp(b, u);
        if (i > 0 && i < steps) {
          // Envelope tapers jitter cleanly to 0 at both endpoints while giving crisp jagged zig-zags!
          const env = Math.sin(u * Math.PI);
          driftX = driftX * 0.55 + (random(`${tag}x${i}`) - 0.5) * span * 0.14;
          driftZ = driftZ * 0.55 + (random(`${tag}z${i}`) - 0.5) * span * 0.14;
          pt.x += driftX * env;
          pt.z += driftZ * env;
        }
        pts.push(pt);
      }

      for (let i = 0; i < steps; i++) {
        const d = pts[i + 1].clone().sub(pts[i]);
        const len = d.length();
        const mid = pts[i].clone().add(pts[i + 1]).multiplyScalar(0.5);
        const q = new THREE.Quaternion().setFromUnitVectors(up, d.normalize());
        const w = wBase * (1 - (i / steps) * 0.35);
        out.push({ mid: [mid.x, mid.y, mid.z], len, w, quat: [q.x, q.y, q.z, q.w] });

        // Spawn thin realistic forked sub-branches!
        if (forks && (i === 5 || i === 10 || i === 15 || i === 20)) {
          const dirSign = random(`${tag}fs${i}`) > 0.5 ? 1 : -1;
          const end = pts[i].clone().add(new THREE.Vector3(
            dirSign * (2.2 + random(`${tag}fx${i}`) * 4.5),
            -(2.8 + random(`${tag}fy${i}`) * 4.2),
            (random(`${tag}fz${i}`) - 0.5) * 4.0,
          ));
          buildBolt(pts[i], end, 8, w * 0.52, `${tag}b${i}_`, false);
        }
      }
    };

    buildBolt(new THREE.Vector3(...from), new THREE.Vector3(...to), 26, thickness, `${seed}${cycle}_`, true);
    return out;
  }, [from[0], from[1], from[2], to[0], to[1], to[2], thickness, cycle, seed]);

  if (!visible) return null;
  const op = alwaysOn ? 0.96 : phase < 0.09 ? 1 : 1 - (phase - 0.09) / 0.17;

  return (
    <group>
      {segs.map((s, i) => (
        <group key={i} position={s.mid} quaternion={s.quat}>
          <mesh>
            <boxGeometry args={[s.w, s.len * 1.06, s.w]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={op} toneMapped={false} />
          </mesh>
          <mesh>
            <boxGeometry args={[s.w * 3.0, s.len * 1.06, s.w * 3.0]} />
            <meshBasicMaterial color={color} transparent opacity={op * 0.36} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
