// AWKWARD SCALE 05 · Acts 3-4: below the wavelength of light (MODEL VIEW) down to the Planck length (THEORY).
// Everything is placed in RENDER space around Fred (feet at the origin, eye at y 1.55) in a fixed frame (DEEP_YAW):
// a native size s shows as s·S render units, so sizes stay exact while float32 never sees the 1e35 scale factors.
// Real sizes: casein 150 nm, water 0.28 nm, sucrose ~1 nm, Bohr radius 52.9 pm, proton 1.68 fm, quark limit 0.86 am.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { glowSpriteTexture } from "../../three/VolumetricKit";
import { clamp01, DEEP_YAW, FF, halvings, keys, lerp, scaleAt, sizeAt, smooth, type V3 } from "./data";

// ---------------- frame ----------------
const F = new THREE.Vector3(-Math.sin(DEEP_YAW), 0, -Math.cos(DEEP_YAW));
const RT = new THREE.Vector3(Math.cos(DEEP_YAW), 0, -Math.sin(DEEP_YAW));
const UPV = new THREE.Vector3(0, 1, 0);
const EYE = new THREE.Vector3(0, 1.55, 0);
const at = (fw: number, up: number, rt: number) => new THREE.Vector3().addScaledVector(F, fw).addScaledVector(UPV, up).addScaledVector(RT, rt);
const A0 = 52.9e-12, RP = 0.8414e-15, QLIM = 0.43e-18;

