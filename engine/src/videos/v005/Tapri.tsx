// AWKWARD SCALE 05 · the Mumbai tapri world, in NATIVE metres. Act1 wraps it in the shrink transform.
// Flat primitives + crisp pixel textures. Detail is layered by scale: city (100 m) -> street (metres) -> counter clutter (cm) -> floor grit (mm).
// Owner rule 2026-12-03: low-poly is NOT low-effort. Name boards, labels, planks, steam, life in every direction.
import React, { memo, useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { flatMat, PAL, PRIMS, FlatPigeon } from "../../three/Flat";
import { BlockyPerson, type PersonLook } from "../../three/BlockyPerson";
import { plankTex, tileTex } from "../../three/PixelTex";
import {
  Box, Crows, Cyl, CityRows, DustMotes, faced, glow, Ground, labelTex, LocalTrain, ParkedAuto, posterTex, signTex, boardTex, Steam, StreetFurniture,
  texMat, tiled, Traffic, Walkers,
} from "./TapriDetail";
import { Drips, GrowingPool, ImpactSplash, liquidMaterial, pourArriving, PourStream, Ripples as FluidRipples, RunSheet, type PourSpec } from "../../three/FluidFX";
import {
  ANT_LEN, antAt, COUNTER_H, DRIP_EDGE, EDGE, GLASS_H, GLASS_POS, GLASS_R, glassFill, keys, keysV3, LANDING, OTHER_GLASS, otherFill, POUR_A, POUR_B,
  PUDDLE, puddleFill, RUNOFF, SET_DOWN, smooth, SPILL, SPILL_PATH, spoutAt, STALL, WALLAH_POS, WALLAH_YAW, wallahPose, type V3,
} from "./data";

const CHAI = "#9c6638", STEEL = "#b8c3cc", WOOD = "#9a6a43";
const glassMat = new THREE.MeshStandardMaterial({ color: "#d8eef7", transparent: true, opacity: 0.36, roughness: 0.2, flatShading: true, depthWrite: false });
const jarMat = new THREE.MeshStandardMaterial({ color: "#e4f3fa", transparent: true, opacity: 0.38, roughness: 0.15, flatShading: true, depthWrite: false });
const liquidMat = new THREE.MeshStandardMaterial({ color: CHAI, roughness: 0.35, flatShading: true });
const steelMat = new THREE.MeshStandardMaterial({ color: STEEL, roughness: 0.32, metalness: 0.35, flatShading: true });
const stainMat = new THREE.MeshBasicMaterial({ color: "#8d5a2e", transparent: true, opacity: 0.35, depthWrite: false });

// ---------- instanced scatter (grit, crumbs, sugar) ----------
type Scatter = { centre: [number, number, number]; radius: number; count: number; min: number; max: number; colors: string[]; seed: string; cube?: boolean; avoid?: (x: number, z: number) => boolean };
const ScatterField: React.FC<Scatter> = memo(({ centre, radius, count, min, max, colors, seed, cube, avoid }) => {
  const meshes = useMemo(() => colors.map((c, ci) => {
    const geo = cube ? new THREE.BoxGeometry(1, 1, 1) : new THREE.IcosahedronGeometry(0.5, 0);
    const pts: THREE.Matrix4[] = [];
    for (let i = 0; i < count; i++) {
      if (Math.floor(random(`${seed}c${i}`) * colors.length) !== ci) continue;
      const a = random(`${seed}a${i}`) * Math.PI * 2, r = Math.sqrt(random(`${seed}r${i}`)) * radius;
      const x = centre[0] + Math.cos(a) * r, z = centre[2] + Math.sin(a) * r;
      if (avoid?.(x, z)) continue;
      const s = min * Math.pow(max / min, Math.pow(random(`${seed}s${i}`), 2.2));
      const m = new THREE.Matrix4().compose(new THREE.Vector3(x, centre[1] + s * 0.32, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(random(`${seed}x${i}`) * 3, random(`${seed}y${i}`) * 3, random(`${seed}z${i}`) * 3)),
        new THREE.Vector3(s * (0.8 + random(`${seed}q${i}`) * 0.5), s * (0.6 + random(`${seed}w${i}`) * 0.4), s));
      pts.push(m);
    }
    const im = new THREE.InstancedMesh(geo, flatMat(c), pts.length);
    pts.forEach((m, i) => im.setMatrixAt(i, m));
    im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
    return im;
  }), [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  return <>{meshes.map((m, i) => <primitive key={i} object={m} />)}</>;
});

// ---------- near footpath tiles (instanced, real grout gaps for the tiny-Fred shots) ----------
const Footpath: React.FC = memo(() => {
  const im = useMemo(() => {
    const T = 0.3, g = 0.008, list: [number, number, number][] = [];
    for (let i = -27; i < 27; i++) for (let j = -8; j < 7; j++) list.push([i, j, (((i * 7 + j * 3) % 3) + 3) % 3]); // positive modulo: every tile lands in a group
    const geo = new THREE.BoxGeometry(T - g, 0.03, T - g);
    return [0, 1, 2].map((k) => {
      const mine = list.filter((q) => q[2] === k);
      const mat = texMat(tileTex(["#cdbb9f", "#bba98f", "#c4b293"][k], `ft${k}`, k === 1), `ftm${k}`);
      const m = new THREE.InstancedMesh(geo, mat, mine.length);
      mine.forEach(([i, j], n) => m.setMatrixAt(n, new THREE.Matrix4().makeTranslation(i * T + T / 2, -0.015, j * T + T / 2)));
      m.receiveShadow = true; m.frustumCulled = false; return m;
    });
  }, []);
  return (
    <group>
      <Box p={[0, -0.04, -0.15]} s={[16.2, 0.05, 4.5]} c="#5d5448" shadow={false} />
      {im.map((m, i) => <primitive key={i} object={m} />)}
    </group>
  );
});

// ---------- the stall ----------
const Kettle: React.FC = () => (
  <group rotation={[Math.PI / 2, 0, 0]}>
    <Cyl p={[0, 0, 0]} r={0.085} r2={0.06} h={0.16} c={STEEL} mat={steelMat} />
    <Cyl p={[0, 0.09, 0]} r={0.04} h={0.03} c={PAL.steel} />
    <Cyl p={[0.0, 0.0, 0.11]} r={0.012} r2={0.02} h={0.12} c={STEEL} rot={[1.1, 0, 0]} mat={steelMat} />
    <Box p={[0, -0.02, -0.11]} s={[0.02, 0.1, 0.02]} c="#1f2630" />
  </group>
);
const CuttingGlass: React.FC<{ p: V3; fill: number }> = ({ p, fill }) => (
  <group position={p}>
    <Cyl p={[0, GLASS_H / 2, 0]} r={GLASS_R * 0.85} r2={GLASS_R} h={GLASS_H} c="#fff" seg={8} mat={glassMat} />
    <mesh position={[0, GLASS_H, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[GLASS_R * 0.9, GLASS_R * 1.02, 8]} /><meshBasicMaterial color="#f2fbff" side={THREE.DoubleSide} /></mesh>
    <Cyl p={[0, 0.003, 0]} r={GLASS_R * 0.86} h={0.006} c="#cfe7f0" seg={8} />
    {fill > 0.01 && <Cyl p={[0, (GLASS_H * fill) / 2 + 0.002, 0]} r={GLASS_R * 0.8} r2={GLASS_R * (0.8 + 0.15 * fill)} h={GLASS_H * fill} c={CHAI} seg={8} mat={liquidMat} />}
    {fill > 0.01 && <mesh position={[0.006, GLASS_H * fill + 0.0025, 0.004]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[GLASS_R * 0.35, 8]} /><meshBasicMaterial color="#d9a874" transparent opacity={0.45} depthWrite={false} /></mesh>}
  </group>
);

const PACKETS: [string, string][] = [["GLUCO", "#f4d35e"], ["MARIE", "#e0483f"], ["TOAST", "#c98a5e"], ["CHAKLI", "#58b04a"], ["RUSK", "#f2992e"], ["CREAM", "#8e6cc9"], ["SALT", "#3b7fd4"], ["KHARI", "#e0483f"], ["BUN", "#f4d35e"]];
const STRIPS: [string, string][] = [["MASALA", "#e0483f"], ["TOMATO", "#f2992e"], ["CLASSIC", "#3b7fd4"], ["PUDINA", "#58b04a"], ["CHATPATA", "#8e6cc9"], ["SALTED", "#f4d35e"]];

/** Static part of the stall (never changes with time): rendered once. */
const StallStatic: React.FC = memo(() => {
  const { counterFront: zf, counterBack: zb, counterX: hx } = STALL, depth = zb - zf, zc = (zf + zb) / 2;
  const front = texMat(tiled(plankTex("#2f6fb0", "ctr", false), 3, 1.4), "ctrFront");
  const top = texMat(tiled(tileTex("#dcd4c3", "ctop"), 6, 2), "ctrTop");
  const wall = texMat(tiled(plankTex(WOOD, "wall", true), 4, 4), "backWall");
  const shelf = texMat(tiled(plankTex("#7a5236", "shelf", false), 4, 1), "shelfWood");
  const sign = texMat(signTex("RAJU CUTTING CHAI", { hindi: "राजू कटिंग चाय", bg: PAL.yellow, fg: "#b3261e", stripe: "#e0483f", border: "#7a1f18" }), "rajuSign");
  const panel = texMat(signTex("CUTTING ₹10", { hindi: "चाय", bg: "#f4d35e", fg: "#b3261e", border: "#b3261e", w: 256, h: 128 }), "chaiPanel");
  const menu = texMat(boardTex(["CUTTING|₹10", "MASALA CHAI|₹15", "BUN MASKA|₹30", "VADA PAV|₹20", "KHARI|₹10"], { title: "MENU", h: 240 }), "menu");
  const news = texMat(signTex("CITY NEWS", { bg: "#f2efe6", fg: "#1f2630", border: "#cfc8b8", w: 256, h: 160 }), "news");
  return (
    <group>
      {/* counter: painted plank front with a CHAI panel, yellow stripe, stone top with chai stains */}
      <mesh position={[0, (COUNTER_H - 0.04) / 2, zc]} material={faced("#2f6fb0", front, "+z")} castShadow receiveShadow><boxGeometry args={[hx * 2, COUNTER_H - 0.04, -depth]} /></mesh>
      <Box p={[0, 0.62, zf - 0.002]} s={[hx * 2, 0.06, 0.006]} c={PAL.yellow} />
      <Box p={[0, 0.03, zf + 0.01]} s={[hx * 2 + 0.02, 0.06, 0.03]} c="#24272c" />
      <mesh position={[0.3, 0.36, zf + 0.004]} material={faced("#f4d35e", panel, "+z")}><boxGeometry args={[0.6, 0.3, 0.006]} /></mesh>
      <mesh position={[0, COUNTER_H - 0.02, zc + 0.02]} material={faced("#dcd4c3", top, "+y")} castShadow receiveShadow><boxGeometry args={[hx * 2 + 0.06, 0.04, -depth + 0.08]} /></mesh>
      {[[0.02, -0.71, 0.028], [0.26, -0.66, 0.022], [-0.46, -0.86, 0.03], [-0.62, -0.68, 0.018]].map(([x, z, r], i) => (
        <mesh key={i} position={[x, COUNTER_H + 0.0003, z]} rotation={[-Math.PI / 2, 0, 0]} material={stainMat}><ringGeometry args={[r * 0.82, r, 14]} /></mesh>
      ))}
      {/* back wall of planks, plank shelves on brackets, posts, tarp roof, tube light */}
      <mesh position={[0, 1.2, -2.15]} material={faced(WOOD, wall, "+z")} castShadow receiveShadow><boxGeometry args={[2.4, 2.4, 0.08]} /></mesh>
      {[1.25, 1.6].map((y) => <group key={y}>
        <mesh position={[0, y, -2.0]} material={faced("#7a5236", shelf, "+y", "+z")} castShadow receiveShadow><boxGeometry args={[2.0, 0.03, 0.26]} /></mesh>
        {[-0.8, 0, 0.8].map((x) => <Box key={x} p={[x, y - 0.06, -2.07]} s={[0.03, 0.1, 0.12]} c="#3d4756" />)}
      </group>)}
      {[-1.1, 1.1].flatMap((x) => [-2.1, -0.55].map((z) => <Box key={`${x}${z}`} p={[x, 1.25, z]} s={[0.06, 2.5, 0.06]} c={PAL.dark} />))}
      <Box p={[0, 2.5, -1.25]} s={[2.7, 0.04, 2.3]} c="#2e7fc9" r={[0.12, 0, 0]} />
      {[-1.3, 1.3].map((x) => <Box key={x} p={[x, 2.48, -1.25]} s={[0.04, 0.06, 2.3]} c="#235f99" r={[0.12, 0, 0]} />)}
      <Box p={[0, 2.31, -1.35]} s={[0.9, 0.04, 0.05]} c="#ffffff" m={glow("#f4fbff")} />
      <Box p={[0, 2.34, -1.35]} s={[0.95, 0.03, 0.07]} c="#d9dde2" />
      {/* name board */}
      <mesh position={[0, 2.25, -0.38]} material={faced("#c99a2a", sign, "+z")} castShadow><boxGeometry args={[2.4, 0.42, 0.05]} /></mesh>
      {/* menu board, a film poster, a wall clock */}
      <mesh position={[-0.6, 2.02, -2.105]} material={faced("#23392f", menu, "+z")}><boxGeometry args={[0.5, 0.46, 0.015]} /></mesh>
      <mesh position={[0.4, 2.02, -2.105]} material={faced("#e0483f", texMat(posterTex("DIL SE CHAI", "#e0483f", "#f4d35e", "dsc"), "dscPoster"), "+z")}><boxGeometry args={[0.28, 0.42, 0.01]} /></mesh>
      <group position={[0.85, 2.05, -2.1]}>
        <Cyl p={[0, 0, 0]} r={0.1} h={0.02} c="#f4efe6" rot={[Math.PI / 2, 0, 0]} seg={12} />
        <Box p={[0, 0.03, 0.012]} s={[0.01, 0.07, 0.004]} c={PAL.black} /><Box p={[0.025, 0, 0.012]} s={[0.05, 0.01, 0.004]} c={PAL.black} />
      </group>
      {/* shelf goods: labelled packets, steel tins with lids, two tea packs, a little radio */}
      {PACKETS.map(([w, c], i) => (
        <mesh key={i} position={[-0.85 + i * 0.21, 1.335, -1.98]} material={faced(c, texMat(labelTex(w, c), `pk${w}`), "+z")} castShadow><boxGeometry args={[0.14, 0.14, 0.18]} /></mesh>
      ))}
      {Array.from({ length: 5 }, (_, i) => <group key={i}>
        <Cyl p={[-0.8 + i * 0.26, 1.695, -2.0]} r={0.06} h={0.16} c={STEEL} mat={steelMat} />
        <Cyl p={[-0.8 + i * 0.26, 1.785, -2.0]} r={0.063} h={0.02} c={[PAL.red, PAL.blue, PAL.green, PAL.orange, PAL.red][i]} />
      </group>)}
      {[0.55, 0.72].map((x, i) => (
        <mesh key={x} position={[x, 1.72, -1.98]} material={faced("#1f8a4c", texMat(labelTex(i ? "ELAICHI" : "CHAI PATTI", i ? "#58b04a" : "#1f8a4c", "#f4d35e"), `tea${i}`), "+z")} castShadow><boxGeometry args={[0.15, 0.22, 0.1]} /></mesh>
      ))}
      <group position={[0.92, 1.66, -1.98]}>
        <Box p={[0, 0, 0]} s={[0.16, 0.1, 0.07]} c="#8a3b32" /><Box p={[-0.03, 0, 0.036]} s={[0.07, 0.07, 0.004]} c="#3d2a1a" />
        <Box p={[0.05, 0.02, 0.036]} s={[0.04, 0.02, 0.004]} c="#f4d35e" /><Box p={[0.05, 0.1, 0]} s={[0.005, 0.12, 0.005]} c="#c9ced4" r={[0, 0, -0.4]} />
      </group>
      {/* gas cylinder + stove, steel milk can, utensils on hooks */}
      <Cyl p={[0.65, 0.33, -1.6]} r={0.16} h={0.62} c={PAL.red} />
      <Cyl p={[0.65, 0.67, -1.6]} r={0.05} h={0.06} c={PAL.steel} /><Box p={[0.65, 0.72, -1.6]} s={[0.14, 0.03, 0.03]} c={PAL.black} />
      <Box p={[0.55, COUNTER_H + 0.04, -1.02]} s={[0.32, 0.08, 0.26]} c={PAL.dark} />
      <Box p={[0.55, COUNTER_H + 0.055, -0.885]} s={[0.04, 0.03, 0.01]} c="#c9ced4" />
      <group position={[-0.55, 0, -1.65]}>
        <Cyl p={[0, 0.25, 0]} r={0.17} h={0.5} c={STEEL} mat={steelMat} />
        <Cyl p={[0, 0.55, 0]} r={0.08} r2={0.17} h={0.1} c={STEEL} mat={steelMat} />
        <Cyl p={[0, 0.62, 0]} r={0.09} h={0.04} c={PAL.steel} />
      </group>
      {[[-1.07, 1.75, -0.6], [-1.07, 1.55, -0.6]].map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          <Box p={[0, 0, 0]} s={[0.02, 0.02, 0.02]} c={PAL.dark} />
          <Cyl p={[0.03, -0.12, 0]} r={i ? 0.06 : 0.045} h={0.012} c={STEEL} mat={steelMat} rot={[0, 0, Math.PI / 2]} />
          <Box p={[0.03, -0.04, 0]} s={[0.008, 0.1, 0.008]} c={STEEL} />
        </group>
      ))}
      {/* glass jars with labels: khari, nankhatai, rusk */}
      {[["KHARI", "#e0483f", "#d9a65a"], ["NANKHATAI", "#3b7fd4", "#ecd3a0"], ["RUSK", "#f2992e", "#b97a3e"]].map(([w, lc, fc], i) => {
        const x = [-0.7, -0.5, -0.3][i];
        return (
          <group key={w} position={[x, COUNTER_H, -1.05]}>
            <Box p={[0, 0.13, 0]} s={[0.16, 0.26, 0.16]} c="#fff" m={jarMat} />
            {Array.from({ length: 8 }, (_, k) => (
              i === 1 ? <Cyl key={k} p={[(k % 2 - 0.5) * 0.06, 0.02 + Math.floor(k / 2) * 0.035, 0]} r={0.032} h={0.022} c={fc} seg={8} />
                : <Box key={k} p={[(k % 2 - 0.5) * 0.06, 0.02 + Math.floor(k / 2) * 0.04, (k % 3 - 1) * 0.02]} s={i ? [0.05, 0.03, 0.11] : [0.06, 0.03, 0.08]} c={fc} r={[0, k * 0.4, 0]} />
            ))}
            <mesh position={[0, 0.16, 0.082]} material={faced(lc, texMat(labelTex(w, lc), `jar${w}`), "+z")}><boxGeometry args={[0.13, 0.065, 0.004]} /></mesh>
            <Box p={[0, 0.268, 0]} s={[0.11, 0.022, 0.11]} c={[PAL.red, PAL.blue, PAL.green][i]} />
            <Box p={[0, 0.284, 0]} s={[0.04, 0.014, 0.04]} c={[PAL.red, PAL.blue, PAL.green][i]} />
          </group>
        );
      })}
      {/* steel tray of empty glasses, sugar bowl, a 5-rupee coin, a biscuit, a folded newspaper */}
      <Box p={[0.3, COUNTER_H + 0.01, -0.95]} s={[0.3, 0.02, 0.2]} c={STEEL} m={steelMat} />
      {[0, 1, 2, 3].map((i) => <CuttingGlass key={i} p={[0.2 + (i % 2) * 0.09, COUNTER_H + 0.02, -1.0 + Math.floor(i / 2) * 0.09]} fill={0} />)}
      <Cyl p={[0.12, COUNTER_H + 0.03, -0.86]} r={0.06} r2={0.07} h={0.06} c={STEEL} mat={steelMat} />
      {Array.from({ length: 6 }, (_, i) => <Box key={i} p={[0.1 + (i % 3) * 0.018, COUNTER_H + 0.066, -0.87 + Math.floor(i / 3) * 0.018]} s={[0.015, 0.015, 0.015]} c={PAL.white} />)}
      <Box p={[0.15, COUNTER_H + 0.07, -0.85]} s={[0.006, 0.006, 0.09]} c={STEEL} r={[0.5, 0.3, 0]} />
      <Cyl p={[-0.34, COUNTER_H + 0.001, -0.72]} r={0.0115} h={0.0018} c="#c9a44a" seg={8} />
      <Box p={[-0.27, COUNTER_H + 0.003, -0.69]} s={[0.065, 0.006, 0.05]} c="#d9a65a" r={[0, 0.4, 0]} />
      <mesh position={[0.62, COUNTER_H + 0.006, -0.74]} rotation={[0, 0.25, 0]} material={faced("#f2efe6", news, "+y")} castShadow><boxGeometry args={[0.3, 0.012, 0.2]} /></mesh>
      {/* floor clutter beside the stall (giant landscape for tiny Fred) */}
      <group position={[-1.32, 0, -1.0]}>
        {[0, 1].map((k) => <group key={k} position={[0, k * 0.3, 0]}>
          <Box p={[0, 0.15, 0]} s={[0.45, 0.3, 0.35]} c="#c8312b" />
          {[-0.12, 0, 0.12].map((x) => <Box key={x} p={[x, 0.17, 0.176]} s={[0.07, 0.18, 0.004]} c="#8a1f1b" />)}
        </group>)}
        {Array.from({ length: 6 }, (_, i) => <Cyl key={i} p={[-0.15 + (i % 3) * 0.15, 0.72, -0.08 + Math.floor(i / 3) * 0.16]} r={0.03} r2={0.035} h={0.24} c="#3f7a4a" />)}
      </group>
      <group position={[-1.02, 0, -0.32]}>
        <Cyl p={[0, 0.27, 0]} r={0.19} r2={0.17} h={0.54} c="#3b7fd4" />
        <Cyl p={[0, 0.545, 0]} r={0.195} h={0.02} c="#2b5fa0" />
        {[0, 1, 2].map((k) => <Cyl key={k} p={[-0.04 + k * 0.05, 0.6, (k - 1) * 0.04]} r={0.03} r2={0.024} h={0.07} c="#f4efe6" rot={[0.4 * k, 0, 0.3]} />)}
      </group>
      {[[-0.7, -0.26, 0.4], [-0.56, -0.42, 1.9], [-0.84, -0.08, 2.6]].map(([x, z, r], i) => (
        <group key={i} position={[x, 0.032, z]} rotation={[0, r, Math.PI / 2]}>
          <Cyl p={[0, 0, 0]} r={0.03} r2={0.024} h={0.07} c="#f4efe6" />
          <Cyl p={[0, 0.03, 0]} r={0.026} h={0.004} c="#b97a3e" />
        </group>
      ))}
      <group position={[1.0, 0, -0.4]}>
        <Cyl p={[0, 0.15, 0]} r={0.15} r2={0.12} h={0.3} c="#2f9c8e" />
        <Cyl p={[0, 0.28, 0]} r={0.13} h={0.02} c="#7fc6e0" />
        <Cyl p={[0.06, 0.33, 0.02]} r={0.04} h={0.08} c={STEEL} mat={steelMat} />
      </group>
    </group>
  );
});

const Stall: React.FC<{ vt: number }> = ({ vt }) => {
  const fredFill = glassFill(vt);
  const flick = 1 + 0.18 * Math.sin(vt * 23) + 0.1 * Math.sin(vt * 37 + 1);
  const sway = 0.08 * Math.sin(vt * 1.7);
  const otherFillV = otherFill(vt);
  return (
    <group>
      <StallStatic />
      {/* stove flame + pot with steam */}
      <group position={[0.55, COUNTER_H + 0.085, -1.02]} scale={[1, flick, 1]}>
        <mesh material={glow("#5aa8ff")}><cylinderGeometry args={[0.07, 0.075, 0.012, 8]} /></mesh>
        {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[Math.cos(i) * 0.06, 0.012, Math.sin(i) * 0.06]} material={glow(i % 2 ? "#7fc0ff" : "#ffb347")}><coneGeometry args={[0.008, 0.025 * flick, 4]} /></mesh>)}
      </group>
      <Cyl p={[0.55, COUNTER_H + 0.16, -1.02]} r={0.13} r2={0.12} h={0.14} c={PAL.steel} mat={steelMat} />
      <mesh position={[0.55, COUNTER_H + 0.225, -1.02]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.115, 10]} /><meshStandardMaterial color="#b0703a" flatShading roughness={0.5} /></mesh>
      <Steam vt={vt} at={[0.55, COUNTER_H + 0.24, -1.02]} />
      {/* the other customer's glass (filled 20.6-25.6) on top of the static one */}
      <CuttingGlass p={OTHER_GLASS} fill={otherFillV} />
      <CuttingGlass p={GLASS_POS} fill={fredFill} />
      {/* nimbu-mirchi charm under the name board */}
      <group position={[-0.78, 2.03, -0.37]} rotation={[0, 0, sway]}>
        <Box p={[0, -0.06, 0]} s={[0.004, 0.12, 0.004]} c="#1f2630" />
        <mesh position={[0, -0.14, 0]} material={flatMat("#e9d43a")} scale={[1, 1.2, 1]}><icosahedronGeometry args={[0.025, 0]} /></mesh>
        {Array.from({ length: 6 }, (_, i) => <Box key={i} p={[(i % 2 - 0.5) * 0.012, -0.2 - i * 0.018, 0]} s={[0.008, 0.05, 0.008]} c="#3f9a3a" r={[0, 0, (i % 2 - 0.5) * 0.5]} />)}
        <mesh position={[0, -0.33, 0]} material={flatMat("#e9d43a")} scale={[1, 1.2, 1]}><icosahedronGeometry args={[0.022, 0]} /></mesh>
      </group>
      {/* hanging snack strips from the front rail */}
      <Box p={[0, 2.02, -0.52]} s={[2.2, 0.02, 0.02]} c={PAL.dark} />
      {[-0.98, -0.86, 0.86, 0.98].map((x, s) => (
        <group key={x} position={[x, 2.0, -0.52]} rotation={[0, 0, 0.03 * Math.sin(vt * 1.3 + s)]}>
          <Box p={[0, -0.35, 0]} s={[0.006, 0.7, 0.004]} c="#c9ced4" />
          {Array.from({ length: 6 }, (_, k) => {
            const [w, c] = STRIPS[(k + s * 2) % STRIPS.length];
            return <mesh key={k} position={[0, -0.06 - k * 0.12, 0.004]} material={faced(c, texMat(labelTex(w, c), `st${w}`), "+z", "-z")} castShadow><boxGeometry args={[0.1, 0.11, 0.012]} /></mesh>;
          })}
        </group>
      ))}
    </group>
  );
};

