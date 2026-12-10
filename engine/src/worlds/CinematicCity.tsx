// ENGINE v5.4 FLAGSHIP SUNLIT CINEMATIC CITY & PLAZA WORLD:
// Fixes the low-poly world look while preserving Awkward Scale's vibrant, poppy sunlit identity:
//   - Deep multi-tier urban canyon intersection (4-lane avenue + cross street + corner pedestrian plaza)
//   - Layered architectural low-poly skyscrapers (ground-floor glowing glass lobbies, horizontal cornice ledges,
//     stepped tower setbacks, reflective glossy glass curtain walls with warm lit interior windows, rooftop clutter)
//   - Glossy vibrant vehicles (`surfaceMat(..., "paint")`, reflective `"glass"` windshields, glowing headlights)
//   - Detailed road craft (sheen asphalt, worn crosswalk stripes, subtle tire skid curves, manholes, kerbs)
//   - Working 3D traffic signals + walk signals + foreground storytelling clutter (hydrants, benches, bins, kiosk)
//   - Two authentic flavors: "mumbai" (poppy Indian shop signs, awnings, BEST bus, autos, kaali-peeli, palms)
//     and "metro" (global downtown plaza canyon, cabs, city buses, giant glass towers).
import React, { memo, useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { PAL, surfaceMat, type SurfaceKind } from "../three/Flat";
import { signTex, stripeTex, texMat, tiled } from "../three/PixelTex";
import { TimesSquarePlaza, type PlazaLiveMode } from "./TimesSquarePlaza";
import type { V3 } from "../physics/sim";

export type CityFlavor = "mumbai" | "metro";

const B: React.FC<{
  p: V3;
  s: V3;
  c: string;
  k?: SurfaceKind;
  r?: V3;
  shadow?: boolean;
  m?: THREE.Material | THREE.Material[];
}> = ({ p, s, c, k = "matte", r, shadow = true, m }) => (
  <mesh position={p} rotation={r} castShadow={shadow} receiveShadow material={m ?? surfaceMat(c, k)}>
    <boxGeometry args={s} />
  </mesh>
);

const C: React.FC<{
  p: V3;
  r: number;
  r2?: number;
  h: number;
  c: string;
  k?: SurfaceKind;
  seg?: number;
  rot?: V3;
  shadow?: boolean;
}> = ({ p, r, r2, h, c, k = "matte", seg = 8, rot, shadow = true }) => (
  <mesh position={p} rotation={rot} castShadow={shadow} receiveShadow material={surfaceMat(c, k)}>
    <cylinderGeometry args={[r2 ?? r, r, h, seg]} />
  </mesh>
);

const glowCache = new Map<string, THREE.MeshBasicMaterial>();
const glowMat = (c: string) => {
  if (!glowCache.has(c)) glowCache.set(c, new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
  return glowCache.get(c)!;
};

// Crisp procedural architectural skyscraper facade texture (reflective blue-tinted glass + warm glowing interior rooms + cornice lines)
const towerTexCache = new Map<string, THREE.CanvasTexture>();
function towerFacadeTex(cols: number, rows: number, wall: string, glass: string, litColor: string, seed: string) {
  const key = `twf|${cols}|${rows}|${wall}|${glass}|${litColor}|${seed}`;
  if (!towerTexCache.has(key)) {
    const cw = 32, ch = 36;
    const c = document.createElement("canvas");
    c.width = cols * cw;
    c.height = rows * ch;
    const g = c.getContext("2d")!;
    g.fillStyle = wall;
    g.fillRect(0, 0, c.width, c.height);
    for (let r = 0; r < rows; r++) {
      // Subtle floor spandrel ledge band
      g.fillStyle = "rgba(0,0,0,0.12)";
      g.fillRect(0, r * ch, c.width, 3);
      g.fillStyle = "rgba(255,255,255,0.16)";
      g.fillRect(0, r * ch + 3, c.width, 2);
      const floorLitBias = random(`${seed}fl${r}`) > 0.62 ? 0.55 : 0.25;
      for (let k = 0; k < cols; k++) {
        const lit = random(`${seed}${r}.${k}`) < floorLitBias;
        const wx = k * cw + 5, wy = r * ch + 7, ww = cw - 10, wh = ch - 13;
        g.fillStyle = lit ? litColor : glass;
        g.fillRect(wx, wy, ww, wh);
        // Subtle sunlit sky reflection stripe across dark glass panes
        if (!lit) {
          g.fillStyle = "rgba(255,255,255,0.22)";
          g.fillRect(wx, wy, ww, 4);
          g.fillStyle = "rgba(18,38,68,0.22)";
          g.fillRect(wx, wy + wh - 4, ww, 4);
        } else {
          g.fillStyle = "rgba(255,255,255,0.35)";
          g.fillRect(wx + 2, wy + 2, ww - 4, 4);
        }
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.anisotropy = 8;
    towerTexCache.set(key, t);
  }
  return towerTexCache.get(key)!;
}

/** Architectural low-poly skyscraper with podium lobby, glowing ground windows, recessed cornice bands & stepped crown! */
export const ArchitecturalTower: React.FC<{
  position: V3;
  w: number;
  d: number;
  h: number;
  wall: string;
  accent?: string;
  seed: string;
  glassTower?: boolean;
  shop?: { name: string; hindi?: string; bg: string; fg: string; awn: [string, string] };
}> = memo(({ position, w, d, h, wall, accent = "#e6edf5", seed, glassTower = false, shop }) => {
  const podiumH = Math.min(4.6, h * 0.25);
  const mainH = Math.max(4, h - podiumH);
  const hasSetback = h >= 26;
  const topH = hasSetback ? Math.min(12, h * 0.24) : 0;
  const shaftH = mainH - topH;

  const mats = useMemo(() => {
    const colsW = Math.max(3, Math.round(w / 2.4));
    const colsD = Math.max(3, Math.round(d / 2.4));
    const rows = Math.max(2, Math.round(shaftH / 3.3));
    const glassCol = glassTower ? "#2f6ea8" : "#386894";
    const litCol = "#ffe89e";
    const mk = (cols: number, tag: string) => {
      const tex = towerFacadeTex(cols, rows, wall, glassCol, litCol, `${seed}${tag}`);
      return new THREE.MeshStandardMaterial({
        map: tex,
        roughness: glassTower ? 0.26 : 0.62,
        metalness: glassTower ? 0.28 : 0.06,
        flatShading: true,
        emissive: new THREE.Color("#ffd98a"),
        emissiveIntensity: 0.08,
      });
    };
    const roof = surfaceMat("#6a7482", "matte");
    return [mk(colsD, "x"), mk(colsD, "x"), roof, roof, mk(colsW, "z"), mk(colsW, "z")];
  }, [w, d, shaftH, wall, glassTower, seed]);

  const signM = useMemo(
    () =>
      shop
        ? texMat(signTex(shop.name, { bg: shop.bg, fg: shop.fg, hindi: shop.hindi, border: "#1b2432" }), `csign|${shop.name}`)
        : null,
    [shop]
  );
  const awnM = useMemo(
    () =>
      shop ? texMat(tiled(stripeTex(shop.awn[0], shop.awn[1]), Math.max(2, Math.round(w / 1.4)), 1), `cawn|${shop.awn.join()}|${w}`) : null,
    [shop, w]
  );

  const ledgeCount = Math.min(4, Math.floor(shaftH / 10));

  return (
    <group position={position}>
      {/* Ground-floor recessed storefront / warm sunlit lobby with crisp glass mullions */}
      <B p={[0, podiumH / 2, 0]} s={[w - 0.2, podiumH, d - 0.2]} c="#273240" k="matte" />
      <B p={[0, podiumH * 0.44, d / 2 - 0.05]} s={[w - 1.2, podiumH * 0.72, 0.14]} c="#f2d594" k="litWindow" shadow={false} />
      <B p={[0, podiumH * 0.44, -d / 2 + 0.05]} s={[w - 1.2, podiumH * 0.72, 0.14]} c="#f2d594" k="litWindow" shadow={false} />
      <B p={[w / 2 - 0.05, podiumH * 0.44, 0]} s={[0.14, podiumH * 0.72, d - 1.2]} c="#f2d594" k="litWindow" shadow={false} />
      <B p={[-w / 2 + 0.05, podiumH * 0.44, 0]} s={[0.14, podiumH * 0.72, d - 1.2]} c="#f2d594" k="litWindow" shadow={false} />
      {/* Storefront vertical mullion dividers so lobbies read as crisp architectural glass */}
      {[-0.28, 0, 0.28].map((f, mi) => (
        <React.Fragment key={`m${mi}`}>
          <B p={[f * (w - 1.4), podiumH * 0.44, d / 2 + 0.01]} s={[0.14, podiumH * 0.78, 0.12]} c="#2b3644" k="metal" shadow={false} />
          <B p={[f * (w - 1.4), podiumH * 0.44, -d / 2 - 0.01]} s={[0.14, podiumH * 0.78, 0.12]} c="#2b3644" k="metal" shadow={false} />
          <B p={[w / 2 + 0.01, podiumH * 0.44, f * (d - 1.4)]} s={[0.12, podiumH * 0.78, 0.14]} c="#2b3644" k="metal" shadow={false} />
          <B p={[-w / 2 - 0.01, podiumH * 0.44, f * (d - 1.4)]} s={[0.12, podiumH * 0.78, 0.14]} c="#2b3644" k="metal" shadow={false} />
        </React.Fragment>
      ))}
      {/* Corner storefront pillars */}
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
        <B key={i} p={[sx * (w / 2 - 0.35), podiumH / 2, sz * (d / 2 - 0.35)]} s={[0.72, podiumH, 0.72]} c={accent} k="matte" />
      ))}
      {/* Crisp overhanging podium cornice slab */}
      <B p={[0, podiumH + 0.18, 0]} s={[w + 0.55, 0.38, d + 0.55]} c={accent} k="matte" />

      {/* Optional poppy Indian shop board + striped awning on +Z / +X side */}
      {shop && signM && awnM && (
        <group position={[0, 0, d / 2 + 0.08]}>
          <mesh position={[0, podiumH - 0.45, 0.12]} material={signM} castShadow>
            <boxGeometry args={[w - 0.6, 0.92, 0.14]} />
          </mesh>
          <mesh position={[0, podiumH - 1.08, 0.72]} rotation={[0.26, 0, 0]} material={awnM} castShadow>
            <boxGeometry args={[w - 0.8, 0.07, 1.35]} />
          </mesh>
        </group>
      )}

      {/* Main tower shaft */}
      <mesh position={[0, podiumH + 0.36 + shaftH / 2, 0]} material={mats} castShadow receiveShadow>
        <boxGeometry args={[w, shaftH, d]} />
      </mesh>
      {/* Horizontal architectural cornice ledges for crisp AO shadow bands! */}
      {Array.from({ length: ledgeCount }, (_, i) => {
        const ly = podiumH + 0.36 + ((i + 1) / (ledgeCount + 1)) * shaftH;
        return <B key={i} p={[0, ly, 0]} s={[w + 0.36, 0.28, d + 0.36]} c={accent} k="matte" />;
      })}
      {/* Crown parapet */}
      <B p={[0, podiumH + 0.36 + shaftH + 0.24, 0]} s={[w + 0.5, 0.52, d + 0.5]} c={accent} k="matte" />

      {/* Stepped upper setback crown + rooftop mechanical units & spire */}
      {hasSetback && (
        <group position={[0, podiumH + 0.36 + shaftH + 0.5, 0]}>
          <mesh position={[0, topH / 2, 0]} material={mats} castShadow receiveShadow>
            <boxGeometry args={[w * 0.72, topH, d * 0.72]} />
          </mesh>
          <B p={[0, topH + 0.22, 0]} s={[w * 0.76, 0.44, d * 0.76]} c={accent} k="matte" />
          <B p={[-w * 0.16, topH + 1.0, 0]} s={[2.2, 1.3, 1.8]} c="#9aa6b5" k="metal" />
          <C p={[w * 0.18, topH + 1.1, d * 0.14]} r={0.75} h={1.5} c="#1f2630" k="paint" />
          {h > 38 && <C p={[0, topH + 4.8, 0]} r={0.14} r2={0.04} h={9.2} c="#d5dde6" k="metal" seg={6} />}
        </group>
      )}
    </group>
  );
});

/** Glossy vibrant low-poly sedan (painted body + reflective glass + glowing headlights & taillights). */
export const GlossyCar: React.FC<{
  position: V3;
  yaw?: number;
  color: string;
  taxi?: boolean;
}> = memo(({ position, yaw = 0, color, taxi = false }) => (
  <group position={position} rotation={[0, yaw, 0]}>
    {/* Lower body */}
    <B p={[0, 0.54, 0]} s={[4.2, 0.64, 1.82]} c={color} k="paint" />
    {/* Glossy cabin glass & painted roof */}
    <B p={[-0.18, 1.12, 0]} s={[2.25, 0.56, 1.62]} c="#274b6e" k="glass" />
    <B p={[-0.18, 1.42, 0]} s={[2.18, 0.08, 1.60]} c={taxi ? "#f6c92e" : color} k="paint" />
    {taxi && <B p={[-0.18, 1.54, 0]} s={[0.48, 0.16, 0.26]} c="#ffe042" m={glowMat("#ffe866")} shadow={false} />}
    {/* Bumpers & chrome trim */}
    <B p={[2.14, 0.34, 0]} s={[0.14, 0.22, 1.84]} c="#232a34" k="metal" />
    <B p={[-2.14, 0.34, 0]} s={[0.14, 0.22, 1.84]} c="#232a34" k="metal" />
    {/* Wheels + metallic rims */}
    {[[-1.32, 0.9], [1.32, 0.9], [-1.32, -0.9], [1.32, -0.9]].map(([x, z], i) => (
      <group key={i} position={[x, 0.34, z]}>
        <C p={[0, 0, 0]} r={0.34} h={0.26} c="#1c2026" k="matte" seg={10} rot={[Math.PI / 2, 0, 0]} />
        <C p={[0, 0, z > 0 ? 0.13 : -0.13]} r={0.17} h={0.04} c="#d0d8e2" k="metal" seg={8} rot={[Math.PI / 2, 0, 0]} />
      </group>
    ))}
    {/* Glowing headlights & red taillights */}
    {[-0.62, 0.62].map((z) => (
      <React.Fragment key={z}>
        <B p={[2.12, 0.62, z]} s={[0.06, 0.18, 0.34]} c="#fff" m={glowMat("#fff7d6")} shadow={false} />
        <B p={[-2.12, 0.62, z]} s={[0.06, 0.18, 0.32]} c="#f00" m={glowMat("#ff3830")} shadow={false} />
      </React.Fragment>
    ))}
  </group>
));

/** Vibrant glossy red Mumbai BEST Bus / City Bus with reflective glass windows & glowing route board. */
export const GlossyCityBus: React.FC<{
  position: V3;
  yaw?: number;
  color?: string;
  stripe?: string;
}> = memo(({ position, yaw = 0, color = "#e0352b", stripe = "#fff3d6" }) => (
  <group position={position} rotation={[0, yaw, 0]}>
    <B p={[0, 1.05, 0]} s={[10.4, 1.25, 2.48]} c={color} k="paint" />
    <B p={[0, 1.66, 0]} s={[10.44, 0.14, 2.52]} c={stripe} k="paint" />
    <B p={[0, 2.28, 0]} s={[10.2, 1.08, 2.44]} c="#224466" k="glass" />
    {/* Window mullions */}
    {[-4.2, -2.8, -1.4, 0, 1.4, 2.8, 4.2].map((x) => (
      <B key={x} p={[x, 2.28, 0]} s={[0.14, 1.12, 2.50]} c={color} k="paint" />
    ))}
    <B p={[0, 2.98, 0]} s={[10.4, 0.38, 2.48]} c={color} k="paint" />
    <B p={[-1.2, 3.26, 0]} s={[3.8, 0.24, 1.7]} c="#dce4ec" k="metal" />
    {/* Wheels */}
    {[[-3.4, 1.22], [3.4, 1.22], [-3.4, -1.22], [3.4, -1.22]].map(([x, z], i) => (
      <group key={i} position={[x, 0.48, z]}>
        <C p={[0, 0, 0]} r={0.48} h={0.32} c="#1a1e24" k="matte" seg={10} rot={[Math.PI / 2, 0, 0]} />
        <C p={[0, 0, z > 0 ? 0.16 : -0.16]} r={0.24} h={0.04} c="#cfd8e3" k="metal" seg={8} rot={[Math.PI / 2, 0, 0]} />
      </group>
    ))}
    {/* Headlights, amber LED header & red taillights */}
    <B p={[5.22, 2.95, 0]} s={[0.06, 0.26, 1.85]} c="#ffae3b" m={glowMat("#ffbe42")} shadow={false} />
    {[-0.85, 0.85].map((z) => (
      <React.Fragment key={z}>
        <B p={[5.22, 0.85, z]} s={[0.06, 0.22, 0.34]} c="#fff" m={glowMat("#fff7d6")} shadow={false} />
        <B p={[-5.22, 0.92, z]} s={[0.06, 0.26, 0.28]} c="#f00" m={glowMat("#ff3830")} shadow={false} />
      </React.Fragment>
    ))}
  </group>
));

/** Lush stylized low-poly boulevard tree (multi-crown vibrant green + planter box). */
const PlazaTree: React.FC<{ position: V3; seed: string; height?: number }> = memo(({ position, seed, height = 5.4 }) => {
  const leafCol = random(seed + "lc") > 0.5 ? "#38b349" : "#54c242";
  const topCol = "#72d654";
  return (
    <group position={position}>
      <B p={[0, 0.34, 0]} s={[1.65, 0.68, 1.65]} c="#dfd6c5" k="matte" />
      <B p={[0, 0.70, 0]} s={[1.45, 0.08, 1.45]} c="#5c422e" k="matte" />
      <C p={[0, height * 0.34, 0]} r={0.22} r2={0.16} h={height * 0.56} c="#7a4f30" k="matte" seg={6} />
      <B p={[0, height * 0.68, 0]} s={[2.25, 1.85, 2.25]} c={leafCol} k="foliage" />
      <B p={[0.35, height * 0.92, -0.25]} s={[1.65, 1.35, 1.65]} c={topCol} k="foliage" />
      <B p={[-0.45, height * 0.58, 0.35]} s={[1.35, 1.15, 1.35]} c="#2d943c" k="foliage" />
    </group>
  );
});

const MUMBAI_SHOPS: { name: string; hindi?: string; bg: string; fg: string; awn: [string, string] }[] = [
  { name: "RAJU CUTTING CHAI", hindi: "राजू कटिंग चाय", bg: "#f4d35e", fg: "#b3261e", awn: ["#e0483f", "#fff6e5"] },
  { name: "LAXMI SWEETS", hindi: "लक्ष्मी स्वीट्स", bg: "#ff8c24", fg: "#ffffff", awn: ["#ff8c24", "#fff4d6"] },
  { name: "SAI MEDICAL", bg: "#1ca350", fg: "#ffffff", awn: ["#1ca350", "#ffffff"] },
  { name: "STAR MOBILE 5G", bg: "#2673d9", fg: "#ffffff", awn: ["#2673d9", "#d6ecff"] },
  { name: "MUMBAI BAKERY", hindi: "मुंबई बेकरी", bg: "#d93626", fg: "#fff5d6", awn: ["#d93626", "#f4d35e"] },
  { name: "ROYAL TAILORS", bg: "#7a4cc9", fg: "#fff4d0", awn: ["#7a4cc9", "#f2dcff"] },
];

const TOWER_WALLS_MUMBAI = ["#f0e4ce", "#e8b07d", "#8cc2eb", "#f4efe4", "#e38c76", "#a2d4b0", "#f2cf7e", "#c4bde0"];
const TOWER_WALLS_METRO  = ["#e4ded4", "#c6d4e3", "#d9cbb8", "#b8cbe0", "#e6d2bc", "#a6bed8", "#dcd6cc", "#c2ccd6"];

/**
 * Flagship Engine v5.4 Sunlit Cinematic City Intersection & Plaza:
 *   - Avenue runs along Z (x = -8..+8), cross street runs along X (z = -7..+7).
 *   - Hero foreground pedestrian plaza sits at NE/SE corners (x = 9..24, z = 8..24 and x = -24..-9, z = 8..24).
 *   - Deep urban skyscraper canyon runs 240 m down -Z and +Z, surrounded by a 360° horizon ring of 64 towers!
 */
export const CinematicCity: React.FC<{
  flavor?: CityFlavor;
  t?: number;
  traffic?: boolean;
  /** Mounts the iconic Times Square–style Downtown Billboard Plaza down the -Z avenue at z = -84 (default true!). */
  downtownPlaza?: boolean;
  plazaLiveMode?: PlazaLiveMode;
  plazaHeadline?: string;
  plazaSubline?: string;
  plazaSpecks?: number;
  /** Optional list of deterministic building seeds (e.g. ["cb6_-1", "cb5_1"]) to omit so a destructible ArchitecturalTower can occupy that exact lot cleanly! */
  hideSeeds?: string[];
}> = memo(({
  flavor = "mumbai",
  t = 0,
  traffic = true,
  downtownPlaza = true,
  plazaLiveMode = "normal",
  plazaHeadline = "LIVE DOWNTOWN PLAZA",
  plazaSubline = "BREAKING COVERAGE · STAY CLEAR",
  plazaSpecks = 0,
  hideSeeds,
}) => {
  const walls = flavor === "mumbai" ? TOWER_WALLS_MUMBAI : TOWER_WALLS_METRO;

  // Deterministic hero & mid-canyon skyscrapers lining all 4 quadrants around the intersection
  const buildings = useMemo(() => {
    const list: {
      x: number; z: number; w: number; d: number; h: number; wall: string; glass: boolean; seed: string;
      shop?: (typeof MUMBAI_SHOPS)[number];
    }[] = [];

    // Near canyon rows along both sides of the main -Z / +Z avenue
    const zSteps = [-170, -142, -116, -92, -68, -46, -24, 24, 46, 72, 100];
    zSteps.forEach((z, zi) => {
      // Leave clean space at z = -54..-116 for the integrated Downtown Times Square Plaza!
      if (downtownPlaza && z <= -54 && z >= -118) return;
      [-1, 1].forEach((side) => {
        const w = 15 + random(`cbw${zi}${side}`) * 7;
        const d = 16 + random(`cbd${zi}${side}`) * 6;
        const dist = Math.abs(z);
        const h = (dist < 40 ? 22 : 34) + Math.pow(random(`cbh${zi}${side}`), 1.15) * (dist < 40 ? 34 : 58);
        const x = side * (16 + w * 0.5 + (Math.abs(z) < 28 && side > 0 ? 5.5 : 0)); // extra plaza breathing room at NE corner!
        const wall = walls[Math.floor(random(`cbc${zi}${side}`) * walls.length)];
        const glass = random(`cbg${zi}${side}`) > 0.52;
        const shop =
          flavor === "mumbai" && Math.abs(z) < 55
            ? MUMBAI_SHOPS[(zi + (side > 0 ? 0 : 3)) % MUMBAI_SHOPS.length]
            : undefined;
        list.push({ x, z, w, d, h, wall, glass, seed: `cb${zi}_${side}`, shop });
      });
    });

    // Cross-street flanking towers (so left/right camera pans & reverse angles stay 100% rich!)
    [-80, -54, -34, 42, 68, 94].forEach((x, xi) => {
      [-1, 1].forEach((side) => {
        const w = 16 + random(`cxw${xi}${side}`) * 6;
        const d = 15 + random(`cxd${xi}${side}`) * 5;
        const h = 26 + random(`cxh${xi}${side}`) * 46;
        const z = side * (17 + d * 0.5);
        const wall = walls[Math.floor(random(`cxc${xi}${side}`) * walls.length)];
        list.push({ x, z, w, d, h, wall, glass: random(`cxg${xi}${side}`) > 0.45, seed: `cx${xi}_${side}` });
      });
    });

    // Outer 360-degree skyline ring fading into sunlit exponential haze (zero horizon gaps!)
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2 + random(`sha${i}`) * 0.06;
      const r = 130 + random(`shr${i}`) * 130;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (Math.abs(x) < 18) continue; // keep the entire main avenue corridor 100% clear of buildings to the horizon!
      if (downtownPlaza && Math.abs(x) < 42 && z < -48 && z > -126) continue;
      const w = 16 + random(`shw${i}`) * 14;
      const d = 16 + random(`shd${i}`) * 14;
      const h = 38 + Math.pow(random(`shh${i}`), 1.2) * 86;
      const wall = walls[i % walls.length];
      list.push({ x, z, w, d, h, wall, glass: i % 3 === 0, seed: `sh${i}` });
    }
    return list;
  }, [flavor, walls, downtownPlaza]);

  // Moving/parked colorful traffic along the avenue
  const cars = useMemo(
    () => [
      { x: -4.2, z0: -48, dir: 1, spd: 8.5, col: "#f5c22c", taxi: true },
      { x: -4.2, z0: -18, dir: 1, spd: 8.5, col: "#2589eb", taxi: false },
      { x: -1.6, z0: -32, dir: 1, spd: 7.4, col: "#e03a30", taxi: false },
      { x: -1.6, z0: 14,  dir: 1, spd: 7.4, col: "#2eb86b", taxi: false },
      { x: 1.6,  z0: -12, dir: -1, spd: 8.0, col: "#f5c22c", taxi: true },
      { x: 4.2,  z0: -38, dir: -1, spd: 9.0, col: "#ffffff", taxi: false },
      { x: 4.2,  z0: 26,  dir: -1, spd: 9.0, col: "#ff8826", taxi: false },
    ],
    []
  );

  // Subtle dark rubber tire-skid curves & asphalt detail at the intersection
  const skids = useMemo(
    () => [
      { p: [-3.4, 0.015, 2.2] as V3, s: [0.16, 0.008, 7.5] as V3, r: [0, 0.14, 0] as V3 },
      { p: [-2.1, 0.015, 2.4] as V3, s: [0.14, 0.008, 6.8] as V3, r: [0, 0.14, 0] as V3 },
      { p: [3.2,  0.015, -3.6] as V3, s: [0.16, 0.008, 6.4] as V3, r: [0, -0.18, 0] as V3 },
      { p: [4.5,  0.015, -3.4] as V3, s: [0.14, 0.008, 5.9] as V3, r: [0, -0.18, 0] as V3 },
    ],
    []
  );

  return (
    <group>
      {/* Vast base ground slab (prevents any horizon void) */}
      <mesh position={[0, -0.18, 0]} receiveShadow material={surfaceMat("#b5bcc4", "matte")}>
        <cylinderGeometry args={[950, 950, 0.12, 48]} />
      </mesh>

      {/* Main Avenue & Cross-Street Asphalt with subtle sunlit specular sheen! */}
      <B p={[0, -0.04, 0]} s={[16.2, 0.08, 620]} c="#4c5460" k="asphalt" shadow={false} />
      <B p={[0, -0.038, 0]} s={[620, 0.08, 14.8]} c="#4c5460" k="asphalt" shadow={false} />

      {/* Crisp Sidewalk Aprons & Corner Plazas with raised yellow/black or stone kerbs */}
      {(downtownPlaza
        ? [
            // North sidewalks split cleanly around the Downtown Times Square Plaza (z = -54..-114)!
            { p: [-20, 0.04, -31]  as V3, s: [24, 0.18, 46]  as V3 },
            { p: [20,  0.04, -31]  as V3, s: [24, 0.18, 46]  as V3 },
            { p: [-20, 0.04, -211] as V3, s: [24, 0.18, 194] as V3 },
            { p: [20,  0.04, -211] as V3, s: [24, 0.18, 194] as V3 },
            { p: [-20, 0.04, 158]  as V3, s: [24, 0.18, 300] as V3 },
            { p: [20,  0.04, 158]  as V3, s: [24, 0.18, 300] as V3 },
          ]
        : [
            { p: [-20, 0.04, -158] as V3, s: [24, 0.18, 300] as V3 },
            { p: [20,  0.04, -158] as V3, s: [24, 0.18, 300] as V3 },
            { p: [-20, 0.04, 158]  as V3, s: [24, 0.18, 300] as V3 },
            { p: [20,  0.04, 158]  as V3, s: [24, 0.18, 300] as V3 },
          ]
      ).map((sw, i) => (
        <B key={i} p={sw.p} s={sw.s} c={flavor === "mumbai" ? "#dfd4be" : "#cfd5dc"} k="matte" shadow={false} />
      ))}

      {/* Painted kerbs along the intersection corners */}
      {Array.from({ length: 24 }, (_, i) => {
        const z = 8 + i * 1.4;
        const c = flavor === "mumbai" ? (i % 2 ? "#f6c92e" : "#22272f") : "#b9c2cc";
        return (
          <React.Fragment key={i}>
            <B p={[8.25, 0.09, z]} s={[0.36, 0.22, 1.32]} c={c} k="paint" />
            <B p={[-8.25, 0.09, z]} s={[0.36, 0.22, 1.32]} c={c} k="paint" />
            <B p={[8.25, 0.09, -z]} s={[0.36, 0.22, 1.32]} c={c} k="paint" />
            <B p={[-8.25, 0.09, -z]} s={[0.36, 0.22, 1.32]} c={c} k="paint" />
          </React.Fragment>
        );
      })}

      {/* Center double-yellow divider + crisp white lane dashes */}
      {[-0.14, 0.14].map((x) => (
        <React.Fragment key={x}>
          <B p={[x, 0.008, -110]} s={[0.12, 0.01, 200]} c="#f5c936" k="paint" shadow={false} />
          <B p={[x, 0.008, 110]} s={[0.12, 0.01, 200]} c="#f5c936" k="paint" shadow={false} />
        </React.Fragment>
      ))}
      {Array.from({ length: 40 }, (_, i) => -160 + i * 8).map((z) =>
        Math.abs(z) < 12 ? null : (
          <React.Fragment key={z}>
            <B p={[-3.9, 0.008, z]} s={[0.12, 0.01, 3.2]} c="#eef4fa" k="paint" shadow={false} />
            <B p={[3.9, 0.008, z]} s={[0.12, 0.01, 3.2]} c="#eef4fa" k="paint" shadow={false} />
          </React.Fragment>
        )
      )}

      {/* 4 Zebra Crosswalks around the central intersection */}
      {[-6.5, -5.0, -3.5, -2.0, -0.5, 1.0, 2.5, 4.0, 5.5, 7.0].map((o, i) => (
        <React.Fragment key={i}>
          <B p={[o, 0.01, 9.2]} s={[0.76, 0.012, 3.4]} c="#f2f6fa" k="paint" shadow={false} />
          <B p={[o, 0.01, -9.2]} s={[0.76, 0.012, 3.4]} c="#f2f6fa" k="paint" shadow={false} />
        </React.Fragment>
      ))}
      {[-5.5, -4.0, -2.5, -1.0, 0.5, 2.0, 3.5, 5.0].map((o, i) => (
        <React.Fragment key={`c${i}`}>
          <B p={[9.8, 0.01, o]} s={[3.2, 0.012, 0.76]} c="#f2f6fa" k="paint" shadow={false} />
          <B p={[-9.8, 0.01, o]} s={[3.2, 0.012, 0.76]} c="#f2f6fa" k="paint" shadow={false} />
        </React.Fragment>
      ))}

      {/* Subtle asphalt wear: tire skids & storm manhole covers */}
      {skids.map((sk, i) => (
        <B key={i} p={sk.p} s={sk.s} r={sk.r} c="#262b32" k="matte" shadow={false} />
      ))}
      {[[-5.8, -5.2], [5.8, 4.6], [-6.2, 16.5]].map(([x, z], i) => (
        <C key={i} p={[x, 0.012, z]} r={0.42} h={0.02} c="#56606d" k="metal" seg={8} shadow={false} />
      ))}

      {/* Foreground Plaza Storytelling Props (depth layers: benches, red hydrants, bins, bollards, trees, lamps) */}
      {[
        [10.8, 0.13, 12.6],
        [10.8, 0.13, 17.8],
        [-10.8, 0.13, 13.0],
        [10.8, 0.13, -13.5],
      ].map((p, i) => (
        <group key={`bn${i}`} position={p as V3} rotation={[0, i === 2 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <B p={[0, 0.48, 0]} s={[2.1, 0.10, 0.56]} c="#b86b3a" k="paint" />
          <B p={[0, 0.86, -0.24]} s={[2.1, 0.42, 0.08]} c="#b86b3a" k="paint" />
          {[-0.85, 0.85].map((lx) => (
            <B key={lx} p={[lx, 0.24, 0]} s={[0.10, 0.48, 0.50]} c="#27303c" k="metal" />
          ))}
        </group>
      ))}

      {/* Iconic glossy red fire hydrants & green recycling bins at plaza corners */}
      {[[9.2, 0.13, 10.6], [-9.2, 0.13, -10.8]].map((p, i) => (
        <group key={`hy${i}`} position={p as V3}>
          <C p={[0, 0.42, 0]} r={0.16} h={0.84} c="#e63229" k="paint" seg={8} />
          <C p={[0, 0.88, 0]} r={0.18} r2={0.08} h={0.16} c="#e63229" k="paint" seg={8} />
          <B p={[0, 0.56, 0]} s={[0.46, 0.12, 0.12]} c="#d0d8e0" k="metal" />
        </group>
      ))}
      {[[11.8, 0.13, 10.8], [-11.5, 0.13, 11.2], [11.5, 0.13, -11.2]].map((p, i) => (
        <group key={`tb${i}`} position={p as V3}>
          <C p={[0, 0.45, 0]} r={0.28} r2={0.24} h={0.90} c="#269e50" k="paint" seg={8} />
          <C p={[0, 0.92, 0]} r={0.30} h={0.08} c="#1d2530" k="metal" seg={8} />
        </group>
      ))}

      {/* Yellow-striped safety bollards lining the plaza edge */}
      {Array.from({ length: 6 }, (_, i) => (
        <group key={`bl${i}`} position={[8.9, 0.13, 11.8 + i * 2.1]}>
          <C p={[0, 0.42, 0]} r={0.11} h={0.84} c="#1e252e" k="metal" seg={8} />
          <C p={[0, 0.68, 0]} r={0.115} h={0.14} c="#f8cf32" k="paint" seg={8} />
        </group>
      ))}

      {/* Vibrant Plaza & Boulevard Trees */}
      {[
        [13.4, 0.13, 14.5],
        [13.4, 0.13, 25.5],
        [-12.8, 0.13, 16.5],
        [-12.8, 0.13, -15.0],
        [12.8, 0.13, -18.5],
        [12.8, 0.13, -36.0],
        [-12.8, 0.13, -36.0],
      ].map((p, i) => (
        <PlazaTree key={i} position={p as V3} seed={`pt${i}`} height={5.2 + (i % 3) * 0.6} />
      ))}

      {/* Metallic Streetlamps along the canyon */}
      {[-52, -32, -12, 12, 32, 52].map((z) =>
        [-8.8, 8.8].map((x) => (
          <group key={`lm${x}${z}`} position={[x, 0.13, z]}>
            <C p={[0, 3.6, 0]} r={0.09} r2={0.07} h={7.2} c="#3e4957" k="metal" seg={6} />
            <B p={[x > 0 ? -0.9 : 0.9, 7.15, 0]} s={[1.9, 0.10, 0.12]} c="#3e4957" k="metal" />
            <B p={[x > 0 ? -1.65 : 1.65, 7.06, 0]} s={[0.56, 0.12, 0.30]} c="#fff" m={glowMat("#fff7d8")} shadow={false} />
          </group>
        ))
      )}

      {/* Corner Chai / Street Food Kiosk with colorful umbrella */}
      <group position={[15.5, 0.13, 10.6]} rotation={[0, -0.5, 0]}>
        <B p={[0, 0.52, 0]} s={[2.1, 1.04, 1.1]} c={flavor === "mumbai" ? "#f4b932" : "#e8edf2"} k="paint" />
        <B p={[0, 1.08, 0]} s={[2.22, 0.08, 1.22]} c="#d5dde6" k="metal" />
        <C p={[0, 1.85, 0]} r={0.05} h={1.8} c="#3b4552" k="metal" seg={6} />
        <mesh position={[0, 2.75, 0]} castShadow material={surfaceMat("#e6392e", "paint")}>
          <coneGeometry args={[1.65, 0.62, 6]} />
        </mesh>
      </group>

      {/* Architectural Skyscrapers & 360° Horizon Skyline */}
      {buildings.map((b) =>
        hideSeeds?.includes(b.seed) ? null : (
          <ArchitecturalTower
            key={b.seed}
            position={[b.x, 0, b.z]}
            w={b.w}
            d={b.d}
            h={b.h}
            wall={b.wall}
            seed={b.seed}
            glassTower={b.glass}
            shop={b.shop}
          />
        ),
      )}

      {/* Integrated Downtown Times Square–Style Billboard Plaza right down the -Z boulevard! */}
      {downtownPlaza && (
        <TimesSquarePlaza
          position={[0, 0, -84]}
          liveMode={plazaLiveMode}
          headline={plazaHeadline}
          subline={plazaSubline}
          specks={plazaSpecks}
          life={traffic}
          t={t}
        />
      )}

      {/* Live Glossy Traffic (Red BEST / City Bus + Colorful Sedans & Taxis) */}
      {traffic && (
        <>
          <GlossyCityBus
            position={[-4.6, 0.0, (((-8 + t * 6.2 + 120) % 240) - 120)]}
            yaw={-Math.PI / 2}
            color={flavor === "mumbai" ? "#e0352b" : "#228b4c"}
          />
          {cars.map((c, i) => {
            const z = ((((c.z0 + t * c.spd * c.dir) + 120) % 240) + 240) % 240 - 120;
            return (
              <GlossyCar
                key={i}
                position={[c.x, 0.0, z]}
                yaw={c.dir > 0 ? -Math.PI / 2 : Math.PI / 2}
                color={c.col}
                taxi={c.taxi}
              />
            );
          })}
        </>
      )}
    </group>
  );
});