const ICO1 = new THREE.IcosahedronGeometry(1, 1), ICO2 = new THREE.IcosahedronGeometry(1, 2), SPH = new THREE.SphereGeometry(1, 48, 32);
const mkInst = (g: THREE.BufferGeometry, m: THREE.Material, n: number) => { const x = new THREE.InstancedMesh(g, m, n); x.frustumCulled = false; return x; };
const m4 = new THREE.Matrix4(), qI = new THREE.Quaternion(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3();
const put = (m: THREE.InstancedMesh, i: number, p: THREE.Vector3, r: number) => { s3.setScalar(r); m4.compose(p, qI, s3); m.setMatrixAt(i, m4); };
const hideFrom = (m: THREE.InstancedMesh, i0: number) => { m4.makeScale(0, 0, 0); for (let i = i0; i < m.count; i++) m.setMatrixAt(i, m4); m.instanceMatrix.needsUpdate = true; };

const cpk = (c: string, e: string) => new THREE.MeshStandardMaterial({ color: c, emissive: e, emissiveIntensity: 0.35, roughness: 0.35, flatShading: true });
const C_MAT = cpk("#59606a", "#1c2026"), O_MAT = cpk("#e8463a", "#5c1610"), H_MAT = cpk("#f2f4f7", "#5a6270");
const glowMat = (color: string, opacity = 1) => new THREE.SpriteMaterial({ map: glowSpriteTexture(), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });

// ---------------- environment per zone (background / fog / grey) ----------------
const ENV_KEYS: [number, string][] = [
  [181, "#a26d3b"], [186.5, "#8a9096"], [225, "#7f8a93"], [246, "#7f8a93"], [254, "#0d1424"], [262, "#070b16"], [344, "#070b16"], [352, "#4a1a0c"],
  [424, "#3e1608"], [430, "#030306"], [459, "#030306"], [462, "#0b0718"], [480, "#0b0718"],
];
function colAt(vt: number) {
  let i = 0; while (i < ENV_KEYS.length - 2 && vt > ENV_KEYS[i + 1][0]) i++;
  const [t0, a] = ENV_KEYS[i], [t1, b] = ENV_KEYS[i + 1], u = clamp01((vt - t0) / (t1 - t0));
  return `#${new THREE.Color(a).lerp(new THREE.Color(b), u).getHexString()}`;
}
export function deepEnv(vt: number) {
  const open = smooth(246, 258, vt);                       // the atom: no fog, it's mostly empty
  return {
    bg: colAt(vt),
    fogNear: lerp(1.3, 5e5, open), fogFar: lerp(keys(vt, [[181, 34], [205, 26], [240, 34]]), 1.5e6, open),
    gray: keys(vt, [[181, 0], [182.5, 0], [186.5, 1], [202, 1], [206, 0.45], [246, 0.45], [252, 0.12], [260, 0]]),
  };
}

// =====================================================================================================
// CASEIN: one hero micelle ("lumpy giant", 150 nm) drifting past while Fred shrinks below its size
// =====================================================================================================
const RASP = (() => {
  const parts: THREE.BufferGeometry[] = [new THREE.IcosahedronGeometry(0.78, 1)];
  for (let i = 0; i < 46; i++) {
    const d = new THREE.Vector3(random(`rx${i}`) - 0.5, random(`ry${i}`) - 0.5, random(`rz${i}`) - 0.5).normalize();
    const g = new THREE.IcosahedronGeometry(0.17 + random(`rs${i}`) * 0.1, 0); g.translate(d.x * 0.8, d.y * 0.8, d.z * 0.8); parts.push(g);
  }
  const pos: number[] = [];
  for (const p of parts) { const q = p.index ? p.toNonIndexed() : p; pos.push(...(q.getAttribute("position").array as Float32Array)); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  return g;
})();
const raspMat = new THREE.MeshStandardMaterial({ color: "#e9e4da", roughness: 0.8, flatShading: true, emissive: "#3a342c", emissiveIntensity: 0.3 });
const HERO_CASEIN: { a: number; b: number; fw: [number, number][]; up: number; rt: number }[] = [
  { a: 186, b: 214, fw: [[186, 12], [196, 6], [205, 1.0], [214, -6]], up: 1.4, rt: 1.0 },
  { a: 194, b: 222, fw: [[194, 16], [204, 9], [214, 3], [222, -4]], up: 0.6, rt: -1.6 },
];
const Casein: React.FC<{ vt: number }> = ({ vt }) => {
  const S = scaleAt(vt);
  return (
    <group>
      {HERO_CASEIN.map((h, i) => {
        if (vt < h.a || vt > h.b) return null;
        const r = 75e-9 * S, k = smooth(h.a, h.a + 2, vt) * (1 - smooth(h.b - 2, h.b, vt));
        const side = h.rt >= 0 ? 1 : -1;
        const p = at(keys(vt, h.fw), h.up + (side < 0 ? -r * 0.3 : r * 0.25), h.rt + side * r * 1.05);
        return <mesh key={i} geometry={RASP} material={raspMat} position={p.toArray()} scale={r * k} rotation={[vt * 0.02 + i, vt * 0.015, 0.3 * i]} />;
      })}
    </group>
  );
};

// =====================================================================================================
// WATER at TRUE size: octave-layered field (each layer is a box of fixed NATIVE size around Fred, cross-faded
// over two halvings, so molecules really grow as he shrinks). Thinned-out model view; motion slowed ~10^11 ×.
// =====================================================================================================
const NW = 200;
const layerSeed = (j: number, i: number) => ({
  o: [random(`w${j}x${i}`), random(`w${j}y${i}`), random(`w${j}z${i}`)] as V3,
  u: [random(`w${j}u${i}`) - 0.5, random(`w${j}v${i}`) - 0.5, random(`w${j}w${i}`) - 0.5] as V3,
  e: [random(`w${j}a${i}`) * 6, random(`w${j}b${i}`) * 6, random(`w${j}c${i}`) * 6] as V3,
});
const LAYERS = new Map<number, ReturnType<typeof layerSeed>[]>();
const layer = (j: number) => { if (!LAYERS.has(j)) LAYERS.set(j, Array.from({ length: NW }, (_, i) => layerSeed(j, i))); return LAYERS.get(j)!; };
const H1 = new THREE.Vector3(0.757, 0.586, 0), H2 = new THREE.Vector3(-0.757, 0.586, 0);   // H positions for a 0.096 nm O-H bond (units: 0.1 nm)
const WaterField: React.FC<{ vt: number; k: number }> = ({ vt, k }) => {
  const { o, h } = useMemo(() => ({ o: mkInst(ICO1, O_MAT, NW * 2), h: mkInst(ICO1, H_MAT, NW * 4) }), []);
  const n = halvings(vt), S = scaleAt(vt), j0 = Math.floor(n);
  const e = new THREE.Euler(), q = new THREE.Quaternion();
  let io = 0, ih = 0;
  for (const j of [j0, j0 + 1]) {
    const w = 1 - Math.abs(n - j) * 0.999, Lj = 1.75 * Math.pow(2, -j), B = 16 * Lj, BR = B * S;   // box side in render units
    if (w <= 0) continue;
    const g = k * Math.pow(clamp01(w), 0.35);
    layer(j).forEach((m) => {
      const fr = (c: 0 | 1 | 2) => ((((m.o[c] + m.u[c] * vt * 0.09) % 1) + 1) % 1) - 0.5;
      v3.set(fr(0) * BR, fr(1) * BR + 1.55, fr(2) * BR);
      const ro = 0.13e-9 * S * g, rh = 0.085e-9 * S * g;
      if (v3.distanceTo(EYE) < ro * 2.2 + 1.1) { put(o, io++, v3, 0); return; }
      e.set(m.e[0] + vt * 0.6, m.e[1] + vt * 0.4, m.e[2]); q.setFromEuler(e);
      put(o, io++, v3, ro);
      for (const hp of [H1, H2]) { const p = hp.clone().multiplyScalar(0.1e-9 * S * g).applyQuaternion(q).add(v3); put(h, ih++, p, rh); }
    });
  }
  hideFrom(o, io); hideFrom(h, ih);
  o.instanceMatrix.needsUpdate = true; h.instanceMatrix.needsUpdate = true;
  return <group><primitive object={o} /><primitive object={h} /></group>;
};

// =====================================================================================================
// SUGAR: a sliver of sucrose crystal; water molecules grab one sucrose molecule and pull it away (dissolving)
// =====================================================================================================
type Atom = { p: THREE.Vector3; el: "C" | "O" | "H" };
const SUCROSE: Atom[] = (() => {   // units: nm. Glucose (6-ring) + fructose (5-ring) joined by an O bridge, OH groups outward
  const out: Atom[] = [];
  const ring = (cx: number, cy: number, n: number, r: number, tilt: number) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, p = new THREE.Vector3(cx + Math.cos(a) * r, cy + Math.sin(a) * r * Math.cos(tilt), Math.sin(a) * r * Math.sin(tilt) * 0.6 + (i % 2 ? 0.025 : -0.025));
      out.push({ p, el: i === 0 ? "O" : "C" });
      if (i > 0) {
        const d = p.clone().sub(new THREE.Vector3(cx, cy, 0)).normalize();
        const po = p.clone().addScaledVector(d, 0.14).add(new THREE.Vector3(0, 0, i % 2 ? 0.05 : -0.05));
        out.push({ p: po, el: "O" }, { p: po.clone().addScaledVector(d, 0.09).add(new THREE.Vector3(0, 0.03, 0)), el: "H" });
        out.push({ p: p.clone().add(new THREE.Vector3(0, 0, i % 2 ? -0.1 : 0.1)), el: "H" });
      }
    }
  };
  ring(-0.24, 0, 6, 0.145, 0.5); ring(0.26, 0.04, 5, 0.125, -0.4);
  out.push({ p: new THREE.Vector3(0.01, 0.02, 0), el: "O" });
  return out;
})();
const CRYSTAL: { i: number; j: number; k: number; rot: number }[] = [];
for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) for (let k = 0; k < 2; k++) CRYSTAL.push({ i, j, k, rot: random(`cr${i}${j}${k}`) * 6.28 });
const PLUCK = CRYSTAL.findIndex((c) => c.i === 0 && c.j === 0 && c.k === 0);
const HYD = Array.from({ length: 6 }, (_, i) => new THREE.Vector3(random(`hx${i}`) - 0.5, random(`hy${i}`) - 0.5, -Math.abs(random(`hz${i}`)) - 0.2).normalize());
const Sugar: React.FC<{ vt: number }> = ({ vt }) => {
  const nC = CRYSTAL.length * SUCROSE.length;
  const { c, o, h } = useMemo(() => ({ c: mkInst(ICO1, C_MAT, nC), o: mkInst(ICO1, O_MAT, nC + 20), h: mkInst(ICO1, H_MAT, nC + 40) }), [nC]);
  const S = scaleAt(vt), nm = 1e-9 * S, k = smooth(223, 227, vt) * (1 - smooth(251, 254, vt));
  const face = at(keys(vt, [[223, 9], [236, 7.5], [242, 11], [249, 17], [254, 24]]), 1.3, -0.5);
  // crystal axes: x = right, y = up, z = away from Fred
  const toR = (x: number, y: number, z: number) => face.clone().addScaledVector(RT, x * nm).addScaledVector(UPV, y * nm).addScaledVector(F, z * nm);
  const pu = smooth(242.6, 249.6, vt), grab = smooth(239.5, 242.6, vt);
  const plk = new THREE.Vector3(1.3 * pu, 0.55 * pu, -2.4 * pu * pu);               // the plucked molecule floats out towards Fred and past
  let ic = 0, io = 0, ih = 0;
  const q = new THREE.Quaternion();
  CRYSTAL.forEach((m, idx) => {
    const base = new THREE.Vector3(m.i * 1.05, m.j * 0.9, m.k * 0.85);
    if (idx === PLUCK) base.add(plk);
    q.setFromEuler(new THREE.Euler(m.rot * 0.3, m.rot, idx === PLUCK ? pu * 2 : 0));
    for (const a of SUCROSE) {
      const lp = a.p.clone().applyQuaternion(q).add(base), p = toR(lp.x, lp.y, lp.z), r = (a.el === "H" ? 0.055 : a.el === "O" ? 0.075 : 0.08) * nm * k;
      if (p.distanceTo(EYE) < r + 0.2) continue;
      if (a.el === "C") put(c, ic++, p, r); else if (a.el === "O") put(o, io++, p, r); else put(h, ih++, p, r);
    }
  });
  // the water molecules that grab it (hydration shell), arriving 239.5-242.6, then travelling with it
  const pc = new THREE.Vector3(0, 0, 0).add(plk);
  HYD.forEach((d, i) => {
    if (vt < 238.5) return;
    const dist = lerp(1.4, 0.55, grab), lp = pc.clone().addScaledVector(d, dist), p = toR(lp.x, lp.y, lp.z);
    const qq = new THREE.Quaternion().setFromEuler(new THREE.Euler(i, vt * 0.5 + i, 0)), sk = k * smooth(238.5, 239.5, vt);
    put(o, io++, p, 0.13 * nm * sk);
    for (const hp of [H1, H2]) put(h, ih++, hp.clone().multiplyScalar(0.1 * nm * sk).applyQuaternion(qq).add(p), 0.085 * nm * sk);
  });
  hideFrom(c, ic); hideFrom(o, io); hideFrom(h, ih);
  for (const m of [c, o, h]) m.instanceMatrix.needsUpdate = true;
  return <group><primitive object={c} /><primitive object={o} /><primitive object={h} /></group>;
};

