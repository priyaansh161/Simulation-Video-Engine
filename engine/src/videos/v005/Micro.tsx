// AWKWARD SCALE 05 · ACT 2 micro world (0.5 mm -> 0.6 µm). Everything here is placed in RENDER space relative to Fred
// (r = (q - fredFeet) * S, computed in float64 on the CPU), so it stays rock-steady even at S ~ 1e6 where the big
// world group would lose float32 precision. Native sizes are real: sugar crystals 0.3-0.7 mm, a 0.33 mm dust mite,
// a 70 µm hair, a 4 mm drip, a 0.3 mm droplet, 1-9 µm milk-fat globules, 0.15 µm casein haze.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { flatMat } from "../../three/Flat";
import {
  airPath, brownPerSec, clamp01, DRIP, dropY, dstarAt, DSTAR_R, FWD2, IMPACT, IMPACT_V, keys, LIFTOFF, local2, P0, puddleH, RT2, smooth,
  KICKS, surf2, T_DETACH, T_ENGULF, T_IMPACT, type V3,
} from "./data";

type Ctx = { vt: number; tau: number; p: V3; S: number };
const R = (c: Ctx, q: V3): V3 => [(q[0] - c.p[0]) * c.S, (q[1] - c.p[1]) * c.S, (q[2] - c.p[2]) * c.S];
const UP = new THREE.Vector3(0, 1, 0);
const quatTo = (a: V3, b: V3) => new THREE.Quaternion().setFromUnitVectors(UP, new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize());
const yawOf = (d: [number, number]) => Math.atan2(d[0], d[1]);

const chaiShiny = new THREE.MeshStandardMaterial({ color: "#a8692f", roughness: 0.12, metalness: 0.05, emissive: "#3a1d08", emissiveIntensity: 0.6, flatShading: true, side: THREE.DoubleSide });
const dropMat = new THREE.MeshStandardMaterial({ color: "#b4753a", roughness: 0.08, emissive: "#4a2710", emissiveIntensity: 0.7, transparent: true, opacity: 0.82, flatShading: true, side: THREE.DoubleSide, depthWrite: false });
const sugarMat = new THREE.MeshStandardMaterial({ color: "#f7f5ee", roughness: 0.22, emissive: "#3c3a34", emissiveIntensity: 0.25, transparent: true, opacity: 0.92, flatShading: true });
const haloMat = new THREE.MeshBasicMaterial({ color: "#d8a46c", transparent: true, opacity: 0.32, depthWrite: false });
const dimpleMat = new THREE.MeshBasicMaterial({ color: "#6e4120", transparent: true, opacity: 0.3, depthWrite: false });
const glint = new THREE.MeshBasicMaterial({ color: "#fff6e6", toneMapped: false });
const UNIT_CYL = new THREE.CylinderGeometry(1, 1, 1, 10);
const UNIT_ICO = new THREE.IcosahedronGeometry(1, 1);
const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);

// =====================================================================================
// FLOATING SUGAR CRYSTALS + TEA-LEAF RAFTS on the chai skin (surface tension holds them, they slowly dissolve)
// =====================================================================================
const CRYSTALS = [[0.62, 0.85, 0.55], [0.42, -1.05, 0.45], [2.3, 0.45, 0.62], [2.05, -1.65, 0.5], [-0.65, 1.45, 0.4], [-0.95, -0.75, 0.66], [3.3, 1.9, 0.58], [1.15, 2.6, 0.36], [3.6, -0.9, 0.48]]
  .map(([fw, rt, s], i) => ({ fw: fw * 1e-3, rt: rt * 1e-3, s: s * 1e-3, yaw: random(`cy${i}`) * 3, tilt: (random(`ct${i}`) - 0.5) * 0.5 }));
const RAFTS = [[1.9, 3.0, 1.2], [-1.6, -2.4, 0.9], [4.2, 0.2, 1.5]].map(([fw, rt, s], i) => ({ fw: fw * 1e-3, rt: rt * 1e-3, s: s * 1e-3, yaw: random(`ry${i}`) * 3 }));

