// REUSABLE RAINFOREST WORLD (engine v4):
// Dense flat low-poly tropical rainforest along a dirt expedition trail & jungle river clearing:
// giant multi-piece emergent canopy trees (segmented trunks + branches + detachable leaf clusters),
// tropical palms, understory ferns, mossy boulders, hollow wooden stilt research huts, wooden dock planks,
// expedition pickup trucks, and an endless distant jungle canopy ring. Driven by the exact same untouched physics!
import { RainforestDetail } from "./WorldDetail";
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { DestructiblePieceDef } from "../physics/sim";
import {
  makeDestructibleCar,
  makeDestructibleFenceRow,
  makeDestructibleFern,
  makeDestructibleJungleHut,
  makeDestructibleJungleTree,
  makeDestructiblePalm,
  makeDestructibleRockPile,
  makeDestructibleSign,
} from "../destructible/kit";
import { PAL } from "../three/Flat";
import { SkyDome } from "../three/Props";
import { SunRig } from "../kit/SunRig";

export function buildRainforestPieces(): DestructiblePieceDef[] {
  const out: DestructiblePieceDef[] = [];
  const add = (items: DestructiblePieceDef[]) => {
    for (let i = 0; i < items.length; i++) out.push(items[i]);
  };

  // ---- 1. HOLLOW TIMBER STILT RESEARCH HUTS (100% hollow wall-by-wall + pitched thatch panels!) ----
  add(makeDestructibleJungleHut("hutW1", [-15.5, 0, 1.5], Math.PI / 2 - 0.12, 1.0));
  add(makeDestructibleJungleHut("hutE1", [16.0, 0, -14.0], -Math.PI / 2 + 0.15, 1.05));
  add(makeDestructibleJungleHut("hutW2", [-17.5, 0, -44.0], Math.PI / 2 + 0.1, 1.0));

  // Wooden trail railing / boardwalk fence & expedition vehicles on the jungle clearing trail
  add(makeDestructibleFenceRow("jfW", [-8.2, 0, 8.5], -Math.PI / 2, 5));
  add(makeDestructibleFenceRow("jfE", [8.2, 0, -6.5], -Math.PI / 2, 4));
  add(makeDestructibleSign("jsign1", [-7.2, 0, 10.5], 0.15, PAL.yellow));
  add(makeDestructibleSign("jsign2", [7.2, 0, -24.0], Math.PI, PAL.red));
  add(makeDestructibleCar({ id: "jeep1", pos: [-2.8, 0.04, 6.5], yaw: Math.PI / 2 + 0.08, kind: "pickup", color: PAL.yellow }));
  add(makeDestructibleCar({ id: "jeep2", pos: [3.2, 0.04, -18.5], yaw: -Math.PI / 2 - 0.05, kind: "pickup", color: PAL.white }));
  add(makeDestructibleCar({ id: "jeep3", pos: [-2.4, 0.04, -52.0], yaw: Math.PI / 2, kind: "pickup", color: PAL.orange }));

  // ---- 2. GIANT EMERGENT RAINFOREST CANOPY TREES (layered multi-piece crowns that strip into a green storm!) ----
  // Hero foreground & mid-zone giants flanking the dirt trail clearing (clear sightline down x in [-6.5, 6.5]!)
  const giantCoords: [number, number, number][] = [
    // Opening street/trail frame
    [-12.5, 12.0, 0.95], [12.5, 11.5, 1.05],
    [-13.0, -11.0, 1.15], [14.5, -2.5, 0.92],
    [-13.5, -26.0, 1.2], [13.5, -28.0, 1.1],
    // Mid & deep canopy wall (right in the tornado's path!)
    [-12.0, -36.0, 1.1], [13.0, -40.0, 1.25],
    [-14.0, -56.0, 1.3], [14.0, -54.0, 1.18],
    [-13.0, -72.0, 1.25], [13.5, -70.0, 1.3],
    [-14.5, -88.0, 1.2], [14.0, -86.0, 1.15],
    // Dense second-row canopy flanking both sides (visible on zoom-out & bird's-eye!)
    [-27.0, 6.0, 1.25], [27.5, 5.0, 1.2],
    [-29.0, -14.0, 1.35], [29.0, -16.0, 1.3],
    [-28.5, -34.0, 1.25], [28.5, -34.0, 1.35],
    [-30.0, -54.0, 1.4], [30.0, -56.0, 1.3],
    [-29.0, -76.0, 1.3], [29.0, -78.0, 1.35],
    [-26.0, -96.0, 1.25], [26.0, -96.0, 1.25],
    [-16.0, -106.0, 1.3], [16.0, -106.0, 1.35],
    // Third-row deep forest giants
    [-44.0, -24.0, 1.4], [44.0, -26.0, 1.35],
    [-45.0, -58.0, 1.45], [45.0, -58.0, 1.4],
  ];
  giantCoords.forEach(([tx, tz, sc], i) => {
    add(makeDestructibleJungleTree({ id: `jt${i}`, pos: [tx, 0, tz], yaw: i * 1.37, scale: sc }));
  });

  // ---- 3. TROPICAL PALMS along the trail edges & riverbank ----
  const palms: [number, number, number][] = [
    [-8.8, 14.5, 0.9], [9.2, 4.5, 1.0], [-9.4, -5.5, 1.05], [9.5, -22.5, 0.95],
    [-9.2, -31.5, 1.0], [9.8, -46.5, 1.1], [-9.5, -62.0, 1.0], [9.4, -64.0, 1.05],
    [-10.0, -80.0, 1.1], [9.8, -79.0, 0.95], [-21.0, -20.0, 1.05], [22.0, -24.0, 1.0],
  ];
  palms.forEach(([px, pz, sc], i) => add(makeDestructiblePalm(`palm${i}`, [px, 0, pz], i * 0.9, sc)));

  // ---- 4. MOSSY JUNGLE BOULDERS & UNDERSTORY FERNS ----
  const rocks: [number, number, number][] = [
    [-10.5, 6.5, 0.85], [10.5, -1.5, 0.9], [-11.0, -21.0, 1.05],
    [11.5, -34.0, 1.1], [-22.0, -48.0, 1.2], [22.5, -64.0, 1.15],
  ];
  rocks.forEach(([rx, rz, sc], i) => add(makeDestructibleRockPile(`jrk${i}`, [rx, 0, rz], sc, "#68756a")));

  for (let i = 0; i < 62; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const x = side * (6.8 + random(`jfx${i}`) * 36);
    const z = 16 - random(`jfz${i}`) * 120;
    add(makeDestructibleFern(`fern${i}`, [x, 0, z], 0.75 + random(`jfs${i}`) * 0.9));
  }

  return out;
}