// =====================================================================================================
// ONE WATER MOLECULE -> THE HYDROGEN ATOM: electron clouds (1s densities, sampled), the oxygen next door
// =====================================================================================================
const cloudPts = (n: number, a: number, seed: string) => {
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = -(a / 2) * Math.log((random(`${seed}a${i}`) + 1e-9) * (random(`${seed}b${i}`) + 1e-9) * (random(`${seed}c${i}`) + 1e-9)); // r^2 e^{-2r/a}
    const d = new THREE.Vector3(random(`${seed}x${i}`) - 0.5, random(`${seed}y${i}`) - 0.5, random(`${seed}z${i}`) - 0.5).normalize();
    arr[i * 3] = d.x * r; arr[i * 3 + 1] = d.y * r; arr[i * 3 + 2] = d.z * r;
  }
  return arr;
};
const H_CLOUD = cloudPts(2600, A0, "hc"), O_CLOUD = cloudPts(3200, A0 * 0.55, "oc"), H2_CLOUD = cloudPts(900, A0, "h2");
const OH_DIR = new THREE.Vector3().addScaledVector(F, 0.82).addScaledVector(RT, 0.45).addScaledVector(UPV, 0.2).normalize();
const OH2_DIR = OH_DIR.clone().applyAxisAngle(UPV.clone().cross(OH_DIR).normalize(), 104.5 * Math.PI / 180).normalize();
/** render position of the hydrogen nucleus = the proton Fred falls towards */
export function protonPos(vt: number) {
  const P_R = EYE.clone().addScaledVector(F, 1.05);
  if (vt < 255.2) return at(6.5, 1.9, 1.3).lerp(P_R, smooth(246.5, 255.2, vt));
  return P_R.clone().addScaledVector(F, -0.7 * smooth(344, 352.2, vt));        // ends just inside: centre 0.35 ahead
}
const Cloud: React.FC<{ base: Float32Array; centre: THREE.Vector3; S: number; size: number; color: string; opacity: number }> = ({ base, centre, S, size, color, opacity }) => {
  const { geo, mat } = useMemo(() => {
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(base.length), 3));
    const m = new THREE.PointsMaterial({ map: glowSpriteTexture(), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, toneMapped: false, fog: false });
    return { geo: g, mat: m };
  }, [base, color]);
  const pos = geo.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < base.length / 3; i++) pos.setXYZ(i, centre.x + base[i * 3] * S, centre.y + base[i * 3 + 1] * S, centre.z + base[i * 3 + 2] * S);
  pos.needsUpdate = true; mat.size = size; mat.opacity = opacity;
  return <points geometry={geo} material={mat} frustumCulled={false} />;
};
const specMat = glowMat("#ffd2a0"), specCore = glowMat("#ffffff"), sparkMat = glowMat("#9fe8ff"), oSpec = glowMat("#ffd2a0");
const Atom: React.FC<{ vt: number }> = ({ vt }) => {
  if (vt < 245 || vt > 352) return null;
  const S = scaleAt(vt), P = protonPos(vt);
  const k = smooth(245, 249, vt) * (1 - smooth(348.5, 351.5, vt)), thin = 1 - smooth(300, 340, vt);
  const O = P.clone().addScaledVector(OH_DIR, 0.96e-10 * S), H2 = O.clone().addScaledVector(OH2_DIR, 0.96e-10 * S);
  const sz = A0 * S * 0.32;
  // the proton speck: true size 1.68 fm, drawn no smaller than a visible star
  const dist = P.distanceTo(EYE), spec = Math.max(1.68e-15 * S * 2.2, dist * 0.03);
  const specOp = 1 - smooth(0.04, 0.3, (1.68e-15 * S) / Math.max(dist, 1e-6));
  specMat.opacity = specOp; specCore.opacity = specOp;
  // "where the electron might be": one sampled position flashes every 0.3 s
  const cyc = Math.floor(vt / 0.3), sp = cyc % 2600, age = vt - cyc * 0.3;
  const sparkP = new THREE.Vector3(H_CLOUD[sp * 3], H_CLOUD[sp * 3 + 1], H_CLOUD[sp * 3 + 2]).multiplyScalar(S).add(P);
  return (
    <group>
      <Cloud base={H_CLOUD} centre={P} S={S} size={sz} color="#7fc8ff" opacity={0.16 * k * Math.max(0.25, thin)} />
      <Cloud base={O_CLOUD} centre={O} S={S} size={sz * 0.8} color="#ff9a8a" opacity={0.12 * k} />
      <Cloud base={H2_CLOUD} centre={H2} S={S} size={sz} color="#7fc8ff" opacity={0.12 * k} />
      {vt > 250 && specOp > 0.01 && <sprite position={P.toArray()} scale={spec} material={specMat} />}
      {vt > 250 && specOp > 0.01 && <sprite position={P.toArray()} scale={spec * 0.35} material={specCore} />}
      {vt > 256 && vt < 342 && age < 0.22 && <sprite position={sparkP.toArray()} scale={Math.max(0.08, sparkP.distanceTo(EYE) * 0.03) * (1 - age / 0.22)} material={sparkMat} />}
      {/* the oxygen nucleus next door, receding */}
      {vt > 250 && k > 0.01 && <sprite position={O.toArray()} scale={Math.max(16e-15 * S, O.distanceTo(EYE) * 0.012)} material={oSpec} />}
    </group>
  );
};

