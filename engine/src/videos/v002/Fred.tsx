// Awkward Scale 02: Fred. First-person run, speed x2 every 4 s. Every effect is a continuous function of speed (see model.ts); nothing toggles at a threshold.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { StreetScene } from "../../pov/Worlds";
import { SkyDome } from "../../three/Props";
import { Model } from "../../three/Model";
import { Impact, impactScale, shakeOffset } from "../../three/Impact";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { MetricHud, HUD_FREE_TOP, PLAYER_SAFE_BOTTOM, type Metric } from "../../kit/Metrics";
import { Tag, Title } from "../../kit/Text";
import { SoundBed } from "../../kit/SoundBed";
import { Outro, OUTRO_SECONDS } from "../../kit/Outro";
import { C, FONT } from "../../theme";
import * as M from "./model";
import { clamp, lerp, smooth } from "./model";

// ---------- helpers ----------------------------------------------------------------------------------------------------------------------
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: string, b: string, k: number) => { const A = hex(a), B = hex(b); return "#" + A.map((x, i) => Math.round(lerp(x, B[i], clamp(k))).toString(16).padStart(2, "0")).join(""); };
const L10 = (x: number) => Math.log10(Math.max(1e-9, x));
/** All effect strengths, derived smoothly from the state. */
function fx(st: M.State) {
  const v = st.v, lv = L10(v);
  return {
    space: smooth((st.s - 13) / 6),                                  // sky -> ink, stars appear (s 13..19)
    heat: clamp((L10(st.T) - 2.65) / (10 - 2.65)),                   // log nose temperature, 0..1 (flare size/colour)
    trench: smooth((lv - 2.6) / 1.4),                                // scorched road (400 -> 10,000 m/s)
    streak: clamp((lv - 0.5) / 2),                                   // wind streak opacity
    streakLen: 0.3 + 30 * smooth((lv - 1) / 3),
    bob: clamp(v / 6) * (1 - smooth((v - 12) / 60)),
    fov: 70 + 26 * (1 - Math.exp(-v / 40)) + 6 * smooth((lv - 3) / 5) + 9 * Math.exp(-(((st.mach - 1) / 0.15) ** 2)),
    fogFar: 700,
    sceneryOn: st.s < 15.4,
    glare: smooth((st.beta - 0.3) / 0.7),
  };
}
const HEAT_STOPS: [number, number[]][] = [[0, [255, 176, 70]], [0.22, [255, 140, 40]], [0.5, [255, 80, 30]], [0.75, [255, 205, 170]], [1, [255, 225, 205]]];
function heatRGB(L: number) {
  for (let i = 1; i < HEAT_STOPS.length; i++) if (L <= HEAT_STOPS[i][0]) { const [a, ca] = HEAT_STOPS[i - 1], [b, cb] = HEAT_STOPS[i], k = (L - a) / (b - a); return ca.map((x, j) => Math.round(lerp(x, cb[j], k))); }
  return HEAT_STOPS[HEAT_STOPS.length - 1][1];
}

// ---------- 3D pieces ---------------------------------------------------------------------------------------------------------------------
/** Street ground that ENDS at the shoreline (shoreRel = Fred-relative z of the shore, negative while it is ahead): grass, sidewalks, road, lane dashes, quay wall. */
const Ground: React.FC<{ st: M.State; road: number; f: ReturnType<typeof fx>; shoreRel: number }> = ({ st, road, f, shoreRel }) => {
  const P = 6, ph = road % P, D = 6000, cz = shoreRel + D / 2;
  const dashes = Array.from({ length: 70 }, (_, k) => -(k * P) + ph).filter((z) => z > shoreRel + 1);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, cz]} receiveShadow><planeGeometry args={[6000, D]} /><meshStandardMaterial color="#3f9a3a" flatShading roughness={1} /></mesh>
      <mesh position={[3, 0.03, cz]} receiveShadow><boxGeometry args={[15.2, 0.02, D]} /><meshStandardMaterial color="#b9b4a8" roughness={1} /></mesh>
      <mesh position={[3, 0.05, cz]} receiveShadow><boxGeometry args={[11.6, 0.02, D]} /><meshStandardMaterial color="#5b6470" roughness={1} /></mesh>
      {st.v < 400 && dashes.map((z, k) => <mesh key={k} position={[3, 0.07, z]}><boxGeometry args={[0.18, 0.02, 3]} /><meshBasicMaterial color="#f4f4ea" transparent opacity={1 - smooth((st.s - 8) / 4)} fog={false} /></mesh>)}
      <mesh position={[0, -0.3, shoreRel + 0.8]}><boxGeometry args={[6000, 0.7, 1.6]} /><meshStandardMaterial color="#8c8f93" flatShading roughness={1} /></mesh>
    </>
  );
};