// ---------- street life ----------
const COMMUTER_A: PersonLook = { skin: "#c78a5c", top: "#3b7fd4", bottom: "#4d5563", hair: PAL.black, collar: "#2b5fa0", buttons: true, pocket: "#3570bd", watch: "#c9a44a", bag: "#3d4756", specs: true, shoe: "#3d2a1a" };
const COMMUTER_B: PersonLook = { skin: "#d49a6a", top: "#e0483f", bottom: "#e0483f", saree: "#2f9c8e", hair: PAL.black, bindi: true, bangles: "#e0483f", longHair: true, chappal: true };
const WALLAH: PersonLook = { skin: "#b7794f", top: "#eee8da", sleeve: "#eee8da", bottom: "#4b4f58", hair: "#1f1a17", moustache: true, checkTowel: ["#d33b2c", "#f4efe6", "#2b4570"], watch: "#5a3b22", kada: true, buttons: true, collar: "#e2dccb", pocket: "#e2dccb", chappal: true };

const StreetStatic: React.FC = memo(() => (
  <group>
    <Ground />
    <CityRows />
    <StreetFurniture />
    {[-6, 6].map((x) => <group key={x} position={[x, 0, 1.75]}>{React.createElement(PRIMS.lamp)}</group>)}
    <Cyl p={[-3, 0.6, 1.5]} r={0.22} h={1.2} c={PAL.red} /><Cyl p={[-3, 1.25, 1.5]} r={0.24} r2={0.05} h={0.14} c={PAL.red} />
    <Box p={[-3, 0.85, 1.71]} s={[0.2, 0.03, 0.01]} c={PAL.black} />
    {[[1.3, -0.15], [-1.35, 0.05], [1.65, 0.3]].map(([x, z], i) => <group key={i} position={[x, 0, z]}>{React.createElement(PRIMS.stool, { tint: PAL.red })}</group>)}
    <ParkedAuto p={[3.8, -0.12, 2.9]} plateNo="MH 02 AU 4521" />
    <ParkedAuto p={[-4.5, -0.12, 3.0]} yaw={Math.PI} plateNo="MH 01 BK 2207" />
  </group>
));