// =====================================================================================================
// INSIDE THE PROTON: three quarks (colour charge swapping), Y-shaped gluon flux tubes, quark-antiquark pairs,
// the snapping string, and the measured size limit sphere. MODEL VIEW.
// =====================================================================================================
// quark layout in Fred's frame [forward, up, right] × proton radius, from the centre: q0 is the near one, the rest lie ahead of him
const QN: V3[] = [[0.15, -0.05, -0.35], [0.55, 0.15, 0.35], [0.75, -0.25, -0.1]];
const JN: V3 = [0.48, -0.02, -0.03];
const basis = (o: V3, k: number) => at(o[0] * k, o[1] * k, o[2] * k);
const QCOL = ["#ff4a5a", "#4cff7a", "#4a8bff"], ACOL = ["#4affea", "#ff4ae0", "#ffe94a"];
const qMats = QCOL.map((c) => glowMat(c)), aMats = ACOL.map((c) => glowMat(c, 0.9)), whiteMat = glowMat("#ffffff");
const tubeMat = new THREE.MeshBasicMaterial({ color: "#ffb36a", transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
const tubeCore = new THREE.MeshBasicMaterial({ color: "#fff1c8", transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
const shellMat = new THREE.MeshBasicMaterial({ color: "#ff8a4a", transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide, toneMapped: false, fog: false });
const limitMat = new THREE.MeshBasicMaterial({ color: "#7ff3ff", wireframe: true, transparent: true, opacity: 0.55, toneMapped: false, fog: false });
const UNIT_CYL = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true);
const Tube: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r: number; vt: number; bright?: number }> = ({ a, b, r, vt, bright = 1 }) => {
  const segs = 26, out: React.ReactNode[] = [];
  const d = b.clone().sub(a), len = d.length(), side = new THREE.Vector3().crossVectors(d, UPV).normalize(), up2 = new THREE.Vector3().crossVectors(side, d).normalize();
  let prev = a.clone();
  for (let i = 1; i <= segs; i++) {
    const u = 0.5 - 0.5 * Math.cos((Math.PI * i) / segs), w = Math.sin(u * Math.PI) * Math.min(r * 0.9, len * 0.04);
    const p = a.clone().addScaledVector(d, u).addScaledVector(side, Math.sin(u * 9 + vt * 7) * w).addScaledVector(up2, Math.cos(u * 7 + vt * 5) * w);
    const dd = p.clone().sub(prev), q = new THREE.Quaternion().setFromUnitVectors(UPV, dd.clone().normalize());
    const mid = prev.clone().add(p).multiplyScalar(0.5), rr = Math.min(r * (0.85 + 0.15 * Math.sin(vt * 13 + i)), Math.min(prev.distanceTo(EYE), p.distanceTo(EYE)) * 0.022);   // never a wall across the lens
    out.push(<mesh key={i} position={mid.toArray()} quaternion={q} scale={[rr, dd.length() * 1.05, rr]} geometry={UNIT_CYL} material={tubeMat} />);
    out.push(<mesh key={`c${i}`} position={mid.toArray()} quaternion={q} scale={[rr * 0.3, dd.length() * 1.05, rr * 0.3]} geometry={UNIT_CYL} material={tubeCore} />);
    prev = p;
  }
  void len; void bright;
  return <group>{out}</group>;
};
const SNAP = { pull0: 381.6, snap: 387.5, end: 394 };
const Proton: React.FC<{ vt: number }> = ({ vt }) => {
  if (vt < 320 || vt > 431) return null;
  const S = scaleAt(vt), fade = 1 - smooth(426.6, 429.5, vt);
  // entry: the proton comes to Fred (centre = protonPos); then the near quark q0 is held at a comfortable distance
  const C0 = protonPos(vt), q0Entry = C0.clone().add(basis(QN[0], RP * S));
  const hold = at(keys(vt, [[352, 2.2], [362, 3.0], [400, 3.2], [420, 3.4]]), 1.6, -0.55);
  const w = smooth(351.5, 362, vt), Q0 = q0Entry.clone().lerp(hold, w);
  const rel = (p: V3) => basis([p[0] - QN[0][0], p[1] - QN[0][1], p[2] - QN[0][2]], RP * S).add(Q0);
  const Q = [Q0, rel(QN[1]), rel(QN[2])], J = rel(JN), C = rel([0, 0, 0]);
  // the pull + snap (model view): q0 is dragged to Fred's right (where he is looking), its string stretches, snaps into a new pair
  const pull = smooth(SNAP.pull0, SNAP.snap, vt), after = vt > SNAP.snap;
  const pulled = Q0.clone().addScaledVector(RT, 4.2 * pull).addScaledVector(UPV, 0.4 * pull);
  const brk = J.clone().lerp(pulled, 0.8);
  const fly = smooth(SNAP.snap, SNAP.end, vt), meson = brk.clone().lerp(pulled, 0.5).addScaledVector(RT, 9 * fly).addScaledVector(F, 6 * fly);
  const newQ = brk.clone().lerp(Q0, smooth(SNAP.snap + 0.4, SNAP.end, vt));
  const q0Now = !after ? (pull > 0 ? pulled : Q0) : newQ;
  const colShift = Math.floor(vt / 0.85);
  const tr = Math.min(0.2e-15 * S, 0.5) * (after ? 1 : 1 - 0.55 * pull);
  const qs = Math.max(QLIM * 2 * S, 0.0001);
  const qSprite = (p: THREE.Vector3, k: number, scale = 1) => <sprite key={`q${k}${p.x.toFixed(3)}`} position={p.toArray()} material={qMats[(k + colShift) % 3]} scale={Math.max(qs * 3, p.distanceTo(EYE) * lerp(0.035, 0.11, smooth(349, 357, vt))) * scale * fade} />;
  // quark-antiquark pairs popping in and out of the gluon field
  const pairs: React.ReactNode[] = [];
  for (let i = 0; i < 26; i++) {
    const per = 1.4, ph = random(`pp${i}`) * per, cyc = Math.floor((vt + ph) / per), a = (vt + ph) / per - cyc;
    if (a > 0.5 || vt < 356) continue;
    const c = at(2.5 + random(`pf${i}${cyc}`) * 9, 0.2 + random(`pu${i}${cyc}`) * 3.4, -5 + random(`pr${i}${cyc}`) * 10);
    const sep = Math.sin((a / 0.5) * Math.PI) * 0.35, dir = new THREE.Vector3(random(`pd${i}${cyc}`) - 0.5, random(`pe${i}${cyc}`) - 0.5, 0).normalize();
    const col = (i + cyc) % 3, s = 0.34 * Math.sin((a / 0.5) * Math.PI) * fade;
    pairs.push(<sprite key={`a${i}`} position={c.clone().addScaledVector(dir, sep).toArray()} material={qMats[col]} scale={s} />);
    pairs.push(<sprite key={`b${i}`} position={c.clone().addScaledVector(dir, -sep).toArray()} material={aMats[col]} scale={s} />);
  }
  const shell = RP * S;
  shellMat.opacity = 0.07 * (1 - smooth(40, 3000, shell)) * fade * smooth(344, 350, vt);
  return (
    <group>
      {/* the proton's glowing edge (gluon field), seen from outside then from inside */}
      {shell < 5000 && <mesh position={C.toArray()} scale={shell} geometry={SPH} material={shellMat} />}
      {vt < 352 && <mesh position={C.toArray()} scale={shell} geometry={SPH}><meshBasicMaterial color="#ff9a5a" transparent opacity={0.22 * smooth(320, 324, vt) * (1 - smooth(349.5, 351.8, vt))} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} fog={false} /></mesh>}
      {fade > 0.01 && <>
        <Tube a={J} b={Q[1]} r={tr} vt={vt} />
        <Tube a={J} b={Q[2]} r={tr} vt={vt + 3} />
        {!after && <Tube a={J} b={q0Now} r={tr} vt={vt + 6} />}
        {after && <Tube a={J} b={newQ} r={tr} vt={vt + 6} />}
        {after && fly < 1 && <Tube a={meson.clone().addScaledVector(RT, 0.5)} b={meson.clone().addScaledVector(RT, -0.5)} r={0.12} vt={vt + 9} />}
        {qSprite(q0Now, 0, 1 - 0.55 * smooth(410, 412, vt))}{qSprite(Q[1], 1)}{qSprite(Q[2], 2)}
        {after && fly < 1 && <>
          <sprite position={meson.clone().addScaledVector(RT, 0.5).toArray()} material={qMats[colShift % 3]} scale={0.5 * (1 - fly)} />
          <sprite position={meson.clone().addScaledVector(RT, -0.5).toArray()} material={aMats[colShift % 3]} scale={0.5 * (1 - fly)} />
        </>}
        {vt > SNAP.snap && vt < SNAP.snap + 0.8 && <sprite position={brk.toArray()} material={whiteMat} scale={3.5 * (1 - (vt - SNAP.snap) / 0.8)} />}
        {pairs}
        {/* the smallest size ever measured: quarks fit inside this sphere (radius 0.43 am), if they have a size at all */}
        {vt > 410.8 && <mesh position={Q0.toArray()} scale={QLIM * S * smooth(410.8, 412.5, vt)} geometry={ICO2} material={limitMat} />}
      </>}
    </group>
  );
};

// =====================================================================================================
// THE DESERT (×10 fast-forward): one ring per halving rushing past, labelled at each power of ten
// =====================================================================================================
const labelCache = new Map<string, THREE.SpriteMaterial>();
const labelMat = (text: string) => {
  if (labelCache.has(text)) return labelCache.get(text)!;
  const c = document.createElement("canvas"); c.width = 512; c.height = 128;
  const g = c.getContext("2d")!; g.font = "bold 64px 'JetBrains Mono', monospace"; g.fillStyle = "#bfefff"; g.textAlign = "center"; g.textBaseline = "middle";
  g.shadowColor = "#3fd0ff"; g.shadowBlur = 18; g.fillText(text, 256, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, fog: false });
  labelCache.set(text, m); return m;
};
const SUPD = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const pow10 = (d: number) => `10⁻${String(d).split("").map((c) => SUPD[+c]).join("")} m`;
const ringMat = new THREE.MeshBasicMaterial({ color: "#6fd8ff", transparent: true, opacity: 0.5, toneMapped: false, fog: false, blending: THREE.AdditiveBlending, depthWrite: false });
const ringMatB = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.85, toneMapped: false, fog: false, blending: THREE.AdditiveBlending, depthWrite: false });
const RING = new THREE.TorusGeometry(1, 0.012, 6, 64);
const DUST = Array.from({ length: 260 }, (_, i) => ({ a: random(`da${i}`) * 6.283, r: 1.2 + random(`dr${i}`) * 6, z: random(`dz${i}`) }));
const Desert: React.FC<{ vt: number }> = ({ vt }) => {
  if (vt < 425 || vt > 463) return null;
  const n = halvings(vt), k = smooth(425.5, 427.5, vt) * (1 - smooth(459.6, 461.5, vt));
  const rings: React.ReactNode[] = [];
  const axisQ = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), F);
  for (let m = Math.ceil(n); m <= n + 7; m++) {
    const d = 3 * (Math.pow(2, m - n) - 1);
    if (d < 0.05) continue;
    const p = EYE.clone().addScaledVector(F, d), op = clamp01(1 - d / 380) * k;
    rings.push(<mesh key={m} position={p.toArray()} quaternion={axisQ} scale={2.6} geometry={RING} material={ringMat} visible={op > 0.02} />);
  }
  // power-of-ten rings, labelled
  for (let dd = 18; dd <= 35; dd++) {
    const m = Math.log2(1.75 / Math.pow(10, -dd));
    const d = 3 * (Math.pow(2, m - n) - 1);
    if (d < 0.05 || d > 400) continue;
    const p = EYE.clone().addScaledVector(F, d);
    rings.push(<mesh key={`d${dd}`} position={p.toArray()} quaternion={axisQ} scale={3.1} geometry={RING} material={ringMatB} />);
    rings.push(<sprite key={`l${dd}`} position={p.clone().addScaledVector(UPV, 3.6).toArray()} scale={[Math.max(1.6, d * 0.12) * 3.4, Math.max(0.4, d * 0.03) * 3.4, 1]} material={labelMat(pow10(dd))} />);
  }
  const speed = vt > FF.f1 && vt < FF.f2 ? 1 : 0.25;
  const dust = DUST.map((p, i) => {
    const z = ((p.z + vt * 0.35 * speed) % 1) * 60;
    const pos = EYE.clone().addScaledVector(F, 60 - z).addScaledVector(RT, Math.cos(p.a) * p.r).addScaledVector(UPV, Math.sin(p.a) * p.r);
    return <mesh key={`s${i}`} position={pos.toArray()} quaternion={new THREE.Quaternion().setFromUnitVectors(UPV, F)} scale={[0.012, 0.6 * speed + 0.05, 0.012]} geometry={UNIT_CYL} material={ringMat} />;
  });
  return <group visible={k > 0.01}>{rings}{dust}</group>;
};