/** The dock Fred runs onto: planks, pilings, railings, lamps, benches, crates and two moored boats (flat primitives only). */
const Pier: React.FC<{ shoreRel: number }> = ({ shoreRel }) => {
  const L = M.PIER_L, wood = "#8a5a2b", dark = "#5a3a1a", posts = Array.from({ length: Math.floor(L / 8) + 1 }, (_, k) => k * 8), planks = Array.from({ length: Math.floor(L / 2.5) }, (_, k) => k * 2.5 + 1);
  return (
    <group position={[0, 0, shoreRel]}>
      <mesh position={[3, -0.12, -L / 2]} receiveShadow><boxGeometry args={[12, 0.3, L]} /><meshStandardMaterial color={wood} flatShading roughness={1} /></mesh>
      {planks.map((z) => <mesh key={z} position={[3, 0.04, -z]}><boxGeometry args={[12, 0.02, 0.12]} /><meshStandardMaterial color={dark} flatShading roughness={1} /></mesh>)}
      {posts.flatMap((k) => [-3, 9].map((x) => (
        <group key={`${k}${x}`}>
          <mesh position={[x, 0.55, -k]} castShadow><boxGeometry args={[0.35, 1.1, 0.35]} /><meshStandardMaterial color={dark} flatShading roughness={1} /></mesh>
          <mesh position={[x, -1.6, -k]}><boxGeometry args={[0.5, 3.2, 0.5]} /><meshStandardMaterial color={dark} flatShading roughness={1} /></mesh>
        </group>)))}
      {[-3, 9].map((x) => <mesh key={x} position={[x, 0.95, -L / 2]}><boxGeometry args={[0.14, 0.14, L]} /><meshStandardMaterial color={wood} flatShading roughness={1} /></mesh>)}
      {[20, 55, 90].flatMap((k, n) => [<Model key={`l${k}`} name="lamp" position={[-2.4, 0.04, -k]} />, <Model key={`m${k}`} name="lamp2" position={[8.4, 0.04, -k - 12]} yaw={Math.PI} />, n % 2 ? <Model key={`b${k}`} name="bench" position={[-2.2, 0.04, -k - 8]} yaw={Math.PI / 2} /> : <Model key={`t${k}`} name="trashcan" position={[8.2, 0.04, -k - 4]} />])}
      {[[0, 15], [5.5, 38], [1, 62], [6, 84]].map(([x, k], n) => <mesh key={n} position={[x, 0.45, -k]} castShadow><boxGeometry args={[1.1, 0.9, 1.1]} /><meshStandardMaterial color={n % 2 ? "#c9873a" : "#7a5a3a"} flatShading roughness={1} /></mesh>)}
      {[[-8.5, 30, "#e0483f"], [13.5, 70, "#3b7fd4"]].map(([x, k, c]) => (
        <group key={String(k)} position={[x as number, -0.55, -(k as number)]}>
          <mesh castShadow><boxGeometry args={[3, 0.9, 9]} /><meshStandardMaterial color="#f4f4ea" flatShading roughness={1} /></mesh>
          <mesh position={[0, 0.65, 0.6]}><boxGeometry args={[2.2, 0.9, 3.2]} /><meshStandardMaterial color={c as string} flatShading roughness={1} /></mesh>
        </group>))}
    </group>
  );
};

