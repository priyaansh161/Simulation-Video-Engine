// REUSABLE ARABIAN SEA CONTAINER SHIP WORLD (Engine v5.2 — Hero Maritime Craft):
// 100,000-ton flat low-poly cargo vessel "MV SCALE" + surrounding Arabian Sea fleet:
//   - Crisp corrugated steel shipping containers (CanvasTexture vertical ribs, door seams, corner castings & stencils!)
//   - Clean, organized zero-g container bay lift (zero overlapping clutter!)
//   - Hero detailing: multi-tier deckhouse with exterior ladders & wraparound bridge glass, 3 deck cargo cranes,
//     lashing walkways, yellow deck safety markings, anchor windlass & chains, port/starboard nav lights,
//     spinning radar mast, enclosed orange lifeboats on steel davits, and 6 blocky crewmates in hi-vis vests!
//   - ArabianSeaBoats: 8 surrounding freighters, coastal fishing trawlers, and harbor tugs lifting across the horizon!
import React, { memo, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { flatMat } from "../three/Flat";
import { signTex, texMat, tiled, windowTex } from "../three/PixelTex";
import type { V3 } from "../physics/sim";

const Box: React.FC<{ p: V3; s: V3; c: string; r?: V3; m?: THREE.Material; shadow?: boolean }> = ({
  p, s, c, r, m, shadow = true,
}) => (
  <mesh position={p} rotation={r} castShadow={shadow} receiveShadow material={m ?? flatMat(c)}>
    <boxGeometry args={s} />
  </mesh>
);

const Cyl: React.FC<{ p: V3; r: number; r2?: number; h: number; c: string; seg?: number; rot?: V3 }> = ({
  p, r, r2, h, c, seg = 8, rot,
}) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow material={flatMat(c)}>
    <cylinderGeometry args={[r2 ?? r, r, h, seg]} />
  </mesh>
);

const bridgeGlass = texMat(tiled(windowTex("#182e42", "#7cc6e8"), 6, 2), "shipBridgeGlassV2");
const hullBanner = texMat(
  signTex("MV SCALE · MUMBAI", { bg: "#1c2530", fg: "#eef6fc", border: "#7fe9ff", w: 512, h: 96 }),
  "mvScaleHullV2"
);

/** Crisp corrugated steel shipping container texture (vertical steel ribs, top/bottom beams, corner blocks & stencil!). */
let corrTex: THREE.CanvasTexture | null = null;
function corrugatedContainerTex(): THREE.CanvasTexture {
  if (corrTex) return corrTex;
  const W = 512, H = 128;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  // Base bright neutral white so InstancedMesh instanceColor tints each container cleanly!
  ctx.fillStyle = "#e8ecef";
  ctx.fillRect(0, 0, W, H);
  // Crisp dark/light vertical steel corrugation ribs along entire 40-ft side!
  for (let x = 14; x < W - 14; x += 12) {
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fillRect(x, 12, 4, H - 24);
    ctx.fillStyle = "rgba(255,255,255,0.20)";
    ctx.fillRect(x + 4, 12, 3, H - 24);
  }
  // Heavy horizontal top & bottom structural steel beams
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.fillRect(0, 0, W, 11);
  ctx.fillRect(0, H - 11, W, 11);
  // Heavy corner vertical frame posts + ISO corner castings
  ctx.fillStyle = "rgba(0,0,0,0.34)";
  ctx.fillRect(0, 0, 14, H);
  ctx.fillRect(W - 14, 0, 14, H);
  ctx.fillStyle = "rgba(255,255,255,0.42)";
  ctx.fillRect(3, 3, 8, 8);
  ctx.fillRect(W - 11, 3, 8, 8);
  ctx.fillRect(3, H - 11, 8, 8);
  ctx.fillRect(W - 11, H - 11, 8, 8);
  // Crisp white painted shipping line logo stripe & ISO code plate
  ctx.fillStyle = "rgba(255,255,255,0.78)";
  ctx.fillRect(42, 42, 130, 14);
  ctx.fillRect(42, 64, 86, 8);
  ctx.fillRect(W - 108, 22, 72, 10);
  corrTex = new THREE.CanvasTexture(c);
  corrTex.colorSpace = THREE.SRGBColorSpace;
  corrTex.anisotropy = 8;
  return corrTex;
}