// =====================================================================================================
// THE PLANCK LENGTH (THEORY): quantum foam, bubbles of space appearing and popping, a wobbling space grid
// =====================================================================================================
const BUBBLES = Array.from({ length: 90 }, (_, i) => ({ ph: random(`bp${i}`) * 1.7, hue: random(`bh${i}`) }));
const bubbleMats = Array.from({ length: 6 }, (_, i) => new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.55 + i * 0.07, 0.7, 0.62), emissive: new THREE.Color().setHSL(0.6 + i * 0.06, 0.8, 0.25), transparent: true, opacity: 0.34, roughness: 0.1, metalness: 0.3, depthWrite: false, flatShading: true }));
const Foam: React.FC<{ vt: number }> = ({ vt }) => {
  const k = smooth(459.2, 461.5, vt) * (1 - smooth(470.2, 471.2, vt));
  const grid = useMemo(() => {
    const g = new THREE.BufferGeometry(), N = 11, pts: number[] = [];
    for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) for (let ax = 0; ax < 3; ax++) for (let s = 0; s < 16; s++) {
      const u0 = s / 16, u1 = (s + 1) / 16, c = [(a - 5) * 1.4, (b - 5) * 1.4];
      const P = (u: number) => ax === 0 ? [(u - 0.5) * 14, c[0], c[1]] : ax === 1 ? [c[0], (u - 0.5) * 14, c[1]] : [c[0], c[1], (u - 0.5) * 14];
      pts.push(...P(u0), ...P(u1));
    }
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); g.setAttribute("base", new THREE.Float32BufferAttribute(pts.slice(), 3));
    return g;
  }, []);
  if (k < 0.01) return null;
  const pos = grid.getAttribute("position") as THREE.BufferAttribute, base = grid.getAttribute("base") as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = base.getX(i), y = base.getY(i), z = base.getZ(i);
    const n = Math.sin(x * 1.3 + vt * 2.1) * Math.cos(y * 1.1 - vt * 1.7) + Math.sin(z * 1.7 + vt * 2.6);
    pos.setXYZ(i, x + n * 0.22, y + 1.55 + Math.sin(z * 1.2 + vt * 1.9) * 0.22, z + Math.cos(x * 1.5 + vt * 2.3) * 0.22);
  }
  pos.needsUpdate = true;
  return (
    <group>
      <lineSegments geometry={grid} frustumCulled={false}><lineBasicMaterial color="#9a7dff" transparent opacity={0.22 * k} toneMapped={false} /></lineSegments>
      {BUBBLES.map((b, i) => {
        const per = 1.7, c = Math.floor((vt + b.ph) / per), a = ((vt + b.ph) / per) % 1;
        const p = at(1.2 + random(`bf${i}${c}`) * 9, -1.5 + random(`bu${i}${c}`) * 6, -6 + random(`br${i}${c}`) * 12);
        const r = (0.15 + random(`bs${i}${c}`) * 1.1) * Math.sin(Math.min(1, a * 1.15) * Math.PI * 0.5) * (a > 0.85 ? 1 + (a - 0.85) * 3 : 1);
        return <mesh key={i} position={p.toArray()} scale={r * k * (a > 0.93 ? 0 : 1)} geometry={ICO1} material={bubbleMats[i % 6]} />;
      })}
    </group>
  );
};