/** Endless distant flat low-poly rainforest canopy ring (InstancedMesh) so bird's-eye zoom-outs see lush forest to the horizon. */
const DistantCanopy: React.FC = () => {
  const { trunks, crowns } = useMemo(() => {
    const N = 900;
    const imT = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.45, 0.65, 1, 5), new THREE.MeshStandardMaterial({ color: "#5e3e28", flatShading: true, roughness: 1 }), N);
    const imC = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ flatShading: true, roughness: 1 }), N);
    const m = new THREE.Matrix4(), c = new THREE.Color();
    const greens = ["#1b5e20", "#256e28", "#2f8532", "#3e9940", "#1f6925"];
    let k = 0;
    for (let i = 0; i < N * 3 && k < N; i++) {
      const a = random(`rca${i}`) * Math.PI * 2;
      const d = 64 + random(`rcd${i}`) ** 0.85 * 560;
      const x = Math.cos(a) * d;
      const z = -42 + Math.sin(a) * d;
      // Clear active hero zone & southwest camera pullback corridor
      if (Math.hypot(x, z + 42) < 62) continue;
      if (z > 12 && Math.abs(x + 22) < 62 && z < 165) continue;
      const h = 10 + random(`rch${i}`) * 14;
      const r = 4.2 + random(`rcr${i}`) * 5.8;
      m.makeScale(1, h, 1).setPosition(x, h / 2, z);
      imT.setMatrixAt(k, m);
      m.makeScale(r, r * 0.68, r).setPosition(x, h + r * 0.25, z);
      imC.setMatrixAt(k, m);
      imC.setColorAt(k, c.set(greens[k % greens.length]));
      k++;
    }
    imT.count = k; imC.count = k;
    imT.frustumCulled = false; imC.frustumCulled = false;
    return { trunks: imT, crowns: imC };
  }, []);

  return (
    <>
      <primitive object={trunks} />
      <primitive object={crowns} />
    </>
  );
};