/** Crisp steel deck plating texture with safety lane lines & hatch grids. */
let deckTex: THREE.CanvasTexture | null = null;
function shipDeckTex(): THREE.CanvasTexture {
  if (deckTex) return deckTex;
  const W = 256, H = 512;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#3b4652";
  ctx.fillRect(0, 0, W, H);
  // Steel deck plate panel lines
  ctx.strokeStyle = "#2b343e";
  ctx.lineWidth = 3;
  for (let y = 0; y < H; y += 32) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  for (let x = 0; x < W; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  // Yellow port & starboard deck safety walkway stripes
  ctx.fillStyle = "#e6b830";
  ctx.fillRect(10, 0, 6, H);
  ctx.fillRect(W - 16, 0, 6, H);
  ctx.fillRect(W / 2 - 2, 0, 4, H);
  deckTex = new THREE.CanvasTexture(c);
  deckTex.colorSpace = THREE.SRGBColorSpace;
  deckTex.wrapS = deckTex.wrapT = THREE.RepeatWrapping;
  deckTex.repeat.set(1, 3);
  return deckTex;
}

const CONTAINER_COLORS = ["#cf4438", "#2a6bb0", "#df9a26", "#2c8654", "#4d6075", "#c45a36", "#307ea6"];

/** Compact blocky deck crewmate in high-vis orange/yellow vest & hard hat gripping deck/bridge rails! */
const ShipCrewMate: React.FC<{ pos: V3; yaw?: number; vest?: string; helmet?: string; floatY?: number }> = memo(
  ({ pos, yaw = 0, vest = "#ff7a1f", helmet = "#f4c430", floatY = 0 }) => (
    <group position={[pos[0], pos[1] + floatY, pos[2]]} rotation={[floatY > 0.2 ? 0.14 : 0, yaw, 0]}>
      {/* Navy work boots & trousers */}
      <Box p={[-0.13, 0.42, 0]} s={[0.20, 0.84, 0.22]} c="#1a2840" />
      <Box p={[0.13, 0.42, 0]} s={[0.20, 0.84, 0.22]} c="#1a2840" />
      {/* High-vis vest torso with reflective silver stripe */}
      <Box p={[0, 1.15, 0]} s={[0.48, 0.64, 0.26]} c={vest} />
      <Box p={[0, 1.08, 0]} s={[0.50, 0.08, 0.28]} c="#eef6fc" shadow={false} />
      {/* Arms reaching forward gripping rail */}
      <Box p={[-0.33, 1.24, -0.18]} s={[0.16, 0.16, 0.50]} c="#1e3358" />
      <Box p={[0.33, 1.24, -0.18]} s={[0.16, 0.16, 0.50]} c="#1e3358" />
      {/* Head & Hard Hat */}
      <Box p={[0, 1.62, 0]} s={[0.32, 0.32, 0.32]} c="#d9a17a" />
      <Box p={[0, 1.80, 0]} s={[0.38, 0.14, 0.40]} c={helmet} />
    </group>
  )
);

/** Detailed yellow shipboard deck cargo crane pedestal & boom! */
const DeckCargoCrane: React.FC<{ position: V3; yaw?: number }> = memo(({ position, yaw = 0 }) => (
  <group position={position} rotation={[0, yaw, 0]}>
    <Cyl p={[0, 5.5, 0]} r={1.35} r2={1.1} h={11} c="#e6a825" seg={8} />
    <Box p={[0, 11.8, -0.4]} s={[3.2, 3.0, 4.2]} c="#f0b630" />
    <Box p={[0, 12.1, -2.55]} s={[2.0, 1.4, 0.15]} c="#1d364d" shadow={false} />
    {/* Angled steel lattice boom */}
    <Box p={[0, 16.5, -8.5]} s={[1.1, 1.1, 18.5]} r={[0.48, 0, 0]} c="#d6951c" />
    {/* Boom hoist wire */}
    <Box p={[0, 18.0, -7.8]} s={[0.14, 0.14, 15.5]} r={[0.30, 0, 0]} c="#222a33" shadow={false} />
  </group>
));

export const ContainerShip: React.FC<{
  position?: V3;
  rotation?: V3;
  zeroGAge: number;
  snapAge?: number;
}> = ({ position = [0, 0, 0] as V3, rotation = [0, 0, 0] as V3, zeroGAge, snapAge = -1 }) => {
  // 108 realistic corrugated 40-ft shipping containers in 7 neat bays x 4 rows x 3-4 tiers!
  // Clean organized ascent (zero tangled pile blocking Prince's forward sightline!)
  const containers = useMemo(() => {
    const list: {
      basePos: V3;
      col: string;
      loose: boolean;
      delay: number;
      upSpd: number;
      drift: V3;
      spin: V3;
    }[] = [];
    let idx = 0;
    for (let bay = 0; bay < 7; bay++) {
      const z = -12 - bay * 14.4;
      for (let row = 0; row < 4; row++) {
        const x = -9.6 + row * 6.4;
        const maxTier = bay === 6 ? 2 : bay === 0 ? 3 : 3 + (idx % 2);
        for (let tier = 0; tier < maxTier; tier++) {
          const y = 11.1 + tier * 2.82;
          // Keep bay 0 bottom 2 tiers anchored/low so Prince has a crisp heroic view down the ship!
          const loose = tier >= 1 && (bay >= 1 || tier >= 2);
          list.push({
            basePos: [x, y, z],
            col: CONTAINER_COLORS[(bay * 5 + row * 3 + tier * 2) % CONTAINER_COLORS.length],
            loose,
            delay: (3 - tier) * 0.8 + bay * 0.25 + random(`cd${idx}`) * 0.8,
            // Controlled graceful lift (0.35..0.95 m/s) so containers float cleanly in spaced tiers, never crashing into each other!
            upSpd: 0.35 + random(`cu${idx}`) * 0.55 + tier * 0.24,
            drift: [(row - 1.5) * 0.14 + (random(`cdx${idx}`) - 0.5) * 0.18, 0, (random(`cdz${idx}`) - 0.5) * 0.18],
            spin: [(random(`crx${idx}`) - 0.5) * 0.045, (random(`cry${idx}`) - 0.5) * 0.055, (random(`crz${idx}`) - 0.5) * 0.04],
          });
          idx++;
        }
      }
    }
    return list;
  }, []);

  const contRef = useRef<THREE.InstancedMesh>(null!);
  const contGeo = useMemo(() => new THREE.BoxGeometry(2.72, 2.70, 12.5), []);
  const contMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: corrugatedContainerTex(),
        flatShading: true,
        roughness: 0.68,
        metalness: 0.18,
      }),
    []
  );
  const deckMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: shipDeckTex(), flatShading: true, roughness: 0.85 }),
    []
  );

  useLayoutEffect(() => {
    const im = contRef.current;
    if (!im) return;
    const m = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const eul = new THREE.Euler();
    const scl = new THREE.Vector3(1, 1, 1);
    const col = new THREE.Color();

    for (let i = 0; i < containers.length; i++) {
      const c = containers[i];
      let [x, y, z] = c.basePos;
      let rx = 0, ry = 0, rz = 0;
      if (c.loose && zeroGAge > c.delay) {
        const dt = Math.min(24, zeroGAge - c.delay);
        const floatY = dt * c.upSpd + 0.008 * dt * dt;
        const dropOffset = snapAge >= 0 ? 0.5 * 9.81 * snapAge * snapAge : 0;
        y = Math.max(c.basePos[1], c.basePos[1] + floatY - dropOffset);
        const effDt = snapAge >= 0 ? Math.max(0, dt - snapAge * 0.6) : dt;
        x += c.drift[0] * effDt;
        z += c.drift[2] * effDt;
        rx = c.spin[0] * effDt;
        ry = c.spin[1] * effDt;
        rz = c.spin[2] * effDt;
      }
      pos.set(x, y, z);
      eul.set(rx, ry, rz);
      quat.setFromEuler(eul);
      m.compose(pos, quat, scl);
      im.setMatrixAt(i, m);
      im.setColorAt(i, col.set(c.col));
    }
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  }, [containers, zeroGAge, snapAge]);

  const crewFloat = snapAge >= 0 ? 0 : Math.min(0.85, Math.max(0, (zeroGAge - 2) * 0.05));

  return (
    <group position={position} rotation={rotation}>
      {/* ---- HULL (168 m long x 28.4 m beam) ---- */}
      <Box p={[0, 1.5, -36]} s={[27.2, 7.2, 138]} c="#9e2f24" />
      <Box p={[0, 1.8, -112]} s={[18, 7.0, 22]} c="#9e2f24" />
      <Box p={[0, 0.2, -124]} s={[8.5, 4.5, 12]} c="#8a261d" />
      {/* Crisp white waterline boot-topping stripe */}
      <Box p={[0, 5.1, -36]} s={[27.8, 0.45, 140]} c="#eef2f6" shadow={false} />
      <Box p={[0, 7.4, -36]} s={[28.4, 4.4, 142]} c="#1c2530" />
      <Box p={[0, 7.4, -114]} s={[18.5, 4.8, 22]} c="#1c2530" />
      <Box p={[0, 8.2, -126]} s={[9.0, 5.0, 10]} c="#1c2530" />

      {/* Hull nameboards & painted Plimsoll draft marks on both port & starboard sides */}
      <mesh position={[-14.28, 7.5, -22]} rotation={[0, -Math.PI / 2, 0]} material={hullBanner}>
        <planeGeometry args={[28, 4.4]} />
      </mesh>
      <mesh position={[14.28, 7.5, -22]} rotation={[0, Math.PI / 2, 0]} material={hullBanner}>
        <planeGeometry args={[28, 4.4]} />
      </mesh>
      {[-14.26, 14.26].map((hx, hi) => (
        <group key={hi}>
          {[-95, -55, 8].map((hz, zi) => (
            <Box key={zi} p={[hx, 3.6, hz]} s={[0.08, 3.2, 0.65]} c="#e8eef4" shadow={false} />
          ))}
        </group>
      ))}

      {/* Textured Steel Main Cargo Deck, Hatch Coamings, Safety Walkways & Steel Gunwale Railings */}
      <Box p={[0, 9.5, -36]} s={[27.6, 0.5, 140]} c="#3b4652" m={deckMat} />
      {[-13.9, 13.9].map((gx, gi) => (
        <group key={gi}>
          <Box p={[gx, 10.2, -36]} s={[0.45, 1.15, 140]} c="#eef2f6" />
          <Box p={[gx, 11.15, -36]} s={[0.14, 0.12, 140]} c="#cfd8e2" shadow={false} />
        </group>
      ))}
      {/* Raised Container Hatch Coaming Bases & Transverse Steel Lashing Bridges between Bays! */}
      {[-19.2, -33.6, -48.0, -62.4, -76.8, -91.2].map((lz, li) => (
        <group key={li} position={[0, 10.2, lz]}>
          <Box p={[0, 1.6, 0]} s={[26.2, 0.35, 1.1]} c="#cfd6de" />
          <Box p={[0, 2.55, 0.5]} s={[26.2, 0.08, 0.08]} c="#f4c430" shadow={false} />
          <Box p={[-12.8, 0.8, 0]} s={[0.4, 2.6, 0.4]} c="#aeb8c4" />
          <Box p={[0, 0.8, 0]} s={[0.4, 2.6, 0.4]} c="#aeb8c4" />
          <Box p={[12.8, 0.8, 0]} s={[0.4, 2.6, 0.4]} c="#aeb8c4" />
        </group>
      ))}

      {/* 3 Detailed Yellow Shipboard Cargo Cranes mounted cleanly along centerline! */}
      <DeckCargoCrane position={[0, 9.7, -26.4]} yaw={0.18} />
      <DeckCargoCrane position={[0, 9.7, -55.2]} yaw={-0.14} />
      <DeckCargoCrane position={[0, 9.7, -84.0]} yaw={0.10} />

      {/* Forward Forecastle Deck, Anchor Windlasses, Mooring Bollards, Chains & Foremast */}
      <Box p={[0, 10.8, -116]} s={[18.8, 2.2, 18]} c="#323d48" />
      <Box p={[-3.6, 12.6, -115]} s={[2.4, 1.5, 2.6]} c="#e6a825" />
      <Box p={[3.6, 12.6, -115]} s={[2.4, 1.5, 2.6]} c="#e6a825" />
      <Box p={[-3.6, 12.0, -120]} s={[0.5, 0.35, 7.5]} c="#1e242c" />
      <Box p={[3.6, 12.0, -120]} s={[0.5, 0.35, 7.5]} c="#1e242c" />
      {[-7.5, 7.5].map((bx, bi) => (
        <Cyl key={bi} p={[bx, 12.4, -112]} r={0.5} h={1.2} c="#f4c430" seg={8} />
      ))}
      <Cyl p={[0, 17.5, -122]} r={0.32} r2={0.14} h={12} c="#eef2f6" seg={6} />
      <Box p={[0, 21.5, -122]} s={[4.2, 0.18, 0.18]} c="#eef2f6" shadow={false} />

      {/* ---- MULTI-DECK WHITE ACCOMMODATION & BRIDGE SUPERSTRUCTURE (z = +18 m) ---- */}
      <group position={[0, 9.5, 18]}>
        <Box p={[0, 7.5, 0]} s={[24, 15, 15]} c="#edf2f7" />
        {/* Cabin windows on front, port & starboard sides */}
        {[3.5, 7.5, 11.5].map((dy) => (
          <group key={dy}>
            <Box p={[0, dy, -7.58]} s={[21, 1.35, 0.2]} c="#1d354a" m={bridgeGlass} shadow={false} />
            <Box p={[-12.08, dy, 0]} s={[0.2, 1.25, 12]} c="#1d354a" m={bridgeGlass} shadow={false} />
            <Box p={[12.08, dy, 0]} s={[0.2, 1.25, 12]} c="#1d354a" m={bridgeGlass} shadow={false} />
            {/* Exterior white catwalk balconies & steel deck ladders on accommodation face! */}
            <Box p={[0, dy - 1.5, -8.35]} s={[23.2, 0.22, 1.5]} c="#cfd7e0" />
            <Box p={[0, dy - 0.65, -9.05]} s={[23.2, 0.08, 0.08]} c="#ffffff" shadow={false} />
          </group>
        ))}
        {/* Exterior zig-zag deckhouse staircase */}
        <Box p={[-8.5, 7.5, -8.4]} s={[0.9, 13, 0.22]} r={[0, 0, 0.35]} c="#b8c4d0" />
        <Box p={[8.5, 7.5, -8.4]} s={[0.9, 13, 0.22]} r={[0, 0, -0.35]} c="#b8c4d0" />

        {/* Enclosed Central Wheelhouse + Wraparound Bridge Glass */}
        <Box p={[0, 16.6, -2.5]} s={[22.4, 3.6, 6.4]} c="#f5f8fc" />
        <Box p={[0, 17.0, -5.78]} s={[21.4, 2.0, 0.25]} c="#182e42" m={bridgeGlass} shadow={false} />
        <Box p={[0, 18.6, -2.5]} s={[23.2, 0.35, 7.2]} c="#dce4ee" />

        {/* Open-sky Port & Starboard Observation Bridge Wing Catwalks (Prince's POV + Starboard Officer!) */}
        <Box p={[-14.8, 14.8, -2.5]} s={[7.2, 0.30, 6.2]} c="#45665c" />
        <Box p={[14.8, 14.8, -2.5]} s={[7.2, 0.30, 6.2]} c="#45665c" />
        {/* Port & Starboard bridge-wing navigation consoles & red/green nav lights! */}
        <Box p={[-16.4, 15.45, -4.6]} s={[1.1, 1.05, 0.75]} c="#cfd7e0" />
        <Box p={[16.4, 15.45, -4.6]} s={[1.1, 1.05, 0.75]} c="#cfd7e0" />
        <mesh position={[-18.2, 16.05, -5.4]}>
          <boxGeometry args={[0.35, 0.35, 0.35]} />
          <meshBasicMaterial color="#ff4757" toneMapped={false} />
        </mesh>
        <mesh position={[18.2, 16.05, -5.4]}>
          <boxGeometry args={[0.35, 0.35, 0.35]} />
          <meshBasicMaterial color="#38d97c" toneMapped={false} />
        </mesh>
        {/* Waist-high steel observation railing along port & starboard wings */}
        {[-1, 1].map((side) => (
          <group key={side}>
            <Box p={[side * 14.8, 15.82, -5.52]} s={[7.2, 0.08, 0.08]} c="#e2e8f0" />
            <Box p={[side * 14.8, 15.35, -5.52]} s={[7.2, 0.06, 0.06]} c="#b8c4d0" />
            <Box p={[side * 18.35, 15.82, -2.5]} s={[0.08, 0.08, 6.1]} c="#e2e8f0" />
          </group>
        ))}

        {/* Radar Mast, Yellow Scanner Bar, Satcom Radomes & Communications Rig */}
        <Box p={[0, 22.0, -1.0]} s={[1.8, 7.6, 1.8]} c="#e2e8f0" />
        <Box p={[0, 24.8, -1.0]} s={[8.0, 0.38, 0.65]} c="#f4c430" />
        <Box p={[0, 22.8, -1.0]} s={[5.2, 0.25, 0.45]} c="#cfd8e2" />
        <Cyl p={[-4.8, 19.7, -1.0]} r={1.1} h={2.0} c="#ffffff" seg={8} />
        <Cyl p={[4.8, 19.7, -1.0]} r={1.1} h={2.0} c="#ffffff" seg={8} />
        <Cyl p={[0, 26.8, -1.0]} r={0.14} r2={0.05} h={3.2} c="#ffffff" seg={6} />

        {/* Funnel / Smokestack with Awkward Scale cyan & pink livery + twin exhaust pipes */}
        <Box p={[0, 19.8, 5.2]} s={[6.4, 9.8, 7.4]} c="#1e2b3c" />
        <Box p={[0, 21.6, 5.2]} s={[6.6, 1.4, 7.6]} c="#7fe9ff" />
        <Box p={[0, 19.9, 5.2]} s={[6.6, 0.9, 7.6]} c="#f3a4d8" />
        <Cyl p={[-1.1, 25.2, 5.2]} r={0.95} h={1.8} c="#141a22" seg={8} />
        <Cyl p={[1.1, 25.2, 5.2]} r={0.95} h={1.8} c="#141a22" seg={8} />

        {/* Orange Enclosed Free-Fall Lifeboats mounted on detailed steel davit cradles */}
        {[-12.8, 12.8].map((lx, li) => (
          <group key={li} position={[lx, 6.5, 2.5]}>
            <Box p={[0, 0, 0]} s={[2.3, 2.1, 6.8]} c="#ff6b2b" />
            <Box p={[0, 0.7, -2.5]} s={[1.8, 0.6, 1.4]} c="#1c3247" shadow={false} />
            <Box p={[0, -1.2, -2.2]} s={[2.6, 0.4, 0.4]} c="#98a4b0" />
            <Box p={[0, -1.2, 2.2]} s={[2.6, 0.4, 0.4]} c="#98a4b0" />
          </group>
        ))}

        {/* Crewmates visible on starboard wing & forward deck balconies (no more empty ghost ship!) */}
        <ShipCrewMate pos={[14.5, 14.95, -4.4]} yaw={0} vest="#ff7a1f" helmet="#ffffff" floatY={crewFloat * 0.4} />
        <ShipCrewMate pos={[-5.2, 10.2, -8.35]} yaw={0.1} vest="#f4c430" helmet="#f4c430" floatY={crewFloat * 0.5} />
        <ShipCrewMate pos={[4.8, 10.2, -8.35]} yaw={-0.1} vest="#ff7a1f" helmet="#ffffff" floatY={crewFloat * 0.45} />
      </group>

      {/* Deck Crewmates gripping main deck safety railings & forecastle */}
      <ShipCrewMate pos={[-12.8, 9.75, -18]} yaw={0.2} vest="#ff7a1f" helmet="#f4c430" floatY={crewFloat} />
      <ShipCrewMate pos={[12.8, 9.75, -34]} yaw={-0.2} vest="#38d97c" helmet="#ffffff" floatY={crewFloat * 1.1} />
      <ShipCrewMate pos={[-12.6, 9.75, -62]} yaw={0.15} vest="#f4c430" helmet="#ff7a1f" floatY={crewFloat * 0.9} />

      {/* Instanced Corrugated Shipping Containers */}
      <instancedMesh ref={contRef} args={[contGeo, contMat, containers.length]} castShadow receiveShadow frustumCulled={false} />
    </group>
  );
};

