// LIVED-IN ENGINE v4.9 MAIN AVENUE + FINELY SUBDIVIDED PIECE-BY-PIECE DESTRUCTIBLE STREET (v008):
//   1. Replaces the 4 foreground houses with finely subdivided roofs (12 smaller panels/house) + hollow interior
//      furniture (table, chairs, sofa, lamp) so EF 1.2 -> EF 2.5 reveals cozy rooms piece-by-piece with zero giant slabs!
//   2. Rich in-frame destructible v4.9 street clutter right in front of Fred's lens (z = +17..-40):
//      newsstand & cafe kiosk with counter jars/cups, bike rack + 3 bikes, patio table/chairs, crates,
//      cardboard recycling boxes, flowerpots, traffic cones, stray newspapers/leaves, MAIN AVE / CROSS ST signs,
//      shop boards, plus natural Indian touches (2 autorickshaws, rooftop Sintex water tanks).
//   3. Physics-coupled PixelTex sign overlays (`StreetV008Overlays`): every PixelTex sign reads its host piece's
//      exact Rapier `breakFrame` and cuts off the instant the host piece detaches — NOTHING ever floats in mid-air!
//   4. ONE shared Rapier `getStreetToDowntownScene()` spanning Part 1 + Part 2 seamlessly (100% pixel-identical seam!).
import React, { useMemo } from "react";
import type { Baked, DestructiblePieceDef, PieceSubPart, SceneDef, V3 } from "../../physics/sim";
import { vortexField } from "../../physics/fields";
import { PAL } from "../../three/Flat";
import { buildSandboxCityPieces } from "../../worlds/SandboxCity";
import { signTex, texMat } from "../../worlds/MumbaiStreet";
import {
  STREET_SIM_DURATION,
  sharedVortexCenter,
  sharedVortexHeight,
  sharedVortexRadius,
  sharedVortexWind,
} from "./data";

const PI = Math.PI;
const SW = 0.14;

function hash01(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
}

type Q4 = [number, number, number, number];
function eulerXYZ(rot: V3): Q4 {
  const c1 = Math.cos(rot[0] / 2), s1 = Math.sin(rot[0] / 2);
  const c2 = Math.cos(rot[1] / 2), s2 = Math.sin(rot[1] / 2);
  const c3 = Math.cos(rot[2] / 2), s3 = Math.sin(rot[2] / 2);
  return [
    s1 * c2 * c3 + c1 * s2 * s3,
    c1 * s2 * c3 - s1 * c2 * s3,
    c1 * c2 * s3 + s1 * s2 * c3,
    c1 * c2 * c3 - s1 * s2 * s3,
  ];
}
function mulQuat(a: Q4, b: Q4): Q4 {
  return [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
}
function xf(origin: V3, yaw: number, local: V3, localRot?: V3): { pos: V3; quat?: Q4 } {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const wx = origin[0] + local[0] * c + local[2] * s;
  const wy = origin[1] + local[1];
  const wz = origin[2] - local[0] * s + local[2] * c;
  if (!localRot && yaw === 0) return { pos: [wx, wy, wz] };
  const qYaw: Q4 = [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)];
  return { pos: [wx, wy, wz], quat: localRot ? mulQuat(qYaw, eulerXYZ(localRot)) : qYaw };
}

/**
 * Finely subdivided foreground hollow house:
 *  - 12 smaller pitched roof tile panels (6 front + 6 back, staggered breakForce) so roofs peel tile-by-tile!
 *  - Split walls with inset 3D windows + hollow interior room furniture (table, chairs, sofa, floor lamp).
 */