const wrap = (p: number, road: number, LEN: number) => (((p + road) % LEN) + LEN) % LEN - LEN * 0.8;
/** The lake world: animated faceted water around Fred, far islands and a distant downtown streaming past (instanced, cheap), foam wake, spray, Mach wake angle, boom wall. */
const Lake: React.FC<{ st: M.State; road: number; t: number; f: ReturnType<typeof fx>; shoreRel: number }> = ({ st, road, t, f, shoreRel }) => {
  const LENW = 15000, NI = 16, NC = 4, NH = NI * 3, NT = NI * 7, NB = NC * 12, NS = 200;
  const water = useMemo(() => { const g = new THREE.PlaneGeometry(700, 700, 70, 70); g.rotateX(-Math.PI / 2); return g; }, []);
  const hills = useRef<THREE.InstancedMesh>(null!), sand = useRef<THREE.InstancedMesh>(null!), trees = useRef<THREE.InstancedMesh>(null!), towers = useRef<THREE.InstancedMesh>(null!), spray = useRef<THREE.InstancedMesh>(null!);
  const o = useMemo(() => new THREE.Object3D(), []), col = useMemo(() => new THREE.Color(), []);
  const Mc = st.mach, v = st.v, amp = 0.3 * (1 - smooth(v / 150)), alpha = Mc < 1 ? 0.34 : Math.min(0.34, Math.asin(1 / Mc));
  const hMax = Math.min(20, 0.4 * Math.sqrt(Math.max(0, v - 6)));
  const k = t - M.T_BOOM, kk = clamp(k / 3.2), wallOn = k > -0.1 && k < 3.2;
  const waterCol = mix("#2f86d6", "#091428", f.space);
  useLayoutEffect(() => {
    const pos = water.attributes.position;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), zw = pos.getZ(i) - road; pos.setY(i, amp * (Math.sin(x * 0.09 + zw * 0.05 + t * 0.9) + 0.7 * Math.sin(x * 0.05 - zw * 0.11 + 1.3 + t * 0.6))); }
    pos.needsUpdate = true;
    for (let j = 0; j < NI; j++) {
      const side = j % 2 ? 1 : -1, x = side * (450 + random(`ix${j}`) * 1500), z = wrap((j / NI) * LENW + random(`iz${j}`) * 500, road, LENW), R = 220 + random(`ir${j}`) * 400, H = R * (0.3 + random(`ih${j}`) * 0.3);
      const vis = z + R * 1.3 < shoreRel - 30 ? 1 : 0;
      for (let h = 0; h < 3; h++) {
        const sc = h ? 0.55 : 1, ox = h ? (h === 1 ? 0.7 : -0.6) * R : 0, oz = h ? (h === 1 ? -0.4 : 0.5) * R : 0;
        o.position.set(x + ox, H * sc * 0.5, z + oz); o.scale.set(R * sc * vis, H * sc * vis, R * sc * vis); o.rotation.set(0, j + h, 0); o.updateMatrix();
        hills.current.setMatrixAt(j * 3 + h, o.matrix); hills.current.setColorAt(j * 3 + h, col.set(["#4aa84a", "#3f8f3a", "#58b04a"][(j + h) % 3]));
      }
      o.position.set(x, 1.5, z); o.scale.set(R * 1.15 * vis, 3 * vis, R * 1.15 * vis); o.rotation.set(0, 0, 0); o.updateMatrix(); sand.current.setMatrixAt(j, o.matrix); sand.current.setColorAt(j, col.set("#e0c98a"));
      for (let q = 0; q < 7; q++) {
        const a = (q / 7) * 6.283 + j, r = R * (0.45 + random(`tr${j}${q}`) * 0.4), th = R * 0.2;
        o.position.set(x + Math.cos(a) * r, th / 2 + 2, z + Math.sin(a) * r); o.scale.set(th * 0.4 * vis, th * vis, th * 0.4 * vis); o.updateMatrix();
        trees.current.setMatrixAt(j * 7 + q, o.matrix); trees.current.setColorAt(j * 7 + q, col.set("#2f7d34"));
      }
    }
    for (let c = 0; c < NC; c++) {
      const side = c % 2 ? 1 : -1, x0 = side * (2200 + random(`cx${c}`) * 1000), z0 = (c / NC) * LENW + random(`cz${c}`) * 700;
      for (let b = 0; b < 12; b++) {
        const w = 60 + random(`cw${c}${b}`) * 80, h = 200 + random(`ch${c}${b}`) ** 1.5 * 600;
        o.position.set(x0 + (random(`cbx${c}${b}`) - 0.5) * 500, h / 2, wrap(z0 + (random(`cbz${c}${b}`) - 0.5) * 500, road, LENW)); o.scale.set(w * (o.position.z + 150 < shoreRel - 30 ? 1 : 0), h, w * 1.1); o.rotation.set(0, 0, 0); o.updateMatrix();
        towers.current.setMatrixAt(c * 12 + b, o.matrix); towers.current.setColorAt(c * 12 + b, col.set(["#8fa8c8", "#a9b8cc", "#7f93b0", "#c2ccd8"][(b + c) % 4]));
      }
    }
    for (const m of [hills, sand, trees, towers]) { m.current.instanceMatrix.needsUpdate = true; if (m.current.instanceColor) m.current.instanceColor.needsUpdate = true; }
    if (spray.current) {
      for (let i = 0; i < NS; i++) {
        const side = (i % 3) - 1, zb = ((((random(`sp${i}`) * 600 + road) % 600) + 600) % 600) + 2, hh = hMax * (0.3 + random(`sh${i}`) * 0.9) * (1 - zb / 650);
        o.position.set(side * zb * Math.tan(alpha) + (random(`sj${i}`) - 0.5) * (1 + zb * 0.02), hh / 2 - 0.35, zb); o.scale.set(0.5 + hh * 0.05, Math.max(0.01, hh), 0.5 + hh * 0.05); o.rotation.set(0, i, 0); o.updateMatrix(); spray.current.setMatrixAt(i, o.matrix);
      }
      spray.current.instanceMatrix.needsUpdate = true;
    }
  });
  const trailW = 0.5 + 1.2 * clamp((L10(v) - 1) / 3), armL = 600;
  return (
    <>
      <mesh geometry={water} position={[0, -0.45, 0]}><meshStandardMaterial color={waterCol} flatShading roughness={0.35} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}><planeGeometry args={[60000, 60000]} /><meshStandardMaterial color={waterCol} roughness={0.5} /></mesh>
      <instancedMesh ref={hills} args={[undefined, undefined, NH]} frustumCulled={false}><coneGeometry args={[1, 1, 7]} /><meshStandardMaterial flatShading roughness={1} /></instancedMesh>
      <instancedMesh ref={sand} args={[undefined, undefined, NI]} frustumCulled={false}><cylinderGeometry args={[1, 1, 1, 9]} /><meshStandardMaterial flatShading roughness={1} /></instancedMesh>
      <instancedMesh ref={trees} args={[undefined, undefined, NT]} frustumCulled={false}><coneGeometry args={[1, 1, 6]} /><meshStandardMaterial flatShading roughness={1} /></instancedMesh>
      <instancedMesh ref={towers} args={[undefined, undefined, NB]} frustumCulled={false}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial flatShading roughness={0.8} emissive="#1a2740" emissiveIntensity={0.4} /></instancedMesh>
      {hMax > 0.15 && <instancedMesh ref={spray} args={[undefined, undefined, NS]} frustumCulled={false}><boxGeometry args={[1, 1, 1]} /><meshBasicMaterial color="#f4fbff" transparent opacity={0.85} toneMapped={false} fog={false} /></instancedMesh>}
      {v > 5 && (
        <>
          <mesh position={[0, -0.35, armL / 2]}><boxGeometry args={[trailW, 0.05, armL]} /><meshBasicMaterial color="#f4fbff" transparent opacity={0.9} toneMapped={false} fog={false} /></mesh>
          {[-1, 1].map((sd) => <mesh key={sd} position={[sd * Math.sin(alpha) * armL / 2, -0.35, Math.cos(alpha) * armL / 2]} rotation={[0, sd * alpha, 0]}><boxGeometry args={[0.6 + 0.8 * clamp((L10(v) - 1) / 3), 0.05, armL]} /><meshBasicMaterial color="#e8f6ff" transparent opacity={0.55} toneMapped={false} fog={false} /></mesh>)}
        </>
      )}
      {wallOn && (
        <>
          <mesh position={[0, 6, -6 + 40 * kk]}><cylinderGeometry args={[3 + 30 * kk, 3 + 30 * kk, 14, 20, 1, true]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.5 * (1 - kk) ** 1.5} side={THREE.DoubleSide} depthWrite={false} fog={false} toneMapped={false} /></mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.25, 0]}><ringGeometry args={[Math.max(0.1, 2 + 60 * kk - 2.5), 2 + 60 * kk, 40]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.85 * (1 - kk)} side={THREE.DoubleSide} depthWrite={false} fog={false} toneMapped={false} /></mesh>
        </>
      )}
      <mesh position={[0, -0.3, -450]}><boxGeometry args={[0.25 + 0.4 * f.space, 0.04, 900]} /><meshBasicMaterial color={mix("#7fe9ff", "#ffffff", f.heat)} transparent opacity={0.9 * f.space} fog={false} toneMapped={false} /></mesh>
    </>
  );
};

