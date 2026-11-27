// Speed and impact effects: speed lines, vapor cone, shockwave ring, shattering glass.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { STREET_HALF } from "./City";

/** Bright streaks around the camera; length grows with speed (m/s). */
export const SpeedLines: React.FC<{ camZ: number; speed: number; count?: number }> = ({ camZ, speed, count = 160 }) => {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const len = Math.min(60, 0.5 + speed * 0.18);
  const op = Math.min(0.85, Math.max(0, (speed - 8) / 60));
  useLayoutEffect(() => {
    if (!ref.current) return;
    for (let i = 0; i < count; i++) {
      const a = random(`sl${i}a`) * Math.PI * 2, r = 2.5 + random(`sl${i}r`) * 9;
      const span = 140;
      const z = camZ - ((((random(`sl${i}z`) * span + camZ * 0.9) % span) + span) % span);
      dummy.position.set(Math.cos(a) * r, 1.6 + Math.sin(a) * r * 0.6, z);
      dummy.scale.set(1, 1, len);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry args={[0.025, 0.025, 1]} />
      <meshBasicMaterial color="#cff8ff" transparent opacity={op} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} />
    </instancedMesh>
  );
};

/** Prandtl–Glauert vapour cone around the runner as it crosses Mach 1. k: 0..1 life. */
export const VaporCone: React.FC<{ pos: THREE.Vector3Tuple; k: number }> = ({ pos, k }) => {
  if (k <= 0 || k >= 1) return null;
  const op = Math.sin(k * Math.PI) * 0.22;
  return (
    <group position={pos}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 1.1, 0.6 + i * 0.6]} rotation={[-Math.PI / 2, 0, 0]} scale={1 + k * 0.4 + i * 0.2}>
          <coneGeometry args={[1.1, 2.6, 48, 1, true]} />
          <meshBasicMaterial color="#cfefff" transparent opacity={op / (1 + i)} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} fog={false} />
        </mesh>
      ))}
    </group>
  );
};

/** Expanding shockwave ring on the ground plus a vertical ripple. k: seconds since boom. */
export const Shockwave: React.FC<{ origin: THREE.Vector3Tuple; k: number }> = ({ origin, k }) => {
  if (k < 0 || k > 1.6) return null;
  const r = 1 + k * 60;
  const op = Math.max(0, 1 - k / 1.6);
  return (
    <group position={origin}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]}>
        <ringGeometry args={[r * 0.96, r, 96]} />
        <meshBasicMaterial color="#bff6ff" transparent opacity={op} toneMapped={false} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, 1.4, 0]} scale={[r, r * 0.55, r]}>
        <sphereGeometry args={[1, 32, 16]} />
        <meshBasicMaterial color="#f7c6ec" transparent opacity={op * 0.04} side={THREE.BackSide} depthWrite={false} />
      </mesh>
    </group>
  );
};

/** Window glass bursting out of the facades near the boom. k: seconds since boom. */
export const Shatter: React.FC<{ originZ: number; k: number; count?: number }> = ({ originZ, k, count = 700 }) => {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    if (!ref.current) return;
    for (let i = 0; i < count; i++) {
      const side = random(`sh${i}s`) > 0.5 ? 1 : -1;
      const delay = random(`sh${i}d`) * 0.25;
      const t = Math.max(0, k - delay);
      const p0 = new THREE.Vector3(side * (STREET_HALF - 0.1), 3 + random(`sh${i}y`) * 40, originZ - 30 + random(`sh${i}z`) * 70);
      const v = new THREE.Vector3(-side * (4 + random(`sh${i}vx`) * 14), 2 + random(`sh${i}vy`) * 6, (random(`sh${i}vz`) - 0.5) * 10);
      dummy.position.set(p0.x + v.x * t, Math.max(0.05, p0.y + v.y * t - 4.9 * t * t), p0.z + v.z * t);
      dummy.rotation.set(t * 9 * random(`sh${i}r1`), t * 7, t * 11 * random(`sh${i}r2`));
      const s = t > 0 ? 0.25 + random(`sh${i}sz`) * 0.4 : 0;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  });
  if (k < 0) return null;
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <planeGeometry args={[1, 0.7]} />
      <meshStandardMaterial color="#bff6ff" emissive="#7fe9ff" emissiveIntensity={1.2} transparent opacity={0.85} side={THREE.DoubleSide} metalness={0.6} roughness={0.1} />
    </instancedMesh>
  );
};

/**
 * Windows bursting in a wave along the street as the shock cone sweeps the facades behind a supersonic runner.
 * passTime(z) = the time (s) the runner passed street position z. Visible in wide/crane shots.
 */
export const ShatterTrail: React.FC<{ z0: number; z1: number; t: number; passTime: (z: number) => number; count?: number }> = ({ z0, z1, t, passTime, count = 1400 }) => {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(() => Array.from({ length: count }, (_, i) => {
    const side = random(`st${i}s`) > 0.5 ? 1 : -1;
    const z = z0 + (z1 - z0) * random(`st${i}z`);
    return {
      side, z, y: 3 + random(`st${i}y`) * 45, t0: passTime(z) + 0.08 + random(`st${i}d`) * 0.2,
      vx: -side * (3 + random(`st${i}vx`) * 12), vy: 1 + random(`st${i}vy`) * 5, vz: (random(`st${i}vz`) - 0.5) * 8,
      s: 0.3 + random(`st${i}sz`) * 0.5, r1: random(`st${i}r1`), r2: random(`st${i}r2`),
    };
  }), [count, z0, z1, passTime]);
  useLayoutEffect(() => {
    if (!ref.current) return;
    seeds.forEach((p, i) => {
      const k = t - p.t0;
      if (k < 0) { dummy.scale.setScalar(0); }
      else {
        dummy.position.set(p.side * (STREET_HALF - 0.1) + p.vx * k, Math.max(0.05, p.y + p.vy * k - 4.9 * k * k), p.z + p.vz * k);
        dummy.rotation.set(k * 9 * p.r1, k * 7, k * 11 * p.r2);
        dummy.scale.setScalar(p.s);
      }
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <planeGeometry args={[1, 0.7]} />
      <meshStandardMaterial color="#bff6ff" emissive="#9fefff" emissiveIntensity={1.6} transparent opacity={0.9} side={THREE.DoubleSide} metalness={0.6} roughness={0.1} />
    </instancedMesh>
  );
};