function lerpHex(a: string, b: string, k: number): string {
  const ca = new THREE.Color(a), cb = new THREE.Color(b);
  return "#" + ca.lerp(cb, Math.max(0, Math.min(1, k))).getHexString();
}

export const RainforestBackdrop: React.FC<{
  focus?: [number, number, number];
  storm?: number;
  sunExtent?: number;
  /** Engine v4.9 detail layer (people, birds, clouds, clutter). Published videos pin it off. */
  detail?: boolean;
}> = ({ focus = [0, 0, -35], storm = 0, sunExtent = 95, detail = true }) => {
  const s = Math.max(0, Math.min(1, storm));
  const skyTop = lerpHex("#358fd1", "#182c2c", s);
  const skyHor = lerpHex("#b0e3cf", "#455c58", s);
  const fogCol = lerpHex("#a3d6c4", "#3d524e", s);
  const sunCol = lerpHex("#fff5d6", "#a8c7be", s);

  return (
    <>
      <fog attach="fog" args={[fogCol, 75, 680 - s * 220]} />
      <SkyDome top={skyTop} horizon={skyHor} radius={18000} />
      <hemisphereLight args={[lerpHex("#c8f2e6", "#6b8a84", s), "#244d21", 1.25 - s * 0.3]} />
      <SunRig target={[focus[0], 0, focus[2]]} offset={[-55, 68, 42]} extent={sunExtent} intensity={2.35 - s * 0.9} color={sunCol} />

      {/* Rich mossy jungle floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[4000, 4000]} />
        <meshStandardMaterial color="#2c6e29" flatShading roughness={1} />
      </mesh>

      {/* Muddy dirt expedition trail cutting straight through the rainforest clearing */}
      <mesh position={[0, 0.025, -100]} receiveShadow>
        <boxGeometry args={[9.2, 0.04, 420]} />
        <meshStandardMaterial color="#7d5e40" flatShading roughness={1} />
      </mesh>

      {/* Winding turquoise jungle river crossing the clearing at z = -28 */}
      <mesh position={[0, 0.03, -28]} rotation={[0, 0.14, 0]} receiveShadow>
        <boxGeometry args={[520, 0.04, 11.5]} />
        <meshStandardMaterial color="#2f9c8e" flatShading roughness={0.65} />
      </mesh>
      {/* Simple flat wooden bridge crossing the jungle river */}
      <mesh position={[0, 0.18, -28]} receiveShadow>
        <boxGeometry args={[9.6, 0.24, 13.0]} />
        <meshStandardMaterial color="#8a5a3a" flatShading roughness={1} />
      </mesh>

      {/* Distant misty jungle hills */}
      {[[-160, -210, 120, 48, 110], [175, -220, 135, 56, 120], [10, -290, 160, 62, 110]].map(([x, z, sx, sy, sz], i) => (
        <mesh key={i} position={[x, sy * 0.3, z]} scale={[sx, sy, sz]}>
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={i % 2 ? "#215c25" : "#296b2d"} flatShading roughness={1} />
        </mesh>
      ))}

      <DistantCanopy />
      {detail && <RainforestDetail focus={focus} storm={s} />}
    </>
  );
};
