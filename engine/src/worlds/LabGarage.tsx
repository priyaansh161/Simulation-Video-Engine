// DETAILED SPIDER-MAN 2–INSPIRED RESIDENTIAL GARAGE LAB (Engine v4.5):
// Placed naturally on the west residential lawn/driveway at [-19.5, 0, 5] facing +X straight toward Main Avenue
// (replacing houseW1 — NEVER in the middle of the road!).
// Rich mechanical detail (pure flat-shaded PAL primitives, zero plain cubes):
//   - Two opposing Doc Ock–inspired Magnetic Containment Emitter Towers: 3 copper coils, heat-sink fins,
//     diagonal steel truss struts, hazard-striped power conduits, glowing cyan capacitor columns,
//     side-mounted circular pressure dials & LED status banks, and telescoping focusing vanes.
//   - Slanted Control Console Desk packed with glowing waveform monitors, analog gauges, sliders & red abort lever.
//   - Workbenches with micro-props (5-rupee coins, wrenches, bolts, keys, toolboxes, shelves).
//   - Concrete driveway connecting garage door straight to the Indian City Avenue outside!
import React from "react";
import * as THREE from "three";
import type { DestructiblePieceDef, PieceSubPart, V3 } from "../physics/sim";
import { PAL, flatMat } from "../three/Flat";
import { LabDetail } from "./WorldDetail";

// Garage origin sits on the west residential plot (x = -19.5, z = 5), facing +X toward Main Avenue (x = 0)!
export const LAB_ORIGIN: V3 = [-19.5, 0, 5.0];
// Central hovering singularity sits inside the garage at x = -16.8, y = 1.9, z = 5.0
export const LAB_SINGULARITY: V3 = [-16.8, 1.9, 5.0];

/** Helper: convert garage-local [lx (depth toward +X door), ly, lz (left/right)] to world [x, y, z]. */
const labPos = (lx: number, ly: number, lz: number): V3 => [
  LAB_ORIGIN[0] + lx,
  LAB_ORIGIN[1] + ly,
  LAB_ORIGIN[2] + lz,
];

