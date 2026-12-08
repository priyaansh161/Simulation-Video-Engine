// DETAILED MULTI-PIECE DESTRUCTIBLE GARAGE LAB FOR AWKWARD SCALE 07 (Engine v4.9):
// Built in response to owner review:
//   1. Rich v005-chai-stall-level tiny details RIGHT IN FRONT OF FRED'S CAMERA:
//      - PixelTex warning placards on both emitter machines ("DANGER 440V खतरा", "COIL A", "COIL B")
//      - Labelled console screens ("CONTAINMENT 98.4%", "r_s = 2GM/c²"), chai tumbler + saucer, clipboard, copper spool
//      - In-frame whiteboard ("r_s = 2GM/c²", "HAWKING 356 MW", "DO NOT TOUCH"), Indian safety poster, MCB breaker box
//      - Labelled storage crates ("COILS", "FUSES", "COPPER", "TOOLS") flanking the shutter
//   2. 36+ small loose moving physics pieces right near the machines (coins, wrenches, bolts, spools, parts boxes, mugs)
//   3. TRUE PIECE-BY-PIECE BREAKING (no giant intact walls or roofs flying around):
//      - Front shutter = 24 individual steel panels (6x4) with center-outward staggered breakForce
//      - Side walls = 36 individual masonry blocks (6x3 per side) breaking progressively from the singularity outward
//      - Roof = 20 individual slabs (4x5) peeling from directly above the singularity outward (+ 16-chunk rubble shatter)
//      - Front piers & lintel = 14 individual concrete blocks
import React, { memo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { DestructiblePieceDef, PieceSubPart, V3 } from "../../physics/sim";
import { PAL, flatMat } from "../../three/Flat";
import { LAB_ORIGIN, LAB_SINGULARITY } from "../../worlds/LabGarage";
import { Box, Cyl, signTex, texMat, tiled } from "../../worlds/MumbaiStreet";
import { boardTex, tileTex } from "../../three/PixelTex";
import { LabDetail } from "../../worlds/WorldDetail";

const PI = Math.PI;
const labPos = (lx: number, ly: number, lz: number): V3 => [
  LAB_ORIGIN[0] + lx,
  LAB_ORIGIN[1] + ly,
  LAB_ORIGIN[2] + lz,
];

function makeDetailedEmitterV007(id: string, lx: number, lz: number, aimZSign: 1 | -1): DestructiblePieceDef[] {
  const out: DestructiblePieceDef[] = [];

  // Heavy bolted base pedestal
  out.push({
    id: `${id}:base`,
    groupId: id,
    shape: { kind: "box", size: [2.1, 0.78, 1.8] },
    pos: labPos(lx, 0.44, lz),
    color: "#222936",
    mass: 420,
    area: 3.0,
    breakForce: 95000,
    subParts: [
      { shape: { kind: "box", size: [2.4, 0.18, 2.05] }, pos: [0, -0.30, 0], color: "#151922" },
      { shape: { kind: "cyl", r: 0.08, h: 0.14, seg: 6 }, pos: [-1.05, -0.22, -0.85], color: "#94a3b8" },
      { shape: { kind: "cyl", r: 0.08, h: 0.14, seg: 6 }, pos: [-1.05, -0.22, 0.85], color: "#94a3b8" },
      { shape: { kind: "cyl", r: 0.08, h: 0.14, seg: 6 }, pos: [1.05, -0.22, -0.85], color: "#94a3b8" },
      { shape: { kind: "cyl", r: 0.08, h: 0.14, seg: 6 }, pos: [1.05, -0.22, 0.85], color: "#94a3b8" },
      { shape: { kind: "box", size: [0.38, 0.14, 1.86] }, pos: [-0.62, -0.1, 0], color: PAL.yellow },
      { shape: { kind: "box", size: [0.38, 0.14, 1.86] }, pos: [0.62, -0.1, 0], color: PAL.yellow },
      { shape: { kind: "box", size: [0.24, 0.50, 0.82] }, pos: [-1.08, 0.08, 0], color: "#343e4f" },
      { shape: { kind: "box", size: [0.06, 0.09, 0.09] }, pos: [-1.21, 0.20, -0.22], color: "#1c2b22" },
      { shape: { kind: "box", size: [0.06, 0.09, 0.09] }, pos: [-1.21, 0.20, 0.0], color: "#2b2518" },
      { shape: { kind: "box", size: [0.06, 0.09, 0.09] }, pos: [-1.21, 0.20, 0.22], color: "#2e1818" },
      { shape: { kind: "cyl", r: 0.14, h: 0.06, seg: 8 }, pos: [-1.18, -0.06, -0.18], rot: [0, 0, PI / 2], color: PAL.white },
      { shape: { kind: "box", size: [0.04, 0.11, 0.03] }, pos: [-1.22, -0.03, -0.18], color: PAL.red },
      { shape: { kind: "cyl", r: 0.14, h: 0.06, seg: 8 }, pos: [-1.18, -0.06, 0.18], rot: [0, 0, PI / 2], color: PAL.white },
      { shape: { kind: "box", size: [0.04, 0.11, 0.03] }, pos: [-1.22, -0.03, 0.18], rot: [0.5, 0, 0], color: "#22c55e" },
      { shape: { kind: "cyl", r: 0.12, h: 1.5, seg: 6 }, pos: [-0.25, -0.24, aimZSign * 1.0], rot: [PI / 2, 0, 0], color: "#d9822b" },
      { shape: { kind: "cyl", r: 0.09, h: 1.5, seg: 6 }, pos: [0.25, -0.24, aimZSign * 1.0], rot: [PI / 2, 0, 0], color: "#64748b" },
    ],
  });

  // Main emitter tower body
  const towerSubs: PieceSubPart[] = [
    { shape: { kind: "box", size: [0.24, 2.75, 0.24] }, pos: [-0.52, 0.05, -aimZSign * 0.42], color: "#1c222d" },
    { shape: { kind: "box", size: [0.24, 2.75, 0.24] }, pos: [0.52, 0.05, -aimZSign * 0.42], color: "#1c222d" },
    { shape: { kind: "box", size: [0.18, 2.05, 0.18] }, pos: [-0.54, -0.40, -aimZSign * 0.72], rot: [aimZSign * 0.38, 0, 0], color: "#4d596b" },
    { shape: { kind: "box", size: [0.18, 2.05, 0.18] }, pos: [0.54, -0.40, -aimZSign * 0.72], rot: [aimZSign * 0.38, 0, 0], color: "#4d596b" },
    { shape: { kind: "box", size: [1.18, 0.14, 0.16] }, pos: [0, 0.92, -aimZSign * 0.42], color: "#475569" },
    { shape: { kind: "box", size: [1.18, 0.14, 0.16] }, pos: [0, -0.78, -aimZSign * 0.42], color: "#475569" },
    { shape: { kind: "box", size: [0.15, 2.1, 0.15] }, pos: [-0.52, 0.08, aimZSign * 0.34], color: "#1c2c38" },
    { shape: { kind: "box", size: [0.15, 2.1, 0.15] }, pos: [0.52, 0.08, aimZSign * 0.34], color: "#1c2c38" },
    { shape: { kind: "box", size: [0.12, 0.68, 0.78] }, pos: [-0.62, 0.56, 0], color: "#161b24" },
    { shape: { kind: "box", size: [0.05, 0.46, 0.62] }, pos: [-0.69, 0.60, 0], color: "#142a3a" },
    { shape: { kind: "cyl", r: 0.16, h: 0.06, seg: 8 }, pos: [-0.64, -0.42, -0.24], rot: [0, 0, PI / 2], color: PAL.white },
    { shape: { kind: "cyl", r: 0.16, h: 0.06, seg: 8 }, pos: [-0.64, -0.42, 0.24], rot: [0, 0, PI / 2], color: PAL.yellow },
    { shape: { kind: "box", size: [1.25, 0.24, 1.32] }, pos: [0, 1.42, 0], color: "#27303e" },
    { shape: { kind: "cyl", r: 0.16, h: 0.24, seg: 8 }, pos: [0, 1.64, 0], color: "#3d241c" },
  ];

  out.push({
    id: `${id}:tower`,
    groupId: id,
    shape: { kind: "box", size: [1.14, 2.75, 1.02] },
    pos: labPos(lx, 2.12, lz),
    color: "#364152",
    mass: 240,
    area: 3.4,
    breakForce: 58000,
    supportId: `${id}:base`,
    subParts: towerSubs,
  });

  // 4 SEPARATE breakable copper induction coils (each coil rips off individually before the tower!)
  const coilRadii = [0.78, 0.68, 0.58, 0.48];
  const coilOffsets = [0.48, 0.74, 1.00, 1.24];
  const coilColors = ["#d9822b", "#b86b24", "#d9822b", "#e59a42"];
  coilRadii.forEach((r, ci) => {
    out.push({
      id: `${id}:coil_${ci}`,
      groupId: id,
      shape: { kind: "cyl", r, h: 0.16, seg: 8 },
      pos: labPos(lx, 1.97, lz + aimZSign * coilOffsets[ci]),
      rot: [PI / 2, 0, 0],
      color: coilColors[ci],
      mass: 22 - ci * 2,
      area: 0.9,
      // Front-most coil breaks earliest (late S03 / early S04), peeling back one by one!
      breakForce: 4800 - ci * 550,
      supportId: `${id}:tower`,
    });
  });

  // Breakable accelerator nozzle + focusing claw ring
  out.push({
    id: `${id}:nozzle`,
    groupId: id,
    shape: { kind: "cyl", r: 0.34, h: 0.26, seg: 8 },
    pos: labPos(lx, 1.97, lz + aimZSign * 1.44),
    rot: [PI / 2, 0, 0],
    color: "#2b4252",
    mass: 16,
    area: 0.6,
    breakForce: 3200,
    supportId: `${id}:tower`,
    subParts: [
      { shape: { kind: "box", size: [0.12, 0.48, 0.44] }, pos: [0, 0.36, 0], color: "#526074" },
      { shape: { kind: "box", size: [0.12, 0.48, 0.44] }, pos: [0, -0.36, 0], color: "#526074" },
      { shape: { kind: "box", size: [0.44, 0.12, 0.44] }, pos: [-0.36, 0, 0], color: "#526074" },
      { shape: { kind: "box", size: [0.44, 0.12, 0.44] }, pos: [0.36, 0, 0], color: "#526074" },
    ],
  });

  return out;
}

/** Builds ~190 finely-subdivided destructible pieces for Fred's garage lab (piece-by-piece shattering + 36+ micro-props!). */
export function buildLabV007Pieces(): DestructiblePieceDef[] {
  const out: DestructiblePieceDef[] = [];

  // 1. Twin emitter machines with individually breakable copper coils & nozzles
  out.push(...makeDetailedEmitterV007("emN", 2.7, -3.85, 1));
  out.push(...makeDetailedEmitterV007("emS", 2.7, 3.85, -1));

  // 2. Central floor pedestal + 4-segment breakable overhead gantry bridge (never flies as one 8m bar!)
  out.push({
    id: "lab:pedestal",
    groupId: "lab",
    shape: { kind: "cyl", r: 1.5, h: 0.24, seg: 8 },
    pos: labPos(2.7, 0.16, 0),
    color: "#2b3340",
    mass: 520,
    area: 2.2,
    breakForce: 91000,
    subParts: [
      { shape: { kind: "cyl", r: 1.08, h: 0.08, seg: 8 }, pos: [0, 0.14, 0], color: "#7fe9ff", glow: true },
      { shape: { kind: "cyl", r: 1.65, h: 0.06, seg: 8 }, pos: [0, -0.06, 0], color: PAL.yellow },
    ],
  });
  [-2.85, -0.95, 0.95, 2.85].forEach((lz, i) => {
    const isCenter = i === 1 || i === 2;
    out.push({
      id: `lab:gantry_${i}`,
      groupId: "lab",
      shape: { kind: "box", size: [0.55, 0.36, 1.88] },
      pos: labPos(2.7, 3.68, lz),
      color: "#222936",
      mass: 45,
      area: 1.1,
      breakForce: isCenter ? 5400 : 7200,
      subParts: isCenter && i === 1 ? [
        { shape: { kind: "cyl", r: 0.58, h: 0.24, seg: 8 }, pos: [0, -0.20, 0.92], color: "#d9822b" },
        { shape: { kind: "cyl", r: 0.38, h: 0.14, seg: 8 }, pos: [0, -0.34, 0.92], color: "#7fe9ff", glow: true },
      ] : [{ shape: { kind: "box", size: [0.62, 0.07, 1.82] }, pos: [0, 0.19, 0], color: PAL.yellow }],
    });
  });

  // 3. Control console desk + dual monitors + keyboard/coffee mug/clipboard
  out.push({
    id: "lab:desk",
    groupId: "lab:console",
    shape: { kind: "box", size: [0.95, 0.92, 2.8] },
    pos: labPos(-1.2, 0.52, -1.2),
    color: "#3f4a5a",
    mass: 115,
    area: 2.8,
    breakForce: 8050,
    subParts: [
      { shape: { kind: "box", size: [1.04, 0.08, 2.92] }, pos: [0, 0.48, 0], color: "#232b36" },
      { shape: { kind: "box", size: [0.42, 0.18, 2.2] }, pos: [-0.15, 0.58, 0], rot: [0, 0, -0.35], color: "#1c222b" },
      { shape: { kind: "box", size: [0.08, 0.06, 0.35] }, pos: [-0.24, 0.66, -0.65], color: "#22c55e", glow: true },
      { shape: { kind: "box", size: [0.08, 0.06, 0.35] }, pos: [-0.24, 0.66, -0.15], color: "#7fe9ff", glow: true },
      { shape: { kind: "box", size: [0.08, 0.06, 0.35] }, pos: [-0.24, 0.66, 0.35], color: "#f59e0b", glow: true },
      { shape: { kind: "box", size: [0.22, 0.14, 0.28] }, pos: [-0.15, 0.62, 0.95], color: PAL.red },
      { shape: { kind: "box", size: [0.06, 0.28, 0.06] }, pos: [-0.15, 0.78, 0.95], rot: [0, 0, -0.25], color: PAL.white },
    ],
  });
  out.push({
    id: "lab:mon1",
    groupId: "lab:console",
    shape: { kind: "box", size: [0.12, 0.56, 0.88] },
    pos: labPos(-0.98, 1.34, -1.75),
    color: "#1f2630",
    mass: 9,
    area: 0.65,
    breakForce: 115,
    subParts: [
      { shape: { kind: "box", size: [0.04, 0.44, 0.76] }, pos: [-0.06, 0, 0], color: "#0b2540" },
      { shape: { kind: "box", size: [0.05, 0.05, 0.62] }, pos: [-0.08, 0.08, 0], color: "#7fe9ff", glow: true },
      { shape: { kind: "box", size: [0.05, 0.05, 0.44] }, pos: [-0.08, -0.06, -0.06], color: "#22c55e", glow: true },
    ],
  });
  out.push({
    id: "lab:mon2",
    groupId: "lab:console",
    shape: { kind: "box", size: [0.12, 0.48, 0.78] },
    pos: labPos(-0.98, 1.30, -0.82),
    color: "#1f2630",
    mass: 8,
    area: 0.6,
    breakForce: 105,
    subParts: [
      { shape: { kind: "box", size: [0.04, 0.36, 0.66] }, pos: [-0.06, 0, 0], color: "#2a1215" },
      { shape: { kind: "box", size: [0.05, 0.07, 0.52] }, pos: [-0.08, 0.04, 0], color: "#ff9e2c", glow: true },
      { shape: { kind: "box", size: [0.05, 0.05, 0.38] }, pos: [-0.08, -0.08, 0.04], color: PAL.red, glow: true },
    ],
  });

  // 4. IN-FRAME SMALL MOVING PROPS NEAR THE MACHINE (38 pieces: coins, wrenches, bolts, spools, chai cup, parts crates!)
  // Right on the console desk, around the pedestal, and along the shutter base — immediately visible in Fred's POV!
  const looseProps: [number, number, number, string, V3, number, number][] = [
    // On console desk (right in front of Fred!)
    [-1.02, 1.04, -0.25, PAL.yellow, [0.12, 0.03, 0.12], 0.15, 0.08], // ₹5 coin #1
    [-0.86, 1.04, -0.05, "#d4af37", [0.08, 0.04, 0.22], 0.18, 0.09],  // brass keys
    [-1.12, 1.08, -0.46, "#c9ced4", [0.12, 0.15, 0.12], 0.35, 0.18],  // steel chai tumbler
    [-0.96, 1.03, -2.25, "#e8e1d4", [0.28, 0.03, 0.36], 0.25, 0.12],  // clipboard
    [-1.18, 1.06, -2.05, "#e0483f", [0.16, 0.08, 0.24], 0.45, 0.22],  // multimeter
    // Around the central pedestal & emitter floor (visible dead-center in S01-S02!)
    [0.85, 0.12, 1.25, PAL.yellow, [0.14, 0.03, 0.14], 0.15, 0.08],   // ₹5 coin #2
    [1.10, 0.12, -1.40, "#e9e4d8", [0.24, 0.03, 0.30], 0.20, 0.10],   // blueprint sheet #1
    [1.45, 0.12, 1.75, "#e9e4d8", [0.22, 0.03, 0.28], 0.20, 0.11],    // blueprint sheet #2
    [1.60, 0.12, -0.85, "#94a3b8", [0.09, 0.04, 0.38], 0.30, 0.14],   // steel wrench #1
    [1.75, 0.12, 0.95, "#94a3b8", [0.08, 0.04, 0.34], 0.28, 0.15],    // steel wrench #2
    [0.95, 0.14, -0.55, "#d9822b", [0.20, 0.16, 0.20], 0.55, 0.30],   // copper wire spool #1
    [1.25, 0.14, 0.65, "#d9822b", [0.18, 0.15, 0.18], 0.50, 0.32],    // copper wire spool #2
    [2.05, 0.12, -1.70, "#d4af37", [0.10, 0.05, 0.10], 0.18, 0.10],   // brass nut
    [2.15, 0.12, 1.65, "#64748b", [0.12, 0.05, 0.12], 0.20, 0.12],    // hex bolt
    [0.55, 0.16, 2.05, "#e0483f", [0.34, 0.22, 0.44], 2.4, 24],       // small red tool case
    [0.65, 0.16, -2.15, "#3b7fd4", [0.32, 0.22, 0.42], 2.2, 26],      // small blue spare box
    // Stacked labelled parts crates in front-left & front-right corners (right in Fred's view!)
    [4.45, 0.28, -2.45, "#c98a5e", [0.58, 0.46, 0.58], 8.0, 95],      // crate COILS
    [4.45, 0.74, -2.45, "#3b7fd4", [0.50, 0.40, 0.50], 6.5, 80],      // crate FUSES
    [4.45, 0.28, -1.72, "#58b04a", [0.54, 0.42, 0.54], 7.5, 90],      // crate SPARES
    [4.45, 0.28, 2.45, "#c98a5e", [0.58, 0.46, 0.58], 8.0, 95],       // crate COPPER
    [4.45, 0.74, 2.45, "#e0483f", [0.50, 0.40, 0.50], 6.5, 82],       // crate TOOLS
    [4.45, 0.28, 1.72, "#f4d35e", [0.54, 0.42, 0.54], 7.0, 88],       // crate HAZARD
    // Red toolboxes & blue plastic drum near the emitters
    [0.35, 0.26, 3.15, PAL.red, [0.38, 0.36, 0.68], 11, 145],
    [0.45, 0.26, -3.15, PAL.red, [0.36, 0.34, 0.62], 10, 138],
    [4.35, 0.46, 3.35, "#2f6f9e", [0.46, 0.78, 0.46], 14, 190],
    [4.35, 0.46, -3.35, "#d9822b", [0.46, 0.78, 0.46], 14, 195],
  ];
  looseProps.forEach(([lx, ly, lz, col, sz, mass, bf], i) => {
    out.push({
      id: `lab:prop_${i}`,
      groupId: "lab:micro",
      shape: { kind: "box", size: sz },
      pos: labPos(lx, ly, lz),
      color: col,
      mass,
      area: Math.max(0.12, sz[0] * sz[2] * 2),
      breakForce: bf,
    });
  });

  // Extra 12 tiny scatter bolts/washers/coins right near the central pedestal for lively S01 orbital swarm
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * PI * 2 + random(`lm_a_${i}`) * 0.4;
    const rad = 1.65 + random(`lm_r_${i}`) * 1.35;
    out.push({
      id: `lab:bolt_${i}`,
      groupId: "lab:micro",
      shape: { kind: "box", size: [0.09, 0.04, 0.14] },
      pos: labPos(2.7 + Math.cos(a) * rad, 0.12, Math.sin(a) * rad),
      color: i % 3 === 0 ? PAL.yellow : i % 3 === 1 ? "#d4af37" : "#94a3b8",
      mass: 0.14,
      area: 0.1,
      breakForce: 0.08 + i * 0.015,
    });
  }

  // 5. FRONT CORRUGATED STEEL SHUTTER: 6 cols × 4 rows = 24 INDIVIDUAL PANELS (breaks piece-by-piece from center outward!)
  const shCols = 6, shRows = 4;
  const shW = 8.4 / shCols; // 1.4 m
  const shH = 3.6 / shRows; // 0.9 m
  for (let r = 0; r < shRows; r++) {
    for (let c = 0; c < shCols; c++) {
      const lz = -4.2 + (c + 0.5) * shW;
      const ly = 0.25 + (r + 0.5) * shH;
      const distC = Math.hypot(lz, ly - 1.9);
      out.push({
        id: `lab:shutter_${r}_${c}`,
        groupId: "lab:door",
        shape: { kind: "box", size: [0.16, shH - 0.03, shW - 0.03] },
        pos: labPos(5.9, ly, lz),
        color: (r + c) % 2 === 0 ? "#8a98a8" : "#9ba8b8",
        mass: 11,
        area: 1.55,
        // Center panels closest to singularity rip inward FIRST during S03, outer panels follow piece-by-piece!
        breakForce: 480 + distC * 165 + random(`shbf_${r}_${c}`) * 90,
        subParts: [
          { shape: { kind: "box", size: [0.22, 0.06, shW - 0.06] }, pos: [0, 0.22, 0], color: "#5c6878" },
          { shape: { kind: "box", size: [0.22, 0.06, shW - 0.06] }, pos: [0, -0.22, 0], color: "#5c6878" },
        ],
      });
    }
  }

  // Front concrete piers & lintel subdivided into 14 individual masonry blocks (NO giant intact beams!)
  for (let r = 0; r < 4; r++) {
    const ly = 0.55 + r * 1.1;
    out.push({
      id: `lab:pierN_${r}`, groupId: "lab:walls", shape: { kind: "box", size: [0.42, 1.06, 2.2] },
      pos: labPos(5.9, ly, -5.4), color: r % 2 ? "#d4cec2" : "#ccc6ba", mass: 95, area: 2.4,
      breakForce: 9200 + r * 1100,
    });
    out.push({
      id: `lab:pierS_${r}`, groupId: "lab:walls", shape: { kind: "box", size: [0.42, 1.06, 2.2] },
      pos: labPos(5.9, ly, 5.4), color: r % 2 ? "#d4cec2" : "#ccc6ba", mass: 95, area: 2.4,
      breakForce: 9200 + r * 1100,
    });
  }
  for (let c = 0; c < 6; c++) {
    const lz = -4.2 + (c + 0.5) * 1.4;
    out.push({
      id: `lab:lintel_${c}`, groupId: "lab:walls", shape: { kind: "box", size: [0.42, 0.72, 1.37] },
      pos: labPos(5.9, 4.18, lz), color: "#c4bdb0", mass: 55, area: 1.1,
      breakForce: 5400 + Math.abs(lz) * 620,
    });
  }

  // 6. SIDE CONCRETE WALLS: 6 cols × 3 rows = 18 INDIVIDUAL MASONRY BLOCKS PER SIDE (36 total!)
  const wCols = 6, wRows = 3;
  const wLen = 10.2 / wCols; // 1.7 m
  const wH = 4.5 / wRows;    // 1.5 m
  for (const side of [-1, 1] as const) {
    for (let r = 0; r < wRows; r++) {
      for (let c = 0; c < wCols; c++) {
        const lx = -4.4 + (c + 0.5) * wLen;
        const ly = (r + 0.5) * wH;
        const dist = Math.hypot(lx - 2.7, ly - 1.9);
        out.push({
          id: `lab:wall_${side > 0 ? "S" : "N"}_${r}_${c}`,
          groupId: "lab:walls",
          shape: { kind: "box", size: [wLen - 0.03, wH - 0.03, 0.4] },
          pos: labPos(lx, ly, side * 6.45),
          color: (r + c) % 2 === 0 ? "#dfd9cd" : "#d5cfc2",
          mass: 76,
          area: 2.55,
          // Blocks closest to the black hole break FIRST in S04, peeling outward block-by-block!
          breakForce: 7800 + dist * 1250 + random(`wbf_${side}_${r}_${c}`) * 600,
        });
      }
    }
  }

  // 7. CEILING FLUORESCENT LIGHTS (6 smaller breakable tube fixtures!)
  [3.6, 0.6, -2.4].forEach((lx, i) => {
    [-1.1, 1.1].forEach((lz, j) => {
      out.push({
        id: `lab:light_${i}_${j}`,
        groupId: "lab:lights",
        shape: { kind: "box", size: [0.28, 0.12, 1.4] },
        pos: labPos(lx, 4.32, lz),
        color: "#eef8ff",
        glow: true,
        mass: 4.5,
        area: 0.55,
        breakForce: 175 + i * 28 + j * 14,
      });
    });
  });

  // 8. ROOF: 4 × 5 = 20 INDIVIDUAL ROOF SLABS (each 2.65×2.55 m — triggers 16-chunk rubble shatter on break!)
  const rCols = 4, rRows = 5;
  const rX = 10.8 / rCols; // 2.7 m
  const rZ = 13.0 / rRows; // 2.6 m
  for (let ix = 0; ix < rCols; ix++) {
    for (let iz = 0; iz < rRows; iz++) {
      const lx = -4.6 + (ix + 0.5) * rX;
      const lz = -6.5 + (iz + 0.5) * rZ;
      const dist = Math.hypot(lx - 2.7, lz);
      out.push({
        id: `lab:roof_${ix}_${iz}`,
        groupId: "lab:roof",
        shape: { kind: "box", size: [rX - 0.04, 0.34, rZ - 0.04] },
        pos: labPos(lx, 4.62, lz),
        color: (ix + iz) % 2 === 0 ? "#6b7685" : "#606a78",
        mass: 92,
        area: 6.8,
        // Directly overhead slabs peel FIRST in S04, then shatter into 16 rubble chunks each as they spiral in!
        breakForce: 10500 + dist * 1450 + random(`rbf_${ix}_${iz}`) * 800,
      });
    }
  }

  return out;
}