const FloatingSugar: React.FC<{ c: Ctx }> = ({ c }) => (
  <group>
    {CRYSTALS.map((k, i) => {
      const q = surf2(k.fw, k.rt), s = k.s * c.S, dis = 1 - 0.12 * smooth(115, 140, c.tau);
      return (
        <group key={i} position={R(c, q)}>
          <mesh rotation={[k.tilt, k.yaw, k.tilt * 0.5]} position={[0, s * 0.28, 0]} scale={[s * 0.8 * dis, s * 0.62 * dis, s * 1.15 * dis]} material={sugarMat} geometry={UNIT_BOX} castShadow receiveShadow />
          <mesh rotation={[k.tilt, k.yaw + 0.5, 0]} position={[s * 0.15, s * 0.52, 0]} scale={[s * 0.4, s * 0.12, s * 0.5]} material={sugarMat} geometry={UNIT_BOX} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, s * 0.004, 0]} material={haloMat}><ringGeometry args={[s * 0.62, s * 1.15, 18]} /></mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, s * 0.006, 0]} material={dimpleMat}><ringGeometry args={[s * 0.55, s * 0.68, 18]} /></mesh>
          <mesh position={[s * 0.2, s * 0.62, s * 0.1]} scale={s * 0.03} material={glint} geometry={UNIT_ICO} />
        </group>
      );
    })}
    {RAFTS.map((k, i) => {
      const q = surf2(k.fw, k.rt), s = k.s * c.S;
      return (
        <group key={`r${i}`} position={R(c, q)} rotation={[0, k.yaw, 0]}>
          <mesh position={[0, s * 0.01, 0]} scale={[s, s * 0.025, s * 0.55]} material={flatMat("#4b3a1e")} geometry={UNIT_BOX} castShadow receiveShadow />
          <mesh position={[s * 0.25, s * 0.03, s * 0.1]} scale={[s * 0.55, s * 0.02, s * 0.35]} material={flatMat("#6b6a2e")} geometry={UNIT_BOX} rotation={[0, 0.5, 0]} />
          <mesh position={[-s * 0.3, s * 0.03, -s * 0.05]} scale={[s * 0.35, s * 0.02, s * 0.28]} material={flatMat("#3a2a16")} geometry={UNIT_BOX} rotation={[0, -0.4, 0]} />
          <mesh position={[0, s * 0.035, 0]} scale={[s * 0.9, s * 0.006, s * 0.02]} material={flatMat("#2b1d0f")} geometry={UNIT_BOX} />
        </group>
      );
    })}
  </group>
);

// =====================================================================================
// A HUMAN HAIR floating across the chai (70 µm, cuticle scales) + a DUST MITE walking along it
// =====================================================================================
const HAIR_R = 35e-6, HAIR_FW = 1.45e-3;
const hairMat = new THREE.MeshStandardMaterial({ color: "#4a3324", roughness: 0.35, metalness: 0.1, flatShading: true });
const hairScale = new THREE.MeshStandardMaterial({ color: "#6e5038", roughness: 0.4, flatShading: true });
const hairShine = new THREE.MeshBasicMaterial({ color: "#b8977a", transparent: true, opacity: 0.55, depthWrite: false });
const hairPt = (rt: number): V3 => { const q = surf2(HAIR_FW + rt * 0.08, rt); return [q[0], q[1] + HAIR_R * 0.8, q[2]]; };
const HAIR_PTS = Array.from({ length: 25 }, (_, i) => hairPt(-0.014 + (i / 24) * 0.028));
const HairAndMite: React.FC<{ c: Ctx }> = ({ c }) => {
  const rings = useMemo(() => { const m = new THREE.InstancedMesh(UNIT_CYL, hairScale, 600); m.frustumCulled = false; m.castShadow = true; return m; }, []);
  const tmp = new THREE.Matrix4();
  for (let i = 0; i < 600; i++) {
    const rt = -0.0024 + i * 8e-6, a = hairPt(rt), b = hairPt(rt + 1e-5);
    tmp.compose(new THREE.Vector3(...R(c, a)), quatTo(a, b), new THREE.Vector3(HAIR_R * 1.07 * c.S, 2.2e-6 * c.S, HAIR_R * 1.07 * c.S));
    rings.setMatrixAt(i, tmp);
  }
  rings.instanceMatrix.needsUpdate = true;
  // mite: 0.33 mm, walks along the top of the hair towards Fred's left
  const mrt = keys(c.tau, [[116.6, 0.0032], [128, -0.0016]]), mp = hairPt(mrt), ms = 0.33e-3 * c.S, gait = Math.sin(c.tau * 9);
  const dir: [number, number] = [-RT2[0], -RT2[1]];
  return (
    <group>
      {HAIR_PTS.slice(0, -1).map((a, i) => {
        const b = HAIR_PTS[i + 1], m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        return <mesh key={i} position={R(c, m)} quaternion={quatTo(a, b)} scale={[HAIR_R * c.S, len * c.S * 1.01, HAIR_R * c.S]} material={hairMat} geometry={UNIT_CYL} castShadow receiveShadow />;
      })}
      {/* the shine along the top of the hair, so it reads as a hair and not a black line */}
      {HAIR_PTS.slice(0, -1).map((a, i) => {
        const b = HAIR_PTS[i + 1], m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + HAIR_R * 0.62, (a[2] + b[2]) / 2];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        return <mesh key={`g${i}`} position={R(c, m)} quaternion={quatTo(a, b)} scale={[HAIR_R * 0.42 * c.S, len * c.S, HAIR_R * 0.42 * c.S]} material={hairShine} geometry={UNIT_CYL} />;
      })}
      <primitive object={rings} />
      <group position={R(c, [mp[0], mp[1] + HAIR_R * 0.9, mp[2]])} rotation={[0, yawOf(dir), 0]} scale={ms}>
        <mesh position={[0, 0.2, 0]} scale={[0.33, 0.21, 0.5]} material={flatMat("#efe3cb")} geometry={UNIT_ICO} castShadow />
        {[-0.2, -0.05, 0.1, 0.25].map((z) => <mesh key={z} position={[0, 0.39, z]} scale={[0.5, 0.025, 0.03]} material={flatMat("#d6c29e")} geometry={UNIT_BOX} />)}
        <mesh position={[0, 0.17, 0.52]} scale={[0.09, 0.07, 0.12]} material={flatMat("#b88d5f")} geometry={UNIT_ICO} />
        {[-1, 1].flatMap((sd) => [0.32, 0.18, -0.12, -0.28].map((z, k) => {
          const ph = (k % 2 ? 1 : -1) * gait * (sd > 0 ? 1 : -1);
          return (
            <group key={`${sd}${z}`} position={[sd * 0.26, 0.17, z]} rotation={[0, ph * 0.35 + (k < 2 ? 0.5 : -0.5) * sd, sd * -0.5]}>
              <mesh position={[sd * 0.12, 0, 0]} scale={[0.24, 0.04, 0.04]} material={flatMat("#d8c3a0")} geometry={UNIT_BOX} />
              <mesh position={[sd * 0.27, -0.08, 0]} scale={[0.12, 0.035, 0.035]} rotation={[0, 0, sd * 0.9]} material={flatMat("#c9b08a")} geometry={UNIT_BOX} />
            </group>
          );
        }))}
        {Array.from({ length: 8 }, (_, k) => <mesh key={`s${k}`} position={[(k % 2 - 0.5) * 0.3, 0.34, -0.42 + (k >> 1) * 0.12]} rotation={[-1.0 - (k >> 1) * 0.1, (k % 2 - 0.5) * 0.6, 0]} scale={[0.012, 0.45, 0.012]} material={flatMat("#e8dcc0")} geometry={UNIT_BOX} />)}
      </group>
    </group>
  );
};