function makeDetailedEmitterMachine(id: string, lx: number, lz: number, aimZSign: 1 | -1): DestructiblePieceDef[] {
  // aimZSign = +1 (north tower at z = -3.8 aiming +Z toward center), -1 (south tower at z = +3.8 aiming -Z toward center)
  const out: DestructiblePieceDef[] = [];

  // 1. Heavy bolted steel base pedestal with hazard stripes, cooling manifold, junction cabinet & dual analog gauges
  out.push({
    id: `${id}:base`,
    groupId: id,
    shape: { kind: "box", size: [2.1, 0.78, 1.8] },
    pos: labPos(lx, 0.44, lz),
    color: "#222936",
    mass: 420,
    area: 3.0,
    // Calibrated to mass * a_break (420 * 165) -> stays ROCK-SOLID through S01-S03, rips loose & swallowed in S04!
    breakForce: 69300,
    subParts: [
      { shape: { kind: "box", size: [2.4, 0.18, 2.05] }, pos: [0, -0.30, 0], color: "#151922" },
      // Floor anchor bolts
      { shape: { kind: "cyl", r: 0.08, h: 0.14, seg: 6 }, pos: [-1.05, -0.22, -0.85], color: "#94a3b8" },
      { shape: { kind: "cyl", r: 0.08, h: 0.14, seg: 6 }, pos: [-1.05, -0.22, 0.85], color: "#94a3b8" },
      { shape: { kind: "cyl", r: 0.08, h: 0.14, seg: 6 }, pos: [1.05, -0.22, -0.85], color: "#94a3b8" },
      { shape: { kind: "cyl", r: 0.08, h: 0.14, seg: 6 }, pos: [1.05, -0.22, 0.85], color: "#94a3b8" },
      // Hazard yellow-black bumper rails
      { shape: { kind: "box", size: [0.38, 0.14, 1.86] }, pos: [-0.62, -0.1, 0], color: PAL.yellow },
      { shape: { kind: "box", size: [0.38, 0.14, 1.86] }, pos: [0.62, -0.1, 0], color: PAL.yellow },
      // Heavy power junction cabinet + standby status LEDs facing Fred (-X) (lit sequentially by LabIgnitionSequence!)
      { shape: { kind: "box", size: [0.24, 0.50, 0.82] }, pos: [-1.08, 0.08, 0], color: "#343e4f" },
      { shape: { kind: "box", size: [0.06, 0.09, 0.09] }, pos: [-1.21, 0.20, -0.22], color: "#1c2b22" },
      { shape: { kind: "box", size: [0.06, 0.09, 0.09] }, pos: [-1.21, 0.20, 0.0], color: "#2b2518" },
      { shape: { kind: "box", size: [0.06, 0.09, 0.09] }, pos: [-1.21, 0.20, 0.22], color: "#2e1818" },
      // Dual circular white analog pressure dials with red indicator needles facing Fred (-X)
      { shape: { kind: "cyl", r: 0.14, h: 0.06, seg: 8 }, pos: [-1.18, -0.06, -0.18], rot: [0, 0, Math.PI / 2], color: PAL.white },
      { shape: { kind: "box", size: [0.04, 0.11, 0.03] }, pos: [-1.22, -0.03, -0.18], color: PAL.red },
      { shape: { kind: "cyl", r: 0.14, h: 0.06, seg: 8 }, pos: [-1.18, -0.06, 0.18], rot: [0, 0, Math.PI / 2], color: PAL.white },
      { shape: { kind: "box", size: [0.04, 0.11, 0.03] }, pos: [-1.22, -0.03, 0.18], rot: [0.5, 0, 0], color: "#22c55e" },
      // Armored floor cryo/power conduit pipes running inward toward central pedestal
      { shape: { kind: "cyl", r: 0.12, h: 1.5, seg: 6 }, pos: [-0.25, -0.24, aimZSign * 1.0], rot: [Math.PI / 2, 0, 0], color: "#d9822b" },
      { shape: { kind: "cyl", r: 0.09, h: 1.5, seg: 6 }, pos: [0.25, -0.24, aimZSign * 1.0], rot: [Math.PI / 2, 0, 0], color: "#64748b" },
    ],
  });

  // 2. Detailed Spider-Man 2–inspired Magnetic Containment Emitter Tower (4 tapered copper rings + A-frame struts + plasma rails)
  const towerSubs: PieceSubPart[] = [
    // Heavy A-frame dark-steel structural gantry columns & diagonal stabilizer struts
    { shape: { kind: "box", size: [0.24, 2.75, 0.24] }, pos: [-0.52, 0.05, -aimZSign * 0.42], color: "#1c222d" },
    { shape: { kind: "box", size: [0.24, 2.75, 0.24] }, pos: [0.52, 0.05, -aimZSign * 0.42], color: "#1c222d" },
    { shape: { kind: "box", size: [0.18, 2.05, 0.18] }, pos: [-0.54, -0.40, -aimZSign * 0.72], rot: [aimZSign * 0.38, 0, 0], color: "#4d596b" },
    { shape: { kind: "box", size: [0.18, 2.05, 0.18] }, pos: [0.54, -0.40, -aimZSign * 0.72], rot: [aimZSign * 0.38, 0, 0], color: "#4d596b" },
    // Cross-braced steel truss ribs
    { shape: { kind: "box", size: [1.18, 0.14, 0.16] }, pos: [0, 0.92, -aimZSign * 0.42], color: "#475569" },
    { shape: { kind: "box", size: [1.18, 0.14, 0.16] }, pos: [0, -0.78, -aimZSign * 0.42], color: "#475569" },
    // Standby vertical plasma capacitor housings (charged bottom-to-top by LabContainmentBeams!)
    { shape: { kind: "box", size: [0.15, 2.1, 0.15] }, pos: [-0.52, 0.08, aimZSign * 0.34], color: "#1c2c38" },
    { shape: { kind: "box", size: [0.15, 2.1, 0.15] }, pos: [0.52, 0.08, aimZSign * 0.34], color: "#1c2c38" },
    // Side-mounted telemetry oscilloscope & dial bank facing Fred (-X)!
    { shape: { kind: "box", size: [0.12, 0.68, 0.78] }, pos: [-0.62, 0.56, 0], color: "#161b24" },
    { shape: { kind: "box", size: [0.05, 0.46, 0.62] }, pos: [-0.69, 0.60, 0], color: "#142a3a" },
    { shape: { kind: "cyl", r: 0.16, h: 0.06, seg: 8 }, pos: [-0.64, -0.42, -0.24], rot: [0, 0, Math.PI / 2], color: PAL.white },
    { shape: { kind: "cyl", r: 0.16, h: 0.06, seg: 8 }, pos: [-0.64, -0.42, 0.24], rot: [0, 0, Math.PI / 2], color: PAL.yellow },
    // 4 graduated copper-gold Spider-Man 2 tritium-reactor induction coils aiming along Z toward singularity!
    { shape: { kind: "cyl", r: 0.78, h: 0.16, seg: 8 }, pos: [0, -0.15, aimZSign * 0.48], rot: [Math.PI / 2, 0, 0], color: "#d9822b" },
    { shape: { kind: "cyl", r: 0.68, h: 0.16, seg: 8 }, pos: [0, -0.15, aimZSign * 0.74], rot: [Math.PI / 2, 0, 0], color: "#b86b24" },
    { shape: { kind: "cyl", r: 0.58, h: 0.16, seg: 8 }, pos: [0, -0.15, aimZSign * 1.00], rot: [Math.PI / 2, 0, 0], color: "#d9822b" },
    { shape: { kind: "cyl", r: 0.48, h: 0.16, seg: 8 }, pos: [0, -0.15, aimZSign * 1.24], rot: [Math.PI / 2, 0, 0], color: "#e59a42" },
    // Dark steel heat-sink cooling rings between coils
    { shape: { kind: "box", size: [1.46, 0.12, 0.10] }, pos: [0, -0.15, aimZSign * 0.61], color: "#1c222d" },
    { shape: { kind: "box", size: [1.26, 0.12, 0.10] }, pos: [0, -0.15, aimZSign * 0.87], color: "#1c222d" },
    { shape: { kind: "box", size: [1.08, 0.12, 0.10] }, pos: [0, -0.15, aimZSign * 1.12], color: "#1c222d" },
    // Standby accelerator nozzle housing (energized by LabContainmentBeams) + 4 sleek focusing claw vanes!
    { shape: { kind: "cyl", r: 0.34, h: 0.24, seg: 8 }, pos: [0, -0.15, aimZSign * 1.44], rot: [Math.PI / 2, 0, 0], color: "#2b4252" },
    { shape: { kind: "box", size: [0.12, 0.48, 0.52] }, pos: [0, 0.30, aimZSign * 1.48], color: "#526074" },
    { shape: { kind: "box", size: [0.12, 0.48, 0.52] }, pos: [0, -0.60, aimZSign * 1.48], color: "#526074" },
    { shape: { kind: "box", size: [0.48, 0.12, 0.52] }, pos: [-0.46, -0.15, aimZSign * 1.48], color: "#526074" },
    { shape: { kind: "box", size: [0.48, 0.12, 0.52] }, pos: [0.46, -0.15, aimZSign * 1.48], color: "#526074" },
    // Overhead beacon dome housing (lights amber during power-up, flashes CRIMSON RED on failure!)
    { shape: { kind: "box", size: [1.25, 0.24, 1.32] }, pos: [0, 1.42, 0], color: "#27303e" },
    { shape: { kind: "cyl", r: 0.16, h: 0.24, seg: 8 }, pos: [0, 1.64, 0], color: "#3d241c" },
  ];

  out.push({
    id: `${id}:tower`,
    groupId: id,
    shape: { kind: "box", size: [1.14, 2.75, 1.02] },
    pos: labPos(lx, 2.12, lz),
    color: "#364152",
    mass: 260,
    area: 3.6,
    // Calibrated to mass * 140 -> holds steady while tools/lights break in S01-S03, rips inward & swallowed in S04!
    breakForce: 36400,
    supportId: `${id}:base`,
    subParts: towerSubs,
  });

  return out;
}

