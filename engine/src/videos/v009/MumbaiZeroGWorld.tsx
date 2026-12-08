// SHARED MUMBAI ZERO-G WORLD (Engine v5.1 — Episode 09):
// ONE shared world component mounted across Part 1 (Hook + Opening), Part 4 (Return to Mumbai Landmarks),
// and Part 5 (54.5 m Hover -> T=60 s Snap-Back Impacts -> Quiet Sunny Callback) so ground, sky, lighting,
// shop signs, vehicles, and landmarks (Antilia, Gateway of India, Taj Mahal Palace, Bandra-Worli Sea Link)
// stay 100% consistent with ZERO seam pops!
//
// Anchored vs. Unanchored accuracy:
//   - ANCHORED (stay put!): MumbaiStreetStatic buildings, bolted lampposts, rooted trees, shop rows, SouthMumbaiSkyline.
//   - UNANCHORED (lift cleanly as INTACT multi-part models, then drop at 9.81 m/s^2 on snapAge >= 0 with
//     Minecraft-grade multi-layered impacts!): 11-ton BEST Bus, 5 Auto-Rickshaws, 3 Sedans/Taxis, plastic chai stools,
//     wooden crates, rooftop black Sintex water tanks, pigeons, and Raju Cutting Chai stall canopy/kettle!
import React, { memo, useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import {
  AutoRick,
  Box,
  CityBus,
  Crows,
  Cyl,
  Ground,
  CityRows,
  LocalTrain,
  SKINS,
  StreetFurniture,
  signTex,
  boardTex,
  texMat,
  tiled,
  faced,
} from "../../worlds/MumbaiStreet";
import { BlockyPerson, type PersonLook } from "../../three/BlockyPerson";
import { SouthMumbaiSkyline } from "../../worlds/MumbaiLandmarks";
import { CondensationMistFX } from "../../three/ZeroGFluidFX";
import { MinecraftImpactBurst, type ImpactBurstSpec } from "../../three/MinecraftImpactFX";
import { plankTex, tileTex } from "../../three/PixelTex";
import { flatMat, PAL } from "../../three/Flat";
import { SunRig } from "../../kit/SunRig";
import type { SkyPreset } from "../../worlds/PlanetPullOut";
import type { V3 } from "../../physics/sim";

const G = 9.81;

/** Custom compact Raju Cutting Chai tapri positioned neatly on the Mumbai footpath (x = -1.6, z = -1.7) */
const HeroChaiTapri: React.FC<{ zeroGLift: number; snapAge: number; t: number }> = memo(({ zeroGLift, snapAge, t }) => {
  const sign = useMemo(
    () => texMat(signTex("RAJU CUTTING CHAI", { hindi: "राजू कटिंग चाय", bg: PAL.yellow, fg: "#b3261e", stripe: "#e0483f", border: "#7a1f18" }), "v009RajuSign"),
    []
  );
  const menu = useMemo(
    () => texMat(boardTex(["CUTTING|₹10", "MASALA CHAI|₹15", "BUN MASKA|₹30", "VADA PAV|₹20"], { title: "MENU", h: 200 }), "v009Menu"),
    []
  );
  const front = useMemo(() => texMat(tiled(plankTex("#2f6fb0", "v9ctr", false), 3, 1.4), "v9CtrFront"), []);
  const top = useMemo(() => texMat(tiled(tileTex("#dcd4c3", "v9ctop"), 5, 2), "v9CtrTop"), []);

  // Unanchored loose items on & around the tapri (plastic stools, steel kettle, biscuit jar) float off cleanly!
  const looseY = (delay: number, extraMul: number) => {
    const baseLift = Math.max(0, zeroGLift * extraMul - delay);
    if (snapAge < 0) return baseLift;
    return Math.max(0, baseLift - 0.5 * G * snapAge * snapAge);
  };

  return (
    <group position={[-1.6, 0, -1.65]}>
      {/* Anchored wooden stall counter & back wall */}
      <mesh position={[0, 0.48, 0]} material={faced("#2f6fb0", front, "+z")} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.96, 0.85]} />
      </mesh>
      <mesh position={[0, 0.98, 0.04]} material={faced("#dcd4c3", top, "+y")} castShadow receiveShadow>
        <boxGeometry args={[2.3, 0.06, 0.95]} />
      </mesh>
      <Box p={[0, 1.25, -0.55]} s={[2.4, 2.5, 0.1]} c="#8a5e3b" />
      {[-1.12, 1.12].map((px, i) => (
        <Box key={i} p={[px, 1.25, 0.42]} s={[0.09, 2.5, 0.09]} c="#6d492d" />
      ))}
      {/* Corrugated blue awning roof & glowing Hindi/English shop board */}
      <Box p={[0, 2.58, 0.1]} s={[2.65, 0.09, 1.45]} r={[0.14, 0, 0]} c="#2b6cb0" />
      <mesh position={[0, 2.38, 0.62]} material={faced(PAL.yellow, sign, "+z")} castShadow>
        <boxGeometry args={[2.3, 0.46, 0.08]} />
      </mesh>
      <mesh position={[-0.78, 1.65, -0.48]} material={faced("#1f2630", menu, "+z")}>
        <boxGeometry args={[0.56, 0.68, 0.03]} />
      </mesh>

      {/* Unanchored silver chai kettle on counter -> floats smoothly in zero-g! */}
      <group
        position={[0.45, 1.12 + looseY(0.05, 1.15), 0.05]}
        rotation={[zeroGLift > 0.05 ? 0.3 * Math.sin(t * 1.2) : 0, 0.4, zeroGLift > 0.05 ? 0.25 * Math.cos(t) : 0]}
      >
        <Cyl p={[0, 0, 0]} r={0.12} r2={0.09} h={0.22} c="#c8d2dc" seg={10} />
        <Cyl p={[0, 0.13, 0]} r={0.05} h={0.04} c="#7a8490" seg={8} />
        <Cyl p={[0.13, 0.03, 0]} r={0.018} r2={0.028} h={0.16} c="#c8d2dc" rot={[0, 0, -1.0]} seg={6} />
      </group>

      {/* Unanchored plastic red & blue Mumbai chai stools beside the counter -> lift gently! */}
      {[
        { x: -1.55, z: 0.72, col: "#e0483f", mul: 1.12, ph: 0.4 },
        { x: 1.55, z: 0.65, col: "#3b7fd4", mul: 1.05, ph: 1.8 },
        { x: 2.35, z: 0.95, col: "#f2992e", mul: 1.18, ph: 3.1 },
      ].map((st, si) => {
        const ly = looseY(0.02, st.mul);
        const tilt = ly > 0.05 && snapAge < 0 ? 0.45 * Math.min(1, ly / 3) : 0;
        return (
          <group key={si} position={[st.x, ly, st.z]} rotation={[tilt * Math.sin(t * 0.9 + st.ph), t * 0.3 * tilt, tilt * Math.cos(t * 0.8 + st.ph)]}>
            <Box p={[0, 0.44, 0]} s={[0.38, 0.06, 0.38]} c={st.col} />
            {[[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]].map(([lx, lz], li) => (
              <Box key={li} p={[lx, 0.22, lz]} s={[0.05, 0.44, 0.05]} c={st.col} />
            ))}
          </group>
        );
      })}
    </group>
  );
});