/** In-frame v005-style tiny details (PixelTex signs, whiteboard, safety posters, MCB box, floor tiles, cables).
 *  Clears props labels before S02 (when monitors/crates lift) and wall/emitter labels before S04 (when walls peel). */
export const LabV007Details: React.FC<{ propsIntact?: boolean; wallsIntact?: boolean }> = memo(({ propsIntact = true, wallsIntact = true }) => {
  const floorTex = texMat(tiled(tileTex("#7d8694", "labf"), 12, 14), "v007LabFloor");
  const coilATex = texMat(signTex("COIL A · 440 V", { bg: "#f4d35e", fg: "#1f2226", hindi: "खतरा · MAGNETIC", border: "#1f2226", w: 256, h: 128 }), "v007CoilA");
  const coilBTex = texMat(signTex("COIL B · 440 V", { bg: "#f4d35e", fg: "#1f2226", hindi: "खतरा · MAGNETIC", border: "#1f2226", w: 256, h: 128 }), "v007CoilB");
  const dangerTex = texMat(signTex("HIGH VOLTAGE", { bg: "#e0483f", fg: "#ffffff", hindi: "खतरा · DO NOT ENTER", border: "#f4d35e", w: 256, h: 160 }), "v007Danger");
  const boardT = texMat(boardTex(["r_s = 2GM / c²", "M = 10¹² kg → 3 fm", "HAWKING: 356 MW", "DO NOT OVERLOAD!"], { bg: "#f4f4ef", fg: "#1d3557", accent: "#e0483f", w: 512, h: 320 }), "v007Board");
  const screen1 = texMat(boardTex(["CONTAINMENT: OK", "FIELD: 18.4 TESLA", "CORE: 27 °C"], { bg: "#081c2e", fg: "#7fe9ff", accent: "#22c55e", w: 256, h: 160 }), "v007Scr1");
  const screen2 = texMat(boardTex(["GRAVITY @ 2m", "ALERT THRESHOLD", "10¹⁴ kg CROSSOVER"], { bg: "#1c0d14", fg: "#ffb060", accent: "#ff5a6e", w: 256, h: 160 }), "v007Scr2");
  const crateTag = (txt: string, bg: string) => texMat(signTex(txt, { bg, fg: "#ffffff", border: "#ffffff", w: 128, h: 48 }), `v007Cr${txt}`);

  return (
    <group>
      {/* Detailed tiled concrete garage floor + driveway apron */}
      <mesh position={labPos(0.6, 0.045, 0)} receiveShadow material={floorTex}>
        <boxGeometry args={[11.2, 0.08, 13.2]} />
      </mesh>
      <mesh position={[-10.4, 0.045, 5.0]} receiveShadow material={flatMat("#8c95a3")}>
        <boxGeometry args={[6.8, 0.09, 8.6]} />
      </mesh>

      {/* Yellow/black hazard safety perimeter strips painted around the central containment pedestal */}
      {[-1.95, 1.95].map((dz, i) => (
        <Box key={`hz${i}`} p={labPos(2.7, 0.09, dz)} s={[3.8, 0.015, 0.16]} c={PAL.yellow} shadow={false} />
      ))}
      {[-1.95, 1.95].map((dx, i) => (
        <Box key={`hx${i}`} p={labPos(2.7 + dx, 0.09, 0)} s={[0.16, 0.015, 3.8]} c={PAL.yellow} shadow={false} />
      ))}

      {/* Existing free-standing LabDetail (almirah, tool chest, matka, floor cables) */}
      <LabDetail origin={LAB_ORIGIN} />

      {/* IN-FRAME WALL & EMITTER LABELS (mounted on emitter bases & front piers — clear when walls/piers break in S04) */}
      {wallsIntact && (
        <group>
          {/* Warning placards right on the Fred-facing (-X) front of both emitter bases */}
          <mesh position={labPos(1.52, 0.62, -3.85)} rotation={[0, -PI / 2, 0]} material={coilATex}>
            <boxGeometry args={[0.85, 0.42, 0.02]} />
          </mesh>
          <mesh position={labPos(1.52, 0.62, 3.85)} rotation={[0, -PI / 2, 0]} material={coilBTex}>
            <boxGeometry args={[0.85, 0.42, 0.02]} />
          </mesh>

          {/* IN-FRAME whiteboard with black hole equations on the front-left pier (visible right behind Emitter N!) */}
          <group position={labPos(5.62, 2.25, -4.95)} rotation={[0, -PI / 2, 0]}>
            <Box p={[0, 0, -0.02]} s={[1.65, 1.05, 0.04]} c="#c9ced4" />
            <mesh position={[0, 0, 0.01]} material={boardT}><boxGeometry args={[1.55, 0.95, 0.01]} /></mesh>
            <Box p={[0, -0.54, 0.05]} s={[1.2, 0.04, 0.08]} c="#9aa1a8" />
          </group>

          {/* IN-FRAME Indian High Voltage danger poster + MCB breaker panel on the front-right pier! */}
          <mesh position={labPos(5.65, 2.55, 4.95)} rotation={[0, -PI / 2, 0]} material={dangerTex}>
            <boxGeometry args={[1.15, 0.72, 0.02]} />
          </mesh>
          <group position={labPos(5.64, 1.55, 4.95)} rotation={[0, -PI / 2, 0]}>
            <Box p={[0, 0, 0]} s={[0.62, 0.78, 0.14]} c="#475569" />
            <Box p={[0, 0.05, 0.08]} s={[0.48, 0.52, 0.02]} c="#1e293b" shadow={false} />
            {[-0.14, -0.05, 0.05, 0.14].map((x, k) => (
              <Box key={k} p={[x, 0.12, 0.10]} s={[0.05, 0.10, 0.03]} c={k === 0 ? PAL.red : "#22c55e"} shadow={false} />
            ))}
            <Cyl p={[0, -0.14, 0.09]} r={0.08} h={0.04} c="#f4d35e" rot={[PI / 2, 0, 0]} seg={8} />
          </group>
        </group>
      )}

      {/* IN-FRAME MONITOR SCREENS & CRATE TAGS (clear right before S02 lifts the monitors & crates!) */}
      {propsIntact && (
        <group>
          <mesh position={labPos(-1.05, 1.34, -1.75)} rotation={[0, -PI / 2, 0]} material={screen1}>
            <boxGeometry args={[0.74, 0.42, 0.015]} />
          </mesh>
          <mesh position={labPos(-1.05, 1.30, -0.82)} rotation={[0, -PI / 2, 0]} material={screen2}>
            <boxGeometry args={[0.64, 0.34, 0.015]} />
          </mesh>
          <mesh position={labPos(4.15, 0.28, -2.45)} rotation={[0, -PI / 2, 0]} material={crateTag("COILS", "#2b4570")}>
            <boxGeometry args={[0.36, 0.14, 0.01]} />
          </mesh>
          <mesh position={labPos(4.19, 0.74, -2.45)} rotation={[0, -PI / 2, 0]} material={crateTag("FUSES", "#8a2f3b")}>
            <boxGeometry args={[0.32, 0.13, 0.01]} />
          </mesh>
          <mesh position={labPos(4.15, 0.28, 2.45)} rotation={[0, -PI / 2, 0]} material={crateTag("COPPER", "#2f7a3a")}>
            <boxGeometry args={[0.36, 0.14, 0.01]} />
          </mesh>
          <mesh position={labPos(4.19, 0.74, 2.45)} rotation={[0, -PI / 2, 0]} material={crateTag("TOOLS", "#1f2630")}>
            <boxGeometry args={[0.32, 0.13, 0.01]} />
          </mesh>
        </group>
      )}
    </group>
  );
});

