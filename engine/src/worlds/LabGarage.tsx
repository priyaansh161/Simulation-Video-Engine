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

  // 1. Heavy anchored steel base pedestal with hazard stripes, junction box & pressure gauge
  out.push({
    id: `${id}:base`,
    groupId: id,
    shape: { kind: "box", size: [1.9, 0.72, 1.6] },
    pos: labPos(lx, 0.41, lz),
    color: "#262e3b",
    mass: 420,
    area: 3.0,
    breakForce: 3200,
    subParts: [
      { shape: { kind: "box", size: [2.15, 0.16, 1.85] }, pos: [0, -0.28, 0], color: "#181d26" },
      // Hazard yellow-black bumper rails
      { shape: { kind: "box", size: [0.35, 0.14, 1.66] }, pos: [-0.6, -0.1, 0], color: PAL.yellow },
      { shape: { kind: "box", size: [0.35, 0.14, 1.66] }, pos: [0.6, -0.1, 0], color: PAL.yellow },
      // Heavy power junction cabinet + glowing red/green status LEDs facing camera (-X)
      { shape: { kind: "box", size: [0.22, 0.44, 0.72] }, pos: [-0.96, 0.08, 0], color: "#384252" },
      { shape: { kind: "box", size: [0.06, 0.09, 0.09] }, pos: [-1.08, 0.18, -0.18], color: "#22c55e", glow: true },
      { shape: { kind: "box", size: [0.06, 0.09, 0.09] }, pos: [-1.08, 0.18, 0.0], color: "#f59e0b", glow: true },
      { shape: { kind: "box", size: [0.06, 0.09, 0.09] }, pos: [-1.08, 0.18, 0.18], color: PAL.red, glow: true },
      // Circular white analog pressure dial facing camera (-X)
      { shape: { kind: "cyl", r: 0.14, h: 0.06, seg: 8 }, pos: [-1.06, -0.05, -0.16], rot: [0, 0, Math.PI / 2], color: PAL.white },
      { shape: { kind: "box", size: [0.04, 0.11, 0.03] }, pos: [-1.10, -0.02, -0.16], color: PAL.red },
      // Floor power conduit pipe
      { shape: { kind: "cyl", r: 0.12, h: 1.4, seg: 6 }, pos: [0, -0.22, aimZSign * 0.95], rot: [Math.PI / 2, 0, 0], color: "#d9822b" },
    ],
  });

  // 2. Detailed Spider-Man 2–inspired Magnetic Containment Emitter Tower
  const towerSubs: PieceSubPart[] = [
    // Ribbed dark-steel structural spine & diagonal support struts
    { shape: { kind: "box", size: [0.22, 2.55, 0.22] }, pos: [-0.46, 0, -aimZSign * 0.38], color: "#1f2630" },
    { shape: { kind: "box", size: [0.22, 2.55, 0.22] }, pos: [0.46, 0, -aimZSign * 0.38], color: "#1f2630" },
    { shape: { kind: "box", size: [0.16, 1.85, 0.16] }, pos: [-0.48, -0.45, -aimZSign * 0.65], rot: [aimZSign * 0.36, 0, 0], color: "#4d596b" },
    { shape: { kind: "box", size: [0.16, 1.85, 0.16] }, pos: [0.48, -0.45, -aimZSign * 0.65], rot: [aimZSign * 0.36, 0, 0], color: "#4d596b" },
    // Glowing cyan vertical plasma capacitor bars (left & right of spine)
    { shape: { kind: "box", size: [0.14, 1.95, 0.14] }, pos: [-0.46, 0.05, aimZSign * 0.32], color: "#7fe9ff", glow: true },
    { shape: { kind: "box", size: [0.14, 1.95, 0.14] }, pos: [0.46, 0.05, aimZSign * 0.32], color: "#7fe9ff", glow: true },
    // Side-mounted telemetry readout screen & circular gauges facing Fred (-X)!
    { shape: { kind: "box", size: [0.10, 0.56, 0.68] }, pos: [-0.56, 0.52, 0], color: "#1c222b" },
    { shape: { kind: "box", size: [0.05, 0.38, 0.52] }, pos: [-0.62, 0.56, 0], color: "#38bdf8", glow: true },
    { shape: { kind: "cyl", r: 0.14, h: 0.06, seg: 8 }, pos: [-0.58, -0.45, -0.22], rot: [0, 0, Math.PI / 2], color: PAL.white },
    { shape: { kind: "cyl", r: 0.14, h: 0.06, seg: 8 }, pos: [-0.58, -0.45, 0.22], rot: [0, 0, Math.PI / 2], color: PAL.yellow },
    // 3 stacked heavy copper/gold Spider-Man 2 induction coils aiming along Z toward singularity!
    { shape: { kind: "cyl", r: 0.68, h: 0.16, seg: 8 }, pos: [0, -0.15, aimZSign * 0.54], rot: [Math.PI / 2, 0, 0], color: "#d9822b" },
    { shape: { kind: "cyl", r: 0.58, h: 0.16, seg: 8 }, pos: [0, -0.15, aimZSign * 0.84], rot: [Math.PI / 2, 0, 0], color: "#b86b24" },
    { shape: { kind: "cyl", r: 0.48, h: 0.16, seg: 8 }, pos: [0, -0.15, aimZSign * 1.12], rot: [Math.PI / 2, 0, 0], color: "#d9822b" },
    // Dark steel heat-sink fins between coils
    { shape: { kind: "box", size: [1.28, 0.12, 0.12] }, pos: [0, -0.15, aimZSign * 0.69], color: "#1f2630" },
    { shape: { kind: "box", size: [1.10, 0.12, 0.12] }, pos: [0, -0.15, aimZSign * 0.98], color: "#1f2630" },
    // Glowing cyan magnetic accelerator nozzle + 4 focusing claw vanes!
    { shape: { kind: "cyl", r: 0.34, h: 0.22, seg: 8 }, pos: [0, -0.15, aimZSign * 1.32], rot: [Math.PI / 2, 0, 0], color: "#bff6ff", glow: true },
    { shape: { kind: "box", size: [0.12, 0.42, 0.46] }, pos: [0, 0.28, aimZSign * 1.38], color: "#4d596b" },
    { shape: { kind: "box", size: [0.12, 0.42, 0.46] }, pos: [0, -0.58, aimZSign * 1.38], color: "#4d596b" },
    { shape: { kind: "box", size: [0.42, 0.12, 0.46] }, pos: [-0.42, -0.15, aimZSign * 1.38], color: "#4d596b" },
    { shape: { kind: "box", size: [0.42, 0.12, 0.46] }, pos: [0.42, -0.15, aimZSign * 1.38], color: "#4d596b" },
    // Overhead warning beacon + top cooling array
    { shape: { kind: "box", size: [1.1, 0.22, 1.2] }, pos: [0, 1.32, 0], color: "#2b3340" },
    { shape: { kind: "cyl", r: 0.15, h: 0.22, seg: 8 }, pos: [0, 1.52, 0], color: "#ff9e2c", glow: true },
  ];

  out.push({
    id: `${id}:tower`,
    groupId: id,
    shape: { kind: "box", size: [1.05, 2.6, 0.95] },
    pos: labPos(lx, 2.05, lz),
    color: "#384354",
    mass: 260,
    area: 3.6,
    breakForce: 1850,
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

  // 2. CENTRAL STEEL CONTAINMENT FLOOR PEDESTAL RING (at lx = +2.7, lz = 0)
  out.push({
    id: "lab:pedestal",
    groupId: "lab",
    shape: { kind: "cyl", r: 1.5, h: 0.24, seg: 8 },
    pos: labPos(2.7, 0.16, 0),
    color: "#2b3340",
    mass: 520,
    area: 2.2,
    breakForce: 5400,
    subParts: [
      { shape: { kind: "cyl", r: 1.08, h: 0.08, seg: 8 }, pos: [0, 0.14, 0], color: "#7fe9ff", glow: true },
      { shape: { kind: "cyl", r: 1.65, h: 0.06, seg: 8 }, pos: [0, -0.06, 0], color: PAL.yellow },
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
    breakForce: 1400,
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
  // Dual glowing telemetry & oscilloscope monitors (rip off at S02!)
  out.push({
    id: "lab:mon1",
    groupId: "lab:console",
    shape: { kind: "box", size: [0.12, 0.56, 0.88] },
    pos: labPos(-0.98, 1.34, -1.75),
    color: "#1f2630",
    mass: 9,
    area: 0.65,
    breakForce: 95,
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
    breakForce: 85,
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
    breakForce: 1200,
    subParts: [
      { shape: { kind: "box", size: [3.28, 0.08, 1.18] }, pos: [0, 0.46, 0], color: PAL.tan },
    ],
  });
  out.push({ id: "lab:toolbox1", groupId: "lab:tools", shape: { kind: "box", size: [0.38, 0.36, 0.68] }, pos: labPos(0.3, 1.16, 4.9), color: PAL.red, mass: 12, area: 0.45, breakForce: 110 });
  out.push({ id: "lab:toolbox2", groupId: "lab:tools", shape: { kind: "box", size: [0.36, 0.34, 0.62] }, pos: labPos(-0.5, 0.24, -4.6), color: PAL.red, mass: 11, area: 0.45, breakForce: 100 });
  out.push({
    id: "lab:shelfN",
    groupId: "lab:shelf",
    shape: { kind: "box", size: [2.4, 2.5, 0.85] },
    pos: labPos(-0.8, 1.3, -5.4),
    color: "#525e6e",
    mass: 55,
    area: 4.5,
    breakForce: 280,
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
      breakForce: 1450 + i * 200,
      subParts: [
        { shape: { kind: "box", size: [0.24, 0.08, 8.3] }, pos: [0, 0.35, 0], color: "#5c6878" },
        { shape: { kind: "box", size: [0.24, 0.08, 8.3] }, pos: [0, -0.35, 0], color: "#5c6878" },
      ],
    });
  });
  out.push({ id: "lab:pierN", groupId: "lab:walls", shape: { kind: "box", size: [0.42, 4.4, 2.2] }, pos: labPos(5.9, 2.2, -5.4), color: "#d4cec2", mass: 420, area: 9.5, breakForce: 4800 });
  out.push({ id: "lab:pierS", groupId: "lab:walls", shape: { kind: "box", size: [0.42, 4.4, 2.2] }, pos: labPos(5.9, 2.2, 5.4), color: "#d4cec2", mass: 420, area: 9.5, breakForce: 4800 });
  out.push({ id: "lab:lintel", groupId: "lab:walls", shape: { kind: "box", size: [0.42, 0.72, 8.6] }, pos: labPos(5.9, 4.18, 0), color: "#c4bdb0", mass: 340, area: 6.2, breakForce: 4500 });

  // 6. SIDE CONCRETE GARAGE WALLS (peel away right on S04, exposing the Indian Avenue & neighboring houses!)
  [4.0, 0.6, -2.8].forEach((lx, i) => {
    out.push({
      id: `lab:wallN_${i}`,
      groupId: "lab:walls",
      shape: { kind: "box", size: [3.3, 4.5, 0.4] },
      pos: labPos(lx, 2.25, -6.45),
      color: "#dfd9cd",
      mass: 460,
      area: 14.8,
      breakForce: 4400 + i * 450,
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
      breakForce: 4400 + i * 450,
    });
  });

  // 7. CEILING FLUORESCENT LIGHTS (shatter at S03) & ROOF SLABS (peel away at S04!)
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
      breakForce: 950 + i * 120,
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
      breakForce: 4200 + i * 450,
    });
  });

  return out;
}

