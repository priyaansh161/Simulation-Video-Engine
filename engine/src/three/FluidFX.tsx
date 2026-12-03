// FluidFX: liquids that visibly FLOW and REACT (Gita 3d). Engine-level, any video.
// All parts are pure functions of time t (seconds) in native metres (g = 9.81), so they work inside a scaled world group,
// under a slowed physical clock, and render the same frame every time (Remotion-safe, seeded, no state).
//
//   <PourStream>   ballistic arc from a spout to a target: leading edge on start, falling tail on stop, necks as it
//                  speeds up (continuity r ∝ 1/√v), travelling wobble, breaks into drops near the bottom.
//   <ImpactSplash> drops thrown up where a stream/drip lands (ballistic, seeded), while the impact is active.
//   <Ripples>      expanding rings on a liquid surface around an impact point.
//   <RunSheet>     a liquid ribbon whose front runs along a path (spill over a counter edge, a rivulet).
//   <Drips>        drops that gather at a point, let go, fall, and ring + splash on the surface below.
//   <GrowingPool>  a puddle that spreads with an irregular, wobbling rim as volume arrives.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";

type V3 = [number, number, number];
const G = 9.81;
const UP = new THREE.Vector3(0, 1, 0);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 8, 1, true);
const ICO = new THREE.IcosahedronGeometry(1, 1);
const cl = (x: number) => Math.min(1, Math.max(0, x));

export const liquidMaterial = (color: string, opts: { opacity?: number; emissive?: string } = {}) =>
  new THREE.MeshStandardMaterial({
    color, roughness: 0.12, metalness: 0.05, flatShading: true, emissive: opts.emissive ?? color, emissiveIntensity: 0.18,
    transparent: (opts.opacity ?? 1) < 1, opacity: opts.opacity ?? 1, depthWrite: (opts.opacity ?? 1) >= 1,
  });
const ringMat = (color: string, o: number) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });

function useInst(geo: THREE.BufferGeometry, mat: THREE.Material, n: number) {
  return useMemo(() => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.castShadow = false; return m; }, [geo, mat, n]);
}
const tmp = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s3 = new THREE.Vector3(), d = new THREE.Vector3();
const hide = (m: THREE.InstancedMesh, i: number) => { tmp.makeScale(0, 0, 0); m.setMatrixAt(i, tmp); };

// ---------------------------------------------------------------------------------------------------------------------
export type PourSpec = { spout: V3; target: V3; t0: number; t1: number; r0?: number };
/** Fall time + horizontal speed for a stream leaving the spout horizontally and landing on the target. */
export function pourArc(sp: PourSpec) {
  const h = Math.max(0.005, sp.spout[1] - sp.target[1]), T = Math.sqrt((2 * h) / G);
  const dx = sp.target[0] - sp.spout[0], dz = sp.target[2] - sp.spout[2], D = Math.hypot(dx, dz), u = D / T;
  const at = (s: number): V3 => [sp.spout[0] + (dx / (D || 1)) * u * s, sp.spout[1] - 0.5 * G * s * s, sp.spout[2] + (dz / (D || 1)) * u * s];
  return { T, u, at, speed: (s: number) => Math.hypot(u, G * s) };
}
/** Is liquid arriving at the target at time t (for fill, splash, ripples)? Returns 0..1. */
export function pourArriving(sp: PourSpec, t: number) {
  const { T } = pourArc(sp);
  return cl((t - sp.t0 - T) / 0.05) * (1 - cl((t - sp.t1 - T) / 0.05));
}