/** Unanchored intact Mumbai vehicles that lift cleanly during zero-g, then slam down at 9.81 m/s^2 on T=60s! */
type FloatVehicle = {
  id: string;
  kind: "bus" | "auto" | "taxi" | "tank";
  pos: V3;
  yaw: number;
  liftMul: number;
  spin: V3;
  color?: string;
  plate?: string;
};

const HERO_VEHICLES: FloatVehicle[] = [
  // Hero 11-ton Red Mumbai BEST Bus across the avenue (floats cleanly beside Fred's view at 55 m!)
  { id: "bestBus1", kind: "bus", pos: [11.5, -0.12, 7.2], yaw: 0.05, liftMul: 1.0, spin: [0.06, 0.04, -0.05] },
  { id: "bestBus2", kind: "bus", pos: [-32.0, -0.12, 8.8], yaw: Math.PI - 0.04, liftMul: 0.96, spin: [-0.05, 0.05, 0.06] },
  // Yellow-green Mumbai Auto-Rickshaws (well-spaced from Fred's footpath spot at x = -4.8 so nothing crowds the chai!)
  { id: "autoHero1", kind: "auto", pos: [3.2, -0.12, 5.2], yaw: 0.14, liftMul: 1.04, spin: [0.14, -0.12, 0.10], plate: "MH 02 AU 4521" },
  { id: "autoHero2", kind: "auto", pos: [-11.4, -0.12, 5.4], yaw: Math.PI - 0.1, liftMul: 1.08, spin: [-0.12, 0.16, -0.09], plate: "MH 01 BK 2207" },
  { id: "autoHero3", kind: "auto", pos: [19.5, -0.12, 3.8], yaw: -0.08, liftMul: 1.02, spin: [0.11, 0.14, 0.12], plate: "MH 04 GT 8831" },
  { id: "autoHero4", kind: "auto", pos: [-19.5, -0.12, 8.2], yaw: 0.18, liftMul: 0.98, spin: [-0.15, -0.1, 0.14], plate: "MH 03 DZ 1190" },
  // Iconic Mumbai Kaali-Peeli (Black & Yellow) Taxis!
  { id: "taxi1", kind: "taxi", pos: [-2.2, -0.12, 8.4], yaw: 0.02, liftMul: 1.03, spin: [0.09, -0.08, 0.11] },
  { id: "taxi2", kind: "taxi", pos: [24.0, -0.12, 8.6], yaw: Math.PI, liftMul: 0.97, spin: [-0.08, 0.11, -0.07] },
  // Unanchored Rooftop Black Plastic Sintex Water Tanks drifting off apartment terraces!
  { id: "tank1", kind: "tank", pos: [-12.0, 15.8, -8.5], yaw: 0, liftMul: 1.05, spin: [0.18, 0.12, -0.16] },
  { id: "tank2", kind: "tank", pos: [14.0, 18.2, 23.5], yaw: 0, liftMul: 1.02, spin: [-0.14, 0.16, 0.15] },
  { id: "tank3", kind: "tank", pos: [2.0, 21.5, 24.5], yaw: 0, liftMul: 1.08, spin: [0.12, -0.18, 0.14] },
];