/** Concrete garage floor slab + driveway connecting residential garage directly to Main Avenue sidewalk! */
export const LabGarageFloor: React.FC = () => (
  <group>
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
 * Spider-Man 2–inspired twin cyan magnetic containment beams firing along Z from the two opposing
 * emitter nozzles straight into the hovering central singularity at LAB_SINGULARITY!
 */
export const LabContainmentBeams: React.FC<{
  t: number;
  strength: number;
  target?: V3;
}> = ({ t, strength, target = LAB_SINGULARITY }) => {
  if (strength <= 0.02) return null;
  const flicker = 0.78 + 0.22 * Math.sin(t * 38) * Math.cos(t * 17);
  const op = Math.min(1, strength * flicker);
  const halfSpan = 2.45;

  return (
    <group>
      <pointLight position={labPos(0.8, 3.7, 0)} color="#e8f4ff" intensity={6.2 * strength} distance={20} decay={1.5} />
      <pointLight position={target} color="#7fe9ff" intensity={8.0 * op} distance={15} decay={1.6} />

      {[-1, 1].map((side) => (
        <group key={side} position={[target[0], target[1], target[2] + side * (halfSpan * 0.5 + 0.12)]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.045, 0.045, halfSpan, 8]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={op} toneMapped={false} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.14 * (0.9 + 0.2 * flicker), 0.14, halfSpan, 8]} />
            <meshBasicMaterial
              color="#7fe9ff"
              transparent
              opacity={op * 0.42}
              toneMapped={false}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};