function makeSubdividedHouseV008(opts: {
  id: string;
  pos: V3;
  yaw: number;
  wallColor: string;
  roofColor: string;
}): DestructiblePieceDef[] {
  const { id, pos, yaw, wallColor, roofColor } = opts;
  const out: DestructiblePieceDef[] = [];
  const W = 8.4, D = 6.8, H = 4.4, t = 0.42, roofH = 2.6;
  const baseY = 0.4;

  const push = (suffix: string, local: V3, size: V3, color: string, mass: number, breakForce: number, extra?: Partial<DestructiblePieceDef>) => {
    const p = xf(pos, yaw, local, extra?.rot);
    out.push({
      id: `${id}:${suffix}`, groupId: id, shape: { kind: "box", size },
      pos: p.pos, color, mass, breakForce, swayAmp: 0.2, ...extra, rot: undefined, quat: p.quat,
    });
  };

  const winSub = (wx: number, wy: number, wW: number, wH: number, depth: number, zSign: number, lit: boolean): PieceSubPart[] => [
    { shape: { kind: "box", size: [wW + 0.18, wH + 0.18, 0.08] }, pos: [wx, wy, zSign * (depth / 2 + 0.02)], color: PAL.white },
    { shape: { kind: "box", size: [wW, wH, 0.08] }, pos: [wx, wy, zSign * (depth / 2 + 0.05)], color: lit ? "#ffe9a6" : "#3b6594" },
  ];

  // Foundation slab
  push("base", [0, 0.2, 0], [W + 0.5, 0.4, D + 0.5], PAL.concrete, 4200, 480000, { swayAmp: 0.02 });

  // Cozy lived-in interior furniture (revealed when roof & walls peel away!)
  push("rug", [0, baseY + 0.04, 0], [3.6, 0.06, 2.6], "#c9855f", 18, 4200, { swayAmp: 0.1 });
  push("table", [-1.2, baseY + 0.42, -0.4], [1.6, 0.82, 1.0], "#8a5a33", 45, 7500);
  push("sofa", [1.8, baseY + 0.45, -1.2], [2.1, 0.88, 0.95], "#3b7fd4", 75, 9200);
  push("chair1", [-1.2, baseY + 0.40, 0.55], [0.55, 0.78, 0.55], "#b86b5a", 16, 5200);
  push("lamp_in", [2.8, baseY + 0.82, 1.2], [0.32, 1.62, 0.32], "#f4d35e", 14, 4800);

  // Front, back, and side walls (subdivided so they peel & shatter piece-by-piece)
  const sideW = (W - 1.7) / 2;
  push("wfL", [-(W / 2 - sideW / 2), baseY + H / 2, D / 2 - t / 2], [sideW - 0.04, H, t], wallColor, 640, 42000, {
    subParts: winSub(0, 0.25, 1.35, 1.45, t, 1, hash01(id + "l1") > 0.5),
  });
  push("wfR", [W / 2 - sideW / 2, baseY + H / 2, D / 2 - t / 2], [sideW - 0.04, H, t], wallColor, 640, 45000, {
    subParts: winSub(0, 0.25, 1.35, 1.45, t, 1, hash01(id + "l2") > 0.5),
  });
  push("wfTop", [0, baseY + H - 0.75, D / 2 - t / 2], [1.7, 1.5, t], wallColor, 200, 30000, { supportId: `${id}:wfL` });
  push("door", [0, baseY + 1.35, D / 2 - t / 2 + 0.04], [1.45, 2.7, 0.16], "#6b3f2b", 60, 5800, {
    swayAmp: 0.45,
    subParts: [{ shape: { kind: "box", size: [0.14, 0.14, 0.14] }, pos: [0.46, -0.05, 0.09], color: PAL.yellow }],
  });
  // Porch awning split into 2 smaller slats
  for (let ai = 0; ai < 2; ai++) {
    push(`awn${ai}`, [(ai === 0 ? -0.62 : 0.62), baseY + 3.05, D / 2 + 0.75], [1.18, 0.16, 1.42], roofColor, 42, 4600 + ai * 700, {
      rot: [0.22, 0, 0], swayAmp: 0.55,
    });
  }

  push("wbL", [-W / 4, baseY + H / 2, -D / 2 + t / 2], [W / 2 - 0.04, H, t], wallColor, 720, 46000, {
    subParts: winSub(0, 0.25, 1.5, 1.45, t, -1, hash01(id + "l3") > 0.5),
  });
  push("wbR", [W / 4, baseY + H / 2, -D / 2 + t / 2], [W / 2 - 0.04, H, t], wallColor, 720, 49000, {
    subParts: winSub(0, 0.25, 1.5, 1.45, t, -1, hash01(id + "l4") > 0.5),
  });

  const sideLen = (D - 2 * t) / 2;
  const sideWin = (xSign: number, lit: boolean): PieceSubPart[] => [
    { shape: { kind: "box", size: [0.08, 1.45, 1.35] }, pos: [xSign * (t / 2 + 0.02), 0.25, 0], color: PAL.white },
    { shape: { kind: "box", size: [0.08, 1.25, 1.15] }, pos: [xSign * (t / 2 + 0.05), 0.25, 0], color: lit ? "#ffe9a6" : "#3b6594" },
  ];
  push("wlF", [-W / 2 + t / 2, baseY + H / 2, sideLen / 2], [t, H, sideLen - 0.04], wallColor, 540, 42000, { subParts: sideWin(-1, true) });
  push("wlB", [-W / 2 + t / 2, baseY + H / 2, -sideLen / 2], [t, H, sideLen - 0.04], wallColor, 540, 45000);
  push("wrF", [W / 2 - t / 2, baseY + H / 2, sideLen / 2], [t, H, sideLen - 0.04], wallColor, 540, 42000, { subParts: sideWin(1, false) });
  push("wrB", [W / 2 - t / 2, baseY + H / 2, -sideLen / 2], [t, H, sideLen - 0.04], wallColor, 540, 45000);

  // Split attic ceiling deck into 4 smaller slabs (exposes hollow interior cleanly!)
  for (let ix of [-1, 1]) for (let iz of [-1, 1]) {
    push(`ceil${ix > 0 ? "R" : "L"}${iz > 0 ? "F" : "B"}`, [ix * (W * 0.23), baseY + H + 0.14, iz * (D * 0.23)], [W * 0.45, 0.26, D * 0.45], "#cbb99c", 200, 34000 + hash01(`${id}c${ix}${iz}`) * 7000, { supportId: `${id}:wfL` });
  }

  push("gabL", [-W / 2 + t / 2, baseY + H + roofH * 0.36, 0], [t, roofH * 0.68, D * 0.52], wallColor, 260, 24000, { supportId: `${id}:wlF` });
  push("gabR", [W / 2 - t / 2, baseY + H + roofH * 0.36, 0], [t, roofH * 0.68, D * 0.52], wallColor, 260, 24000, { supportId: `${id}:wrF` });

  // 12 individual pitched roof tile panels (3 cols x 2 rows per slope!) — peels tile-by-tile!
  const halfSpan = D / 2 + 0.55;
  const slopeLen = Math.hypot(halfSpan, roofH);
  const slopeAngle = Math.atan2(roofH, halfSpan);
  const panelW = (W + 0.8) / 3;
  const rowLen = slopeLen / 2;

  for (const side of [-1, 1]) {
    for (let col = 0; col < 3; col++) {
      for (let row = 0; row < 2; row++) {
        const px = (col - 1) * panelW;
        const along = (row + 0.5) * rowLen; // 0 = ridge, slopeLen = eave
        const py = baseY + H + roofH - along * Math.sin(slopeAngle);
        const pz = side * (along * Math.cos(slopeAngle));
        const jitter = 0.72 + hash01(`${id}rt${side}${col}${row}`) * 0.58;
        push(
          `roof${side > 0 ? "F" : "B"}${col}_${row}`,
          [px, py, pz],
          [panelW - 0.06, 0.24, rowLen - 0.05],
          row === 1 ? roofColor : roofColor,
          88,
          9200 * jitter,
          { rot: [side * slopeAngle, 0, 0], area: panelW * rowLen * 0.92, swayAmp: 0.48, supportId: side > 0 ? `${id}:wfL` : `${id}:wbL` },
        );
      }
    }
  }

  push("ridge", [0, baseY + H + roofH + 0.08, 0], [W + 0.8, 0.26, 0.34], PAL.white, 120, 12500, { supportId: `${id}:roofF1_0` });
  push("chimney", [W * 0.26, baseY + H + roofH * 0.82, -D * 0.18], [0.95, 2.2, 0.95], "#9c4738", 240, 14500, {
    supportId: `${id}:roofB2_0`,
    subParts: [{ shape: { kind: "box", size: [1.15, 0.22, 1.15] }, pos: [0, 1.12, 0], color: PAL.concrete }],
  });

  return out;
}