// =====================================================================================================
// RACING WATER (model view, 203-226): extra molecules streaking past at "2,518 km/h" (drawn ~100x too big)
// =====================================================================================================
const RACE = Array.from({ length: 380 }, (_, i) => {
  const v = new THREE.Vector3(random(`rvx${i}`) - 0.5, random(`rvy${i}`) - 0.5, random(`rvz${i}`) - 0.5).normalize().multiplyScalar(4 + random(`rvs${i}`) * 6);
  return { o: [random(`rox${i}`) * 16, random(`roy${i}`) * 16, random(`roz${i}`) * 16] as V3, v, e: [random(`re${i}`) * 6, random(`rf${i}`) * 6, 0] as V3 };
});
const RacingWater: React.FC<{ vt: number }> = ({ vt }) => {
  const { o, h } = useMemo(() => ({ o: mkInst(ICO1, O_MAT, RACE.length), h: mkInst(ICO1, H_MAT, RACE.length * 2) }), []);
  const k = smooth(202.5, 205.5, vt) * (1 - smooth(221, 226, vt));
  const e = new THREE.Euler(), q = new THREE.Quaternion();
  let io = 0, ih = 0;
  RACE.forEach((m) => {
    const w = (c: 0 | 1 | 2, vv: number) => ((((m.o[c] + vv * vt) % 16) + 16) % 16) - 8;
    v3.set(w(0, m.v.x), w(1, m.v.y) + 1.55, w(2, m.v.z));
    const r = 0.06 * k * (v3.distanceTo(EYE) < 0.7 ? 0 : 1);
    e.set(m.e[0] + vt * 3, m.e[1] + vt * 2, 0); q.setFromEuler(e);
    put(o, io++, v3, r);
    for (const hp of [H1, H2]) put(h, ih++, hp.clone().multiplyScalar(r * 0.8).applyQuaternion(q).add(v3), r * 0.62);
  });
  o.instanceMatrix.needsUpdate = true; h.instanceMatrix.needsUpdate = true;
  return <group><primitive object={o} /><primitive object={h} /></group>;
};

/** Everything Acts 3-4 add (render space). */
export const DeepLayer: React.FC<{ vt: number }> = ({ vt }) => {
  const L = sizeAt(vt);
  const waterK = smooth(218, 224, vt) * (1 - smooth(243.5, 249, vt));
  return (
    <group>
      {vt > 184 && vt < 224 && <Casein vt={vt} />}
      {vt > 202 && vt < 226.5 && <RacingWater vt={vt} />}
      {waterK > 0.01 && <WaterField vt={vt} k={waterK} />}
      {vt > 222 && vt < 255 && <Sugar vt={vt} />}
      <Atom vt={vt} />
      <Proton vt={vt} />
      <Desert vt={vt} />
      {vt > 458.5 && <Foam vt={vt} />}
      {L < 0 && null}
    </group>
  );
};
