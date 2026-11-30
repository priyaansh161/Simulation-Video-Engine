// Zone: MOUNTAINS. A snow range with foothills, dense pine forest on the lower slopes (trees sit on the cone surface, none above the
// treeline), boulders, a frozen lake, a log cabin and a road up from the plain. Authored local to the zone centre; range runs along -z.
// Peaks are faceted cones with a snow cap that matches the slope; the forest is instanced, so cost stays low.
import React, { useMemo } from "react";
import { PAL, flatMat } from "../../three/Flat";
import { GroundBlob, Instanced, inBlob, layerMat, rnd, type Inst, type V3 } from "./common";

export type Peak = { x: number; z: number; r: number; h: number; c: string; snow: boolean };
export const PEAKS: Peak[] = [
  { x: 0, z: -300, r: 190, h: 260, c: "#6f7d8c", snow: true }, { x: -230, z: -350, r: 200, h: 215, c: "#5f6e7e", snow: true },
  { x: 240, z: -330, r: 190, h: 235, c: "#788694", snow: true }, { x: -400, z: -430, r: 240, h: 250, c: "#546373", snow: true },
  { x: 410, z: -420, r: 230, h: 240, c: "#5a6979", snow: true }, { x: 0, z: -520, r: 280, h: 320, c: "#4f5f70", snow: true },
  // foothills (no snow)
  { x: -120, z: -170, r: 130, h: 70, c: "#7d8a64", snow: false }, { x: 140, z: -180, r: 140, h: 80, c: "#857f66", snow: false },
  { x: -330, z: -230, r: 150, h: 85, c: "#7a806a", snow: false }, { x: 340, z: -240, r: 150, h: 90, c: "#8a8470", snow: false },
  { x: 0, z: -190, r: 110, h: 50, c: "#808a6a", snow: false },
];
const LAKE = { x: -40, z: -60, r: 42 };
const surf = (x: number, z: number) => PEAKS.reduce((m, p) => Math.max(m, p.h * (1 - Math.hypot(x - p.x, z - p.z) / p.r)), 0);
const BASE = 880, SEED = 3.2, CZ = -280; // ground blob (local coords: centre (0, CZ))
// more peaks scattered through the big range (kept clear of the lake/cabin area near the plain edge)
const EXTRA_PEAKS: Peak[] = Array.from({ length: 30 }, (_, i) => { const a = rnd(`ea${i}`) * 6.283, rad = 200 + rnd(`er${i}`) * 560, h = 120 + rnd(`eh${i}`) * 200; return { x: Math.cos(a) * rad, z: CZ + Math.sin(a) * rad * 0.9, r: 110 + rnd(`ee${i}`) * 110, h, c: ["#6f7d8c", "#5f6e7e", "#788694", "#546373", "#677685"][i % 5], snow: h > 170 }; }).filter((p) => Math.hypot(p.x, p.z + 60) > 230 && inBlob(p.x, p.z - CZ, BASE, SEED, p.r * 0.6));
PEAKS.push(...EXTRA_PEAKS);
const PINE = ["#2f5d46", "#2a5340", "#356b4c"];

let _cache: ReturnType<typeof build> | null = null;
const build = () => {
    const trunks: Inst[] = [], low: Inst[] = [], mid: Inst[] = [], top: Inst[] = [], rocks: Inst[] = [], aspen: Inst[] = [], aspenT: Inst[] = [];
    for (let i = 0, n = 0; i < 12000 && n < 4200; i++) {
      const x = (rnd(`mx${i}`) - 0.5) * 2 * BASE * 1.15, z = CZ + (rnd(`mz${i}`) - 0.5) * 2 * BASE * 1.15, y = surf(x, z);
      if (y > 150 || Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r + 8 || (Math.abs(x - 30) < 9 && z > -140)) continue;
      if (!inBlob(x, z - CZ, BASE, SEED, 25)) continue;
      n++;
      const s = 0.75 + rnd(`ms${i}`) * 0.9, hi = y > 90, col = PINE[i % 3];
      trunks.push({ p: [x, y + 2.2 * s, z], s: [0.7 * s, 4.4 * s, 0.7 * s], c: "#4a3a2a" });
      low.push({ p: [x, y + 7 * s, z], s: [5.4 * s, 11 * s, 5.4 * s], c: col });
      mid.push({ p: [x, y + 12 * s, z], s: [4 * s, 9 * s, 4 * s], c: col });
      top.push({ p: [x, y + 17 * s, z], s: [2.6 * s, 6.5 * s, 2.6 * s], c: hi || i % 4 === 0 ? PAL.white : col });
    }
    for (let i = 0; i < 70; i++) { // aspen clumps on the plain edge for colour
      const x = (rnd(`ax${i}`) - 0.5) * 700, z = 70 - rnd(`az${i}`) * 90;
      if (Math.abs(x - 30) < 10 || Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r + 8 || !inBlob(x, z - CZ, BASE, SEED, 10)) continue;
      const s = 0.8 + rnd(`as${i}`);
      aspenT.push({ p: [x, 2 * s, z], s: [0.4 * s, 4 * s, 0.4 * s], c: "#e8e2d2" });
      aspen.push({ p: [x, 6 * s, z], s: [3 * s, 6 * s, 3 * s], c: ["#e0a53a", "#d8742f", "#c9c040"][i % 3] });
    }
    for (let i = 0; i < 1100; i++) {
      const x = (rnd(`rx${i}`) - 0.5) * 2 * BASE * 1.1, z = CZ + (rnd(`rz${i}`) - 0.5) * 2 * BASE * 1.1, y = surf(x, z), s = 1 + rnd(`rs${i}`) * 3.5;
      if (Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r + 4 || !inBlob(x, z - CZ, BASE, SEED, 10)) continue;
      rocks.push({ p: [x, y + s * 0.4, z], s: [s * 1.3, s * 0.9, s], c: ["#7d8187", "#8c8f93", "#6c7076"][i % 3], ry: rnd(`rr${i}`) * 3 });
    }
    return { trunks, low, mid, top, rocks, aspen, aspenT };
};
/** Deterministic layout (cached): shared by the renderer, the solids registry and physics. */
export const mountainsLayout = () => (_cache ??= build());