/** Compression rings ahead below Mach 1 (they pile up as M -> 1), then the condensation cone behind the nose (half angle asin(1/M)), narrowing every frame. */
const Shock: React.FC<{ st: M.State; f: ReturnType<typeof fx> }> = ({ st, f }) => {
  const Mc = st.mach;
  const ringOp = 0.5 * smooth((Mc - 0.35) / 0.6) ** 2 * (1 - smooth((Mc - 1.0) / 0.1));
  const coneK = smooth((Mc - 0.99) / 0.05) * (1 - smooth((st.v - 40000) / 200000));
  const col = mix("#ffffff", mix("#ffb060", "#cfe6ff", f.heat), f.heat * 0.8);
  const H = 90, ang = Mc > 1 ? Math.asin(1 / Mc) : Math.PI / 2, rad = Math.min(220, H * Math.tan(Math.min(ang, 1.5)));
  return (
    <>
      {ringOp > 0.01 && Array.from({ length: 9 }, (_, n) => { const z = -(2 + (n + 1) * 14 * (1 - Math.min(Mc, 1))), r = 5 + 1.3 * n; return <mesh key={n} position={[0, 1.3, z]}><ringGeometry args={[r * 0.96, r, 36]} /><meshBasicMaterial color={col} transparent opacity={ringOp * (1 - n / 11)} side={THREE.DoubleSide} depthWrite={false} fog={false} toneMapped={false} /></mesh>; })}
      {coneK > 0.01 && (
        <group position={[0, 1.3, lerp(-7, 0.6, smooth((Mc - 1) / 0.6)) + H / 2]} rotation={[-Math.PI / 2, 0, 0]} scale={[rad, H, rad]}>
          <mesh><coneGeometry args={[1, 1, 14, 1, true]} /><meshBasicMaterial color={col} transparent opacity={0.3 * coneK} side={THREE.DoubleSide} depthWrite={false} fog={false} toneMapped={false} /></mesh>
          <mesh><coneGeometry args={[1, 1, 14, 1, true]} /><meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.6 * coneK} depthWrite={false} fog={false} toneMapped={false} /></mesh>
          <mesh scale={[0.55, 1, 0.55]}><coneGeometry args={[1, 1, 14, 1, true]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.4 * coneK} side={THREE.DoubleSide} depthWrite={false} fog={false} toneMapped={false} /></mesh>
        </group>
      )}
    </>
  );
};

