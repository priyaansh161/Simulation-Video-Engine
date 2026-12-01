// MODULAR LEGO-STYLE DESTRUCTIBLE LOW-POLY ASSET KIT (engine v4).
// Every prop, tree, vehicle, house, and building is built from flat-shaded primitives (PAL colors, no textures)
// organized into physically breakable sub-assemblies with realistic mass, area, and progressive breakForce thresholds.
import type { DestructiblePieceDef, PieceSubPart, V3 } from "../physics/sim";
import { PAL } from "../three/Flat";

const HOUSE_WALLS = ["#e8e1d4", "#d9c7a8", "#e5c29f", "#c9d6df", "#dfbe99", "#d6ccb8"];
const HOUSE_ROOFS = ["#b84a39", "#4d5b73", "#7d4f38", "#c2633e", "#3d5a58"];
const BLD_WALLS = ["#d9c7a8", "#c9855f", "#8fb3d1", "#e8e1d4", "#b86b5a", "#9bb8a0", "#e0b36a", "#a8a3b8"];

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

/** Transform a local position + optional local XYZ rotation by an assembly origin + world Y-axis yaw. */
function xf(origin: V3, yaw: number, local: V3, localRot?: V3): { pos: V3; quat?: Q4 } {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const wx = origin[0] + local[0] * c + local[2] * s;
  const wy = origin[1] + local[1];
  const wz = origin[2] - local[0] * s + local[2] * c;
  if (!localRot && yaw === 0) return { pos: [wx, wy, wz] };
  const qYaw: Q4 = [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)];
  const q = localRot ? mulQuat(qYaw, eulerXYZ(localRot)) : qYaw;
  return { pos: [wx, wy, wz], quat: q };
}

// ============================================================================
// 1. DESTRUCTIBLE HOUSE (~24 pieces: 6 roof panels, 2 gables, chimney, 8 walls
//    with 3D inset windows, front door, porch awning, attic floor slab)
// ============================================================================
export function makeDestructibleHouse(opts: {
  id: string;
  pos: V3;
  yaw?: number;
  scale?: number;
  wallColor?: string;
  roofColor?: string;
}): DestructiblePieceDef[] {
  const { id, pos, yaw = 0, scale = 1 } = opts;
  const wallCol = opts.wallColor ?? HOUSE_WALLS[Math.floor(hash01(id + "w") * HOUSE_WALLS.length)];
  const roofCol = opts.roofColor ?? HOUSE_ROOFS[Math.floor(hash01(id + "r") * HOUSE_ROOFS.length)];
  const trimCol = PAL.white;
  const out: DestructiblePieceDef[] = [];

  const W = 8.4 * scale;   // width (x)
  const D = 6.8 * scale;   // depth (z)
  const H = 4.4 * scale;   // wall height (y)
  const t = 0.42 * scale;  // wall thickness
  const roofH = 2.6 * scale;

  const push = (
    suffix: string,
    local: V3,
    size: V3,
    color: string,
    mass: number,
    breakForce: number,
    extra?: Partial<DestructiblePieceDef>,
  ) => {
    const p = xf(pos, yaw, local, extra?.rot);
    out.push({
      id: `${id}:${suffix}`,
      groupId: id,
      shape: { kind: "box", size },
      pos: p.pos,
      color,
      mass,
      breakForce,
      swayAmp: 0.2,
      ...extra,
      rot: undefined,
      quat: p.quat,
    });
  };

  // Helper: 3D flat window sub-part mounted on a wall face (zSign = +1 or -1)
  const winSub = (wx: number, wy: number, wW: number, wH: number, depth: number, zSign: number, lit: boolean): PieceSubPart[] => [
    { shape: { kind: "box", size: [wW + 0.18 * scale, wH + 0.18 * scale, 0.08 * scale] }, pos: [wx, wy, zSign * (depth / 2 + 0.02 * scale)], color: trimCol },
    { shape: { kind: "box", size: [wW, wH, 0.08 * scale] }, pos: [wx, wy, zSign * (depth / 2 + 0.05 * scale)], color: lit ? "#ffe9a6" : "#3b6594" },
  ];

  // Foundation slab (stays anchored unless mega-tornado hits dead-on)
  push("base", [0, 0.2 * scale, 0], [W + 0.5 * scale, 0.4 * scale, D + 0.5 * scale], PAL.concrete, 4200, 480000, { swayAmp: 0.02 });

  const baseY = 0.4 * scale;

  // Front wall (+z): split into left slab (with window), right slab (with window), header above door, and detachable door
  const sideW = (W - 1.7 * scale) / 2;
  push("wfL", [-(W / 2 - sideW / 2), baseY + H / 2, D / 2 - t / 2], [sideW - 0.04, H, t], wallCol, 680, 44000, {
    subParts: winSub(0, 0.25 * scale, 1.35 * scale, 1.45 * scale, t, 1, hash01(id + "l1") > 0.55),
  });
  push("wfR", [W / 2 - sideW / 2, baseY + H / 2, D / 2 - t / 2], [sideW - 0.04, H, t], wallCol, 680, 47000, {
    subParts: winSub(0, 0.25 * scale, 1.35 * scale, 1.45 * scale, t, 1, hash01(id + "l2") > 0.55),
  });
  push("wfTop", [0, baseY + H - 0.75 * scale, D / 2 - t / 2], [1.7 * scale, 1.5 * scale, t], wallCol, 220, 32000, { supportId: `${id}:wfL` });
  // Front door (weakest part of front facade — blows open/out early!)
  push("door", [0, baseY + 1.35 * scale, D / 2 - t / 2 + 0.04], [1.45 * scale, 2.7 * scale, 0.16 * scale], "#6b3f2b", 65, 6500, {
    swayAmp: 0.45,
    subParts: [{ shape: { kind: "box", size: [0.14 * scale, 0.14 * scale, 0.14 * scale] }, pos: [0.46 * scale, -0.05 * scale, 0.09 * scale], color: PAL.yellow }],
  });
  // Porch awning over front door (rips off early like real wind damage!)
  push("awning", [0, baseY + 3.05 * scale, D / 2 + 0.75 * scale], [2.4 * scale, 0.18 * scale, 1.45 * scale], roofCol, 90, 5800, {
    rot: [0.22, 0, 0],
    swayAmp: 0.55,
  });

  // Back wall (-z): split into 2 panels with windows
  push("wbL", [-W / 4, baseY + H / 2, -D / 2 + t / 2], [W / 2 - 0.04, H, t], wallCol, 760, 48000, {
    subParts: winSub(0, 0.25 * scale, 1.5 * scale, 1.45 * scale, t, -1, hash01(id + "l3") > 0.5),
  });
  push("wbR", [W / 4, baseY + H / 2, -D / 2 + t / 2], [W / 2 - 0.04, H, t], wallCol, 760, 51000, {
    subParts: winSub(0, 0.25 * scale, 1.5 * scale, 1.45 * scale, t, -1, hash01(id + "l4") > 0.5),
  });

  // Side walls (-x and +x): split into front & back halves each (4 panels)
  const sideLen = (D - 2 * t) / 2;
  const sideWin = (xSign: number, lit: boolean): PieceSubPart[] => [
    { shape: { kind: "box", size: [0.08 * scale, 1.45 * scale, 1.35 * scale] }, pos: [xSign * (t / 2 + 0.02 * scale), 0.25 * scale, 0], color: trimCol },
    { shape: { kind: "box", size: [0.08 * scale, 1.25 * scale, 1.15 * scale] }, pos: [xSign * (t / 2 + 0.05 * scale), 0.25 * scale, 0], color: lit ? "#ffe9a6" : "#3b6594" },
  ];
  push("wlF", [-W / 2 + t / 2, baseY + H / 2, sideLen / 2], [t, H, sideLen - 0.04], wallCol, 560, 43000, { subParts: sideWin(-1, hash01(id + "l5") > 0.6) });
  push("wlB", [-W / 2 + t / 2, baseY + H / 2, -sideLen / 2], [t, H, sideLen - 0.04], wallCol, 560, 46000);
  push("wrF", [W / 2 - t / 2, baseY + H / 2, sideLen / 2], [t, H, sideLen - 0.04], wallCol, 560, 43000, { subParts: sideWin(1, hash01(id + "l6") > 0.6) });
  push("wrB", [W / 2 - t / 2, baseY + H / 2, -sideLen / 2], [t, H, sideLen - 0.04], wallCol, 560, 46000);

  // Attic ceiling slab (visible inside once roof panels rip away!)
  push("ceil", [0, baseY + H + 0.14 * scale, 0], [W - 0.3 * scale, 0.28 * scale, D - 0.3 * scale], "#cbb99c", 820, 39000, { supportId: `${id}:wfL` });

  // Gable attic end blocks (left & right under the pitched roof)
  push("gabL", [-W / 2 + t / 2, baseY + H + roofH * 0.36, 0], [t, roofH * 0.68, D * 0.52], wallCol, 280, 26000, { supportId: `${id}:wlF` });
  push("gabR", [W / 2 - t / 2, baseY + H + roofH * 0.36, 0], [t, roofH * 0.68, D * 0.52], wallCol, 280, 26000, { supportId: `${id}:wrF` });

  // Pitched roof split into 6 modular LEGO roof panels (3 front slope + 3 back slope) — peels off panel by panel!
  const halfSpan = D / 2 + 0.55 * scale;
  const slopeLen = Math.hypot(halfSpan, roofH);
  const slopeAngle = Math.atan2(roofH, halfSpan);
  const panelW = (W + 0.8 * scale) / 3;
  const roofMidY = baseY + H + roofH * 0.52;
  const roofMidZ = halfSpan * 0.5;

  for (let side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const px = (i - 1) * panelW;
      const jitter = 0.8 + hash01(`${id}rp${side}${i}`) * 0.55;
      push(
        `roof${side > 0 ? "F" : "B"}${i}`,
        [px, roofMidY, side * roofMidZ],
        [panelW - 0.06 * scale, 0.26 * scale, slopeLen],
        roofCol,
        190,
        11500 * jitter, // rips off well before walls!
        {
          rot: [side * slopeAngle, 0, 0],
          area: panelW * slopeLen * 0.9,
          swayAmp: 0.45,
          supportId: side > 0 ? `${id}:wfL` : `${id}:wbL`,
        },
      );
    }
  }

  // Roof ridge beam + brick chimney (early-to-mid breakup)
  push("ridge", [0, baseY + H + roofH + 0.08 * scale, 0], [W + 0.8 * scale, 0.28 * scale, 0.36 * scale], trimCol, 140, 14000, { supportId: `${id}:roofF1` });
  push("chimney", [W * 0.26, baseY + H + roofH * 0.82, -D * 0.18], [0.95 * scale, 2.2 * scale, 0.95 * scale], "#9c4738", 260, 15500, {
    supportId: `${id}:roofB2`,
    subParts: [{ shape: { kind: "box", size: [1.15 * scale, 0.22 * scale, 1.15 * scale] }, pos: [0, 1.12 * scale, 0], color: PAL.concrete }],
  });

  return out;
}