/** Destructible sidewalk newsstand / cafe kiosk with awning, counter & tiny jars/cups (all physics pieces!). */
function makeDestructibleKiosk(id: string, pos: V3, yaw: number, accent: string): DestructiblePieceDef[] {
  const out: DestructiblePieceDef[] = [];
  const push = (s: string, local: V3, size: V3, color: string, mass: number, bf: number, extra?: Partial<DestructiblePieceDef>) => {
    const p = xf(pos, yaw, local, extra?.rot);
    out.push({ id: `${id}:${s}`, groupId: id, shape: { kind: "box", size }, pos: p.pos, color, mass, breakForce: bf, swayAmp: 0.45, ...extra, rot: undefined, quat: p.quat });
  };
  push("body", [0, 1.0, 0], [1.7, 2.0, 1.25], accent, 140, 5600, {
    subParts: [
      { shape: { kind: "box", size: [1.35, 0.82, 0.06] }, pos: [0, 0.08, 0.62], color: "#2b2f36" },
      { shape: { kind: "box", size: [1.85, 0.08, 0.45] }, pos: [0, -0.25, 0.72], color: "#d9c7a8" },
    ],
  });
  push("awning", [0, 2.12, 0.22], [2.1, 0.14, 1.65], "#e9e4d8", 28, 2200, { rot: [0.16, 0, 0], supportId: `${id}:body` });
  // Tiny jars, cups & snack packets on the counter that blow off immediately at EF 0.4!
  const itemCols = ["#e0483f", "#f4d35e", "#3b7fd4", "#58b04a", "#f2992e"];
  for (let i = 0; i < 5; i++) {
    push(`item${i}`, [-0.65 + i * 0.32, 0.88, 0.72], [0.16, 0.24, 0.16], itemCols[i], 1.2, 180 + i * 55, { area: 0.18 });
  }
  return out;
}