/** Wind / warp streaks flowing toward the camera. Opacity and length grow smoothly with log speed; flow speed saturates so they never alias. */
const Streaks: React.FC<{ st: M.State; t: number; f: ReturnType<typeof fx> }> = ({ st, t, f }) => {
  const N = 260, ref = useRef<THREE.InstancedMesh>(null!), d = useMemo(() => new THREE.Object3D(), []), span = 120, flow = M.flowAt(t);
  const op = f.streak * 0.75 * (1 - 0.75 * f.space), tight = 1 / Math.sqrt(st.gamma);
  useLayoutEffect(() => {
    if (!ref.current) return;
    for (let i = 0; i < N; i++) {
      const a = random(`fa${i}`) * Math.PI * 2, r = (1.8 + random(`fr${i}`) ** 0.7 * 14) * tight, u = (random(`fu${i}`) + flow / span) % 1;
      d.position.set(Math.cos(a) * r, 1.4 + Math.sin(a) * r * 0.6, -span * (1 - u)); d.scale.set(1, 1, f.streakLen * (0.5 + random(`fl${i}`))); d.updateMatrix(); ref.current.setMatrixAt(i, d.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  });
  if (op <= 0.01) return null;
  return <instancedMesh ref={ref} args={[undefined, undefined, N]} frustumCulled={false}><boxGeometry args={[0.03, 0.03, 1]} /><meshBasicMaterial color={mix("#ffffff", "#bfe3ff", f.space)} transparent opacity={op} depthWrite={false} toneMapped={false} fog={false} /></instancedMesh>;
};

const STARS = 2600;
const STAR_DIRS = Array.from({ length: STARS }, (_, i) => { const z = random(`sz${i}`) * 2 - 1, a = random(`sa${i}`) * Math.PI * 2, r = Math.sqrt(1 - z * z); return [r * Math.cos(a), r * Math.sin(a), z, random(`sb${i}`)] as const; });
/** Stars with exact relativistic aberration (cos t' = (cos t + b)/(1 + b cos t)) and Doppler/beaming (D = gamma (1 + b cos t)): they bunch ahead and shift colour continuously from b = 0. */
const Stars: React.FC<{ st: M.State; f: ReturnType<typeof fx> }> = ({ st, f }) => {
  const ref = useRef<THREE.InstancedMesh>(null!), o = useMemo(() => new THREE.Object3D(), []), col = useMemo(() => new THREE.Color(), []);
  const b = st.beta, g = st.gamma, R = 600;
  useLayoutEffect(() => {
    if (!ref.current) return;
    for (let i = 0; i < STARS; i++) {
      const [dx, dy, dz, rnd] = STAR_DIRS[i], cosT = -dz, sinT = Math.sqrt(Math.max(1e-9, 1 - cosT * cosT));
      const cosP = (cosT + b) / (1 + b * cosT), sinP = Math.sqrt(Math.max(0, 1 - cosP * cosP)), D = g * (1 + b * cosT);
      o.position.set((dx / sinT) * sinP * R, (dy / sinT) * sinP * R, -cosP * R);
      const sc = 2.4 * (0.55 + 0.45 * Math.min(D, 8) ** 0.4) * (0.6 + rnd * 0.9); o.scale.setScalar(sc); o.updateMatrix(); ref.current.setMatrixAt(i, o.matrix);
      const x = clamp(Math.log2(D) / 3, -1, 1), base = mix("#dfe9ff", rnd > 0.7 ? "#ffd9a8" : "#cfe0ff", 0.6);
      const tint = x < 0 ? mix(base, "#ff4a2a", -x) : x < 0.6 ? mix(base, "#7fb0ff", x / 0.6) : mix("#7fb0ff", "#efe6ff", (x - 0.6) / 0.4);
      col.set(tint).multiplyScalar(clamp(D, 0.25, 4) ** 0.8); ref.current.setColorAt(i, col);
    }
    ref.current.instanceMatrix.needsUpdate = true; if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  });
  if (f.space < 0.01) return null;
  const ang = 0.55 / Math.sqrt(g), gl = f.glare;
  return (
    <>
      <instancedMesh ref={ref} args={[undefined, undefined, STARS]} frustumCulled={false}><octahedronGeometry args={[1, 0]} /><meshBasicMaterial transparent opacity={f.space} toneMapped={false} fog={false} depthWrite={false} /></instancedMesh>
      {gl > 0.02 && (
        <group position={[0, 1.6, -300]}>
          <mesh><circleGeometry args={[300 * Math.tan(ang), 40]} /><meshBasicMaterial color="#9fc4ff" transparent opacity={0.35 * gl} fog={false} depthWrite={false} toneMapped={false} /></mesh>
          <mesh position={[0, 0, 0.5]}><circleGeometry args={[300 * Math.tan(ang) * 0.35, 40]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.8 * gl} fog={false} depthWrite={false} toneMapped={false} /></mesh>
        </group>
      )}
    </>
  );
};

// ---------- overlays + HUD ------------------------------------------------------------------------------------------------------------------
const Overlays: React.FC<{ st: M.State; f: ReturnType<typeof fx>; t: number }> = ({ st, f, t }) => {
  const frame = useCurrentFrame(), flick = 1 + (random(`fl${frame}`) - 0.5) * 0.08 * f.heat;
  const [r, g, b] = heatRGB(f.heat), a = clamp(f.heat * 1.5) * 0.92 * flick, inner = lerp(78, 18, f.heat ** 0.8);
  const edge = clamp((st.v - 25) / 120) * 0.5 * (1 - f.space * 0.5);
  const boom = 0.6 * Math.exp(-(((st.mach - 1) / 0.03) ** 2));
  const dark = t < 1 ? 1 : t < 3 ? 1 - smooth((t - 1) / 2) : 0, white = t >= M.T_STREET ? Math.exp(-(t - M.T_STREET) * 9) : 0;
  const redBack = smooth((st.beta - 0.5) / 0.5) * 0.35;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {edge > 0.02 && <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at center, rgba(255,255,255,0) 55%, rgba(255,255,255,${edge * 0.35}) 100%)` }} />}
      {redBack > 0.01 && <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at center, rgba(255,40,20,0) 55%, rgba(120,10,10,${redBack}) 100%)` }} />}
      {a > 0.01 && <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at center, rgba(${r},${g},${b},0) ${inner}%, rgba(${r},${g},${b},${a * 0.7}) ${lerp(95, 70, f.heat)}%, rgba(${Math.min(255, r + 40)},${Math.min(255, g + 60)},${Math.min(255, b + 60)},${a}) 100%)` }} />}
      {f.glare > 0.02 && <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at center, rgba(190,215,255,${0.5 * f.glare}) 0%, rgba(150,190,255,${0.18 * f.glare}) ${lerp(30, 14, f.glare)}%, rgba(150,190,255,0) ${lerp(60, 30, f.glare)}%)` }} />}
      {boom > 0.01 && <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: boom }} />}
      {white > 0.01 && <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: white }} />}
      {dark > 0.01 && <div style={{ position: "absolute", inset: 0, background: "#000", opacity: dark }} />}
    </div>
  );
};

const T_TEMP0 = M.timeWhere((s) => s.mach >= 0.4), T_REL0 = M.timeWhere((s) => s.beta >= 0.01), T_G0 = M.timeWhere((s) => s.beta >= 0.5);
const S = M.stateAt;
const runMetrics: Metric[] = [
  { id: "speed", label: "SPEED", value: (t) => M.fmtSpeed(S(t).v) },
  { id: "vs", label: "VS SOUND / LIGHT", value: (t) => M.fmtVs(S(t)) },
  { id: "step", label: "DOUBLINGS", value: (t) => `${Math.max(0, Math.floor(S(t).s) + 1)}`, from: M.T_RUN0 - 4 },
  { id: "ke", label: "KINETIC ENERGY", value: (t) => M.fmtEnergy(S(t).ke), from: M.T_RUN0 },
  { id: "temp", label: "NOSE AIR TEMP (EST.)", value: (t) => (S(t).T < 1e10 ? M.fmtTemp(S(t).T) : "NUCLEAR"), from: T_TEMP0, hot: (t) => S(t).T > 2000 },
  { id: "dist", label: "DISTANCE RUN", value: (t) => M.fmtDist(S(t).dist), from: M.T_RUN0 },
  { id: "fred", label: "FRED'S CLOCK", value: (t) => M.fmtClock(S(t).fred), from: T_REL0 },
  { id: "earth", label: "EARTH'S CLOCK", value: (t) => M.fmtClock(S(t).earth), from: T_REL0 },
  { id: "gamma", label: "TIME DILATION ×", value: (t) => S(t).gamma.toFixed(S(t).gamma < 10 ? 2 : 1), from: T_G0 },
];
const coldMetrics: Metric[] = runMetrics.map((m) => ({ ...m, from: undefined })).filter((m) => ["speed", "vs", "fred", "earth", "gamma", "ke", "temp", "dist"].includes(m.id));