// ============================================================================
// 2. DESTRUCTIBLE CITY BUILDING (Hero: modular floor-by-floor facade slabs +
//    rooftop AC/water tank/parapets; Mid LOD: stacked story chunks)
// ============================================================================
export function makeDestructibleBuilding(opts: {
  id: string;
  pos: V3;
  yaw?: number;
  w: number;
  d: number;
  floors: number;
  lod?: "hero" | "mid";
  wallColor?: string;
}): DestructiblePieceDef[] {
  const { id, pos, yaw = 0, w, d, floors, lod = "hero" } = opts;
  const col = opts.wallColor ?? BLD_WALLS[Math.floor(hash01(id + "bw") * BLD_WALLS.length)];
  const floorH = 3.6;
  const totalH = floors * floorH;
  const out: DestructiblePieceDef[] = [];

  const push = (
    suffix: string,
    local: V3,
    size: V3,
    color: string,
    mass: number,
    breakForce: number,
    extra?: Partial<DestructiblePieceDef>,
  ) => {
    const p = xf(pos, yaw, local, extra?.rot);
    out.push({
      id: `${id}:${suffix}`,
      groupId: id,
      shape: { kind: "box", size },
      pos: p.pos,
      color,
      mass,
      breakForce,
      swayAmp: 0.14,
      ...extra,
      rot: undefined,
      quat: p.quat,
    });
  };

  // Build window-strip subparts for a facade panel of width `fw` and height `fh` facing axis ("z" or "x")
  const facadeWindows = (fw: number, fh: number, thick: number, axis: "z" | "x", sign: number, key: string): PieceSubPart[] => {
    const cols = Math.max(2, Math.min(4, Math.floor(fw / 2.6)));
    const step = fw / cols;
    const winW = step * 0.56;
    const winH = fh * 0.52;
    const subs: PieceSubPart[] = [];
    for (let c = 0; c < cols; c++) {
      const u = -fw / 2 + step * (c + 0.5);
      const lit = hash01(`${key}w${c}`) > 0.66;
      const wc = lit ? "#ffe9a6" : "#3a5f8a";
      if (axis === "z") {
        subs.push({ shape: { kind: "box", size: [winW, winH, 0.12] }, pos: [u, 0.1, sign * (thick / 2 + 0.04)], color: wc });
      } else {
        subs.push({ shape: { kind: "box", size: [0.12, winH, winW] }, pos: [sign * (thick / 2 + 0.04), 0.1, u], color: wc });
      }
    }
    return subs;
  };

  // Permanent concrete plinth/foundation so torn-down blocks leave realistic architectural footprints
  push("plinth", [0, 0.25, 0], [w + 0.8, 0.5, d + 0.8], PAL.concrete, 9500, 9999999, { swayAmp: 0 });

  // ALL buildings (both hero and outer) are true HOLLOW wall-by-wall shells:
  // thin horizontal floor decks + 4 thin outer facade wall slabs (with 3D inset windows) — ZERO solid opaque cubes!
  const wallT = 0.48;
  const groupFloors = lod === "hero" ? (floors > 5 ? 2 : 1) : Math.max(2, Math.ceil(floors / 3));
  const bands = Math.ceil(floors / groupFloors);
  const tierMult = lod === "hero" ? 1.0 : 1.85; // outer perimeter buildings break later in the escalation

  for (let b = 0; b < bands; b++) {
    const f0 = b * groupFloors;
    const fCount = Math.min(groupFloors, floors - f0);
    const bh = fCount * floorH;
    const yMid = f0 * floorH + bh / 2;
    const yFloor = (f0 + fCount) * floorH;
    // Higher stories have lower breakForce so buildings peel top-down & wall-by-wall!
    const heightFactor = 1.28 - (b / Math.max(1, bands - 1)) * 0.56;
    const baseBF = 92000 * heightFactor * tierMult;
    const supDeck = b > 0 ? `${id}:deck${b - 1}` : undefined;

    // Thin horizontal floor ceiling deck (exposes the hollow interior as outer walls peel off!)
    if (b < bands - 1) {
      push(`deck${b}`, [0, yFloor, 0], [w - wallT * 1.4, 0.34, d - wallT * 1.4], "#9aa7b4", 980, baseBF * 1.35, { supportId: supDeck });
    }

    // 4 thin detachable outer facade wall panels (exact same wall-by-wall behavior as house roofs/walls!)
    push(`fF${b}`, [0, yMid, d / 2 - wallT / 2], [w - 0.1, bh - 0.08, wallT], col, 720 * fCount, baseBF * (0.72 + hash01(`${id}ff${b}`) * 0.32), {
      supportId: supDeck,
      subParts: facadeWindows(w - 0.6, bh * 0.82, wallT, "z", 1, `${id}F${b}`),
    });
    push(`fB${b}`, [0, yMid, -d / 2 + wallT / 2], [w - 0.1, bh - 0.08, wallT], col, 720 * fCount, baseBF * (0.72 + hash01(`${id}fb${b}`) * 0.32), {
      supportId: supDeck,
      subParts: facadeWindows(w - 0.6, bh * 0.82, wallT, "z", -1, `${id}B${b}`),
    });
    push(`fL${b}`, [-w / 2 + wallT / 2, yMid, 0], [wallT, bh - 0.08, d - wallT * 2 - 0.08], col, 640 * fCount, baseBF * (0.72 + hash01(`${id}fl${b}`) * 0.32), {
      supportId: supDeck,
      subParts: facadeWindows(d - wallT * 2 - 0.6, bh * 0.82, wallT, "x", -1, `${id}L${b}`),
    });
    push(`fR${b}`, [w / 2 - wallT / 2, yMid, 0], [wallT, bh - 0.08, d - wallT * 2 - 0.08], col, 640 * fCount, baseBF * (0.72 + hash01(`${id}fr${b}`) * 0.32), {
      supportId: supDeck,
      subParts: facadeWindows(d - wallT * 2 - 0.6, bh * 0.82, wallT, "x", 1, `${id}R${b}`),
    });
  }

  const topDeck = bands > 1 ? `${id}:deck${bands - 2}` : `${id}:fF0`;
  // Thin flat roof slab (splits into 2 roof panels on hero buildings so roof peels piece-by-piece too!)
  if (lod === "hero") {
    push("roofL", [-w / 4, totalH + 0.22, 0], [w / 2 + 0.25, 0.42, d + 0.5], "#dce3ea", 580, 42000, { supportId: topDeck });
    push("roofR", [w / 4, totalH + 0.22, 0], [w / 2 + 0.25, 0.42, d + 0.5], "#dce3ea", 580, 48000, { supportId: topDeck });
    push("ac1", [-w * 0.24, totalH + 1.1, d * 0.2], [2.4, 1.3, 1.8], PAL.grey, 220, 14500, {
      supportId: `${id}:roofL`,
      subParts: [{ shape: { kind: "cyl", r: 0.45, h: 0.25, seg: 6 }, pos: [0, 0.72, 0], color: PAL.dark }],
    });
    push("hut", [w * 0.22, totalH + 1.55, -d * 0.18], [3.2, 2.2, 2.8], "#c2cbd4", 460, 26000, { supportId: `${id}:roofR` });
    if (floors >= 5) {
      push("ant", [w * 0.22, totalH + 4.85, -d * 0.18], [0.28, 4.4, 0.28], PAL.red, 95, 11000, { supportId: `${id}:hut`, swayAmp: 0.6 });
    }
  } else {
    push("roofL", [-w / 4, totalH + 0.25, 0], [w / 2 + 0.3, 0.48, d + 0.6], "#dce3ea", 680, 74000, { supportId: topDeck });
    push("roofR", [w / 4, totalH + 0.25, 0], [w / 2 + 0.3, 0.48, d + 0.6], "#dce3ea", 680, 82000, { supportId: topDeck });
  }

  return out;
}