/** Animated mechanical startup parts strictly coupled to `emittersIntact` & `consoleIntact` (ZERO floating parts!).
 *  Shows: 3 console buttons lighting sequentially + lever flipping, spinning cooling fans on both emitters,
 *  sweeping analog dial needles (0 -> redline), rotating pedestal stabilization ring, and live console waveform bars. */
export const LabStartupAnim: React.FC<{
  t: number;
  powerUp: number;
  alarm: number;
  emittersIntact: boolean;
  consoleIntact: boolean;
}> = ({ t, powerUp, alarm, emittersIntact, consoleIntact }) => {
  const spinAngle = powerUp > 0.01 ? t * (1.2 + powerUp * 11.5 + alarm * 6.0) : 0;
  const dialSweep = powerUp * 2.2 + (alarm > 0.1 ? Math.sin(t * 24) * 0.25 : 0);
  const leverTilt = powerUp > 0.2 ? 0.55 : -0.25;
  const b1 = powerUp > 0.05;
  const b2 = powerUp > 0.35;
  const b3 = powerUp > 0.65;

  return (
    <group>
      {/* CONSOLE ANIMATED BUTTONS, LEVER & LIVE WAVEFORM BARS */}
      {consoleIntact && (
        <group>
          {/* 3 sequential glowing console button caps */}
          <mesh position={labPos(-1.42, 1.22, -1.85)}>
            <boxGeometry args={[0.10, 0.06, 0.26]} />
            <meshBasicMaterial color={b1 ? "#22c55e" : "#153020"} toneMapped={!b1} />
          </mesh>
          <mesh position={labPos(-1.42, 1.22, -1.35)}>
            <boxGeometry args={[0.10, 0.06, 0.26]} />
            <meshBasicMaterial color={b2 ? "#7fe9ff" : "#142a3a"} toneMapped={!b2} />
          </mesh>
          <mesh position={labPos(-1.42, 1.22, -0.85)}>
            <boxGeometry args={[0.10, 0.06, 0.26]} />
            <meshBasicMaterial color={b3 ? (alarm > 0.2 ? "#ff384c" : "#ffb060") : "#362516"} toneMapped={!b3} />
          </mesh>
          {/* Pivoting ignition lever */}
          <group position={labPos(-1.35, 1.18, -0.25)} rotation={[0, 0, leverTilt]}>
            <mesh position={[0, 0.16, 0]} material={flatMat(PAL.white)}>
              <boxGeometry args={[0.05, 0.30, 0.05]} />
            </mesh>
            <mesh position={[0, 0.32, 0]}>
              <boxGeometry args={[0.10, 0.10, 0.16]} />
              <meshBasicMaterial color={alarm > 0.2 ? "#ff384c" : "#e0483f"} toneMapped={false} />
            </mesh>
          </group>
          {/* Live animated telemetry bars floating flush on console monitor 1 */}
          {powerUp > 0.05 && Array.from({ length: 5 }, (_, k) => {
            const h = 0.06 + (0.14 + powerUp * 0.16) * (0.5 + 0.5 * Math.sin(t * (5 + k * 2.3) + k));
            return (
              <mesh key={`wb${k}`} position={labPos(-1.065, 1.18 + h * 0.5, -2.02 + k * 0.13)}>
                <boxGeometry args={[0.014, h, 0.07]} />
                <meshBasicMaterial color={alarm > 0.2 ? "#ff5a6e" : "#7fe9ff"} toneMapped={false} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* EMITTER MOVING DIAL NEEDLES, SPINNING TURBINE FANS & PEDESTAL RING (cut off immediately when emitters break!) */}
      {emittersIntact && (
        <group>
          {([-3.85, 3.85] as const).map((lz, idx) => {
            const sign = idx === 0 ? 1 : -1;
            return (
              <group key={`em_anim_${idx}`}>
                {/* Sweeping analog pressure dial needles on both tower faces (-X facing Fred) */}
                {[-0.24, 0.24].map((dz, di) => (
                  <group
                    key={`nd_${di}`}
                    position={labPos(2.01, 1.70, lz + dz)}
                    rotation={[dialSweep * (di === 0 ? 1.0 : 0.85) - 1.1, 0, 0]}
                  >
                    <mesh position={[0, 0.055, 0]}>
                      <boxGeometry args={[0.025, 0.12, 0.022]} />
                      <meshBasicMaterial color={alarm > 0.2 ? "#ff384c" : "#e0483f"} toneMapped={false} />
                    </mesh>
                  </group>
                ))}

                {/* Spinning mechanical cooling fan / rotor mounted on emitter side facing Fred */}
                <group position={labPos(1.58, 1.08, lz)} rotation={[spinAngle * sign, 0, 0]}>
                  <mesh material={flatMat("#94a3b8")}><boxGeometry args={[0.04, 0.44, 0.07]} /></mesh>
                  <mesh material={flatMat("#94a3b8")}><boxGeometry args={[0.04, 0.07, 0.44]} /></mesh>
                  <mesh material={flatMat("#d9822b")}><boxGeometry args={[0.07, 0.14, 0.14]} /></mesh>
                </group>

                {/* Oscillating focusing piston ring right behind the nozzle */}
                <mesh
                  position={labPos(2.7, 1.97, lz + sign * (1.12 + Math.sin(t * (3 + powerUp * 10)) * 0.06 * powerUp))}
                  rotation={[PI / 2, spinAngle * 0.6 * sign, 0]}
                  material={flatMat("#e59a42")}
                >
                  <cylinderGeometry args={[0.52, 0.52, 0.08, 6]} />
                </mesh>
              </group>
            );
          })}

          {/* Rotating magnetic-stabilizer rotor ring on the central floor pedestal */}
          <group position={labPos(2.7, 0.32, 0)} rotation={[0, spinAngle * 0.45, 0]}>
            {[0, 1, 2, 3].map((k) => {
              const a = (k / 4) * PI * 2;
              return (
                <mesh key={k} position={[Math.cos(a) * 1.32, 0, Math.sin(a) * 1.32]} rotation={[0, -a, 0]} material={flatMat("#d9822b")}>
                  <boxGeometry args={[0.24, 0.10, 0.42]} />
                </mesh>
              );
            })}
          </group>
        </group>
      )}
    </group>
  );
};