const Street: React.FC<{ vt: number }> = ({ vt }) => (
  <group>
    <StreetStatic />
    <LocalTrain x={keys(vt, [[23.4, -40], [31, 150]])} z={13} dir={1} />
    <LocalTrain x={keys(vt, [[84, 160], [96.5, -180]])} z={16.3} dir={-1} />
    <Traffic vt={vt} />
    <Walkers vt={vt} />
    <Crows vt={vt} />
    <DustMotes vt={vt} />
    {[[2.1, 1.0, 0.3], [2.6, 1.3, 2.5], [3.1, 0.9, 4.1], [2.3, 1.6, 1.4], [-2.4, 1.2, 3.3]].map(([x, z, ph], i) => (
      <FlatPigeon key={i} position={[x, 0, z]} rotY={ph} headTilt={-0.5 + 0.5 * Math.sin(vt * 3 + ph * 2)} />
    ))}
    <BlockyPerson position={[1.3, 0, -0.05]} yaw={-1.2} look={COMMUTER_A} pose={{ rArm: { pitch: 1.1 + 0.2 * Math.sin(vt * 0.7), yaw: -0.5 }, headYaw: -0.2, headPitch: 0.1 }}
      holdR={<CuttingGlass p={[0, -0.02, 0.05]} fill={0.35} />} />
    <BlockyPerson position={[-1.4, 0, 0.25]} yaw={1.0} look={COMMUTER_B} pose={{ lArm: { pitch: 0.9, yaw: 0.4 }, headYaw: 0.3 + 0.15 * Math.sin(vt * 0.5) }} />
  </group>
);