// ============================================================================
// 3. DESTRUCTIBLE TREES (Pine & Leafy/Birch: 2 trunk segments + detachable
//    foliage tiers/clusters so leaves & crowns strip off before trunk snaps!)
// ============================================================================
export function makeDestructibleTree(opts: {
  id: string;
  pos: V3;
  yaw?: number;
  kind?: "pine" | "leaf" | "birch";
  scale?: number;
}): DestructiblePieceDef[] {
  const { id, pos, yaw = 0, kind = "pine", scale = 1 } = opts;
  const out: DestructiblePieceDef[] = [];
  const trunkCol = kind === "birch" ? PAL.white : PAL.brown;
  const leafCol = kind === "pine" ? "#2f7d32" : kind === "birch" ? "#6bbd54" : PAL.leaf;

  // Lower trunk (strongly rooted — snaps only at EF3–EF4)
  const pBase = xf(pos, yaw, [0, 1.1 * scale, 0]);
  out.push({
    id: `${id}:trunk0`,
    groupId: id,
    shape: { kind: "cyl", r: 0.34 * scale, r2: 0.28 * scale, h: 2.2 * scale, seg: 6 },
    pos: pBase.pos,
    quat: pBase.quat,
    color: trunkCol,
    mass: 320 * scale,
    breakForce: 19500,
    swayAmp: 0.4,
  });

  // Upper trunk (snaps at EF2–EF3)
  const pTop = xf(pos, yaw, [0, 3.0 * scale, 0]);
  out.push({
    id: `${id}:trunk1`,
    groupId: id,
    shape: { kind: "cyl", r: 0.26 * scale, r2: 0.16 * scale, h: 1.9 * scale, seg: 6 },
    pos: pTop.pos,
    quat: pTop.quat,
    color: trunkCol,
    mass: 160 * scale,
    breakForce: 9500,
    supportId: `${id}:trunk0`,
    swayAmp: 0.75,
  });

  if (kind === "pine") {
    // 3 stacked pine cones + 5 outer detachable foliage clumps that whip off first at EF0-EF1!
    const tiers = [
      { y: 3.1 * scale, r: 2.35 * scale, h: 2.8 * scale, bf: 3800 },
      { y: 5.0 * scale, r: 1.85 * scale, h: 2.6 * scale, bf: 2700 },
      { y: 6.7 * scale, r: 1.25 * scale, h: 2.3 * scale, bf: 1900 },
    ];
    tiers.forEach((tr, i) => {
      const pt = xf(pos, yaw, [0, tr.y, 0]);
      out.push({
        id: `${id}:cone${i}`,
        groupId: id,
        shape: { kind: "cone", r: tr.r, h: tr.h, seg: 7 },
        pos: pt.pos,
        quat: pt.quat,
        color: i === 2 ? "#46a845" : leafCol,
        mass: (65 - i * 15) * scale,
        breakForce: tr.bf,
        supportId: `${id}:trunk1`,
        swayAmp: 0.95,
      });
    });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + hash01(`${id}pc${i}`);
      const r = 1.45 * scale;
      const pc = xf(pos, yaw, [Math.cos(a) * r, (2.4 + (i % 2) * 1.5) * scale, Math.sin(a) * r]);
      out.push({
        id: `${id}:bough${i}`,
        groupId: id,
        shape: { kind: "ball", r: 0.62 * scale },
        pos: pc.pos,
        color: i % 2 ? "#3f9a3a" : "#2f7d32",
        mass: 18 * scale,
        breakForce: 950 + hash01(`${id}pb${i}`) * 700, // strips off immediately!
        supportId: `${id}:cone0`,
        swayAmp: 1.15,
      });
    }
  } else {
    // Leafy / birch tree: 7 overlapping flat low-poly foliage clusters that peel off one by one!
    const blobs: [number, number, number, number][] = [
      [0, 5.6, 0, 1.45],
      [1.25, 4.7, 0.5, 1.15],
      [-1.2, 4.8, 0.65, 1.15],
      [0.4, 4.6, -1.25, 1.1],
      [-0.75, 4.9, -1.05, 1.05],
      [0.9, 5.7, -0.5, 0.95],
      [-0.85, 5.6, 0.55, 0.92],
    ];
    blobs.forEach(([bx, by, bz, br], i) => {
      const pb = xf(pos, yaw, [bx * scale, by * scale, bz * scale]);
      out.push({
        id: `${id}:leaf${i}`,
        groupId: id,
        shape: { kind: "ball", r: br * scale },
        pos: pb.pos,
        color: i % 3 === 0 ? "#72c45a" : leafCol,
        mass: 24 * scale,
        breakForce: (1100 + hash01(`${id}lb${i}`) * 1400) * (i === 0 ? 1.4 : 1),
        supportId: `${id}:trunk1`,
        swayAmp: 1.1,
      });
    });
  }

  return out;
}