/**
 * Generates ~80 modular destructible pieces for Fred's Residential Garage Lab at [-19.5, 0, 5] facing +X!
 * Tuned breakForce ladder:
 *   S01 (1.7 G):  coins, wrenches, bolts, keys, papers lift immediately (breakForce 0.12)
 *   S02 (13.6 G): monitors, toolboxes, metal shelves tear loose (breakForce 80-280)
 *   S03 (85.1 G): ceiling lights shatter & corrugated garage door buckles inward (breakForce 1200-1850)
 *   S04 (510 G):  emitter towers, garage walls & roof slabs peel away revealing the Indian Avenue outside! (breakForce 3600-5600)
 */
export function buildLabGaragePieces(): DestructiblePieceDef[] {
  const out: DestructiblePieceDef[] = [];

  // 1. TWO OPPOSING DETAILED SPIDER-MAN 2 MAGNETIC CONTAINMENT TOWERS (flanking z = -3.8 and +3.8 at lx = +2.7)
  out.push(...makeDetailedEmitterMachine("emN", 2.7, -3.85, 1));
  out.push(...makeDetailedEmitterMachine("emS", 2.7, 3.85, -1));

  // 2. CENTRAL STEEL CONTAINMENT FLOOR PEDESTAL RING (at lx = +2.7, lz = 0) + OVERHEAD REACTOR GANTRY BRIDGE!
  out.push({
    id: "lab:pedestal",
    groupId: "lab",
    shape: { kind: "cyl", r: 1.5, h: 0.24, seg: 8 },
    pos: labPos(2.7, 0.16, 0),
    color: "#2b3340",
    mass: 520,
    area: 2.2,
    breakForce: 91000, // mass * 175 -> holds until S04 collapse!
    subParts: [
      { shape: { kind: "cyl", r: 1.08, h: 0.08, seg: 8 }, pos: [0, 0.14, 0], color: "#7fe9ff", glow: true },
      { shape: { kind: "cyl", r: 1.65, h: 0.06, seg: 8 }, pos: [0, -0.06, 0], color: PAL.yellow },
    ],
  });
  // Overhead steel magnetic-stabilizer arch linking the two emitter towers (Spider-Man 2 tritium reactor silhouette!)
  out.push({
    id: "lab:gantryArch",
    groupId: "lab",
    shape: { kind: "box", size: [0.55, 0.36, 7.8] },
    pos: labPos(2.7, 3.68, 0),
    color: "#222936",
    mass: 180,
    area: 4.0,
    breakForce: 25200, // mass * 140 -> collapses with emitter towers in S04!
    subParts: [
      { shape: { kind: "cyl", r: 0.65, h: 0.28, seg: 8 }, pos: [0, -0.22, 0], color: "#d9822b" },
      { shape: { kind: "cyl", r: 0.42, h: 0.16, seg: 8 }, pos: [0, -0.36, 0], color: "#7fe9ff", glow: true },
      { shape: { kind: "box", size: [0.64, 0.08, 7.6] }, pos: [0, 0.18, 0], color: PAL.yellow },
    ],
  });

  // 3. DETAILED SCI-FI CONTROL CONSOLE DESK RIGHT IN FRONT OF FRED (lx = -1.2, lz = -1.2)
  out.push({
    id: "lab:desk",
    groupId: "lab:console",
    shape: { kind: "box", size: [0.95, 0.92, 2.8] },
    pos: labPos(-1.2, 0.52, -1.2),
    color: "#3f4a5a",
    mass: 115,
    area: 2.8,
    breakForce: 8050, // mass * 70 -> tears loose in S03!
    subParts: [
      { shape: { kind: "box", size: [1.04, 0.08, 2.92] }, pos: [0, 0.48, 0], color: "#232b36" },
      // Slanted instrument panel with glowing cyan/amber/red status buttons & dial array!
      { shape: { kind: "box", size: [0.42, 0.18, 2.2] }, pos: [-0.15, 0.58, 0], rot: [0, 0, -0.35], color: "#1c222b" },
      { shape: { kind: "box", size: [0.08, 0.06, 0.35] }, pos: [-0.24, 0.66, -0.65], color: "#22c55e", glow: true },
      { shape: { kind: "box", size: [0.08, 0.06, 0.35] }, pos: [-0.24, 0.66, -0.15], color: "#7fe9ff", glow: true },
      { shape: { kind: "box", size: [0.08, 0.06, 0.35] }, pos: [-0.24, 0.66, 0.35], color: "#f59e0b", glow: true },
      // Caged red emergency lever
      { shape: { kind: "box", size: [0.22, 0.14, 0.28] }, pos: [-0.15, 0.62, 0.95], color: PAL.red },
      { shape: { kind: "box", size: [0.06, 0.28, 0.06] }, pos: [-0.15, 0.78, 0.95], rot: [0, 0, -0.25], color: PAL.white },
    ],
  });
  // Dual glowing telemetry & oscilloscope monitors (rip off & swallowed cleanly at S02!)
  out.push({
    id: "lab:mon1",
    groupId: "lab:console",
    shape: { kind: "box", size: [0.12, 0.56, 0.88] },
    pos: labPos(-0.98, 1.34, -1.75),
    color: "#1f2630",
    mass: 9,
    area: 0.65,
    breakForce: 126, // mass * 14 -> S02!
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
    breakForce: 112, // mass * 14 -> S02!
    subParts: [
      { shape: { kind: "box", size: [0.04, 0.36, 0.66] }, pos: [-0.06, 0, 0], color: "#2a1215" },
      { shape: { kind: "box", size: [0.05, 0.07, 0.52] }, pos: [-0.08, 0.04, 0], color: "#ff9e2c", glow: true },
      { shape: { kind: "box", size: [0.05, 0.05, 0.38] }, pos: [-0.08, -0.08, 0.04], color: PAL.red, glow: true },
    ],
  });

  // 4. WORKBENCH, RED TOOLBOXES, METAL SHELVING & MICRO-PROPS (lift at S01-S02!)
  out.push({
    id: "lab:benchS",
    groupId: "lab:bench",
    shape: { kind: "box", size: [3.2, 0.9, 1.1] },
    pos: labPos(-0.6, 0.5, 5.1),
    color: PAL.brown,
    mass: 95,
    area: 3.0,
    breakForce: 6650, // mass * 70 -> S03!
    subParts: [
      { shape: { kind: "box", size: [3.28, 0.08, 1.18] }, pos: [0, 0.46, 0], color: PAL.tan },
    ],
  });
  out.push({ id: "lab:toolbox1", groupId: "lab:tools", shape: { kind: "box", size: [0.38, 0.36, 0.68] }, pos: labPos(0.3, 1.16, 4.9), color: PAL.red, mass: 12, area: 0.45, breakForce: 168 });
  out.push({ id: "lab:toolbox2", groupId: "lab:tools", shape: { kind: "box", size: [0.36, 0.34, 0.62] }, pos: labPos(-0.5, 0.24, -4.6), color: PAL.red, mass: 11, area: 0.45, breakForce: 154 });
  out.push({
    id: "lab:shelfN",
    groupId: "lab:shelf",
    shape: { kind: "box", size: [2.4, 2.5, 0.85] },
    pos: labPos(-0.8, 1.3, -5.4),
    color: "#525e6e",
    mass: 55,
    area: 4.5,
    breakForce: 770, // mass * 14 -> S02!
    subParts: [
      { shape: { kind: "box", size: [0.72, 0.48, 0.65] }, pos: [-0.5, 0.75, 0.05], color: PAL.tan },
      { shape: { kind: "box", size: [0.65, 0.42, 0.62] }, pos: [0.45, 0.05, 0.05], color: PAL.blue },
      { shape: { kind: "box", size: [0.58, 0.38, 0.58] }, pos: [-0.2, -0.65, 0.05], color: PAL.orange },
    ],
  });

  const benchMicros: [number, number, number, string, V3][] = [
    [-1.0, 1.04, -0.25, PAL.yellow, [0.14, 0.03, 0.14]],
    [-0.8, 1.04, 0.05, "#d4af37", [0.08, 0.04, 0.22]],
    [-0.9, 1.04, 4.85, PAL.grey, [0.10, 0.05, 0.42]],
    [-1.4, 1.04, 4.75, PAL.grey, [0.09, 0.05, 0.36]],
    [0.8, 0.12, 1.6, PAL.yellow, [0.14, 0.03, 0.14]],
    [1.0, 0.12, -1.6, PAL.white, [0.22, 0.03, 0.28]],
    [1.4, 0.12, 2.0, PAL.white, [0.20, 0.03, 0.26]],
    [1.6, 0.12, -0.9, PAL.grey, [0.16, 0.06, 0.16]],
    [1.8, 0.12, 1.1, "#d4af37", [0.08, 0.04, 0.20]],
    [-0.3, 1.04, 4.9, PAL.yellow, [0.14, 0.03, 0.14]],
  ];
  benchMicros.forEach(([lx, ly, lz, col, sz], i) => {
    out.push({
      id: `lab:micro_${i}`,
      groupId: "lab:micro",
      shape: { kind: "box", size: sz },
      pos: labPos(lx, ly, lz),
      color: col,
      mass: 0.2,
      area: 0.12,
      breakForce: 0.12,
    });
  });

  // 5. FRONT CORRUGATED STEEL ROLL-UP GARAGE DOOR (at lx = +5.9 facing Main Avenue -> buckles inward at S03!)
  [0.85, 2.05, 3.25].forEach((y, i) => {
    out.push({
      id: `lab:door_${i}`,
      groupId: "lab:door",
      shape: { kind: "box", size: [0.18, 1.12, 8.4] },
      pos: labPos(5.9, y, 0),
      color: i === 1 ? "#8a98a8" : "#9ba8b8",
      mass: 65,
      area: 9.2,
      // mass * 55..65 -> buckles cleanly during S03 (85 G) while walls/roof still stand!
      breakForce: 3600 + i * 320,
      subParts: [
        { shape: { kind: "box", size: [0.24, 0.08, 8.3] }, pos: [0, 0.35, 0], color: "#5c6878" },
        { shape: { kind: "box", size: [0.24, 0.08, 8.3] }, pos: [0, -0.35, 0], color: "#5c6878" },
      ],
    });
  });
  out.push({ id: "lab:pierN", groupId: "lab:walls", shape: { kind: "box", size: [0.42, 4.4, 2.2] }, pos: labPos(5.9, 2.2, -5.4), color: "#d4cec2", mass: 420, area: 9.5, breakForce: 63000 });
  out.push({ id: "lab:pierS", groupId: "lab:walls", shape: { kind: "box", size: [0.42, 4.4, 2.2] }, pos: labPos(5.9, 2.2, 5.4), color: "#d4cec2", mass: 420, area: 9.5, breakForce: 63000 });
  out.push({ id: "lab:lintel", groupId: "lab:walls", shape: { kind: "box", size: [0.42, 0.72, 8.6] }, pos: labPos(5.9, 4.18, 0), color: "#c4bdb0", mass: 340, area: 6.2, breakForce: 51000 });

  // 6. SIDE CONCRETE GARAGE WALLS (mass * 145 -> stay 100% enclosed through S01-S03, cave in & swallowed at S04!)
  [4.0, 0.6, -2.8].forEach((lx, i) => {
    out.push({
      id: `lab:wallN_${i}`,
      groupId: "lab:walls",
      shape: { kind: "box", size: [3.3, 4.5, 0.4] },
      pos: labPos(lx, 2.25, -6.45),
      color: "#dfd9cd",
      mass: 460,
      area: 14.8,
      breakForce: 66000 + i * 3200,
      subParts: i === 1 ? [
        { shape: { kind: "box", size: [0.9, 0.7, 0.06] }, pos: [0, 0.4, 0.22], color: PAL.yellow },
        { shape: { kind: "box", size: [0.7, 0.35, 0.08] }, pos: [0, 0.4, 0.23], color: PAL.red },
      ] : undefined,
    });
    out.push({
      id: `lab:wallS_${i}`,
      groupId: "lab:walls",
      shape: { kind: "box", size: [3.3, 4.5, 0.4] },
      pos: labPos(lx, 2.25, 6.45),
      color: "#dfd9cd",
      mass: 460,
      area: 14.8,
      breakForce: 66000 + i * 3200,
    });
  });

  // 7. CEILING FLUORESCENT LIGHTS (shatter FIRST at S03: mass 8 * 42 = 336!) & ROOF SLABS (hold until S04: mass 620 * 155 = 96,100!)
  [3.6, 0.6, -2.4].forEach((lx, i) => {
    out.push({
      id: `lab:light_${i}`,
      groupId: "lab:lights",
      shape: { kind: "box", size: [0.32, 0.12, 2.8] },
      pos: labPos(lx, 4.32, 0),
      color: "#eef8ff",
      glow: true,
      mass: 8,
      area: 1.0,
      breakForce: 336 + i * 35,
    });
  });
  [4.0, 0.6, -2.8].forEach((lx, i) => {
    out.push({
      id: `lab:roof_${i}`,
      groupId: "lab:roof",
      shape: { kind: "box", size: [3.55, 0.35, 13.2] },
      pos: labPos(lx, 4.62, 0),
      color: "#6b7685",
      mass: 620,
      area: 44,
      // mass * 155 -> NEVER drops early at 1.7 G! Roof stays solidly overhead until S04 collapse, then gets swallowed!
      breakForce: 96000 + i * 4500,
    });
  });

  return out;
}