const sw = (id: string, word: string, n = 1) => { try { return M.W(id, word, n); } catch { return M.L(id).start; } };
const TAGS: { text: string; sub?: string; at: number; until: number; tone?: "cyan" | "pink" | "danger" }[] = [
  { text: "RULE 1 · SPEED ×2 EVERY 4 s", at: sw("L005", "rule"), until: M.L("L006").start },
  { text: "RULE 2 · CAN'T BE HURT, CAN'T STOP", at: sw("L006", "rule"), until: M.L("L007").start, tone: "pink" },
  { text: "RULE 3 · REAL PHYSICS", at: sw("L007", "rule"), until: M.L("L008").end },
  { text: "FASTER THAN USAIN BOLT", sub: "12.4 m/s peak", at: sw("L010", "faster"), until: sw("L010", "faster") + 5 },
  { text: "A CHEETAH", sub: "32 m/s top speed", at: sw("L011", "cheetah's"), until: sw("L011", "cheetah's") + 4.5 },
  { text: "SPEED OF SOUND", sub: "340 m/s", at: M.T_BOOM - 1.5, until: M.T_BOOM + 6, tone: "pink" },
  { text: "HOTTER THAN THE SUN'S SURFACE", sub: "5,772 K", at: sw("L023", "hotter"), until: sw("L023", "hotter") + 5, tone: "danger" },
  { text: "ORBITAL SPEED", sub: "7.9 km/s", at: sw("L024", "orbital"), until: sw("L024", "orbital") + 5 },
  { text: "ESCAPE VELOCITY", sub: "11.2 km/s", at: sw("L025", "escape"), until: sw("L025", "escape") + 5 },
  { text: "HIROSHIMA BOMB", sub: "≈ 15 kt TNT", at: sw("L027", "hiroshima"), until: sw("L027", "hiroshima") + 4.5 },
  { text: "TSAR BOMBA ×3.6", sub: "50 Mt each", at: sw("L033", "tsar"), until: sw("L033", "tsar") + 5, tone: "danger" },
  { text: "RULE 4 · HALVE THE GAP TO LIGHT", at: sw("L035", "eighty-nine") + 2, until: M.L("L038").end, tone: "danger" },
  { text: "1 SECOND = 71 SECONDS", sub: "Fred vs everyone else", at: sw("L039", "seventy-one"), until: M.L("L039").end + 2 },
  { text: "GREEN → X-RAY", sub: "550 nm → 3.9 nm", at: sw("L040", "x-ray"), until: sw("L040", "x-ray") + 5 },
  { text: "BIG BANG AFTERGLOW", sub: "2.7 K → 385 K", at: sw("L040", "bang"), until: sw("L040", "bang") + 5 },
  { text: "≈ 1,300 Mt PER METRE OF AIR", sub: "rough estimate", at: sw("L044", "thirteen"), until: M.L("L044").end, tone: "danger" },
  { text: "105 Gt TNT", sub: "≈ 2,100 TSAR BOMBAS", at: sw("L045", "hundred"), until: M.L("L045").end + 1, tone: "danger" },
  { text: "AROUND THE EARTH", sub: "0.13 s", at: sw("L046", "around"), until: sw("L046", "around") + 2.5 },
  { text: "THE MOON", sub: "1.3 s", at: sw("L046", "moon"), until: sw("L046", "moon") + 2.5 },
  { text: "THE SUN", sub: "8.3 min", at: sw("L046", "sun"), until: sw("L046", "sun") + 3 },
  { text: "PROXIMA CENTAURI", sub: "4.2 years for Earth · 22 days for Fred", at: sw("L047", "proxima"), until: M.L("L047").end + 1 },
  { text: "1.6 AU · PAST MARS ORBIT", sub: "Earth-frame distance", at: sw("L049", "astronomical"), until: M.L("L049").end + 1 },
];

// ---------- camera -------------------------------------------------------------------------------------------------------------------------
const LOOKS: [number, number, number][] = [[M.T_STREET, 0, 0], [M.L("L004").start + 0.5, 0, 0], [M.L("L005").start + 1, -1.0, 0.03], [M.L("L006").start, -1.0, 0.03], [M.L("L006").start + 3, 0.9, 0.05], [M.L("L007").start + 1, 0.1, -0.1], [M.L("L007").start + 4, 0.1, -0.5], [M.L("L007").end, 0.05, -0.05], [M.L("L008").start, 0, 0],
  // look over the shoulder: the Mach cone behind him (L019) and the line of craters (L022)
  [M.L("L019").start + 0.5, 0, 0], [M.L("L019").start + 2.5, 2.9, 0.02], [M.L("L019").end - 1.5, 2.9, 0.02], [M.L("L019").end - 0.2, 0, 0],
  [M.L("L022").start + 0.5, 0, 0], [M.L("L022").start + 2.2, 2.9, -0.03], [M.L("L022").end - 1.8, 2.9, -0.03], [M.L("L022").end - 0.2, 0, 0]];
function look(t: number): [number, number] {
  if (t <= LOOKS[0][0]) return [0, 0];
  for (let i = 1; i < LOOKS.length; i++) if (t <= LOOKS[i][0]) { const [t0, y0, p0] = LOOKS[i - 1], [t1, y1, p1] = LOOKS[i], u = smooth((t - t0) / (t1 - t0)); return [lerp(y0, y1, u), lerp(p0, p1, u)]; }
  return [0, 0];
}