// ============================================================================
// 4. DESTRUCTIBLE VEHICLES (Cars & Buses: compound rigid body so the whole
//    recognizable vehicle lifts & tumbles cleanly!)
// ============================================================================
export function makeDestructibleCar(opts: {
  id: string;
  pos: V3;
  yaw?: number;
  kind?: "sedan" | "pickup" | "sports" | "bus";
  color?: string;
}): DestructiblePieceDef[] {
  const { id, pos, yaw = 0, kind = "sedan" } = opts;
  if (kind === "bus") {
    const col = opts.color ?? PAL.red;
    const p = xf(pos, yaw, [0, 1.6, 0]);
    const subs: PieceSubPart[] = [
      { shape: { kind: "box", size: [10.6, 2.4, 2.45] }, pos: [0, 0.1, 0], color: col },
      { shape: { kind: "box", size: [10.1, 0.85, 2.52] }, pos: [0, 0.72, 0], color: PAL.glass },
      { shape: { kind: "box", size: [10.6, 0.22, 2.45] }, pos: [0, 1.38, 0], color: PAL.white },
      { shape: { kind: "box", size: [0.1, 0.24, 0.5] }, pos: [5.32, -0.45, 0.75], color: "#fff1b8", glow: true },
      { shape: { kind: "box", size: [0.1, 0.24, 0.5] }, pos: [5.32, -0.45, -0.75], color: "#fff1b8", glow: true },
      ...([-3.5, 3.5].flatMap((x) => [-1.18, 1.18].map((z): PieceSubPart => ({
        shape: { kind: "cyl", r: 0.48, h: 0.34, seg: 8 },
        pos: [x, -1.12, z],
        rot: [Math.PI / 2, 0, 0],
        color: PAL.black,
      })))),
    ];
    return [{
      id: `${id}:bus`,
      groupId: id,
      shape: { kind: "box", size: [10.6, 2.9, 2.5] },
      colliderOnly: true,
      pos: p.pos,
      quat: p.quat,
      color: col,
      mass: 4800,
      area: 30,
      breakForce: 54000, // slides & lifts at EF4!
      swayAmp: 0.22,
      subParts: subs,
    }];
  }

  const spec = kind === "pickup"
    ? { L: 5.2, W: 1.95, bodyH: 0.82, cabX: 0.65, cabL: 1.85, cabH: 0.75, col: PAL.blue, pickup: true }
    : kind === "sports"
      ? { L: 4.3, W: 1.88, bodyH: 0.58, cabX: -0.2, cabL: 1.9, cabH: 0.55, col: PAL.orange, pickup: false }
      : { L: 4.6, W: 1.82, bodyH: 0.68, cabX: -0.2, cabL: 2.35, cabH: 0.66, col: PAL.red, pickup: false };

  const col = opts.color ?? spec.col;
  const wr = 0.36;
  const centerY = 0.78;
  const p = xf(pos, yaw, [0, centerY, 0]);
  const subs: PieceSubPart[] = [
    { shape: { kind: "box", size: [spec.L, spec.bodyH, spec.W] }, pos: [0, 0.24 + spec.bodyH / 2 - centerY, 0], color: col },
    { shape: { kind: "box", size: [spec.cabL, spec.cabH - 0.08, spec.W - 0.2] }, pos: [spec.cabX, 0.24 + spec.bodyH + (spec.cabH - 0.08) / 2 - centerY, 0], color: PAL.glass },
    { shape: { kind: "box", size: [spec.cabL, 0.09, spec.W - 0.2] }, pos: [spec.cabX, 0.24 + spec.bodyH + spec.cabH - 0.04 - centerY, 0], color: col },
    ...(spec.pickup ? [{ shape: { kind: "box", size: [1.95, 0.12, spec.W - 0.14] }, pos: [-1.3, 0.24 + spec.bodyH + 0.04 - centerY, 0], color: PAL.dark } as PieceSubPart] : []),
    { shape: { kind: "box", size: [0.08, 0.18, 0.38] }, pos: [spec.L / 2 + 0.01, 0.24 + spec.bodyH * 0.58 - centerY, 0.58], color: "#fff1b8", glow: true },
    { shape: { kind: "box", size: [0.08, 0.18, 0.38] }, pos: [spec.L / 2 + 0.01, 0.24 + spec.bodyH * 0.58 - centerY, -0.58], color: "#fff1b8", glow: true },
    ...([-1, 1].flatMap((sx) => [-1, 1].map((sz): PieceSubPart => ({
      shape: { kind: "cyl", r: wr, h: 0.28, seg: 8 },
      pos: [sx * (spec.L / 2 - 0.85), wr - centerY, sz * (spec.W / 2 - 0.06)],
      rot: [Math.PI / 2, 0, 0],
      color: PAL.black,
    })))),
  ];

  return [{
    id: `${id}:car`,
    groupId: id,
    shape: { kind: "box", size: [spec.L, spec.bodyH + spec.cabH, spec.W] },
    colliderOnly: true,
    pos: p.pos,
    quat: p.quat,
    color: col,
    mass: 1150,
    area: 11.5,
    breakForce: 15500 + hash01(id) * 5500, // slides & lifts cleanly at EF2-EF3!
    swayAmp: 0.32,
    subParts: subs,
  }];
}

// ============================================================================
// 5. STREET-LEVEL DETAILS (Bus stop, Street Lamp, Traffic Light, Bench,
//    Trash Can, Hydrant, Mailbox, Road Sign, Wooden Fence, Hedge/Bush)
// ============================================================================
export function makeDestructibleBusStop(id: string, pos: V3, yaw = 0): DestructiblePieceDef[] {
  const out: DestructiblePieceDef[] = [];
  const pFrame = xf(pos, yaw, [0, 1.35, -0.55]);
  out.push({
    id: `${id}:frame`,
    groupId: id,
    shape: { kind: "box", size: [3.4, 2.7, 0.35] },
    colliderOnly: true,
    pos: pFrame.pos,
    quat: pFrame.quat,
    color: PAL.dark,
    mass: 180,
    area: 4.5,
    breakForce: 9200,
    swayAmp: 0.4,
    subParts: [
      { shape: { kind: "box", size: [0.12, 2.7, 0.12] }, pos: [-1.6, 0, 0], color: PAL.dark },
      { shape: { kind: "box", size: [0.12, 2.7, 0.12] }, pos: [1.6, 0, 0], color: PAL.dark },
      { shape: { kind: "box", size: [3.3, 0.12, 0.12] }, pos: [0, -1.28, 0], color: PAL.dark },
      { shape: { kind: "box", size: [0.1, 2.4, 0.1] }, pos: [2.05, -0.15, 0.65], color: PAL.dark },
      { shape: { kind: "box", size: [0.12, 0.55, 0.55] }, pos: [2.05, 0.95, 0.65], color: PAL.yellow },
    ],
  });
  const pGlass = xf(pos, yaw, [0, 1.35, -0.58]);
  out.push({
    id: `${id}:glass`,
    groupId: id,
    shape: { kind: "box", size: [3.05, 2.1, 0.06] },
    pos: pGlass.pos,
    quat: pGlass.quat,
    color: PAL.glass,
    mass: 48,
    area: 6.2,
    breakForce: 3200, // shatters/blows out early!
    supportId: `${id}:frame`,
    swayAmp: 0.7,
  });
  const pRoof = xf(pos, yaw, [0, 2.75, 0]);
  out.push({
    id: `${id}:roof`,
    groupId: id,
    shape: { kind: "box", size: [3.6, 0.16, 1.55] },
    pos: pRoof.pos,
    quat: pRoof.quat,
    color: PAL.blue,
    mass: 85,
    area: 5.6,
    breakForce: 4800, // roof rips off before frame!
    supportId: `${id}:frame`,
    swayAmp: 0.6,
  });
  return out;
}

export function makeDestructibleLamp(id: string, pos: V3, yaw = 0, double = false): DestructiblePieceDef[] {
  const pBase = xf(pos, yaw, [0, 0.25, 0]);
  const pPole = xf(pos, yaw, [0, 3.2, 0]);
  const subs: PieceSubPart[] = [
    { shape: { kind: "cyl", r: 0.08, r2: 0.11, h: 5.8, seg: 6 }, pos: [0, 0, 0], color: PAL.dark },
    { shape: { kind: "box", size: [1.4, 0.1, 0.12] }, pos: [0.6, 2.9, 0], color: PAL.dark },
    { shape: { kind: "box", size: [0.52, 0.12, 0.3] }, pos: [1.22, 2.8, 0], color: "#fff1b8", glow: true },
    ...(double ? [
      { shape: { kind: "box", size: [1.4, 0.1, 0.12] }, pos: [-0.6, 2.9, 0], color: PAL.dark } as PieceSubPart,
      { shape: { kind: "box", size: [0.52, 0.12, 0.3] }, pos: [-1.22, 2.8, 0], color: "#fff1b8", glow: true } as PieceSubPart,
    ] : []),
  ];
  return [
    { id: `${id}:base`, groupId: id, shape: { kind: "cyl", r: 0.24, r2: 0.17, h: 0.5, seg: 6 }, pos: pBase.pos, color: PAL.dark, mass: 120, breakForce: 65000, swayAmp: 0.05 },
    { id: `${id}:pole`, groupId: id, shape: { kind: "box", size: [0.4, 5.8, 0.4] }, colliderOnly: true, pos: pPole.pos, quat: pPole.quat, color: PAL.dark, mass: 110, area: 2.2, breakForce: 6400, swayAmp: 0.9, subParts: subs },
  ];
}