/** Destructible Indian autorickshaw (subtle Indian flavor on Main Ave!). */
function makeAuto(id: string, pos: V3, yaw: number): DestructiblePieceDef {
  return {
    id, groupId: id, shape: { kind: "box", size: [1.35, 1.55, 2.5] }, pos: [pos[0], pos[1] + 0.85, pos[2]],
    quat: [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)], color: "#228b3b", mass: 360, area: 3.4, breakForce: 6200,
    subParts: [
      { shape: { kind: "box", size: [1.34, 0.58, 2.45] }, pos: [0, -0.32, 0], color: "#228b3b" },
      { shape: { kind: "box", size: [1.38, 0.24, 2.38] }, pos: [0, 0.62, 0.04], color: "#f4c430" },
      { shape: { kind: "box", size: [1.22, 0.62, 0.24] }, pos: [0, 0.16, -1.08], color: "#f4c430" },
      { shape: { kind: "box", size: [1.08, 0.42, 0.08] }, pos: [0, 0.34, -1.18], color: PAL.glass },
      { shape: { kind: "box", size: [0.22, 0.42, 0.42] }, pos: [0, -0.62, -0.95], color: PAL.black },
      { shape: { kind: "box", size: [0.22, 0.42, 0.42] }, pos: [-0.62, -0.62, 0.82], color: PAL.black },
      { shape: { kind: "box", size: [0.22, 0.42, 0.42] }, pos: [0.62, -0.62, 0.82], color: PAL.black },
    ],
  };
}

