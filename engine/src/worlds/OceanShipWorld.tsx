// REUSABLE ARABIAN SEA CONTAINER SHIP WORLD (Engine v5.1 — 2026 Modern Low-Poly Craft):
// 100,000-ton flat low-poly cargo vessel "MV SCALE" on the Arabian Sea:
//   - Rust-red lower hull + dark charcoal freeboard + PixelTex hull nameboard & Plimsoll marks
//   - Multi-deck white bridge superstructure with glass wraparound windows, radar mast, orange lifeboats, funnel
//   - Port bridge wing catwalk + steel handrails (Fred-03's POV anchor!)
//   - 120+ colorful corrugated shipping containers across the forward deck that unlatch & drift skyward in zero-g!
import React, { memo, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { flatMat, PAL } from "../three/Flat";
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

const bridgeGlass = texMat(tiled(windowTex("#1c3247", "#7cc6e8"), 5, 2), "shipBridgeGlass");
const hullBanner = texMat(
  signTex("MV SCALE · MUMBAI", { bg: "#1e2733", fg: "#eef6fc", border: "#7fe9ff", w: 512, h: 96 }),
  "mvScaleHull"
);

const CONTAINER_COLORS = ["#d6453a", "#2b6cb0", "#e69f28", "#2d8a56", "#4a5a6e", "#c95b38", "#3580a8"];

export const ContainerShip: React.FC<{
  position?: V3;
  rotation?: V3;
  zeroGAge: number; // seconds since gravity turned off (drives containers unlatching & floating up!)
  snapAge?: number; // seconds since T=60s snap-back
}> = ({ position = [0, 0, 0] as V3, rotation = [0, 0, 0] as V3, zeroGAge, snapAge = -1 }) => {
  // 112 realistic 40ft shipping containers arranged in 7 bays x 4 rows x 4 tiers ahead of the bridge!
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
      const z = -12 - bay * 14.2; // extends from -12 forward to -97 m ahead of bridge (bridge sits at z = +18)
      for (let row = 0; row < 4; row++) {
        const x = -9.6 + row * 6.4;
        const maxTier = bay === 6 ? 2 : 3 + (idx % 2);
        for (let tier = 0; tier < maxTier; tier++) {
          const y = 10.6 + tier * 2.85;
          const loose = tier >= 1 || random(`cl${idx}`) > 0.35;
          list.push({
            basePos: [x, y, z],
            col: CONTAINER_COLORS[(bay * 5 + row * 3 + tier * 2) % CONTAINER_COLORS.length],
            loose,
            delay: (3 - tier) * 0.55 + random(`cd${idx}`) * 1.4,
            upSpd: 0.55 + random(`cu${idx}`) * 1.45 + tier * 0.28,
            drift: [(random(`cdx${idx}`) - 0.5) * 0.75, 0, (random(`cdz${idx}`) - 0.5) * 0.65],
            spin: [(random(`crx${idx}`) - 0.5) * 0.14, (random(`cry${idx}`) - 0.5) * 0.16, (random(`crz${idx}`) - 0.5) * 0.12],
          });
          idx++;
        }
      }
    }
    return list;
  }, []);

  const contRef = useRef<THREE.InstancedMesh>(null!);
  const contGeo = useMemo(() => new THREE.BoxGeometry(2.75, 2.72, 12.6), []);
  const contMat = useMemo(() => new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.78 }), []);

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
        const dt = zeroGAge - c.delay;
        const floatY = dt * c.upSpd + 0.015 * dt * dt;
        const dropOffset = snapAge >= 0 ? 0.5 * 9.81 * snapAge * snapAge : 0;
        y = Math.max(c.basePos[1], c.basePos[1] + floatY - dropOffset);
        const effDt = snapAge >= 0 ? Math.max(0, dt - snapAge * 0.5) : dt;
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

  return (
    <group position={position} rotation={rotation}>
      {/* ---- HULL (168 m long x 28 m beam) ---- */}
      {/* Rust-red lower underwater hull (dramatically revealed as the ship lifts out of the Arabian Sea!) */}
      <Box p={[0, 1.5, -36]} s={[27.2, 7.2, 138]} c="#9e2f24" />
      {/* Pointed bulbous bow section */}
      <Box p={[0, 1.8, -112]} s={[18, 7.0, 22]} c="#9e2f24" />
      <Box p={[0, 0.2, -124]} s={[8.5, 4.5, 12]} c="#8a261d" />
      {/* Dark navy-charcoal main hull freeboard */}
      <Box p={[0, 7.2, -36]} s={[28.4, 4.6, 142]} c="#1e2733" />
      <Box p={[0, 7.4, -114]} s={[18.5, 4.8, 22]} c="#1e2733" />
      <Box p={[0, 8.2, -126]} s={[9.0, 5.0, 10]} c="#1e2733" />
      {/* Crisp white hull nameboard plaques on both sides */}
      <mesh position={[-14.28, 7.4, -22]} rotation={[0, -Math.PI / 2, 0]} material={hullBanner}>
        <planeGeometry args={[26, 4.2]} />
      </mesh>
      <mesh position={[14.28, 7.4, -22]} rotation={[0, Math.PI / 2, 0]} material={hullBanner}>
        <planeGeometry args={[26, 4.2]} />
      </mesh>
      {/* Main cargo deck floor & white gunwale coaming */}
      <Box p={[0, 9.4, -36]} s={[27.6, 0.5, 140]} c="#3f4a56" />
      <Box p={[-13.9, 10.1, -36]} s={[0.5, 1.1, 140]} c="#eef2f6" />
      <Box p={[13.9, 10.1, -36]} s={[0.5, 1.1, 140]} c="#eef2f6" />
      {/* Forward forecastle deck & yellow anchor windlass */}
      <Box p={[0, 10.8, -116]} s={[18.8, 2.2, 18]} c="#36414d" />
      <Box p={[-3.5, 12.6, -116]} s={[2.2, 1.4, 2.4]} c="#f4c430" />
      <Box p={[3.5, 12.6, -116]} s={[2.2, 1.4, 2.4]} c="#f4c430" />
      <Cyl p={[0, 16.5, -122]} r={0.28} r2={0.14} h={10} c="#eef2f6" seg={6} />

      {/* ---- MULTI-DECK WHITE ACCOMMODATION & BRIDGE SUPERSTRUCTURE (z = +18 m) ---- */}
      <group position={[0, 9.5, 18]}>
        <Box p={[0, 7.5, 0]} s={[24, 15, 15]} c="#edf2f7" />
        {/* Deck porthole stripes */}
        {[4, 8, 12].map((dy) => (
          <Box key={dy} p={[0, dy, -7.58]} s={[21, 1.3, 0.2]} c="#20374c" m={bridgeGlass} shadow={false} />
        ))}
        {/* Enclosed Central Wheelhouse (x = -11 .. +11), leaving open-sky port & starboard observation bridge wings! */}
        <Box p={[0, 16.6, -2.5]} s={[22.4, 3.4, 6.2]} c="#f5f8fc" />
        {/* Dark wraparound bridge windshield */}
        <Box p={[0, 17.0, -5.68]} s={[21.4, 1.9, 0.25]} c="#1a3044" m={bridgeGlass} shadow={false} />
        {/* Open-sky Port & Starboard Bridge Wing Catwalks (Fred stands at x = -14.8, eye y = 16.55 -> clear view over waist rail!) */}
        <Box p={[-14.6, 14.8, -2.5]} s={[6.8, 0.28, 6.2]} c="#4b685e" />
        <Box p={[14.6, 14.8, -2.5]} s={[6.8, 0.28, 6.2]} c="#4b685e" />
        {/* Waist-high steel observation railing along forward & outer edge of port wing (top y = 15.82, well below eye y = 16.55!) */}
        <Box p={[-14.6, 15.82, -5.52]} s={[6.8, 0.08, 0.08]} c="#d5dde6" />
        <Box p={[-14.6, 15.35, -5.52]} s={[6.8, 0.06, 0.06]} c="#b8c4d0" />
        <Box p={[-17.95, 15.82, -2.5]} s={[0.08, 0.08, 6.1]} c="#d5dde6" />
        {[-17.9, -16.2, -14.5, -12.8].map((rx, ri) => (
          <Box key={ri} p={[rx, 15.34, -5.52]} s={[0.08, 1.05, 0.08]} c="#cfd8e2" />
        ))}

        {/* Radar Mast & Satcom Domes atop bridge */}
        <Box p={[0, 21.5, -1.0]} s={[1.8, 6.8, 1.8]} c="#e2e8f0" />
        <Box p={[0, 24.4, -1.0]} s={[7.5, 0.35, 0.6]} c="#f4c430" />
        <Cyl p={[-4.5, 19.6, -1.0]} r={1.0} h={1.8} c="#ffffff" seg={8} />
        <Cyl p={[4.5, 19.6, -1.0]} r={1.0} h={1.8} c="#ffffff" seg={8} />

        {/* Iconic Funnel / Smokestack with Awkward Scale cyan & pink stripe */}
        <Box p={[0, 19.5, 5.2]} s={[6.2, 9.5, 7.2]} c="#1f2c3d" />
        <Box p={[0, 21.2, 5.2]} s={[6.4, 1.4, 7.4]} c="#7fe9ff" />
        <Box p={[0, 19.6, 5.2]} s={[6.4, 0.9, 7.4]} c="#f3a4d8" />
        <Cyl p={[0, 24.8, 5.2]} r={1.4} h={1.6} c="#141a22" seg={8} />

        {/* Bright Orange Lifeboats mounted on port & starboard davits */}
        {[-12.8, 12.8].map((lx, li) => (
          <Box key={li} p={[lx, 6.5, 2.5]} s={[2.2, 2.0, 6.5]} c="#ff6b2b" />
        ))}
      </group>

      {/* Instanced Shipping Containers */}
      <instancedMesh ref={contRef} args={[contGeo, contMat, containers.length]} castShadow receiveShadow frustumCulled={false} />
    </group>
  );
};

// Reusable memoized hull export alias
export const OceanShipWorld = memo(ContainerShip);