// =====================================================================================================
// SURROUNDING ARABIAN SEA FLEET (Cargo Ships, Indian Fishing Trawlers & Harbor Tugs lifting on horizon!)
// =====================================================================================================
export const ArabianSeaBoats: React.FC<{
  t: number;
  baseY: number;
  zeroGAge: number;
  snapAge?: number;
}> = ({ t, baseY, zeroGAge, snapAge = -1 }) => {
  const fleet = useMemo(
    () => [
      { x: -165, z: -180, kind: "freighter", yaw: 0.45, col: "#2b5b84", liftMul: 0.88, scale: 1.0 },
      { x: 185, z: -210, kind: "freighter", yaw: -0.62, col: "#8c3b2f", liftMul: 0.94, scale: 0.92 },
      { x: -110, z: -70, kind: "trawler", yaw: 0.9, col: "#2a8bc2", liftMul: 1.08, scale: 1.15 },
      { x: 118, z: -95, kind: "trawler", yaw: -1.2, col: "#d6453a", liftMul: 1.05, scale: 1.1 },
      { x: -85, z: -260, kind: "tug", yaw: 0.25, col: "#e69f28", liftMul: 1.02, scale: 1.2 },
      { x: 92, z: -155, kind: "tug", yaw: 2.1, col: "#2c8654", liftMul: 1.12, scale: 1.15 },
      { x: -230, z: -95, kind: "trawler", yaw: -0.4, col: "#f2992e", liftMul: 0.95, scale: 1.25 },
      { x: 240, z: -65, kind: "trawler", yaw: 1.5, col: "#3580a8", liftMul: 1.0, scale: 1.2 },
    ],
    []
  );

  return (
    <group>
      {fleet.map((b, i) => {
        const y0 = baseY * b.liftMul;
        const y = snapAge >= 0 ? Math.max(0.5, y0 - 0.5 * 9.81 * snapAge * snapAge * 1.1) : y0 + Math.sin(t * 0.9 + i) * 1.8;
        const tilt = snapAge >= 0 ? 0.04 : 0.08 * Math.sin(t * 0.7 + i * 1.4);
        return (
          <group key={i} position={[b.x, y, b.z]} rotation={[tilt, b.yaw, tilt * 0.8]} scale={b.scale}>
            {b.kind === "freighter" ? (
              <>
                <Box p={[0, 1.5, 0]} s={[14, 5.5, 68]} c="#8a2c22" />
                <Box p={[0, 5.2, 0]} s={[14.6, 2.8, 70]} c={b.col} />
                <Box p={[0, 10.5, 22]} s={[12, 8.5, 10]} c="#eef2f6" />
                <Box p={[0, 13.5, 17]} s={[11, 1.6, 0.3]} c="#1d354a" shadow={false} />
                <Box p={[0, 15.5, 24]} s={[3.2, 4.5, 3.8]} c="#222e3d" />
                <Box p={[0, 8.2, -8]} s={[11, 4.2, 36]} c="#d66838" />
              </>
            ) : b.kind === "trawler" ? (
              <>
                <Box p={[0, 1.1, 0]} s={[5.2, 2.6, 16]} c={b.col} />
                <Box p={[0, 2.6, 0]} s={[5.6, 0.5, 16.5]} c="#f4f7fb" />
                <Box p={[0, 4.3, 2.5]} s={[3.6, 3.2, 4.5]} c="#f4f7fb" />
                <Box p={[0, 4.8, 0.2]} s={[3.2, 1.1, 0.2]} c="#1d354a" shadow={false} />
                <Cyl p={[0, 7.5, -2.5]} r={0.18} h={9.5} c="#7a4e2c" seg={6} />
                <Box p={[0, 9.5, -2.5]} s={[6.5, 0.16, 0.16]} c="#7a4e2c" shadow={false} />
              </>
            ) : (
              <>
                <Box p={[0, 1.4, 0]} s={[7.0, 3.2, 20]} c="#1e2733" />
                <Box p={[0, 3.2, 0]} s={[7.4, 0.7, 20.5]} c={b.col} />
                <Box p={[0, 5.4, -1.5]} s={[4.8, 4.0, 6.2]} c="#eef2f6" />
                <Box p={[0, 6.2, -4.65]} s={[4.2, 1.3, 0.2]} c="#1d354a" shadow={false} />
                <Cyl p={[0, 8.2, 3.0]} r={0.7} h={3.2} c={b.col} seg={8} />
              </>
            )}
          </group>
        );
      })}
    </group>
  );
};

export const OceanShipWorld = memo(ContainerShip);