/** Builds full v008 Main Avenue destructible piece set (subdivided houses + lived-in v4.9 street props!). */
export function buildStreetV008Pieces(): DestructiblePieceDef[] {
  const base = buildSandboxCityPieces().filter(
    (p) => p.groupId !== "houseW1" && p.groupId !== "houseW2" && p.groupId !== "houseE1" && p.groupId !== "houseE2",
  );
  const out: DestructiblePieceDef[] = [...base];

  // 1. Replace foreground houses with finely subdivided 12-roof-panel + interior-furniture houses!
  out.push(...makeSubdividedHouseV008({ id: "houseW1", pos: [-19.5, 0, 5], yaw: PI / 2, wallColor: "#e8e1d4", roofColor: "#b84a39" }));
  out.push(...makeSubdividedHouseV008({ id: "houseW2", pos: [-19.5, 0, -9.5], yaw: PI / 2, wallColor: "#dfbe99", roofColor: "#4d5b73" }));
  out.push(...makeSubdividedHouseV008({ id: "houseE1", pos: [19.5, 0, 6.5], yaw: -PI / 2, wallColor: "#d9c7a8", roofColor: "#7d4f38" }));
  out.push(...makeSubdividedHouseV008({ id: "houseE2", pos: [19.5, 0, -8.5], yaw: -PI / 2, wallColor: "#c9d6df", roofColor: "#c2633e" }));

  // 2. In-frame destructible kiosks (Newsstand right, Cafe left — visible right at t=0!)
  out.push(...makeDestructibleKiosk("kioskNews", [9.4, SW, 11.5], -PI / 2, "#2b4570"));
  out.push(...makeDestructibleKiosk("kioskCafe", [-9.4, SW, 11.2], PI / 2, "#2f9c8e"));

  // 3. Destructible street-name signposts (`MAIN AVE / CROSS ST`) & shop boards (coupled to PixelTex overlays!)
  const signPosts: [string, number, number][] = [
    ["stSignE", 8.4, -18.5],
    ["stSignW", -8.4, -37.2],
  ];
  signPosts.forEach(([id, x, z]) => {
    out.push({
      id, groupId: id, shape: { kind: "cyl", r: 0.06, h: 2.8, seg: 6 }, pos: [x, SW + 1.4, z],
      color: "#2f7a3a", mass: 22, area: 1.5, breakForce: 1850, swayAmp: 0.9,
      subParts: [
        { shape: { kind: "box", size: [0.06, 0.28, 1.35] }, pos: [0, 1.28, 0], color: "#2f7a3a" },
        { shape: { kind: "box", size: [1.35, 0.28, 0.06] }, pos: [0, 0.98, 0], color: "#2f7a3a" },
      ],
    });
  });

  const boards: [string, number, number, string][] = [
    ["boardBakery", 10.2, 2.0, "#8a5a33"],
    ["boardCafe", -10.2, 1.5, "#2f9c8e"],
    ["boardBooks", -10.2, -13.5, "#8e6cc9"],
  ];
  boards.forEach(([id, x, z, col]) => {
    out.push({
      id, groupId: id, shape: { kind: "box", size: [0.12, 2.7, 2.5] }, colliderOnly: true,
      pos: [x, SW + 1.35, z], color: col, mass: 36, area: 3.4, breakForce: 2100, swayAmp: 0.85,
      subParts: [
        { shape: { kind: "box", size: [0.08, 2.6, 0.08] }, pos: [0, 0, -1.05], color: "#5c6168" },
        { shape: { kind: "box", size: [0.08, 2.6, 0.08] }, pos: [0, 0, 1.05], color: "#5c6168" },
        { shape: { kind: "box", size: [0.10, 0.82, 2.5] }, pos: [0, 1.05, 0], color: col },
      ],
    });
  });

  // 4. Bicycles, sidewalk patio table/chairs, crates, cardboard boxes, cones, flowerpots, newspapers right in-frame!
  const bikes: [number, number, string][] = [[8.6, 15.0, "#e0483f"], [8.6, 15.8, "#3b7fd4"], [8.6, 16.6, "#f4d35e"]];
  bikes.forEach(([x, z, col], i) => {
    out.push({
      id: `bike${i}`, groupId: `bike${i}`, shape: { kind: "box", size: [1.4, 0.9, 0.45] }, colliderOnly: true,
      pos: [x, SW + 0.46, z], color: col, mass: 14, area: 1.2, breakForce: 680 + i * 110, swayAmp: 0.9,
      subParts: [
        { shape: { kind: "cyl", r: 0.32, h: 0.06, seg: 8 }, pos: [-0.52, -0.14, 0], rot: [PI / 2, 0, 0], color: PAL.black },
        { shape: { kind: "cyl", r: 0.32, h: 0.06, seg: 8 }, pos: [0.52, -0.14, 0], rot: [PI / 2, 0, 0], color: PAL.black },
        { shape: { kind: "box", size: [1.0, 0.07, 0.07] }, pos: [0, 0.14, 0], color: col },
        { shape: { kind: "box", size: [0.07, 0.34, 0.44] }, pos: [0.42, 0.28, 0], color: PAL.dark },
      ],
    });
  });

  // Tiny foreground micro-clutter right near Fred's boots (z = +16..-6) — lifts IMMEDIATELY at EF 0.4!
  const clutter: [string, V3, V3, string, number, number][] = [
    ["cone0", [-6.6, SW + 0.32, 14.5], [0.36, 0.64, 0.36], "#f26b26", 3.5, 220],
    ["cone1", [6.6, SW + 0.32, 13.8], [0.36, 0.64, 0.36], "#f26b26", 3.5, 240],
    ["cone2", [-6.6, SW + 0.32, 9.8], [0.36, 0.64, 0.36], "#f26b26", 3.5, 260],
    ["crate0", [-8.2, SW + 0.32, 14.2], [0.64, 0.64, 0.64], "#b0824a", 9, 420],
    ["crate1", [-8.2, SW + 0.94, 14.1], [0.56, 0.56, 0.56], "#c4965c", 6, 310],
    ["box0", [7.6, SW + 0.24, 9.2], [0.54, 0.46, 0.46], "#c9a46a", 2.8, 190],
    ["box1", [7.9, SW + 0.22, 8.6], [0.48, 0.42, 0.44], "#b89056", 2.4, 170],
    ["pot0", [-9.5, SW + 0.28, 14.8], [0.44, 0.52, 0.44], "#b85a3a", 12, 540],
    ["pot1", [9.5, SW + 0.28, 14.2], [0.44, 0.52, 0.44], "#b85a3a", 12, 560],
    ["patioTbl", [-7.9, SW + 0.42, 12.8], [0.95, 0.82, 0.95], "#e9e4d8", 18, 820],
    ["patioCh1", [-7.2, SW + 0.38, 13.5], [0.48, 0.76, 0.48], "#e0483f", 6.5, 380],
    ["patioCh2", [-8.6, SW + 0.38, 12.1], [0.48, 0.76, 0.48], "#e0483f", 6.5, 410],
    ["news0", [-2.2, 0.07, 15.4], [0.34, 0.03, 0.26], "#f4f4ef", 0.3, 60],
    ["news1", [1.6, 0.07, 13.2], [0.32, 0.03, 0.24], "#e9e4d8", 0.3, 65],
    ["news2", [-0.9, 0.07, 10.6], [0.30, 0.03, 0.24], "#f4f4ef", 0.3, 70],
    ["news3", [2.4, 0.07, 7.8], [0.34, 0.03, 0.26], "#eef2f6", 0.3, 75],
  ];
  clutter.forEach(([id, p, sz, col, mass, bf]) => {
    out.push({ id, groupId: id, shape: { kind: "box", size: sz }, pos: p, color: col, mass, area: Math.max(0.25, sz[0] * sz[1] * 1.4), breakForce: bf, swayAmp: 0.95 });
  });

  // 5. Subtle Indian flavor touches (2 autorickshaws near cross street + Sintex rooftop water tanks on buildings)
  out.push(makeAuto("auto1", [-12.5, 0.04, -25.2], 0.08));
  out.push(makeAuto("auto2", [12.5, 0.04, -30.8], PI - 0.06));
  const tanks: [string, V3, string][] = [
    ["tankNW1", [-19.5, 15.4, -46.5], "#1f2630"],
    ["tankNE1", [20.5, 19.0, -47.0], "#2b6cb0"],
    ["tankNW2", [-20.0, 22.6, -67.0], "#1f2630"],
  ];
  tanks.forEach(([id, p, col]) => {
    out.push({
      id, groupId: id, shape: { kind: "cyl", r: 0.78, h: 1.55, seg: 8 }, pos: p, color: col,
      mass: 380, area: 2.6, breakForce: 14000, swayAmp: 0.35,
    });
  });

  return out;
}