// ---------- the pours, the spill, the run-off and the drips: real flowing liquid (engine FluidFX, Gita 3d) ----------
const pourMat = liquidMaterial("#a8692f", { emissive: "#5a2f10" });
const surfY = (g: V3, fill: number) => g[1] + 0.002 + GLASS_H * fill;
const Pour: React.FC<{ vt: number; t0: number; t1: number; glass: V3; fill: number; seed: string; spill?: boolean }> = ({ vt, t0, t1, glass, fill, seed, spill }) => {
  if (vt < t0 - 0.1 || vt > t1 + 1.2) return null;
  const sp = spoutAt(vt);
  // during the spill the stream lands on the counter beside the glass instead of in it
  const miss = spill ? smooth(SPILL.a - 0.08, SPILL.a + 0.12, vt) * (1 - smooth(SPILL.b - 0.12, SPILL.b + 0.08, vt)) : 0;
  const inG: V3 = [glass[0], surfY(glass, fill), glass[2]];
  const target: V3 = [inG[0] + (SPILL.at[0] - inG[0]) * miss, inG[1] + (SPILL.at[1] - inG[1]) * miss, inG[2] + (SPILL.at[2] - inG[2]) * miss];
  const spec: PourSpec = { spout: sp, target, t0, t1, r0: 0.0068 };
  const arr = pourArriving(spec, vt);
  return (
    <group>
      <PourStream t={vt} spec={spec} material={pourMat} seed={seed} />
      {arr > 0 && miss < 0.5 && <>
        <ImpactSplash t={vt} at={inG} t0={t0 + 0.3} t1={t1 + 0.35} material={pourMat} rate={26} speed={0.45} size={0.0012} seed={`${seed}s`} floorY={inG[1] - 0.01} />
        <FluidRipples t={vt} at={inG} t0={t0 + 0.3} t1={t1 + 0.3} maxR={GLASS_R * 0.78} speed={0.08} life={0.35} />
        {/* froth where the stream plunges in */}
        {Array.from({ length: 7 }, (_, k) => <mesh key={k} position={[inG[0] + Math.cos(k * 2.4 + vt * 3) * 0.008, inG[1] + 0.0006, inG[2] + Math.sin(k * 2.4 + vt * 3) * 0.008]} scale={0.0018 + 0.0008 * Math.sin(vt * 9 + k)}>
          <icosahedronGeometry args={[1, 0]} /><meshBasicMaterial color="#ecd2ad" transparent opacity={0.8} /></mesh>)}
      </>}
      {arr > 0 && <Steam vt={vt} at={[inG[0], inG[1] + 0.02, inG[2]]} rate={0.45} spread={0.22} />}
    </group>
  );
};
const counterPool = liquidMaterial("#9c6638", { emissive: "#4a240c" });
const Spill: React.FC<{ vt: number }> = ({ vt }) => {
  if (vt < SPILL.a) return null;
  const runoff: PourSpec = { spout: EDGE, target: [PUDDLE.c[0], PUDDLE.h, PUDDLE.c[1]], t0: RUNOFF.t0, t1: RUNOFF.t1, r0: 0.0034 };
  const landed = pourArriving(runoff, vt);
  return (
    <group>
      {/* the splash on the counter where the stream missed, then the pool there and its run towards the edge */}
      <ImpactSplash t={vt} at={SPILL.at} t0={SPILL.a + 0.35} t1={SPILL.b + 0.3} material={pourMat} rate={60} speed={0.75} size={0.0016} seed="cspl" />
      <GrowingPool t={vt} at={SPILL.at} rMax={0.026} fill={smooth(SPILL.a + 0.35, SPILL.b + 0.5, vt) * (1 - 0.35 * smooth(40, 60, vt))} thick={0.0011} material={counterPool} seed="cp" />
      <RunSheet t={vt} path={SPILL_PATH} t0={SPILL.a + 0.55} speed={0.16} width={0.0055} material={counterPool} />
      {/* over the edge: a thin stream to the floor, then drips for the rest of the act */}
      <PourStream t={vt} spec={runoff} material={pourMat} seed="run" segments={20} />
      {landed > 0 && <ImpactSplash t={vt} at={runoff.target} t0={RUNOFF.t0 + 0.42} t1={RUNOFF.t1 + 0.42} material={pourMat} rate={45} speed={0.6} size={0.0014} seed="fspl" />}
      <FluidRipples t={vt} at={runoff.target} t0={RUNOFF.t0 + 0.42} t1={RUNOFF.t1 + 0.42} speed={0.1} life={0.6} maxR={PUDDLE.rTop * Math.sqrt(Math.max(0.05, puddleFill(vt)))} />
      <Drips t={vt} from={EDGE} floorY={PUDDLE.h} t0={DRIP_EDGE.t0} t1={DRIP_EDGE.t1} period={DRIP_EDGE.period} r={0.0018} material={pourMat} seed="edge" />
    </group>
  );
};