export function makeDestructibleTrafficLight(id: string, pos: V3, yaw = 0): DestructiblePieceDef[] {
  const p = xf(pos, yaw, [0, 3.2, 0]);
  return [{
    id: `${id}:tl`,
    groupId: id,
    shape: { kind: "box", size: [0.5, 6.2, 0.5] },
    colliderOnly: true,
    pos: p.pos,
    quat: p.quat,
    color: PAL.dark,
    mass: 165,
    area: 3.1,
    breakForce: 9200,
    swayAmp: 0.75,
    subParts: [
      { shape: { kind: "cyl", r: 0.13, r2: 0.11, h: 6.0, seg: 6 }, pos: [0, -0.1, 0], color: PAL.dark },
      { shape: { kind: "box", size: [3.2, 0.16, 0.16] }, pos: [1.55, 2.6, 0], color: PAL.dark },
      { shape: { kind: "box", size: [0.42, 1.15, 0.36] }, pos: [2.7, 2.35, 0], color: PAL.black },
      { shape: { kind: "box", size: [0.22, 0.22, 0.08] }, pos: [2.7, 2.68, 0.19], color: PAL.red },
      { shape: { kind: "box", size: [0.22, 0.22, 0.08] }, pos: [2.7, 2.35, 0.19], color: PAL.yellow },
      { shape: { kind: "box", size: [0.22, 0.22, 0.08] }, pos: [2.7, 2.02, 0.19], color: PAL.green },
    ],
  }];
}

export function makeDestructibleTrashcan(id: string, pos: V3, yaw = 0, tint: string = PAL.green): DestructiblePieceDef[] {
  const p = xf(pos, yaw, [0, 0.5, 0]);
  return [{
    id: `${id}:bin`,
    groupId: id,
    shape: { kind: "box", size: [0.68, 0.98, 0.75] },
    colliderOnly: true,
    pos: p.pos,
    quat: p.quat,
    color: tint,
    mass: 18,
    area: 1.5,
    breakForce: 950, // flies immediately at EF0-EF1!
    swayAmp: 0.9,
    subParts: [
      { shape: { kind: "box", size: [0.64, 0.88, 0.7] }, pos: [0, -0.02, 0], color: tint },
      { shape: { kind: "box", size: [0.72, 0.1, 0.78] }, pos: [0, 0.45, 0], color: PAL.dark },
    ],
  }];
}

export function makeDestructibleBench(id: string, pos: V3, yaw = 0): DestructiblePieceDef[] {
  const p = xf(pos, yaw, [0, 0.48, 0]);
  return [{
    id: `${id}:bench`,
    groupId: id,
    shape: { kind: "box", size: [1.9, 0.9, 0.6] },
    colliderOnly: true,
    pos: p.pos,
    quat: p.quat,
    color: PAL.tan,
    mass: 52,
    area: 2.2,
    breakForce: 2400,
    swayAmp: 0.5,
    subParts: [
      { shape: { kind: "box", size: [1.85, 0.1, 0.5] }, pos: [0, -0.02, 0], color: PAL.tan },
      { shape: { kind: "box", size: [1.85, 0.4, 0.08] }, pos: [0, 0.3, -0.22], color: PAL.tan },
      { shape: { kind: "box", size: [0.1, 0.44, 0.45] }, pos: [-0.8, -0.25, 0], color: PAL.dark },
      { shape: { kind: "box", size: [0.1, 0.44, 0.45] }, pos: [0.8, -0.25, 0], color: PAL.dark },
    ],
  }];
}

export function makeDestructibleSign(id: string, pos: V3, yaw = 0, tint: string = PAL.red): DestructiblePieceDef[] {
  const p = xf(pos, yaw, [0, 1.2, 0]);
  return [{
    id: `${id}:sign`,
    groupId: id,
    shape: { kind: "box", size: [0.5, 2.4, 0.3] },
    colliderOnly: true,
    pos: p.pos,
    quat: p.quat,
    color: tint,
    mass: 24,
    area: 1.4,
    breakForce: 1550,
    swayAmp: 1.0,
    subParts: [
      { shape: { kind: "cyl", r: 0.045, h: 2.3, seg: 6 }, pos: [0, -0.05, 0], color: PAL.dark },
      { shape: { kind: "cyl", r: 0.36, h: 0.06, seg: 8 }, pos: [0, 1.05, 0.05], rot: [Math.PI / 2, 0, 0], color: tint },
    ],
  }];
}

export function makeDestructibleMailbox(id: string, pos: V3, yaw = 0): DestructiblePieceDef[] {
  const p = xf(pos, yaw, [0, 0.65, 0]);
  return [{
    id: `${id}:mb`,
    groupId: id,
    shape: { kind: "box", size: [0.45, 1.25, 0.55] },
    colliderOnly: true,
    pos: p.pos,
    quat: p.quat,
    color: PAL.blue,
    mass: 16,
    area: 1.1,
    breakForce: 1150,
    swayAmp: 0.85,
    subParts: [
      { shape: { kind: "box", size: [0.1, 1.0, 0.1] }, pos: [0, -0.15, 0], color: PAL.dark },
      { shape: { kind: "box", size: [0.42, 0.32, 0.56] }, pos: [0, 0.45, 0], color: PAL.blue },
    ],
  }];
}

export function makeDestructibleHydrant(id: string, pos: V3): DestructiblePieceDef[] {
  return [{
    id: `${id}:hyd`,
    groupId: id,
    shape: { kind: "cyl", r: 0.16, h: 0.82, seg: 6 },
    colliderOnly: true,
    pos: [pos[0], pos[1] + 0.42, pos[2]],
    color: PAL.red,
    mass: 55,
    area: 0.7,
    breakForce: 8800,
    swayAmp: 0.2,
    subParts: [
      { shape: { kind: "cyl", r: 0.15, h: 0.7, seg: 6 }, pos: [0, -0.05, 0], color: PAL.red },
      { shape: { kind: "cone", r: 0.16, h: 0.16, seg: 6 }, pos: [0, 0.36, 0], color: PAL.red },
      { shape: { kind: "box", size: [0.42, 0.11, 0.11] }, pos: [0, 0.1, 0], color: PAL.red },
    ],
  }];
}

export function makeDestructibleFenceRow(id: string, pos: V3, yaw: number, panels: number): DestructiblePieceDef[] {
  const out: DestructiblePieceDef[] = [];
  const pw = 2.4;
  for (let i = 0; i < panels; i++) {
    const p = xf(pos, yaw, [i * pw, 0.62, 0]);
    out.push({
      id: `${id}:f${i}`,
      groupId: id,
      shape: { kind: "box", size: [pw - 0.08, 1.15, 0.14] },
      pos: p.pos,
      quat: p.quat,
      color: "#d4b483",
      mass: 28,
      area: 2.6,
      breakForce: 1750 + hash01(`${id}f${i}`) * 950, // rips out in clean wooden panels!
      swayAmp: 0.75,
    });
  }
  return out;
}

export function makeDestructibleBush(id: string, pos: V3, scale = 1): DestructiblePieceDef[] {
  return [{
    id: `${id}:bush`,
    groupId: id,
    shape: { kind: "ball", r: 0.65 * scale },
    pos: [pos[0], pos[1] + 0.45 * scale, pos[2]],
    color: "#3f9a3a",
    mass: 14 * scale,
    area: 1.5 * scale,
    breakForce: 850 + hash01(id) * 500,
    swayAmp: 1.15,
  }];
}


// ============================================================================
// 6. DESERT BIOME MODULAR DESTRUCTIBLE ASSETS (Cacti, Water Tower, Utility
//    Poles, Hollow Gas Station / Outpost, Hollow Adobe Shack, Rock Piles, Scrub)
// ============================================================================