const KaaliPeeliTaxi: React.FC = memo(() => (
  <group>
    {/* Black lower body */}
    <Box p={[0, 0.55, 0]} s={[3.8, 0.65, 1.65]} c="#1b1f26" />
    {/* Iconic Mumbai yellow taxi roof & upper pillars */}
    <Box p={[-0.15, 1.15, 0]} s={[2.25, 0.56, 1.52]} c="#203040" />
    <Box p={[-0.15, 1.48, 0]} s={[2.22, 0.12, 1.54]} c="#f4c430" />
    <Box p={[0, 0.88, 0]} s={[3.82, 0.08, 1.67]} c="#f4c430" />
    {/* 4 Wheels */}
    {[-1.2, 1.2].flatMap((wx) =>
      [-0.8, 0.8].map((wz) => (
        <Cyl key={`${wx}${wz}`} p={[wx, 0.30, wz]} r={0.30} h={0.2} c="#14171c" rot={[Math.PI / 2, 0, 0]} seg={10} />
      ))
    )}
    {/* Headlights & Taillights */}
    {[-0.55, 0.55].map((z) => (
      <mesh key={z} position={[1.92, 0.65, z]}>
        <boxGeometry args={[0.04, 0.14, 0.28]} />
        <meshBasicMaterial color="#fff6d8" toneMapped={false} />
      </mesh>
    ))}
  </group>
));

const SintexTank: React.FC = memo(() => (
  <group>
    <Cyl p={[0, 0.85, 0]} r={0.85} h={1.7} c="#1c1f24" seg={12} />
    <Cyl p={[0, 1.35, 0]} r={0.88} h={0.09} c="#2b3038" seg={12} />
    <Cyl p={[0, 0.45, 0]} r={0.88} h={0.09} c="#2b3038" seg={12} />
    <Cyl p={[0, 1.80, 0]} r={0.35} h={0.14} c="#2f3640" seg={10} />
  </group>
));