export const Mountains: React.FC<{ t: number; center: V3 }> = () => {
  const d = mountainsLayout();
  return (
    <group>
      <group position={[0, 0, CZ]}><GroundBlob base={BASE} seed={SEED} colors={["#7f9560", "#8a8d70", "#8f8f80", "#9b9a92", "#b4b8bb"]} layer={1} /></group>
      {PEAKS.map((p, i) => (
        <group key={i} position={[p.x, 0, p.z]}>
          <mesh position={[0, p.h / 2, 0]} castShadow receiveShadow material={flatMat(p.c)}><coneGeometry args={[p.r, p.h, 6]} /></mesh>
          {p.snow && <mesh position={[0, p.h * 0.8, 0]} castShadow material={flatMat(PAL.white)}><coneGeometry args={[p.r * 0.42, p.h * 0.4, 6]} /></mesh>}
          {p.snow && [-1, 1].map((sd) => (
            <group key={sd} position={[sd * p.r * 0.45, 0, p.r * 0.2]}>
              <mesh position={[0, p.h * 0.26, 0]} castShadow material={flatMat(p.c)}><coneGeometry args={[p.r * 0.5, p.h * 0.52, 5]} /></mesh>
              <mesh position={[0, p.h * 0.4, 0]} material={flatMat(PAL.white)}><coneGeometry args={[p.r * 0.2, p.h * 0.26, 5]} /></mesh>
            </group>
          ))}
        </group>
      ))}
      {/* frozen lake: ice sheet with snow rim and a few cracks */}
      <mesh position={[LAKE.x, 0.1, LAKE.z]} rotation={[-Math.PI / 2, 0, 0]} material={layerMat(PAL.white, 10)}><circleGeometry args={[LAKE.r + 6, 9]} /></mesh>
      <mesh position={[LAKE.x, 0.18, LAKE.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={layerMat("#cfe9f5", 12)}><circleGeometry args={[LAKE.r, 9]} /></mesh>
      {[0, 1, 2].map((i) => <mesh key={i} position={[LAKE.x + (i - 1) * 9, 0.22, LAKE.z + (i - 1) * 4]} rotation={[-Math.PI / 2, 0, i * 1.1]} material={layerMat("#9ccbe0", 14)}><planeGeometry args={[LAKE.r * 1.3, 0.7]} /></mesh>)}
      {/* road from the plain climbing toward the foothills, with a log cabin and a parked truck */}
      <mesh position={[30, 0.04, 136]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={layerMat("#6b6f73", 11)}><planeGeometry args={[8, 592]} /></mesh>
      <mesh position={[30, 0.05, 432]} rotation={[-Math.PI / 2, 0, 0]} material={layerMat("#6b6f73", 12)}><circleGeometry args={[14, 12]} /></mesh>
      <group position={[62, 0, -110]} rotation={[0, -0.35, 0]}>
        <mesh position={[0, 2.2, 0]} castShadow receiveShadow material={flatMat("#8a5a34")}><boxGeometry args={[10, 4.4, 7.5]} /></mesh>
        <mesh position={[0, 5.9, 0]} rotation={[0, Math.PI / 4, 0]} castShadow material={flatMat("#d8dde2")}><coneGeometry args={[8.2, 3.4, 4]} /></mesh>
        <mesh position={[3, 7, 1.5]} castShadow material={flatMat("#6c6360")}><boxGeometry args={[1.2, 3, 1.2]} /></mesh>
        <mesh position={[0, 1.4, 3.8]} material={flatMat("#3c2a1c")}><boxGeometry args={[1.6, 2.8, 0.15]} /></mesh>
        <mesh position={[-3, 2.6, 3.8]} material={flatMat("#f4d98a")}><boxGeometry args={[1.5, 1.3, 0.15]} /></mesh>
      </group>
      <mesh position={[48, 0.9, -96]} castShadow material={flatMat("#c0392b")}><boxGeometry args={[5, 1.8, 2.2]} /></mesh>
      <Instanced cls="tree" items={d.trunks} kind="cyl" /><Instanced cls="tree" items={d.low} kind="cone" /><Instanced cls="tree" items={d.mid} kind="cone" /><Instanced cls="tree" items={d.top} kind="cone" />
      <Instanced cls="tree" items={d.aspenT} kind="cyl" /><Instanced cls="tree" items={d.aspen} kind="cone" /><Instanced items={d.rocks} />
    </group>
  );
};