/** Concrete garage floor slab + driveway connecting residential garage directly to Main Avenue sidewalk! */
export const LabGarageFloor: React.FC<{ detail?: boolean }> = ({ detail = true }) => (
  <group>
    {detail && <LabDetail origin={LAB_ORIGIN} />}
    <mesh position={labPos(0.6, 0.04, 0)} receiveShadow material={flatMat("#7d8694")}>
      <boxGeometry args={[11.2, 0.08, 13.2]} />
    </mesh>
    {/* Concrete driveway apron connecting garage door (x = -13.6) cleanly to sidewalk (x = -7.2) */}
    <mesh position={[-10.4, 0.045, 5.0]} receiveShadow material={flatMat("#8c95a3")}>
      <boxGeometry args={[6.8, 0.09, 8.6]} />
    </mesh>
  </group>
);

/**
 * Theatrical Sequential Machine Ignition, Twin Extending Containment Beams,
 * Pinpoint Singularity Birth Light & Flashing Crimson Failure Alarm Beacons (Engine v4.5)!
 *   - `powerUp` (0..1): sequentially wakes up base LEDs -> cyan capacitor bars bottom-to-top -> telemetry screens -> nozzle glow!
 *   - `beamExtend` (0..1): fires both cyan containment beams inward from left & right nozzles until they collide dead-center!
 *   - `birthSpark` (0..1): dazzling pinpoint of white-cyan energy flaring at center right before the black hole core materializes!
 *   - `alarm` (0..1): flips beacons & overhead warning strobes to PULSING CRIMSON RED when containment fails!
 */