// ---- COLLISION-SAFE MUMBAI STREET WALKERS (NEVER walk through Fred at x=-4.8, z=0.85 or through each other!) ----
const SAFE_WALKERS: { look: PersonLook; z: number; dir: 1 | -1; speed: number; xMin: number; xMax: number; ph: number }[] = [
  // Near footpath EAST of Fred & Raju Chai (strictly x = +3.5 .. +48!)
  { look: { skin: SKINS[0], top: "#f4efe6", bottom: "#2b4570", collar: "#f4efe6", buttons: true, watch: "#2b2f36", shoe: "#3d2a1a" }, z: 0.75, dir: 1, speed: 1.25, xMin: 4.0, xMax: 46, ph: 0.1 },
  { look: { skin: SKINS[2], top: "#e78fb3", bottom: "#e78fb3", saree: "#8e6cc9", bindi: true, longHair: true, bangles: "#e0483f", chappal: true }, z: 1.48, dir: -1, speed: 1.05, xMin: 5.0, xMax: 48, ph: 0.55 },
  // Near footpath WEST of Fred (strictly x = -48 .. -11.5!)
  { look: { skin: SKINS[3], top: "#58b04a", bottom: "#3d4756", bag: "#2b4570", specs: true, watch: "#c9a44a" }, z: 1.15, dir: -1, speed: 1.35, xMin: -46, xMax: -12.0, ph: 0.25 },
  // Far footpath across the avenue (z = 11.15, well clear of Fred!)
  { look: { skin: SKINS[4], top: "#f2992e", bottom: "#f4efe6", dupatta: "#e0483f", longHair: true, bindi: true, chappal: true }, z: 11.05, dir: 1, speed: 1.15, xMin: -42, xMax: 42, ph: 0.35 },
  { look: { skin: SKINS[5], top: "#3d4756", bottom: "#c9a46a", cap: "#f4efe6", beard: true, chappal: true }, z: 11.35, dir: -1, speed: 1.2, xMin: -44, xMax: 44, ph: 0.78 },
];

const MumbaiSafeWalkers: React.FC<{ vt: number }> = ({ vt }) => (
  <group>
    {SAFE_WALKERS.map((w, i) => {
      const span = w.xMax - w.xMin;
      // Smooth ping-pong walk strictly inside [xMin, xMax] so walkers NEVER cross into Fred's footprint!
      const raw = ((vt * w.speed + w.ph * span * 2) % (span * 2));
      const fwd = raw < span;
      const x = fwd ? w.xMin + raw : w.xMax - (raw - span);
      const yaw = fwd ? Math.PI / 2 : -Math.PI / 2;
      const sw = Math.sin(vt * w.speed * 4.2 + i) * 0.42;
      return (
        <BlockyPerson
          key={i}
          position={[x, Math.abs(Math.cos(vt * w.speed * 4.2 + i)) * 0.02, w.z]}
          yaw={yaw}
          look={w.look}
          pose={{ step: sw, lArm: { pitch: sw * 0.6 }, rArm: { pitch: -sw * 0.6 }, headYaw: 0.2 * Math.sin(vt * 0.4 + i) }}
        />
      );
    })}
  </group>
);

// ---- DENSE GRIDDED MUMBAI CITY SURROUNDS (-310 m .. +310 m) — ZERO BLANK GREY SLABS ANYWHERE! ----
let cityGridTexCache: THREE.CanvasTexture | null = null;
function cityRoadGridTex(): THREE.CanvasTexture {
  if (cityGridTexCache) return cityGridTexCache;
  const N = 1024;
  const c = document.createElement("canvas"); c.width = c.height = N;
  const ctx = c.getContext("2d")!;
  // Concrete urban block base
  ctx.fillStyle = "#8a857a";
  ctx.fillRect(0, 0, N, N);
  // Crisp dark charcoal asphalt cross-streets & avenues every 128 px (~40 m real blocks!)
  for (let i = 0; i < N; i += 128) {
    ctx.fillStyle = "#3c424c";
    ctx.fillRect(i, 0, 26, N);
    ctx.fillRect(0, i, N, 26);
    // Light sidewalk curb trims
    ctx.fillStyle = "#b5afa2";
    ctx.fillRect(i + 26, 0, 5, N);
    ctx.fillRect(i - 5, 0, 5, N);
    ctx.fillRect(0, i + 26, N, 5);
    ctx.fillRect(0, i - 5, N, 5);
    // Crisp white lane dashes
    ctx.fillStyle = "#e6ebf0";
    for (let d = 6; d < N; d += 24) {
      ctx.fillRect(i + 12, d, 2, 11);
      ctx.fillRect(d, i + 12, 11, 2);
    }
  }
  cityGridTexCache = new THREE.CanvasTexture(c);
  cityGridTexCache.colorSpace = THREE.SRGBColorSpace;
  cityGridTexCache.wrapS = cityGridTexCache.wrapT = THREE.RepeatWrapping;
  cityGridTexCache.repeat.set(2, 2);
  cityGridTexCache.anisotropy = 8;
  return cityGridTexCache;
}