const World: React.FC<{ st: M.State; t: number }> = ({ st, t }) => {
  const f = fx(st), road = M.roadAt(t), top = mix("#3f8fe0", "#02040a", f.space), hor = mix("#d9efff", "#070d1c", f.space);
  const [ly, lp] = look(t), shoreRel = road - M.SHORE, onLand = st.s < 5 && t >= M.T_STREET - 0.1;   // street scenery stays until Fred is well out on the water
  // fog: 700 m on the street (the dock and the water beyond it are visible from the start), widens to 7 km over the lake, then thickens with speed (haze, then space)
  const shrink = Math.exp(-Math.log(7000 / 60) * smooth((st.s - 8) / 7.4));
  const fogFar = (t < M.T_SWAP ? 700 : lerp(700, 7000, smooth((t - M.T_SWAP) / 6))) * shrink;
  // footfall splashes + camera shake, all from E = 1/2 m v^2 per footfall (Impact scales rings, debris and crater by energy)
  const near = M.FOOTS.filter((p) => p.t <= t && p.E > 3e4 && t - p.t < 8 && road - p.road < 170).slice(-7);
  let sx = 0, sy = 0, sz = 0;
  for (const p of M.FOOTS) { const k = t - p.t; if (k >= 0 && k < 0.4 && p.E > 5e3) { const so = shakeOffset(k, Math.min(0.16, 0.02 * impactScale(p.E)), 0.4); sx += so[0]; sy += so[1]; sz += so[2]; } }
  const bs = 0.09 * Math.exp(-(((st.mach - 1.05) / 0.25) ** 2)), fr = Math.round(t * 30);  // continuous rumble around the sound barrier
  sx += (random(`bx${fr}`) - 0.5) * 2 * bs; sy += (random(`by${fr}`) - 0.5) * 2 * bs;
  const run = f.bob, ph = road * 2.25, bobY = Math.abs(Math.sin(ph)) * 0.07 * run, bobX = Math.sin(ph) * 0.035 * run;
  const yaw = ly, pitch = -0.02 + lp, eye: [number, number, number] = [bobX + sx, 1.6 + bobY + sy, sz];
  const look3: [number, number, number] = [eye[0] + Math.sin(yaw) * Math.cos(pitch) * 10, eye[1] + Math.sin(pitch) * 10, eye[2] - Math.cos(yaw) * Math.cos(pitch) * 10];
  return (
    <>
      <FrameKick />
      <PerspectiveCamera makeDefault fov={f.fov} near={0.08} far={80000} position={eye} onUpdate={(c) => { c.lookAt(...look3); c.rotateZ(Math.sin(ph) * 0.012 * run); }} />
      <color attach="background" args={[hor]} />
      <fog attach="fog" args={[hor, fogFar * 0.1, fogFar]} />
      <SkyDome top={top} horizon={hor} radius={50000} />
      <ambientLight intensity={0.35 + 0.35 * (1 - f.space)} />
      {!onLand && <><hemisphereLight args={["#bfe0ff", "#2a5a8a", 1.1 * (1 - f.space)]} /><directionalLight position={[-40, 60, 30]} intensity={1.6 * (1 - f.space)} /></>}
      {f.space > 0.5 && <hemisphereLight args={["#8fb0ff", "#201008", 0.5 * f.space]} />}
      {onLand && <group position={[0, 0, road]}><StreetScene focus={[0, 0.45, -road]} alt={0} fog={[hor, fogFar * 0.1, fogFar]} sky={{ top, horizon: hor }} endAt={M.SHORE} /></group>}
      {onLand && <Ground st={st} road={road} f={f} shoreRel={shoreRel} />}
      {onLand && <Pier shoreRel={shoreRel} />}
      <Lake st={st} road={road} t={t} f={f} shoreRel={shoreRel} />
      {near.map((p) => p.road < M.SHORE
        ? <Impact key={p.i} origin={[p.i % 2 ? 0.45 : -0.45, 0.06, road - p.road]} k={t - p.t} energyJ={p.E} color="#5b6470" life={1.6} />
        : p.road < M.SHORE + M.PIER_L
          ? <Impact key={p.i} origin={[p.i % 2 ? 0.45 : -0.45, 0.06, road - p.road]} k={t - p.t} energyJ={p.E} color="#8a5a2b" life={1.6} />
          : <Impact key={p.i} origin={[p.i % 2 ? 0.45 : -0.45, -0.4, road - p.road]} k={t - p.t} energyJ={p.E} color="#cfe8ff" persist={false} life={1.8} />)}
      <Shock st={st} f={f} />
      <Streaks st={st} t={t} f={f} />
      <Stars st={st} f={f} />
      <PostFX strength={0.25 + 0.5 * f.glare} threshold={0.92 - 0.2 * f.glare} radius={0.45} />
    </>
  );
};