export const LabContainmentBeams: React.FC<{
  t: number;
  strength: number;
  powerUp?: number;
  beamExtend?: number;
  birthSpark?: number;
  alarm?: number;
  target?: V3;
}> = ({
  t,
  strength,
  powerUp = 1,
  beamExtend = 1,
  birthSpark = 0,
  alarm = 0,
  target = LAB_SINGULARITY,
}) => {
  const pu = Math.max(0, Math.min(1, powerUp));
  const be = Math.max(0, Math.min(1, beamExtend));
  const bs = Math.max(0, Math.min(1, birthSpark));
  const al = Math.max(0, Math.min(1, alarm));

  const flicker = 0.84 + 0.16 * Math.sin(t * 38) * Math.cos(t * 17);
  const op = Math.min(1, strength * flicker);
  const fullHalfSpan = 2.42;
  const curSpan = fullHalfSpan * be;
  // Crisp pulsing red alarm strobe (2.8 Hz) once containment fails!
  const alarmPulse = al > 0.02 ? (0.5 + 0.5 * Math.sin(t * 17.5)) * al : 0;

  return (
    <group>
      {/* Overhead warm lab lighting (dims slightly as red containment failure strobe takes over!) */}
      <pointLight position={labPos(0.8, 3.7, 0)} color="#e8f4ff" intensity={5.6 * (1 - alarmPulse * 0.45)} distance={20} decay={1.5} />

      {/* PULSING CRIMSON CONTAINMENT FAILURE ALARM LIGHTING across the garage! */}
      {alarmPulse > 0.03 && (
        <>
          <pointLight position={labPos(2.7, 3.5, -3.85)} color="#ff1e2d" intensity={24 * alarmPulse} distance={18} decay={1.6} />
          <pointLight position={labPos(2.7, 3.5, 3.85)} color="#ff1e2d" intensity={24 * alarmPulse} distance={18} decay={1.6} />
          <pointLight position={labPos(-1.2, 2.2, 0)} color="#ff1e2d" intensity={14 * alarmPulse} distance={14} decay={1.8} />
        </>
      )}

      {/* SEQUENTIAL MACHINE LIGHT-UP CASCADE on BOTH opposing emitter towers (north z=-3.85, south z=+3.85) */}
      {pu > 0.02 && ([-1, 1] as const).map((side, sIdx) => {
        const zTower = 5.0 + side * 3.85;
        const aimZ = -side;
        // Slight stagger: north emitter wakes 0.08s ahead of south emitter for mechanical realism!
        const pLocal = Math.max(0, Math.min(1, (pu - sIdx * 0.08) / 0.92));
        const capFill = Math.max(0, Math.min(1, (pLocal - 0.22) / 0.45));
        const screenOn = pLocal > 0.48;
        const nozzleOn = pLocal > 0.72;
        const beaconCol = alarmPulse > 0.15 ? "#ff1e2d" : pLocal > 0.6 ? "#ffaa2b" : "#22c55e";

        return (
          <group key={side}>
            {/* Step 1: Base status LEDs lighting up one-by-one */}
            {pLocal > 0.06 && (
              <mesh position={[-16.8 - 1.22, 0.64, zTower - 0.22]}>
                <boxGeometry args={[0.07, 0.10, 0.10]} />
                <meshBasicMaterial color="#22c55e" toneMapped={false} />
              </mesh>
            )}
            {pLocal > 0.16 && (
              <mesh position={[-16.8 - 1.22, 0.64, zTower]}>
                <boxGeometry args={[0.07, 0.10, 0.10]} />
                <meshBasicMaterial color={alarmPulse > 0.2 ? "#ff1e2d" : "#f59e0b"} toneMapped={false} />
              </mesh>
            )}
            {pLocal > 0.26 && (
              <mesh position={[-16.8 - 1.22, 0.64, zTower + 0.22]}>
                <boxGeometry args={[0.07, 0.10, 0.10]} />
                <meshBasicMaterial color={alarmPulse > 0.1 ? "#ff1e2d" : "#7fe9ff"} toneMapped={false} />
              </mesh>
            )}

            {/* Step 2: Vertical cyan plasma capacitor bars charging smoothly bottom -> top! */}
            {capFill > 0.02 && [-0.52, 0.52].map((ox) => (
              <mesh
                key={ox}
                position={[-16.8 + ox, 1.15 + capFill * 1.05, zTower + aimZ * 0.34]}
              >
                <boxGeometry args={[0.165, 2.1 * capFill, 0.165]} />
                <meshBasicMaterial color={alarmPulse > 0.35 ? "#ff4757" : "#7fe9ff"} toneMapped={false} />
              </mesh>
            ))}

            {/* Step 3: Side telemetry screen snapping alive */}
            {screenOn && (
              <mesh position={[-16.8 - 0.70, 2.72, zTower]}>
                <boxGeometry args={[0.06, 0.46, 0.62]} />
                <meshBasicMaterial color={alarmPulse > 0.25 ? "#ff2a3c" : "#38bdf8"} toneMapped={false} />
              </mesh>
            )}

            {/* Step 4: Accelerator nozzle glowing bright right before firing! */}
            {nozzleOn && (
              <mesh position={[-16.8, 1.97, zTower + aimZ * 1.45]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.35, 0.35, 0.26, 8]} />
                <meshBasicMaterial color={alarmPulse > 0.4 ? "#ff9e5e" : "#ccf8ff"} toneMapped={false} />
              </mesh>
            )}

            {/* Step 5: Top rotating/pulsing warning beacon (green -> amber -> FLASHING RED FAILURE!) */}
            {pLocal > 0.35 && (
              <mesh position={[-16.8, 3.76, zTower]}>
                <cylinderGeometry args={[0.19, 0.19, 0.28, 8]} />
                <meshBasicMaterial color={beaconCol} toneMapped={false} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* TWIN CONTAINMENT BEAMS SHOOTING INWARD FROM BOTH NOZZLES TOWARD CENTER! */}
      {strength > 0.02 && be > 0.02 && (
        <>
          <pointLight position={target} color={alarmPulse > 0.3 ? "#ff5c33" : "#7fe9ff"} intensity={9.5 * op * be} distance={16} decay={1.6} />
          {([-1, 1] as const).map((side) => {
            // Starts at nozzle (`target[2] + side * fullHalfSpan`) and extends inward by `curSpan`!
            const nozzleZ = target[2] + side * fullHalfSpan;
            const beamCenterZ = nozzleZ - side * (curSpan * 0.5);
            return (
              <group key={side} position={[target[0], target[1], beamCenterZ]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.048, 0.048, curSpan, 8]} />
                  <meshBasicMaterial color="#ffffff" transparent opacity={op} toneMapped={false} />
                </mesh>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.15 * (0.9 + 0.2 * flicker), 0.15, curSpan, 8]} />
                  <meshBasicMaterial
                    color={alarmPulse > 0.35 ? "#ff7b54" : "#7fe9ff"}
                    transparent
                    opacity={op * 0.45}
                    toneMapped={false}
                    blending={THREE.AdditiveBlending}
                    depthWrite={false}
                  />
                </mesh>
              </group>
            );
          })}
        </>
      )}

      {/* INITIAL DAZZLING PINPOINT LIGHT WHERE BEAMS COLLIDE -> GRADUALLY BIRTHS THE BLACK HOLE! */}
      {bs > 0.02 && (
        <group position={target}>
          <pointLight color="#ffffff" intensity={18 * bs} distance={14} decay={2} />
          <mesh scale={0.08 + bs * 0.24}>
            <icosahedronGeometry args={[1, 2]} />
            <meshBasicMaterial color="#ffffff" toneMapped={false} />
          </mesh>
          <mesh scale={0.20 + bs * 0.52}>
            <icosahedronGeometry args={[1, 2]} />
            <meshBasicMaterial
              color="#7fe9ff"
              transparent
              opacity={0.48 * bs}
              toneMapped={false}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}
    </group>
  );
};