let cityWinTexCache: THREE.CanvasTexture | null = null;
function cityBlockWinTex(): THREE.CanvasTexture {
  if (cityWinTexCache) return cityWinTexCache;
  const W = 256, H = 512;
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#ece6dc";
  ctx.fillRect(0, 0, W, H);
  const cols = 6, rows = 14, cw = W / cols, rh = H / rows;
  for (let r = 0; r < rows; r++) {
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    ctx.fillRect(0, r * rh, W, 3);
    for (let col = 0; col < cols; col++) {
      const lit = ((r * 5 + col * 11) % 9) === 0;
      ctx.fillStyle = lit ? "#ffe6a6" : ((r + col) % 2 === 0 ? "#243f57" : "#1c3042");
      ctx.fillRect(col * cw + 6, r * rh + 7, cw - 12, rh - 12);
      ctx.fillStyle = "rgba(185,228,255,0.22)";
      ctx.fillRect(col * cw + 7, r * rh + 8, cw - 14, 3);
    }
  }
  cityWinTexCache = new THREE.CanvasTexture(c);
  cityWinTexCache.colorSpace = THREE.SRGBColorSpace;
  cityWinTexCache.anisotropy = 8;
  return cityWinTexCache;
}

const MumbaiCitySurrounds: React.FC<{ extendHorizon: boolean }> = memo(({ extendHorizon }) => {
  const { bldMesh, tankMesh, treeTrunks, treeCrowns } = useMemo(() => {
    const pal = ["#dfd4c0", "#cf8c66", "#8cb2cf", "#ebe5da", "#bd7260", "#9db89e", "#e0b872", "#b3aec2", "#cdd6de"];
    const bMats: THREE.Matrix4[] = [], bCols: string[] = [];
    const tMats: THREE.Matrix4[] = [];
    const trMats: THREE.Matrix4[] = [], crMats: THREE.Matrix4[] = [], crCols: string[] = [];

    // Fill a dense gridded neighborhood from -295..+295 m in X & Z (keeping hero street z in [-16..+33] & landmarks clear!)
    const STEP = 26;
    for (let gx = -11; gx <= 11; gx++) {
      for (let gz = -11; gz <= 11; gz++) {
        const cx = gx * STEP + (random(`mcx${gx}_${gz}`) - 0.5) * 4;
        const cz = gz * STEP + (random(`mcz${gx}_${gz}`) - 0.5) * 4;
        if (Math.hypot(cx, cz) > 305) continue;
        // Leave crisp arterial avenues every 3 blocks & hero MumbaiStreet corridor (z in [-17..+34]) clear!
        if (cz > -17 && cz < 35) continue;
        if (Math.abs(gx) % 4 === 0 && Math.abs(gz) > 1) continue;
        // Exclude SouthMumbaiSkyline rotated 180 deg landmarks:
        // Antilia at [24, 82], Twin Imperial at [112..152, 148], Gateway+Taj at [-66, 104], Sea Link at [115, 195]!
        if (Math.hypot(cx - 24, cz - 82) < 34) continue;
        if (Math.hypot(cx - 132, cz - 148) < 42) continue;
        if (Math.hypot(cx + 66, cz - 104) < 56) continue;
        if (cz > 168 && Math.abs(cx - 115) < 160) continue;

        // Occasional lush green city park/maidan plot with clusters of trees!
        if (random(`mpk${gx}_${gz}`) > 0.88) {
          for (let ti = 0; ti < 4; ti++) {
            const tx = cx + (random(`mtx${gx}_${gz}_${ti}`) - 0.5) * 16;
            const tz = cz + (random(`mtz${gx}_${gz}_${ti}`) - 0.5) * 16;
            const th = 4.5 + random(`mth${gx}_${gz}_${ti}`) * 3.5;
            const tr = 2.4 + random(`mtr${gx}_${gz}_${ti}`) * 1.6;
            trMats.push(new THREE.Matrix4().compose(new THREE.Vector3(tx, th / 2, tz), new THREE.Quaternion(), new THREE.Vector3(0.55, th, 0.55)));
            crMats.push(new THREE.Matrix4().compose(new THREE.Vector3(tx, th + tr * 0.4, tz), new THREE.Quaternion(), new THREE.Vector3(tr, tr * 0.85, tr)));
            crCols.push(ti % 2 === 0 ? "#2e7d34" : "#3f9442");
          }
          continue;
        }

        const w = 13 + random(`mcw${gx}_${gz}`) * 9;
        const d = 13 + random(`mcd${gx}_${gz}`) * 9;
        const dist = Math.hypot(cx, cz);
        const h = 14 + random(`mch${gx}_${gz}`) ** 1.35 * (dist < 140 ? 34 : 58);
        bMats.push(new THREE.Matrix4().compose(new THREE.Vector3(cx, h / 2 - 0.15, cz), new THREE.Quaternion(), new THREE.Vector3(w, h, d)));
        bCols.push(pal[Math.floor(random(`mcc${gx}_${gz}`) * pal.length)]);
        // Black rooftop Sintex water tank on top of every apartment block!
        tMats.push(new THREE.Matrix4().compose(new THREE.Vector3(cx + w * 0.2, h + 0.7, cz - d * 0.18), new THREE.Quaternion(), new THREE.Vector3(1.6, 1.5, 1.6)));
        // Street tree beside block corner
        if ((gx + gz) % 2 === 0) {
          const tx = cx - w * 0.62, tz = cz + d * 0.55;
          trMats.push(new THREE.Matrix4().compose(new THREE.Vector3(tx, 2.5, tz), new THREE.Quaternion(), new THREE.Vector3(0.45, 5, 0.45)));
          crMats.push(new THREE.Matrix4().compose(new THREE.Vector3(tx, 6.2, tz), new THREE.Quaternion(), new THREE.Vector3(2.3, 2.0, 2.3)));
          crCols.push("#348238");
        }
      }
    }

    const sideMat = new THREE.MeshStandardMaterial({ map: cityBlockWinTex(), roughness: 0.78, flatShading: true });
    const roofMat = new THREE.MeshStandardMaterial({ color: "#8c929c", roughness: 0.92, flatShading: true });
    const imB = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), [sideMat, sideMat, roofMat, roofMat, sideMat, sideMat], bMats.length);
    const col = new THREE.Color();
    bMats.forEach((M, i) => { imB.setMatrixAt(i, M); imB.setColorAt(i, col.set(bCols[i])); });
    imB.castShadow = false; imB.receiveShadow = true; imB.frustumCulled = false;

    const imT = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 8), flatMat("#1d232b"), tMats.length);
    tMats.forEach((M, i) => imT.setMatrixAt(i, M));
    imT.frustumCulled = false;

    const imTr = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.4, 0.5, 1, 6), flatMat("#5e3f28"), trMats.length);
    trMats.forEach((M, i) => imTr.setMatrixAt(i, M));
    imTr.frustumCulled = false;

    const imCr = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), flatMat("#ffffff"), crMats.length);
    crMats.forEach((M, i) => { imCr.setMatrixAt(i, M); imCr.setColorAt(i, col.set(crCols[i])); });
    imCr.frustumCulled = false;

    return { bldMesh: imB, tankMesh: imT, treeTrunks: imTr, treeCrowns: imCr };
  }, []);

  const roadBaseMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: cityRoadGridTex(), roughness: 0.95, flatShading: true }),
    []
  );

  return (
    <group>
      {/* Gridded Mumbai Asphalt Streets & Sidewalk Base covering -310..+310 m (ZERO blank grey patches!) */}
      <mesh position={[0, -0.22, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={roadBaseMat}>
        <circleGeometry args={[318, 48]} />
      </mesh>
      {/* When not inside PlanetPullOut (Act 1 / Act 5 street & 54.5 m), add rich distant coastal sea & skyline floor! */}
      {extendHorizon && (
        <mesh position={[0, -0.35, 0]} rotation={[-Math.PI / 2, 0, 0]} material={flatMat("#22689c")}>
          <ringGeometry args={[316, 2600, 48]} />
        </mesh>
      )}
      <primitive object={bldMesh} />
      <primitive object={tankMesh} />
      <primitive object={treeTrunks} />
      <primitive object={treeCrowns} />
    </group>
  );
});