// =====================================================================================
// AIRBORNE DUST around Fred: pollen, cotton fibres, skin flakes, soot. Carried by the same breeze as him.
// =====================================================================================
const DUST = Array.from({ length: 46 }, (_, i) => {
  const kind = ["pollen", "fibre", "flake", "soot"][Math.floor(random(`dk${i}`) * 4)] as "pollen" | "fibre" | "flake" | "soot";
  return {
    kind, fw: (-4 + random(`df${i}`) * 7.5) * 1e-3, up: (0.25 + random(`du${i}`) * 6) * 1e-3, rt: (-3 + random(`dr${i}`) * 8.5) * 1e-3,
    size: kind === "pollen" ? 25e-6 : kind === "fibre" ? (0.4 + random(`dl${i}`) * 0.9) * 1e-3 : kind === "flake" ? 35e-6 : 6e-6,
    k: 0.75 + random(`dkk${i}`) * 0.35, ph: random(`dp${i}`) * 9, col: ["#e9c44a", "#f2f2ee", "#7fa6dd", "#e8a0b8", "#f1e3d3", "#4f78c4"][Math.floor(random(`dc${i}`) * 6)],   // cotton / denim / dyed fibres, never black lines
  };
});
const AirDust: React.FC<{ c: Ctx }> = ({ c }) => {
  const off = (() => { const a = airPath(Math.max(LIFTOFF, c.tau)); return [a[0] - P0[0], a[1] - P0[1], a[2] - P0[2]]; })();
  return (
    <group>
      {DUST.map((d, i) => {
        const b = local2(d.fw, d.up, d.rt), w = Math.min(c.tau, 141) - 115;
        const q: V3 = [b[0] + off[0] * d.k + FWD2[0] * w * 2e-5 + Math.sin(c.tau * 0.5 + d.ph) * 4e-5, b[1] + off[1] * d.k + Math.sin(c.tau * 0.3 + d.ph) * 3e-5, b[2] + off[2] * d.k + FWD2[1] * w * 2e-5];
        const s = d.size * c.S, rp = R(c, q);
        if (d.kind === "fibre") return (
          <group key={i} position={rp} rotation={[d.ph, d.ph * 0.7 + c.tau * 0.05, d.ph * 0.3]}>
            <mesh position={[0, s * 0.25, 0]} scale={[7e-6 * c.S, s * 0.5, 7e-6 * c.S]} material={flatMat(d.col)} geometry={UNIT_CYL} />
            <mesh position={[s * 0.06, -s * 0.22, 0]} rotation={[0, 0, 0.25]} scale={[7e-6 * c.S, s * 0.5, 7e-6 * c.S]} material={flatMat(d.col)} geometry={UNIT_CYL} />
          </group>
        );
        if (d.kind === "pollen") return (
          <group key={i} position={rp} rotation={[c.tau * 0.2 + d.ph, d.ph, 0]} scale={s / 2}>
            <mesh material={flatMat("#e9c44a")} geometry={UNIT_ICO} />
            {Array.from({ length: 12 }, (_, k) => { const v = new THREE.Vector3().setFromSphericalCoords(1, Math.acos(1 - 2 * ((k + 0.5) / 12)), k * 2.4); return <mesh key={k} position={[v.x, v.y, v.z]} quaternion={quatTo([0, 0, 0], [v.x, v.y, v.z])} scale={[0.08, 0.5, 0.08]} material={flatMat("#d9a92e")}><coneGeometry args={[1, 1, 4]} /></mesh>; })}
          </group>
        );
        if (d.kind === "flake") return <mesh key={i} position={rp} rotation={[d.ph, d.ph * 2, c.tau * 0.1]} scale={[s, s * 0.06, s * 0.8]} material={flatMat(d.col)}><cylinderGeometry args={[0.5, 0.5, 1, 6]} /></mesh>;
        return <mesh key={i} position={rp} scale={s} material={flatMat("#2b2b2b")} geometry={UNIT_ICO} />;
      })}
    </group>
  );
};