const Wallah: React.FC<{ vt: number }> = ({ vt }) => {
  const w = wallahPose(vt);
  return (
    <group>
      <BlockyPerson position={WALLAH_POS} yaw={WALLAH_YAW} look={WALLAH} pose={w.pose} holdR={w.kettle === "right" ? <group position={[0, -0.06, 0.05]}><Kettle /></group> : undefined} />
      <Pour vt={vt} t0={POUR_A.t0} t1={POUR_A.t1} glass={OTHER_GLASS} fill={otherFill(vt)} seed="pa" />
      <Pour vt={vt} t0={POUR_B.t0} t1={POUR_B.t1} glass={GLASS_POS} fill={glassFill(vt)} seed="pb" spill />
      <Spill vt={vt} />
    </group>
  );
};

// ---------- counter / floor micro world ----------
const SugarCube: React.FC<{ vt: number }> = ({ vt }) => {
  if (vt < 73.3 || vt > 77) return null;
  const p = keysV3(vt, [[73.3, [0.02, 1.16, -0.86]], [73.8, [-0.08, COUNTER_H + 0.0075, -0.76]], [74.7, [-0.183, 0.962, -0.662]], [75.05, [-0.24, 0.92, -0.6]], [75.5, [-0.3, 0.0075, -0.42]]]);
  return <Box p={p} s={[0.015, 0.015, 0.015]} c={PAL.white} r={[vt * 9, vt * 7, 0]} />;
};
const CounterPigeon: React.FC<{ vt: number }> = ({ vt }) => {
  if (vt < 75.4) return null;
  const p = keysV3(vt, [[75.4, [0.55, 1.6, -0.2]], [76.5, [0.22, COUNTER_H, -0.7]]]);
  return <FlatPigeon position={p} rotY={Math.PI} headTilt={vt > 76.8 ? -0.7 * Math.abs(Math.sin(vt * 5)) : 0} />;
};
const Puddle: React.FC<{ vt: number }> = ({ vt }) => {
  const { c, rTop, rBot, h } = PUDDLE;
  // the puddle is MADE on screen: the spill's run-off (38.8-40 s) spreads it, the drips top it up (area ∝ volume)
  const f = puddleFill(vt), g = Math.sqrt(Math.max(0, f));
  if (f < 0.003) return null;
  return (
    <group position={[c[0], 0, c[1]]} scale={[g, Math.min(1, 0.4 + f), g]}>
      <mesh position={[0, h / 2, 0]} material={liquidMat} receiveShadow><cylinderGeometry args={[rTop, rBot, h, 14]} /></mesh>
      {/* slow shimmer + sky glints on the chai skin */}
      <mesh position={[0.004 * Math.sin(vt * 0.7), h + 0.00002, 0.003]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[rTop * 0.55, 12]} /><meshBasicMaterial color="#d79a5c" transparent opacity={0.25} depthWrite={false} /></mesh>
      {[0, 1, 2].map((k) => <mesh key={k} position={[-0.01 + k * 0.009, h + 0.00003, -0.012 + k * 0.004]} rotation={[-Math.PI / 2, 0, 0.4]}><planeGeometry args={[0.004, 0.0009]} /><meshBasicMaterial color="#ffe9c8" transparent opacity={0.35 + 0.2 * Math.sin(vt * 1.6 + k)} depthWrite={false} /></mesh>)}
    </group>
  );
};
/** Ripple rings where Fred's feet press the chai skin (drawn in Act1 at his feet). */
export const Ripples: React.FC<{ vt: number; at: V3; scale: number }> = ({ vt, at, scale }) => (
  <group position={[at[0], at[1] + 0.00003, at[2]]}>
    {[0, 1, 2, 3, 4, 5].map((k) => {
      const t0 = 106.0 + k * 1.45, age = vt - t0;
      if (age < 0 || age > 2.6) return null;
      const r = (0.0006 + age * 0.0022) * scale;
      return (
        <mesh key={k} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[r, r * 1.3, 20]} />
          <meshBasicMaterial color="#e7c398" transparent opacity={0.7 * (1 - age / 2.6)} depthWrite={false} />
        </mesh>
      );
    })}
    {/* the dimple under his feet: a shallow darker dish */}
    {vt > 106 && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.00001, 0]}><circleGeometry args={[0.0007 * scale, 10]} /><meshBasicMaterial color="#8d5526" transparent opacity={0.55} depthWrite={false} /></mesh>}
  </group>
);