/** Dynamic Camera-Centered Mumbai Sky Dome driven by our continuous SkyPreset (noon -> misty -> indigo). */
export const DynamicSkyDome: React.FC<{ sky: SkyPreset; at: V3; starOpacity?: number }> = ({ sky, at, starOpacity = 0 }) => {
  const uniforms = useMemo(
    () => ({
      uTop: { value: new THREE.Color(sky.top) },
      uHor: { value: new THREE.Color(sky.horizon) },
      uSun: { value: new THREE.Vector3(0.42, 0.68, 0.60).normalize() },
    }),
    []
  );
  uniforms.uTop.value.set(sky.top);
  uniforms.uHor.value.set(sky.horizon);

  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uSun; varying vec3 vD;
          void main(){
            float h = clamp(vD.y, 0.0, 1.0);
            vec3 col = mix(uHor, uTop, smoothstep(0.0, 0.72, h));
            float s = max(dot(vD, uSun), 0.0);
            col += vec3(1.0, 0.93, 0.76) * (smoothstep(0.9994, 0.9997, s) * 2.8 + pow(s, 22.0) * 0.22);
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
      }),
    [uniforms]
  );

  const stars = useMemo(
    () =>
      Array.from({ length: 140 }, (_, i) => {
        const a = random(`msa${i}`) * Math.PI * 2;
        const el = 0.14 + random(`mse${i}`) * 1.15;
        const D = 1200;
        return { p: [Math.cos(a) * Math.cos(el) * D, Math.sin(el) * D, Math.sin(a) * Math.cos(el) * D] as V3, s: 1.6 + random(`mss${i}`) * 2.4 };
      }),
    []
  );

  return (
    <group position={at}>
      <mesh material={mat} renderOrder={-10} frustumCulled={false}>
        <sphereGeometry args={[1800, 32, 16]} />
      </mesh>
      {starOpacity > 0.02 &&
        stars.map((st, i) => (
          <mesh key={i} position={st.p} scale={st.s}>
            <octahedronGeometry args={[1, 0]} />
            <meshBasicMaterial color="#eef8ff" transparent opacity={starOpacity} toneMapped={false} fog={false} />
          </mesh>
        ))}
    </group>
  );
};