/** Saguaro cactus (5-6 pieces): base trunk, upper trunk, left arm, right arm, top crown. Arms snap first! */
export function makeDestructibleCactus(opts: {
  id: string;
  pos: V3;
  yaw?: number;
  scale?: number;
}): DestructiblePieceDef[] {
  const { id, pos, yaw = 0, scale = 1 } = opts;
  const col = "#4d8a3f";
  const out: DestructiblePieceDef[] = [];

  const p0 = xf(pos, yaw, [0, 1.35 * scale, 0]);
  out.push({
    id: `${id}:t0`, groupId: id,
    shape: { kind: "cyl", r: 0.38 * scale, r2: 0.34 * scale, h: 2.7 * scale, seg: 6 },
    pos: p0.pos, quat: p0.quat, color: col, mass: 180 * scale, breakForce: 14000, swayAmp: 0.35,
  });

  const p1 = xf(pos, yaw, [0, 3.85 * scale, 0]);
  out.push({
    id: `${id}:t1`, groupId: id,
    shape: { kind: "cyl", r: 0.33 * scale, r2: 0.28 * scale, h: 2.3 * scale, seg: 6 },
    pos: p1.pos, quat: p1.quat, color: col, mass: 110 * scale, breakForce: 6800, supportId: `${id}:t0`, swayAmp: 0.65,
  });

  // Left arm (elbow + upright segment moving as 1 snapping arm piece)
  const pL = xf(pos, yaw, [-0.95 * scale, 2.75 * scale, 0]);
  out.push({
    id: `${id}:armL`, groupId: id,
    shape: { kind: "box", size: [1.1 * scale, 1.8 * scale, 0.5 * scale] },
    colliderOnly: true,
    pos: pL.pos, quat: pL.quat, color: "#589c48", mass: 45 * scale, area: 1.8 * scale,
    breakForce: 2600 + hash01(id + "al") * 1200, supportId: `${id}:t0`, swayAmp: 0.9,
    subParts: [
      { shape: { kind: "box", size: [0.95 * scale, 0.44 * scale, 0.44 * scale] }, pos: [0.22 * scale, -0.55 * scale, 0], color: "#589c48" },
      { shape: { kind: "cyl", r: 0.25 * scale, h: 1.55 * scale, seg: 6 }, pos: [-0.22 * scale, 0.15 * scale, 0], color: "#589c48" },
    ],
  });

  // Right arm (slightly higher)
  const pR = xf(pos, yaw, [0.9 * scale, 3.35 * scale, 0]);
  out.push({
    id: `${id}:armR`, groupId: id,
    shape: { kind: "box", size: [1.05 * scale, 1.55 * scale, 0.5 * scale] },
    colliderOnly: true,
    pos: pR.pos, quat: pR.quat, color: "#589c48", mass: 38 * scale, area: 1.6 * scale,
    breakForce: 2100 + hash01(id + "ar") * 1100, supportId: `${id}:t1`, swayAmp: 0.95,
    subParts: [
      { shape: { kind: "box", size: [0.88 * scale, 0.4 * scale, 0.4 * scale] }, pos: [-0.2 * scale, -0.45 * scale, 0], color: "#589c48" },
      { shape: { kind: "cyl", r: 0.23 * scale, h: 1.35 * scale, seg: 6 }, pos: [0.2 * scale, 0.12 * scale, 0], color: "#589c48" },
    ],
  });

  return out;
}

/** Desert wooden telegraph / power pole (base + upper cross-armed pole that snaps cleanly). */
export function makeDestructibleUtilityPole(id: string, pos: V3, yaw = 0): DestructiblePieceDef[] {
  const pBase = xf(pos, yaw, [0, 0.65, 0]);
  const pTop = xf(pos, yaw, [0, 4.4, 0]);
  return [
    { id: `${id}:base`, groupId: id, shape: { kind: "cyl", r: 0.18, r2: 0.16, h: 1.3, seg: 6 }, pos: pBase.pos, color: "#6e4a30", mass: 120, breakForce: 45000, swayAmp: 0.08 },
    {
      id: `${id}:pole`, groupId: id,
      shape: { kind: "box", size: [2.2, 6.4, 0.4] },
      colliderOnly: true,
      pos: pTop.pos, quat: pTop.quat, color: "#7d5538", mass: 135, area: 2.8, breakForce: 5800, swayAmp: 0.85,
      subParts: [
        { shape: { kind: "cyl", r: 0.14, r2: 0.1, h: 6.3, seg: 6 }, pos: [0, 0, 0], color: "#7d5538" },
        { shape: { kind: "box", size: [2.4, 0.16, 0.16] }, pos: [0, 2.75, 0], color: "#6e4a30" },
        { shape: { kind: "box", size: [1.6, 0.14, 0.14] }, pos: [0, 2.15, 0], color: "#6e4a30" },
      ],
    },
  ];
}

/** Desert water tower (4 wooden stilts + platform deck + tank cylinder + cone roof — collapses piece-by-piece!). */
export function makeDestructibleWaterTower(id: string, pos: V3, yaw = 0): DestructiblePieceDef[] {
  const out: DestructiblePieceDef[] = [];
  const legOffsets: [number, number][] = [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]];
  legOffsets.forEach(([lx, lz], i) => {
    const p = xf(pos, yaw, [lx, 3.2, lz]);
    out.push({
      id: `${id}:leg${i}`, groupId: id,
      shape: { kind: "box", size: [0.38, 6.4, 0.38] },
      pos: p.pos, quat: p.quat, color: "#6e4a30", mass: 260, area: 2.4, breakForce: 22000 + i * 2500, swayAmp: 0.3,
    });
  });
  const pDeck = xf(pos, yaw, [0, 6.55, 0]);
  out.push({
    id: `${id}:deck`, groupId: id,
    shape: { kind: "box", size: [4.6, 0.36, 4.6] },
    pos: pDeck.pos, quat: pDeck.quat, color: "#8a5a3a", mass: 520, area: 8, breakForce: 26000, supportId: `${id}:leg0`, swayAmp: 0.35,
  });
  const pTank = xf(pos, yaw, [0, 8.7, 0]);
  out.push({
    id: `${id}:tank`, groupId: id,
    shape: { kind: "cyl", r: 2.25, h: 3.9, seg: 8 },
    pos: pTank.pos, quat: pTank.quat, color: "#c98a5e", mass: 1100, area: 16, breakForce: 32000, supportId: `${id}:deck`, swayAmp: 0.3,
  });
  const pRoof = xf(pos, yaw, [0, 11.45, 0]);
  out.push({
    id: `${id}:roof`, groupId: id,
    shape: { kind: "cone", r: 2.55, h: 1.7, seg: 8 },
    pos: pRoof.pos, quat: pRoof.quat, color: "#5c6773", mass: 240, area: 9, breakForce: 10500, supportId: `${id}:tank`, swayAmp: 0.55,
  });
  return out;
}

/**
 * 100% HOLLOW Desert Roadside Gas Station / Outpost:
 * hollow 4-wall shop + 3 detachable roof slabs + canopy deck on 4 thin pillars + 2 fuel pumps + tall highway sign!
 */
export function makeDestructibleGasStation(id: string, pos: V3, yaw = 0): DestructiblePieceDef[] {
  const out: DestructiblePieceDef[] = [];
  const push = (suffix: string, local: V3, size: V3, color: string, mass: number, breakForce: number, extra?: Partial<DestructiblePieceDef>) => {
    const p = xf(pos, yaw, local, extra?.rot);
    out.push({ id: `${id}:${suffix}`, groupId: id, shape: { kind: "box", size }, pos: p.pos, color, mass, breakForce, swayAmp: 0.25, ...extra, rot: undefined, quat: p.quat });
  };

  // Permanent concrete pad
  push("pad", [0, 0.16, 1.5], [14.5, 0.32, 13.5], PAL.concrete, 8000, 9999999, { swayAmp: 0 });

  // Hollow back shop (x in [-5.5, 5.5], z in [-5, -0.5], H = 3.8)
  const W = 10.6, D = 4.6, H = 3.8, t = 0.38, y0 = 0.32;
  push("wB", [0, y0 + H / 2, -5.0 + t / 2], [W, H, t], "#e8dcc4", 680, 46000);
  push("wL", [-W / 2 + t / 2, y0 + H / 2, -2.7], [t, H, D - t], "#e8dcc4", 420, 42000);
  push("wR", [W / 2 - t / 2, y0 + H / 2, -2.7], [t, H, D - t], "#e8dcc4", 420, 42000);
  push("wFL", [-3.3, y0 + H / 2, -0.5], [4.0, H, t], "#e8dcc4", 380, 38000, {
    subParts: [{ shape: { kind: "box", size: [2.6, 1.8, 0.12] }, pos: [0, 0.25, 0.22], color: PAL.glass }],
  });
  push("wFR", [3.3, y0 + H / 2, -0.5], [4.0, H, t], "#e8dcc4", 380, 38000, {
    subParts: [{ shape: { kind: "box", size: [2.6, 1.8, 0.12] }, pos: [0, 0.25, 0.22], color: PAL.glass }],
  });
  push("door", [0, y0 + 1.4, -0.5], [2.2, 2.8, 0.14], PAL.glass, 65, 5200, { swayAmp: 0.55 });
  // 3 detachable shop roof panels
  for (let i = 0; i < 3; i++) {
    push(`sroof${i}`, [(i - 1) * 3.7, y0 + H + 0.22, -2.7], [3.62, 0.36, D + 0.6], "#c95b3c", 220, 12500 + i * 2400, { supportId: `${id}:wB`, swayAmp: 0.45 });
  }

  // Fuel pump canopy (4 pillars + 3 detachable roof panels + red fascia strip — peels off dramatically!)
  const pCoords: [number, number][] = [[-4.6, 2.0], [4.6, 2.0], [-4.6, 6.2], [4.6, 6.2]];
  pCoords.forEach(([px, pz], i) => {
    push(`pil${i}`, [px, y0 + 2.3, pz], [0.42, 4.6, 0.42], PAL.white, 210, 24000);
  });
  for (let i = 0; i < 3; i++) {
    push(`can${i}`, [(i - 1) * 4.1, y0 + 4.85, 4.1], [4.02, 0.48, 5.8], PAL.white, 260, 11000 + i * 2200, {
      supportId: `${id}:pil0`,
      swayAmp: 0.5,
      subParts: [{ shape: { kind: "box", size: [4.02, 0.34, 0.14] }, pos: [0, 0.05, 2.94], color: PAL.red }],
    });
  }
  // 2 red fuel pumps
  push("pump1", [-2.2, y0 + 0.95, 4.1], [0.9, 1.9, 0.65], PAL.red, 140, 8200, {
    subParts: [{ shape: { kind: "box", size: [0.65, 0.45, 0.1] }, pos: [0, 0.35, 0.34], color: PAL.white }],
  });
  push("pump2", [2.2, y0 + 0.95, 4.1], [0.9, 1.9, 0.65], PAL.red, 140, 8200, {
    subParts: [{ shape: { kind: "box", size: [0.65, 0.45, 0.1] }, pos: [0, 0.35, 0.34], color: PAL.white }],
  });

  // Tall roadside motel/gas sign
  push("sign", [7.6, y0 + 4.4, 5.8], [0.6, 8.8, 0.6], PAL.dark, 180, 7400, {
    colliderOnly: true, swayAmp: 0.85, area: 5.5,
    subParts: [
      { shape: { kind: "cyl", r: 0.16, h: 8.6, seg: 6 }, pos: [0, 0, 0], color: PAL.steel },
      { shape: { kind: "box", size: [3.2, 1.6, 0.35] }, pos: [0, 3.6, 0], color: PAL.yellow },
      { shape: { kind: "box", size: [2.7, 0.7, 0.4] }, pos: [0, 3.6, 0], color: PAL.red },
    ],
  });

  return out;
}