// =====================================================================================
// THE DRIP (counter edge) and THE SPLASH (crown, rim jets, flung droplets, cavity, surface waves)
// =====================================================================================
const RIVULET: V3[] = [[-0.118, 0.9005, -0.655], [-0.14, 0.9005, -0.6], [-0.162, 0.9005, -0.548], [-0.165, 0.884, -0.5395], [-0.165, 0.862, -0.541]];
const Drip: React.FC<{ c: Ctx }> = ({ c }) => {
  const grow = smooth(DRIP.grow0, T_DETACH, c.tau), r = DRIP.r * (0.35 + 0.65 * grow);
  const y = dropY(c.tau);
  return (
    <group>
      {RIVULET.slice(0, -1).map((a, i) => {
        const b = RIVULET[i + 1], m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
        return <mesh key={i} position={R(c, m)} quaternion={quatTo(a, b)} scale={[0.0016 * c.S, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * c.S, 0.0016 * c.S]} material={chaiShiny} geometry={UNIT_CYL} />;
      })}
      {c.tau < T_DETACH && <group position={R(c, [DRIP.x, DRIP.yEdge - r * 1.05, DRIP.z])}>
        {/* a 4 mm drop 86 cm above a 35 µm Fred is a few pixels: mark it with a screen-sized callout ring (UI, not physics) */}
        {(() => {
          const rp = R(c, [DRIP.x, DRIP.yEdge - r * 1.05, DRIP.z]), dist = Math.hypot(rp[0], rp[1] - 1.55, rp[2]);
          const k = smooth(136.6, 137.4, c.vt) * (1 - smooth(139.3, 139.6, c.vt)), pulse = 1 + 0.12 * Math.sin(c.vt * 6);
          return k > 0.01 && <mesh quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-rp[0], 1.55 - rp[1], -rp[2]).normalize())}
            scale={dist * 0.045 * pulse} renderOrder={20}>
            <ringGeometry args={[0.82, 1, 40]} /><meshBasicMaterial color="#7ff3ff" transparent opacity={0.85 * k} depthTest={false} depthWrite={false} toneMapped={false} fog={false} />
          </mesh>;
        })()}
        <mesh scale={[r * c.S, r * 1.15 * c.S, r * c.S]} material={dropMat} geometry={UNIT_ICO} />
        <mesh position={[0, r * 0.9 * c.S, 0]} scale={[r * 0.45 * c.S, r * 0.6 * c.S, r * 0.45 * c.S]} material={dropMat} geometry={UNIT_CYL} />
        <mesh position={[r * 0.35 * c.S, r * 0.3 * c.S, r * 0.6 * c.S]} scale={r * 0.12 * c.S} material={glint} geometry={UNIT_ICO} />
      </group>}
      {y !== null && <group position={R(c, [DRIP.x, y, DRIP.z])}>
        <mesh scale={[DRIP.r * 0.94 * c.S, DRIP.r * 1.12 * c.S, DRIP.r * 0.94 * c.S]} material={dropMat} geometry={UNIT_ICO} />
        <mesh position={[DRIP.r * 0.3 * c.S, DRIP.r * 0.35 * c.S, DRIP.r * 0.55 * c.S]} scale={DRIP.r * 0.13 * c.S} material={glint} geometry={UNIT_ICO} />
      </group>}
    </group>
  );
};