export const PourStream: React.FC<{ t: number; spec: PourSpec; material: THREE.Material; segments?: number; seed?: string }> = ({ t, spec, material, segments = 28, seed = "pour" }) => {
  const seg = useInst(CYL, material, segments), joints = useInst(ICO, material, segments + 1), drops = useInst(ICO, material, 18);
  const { T, at, speed } = pourArc(spec), r0 = spec.r0 ?? 0.004, v0 = Math.max(0.35, speed(0));
  const sLead = Math.min(T, t - spec.t0), sTail = Math.max(0, t - spec.t1);
  const alive = sLead > 0 && sTail < T;
  const breakS = T * 0.78;                       // below here the thinning stream breaks into drops (Plateau-Rayleigh)
  const wob = (s: number, k: number) => 0.18 * r0 * (0.3 + s / T) * Math.sin(s * 55 - t * 28 + k);
  for (let i = 0; i <= segments; i++) {
    const s = sTail + ((Math.min(sLead, breakS) - sTail) * i) / segments;
    const ok = alive && s <= Math.min(sLead, breakS) && Math.min(sLead, breakS) > sTail;
    const p = at(s), r = r0 * Math.sqrt(v0 / speed(s)) * (1 + 0.12 * Math.sin(s * 80 - t * 35));
    if (!ok) { hide(joints, i); if (i < segments) hide(seg, i); continue; }
    v.set(p[0] + wob(s, 0), p[1], p[2] + wob(s, 1.7)); s3.setScalar(r); tmp.compose(v, q.identity(), s3); joints.setMatrixAt(i, tmp);
    if (i < segments) {
      const s2 = sTail + ((Math.min(sLead, breakS) - sTail) * (i + 1)) / segments, p2 = at(s2);
      const a = new THREE.Vector3(p[0] + wob(s, 0), p[1], p[2] + wob(s, 1.7)), b = new THREE.Vector3(p2[0] + wob(s2, 0), p2[1], p2[2] + wob(s2, 1.7));
      d.subVectors(b, a); const len = d.length();
      q.setFromUnitVectors(UP, d.normalize());
      v.addVectors(a, b).multiplyScalar(0.5); s3.set(r, len * 1.02, r); tmp.compose(v, q, s3); seg.setMatrixAt(i, tmp);
    }
  }
  // drops in the broken lower part: parcels that left the spout at t - s, so they move down at the real speed
  for (let k = 0; k < 18; k++) {
    const ph = (k + random(`${seed}d${k}`) * 0.6) / 18, s = breakS + (T - breakS) * ((ph + t * 6) % 1);
    const ok = alive && s <= sLead && s >= sTail && s >= breakS;
    if (!ok) { hide(drops, k); continue; }
    const p = at(s), r = r0 * Math.sqrt(v0 / speed(s)) * (0.9 + 0.5 * random(`${seed}r${k}`));
    v.set(p[0] + (random(`${seed}x${k}`) - 0.5) * r * 2, p[1], p[2] + (random(`${seed}z${k}`) - 0.5) * r * 2);
    s3.set(r, r * 1.35, r); tmp.compose(v, q.identity(), s3); drops.setMatrixAt(k, tmp);
  }
  for (const m of [seg, joints, drops]) m.instanceMatrix.needsUpdate = true;
  return <group><primitive object={seg} /><primitive object={joints} /><primitive object={drops} /></group>;
};

// ---------------------------------------------------------------------------------------------------------------------
/** Ballistic drops thrown up at `at` while `active(t)` > 0. Each drop has a seeded birth time, speed and angle. */
export const ImpactSplash: React.FC<{ t: number; at: V3; t0: number; t1: number; material: THREE.Material; rate?: number; speed?: number; size?: number; seed?: string; floorY?: number }> = ({
  t, at, t0, t1, material, rate = 40, speed = 0.7, size = 0.0016, seed = "spl", floorY,
}) => {
  const N = 48, m = useInst(ICO, material, N), fy = floorY ?? at[1];
  const span = Math.max(0.001, t1 - t0), n = Math.min(N * 50, Math.ceil(span * rate));
  let used = 0;
  // only the last N births can still be in the air (lifetime < N / rate)
  const iMax = Math.min(n - 1, Math.floor((t - t0) * rate)), iMin = Math.max(0, iMax - N + 1);
  for (let i = iMin; i <= iMax && used < N; i++) {
    const born = t0 + i / rate, age = t - born;
    const th = random(`${seed}a${i}`) * Math.PI * 2, el = 0.7 + random(`${seed}e${i}`) * 0.75, sp = speed * (0.4 + random(`${seed}v${i}`) * 0.9);
    const x = Math.cos(th) * Math.cos(el) * sp * age, z = Math.sin(th) * Math.cos(el) * sp * age, y = Math.sin(el) * sp * age - 0.5 * G * age * age;
    if (age < 0 || at[1] + y < fy - 0.0005) continue;
    const r = size * (0.5 + random(`${seed}s${i}`));
    v.set(at[0] + x, at[1] + y, at[2] + z); s3.setScalar(r); tmp.compose(v, q.identity(), s3); m.setMatrixAt(used++, tmp);
  }
  for (; used < N; used++) hide(m, used);
  m.instanceMatrix.needsUpdate = true;
  return <primitive object={m} />;
};