const Ant: React.FC<{ vt: number }> = ({ vt }) => {
  const a = antAt(vt);
  if (!a.on) return null;
  const s = ANT_LEN / 5, gait = Math.sin(vt * 22);
  const RED = "#8f2a14", DARK = "#5a1a0c";
  return (
    <group position={a.p} rotation={[0, a.yaw, 0]} scale={s}>
      <mesh position={[0, 0.55, -1.4]} scale={[0.9, 0.8, 1.3]} castShadow material={flatMat(DARK)}><icosahedronGeometry args={[0.8, 0]} /></mesh>
      {[-0.3, 0, 0.3].map((z) => <Box key={z} p={[0, 0.55, -1.4 + z]} s={[1.35, 0.9, 0.06]} c="#3d1208" shadow={false} />)}
      <mesh position={[0, 0.6, 0]} scale={[0.6, 0.5, 1.0]} castShadow material={flatMat(RED)}><icosahedronGeometry args={[0.8, 0]} /></mesh>
      <group position={[0, 0.7, 1.15]} rotation={[0, a.head, 0]}>
        <mesh scale={[0.75, 0.6, 0.7]} castShadow material={flatMat(RED)}><icosahedronGeometry args={[0.8, 0]} /></mesh>
        {[-1, 1].map((k) => <Box key={`e${k}`} p={[k * 0.42, 0.12, 0.25]} s={[0.12, 0.18, 0.2]} c="#120604" />)}
        {[-1, 1].map((k) => <Box key={k} p={[k * 0.22, -0.15, 0.7]} s={[0.12, 0.1, 0.55]} c={DARK} r={[0, -k * 0.4 * (1 + Math.sin(vt * 9)), 0]} />)}
        {[-1, 1].map((k) => <Box key={`a${k}`} p={[k * 0.35, 0.55, 0.5]} s={[0.06, 0.06, 1.1]} c={DARK} r={[-0.7 + 0.15 * Math.sin(vt * 6 + k), k * 0.45, 0]} />)}
      </group>
      {[-1, 0, 1].flatMap((row) => [-1, 1].map((side) => {
        const ph = (row + (side > 0 ? 1 : 0)) % 2 ? gait : -gait;
        return <Box key={`${row}${side}`} p={[side * 0.75, 0.3, row * 0.45]} s={[1.1, 0.07, 0.07]} c={DARK} r={[0, ph * 0.35, side * -0.55]} />;
      }))}
      {/* carried sugar grain */}
      <Box p={[0, 1.35, 1.6]} s={[0.55, 0.55, 0.55]} c={PAL.white} r={[0.3, 0.6, 0.2]} />
    </group>
  );
};