/**
 * Physics-coupled crisp PixelTex signage overlays:
 * Each sign checks its host piece's exact Rapier `breakFrame` in `sim.pieces` and vanishes cleanly the
 * instant its host detaches — guarantees crisp 2026 Minecraft-level detail with ZERO floating overlays!
 */
export const StreetV008Overlays: React.FC<{ sim: Baked | null; simT: number }> = ({ sim, simT }) => {
  const breakTimes = useMemo(() => {
    const map = new Map<string, number>();
    if (!sim?.pieces) return map;
    for (const bp of sim.pieces) {
      if (bp.breakFrame >= 0) map.set(bp.def.id, bp.breakFrame / sim.fps);
    }
    return map;
  }, [sim]);

  const intact = (id: string) => {
    const bt = breakTimes.get(id);
    return bt === undefined || simT < bt;
  };

  const mNews = useMemo(() => texMat(signTex("NEWS · DAILY", { bg: "#2b4570", fg: "#ffffff", border: "#ffffff", w: 256, h: 96 }), "v8News"), []);
  const mCafe = useMemo(() => texMat(signTex("MAIN AVE CAFE", { bg: "#2f9c8e", fg: "#ffffff", border: "#ffffff", w: 256, h: 96 }), "v8Cafe"), []);
  const mBakery = useMemo(() => texMat(signTex("CORNER BAKERY", { bg: "#8a5a33", fg: "#ffffff", border: "#f4d35e", w: 512, h: 160 }), "v8Bak"), []);
  const mGreen = useMemo(() => texMat(signTex("GREEN LEAF CAFE", { bg: "#2f9c8e", fg: "#ffffff", border: "#ffffff", w: 512, h: 160 }), "v8Grn"), []);
  const mBooks = useMemo(() => texMat(signTex("CITY BOOKS", { bg: "#8e6cc9", fg: "#ffffff", border: "#ffffff", w: 512, h: 160 }), "v8Bks"), []);
  const mMain = useMemo(() => texMat(signTex("MAIN AVE", { bg: "#2f7a3a", fg: "#ffffff", border: "#ffffff", w: 256, h: 64 }), "v8Main"), []);
  const mCross = useMemo(() => texMat(signTex("CROSS ST", { bg: "#2f7a3a", fg: "#ffffff", border: "#ffffff", w: 256, h: 64 }), "v8Cross"), []);

  return (
    <group>
      {intact("kioskNews:body") && (
        <mesh position={[8.76, SW + 2.38, 11.5]} rotation={[0, -PI / 2, 0]} material={mNews}>
          <boxGeometry args={[1.6, 0.44, 0.04]} />
        </mesh>
      )}
      {intact("kioskCafe:body") && (
        <mesh position={[-8.76, SW + 2.38, 11.2]} rotation={[0, PI / 2, 0]} material={mCafe}>
          <boxGeometry args={[1.6, 0.44, 0.04]} />
        </mesh>
      )}
      {intact("boardBakery") && (
        <mesh position={[10.14, SW + 2.40, 2.0]} rotation={[0, -PI / 2, 0]} material={mBakery}>
          <boxGeometry args={[2.52, 0.84, 0.04]} />
        </mesh>
      )}
      {intact("boardCafe") && (
        <mesh position={[-10.14, SW + 2.40, 1.5]} rotation={[0, PI / 2, 0]} material={mGreen}>
          <boxGeometry args={[2.52, 0.84, 0.04]} />
        </mesh>
      )}
      {intact("boardBooks") && (
        <mesh position={[-10.14, SW + 2.40, -13.5]} rotation={[0, PI / 2, 0]} material={mBooks}>
          <boxGeometry args={[2.52, 0.84, 0.04]} />
        </mesh>
      )}
      {intact("stSignE") && (
        <group position={[8.4, SW, -18.5]}>
          <mesh position={[0, 2.68, 0]} material={mMain}><boxGeometry args={[0.08, 0.30, 1.38]} /></mesh>
          <mesh position={[0, 2.38, 0]} rotation={[0, PI / 2, 0]} material={mCross}><boxGeometry args={[0.08, 0.30, 1.38]} /></mesh>
        </group>
      )}
      {intact("stSignW") && (
        <group position={[-8.4, SW, -37.2]}>
          <mesh position={[0, 2.68, 0]} material={mMain}><boxGeometry args={[0.08, 0.30, 1.38]} /></mesh>
          <mesh position={[0, 2.38, 0]} rotation={[0, PI / 2, 0]} material={mCross}><boxGeometry args={[0.08, 0.30, 1.38]} /></mesh>
        </group>
      )}
    </group>
  );
};

// ONE shared Rapier physics bake spanning Part 1 + Part 2 (100% pixel-identical debris continuity across the seam!)
let SHARED_STREET_SCENE: SceneDef | null = null;
export function getStreetToDowntownScene(): SceneDef {
  if (!SHARED_STREET_SCENE) {
    SHARED_STREET_SCENE = {
      key: "v008-street-to-downtown-v1",
      duration: STREET_SIM_DURATION,
      fps: 30,
      gravity: 9.81,
      substeps: 1,
      ground: { top: 0.05, radius: 5000 },
      pieces: buildStreetV008Pieces(),
      fields: [
        vortexField({
          id: "v008-tornado",
          center: sharedVortexCenter,
          coreRadius: sharedVortexRadius,
          windSpeed: sharedVortexWind,
          height: sharedVortexHeight,
          spin: 1,
          updraftRatio: 0.43,
          suctionRatio: 0.37,
        }),
      ],
    };
  }
  return SHARED_STREET_SCENE;
}