const SPRAY = Array.from({ length: 84 }, (_, i) => {
  const th = random(`sa${i}`) * Math.PI * 2, s0 = 0.002 + Math.pow(random(`ss${i}`), 1.4) * 0.026;
  const v0 = 0.5 + random(`sv${i}`) * 2.0, el = 0.3 + random(`se${i}`) * 0.9, d = (0.06 + Math.pow(random(`sd${i}`), 2) * 0.45) * 1e-3;
  return { th, s0, v0, el, d };
});
const crownR = (s: number) => DRIP.r * (1 + 0.8 * Math.sqrt((IMPACT_V * Math.max(0, s)) / DRIP.r));
const crownH = (s: number) => 0.0072 * (s < 0.03 ? Math.sin((Math.PI / 2) * Math.min(1, s / 0.015)) : Math.max(0, 1 - (s - 0.03) / 0.018));
function sprayPos(k: (typeof SPRAY)[number], s: number): V3 | null {
  const t = s - k.s0;
  if (t < 0) return null;
  const rc = crownR(k.s0), hc = crownH(k.s0), taup = (1000 * k.d * k.d) / (18 * 1.81e-5) * 0.6;
  const decay = taup * (1 - Math.exp(-t / taup));
  const hor = rc + k.v0 * Math.cos(k.el) * decay, ver = hc + k.v0 * Math.sin(k.el) * decay - 0.5 * 9.81 * t * t;
  if (ver < 0) return null;
  return [IMPACT[0] + Math.cos(k.th) * hor, IMPACT[1] + ver, IMPACT[2] + Math.sin(k.th) * hor];
}
const Splash: React.FC<{ c: Ctx }> = ({ c }) => {
  const s = c.tau - T_IMPACT;
  const spray = useMemo(() => { const m = new THREE.InstancedMesh(UNIT_ICO, chaiShiny, SPRAY.length); m.frustumCulled = false; m.castShadow = true; return m; }, []);
  if (s < 0) return null;
  const rc = crownR(s), hc = crownH(s), tmp = new THREE.Matrix4();
  SPRAY.forEach((k, i) => {
    const q = sprayPos(k, s);
    tmp.compose(new THREE.Vector3(...(q ? R(c, q) : [0, -1e9, 0])), new THREE.Quaternion(), new THREE.Vector3().setScalar(q ? (k.d / 2) * c.S : 0));
    spray.setMatrixAt(i, tmp);
  });
  spray.instanceMatrix.needsUpdate = true;
  const base = R(c, IMPACT), jets = 26;
  return (
    <group>
      <primitive object={spray} />
      <group position={base}>
        {hc > 1e-5 && <>
          <mesh position={[0, (hc * c.S) / 2, 0]} scale={[rc * c.S, hc * c.S, rc * c.S]} material={chaiShiny}><cylinderGeometry args={[1.12, 0.88, 1, 44, 1, true]} /></mesh>
          <mesh position={[0, hc * c.S, 0]} rotation={[Math.PI / 2, 0, 0]} scale={rc * 1.12 * c.S} material={chaiShiny}><torusGeometry args={[1, 0.035, 6, 44]} /></mesh>
          {Array.from({ length: jets }, (_, j) => {
            const a = (j / jets) * Math.PI * 2 + random(`ja${j}`) * 0.1, L = hc * (0.25 + random(`jl${j}`) * 0.35) * smooth(0.002, 0.01, s);
            const x = Math.cos(a) * rc * 1.12, z = Math.sin(a) * rc * 1.12, out = 0.45;
            return (
              <group key={j} position={[x * c.S, hc * c.S, z * c.S]} rotation={[0, -a, 0]}>
                <mesh position={[Math.sin(out) * L * 0.5 * c.S, Math.cos(out) * L * 0.5 * c.S, 0]} rotation={[0, 0, -out]} scale={[2.2e-4 * c.S, L * c.S, 2.2e-4 * c.S]} material={chaiShiny} geometry={UNIT_CYL} />
                <mesh position={[Math.sin(out) * L * c.S, Math.cos(out) * L * c.S, 0]} scale={3.4e-4 * c.S} material={chaiShiny} geometry={UNIT_ICO} />
              </group>
            );
          })}
        </>}
        <mesh position={[0, 6e-6 * c.S, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={rc * 0.8 * c.S} material={dimpleMat}><circleGeometry args={[1, 32]} /></mesh>
        {[0, 1, 2].map((k) => {
          const rr = (0.004 + 0.32 * Math.max(0, s - k * 0.006)) ;
          return s > k * 0.006 && <mesh key={k} position={[0, 8e-6 * c.S, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={rr * c.S}><ringGeometry args={[0.97, 1, 48]} /><meshBasicMaterial color="#e2b47e" transparent opacity={0.45 * (1 - clamp01(s / 0.06))} depthWrite={false} /></mesh>;
        })}
      </group>
    </group>
  );
};

// the droplet that swallows Fred
const DStar: React.FC<{ c: Ctx; inside: number }> = ({ c, inside }) => {
  const q = dstarAt(c.tau);
  if (!q) return null;
  const r = DSTAR_R * c.S;
  return (
    <group position={R(c, q)}>
      <mesh scale={r} material={inside > 0.5 ? dropInMat : dropMat}><icosahedronGeometry args={[1, 3]} /></mesh>
      {inside < 0.5 && <mesh position={[r * 0.35, r * 0.45, r * 0.55]} scale={r * 0.09} material={glint} geometry={UNIT_ICO} />}
    </group>
  );
};
const dropInMat = new THREE.MeshStandardMaterial({ color: "#c58a4c", roughness: 0.1, emissive: "#6a3d18", emissiveIntensity: 0.8, transparent: true, opacity: 0.55, side: THREE.BackSide, depthWrite: false, flatShading: true });

// =====================================================================================
// INSIDE THE CHAI: milk-fat globules, tea specks, casein haze, light shafts
// =====================================================================================
const GLOB = Array.from({ length: 380 }, (_, i) => {
  let x = (random(`gx${i}`) - 0.5) * 2, y = (random(`gy${i}`) - 0.5) * 2, z = (random(`gz${i}`) - 0.5) * 2;
  const r = Math.hypot(x, y, z); if (r < 0.08) { x += 0.1; y += 0.08; }
  const d = Math.min(9e-6, Math.max(0.8e-6, 3e-6 * Math.exp((random(`gd${i}`) - 0.5) * 1.8)));
  return { o: [x * 95e-6, y * 95e-6, z * 95e-6] as V3, d, ph: random(`gp${i}`) * 9 };
});
const SPECK = Array.from({ length: 26 }, (_, i) => ({
  o: [(random(`kx${i}`) - 0.5) * 220e-6, (random(`ky${i}`) - 0.5) * 220e-6, (random(`kz${i}`) - 0.5) * 220e-6] as V3,
  s: (4 + Math.pow(random(`ks${i}`), 2) * 34) * 1e-6, col: ["#3e2a1c", "#5b4a22", "#6b7a3a", "#2c1d12"][i % 4], ph: random(`kp${i}`) * 9,
}));
const globMat = new THREE.MeshStandardMaterial({ color: "#f4e7c9", roughness: 0.3, emissive: "#6b4e2b", emissiveIntensity: 0.35, flatShading: true });
const globSkin = new THREE.MeshBasicMaterial({ color: "#fff5de", transparent: true, opacity: 0.22, depthWrite: false });
// casein micelles: lumpier (low-detail ico) and cooler white than the creamy fat globules
const hazeMat = new THREE.MeshStandardMaterial({ color: "#e9e6de", roughness: 0.7, emissive: "#4a4036", emissiveIntensity: 0.35, flatShading: true });
const LUMPY = new THREE.IcosahedronGeometry(1, 0);
const shaftMat = new THREE.MeshBasicMaterial({ color: "#ffd9a0", transparent: true, opacity: 0.06, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });

// NEAR fields: real number densities, wrapped in a box that travels with Fred (he random-walks out of any fixed cloud).
// chai ≈ 1/3 milk: fat ~1 % -> ~7e14 globules/m^3 (spacing ~11 µm); casein micelles ~3e19/m^3 (spacing ~0.3 µm).
const NEAR_GLOB = Array.from({ length: 48 }, (_, i) => ({
  o: [random(`ngx${i}`) * 40e-6, random(`ngy${i}`) * 40e-6, random(`ngz${i}`) * 40e-6] as V3,
  d: Math.min(7e-6, Math.max(1e-6, 3e-6 * Math.exp((random(`ngd${i}`) - 0.5) * 1.4))), ph: random(`ngp${i}`) * 9,
}));
const CASEIN = Array.from({ length: 700 }, (_, i) => ({
  o: [random(`cx${i}`) * 6e-6, random(`cy${i}`) * 6e-6, random(`cz${i}`) * 6e-6] as V3,
  d: (0.06 + random(`cd${i}`) * 0.12) * 1e-6, ph: random(`cp${i}`) * 20,
}));
/** wrap a native offset into a box of side B centred on Fred, returned in RENDER units */
const wrapR = (c: Ctx, anchor: V3, o: V3, B: number): V3 => {
  const w = (k: 0 | 1 | 2) => { const x = anchor[k] + o[k] - c.p[k]; return (((x % B) + B * 1.5) % B - B / 2) * c.S; };
  return [w(0), w(1), w(2)];
};

const ChaiOcean: React.FC<{ c: Ctx; anchor: V3; inside: number }> = ({ c, anchor, inside }) => {
  const { glob, skin, haze, nglob, nskin } = useMemo(() => {
    const mk = (m: THREE.Material, n: number, g: THREE.BufferGeometry = UNIT_ICO) => { const x = new THREE.InstancedMesh(g, m, n); x.frustumCulled = false; return x; };
    return { glob: mk(globMat, GLOB.length), skin: mk(globSkin, GLOB.length), haze: mk(hazeMat, CASEIN.length, LUMPY), nglob: mk(globMat, NEAR_GLOB.length), nskin: mk(globSkin, NEAR_GLOB.length) };
  }, []);
  const tmp = new THREE.Matrix4(), q0 = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  const L = 1.75 / c.S;                        // Fred's height, native
  const come = smooth(0.35, 1, inside);         // nothing pops in before the droplet wall has closed
  const farK = come * (1 - smooth(6e-6, 3e-6, L));   // big sparse cloud hands over to the near box
  GLOB.forEach((g, i) => {
    const amp = brownPerSec(g.d) * 0.6, t = c.tau;
    const o: V3 = [g.o[0] + Math.sin(t * 1.7 + g.ph) * amp, g.o[1] + Math.sin(t * 1.3 + g.ph * 2) * amp, g.o[2] + Math.cos(t * 1.9 + g.ph) * amp];
    const rp = wrapR(c, anchor, o, 190e-6);
    v.set(...rp); sc.setScalar((g.d / 2) * c.S * farK);
    tmp.compose(v, q0, sc); glob.setMatrixAt(i, tmp);
    sc.multiplyScalar(1.08); tmp.compose(v, q0, sc); skin.setMatrixAt(i, tmp);
  });
  const nearK = come * smooth(7e-6, 3.5e-6, L);
  NEAR_GLOB.forEach((g, i) => {
    const amp = brownPerSec(g.d) * 0.6, t = c.tau;
    const o: V3 = [g.o[0] + Math.sin(t * 1.1 + g.ph) * amp, g.o[1] + Math.sin(t * 0.9 + g.ph * 2) * amp, g.o[2] + Math.cos(t * 1.3 + g.ph) * amp];
    v.set(...wrapR(c, anchor, o, 40e-6)); sc.setScalar((g.d / 2) * c.S * nearK);
    tmp.compose(v, q0, sc); nglob.setMatrixAt(i, tmp);
    sc.multiplyScalar(1.08); tmp.compose(v, q0, sc); nskin.setMatrixAt(i, tmp);
  });
  // casein haze: tiny specks that grow into view as Fred approaches their size (they become Act 3's "giant raspberries")
  const hk = come * smooth(4e-6, 1.5e-6, L) * smooth(5e-9, 12e-9, L);   // gone by the time Fred is smaller than a protein
  CASEIN.forEach((h, i) => {
    const amp = brownPerSec(h.d) * 0.35, t = c.tau;
    const o: V3 = [h.o[0] + Math.sin(t * 2 + h.ph) * amp, h.o[1] + Math.sin(t * 1.6 + h.ph * 1.7) * amp, h.o[2] + Math.cos(t * 1.8 + h.ph) * amp];
    v.set(...wrapR(c, anchor, o, 6e-6)); sc.setScalar((h.d / 2) * c.S * hk);
    tmp.compose(v, q0, sc); haze.setMatrixAt(i, tmp);
  });
  for (const m of [glob, skin, haze, nglob, nskin]) m.instanceMatrix.needsUpdate = true;
  return (
    <group>
      <primitive object={glob} /><primitive object={skin} /><primitive object={haze} /><primitive object={nglob} /><primitive object={nskin} />
      {SPECK.map((k, i) => {
        const s = k.s * c.S * come;
        return (
          <group key={i} position={wrapR(c, anchor, k.o, 220e-6)} rotation={[k.ph + c.tau * 0.05, k.ph * 2, c.tau * 0.03]}>
            <mesh scale={[s, s * 0.08, s * 0.6]} material={flatMat(k.col)} geometry={UNIT_BOX} />
            <mesh position={[s * 0.3, 0, s * 0.2]} scale={[s * 0.5, s * 0.07, s * 0.4]} rotation={[0, 0.7, 0]} material={flatMat(k.col)} geometry={UNIT_BOX} />
          </group>
        );
      })}
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={`sh${i}`} position={[Math.cos(i * 1.9) * (9 + i * 3), 6, Math.sin(i * 1.9) * (9 + i * 3)]} rotation={[0.12 + Math.sin(c.vt * 0.2 + i) * 0.04, i, 0.18]} material={shaftMat}>
          <boxGeometry args={[0.8 + (i % 3) * 0.6, 60, 0.8 + (i % 2) * 0.5]} />
        </mesh>
      ))}
    </group>
  );
};

// =====================================================================================
// MODEL VIEW: water molecules (labelled, drawn thousands of times too big) racing around Fred, and bursts that hit
// him on each kick. The burst comes from the side OPPOSITE to where his (real, seeded) walk goes next.
// =====================================================================================
const MOLS = Array.from({ length: 150 }, (_, i) => {
  const v = new THREE.Vector3(random(`mvx${i}`) - 0.5, random(`mvy${i}`) - 0.5, random(`mvz${i}`) - 0.5).normalize().multiplyScalar(3.2 + random(`mvs${i}`) * 3.5);
  return { o: [random(`mox${i}`) * 9, random(`moy${i}`) * 9, random(`moz${i}`) * 9] as V3, v: [v.x, v.y, v.z] as V3, ax: [random(`ma${i}`), random(`mb${i}`), random(`mc${i}`)] as V3 };
});
const BURST = 9, MAX_BURSTS = 4, MOL_N = MOLS.length + BURST * MAX_BURSTS;
const oxyMat = new THREE.MeshStandardMaterial({ color: "#ff6b5a", emissive: "#a0261a", emissiveIntensity: 0.9, roughness: 0.3, flatShading: true });
const hydMat = new THREE.MeshStandardMaterial({ color: "#f4f8ff", emissive: "#8fa3c0", emissiveIntensity: 0.6, roughness: 0.3, flatShading: true });
const H_OFF = [new THREE.Vector3(0.75, 0.58, 0), new THREE.Vector3(-0.75, 0.58, 0)];   // 104.5° water shape
const CENTRE = new THREE.Vector3(0, 1.15, 0);
const WaterMolecules: React.FC<{ vt: number; tau: number }> = ({ vt, tau }) => {
  const { o, h } = useMemo(() => {
    const mk = (m: THREE.Material, n: number) => { const x = new THREE.InstancedMesh(UNIT_ICO, m, n); x.frustumCulled = false; return x; };
    return { o: mk(oxyMat, MOL_N), h: mk(hydMat, MOL_N * 2) };
  }, []);
  const kAll = smooth(158.4, 160.2, vt) * (1 - smooth(221, 226, vt));   // hands over to true-size water (Deep.tsx)
  const tmp = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3(), hp = new THREE.Vector3();
  let n = 0;
  const put = (pos: THREE.Vector3, rot: V3, s: number) => {
    e.set(rot[0], rot[1], rot[2]); q.setFromEuler(e);
    sc.setScalar(0.055 * s); tmp.compose(pos, q, sc); o.setMatrixAt(n, tmp);
    H_OFF.forEach((off, j) => { hp.copy(off).multiplyScalar(0.055 * 1.25 * s).applyQuaternion(q).add(pos); sc.setScalar(0.036 * s); tmp.compose(hp, q, sc); h.setMatrixAt(n * 2 + j, tmp); });
    n++;
  };
  MOLS.forEach((m, i) => {
    const w = (k: 0 | 1 | 2) => ((((m.o[k] + m.v[k] * tau) % 9) + 9) % 9) - 4.5;
    p.set(w(0), w(1), w(2)).add(CENTRE);
    const near = p.distanceTo(CENTRE) < 0.55 ? 0 : 1;            // never inside Fred's head
    put(p, [m.ax[0] * 6 + tau * 3, m.ax[1] * 6 + tau * 2, m.ax[2] * 6], kAll * near);
    void i;
  });
  const live = KICKS.filter((kk) => vt - kk.at > -0.28 && vt - kk.at < 0.4).slice(-MAX_BURSTS);
  live.forEach((kk, b) => {
    const age = vt - kk.at, from = new THREE.Vector3(-kk.dir[0], -kk.dir[1], -kk.dir[2]);
    for (let j = 0; j < BURST; j++) {
      const sp = new THREE.Vector3(random(`bx${kk.at}${j}`) - 0.5, random(`by${kk.at}${j}`) - 0.5, random(`bz${kk.at}${j}`) - 0.5).multiplyScalar(0.9);
      const hit = from.clone().multiplyScalar(0.42).add(sp.clone().multiplyScalar(0.35)).add(CENTRE);
      const start = from.clone().multiplyScalar(2.6).add(sp.clone().multiplyScalar(1.4)).add(CENTRE);
      const u = clamp01((age + 0.28) / 0.28);
      if (age < 0) p.copy(start).lerp(hit, u);
      else p.copy(hit).add(hit.clone().sub(CENTRE).normalize().add(sp).multiplyScalar(age * 4.5));
      put(p, [j + age * 9, j * 2, age * 5], kAll * (age < 0 ? 1 : 1 - age / 0.4));
    }
    void b;
  });
  for (; n < MOL_N; n++) { tmp.makeScale(0, 0, 0); o.setMatrixAt(n, tmp); h.setMatrixAt(n * 2, tmp); h.setMatrixAt(n * 2 + 1, tmp); }
  o.instanceMatrix.needsUpdate = true; h.instanceMatrix.needsUpdate = true;
  return <group><primitive object={o} /><primitive object={h} /></group>;
};

/** Everything Act 2 adds to the world. `anchor` = the droplet centre where Fred ends up (for the chai-ocean layout). */
export const MicroLayer: React.FC<{ vt: number; tau: number; p: V3; S: number; inside: number }> = ({ vt, tau, p, S, inside }) => {
  const c: Ctx = { vt, tau, p, S };
  const anchor = useMemo(() => dstarAt(T_ENGULF)!, []);
  return (
    <group>
      {inside < 0.999 && tau < T_IMPACT + 0.08 && <FloatingSugar c={c} />}
      {inside < 0.999 && tau < T_IMPACT + 0.08 && <HairAndMite c={c} />}
      {inside < 0.999 && tau > 114 && tau < T_ENGULF + 0.02 && <AirDust c={c} />}
      {inside < 0.999 && tau > DRIP.grow0 - 1 && tau < T_IMPACT + 0.001 && <Drip c={c} />}
      {inside < 0.999 && tau >= T_IMPACT && <Splash c={c} />}
      {tau >= T_IMPACT && vt < 149 && <DStar c={c} inside={inside} />}
      {inside > 0.001 && <ChaiOcean c={c} anchor={anchor} inside={inside} />}
      {vt > 158.3 && vt < 226.5 && <WaterMolecules vt={vt} tau={tau} />}
    </group>
  );
};
export const ACT2_PUDDLE_Y = (q: V3) => puddleH(q[0], q[2]);
