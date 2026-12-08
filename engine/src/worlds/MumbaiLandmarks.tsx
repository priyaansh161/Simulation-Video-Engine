// MUMBAI LANDMARKS KIT (Engine v5.1 — 2026 Modern Low-Poly Craft):
// Unmistakable, richly detailed flat low-poly Mumbai landmarks built from crisp primitives & PixelTex:
//   1. Antilia (173 m, 27-storey asymmetrical cantilevered stacked tower, hanging terrace gardens, helipads)
//   2. Gateway of India (26 m yellow-basalt Indo-Saracenic triumphal arch, central dome, 4 corner turrets)
//   3. Taj Mahal Palace Hotel (iconic red terracotta central dome, Victorian-Moorish wings, flanking cupolas + Taj Tower)
//   4. Bandra-Worli Sea Link (twin 126 m cable-stayed pylons, radiating steel stay cables, curved dual viaduct)
//   5. SouthMumbaiSkyline (complete waterfront + skyline ensemble usable from street, rooftop, or PlanetPullOut!)
import React, { memo, useMemo } from "react";
import * as THREE from "three";
import { flatMat, PAL } from "../three/Flat";
import { texMat, tiled, windowTex } from "../three/PixelTex";

type V3 = [number, number, number];

const glassDark = texMat(tiled(windowTex("#1d364d", "#5891b8"), 6, 3), "antiliaGlass");
const glassLight = texMat(tiled(windowTex("#2b4f6e", "#8bc5e8"), 4, 2), "antiliaGlassL");
const tajWall = texMat(tiled(windowTex("#5c4d3e", "#e8dcc4"), 10, 4), "tajWallTex");
const towerGlass = texMat(tiled(windowTex("#263b52", "#8bb8d9"), 6, 18), "imperialGlass");

const Box: React.FC<{ p: V3; s: V3; c: string; r?: V3; m?: THREE.Material; shadow?: boolean }> = ({
  p, s, c, r, m, shadow = true,
}) => (
  <mesh position={p} rotation={r} castShadow={shadow} receiveShadow material={m ?? flatMat(c)}>
    <boxGeometry args={s} />
  </mesh>
);

const Cyl: React.FC<{ p: V3; r: number; r2?: number; h: number; c: string; seg?: number; rot?: V3; shadow?: boolean }> = ({
  p, r, r2, h, c, seg = 8, rot, shadow = true,
}) => (
  <mesh position={p} rotation={rot} castShadow={shadow} receiveShadow material={flatMat(c)}>
    <cylinderGeometry args={[r2 ?? r, r, h, seg]} />
  </mesh>
);