/** 100% HOLLOW Desert Adobe / Ranch Shack (4 hollow walls + 4 flat timber roof panels + door). */
export function makeDestructibleAdobe(id: string, pos: V3, yaw = 0, scale = 1): DestructiblePieceDef[] {
  const out: DestructiblePieceDef[] = [];
  const wallCol = ["#d9ae84", "#cf9e72", "#e3c59e", "#c9855f"][Math.floor(hash01(id + "aw") * 4)];
  const W = 7.4 * scale, D = 6.0 * scale, H = 3.8 * scale, t = 0.42 * scale;
  const push = (s: string, local: V3, size: V3, color: string, mass: number, bf: number, extra?: Partial<DestructiblePieceDef>) => {
    const p = xf(pos, yaw, local, extra?.rot);
    out.push({ id: `${id}:${s}`, groupId: id, shape: { kind: "box", size }, pos: p.pos, color, mass, breakForce: bf, swayAmp: 0.2, ...extra, rot: undefined, quat: p.quat });
  };
  push("pad", [0, 0.15, 0], [W + 0.5, 0.3, D + 0.5], "#b39574", 4000, 9999999, { swayAmp: 0 });
  push("wF1", [-W * 0.28, 0.3 + H / 2, D / 2 - t / 2], [W * 0.42, H, t], wallCol, 520, 42000, {
    subParts: [{ shape: { kind: "box", size: [1.1 * scale, 1.1 * scale, 0.12] }, pos: [0, 0.25, t / 2 + 0.03], color: "#2b4570" }],
  });
  push("wF2", [W * 0.28, 0.3 + H / 2, D / 2 - t / 2], [W * 0.42, H, t], wallCol, 520, 44000, {
    subParts: [{ shape: { kind: "box", size: [1.1 * scale, 1.1 * scale, 0.12] }, pos: [0, 0.25, t / 2 + 0.03], color: "#2b4570" }],
  });
  push("door", [0, 0.3 + 1.25 * scale, D / 2 - t / 2], [1.2 * scale, 2.5 * scale, 0.14], "#6e452a", 55, 5400, { swayAmp: 0.5 });
  push("wB", [0, 0.3 + H / 2, -D / 2 + t / 2], [W, H, t], wallCol, 760, 48000);
  push("wL", [-W / 2 + t / 2, 0.3 + H / 2, 0], [t, H, D - 2 * t], wallCol, 560, 44000);
  push("wR", [W / 2 - t / 2, 0.3 + H / 2, 0], [t, H, D - 2 * t], wallCol, 560, 44000);
  // 4 detachable flat corrugated/timber roof slabs
  for (let ix of [-1, 1]) for (let iz of [-1, 1]) {
    push(`rf${ix}${iz}`, [ix * (W / 4), 0.3 + H + 0.18, iz * (D / 4)], [W / 2 + 0.2, 0.32, D / 2 + 0.2], "#8c5c3e", 170, 10500 + hash01(`${id}r${ix}${iz}`) * 5500, { supportId: `${id}:wB`, swayAmp: 0.45 });
  }
  return out;
}

/** Stacked sandstone boulders + loose rocks (small top rocks lift early, heavy base tumbles later). */
export function makeDestructibleRockPile(id: string, pos: V3, scale = 1, tint = "#c47448"): DestructiblePieceDef[] {
  const out: DestructiblePieceDef[] = [];
  const rocks: [number, number, number, number, number, number][] = [
    [0, 0.85, 0, 1.15, 1600, 82000],
    [1.1, 0.55, 0.6, 0.78, 620, 32000],
    [-0.95, 0.5, -0.5, 0.72, 520, 26000],
    [0.2, 1.65, -0.1, 0.62, 290, 11500],
    [-0.5, 0.35, 0.95, 0.45, 120, 4200],
  ];
  rocks.forEach(([rx, ry, rz, rr, m, bf], i) => {
    out.push({
      id: `${id}:rk${i}`, groupId: id,
      shape: { kind: "ball", r: rr * scale },
      pos: [pos[0] + rx * scale, pos[1] + ry * scale, pos[2] + rz * scale],
      color: i % 2 ? tint : "#b0633b",
      mass: m * scale,
      breakForce: bf,
      swayAmp: 0.15,
    });
  });
  return out;
}

/** Desert dry scrub / tumbleweed (ultra-low breakForce — whips into swirling clouds at EF0!). */
export function makeDestructibleScrub(id: string, pos: V3, scale = 1): DestructiblePieceDef[] {
  return [{
    id: `${id}:scrub`, groupId: id,
    shape: { kind: "ball", r: 0.58 * scale },
    pos: [pos[0], pos[1] + 0.42 * scale, pos[2]],
    color: hash01(id) > 0.45 ? "#9e8b52" : "#788547",
    mass: 9 * scale,
    area: 1.5 * scale,
    breakForce: 580 + hash01(id + "s") * 450,
    swayAmp: 1.25,
  }];
}

// ============================================================================
// 7. RAINFOREST BIOME MODULAR DESTRUCTIBLE ASSETS (Giant Emergent Canopy Trees,
//    Tropical Palms, Understory Ferns, Fallen Logs, Hollow Stilt Research Huts)
// ============================================================================

/**
 * Giant Rainforest Emergent Tree (12–16 pieces): 3 stacked trunk segments + 3 angled branches
 * + 8–10 layered multi-tone canopy leaf clusters! Foliage strips into a huge green cloud before limbs & trunk snap.
 */