export const MumbaiZeroGWorld: React.FC<{
  t: number;            // continuous animation time
  camPos: V3;           // camera position (anchors sky dome & mist around Fred)
  sky: SkyPreset;
  zeroGLift: number;    // current base lift height (m) for unanchored street objects (0 = normal gravity, 54.5 = T+60s!)
  snapAge?: number;     // >= 0 once T = 60.0 s gravity returns!
  mistStrength?: number;// 0..1 adiabatic condensation mist
  frost?: boolean;
  starOpacity?: number;
  showSkyDome?: boolean;// false when mounted inside PlanetPullOut (which supplies its own planet sky!)
  showTrain?: boolean;
}> = ({
  t,
  camPos,
  sky,
  zeroGLift,
  snapAge = -1,
  mistStrength = 0,
  frost = false,
  starOpacity = 0,
  showSkyDome = true,
  showTrain = true,
}) => {
  // Compute exact impact times for each vehicle when snapAge >= 0 so MinecraftImpactBurst triggers on exact touchdown!
  const vehicleStates = useMemo(() => {
    return HERO_VEHICLES.map((v) => {
      const startLift = zeroGLift * v.liftMul;
      const baseFloor = v.pos[1];
      let curY = baseFloor + startLift;
      let rotX = 0, rotY = v.yaw, rotZ = 0;
      let hitAt = -1;

      if (startLift > 0.02 && snapAge < 0) {
        const frac = Math.min(1, startLift / 8);
        rotX = v.spin[0] * (t * 0.65) * frac;
        rotY = v.yaw + v.spin[1] * (t * 0.65) * frac;
        rotZ = v.spin[2] * (t * 0.65) * frac;
      } else if (snapAge >= 0 && startLift > 0.05) {
        const tFall = Math.sqrt((2 * startLift) / G);
        hitAt = tFall;
        if (snapAge < tFall) {
          curY = baseFloor + startLift - 0.5 * G * snapAge * snapAge;
          rotX = v.spin[0] * 3.2;
          rotY = v.yaw + v.spin[1] * 3.2;
          rotZ = v.spin[2] * 3.2;
        } else {
          // Crisp single bounce then settle realistically on the avenue (tilted slightly on crunch!)
          const post = snapAge - tFall;
          const vBounce = Math.min(4.8, Math.sqrt(2 * G * startLift) * 0.14);
          const bounceH = Math.max(0, vBounce * post - 0.5 * G * post * post);
          curY = baseFloor + bounceH;
          const settle = Math.min(1, post / 0.55);
          rotX = v.spin[0] * 1.4 * (1 - settle * 0.65);
          rotY = v.yaw + v.spin[1] * 2.5;
          rotZ = v.spin[2] * 1.6 * (1 - settle * 0.45);
        }
      }
      return { v, curY, rotX, rotY, rotZ, hitAt };
    });
  }, [zeroGLift, snapAge, t]);

  return (
    <group>
      {showSkyDome && (
        <>
          <DynamicSkyDome sky={sky} at={camPos} starOpacity={starOpacity} />
          <fog attach="fog" args={[sky.fog, 140, 1450]} />
          <hemisphereLight args={[sky.hemiSky, sky.hemiGround, sky.hemiInt]} />
          <SunRig target={[camPos[0], Math.max(0, camPos[1] * 0.3), camPos[2]]} intensity={sky.sunInt} color={sky.sun} />
        </>
      )}

      {/* ---- 1. ANCHORED MUMBAI STREET, DENSE CITY GRID SURROUNDS, SHOPS, BOLTED LAMPS & TREES ---- */}
      <Ground outerDisc={false} />
      <MumbaiCitySurrounds extendHorizon={showSkyDome} />
      <CityRows />
      <StreetFurniture />
      <HeroChaiTapri zeroGLift={zeroGLift} snapAge={snapAge} t={t} />

      {/* Mumbai local train gliding past on tracks in normal gravity (stops/lifts slightly on zero-g) */}
      {showTrain && (
        <group position={[0, zeroGLift > 0.2 ? Math.min(zeroGLift * 0.45, 18) : 0, 0]}>
          <LocalTrain x={(((t * 14) % 520) + 520) % 520 - 260} z={13} dir={1} />
        </group>
      )}
      {zeroGLift < 0.05 && <MumbaiSafeWalkers vt={t} />}
      <Crows vt={t} />

      {/* ---- 2. ICONIC SOUTH MUMBAI LANDMARKS IN DIRECT FORWARD SIGHTLINE (+Z)! ---- */}
      {/* Rotated 180 deg around Y so Antilia (173 m), Gateway of India, Taj Mahal Palace, and Bandra-Worli Sea Link
          rise prominently straight across the Mumbai avenue in front of Fred! */}
      <group rotation={[0, Math.PI, 0]}>
        <SouthMumbaiSkyline position={[0, 0, 0]} scale={1} includeSeaLink />
      </group>

      {/* ---- 3. UNANCHORED INTACT MULTI-PART MUMBAI VEHICLES & ROOFTOP TANKS ---- */}
      {vehicleStates.map(({ v, curY, rotX, rotY, rotZ, hitAt }) => (
        <group key={v.id}>
          <group position={[v.pos[0], curY, v.pos[2]]} rotation={[rotX, rotY, rotZ]}>
            {v.kind === "bus" && <CityBus route="83  COLABA" />}
            {v.kind === "auto" && <AutoRick driver={false} plateNo={v.plate} />}
            {v.kind === "taxi" && <KaaliPeeliTaxi />}
            {v.kind === "tank" && <SintexTank />}
          </group>
          {/* Minecraft-grade multi-layered impact burst when each vehicle slams back down at T=60s! */}
          {snapAge >= 0 && hitAt >= 0 && (
            <MinecraftImpactBurst
              spec={{
                id: `imp_${v.id}`,
                at: hitAt,
                pos: [v.pos[0], v.pos[1] + 0.12, v.pos[2]],
                scale: v.kind === "bus" ? 2.15 : v.kind === "tank" ? 1.1 : 1.35,
                palette: "urban",
              }}
              t={snapAge}
              floorY={v.pos[1] + 0.08}
            />
          )}
        </group>
      ))}

      {/* ---- 4. ADIABATIC CONDENSATION MIST & FROST MOTES ---- */}
      <CondensationMistFX center={camPos} t={t} strength={mistStrength} frost={frost} radius={34} />
    </group>
  );
};