const Dome: React.FC<{ p: V3; r: number; c: string; seg?: number; sy?: number }> = ({ p, r, c, seg = 10, sy = 0.85 }) => (
  <mesh position={p} scale={[1, sy, 1]} castShadow receiveShadow material={flatMat(c)}>
    <sphereGeometry args={[r, seg, 7, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
  </mesh>
);

// =====================================================================================================
// 1. ANTILIA (Altamount Road, Mumbai — 173 m asymmetrical cantilevered glass & hanging-garden stack)
// =====================================================================================================
export const AntiliaTower: React.FC<{ position?: V3; rotation?: V3; scale?: number }> = memo(
  ({ position = [0, 0, 0] as V3, rotation = [0, 0, 0] as V3, scale = 1 }) => {
    // 10 dramatic double/triple-height cantilevered tiers totaling ~173 m (true Antilia silhouette!)
    const tiers: { y: number; h: number; w: number; d: number; ox: number; oz: number; stone: string; garden?: boolean }[] = [
      { y: 0, h: 16, w: 36, d: 34, ox: 0, oz: 0, stone: "#b89f80" },               // Podium & multi-level garage
      { y: 16, h: 18, w: 38, d: 32, ox: 2.5, oz: 0, stone: "#c8b294", garden: true },
      { y: 34, h: 14, w: 32, d: 34, ox: -3.0, oz: 1.0, stone: "#a68e72" },
      { y: 48, h: 20, w: 40, d: 30, ox: 3.5, oz: -1.0, stone: "#cbb696", garden: true }, // Wide dramatic cantilever!
      { y: 68, h: 15, w: 30, d: 32, ox: -2.0, oz: 1.5, stone: "#9e8a74" },
      { y: 83, h: 18, w: 38, d: 30, ox: 4.0, oz: -0.5, stone: "#bfa88a", garden: true }, // Hanging terrace garden
      { y: 101, h: 16, w: 33, d: 31, ox: -3.5, oz: 0.5, stone: "#ad977c" },
      { y: 117, h: 19, w: 39, d: 29, ox: 2.0, oz: -1.0, stone: "#c6b296", garden: true },
      { y: 136, h: 17, w: 32, d: 30, ox: -1.5, oz: 0.5, stone: "#b29c82" },
      { y: 153, h: 18, w: 36, d: 32, ox: 1.0, oz: 0, stone: "#c8b59a" },          // Crown penthouse & helipad deck
    ];

    return (
      <group position={position} rotation={rotation} scale={scale}>
        {/* Ground plinth */}
        <Box p={[0, 0.8, 0]} s={[46, 1.6, 44]} c="#8a847a" />
        {/* Structural mega-core shafts anchoring the cantilevered floors */}
        <Box p={[-8, 86, -6]} s={[6.5, 172, 6.5]} c="#5f666f" />
        <Box p={[8, 86, 6]} s={[6.5, 172, 6.5]} c="#5f666f" />

        {tiers.map((t, i) => (
          <group key={i} position={[t.ox, t.y, t.oz]}>
            {/* Recessed dark glass curtain core */}
            <Box p={[0, t.h / 2, 0]} s={[t.w - 2.2, t.h - 1.6, t.d - 2.2]} c="#203b54" m={i % 2 === 0 ? glassDark : glassLight} />
            {/* Iconic thick cantilevered warm-stone floor slab & ceiling fascia */}
            <Box p={[0, 0.9, 0]} s={[t.w + 1.4, 1.8, t.d + 1.4]} c={t.stone} />
            <Box p={[0, t.h - 0.7, 0]} s={[t.w + 0.8, 1.4, t.d + 0.8]} c={t.stone} />
            {/* Exterior perimeter vertical steel struts on cantilevered edges */}
            {[-t.w * 0.44, 0, t.w * 0.44].map((sx, k) => (
              <Box key={k} p={[sx, t.h / 2, t.d * 0.48]} s={[0.85, t.h - 1.4, 0.85]} c="#3d454f" />
            ))}
            {/* Vertical hanging terrace gardens (signature green walls & balcony trees!) */}
            {t.garden && (
              <group>
                {/* Green vertical wall trellis on cantilevered overhang */}
                <Box p={[t.w * 0.5 + 0.35, t.h * 0.45, 0]} s={[0.7, t.h * 0.72, t.d * 0.78]} c="#2d7a36" />
                <Box p={[-t.w * 0.5 - 0.35, t.h * 0.4, 0]} s={[0.7, t.h * 0.55, t.d * 0.65]} c="#3a8c40" />
                {/* Terrace garden trees & planters */}
                {[-t.d * 0.3, 0, t.d * 0.3].map((gz, gi) => (
                  <group key={gi} position={[t.w * 0.42, 2.2, gz]}>
                    <Cyl p={[0, 0.9, 0]} r={0.35} h={1.8} c="#6d4c33" seg={6} />
                    <mesh position={[0, 2.7, 0]} castShadow material={flatMat(gi % 2 === 0 ? "#3f9c44" : "#2e7d34")}>
                      <icosahedronGeometry args={[1.65, 0]} />
                    </mesh>
                  </group>
                ))}
              </group>
            )}
          </group>
        ))}

        {/* Rooftop Helipad Deck (y = 171 m) with twin H circles & red aviation beacons */}
        <group position={[1, 171.2, 0]}>
          <Box p={[0, 0.6, 0]} s={[38, 1.2, 34]} c="#5c626b" />
          {[-8.5, 8.5].map((hx, hi) => (
            <group key={hi} position={[hx, 1.28, 0]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[5.2, 6.2, 16]} />
                <meshBasicMaterial color="#f4d35e" />
              </mesh>
              {/* Crisp H marking */}
              <Box p={[-1.6, 0.04, 0]} s={[0.8, 0.06, 5.2]} c="#f4fbff" shadow={false} />
              <Box p={[1.6, 0.04, 0]} s={[0.8, 0.06, 5.2]} c="#f4fbff" shadow={false} />
              <Box p={[0, 0.04, 0]} s={[3.2, 0.06, 0.8]} c="#f4fbff" shadow={false} />
            </group>
          ))}
          {/* Aviation red beacons on 4 corners */}
          {[[-18, -16], [18, -16], [-18, 16], [18, 16]].map(([bx, bz], bi) => (
            <mesh key={bi} position={[bx, 2.2, bz]}>
              <octahedronGeometry args={[0.8, 0]} />
              <meshBasicMaterial color="#ff4757" toneMapped={false} />
            </mesh>
          ))}
        </group>
      </group>
    );
  }
);

// =====================================================================================================
// 2. GATEWAY OF INDIA (Apollo Bunder — 26 m yellow-basalt Indo-Saracenic triumphal arch)
// =====================================================================================================
export const GatewayOfIndia: React.FC<{ position?: V3; rotation?: V3; scale?: number }> = memo(
  ({ position = [0, 0, 0] as V3, rotation = [0, 0, 0] as V3, scale = 1 }) => {
    const stone = "#d2a86e";
    const stoneDark = "#b3874f";
    const stoneLight = "#e3be86";
    return (
      <group position={position} rotation={rotation} scale={scale}>
        {/* Waterfront promenade plaza plinth */}
        <Box p={[0, 0.7, 0]} s={[38, 1.4, 24]} c="#9b9284" />
        {/* Left & Right Massive Arch Piers flanking the 14.6 m tall central arch opening */}
        <Box p={[-9.5, 10.5, 0]} s={[7.8, 19.6, 11.2]} c={stone} />
        <Box p={[9.5, 10.5, 0]} s={[7.8, 19.6, 11.2]} c={stone} />
        {/* Decorative recessed side niches on piers */}
        {[-9.5, 9.5].map((px, i) => (
          <group key={i}>
            <Box p={[px, 7.5, 5.65]} s={[3.4, 8.2, 0.45]} c={stoneDark} />
            <Box p={[px, 7.5, -5.65]} s={[3.4, 8.2, 0.45]} c={stoneDark} />
            <Box p={[px, 14.8, 5.75]} s={[4.2, 1.0, 0.7]} c={stoneLight} />
            <Box p={[px, 14.8, -5.75]} s={[4.2, 1.0, 0.7]} c={stoneLight} />
          </group>
        ))}
        {/* Upper Arch Spandrel & Cornice Bridge over central opening (opening height = 14.2 m!) */}
        <Box p={[0, 17.6, 0]} s={[12.4, 5.8, 11.2]} c={stone} />
        {/* Pointed Indo-Saracenic arch shoulder wedges inside top corners of opening */}
        <Box p={[-4.2, 14.1, 0]} s={[3.2, 2.2, 10.6]} r={[0, 0, 0.45]} c={stoneDark} />
        <Box p={[4.2, 14.1, 0]} s={[3.2, 2.2, 10.6]} r={[0, 0, -0.45]} c={stoneDark} />
        {/* Heavy carved horizontal cornice & parapet band */}
        <Box p={[0, 20.6, 0]} s={[28.4, 1.4, 12.6]} c={stoneLight} />
        <Box p={[0, 21.8, 0]} s={[27.2, 1.2, 11.6]} c={stoneDark} />
        {/* Central Indo-Saracenic Drum & Main Dome (rises to ~26.5 m) */}
        <Cyl p={[0, 23.0, 0]} r={5.4} h={1.8} c={stone} seg={12} />
        <Dome p={[0, 23.7, 0]} r={5.2} c={stoneLight} seg={12} sy={0.78} />
        <Cyl p={[0, 28.2, 0]} r={0.22} r2={0.05} h={2.2} c="#f4d35e" seg={6} />
        {/* 4 Iconic Corner Octagonal Turrets with Chhatri Domes */}
        {[[-13.4, 5.6], [13.4, 5.6], [-13.4, -5.6], [13.4, -5.6]].map(([tx, tz], ti) => (
          <group key={ti} position={[tx, 0, tz]}>
            <Cyl p={[0, 11.4, 0]} r={1.85} h={21.4} c={stoneDark} seg={8} />
            <Cyl p={[0, 22.8, 0]} r={2.2} h={1.4} c={stoneLight} seg={8} />
            <Dome p={[0, 23.4, 0]} r={2.0} c={stoneLight} seg={8} sy={0.95} />
            <Cyl p={[0, 25.8, 0]} r={0.14} r2={0.04} h={1.2} c="#f4d35e" seg={6} />
          </group>
        ))}
      </group>
    );
  }
);

// =====================================================================================================
// 3. TAJ MAHAL PALACE HOTEL (Colaba — Red Terracotta Dome + Heritage Wings + White Taj Tower)
// =====================================================================================================
export const TajMahalPalace: React.FC<{ position?: V3; rotation?: V3; scale?: number }> = memo(
  ({ position = [0, 0, 0] as V3, rotation = [0, 0, 0] as V3, scale = 1 }) => {
    const cream = "#efe3cc";
    const terracotta = "#b83b2a";
    const trim = "#d9c4a3";
    return (
      <group position={position} rotation={rotation} scale={scale}>
        {/* Main Heritage Palace Block (6 storeys, ~34 m tall, 82 m wide) */}
        <Box p={[0, 14, 0]} s={[80, 28, 26]} c={cream} m={tajWall} />
        {/* Ground colonnade arcade & balcony ledges */}
        <Box p={[0, 1.8, 13.4]} s={[81, 3.6, 1.4]} c={trim} />
        <Box p={[0, 14.5, 13.5]} s={[81.5, 1.2, 1.6]} c={trim} />
        <Box p={[0, 27.6, 0]} s={[82.5, 1.8, 28]} c={trim} />
        {/* Steep red terracotta mansard roof flanking the central dome */}
        <Box p={[-23, 30.2, 0]} s={[28, 4.2, 24]} c={terracotta} />
        <Box p={[23, 30.2, 0]} s={[28, 4.2, 24]} c={terracotta} />
        {/* Central Ornate Drum & Iconic Red-Tiled Taj Dome (rises to ~54 m!) */}
        <Box p={[0, 31.5, 0]} s={[20, 7.5, 20]} c={cream} />
        <Cyl p={[0, 36.8, 0]} r={8.6} h={3.6} c={trim} seg={14} />
        <Dome p={[0, 38.2, 0]} r={8.4} c={terracotta} seg={14} sy={1.12} />
        {/* White cupola spire atop the red dome */}
        <Cyl p={[0, 48.2, 0]} r={1.8} h={3.2} c={PAL.white} seg={8} />
        <Dome p={[0, 49.8, 0]} r={1.8} c={terracotta} seg={8} sy={0.9} />
        <Cyl p={[0, 52.8, 0]} r={0.2} r2={0.04} h={3.2} c="#f4d35e" seg={6} />
        {/* Flanking Corner Cupola Towers */}
        {[-38, 38].map((cx, ci) => (
          <group key={ci} position={[cx, 0, 11.5]}>
            <Box p={[0, 16.5, 0]} s={[8.5, 33, 8.5]} c={cream} />
            <Dome p={[0, 33.2, 0]} r={4.4} c={terracotta} seg={10} sy={0.95} />
            <Cyl p={[0, 38.2, 0]} r={0.18} r2={0.04} h={2.0} c="#f4d35e" seg={6} />
          </group>
        ))}
        {/* Adjacent Modern White Taj Mahal Tower (rear wing, ~78 m tall with arched crown) */}
        <group position={[-48, 0, -24]}>
          <Box p={[0, 38, 0]} s={[26, 76, 18]} c="#f2efe9" m={glassLight} />
          <Box p={[0, 76.8, 0]} s={[28, 2.2, 20]} c="#f2efe9" />
          <Box p={[0, 79.2, 0]} s={[24, 3.0, 16]} c="#e0d9cc" />
        </group>
      </group>
    );
  }
);

// =====================================================================================================
// 4. BANDRA-WORLI SEA LINK (Iconic twin-pylon cable-stayed sea bridge across Mahim Bay)
// =====================================================================================================
export const BandraWorliSeaLink: React.FC<{ position?: V3; rotation?: V3; scale?: number }> = memo(
  ({ position = [0, 0, 0] as V3, rotation = [0, 0, 0] as V3, scale = 1 }) => {
    const cableGeo = useMemo(() => {
      const list: { pos: V3; rot: V3; len: number }[] = [];
      const deckY = 18;
      // Radiating stay cables from both main diamond pylons (at x = -110 and x = +110)
      for (const px of [-110, 110]) {
        for (const side of [-1, 1]) {
          for (let i = 1; i <= 7; i++) {
            const topY = 58 + i * 9.0;
            const anchorX = px + side * (16 + i * 13.5);
            const dx = anchorX - px;
            const dy = deckY - topY;
            const len = Math.hypot(dx, dy);
            const angle = Math.atan2(dx, -dy);
            for (const zOff of [-7.5, 7.5]) {
              list.push({
                pos: [(px + anchorX) / 2, (topY + deckY) / 2, zOff],
                rot: [0, 0, angle],
                len,
              });
            }
          }
        }
      }
      return list;
    }, []);

    return (
      <group position={position} rotation={rotation} scale={scale}>
        {/* Continuous elevated concrete dual-carriageway sea viaduct (640 m visible span) */}
        <Box p={[0, 18, 0]} s={[640, 2.4, 22]} c="#d5d8dc" />
        <Box p={[0, 19.3, 0]} s={[640, 0.35, 19]} c="#454b54" shadow={false} />
        {/* Median strip & edge guardrails */}
        <Box p={[0, 19.8, 0]} s={[640, 0.8, 1.0]} c="#e8ecef" shadow={false} />
        <Box p={[0, 19.8, 10.6]} s={[640, 1.1, 0.6]} c="#eef2f6" shadow={false} />
        <Box p={[0, 19.8, -10.6]} s={[640, 1.1, 0.6]} c="#eef2f6" shadow={false} />

        {/* Approach Viaduct Piers rising out of the Arabian Sea */}
        {[-280, -230, -180, 0, 180, 230, 280].map((vx, vi) => (
          <group key={vi} position={[vx, 0, 0]}>
            <Box p={[0, 8.5, -5.5]} s={[4.2, 17, 4.2]} c="#b8bec7" />
            <Box p={[0, 8.5, 5.5]} s={[4.2, 17, 4.2]} c="#b8bec7" />
            <Box p={[0, 16.4, 0]} s={[5.2, 2.2, 18]} c="#cfd4dc" />
          </group>
        ))}

        {/* Two Signature 126 m Inclined Concrete A-Frame / Diamond Pylons */}
        {[-110, 110].map((px, pi) => (
          <group key={pi} position={[px, 0, 0]}>
            {/* Concrete water-level caisson base */}
            <Box p={[0, 3, 0]} s={[18, 6, 32]} c="#98a0aa" />
            {/* Inclined outer legs converging gracefully upward */}
            <Box p={[0, 62, -9.5]} s={[6.2, 124, 5.2]} r={[-0.085, 0, 0]} c="#e4e8ed" />
            <Box p={[0, 62, 9.5]} s={[6.2, 124, 5.2]} r={[0.085, 0, 0]} c="#e4e8ed" />
            {/* Cross beams */}
            <Box p={[0, 56, 0]} s={[5.5, 4.2, 16]} c="#d5dbe3" />
            <Box p={[0, 96, 0]} s={[5.2, 3.8, 11]} c="#d5dbe3" />
            <Box p={[0, 123, 0]} s={[7.0, 5.5, 11]} c="#eef2f6" />
            {/* Red aircraft warning beacons at pylon crown */}
            <mesh position={[0, 127, 0]}>
              <octahedronGeometry args={[1.3, 0]} />
              <meshBasicMaterial color="#ff4757" toneMapped={false} />
            </mesh>
          </group>
        ))}

        {/* Radiating Fan of Steel Stay Cables */}
        {cableGeo.map((c, ci) => (
          <mesh key={ci} position={c.pos} rotation={c.rot} material={flatMat("#d9e4ee")}>
            <boxGeometry args={[0.38, c.len, 0.38]} />
          </mesh>
        ))}
      </group>
    );
  }
);

// =====================================================================================================
// 5. SOUTH MUMBAI SKYLINE ENSEMBLE (Antilia + Gateway + Taj + Sea Link + Twin Imperial Towers)
//    Positioned cleanly outside the immediate MumbaiStreet corridor (z = -18..+24) so it frames
//    the city horizon from street/rooftop level AND looks authentic during PlanetPullOut!
// =====================================================================================================
export const SouthMumbaiSkyline: React.FC<{ position?: V3; scale?: number; includeSeaLink?: boolean }> = memo(
  ({ position = [0, 0, 0] as V3, scale = 1, includeSeaLink = true }) => (
    <group position={position} scale={scale}>
      {/* Hero Antilia (173 m) rising prominently straight ahead behind the Mumbai avenue! */}
      <AntiliaTower position={[-24, 0, -82]} rotation={[0, 0.28, 0]} scale={0.92} />

      {/* Twin Imperial Towers (Tardeo, 254 m signature Mumbai residential twin skyscrapers!) */}
      {[-112, -152].map((ix, i) => (
        <group key={i} position={[ix, 0, -148]}>
          <Box p={[0, 108, 0]} s={[26, 216, 22]} c="#354f69" m={towerGlass} />
          <Box p={[0, 218, 0]} s={[28, 4, 24]} c="#d8dfe6" />
          <Cyl p={[0, 230, 0]} r={0.9} r2={0.2} h={24} c="#eef2f6" seg={6} />
        </group>
      ))}

      {/* Gateway of India + Iconic Red-Domed Taj Mahal Palace prominently along the waterfront! */}
      <group position={[66, 0, -104]} rotation={[0, -0.42, 0]}>
        <GatewayOfIndia position={[0, 0, 24]} scale={1.32} />
        <TajMahalPalace position={[0, 0, -32]} scale={1.22} />
      </group>

      {/* Bandra-Worli Sea Link sweeping dramatically across the Arabian Sea coast! */}
      {includeSeaLink && (
        <BandraWorliSeaLink position={[-115, -6, -195]} rotation={[0, 0.35, 0]} scale={0.92} />
      )}

      {/* Supporting South Mumbai mid-rise & Worli glass towers for a lush, endless 360° city silhouette */}
      {[
        [145, 92, -140, 24, 22, "#466580"],
        [195, 78, -175, 26, 22, "#586e82"],
        [-68, 118, -175, 26, 24, "#3b5670"],
        [-195, 88, -135, 22, 20, "#637282"],
        [118, 105, -210, 28, 24, "#3a5068"],
        [-240, 74, -105, 24, 22, "#596a7a"],
      ].map(([x, h, z, w, d, col], idx) => (
        <group key={idx} position={[x as number, 0, z as number]}>
          <Box p={[0, (h as number) / 2, 0]} s={[w as number, h as number, d as number]} c={col as string} m={glassDark} />
          <Box p={[0, (h as number) + 1.2, 0]} s={[(w as number) + 1.2, 2.4, (d as number) + 1.2]} c="#cdd4dc" />
        </group>
      ))}
    </group>
  )
);