export function makeDestructibleJungleTree(opts: {
  id: string;
  pos: V3;
  yaw?: number;
  scale?: number;
}): DestructiblePieceDef[] {
  const { id, pos, yaw = 0, scale = 1 } = opts;
  const out: DestructiblePieceDef[] = [];
  const greens = ["#1e6b24", "#2f8a32", "#46a845", "#5cb84d", "#247529"];

  // 3 stacked trunk segments (wide buttressed base -> tall slim upper trunk)
  const segs: [number, number, number, number, number, number][] = [
    [2.1, 0.72, 0.54, 4.2, 720, 42000],
    [6.1, 0.52, 0.40, 4.0, 440, 21000],
    [9.8, 0.38, 0.26, 3.6, 240, 11500],
  ];
  segs.forEach(([y, r, r2, h, m, bf], i) => {
    const p = xf(pos, yaw, [0, y * scale, 0]);
    out.push({
      id: `${id}:tr${i}`, groupId: id,
      shape: { kind: "cyl", r: r * scale, r2: r2 * scale, h: h * scale, seg: 6 },
      pos: p.pos, quat: p.quat, color: "#6b472e", mass: m * scale, breakForce: bf,
      supportId: i > 0 ? `${id}:tr${i - 1}` : undefined,
      swayAmp: 0.35 + i * 0.25,
    });
  });

  // 3 angled upper limbs + 9 overlapping lush canopy leaf blobs (peel off early into a swirling emerald vortex!)
  for (let b = 0; b < 3; b++) {
    const a = (b / 3) * Math.PI * 2 + hash01(`${id}ba${b}`) * 0.6;
    const pBr = xf(pos, yaw, [Math.cos(a) * 1.45 * scale, 10.6 * scale, Math.sin(a) * 1.45 * scale], [Math.sin(a) * 0.65, 0, -Math.cos(a) * 0.65]);
    out.push({
      id: `${id}:br${b}`, groupId: id,
      shape: { kind: "cyl", r: 0.22 * scale, r2: 0.14 * scale, h: 3.1 * scale, seg: 5 },
      pos: pBr.pos, quat: pBr.quat, color: "#785035", mass: 85 * scale, breakForce: 5400 + b * 900,
      supportId: `${id}:tr2`, swayAmp: 0.9,
    });
  }

  const canopyBlobs: [number, number, number, number][] = [
    [0, 13.4, 0, 2.7],
    [2.5, 12.1, 0.9, 2.25],
    [-2.4, 12.2, 1.1, 2.2],
    [0.8, 11.9, -2.5, 2.2],
    [-1.6, 12.3, -2.0, 2.1],
    [1.8, 13.2, -1.2, 1.9],
    [-1.8, 13.1, 1.3, 1.85],
    [0.2, 10.7, 2.2, 1.7],
    [-0.4, 10.6, -2.1, 1.7],
  ];
  canopyBlobs.forEach(([bx, by, bz, br], i) => {
    const p = xf(pos, yaw, [bx * scale, by * scale, bz * scale]);
    out.push({
      id: `${id}:can${i}`, groupId: id,
      shape: { kind: "ball", r: br * scale },
      pos: p.pos,
      color: greens[i % greens.length],
      mass: 28 * scale,
      area: br * br * 2.8 * scale,
      breakForce: 950 + hash01(`${id}cf${i}`) * 1800 + (i === 0 ? 1100 : 0), // strips early & progressively!
      supportId: `${id}:tr2`,
      swayAmp: 1.15,
    });
  });

  return out;
}

/** Tropical Palm Tree (2 trunk segments + 6 individual detachable frond blades). */
export function makeDestructiblePalm(id: string, pos: V3, yaw = 0, scale = 1): DestructiblePieceDef[] {
  const out: DestructiblePieceDef[] = [];
  const p0 = xf(pos, yaw, [0, 2.1 * scale, 0], [0, 0, -0.05]);
  out.push({ id: `${id}:t0`, groupId: id, shape: { kind: "cyl", r: 0.34 * scale, r2: 0.26 * scale, h: 4.2 * scale, seg: 6 }, pos: p0.pos, quat: p0.quat, color: "#9c744c", mass: 220 * scale, breakForce: 15500, swayAmp: 0.55 });
  const p1 = xf(pos, yaw, [0.22 * scale, 5.8 * scale, 0], [0, 0, -0.09]);
  out.push({ id: `${id}:t1`, groupId: id, shape: { kind: "cyl", r: 0.25 * scale, r2: 0.18 * scale, h: 3.6 * scale, seg: 6 }, pos: p1.pos, quat: p1.quat, color: "#a87e54", mass: 120 * scale, breakForce: 7600, supportId: `${id}:t0`, swayAmp: 0.95 });

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + hash01(`${id}pa${i}`) * 0.25;
    const pf = xf(pos, yaw, [0.42 * scale + Math.cos(a) * 1.7 * scale, 7.6 * scale, Math.sin(a) * 1.7 * scale], [0, -a, -0.35]);
    out.push({
      id: `${id}:fr${i}`, groupId: id,
      shape: { kind: "box", size: [3.4 * scale, 0.14 * scale, 0.95 * scale] },
      pos: pf.pos, quat: pf.quat, color: i % 2 ? "#46a845" : "#5cb84d",
      mass: 14 * scale, area: 2.8 * scale,
      breakForce: 850 + hash01(`${id}pf${i}`) * 950,
      supportId: `${id}:t1`, swayAmp: 1.25,
    });
  }
  return out;
}

/** 100% HOLLOW Rainforest Wooden Stilt Research Hut (4 stilts + deck + 4 hollow timber walls + 4 pitched thatch roof panels). */
export function makeDestructibleJungleHut(id: string, pos: V3, yaw = 0, scale = 1): DestructiblePieceDef[] {
  const out: DestructiblePieceDef[] = [];
  const W = 6.8 * scale, D = 5.4 * scale, H = 3.2 * scale, stiltH = 1.6 * scale, t = 0.28 * scale;
  const push = (s: string, local: V3, size: V3, color: string, mass: number, bf: number, extra?: Partial<DestructiblePieceDef>) => {
    const p = xf(pos, yaw, local, extra?.rot);
    out.push({ id: `${id}:${s}`, groupId: id, shape: { kind: "box", size }, pos: p.pos, color, mass, breakForce: bf, swayAmp: 0.3, ...extra, rot: undefined, quat: p.quat });
  };
  // 4 stilts
  const stilts: [number, number][] = [[-W * 0.42, -D * 0.42], [W * 0.42, -D * 0.42], [-W * 0.42, D * 0.42], [W * 0.42, D * 0.42]];
  stilts.forEach(([sx, sz], i) => push(`st${i}`, [sx, stiltH / 2, sz], [0.36 * scale, stiltH, 0.36 * scale], "#593b25", 140, 32000));
  // Floor deck
  push("deck", [0, stiltH + 0.16, 0], [W + 0.8 * scale, 0.32 * scale, D + 1.2 * scale], "#8a5a3a", 460, 29000, { supportId: `${id}:st0` });
  const y0 = stiltH + 0.32;
  // 4 hollow timber walls
  push("wB", [0, y0 + H / 2, -D / 2 + t / 2], [W, H, t], "#a6754b", 360, 26000, { supportId: `${id}:deck` });
  push("wL", [-W / 2 + t / 2, y0 + H / 2, 0], [t, H, D - 2 * t], "#a6754b", 280, 24000, { supportId: `${id}:deck` });
  push("wR", [W / 2 - t / 2, y0 + H / 2, 0], [t, H, D - 2 * t], "#a6754b", 280, 24000, { supportId: `${id}:deck` });
  push("wFL", [-W * 0.28, y0 + H / 2, D / 2 - t / 2], [W * 0.4, H, t], "#a6754b", 210, 22000, { supportId: `${id}:deck` });
  push("wFR", [W * 0.28, y0 + H / 2, D / 2 - t / 2], [W * 0.4, H, t], "#a6754b", 210, 22000, { supportId: `${id}:deck` });
  // 4 pitched thatch roof panels (peel off cleanly!)
  const roofH = 2.0 * scale, halfSpan = D / 2 + 0.7 * scale, slopeLen = Math.hypot(halfSpan, roofH), ang = Math.atan2(roofH, halfSpan);
  for (let side of [-1, 1]) for (let ix of [-1, 1]) {
    push(`rf${side > 0 ? "F" : "B"}${ix > 0 ? "R" : "L"}`, [ix * (W / 4 + 0.15 * scale), y0 + H + roofH * 0.5, side * halfSpan * 0.5], [W / 2 + 0.35 * scale, 0.24 * scale, slopeLen], "#c9a45a", 125, 7800 + hash01(`${id}hr${side}${ix}`) * 3500, {
      rot: [side * ang, 0, 0], supportId: `${id}:wB`, swayAmp: 0.6,
    });
  }
  return out;
}

/** Understory jungle fern cluster (low breakForce — floor strips into a green storm early!). */
export function makeDestructibleFern(id: string, pos: V3, scale = 1): DestructiblePieceDef[] {
  return [{
    id: `${id}:fern`, groupId: id,
    shape: { kind: "cone", r: 1.15 * scale, h: 0.95 * scale, seg: 6 },
    pos: [pos[0], pos[1] + 0.45 * scale, pos[2]],
    color: hash01(id) > 0.5 ? "#389e3c" : "#5cb84d",
    mass: 12 * scale,
    area: 1.9 * scale,
    breakForce: 620 + hash01(id + "fn") * 500,
    swayAmp: 1.25,
  }];
}