// ---------------------------------------------------------------------------------------------------------------------
/** Expanding rings on a surface: one every `every` s while t in [t0, t1], each grows at `speed` m/s and fades. */
export const Ripples: React.FC<{ t: number; at: V3; t0: number; t1: number; every?: number; speed?: number; life?: number; color?: string; maxR?: number }> = ({
  t, at, t0, t1, every = 0.16, speed = 0.12, life = 0.7, color = "#f3d2a4", maxR = 1,
}) => {
  const mat = useMemo(() => ringMat(color, 1), [color]);
  const out: React.ReactNode[] = [];
  const k0 = Math.max(0, Math.floor((t - t0 - life) / every)), k1 = Math.floor((Math.min(t, t1) - t0) / every);
  for (let k = k0; k <= k1; k++) {
    const age = t - (t0 + k * every);
    if (age < 0 || age > life) continue;
    const r = Math.min(maxR, 0.002 + speed * age), o = 0.55 * (1 - age / life);
    out.push(
      <mesh key={k} position={[at[0], at[1] + 0.0004, at[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={r}>
        <ringGeometry args={[0.86, 1, 28]} />
        <meshBasicMaterial color={color} transparent opacity={o} depthWrite={false} />
      </mesh>,
    );
  }
  void mat;
  return <group>{out}</group>;
};

// ---------------------------------------------------------------------------------------------------------------------
/** A liquid ribbon whose front runs along `path` (m) from t0 at `speed` m/s; `width` can taper; stays wet afterwards. */
export const RunSheet: React.FC<{ t: number; path: V3[]; t0: number; speed: number; width: number; thick?: number; material: THREE.Material }> = ({
  t, path, t0, speed, width, thick = 0.0012, material,
}) => {
  const reach = Math.max(0, (t - t0) * speed);
  if (reach <= 0) return null;
  const out: React.ReactNode[] = [];
  let acc = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const a = new THREE.Vector3(...path[i]), b = new THREE.Vector3(...path[i + 1]), L = a.distanceTo(b);
    if (acc >= reach) break;
    const f = Math.min(1, (reach - acc) / L), e = a.clone().lerp(b, f), len = a.distanceTo(e);
    const qq = new THREE.Quaternion().setFromUnitVectors(UP, e.clone().sub(a).normalize());
    const w = width * (1 - 0.35 * (i / path.length));
    out.push(<mesh key={i} position={a.clone().add(e).multiplyScalar(0.5).toArray()} quaternion={qq} scale={[w / 2, len + w * 0.2, thick]} material={material}><cylinderGeometry args={[1, 1, 1, 8]} /></mesh>);
    if (f < 1) out.push(<mesh key={`h${i}`} position={e.toArray()} scale={[w * 0.6, w * 0.6, w * 0.6]} material={material} geometry={ICO} />);
    acc += L;
  }
  return <group>{out}</group>;
};

// ---------------------------------------------------------------------------------------------------------------------
/** Drops gather at `from`, let go every `period` s from t0 to t1, fall to `floorY`, and ring + splash there. */
export const Drips: React.FC<{ t: number; from: V3; floorY: number; t0: number; t1: number; period: number; r?: number; material: THREE.Material; ringColor?: string; seed?: string }> = ({
  t, from, floorY, t0, t1, period, r = 0.0022, material, ringColor = "#f3d2a4", seed = "drip",
}) => {
  const H = from[1] - floorY, Tf = Math.sqrt((2 * H) / G);
  const out: React.ReactNode[] = [];
  const k1 = Math.floor((Math.min(t, t1) - t0) / period);
  if (t < t0) return null;
  // the hanging drop, growing until it lets go
  const ph = ((t - t0) % period) / period;
  if (t < t1) {
    const g = 0.35 + 0.65 * ph;
    out.push(<mesh key="hang" position={[from[0], from[1] - r * g, from[2]]} scale={[r * g, r * g * (1 + 0.5 * ph), r * g]} material={material} geometry={ICO} />);
  }
  for (let k = Math.max(0, k1 - 3); k <= k1; k++) {
    const go = t0 + (k + 1) * period, age = t - go;
    if (age < 0) continue;
    if (age < Tf) {
      const y = from[1] - 0.5 * G * age * age, sp = G * age;
      out.push(<mesh key={`f${k}`} position={[from[0], y, from[2]]} scale={[r, r * (1 + Math.min(0.6, sp * 0.15)), r]} material={material} geometry={ICO} />);
    } else if (age < Tf + 0.7) {
      const a2 = age - Tf;
      out.push(<mesh key={`r${k}`} position={[from[0], floorY + 0.0004, from[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={0.003 + 0.09 * a2}>
        <ringGeometry args={[0.86, 1, 28]} /><meshBasicMaterial color={ringColor} transparent opacity={0.6 * (1 - a2 / 0.7)} depthWrite={false} /></mesh>);
      for (let j = 0; j < 5; j++) {
        const th = random(`${seed}${k}${j}`) * Math.PI * 2, u = 0.25 + random(`${seed}u${k}${j}`) * 0.35, y = 0.9 * u * a2 * 2.2 - 0.5 * G * a2 * a2;
        if (y < 0) continue;
        out.push(<mesh key={`s${k}${j}`} position={[from[0] + Math.cos(th) * u * a2, floorY + y, from[2] + Math.sin(th) * u * a2]} scale={r * 0.35} material={material} geometry={ICO} />);
      }
    }
  }
  return <group>{out}</group>;
};

// ---------------------------------------------------------------------------------------------------------------------
/** A pool that spreads to radius `rMax` following `fill(t)` (0..1, area ∝ volume), with a wobbling irregular rim. */
export const GrowingPool: React.FC<{ t: number; at: V3; rMax: number; fill: number; thick?: number; material: THREE.Material; seed?: string }> = ({
  t, at, rMax, fill, thick = 0.0015, material, seed = "pool",
}) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, rr = 0.82 + 0.3 * random(`${seed}${i}`); pts.push(new THREE.Vector2(Math.cos(a) * rr, Math.sin(a) * rr)); }
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 1, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    return g;
  }, [seed]);
  if (fill <= 0.001) return null;
  const r = rMax * Math.sqrt(fill) * (1 + 0.02 * Math.sin(t * 7));
  return <mesh geometry={geo} position={[at[0], at[1], at[2]]} scale={[r, thick * Math.min(1, 0.5 + fill), r]} material={material} receiveShadow />;
};