// ---------- audio --------------------------------------------------------------------------------------------------------------------------
const bump = (t: number, a: number, b: number, c: number, d: number) => smooth((t - a) / (b - a)) * (1 - smooth((t - c) / (d - c)));
const Audios: React.FC<{ fps: number }> = ({ fps }) => {
  const Tt = (f: number) => f / fps;
  const spK = (t: number) => M.speedAt(t);
  const music = [
    { src: "music/v2_calm.mp3", from: 0, to: M.L("L015").end + 6, fade: 4, vol: 1 },
    { src: "music/v2_tension.mp3", from: M.L("L013").start, to: M.L("L034").end + 3, fade: 6, vol: 1.1 },
    { src: "music/v2_cosmic.mp3", from: M.L("L033").start, to: M.OUTRO_AT + 3, fade: 6, vol: 1.1 },
  ];
  const speaking = (t: number) => M.LINES.some((l) => t >= l.start && t < l.end);
  const cues = [
    { src: "sfx/v2_boom.mp3", at: M.T_BOOM - 0.1, vol: 1, len: 6 }, { src: "sfx/sonic_boom.mp3", at: M.T_BOOM, vol: 0.8, len: 6 },
    ...M.TICKS.map((at) => ({ src: "sfx/v2_tick.mp3", at, vol: 0.25, len: 1 })),
  ];
  const heart = (t: number) => 0.75 * (smooth(t / 1) * (1 - smooth((t - M.COLD_END + 1.5) / 1.5))) + 0.6 * bump(t, M.L("L035").start - 2.5, M.L("L035").start - 1.5, M.L("L035").start + 3, M.L("L035").start + 5) + 0.45 * bump(t, M.L("L050").start - 1, M.L("L050").start, M.L("L051").end, M.L("L051").end + 2);
  return (
    <>
      <SoundBed music={music} speed={(t) => 0.5 * Math.min(spK(t), 150)} altitude={() => 0} space="none" cues={cues} voiceActive={speaking} musicVol={0.16} />
      {M.LINES.map((l) => <Sequence key={l.id} from={Math.round(l.start * fps)} durationInFrames={Math.round((l.end - l.start) * fps) + 6}><Audio src={staticFile(`voice/v002/${l.id}.mp3`)} /></Sequence>)}
      <Audio src={staticFile("sfx/v2_heartbeat.mp3")} loop volume={(f) => clamp(heart(Tt(f)))} />
      <Audio src={staticFile("sfx/footsteps_run.mp3")} loop volume={(f) => { const v = spK(Tt(f)); return clamp(v / 2) * (1 - smooth((v - 40) / 160)) * 0.5 * (Tt(f) < M.T_STREET ? 0 : 1); }} />
      <Audio src={staticFile("sfx/v2_pound.mp3")} loop volume={(f) => { const v = spK(Tt(f)), t = Tt(f); return t < M.T_STREET ? 0 : smooth((L10(v) - 1.1) / 1.2) * (1 - smooth((L10(v) - 3.3) / 0.9)) * 0.35 * (speaking(t) ? 0.6 : 1); }} />
      <Audio src={staticFile("sfx/v2_rumble.mp3")} loop volume={(f) => { const t = Tt(f), st = M.stateAt(t); return t < M.T_STREET ? 0.25 : smooth((st.mach - 0.55) / 0.55) * (1 - 0.5 * smooth((L10(st.v) - 4) / 3)) * 0.35 * (speaking(t) ? 0.6 : 1); }} />
      <Audio src={staticFile("sfx/v2_plasma_lo.mp3")} loop volume={(f) => { const st = M.stateAt(Tt(f)); return Math.pow(fx(st).heat, 1.6) * 0.2 * (speaking(Tt(f)) ? 0.5 : 1); }} />
    </>
  );
};

// ---------- composition --------------------------------------------------------------------------------------------------------------------
export const Fred: React.FC<{ clean?: boolean }> = ({ clean = false }) => {
  const frame = useCurrentFrame(), { fps, width, height } = useVideoConfig(), t = frame / fps;
  const st = M.stateAt(t), line = M.LINES.find((l) => t >= l.start - 0.1 && t < l.end + 0.4);
  const showScene = t < M.OUTRO_AT;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audios fps={fps} />
      {showScene && (
        <>
          <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }}><World st={st} t={t} /></ThreeCanvas>
          <Overlays st={st} f={fx(st)} t={t} />
          {!clean && <MetricHud metrics={t < M.COLD_END ? coldMetrics : runMetrics} t={t} opacity={t < 2 ? 0 : 1} />}
          {!clean && <div style={{ position: "absolute", left: 50, top: HUD_FREE_TOP, display: "flex", flexDirection: "column", gap: 10 }}>
            {TAGS.filter((g) => t >= g.at - 0.05 && t < g.until + 0.5).map((g) => <Tag key={g.text} text={g.text} sub={g.sub} at={g.at} until={g.until} tone={g.tone} />)}
          </div>}
          {t >= M.T_STREET && t < M.L("L004").start - 0.2 && <div style={{ position: "absolute", left: 480, right: 480, top: 120, textAlign: "center" }}><Title size={62} at={M.T_STREET + 0.25} tilt={-2}>What if you ran twice as fast every 4 seconds?</Title></div>}
          {!clean && line && (
            <div style={{ position: "absolute", left: 0, right: 0, bottom: PLAYER_SAFE_BOTTOM + 30, display: "flex", justifyContent: "center" }}>
              <div style={{ maxWidth: 1300, textAlign: "center", background: "rgba(6,18,40,0.62)", border: `2px solid ${C.cyan}44`, borderRadius: 18, padding: "12px 30px", fontFamily: FONT.body, fontWeight: 700, fontSize: 30, color: C.text }}>{line.text}</div>
            </div>
          )}
          {/* closing fade: after the last line, the whole picture (HUD included) fades slowly to black, then the logo outro */}
          {t > M.L("L051").end && <div style={{ position: "absolute", inset: 0, background: "#000", opacity: smooth((t - (M.L("L051").end + 0.3)) / (M.OUTRO_AT - 0.3 - (M.L("L051").end + 0.3))) }} />}
        </>
      )}
      {t >= M.OUTRO_AT && <Sequence from={Math.round(M.OUTRO_AT * fps)} durationInFrames={OUTRO_SECONDS * fps}><Outro /></Sequence>}
    </AbsoluteFill>
  );
};