const MicroStatic: React.FC = memo(() => (
  <group>
    {/* counter crumbs + sugar around where Fred is set down */}
    <ScatterField centre={[SET_DOWN[0] + 0.03, COUNTER_H, SET_DOWN[2] - 0.02]} radius={0.07} count={260} min={0.0004} max={0.003} colors={["#d9a65a", "#c98f45", "#f4efe6"]} seed="crumb" />
    {/* floor grit around the landing spot (sand, dust, sugar) */}
    <ScatterField centre={[LANDING[0] + 0.02, 0, LANDING[2] + 0.02]} radius={0.07} count={3200} min={0.00007} max={0.0024} colors={["#8f8577", "#a89b87", "#6e665c", "#c2b49c"]} seed="grit"
      avoid={(x, z) => Math.hypot(x - PUDDLE.c[0], z - PUDDLE.c[1]) < PUDDLE.rBot - 0.002} />
    <ScatterField centre={[LANDING[0] + 0.015, 0, LANDING[2] + 0.025]} radius={0.04} count={500} min={0.0003} max={0.0007} colors={["#f6f3ec"]} seed="sugar" cube
      avoid={(x, z) => Math.hypot(x - PUDDLE.c[0], z - PUDDLE.c[1]) < PUDDLE.rBot} />
    {/* wider floor dust ring so the grit never "ends" at the edge of a circle */}
    <ScatterField centre={[LANDING[0], 0, LANDING[2] + 0.1]} radius={0.35} count={2600} min={0.0003} max={0.004} colors={["#8f8577", "#a89b87", "#6e665c"]} seed="grit2"
      avoid={(x, z) => Math.hypot(x - PUDDLE.c[0], z - PUDDLE.c[1]) < PUDDLE.rBot || z < -0.6} />
    {/* things floating on the chai skin: milk-fat flecks, tea dust, tiny bubbles */}
    <ScatterField centre={[PUDDLE.c[0], PUDDLE.h, PUDDLE.c[1]]} radius={PUDDLE.rTop} count={1800} min={0.00008} max={0.0007} colors={["#e6cba3", "#c79a6a", "#f3ede2"]} seed="float" />
    <ScatterField centre={[PUDDLE.c[0] + (LANDING[0] - PUDDLE.c[0]) * 0.45, PUDDLE.h, PUDDLE.c[1] + (LANDING[2] - PUDDLE.c[1]) * 0.45]} radius={0.01} count={380} min={0.00006} max={0.0005} colors={["#e6cba3", "#f3ede2", "#c79a6a"]} seed="near" />
    <ScatterField centre={[PUDDLE.c[0], PUDDLE.h - 0.0002, PUDDLE.c[1]]} radius={PUDDLE.rTop} count={70} min={0.0008} max={0.003} colors={["#3e2a1c", "#7d8f4a"]} seed="leaf" cube />
  </group>
));

export const TapriWorld: React.FC<{ vt: number }> = ({ vt }) => (
  <group>
    <Footpath />
    <Street vt={vt} />
    <Stall vt={vt} />
    <Wallah vt={vt} />
    <SugarCube vt={vt} />
    <CounterPigeon vt={vt} />
    <MicroStatic />
    <Puddle vt={vt} />
    <Ant vt={vt} />
  </group>
);
