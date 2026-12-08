// AWKWARD SCALE 09 · PART 2 (GTA V Zero-Cut Sky-Swoops: Mumbai -> Ruby in Western Ghats -> Prince on MV SCALE!):
//   - Starts pixel-exact at 150 km India satellite view above Mumbai (matching Act 1 last frame!) -> glides south along
//     the Western Ghats -> plunges through clouds straight down onto RUBY (crimson jacket, khaki cargos, safari hat &
//     olive backpack) hovering beside the 45 m horizontal waterfall -> sweeps seamlessly into Ruby's POV!
//   - Mid-Act GTA V Switch (Ruby -> Prince): pulls back & up out of Ruby's eyes (revealing Ruby in the jungle!) ->
//     glides west over the Arabian Sea on PlanetPullOut -> plunges straight down onto PRINCE (gold-yellow & navy hi-vis
//     marine jacket, white officer cap) gripping the bridge rail of airborne MV SCALE -> sweeps into Prince's POV!
//   - End of Act 2: Silent Spectacle Pause #2 on MV SCALE -> GTA V pull-out from Prince's eyes up to 150 km Arabian Sea
//     satellite view (exact Act 2 -> Act 3 seam!).
import React, { useMemo } from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../../three/AimedCamera";
import { PostFX } from "../../three/PostFX";
import { RainforestBackdrop } from "../../worlds/RainforestWorld";
import { ArabianSeaBoats, OceanShipWorld } from "../../worlds/OceanShipWorld";
import { CondensationMistFX, ReboundingOceanFX, ZeroGWaterfall } from "../../three/ZeroGFluidFX";
import { Box, Cyl } from "../../worlds/MumbaiStreet";
import { flatMat, PAL } from "../../three/Flat";
import { SunRig } from "../../kit/SunRig";
import type { V3 } from "../../physics/sim";
import {
  ACT2_SEQ,
  ACT2_START,
  atmosphereSkyAt,
  linePlacement,
  sampleKeys,
  satelliteSeamSnap,
  seaEqAltAt,
  seaPressureAt,
  shotOf,
  type GravityHudSnapshot,
} from "./data";
import { DynamicSkyDome } from "./MumbaiZeroGWorld";
import { InteractivePovFred } from "./FredPov";
import { BlockyCharacter3D } from "./Characters";
import {
  GTA_SAT_ALT,
  GtaCloudVeil,
  GtaSatelliteGlide,
  GtaSwitchBanner,
  gtaArriveCam,
  gtaDepartCam,
} from "./GtaSwitch";
import { V009Hud, type HudTagDef } from "./Hud";
import { V009MusicBed, V009Sfx, V009Voice, type V009Cue } from "./VoiceTrack";

export const ACT2_DURATION = ACT2_SEQ.duration;

const S_GHATS_2 = shotOf(ACT2_SEQ.shots, "ghats_horiz");
const S_GHATS_3 = shotOf(ACT2_SEQ.shots, "ghats_globes");
const S_SHIP_1  = shotOf(ACT2_SEQ.shots, "ship_intro");
const S_SHIP_2  = shotOf(ACT2_SEQ.shots, "ship_spring");
const S_SHIP_3  = shotOf(ACT2_SEQ.shots, "ship_drift");
const L23 = linePlacement(ACT2_SEQ.lines, "L023");

// ---- GTA V ZERO-CUT TRANSITION WINDOWS ----
// 1. Arrival into Ruby (0 .. 1.95 s): 0..0.80 satellite glide Mumbai -> Western Ghats; 0.80..1.95 plunge into Ruby's eyes!
const ARR_RUBY_SAT_END = 0.82;
const ARR_RUBY_END     = 1.95;

// 2. Mid-Act Switch Ruby -> Prince (centered around S_SHIP_1.start):
const SW_DEPART_START  = S_SHIP_1.start - 1.15; // pull out of Ruby -> clouds
const SW_SAT_START     = S_SHIP_1.start - 0.35; // 150 km satellite glide Western Ghats -> Arabian Sea
const SW_SAT_END       = S_SHIP_1.start + 0.45; // punch down through clouds
const SW_ARRIVE_END    = S_SHIP_1.start + 1.55; // plunge straight onto Prince & enter POV!

// 3. Departure out of Prince at end of Act 2 -> 150 km Arabian Sea satellite lock (exact Act 3 frame 0!)
const DEP_PRINCE_START = ACT2_DURATION - 1.55;
const DEP_PRINCE_SAT   = ACT2_DURATION - 0.28;

function simTAt(t: number): number {
  if (t < S_SHIP_1.start) {
    const u = t / Math.max(0.1, S_SHIP_1.start);
    return 8.0 + u * 6.0;
  }
  const u = (t - S_SHIP_1.start) / Math.max(0.1, ACT2_DURATION - S_SHIP_1.start);
  return 14.0 + u * 8.0;
}

function snapAct2(t: number): GravityHudSnapshot {
  const st = simTAt(t);
  if (t < ARR_RUBY_SAT_END) {
    return satelliteSeamSnap(st, "SWITCHING · FRED → RUBY", "MUMBAI → WESTERN GHATS", 5.5);
  }
  if (t >= DEP_PRINCE_SAT) {
    return satelliteSeamSnap(st, "SWITCHING · PRINCE → MAYA", "ARABIAN SEA → FLIGHT AS-409", 119.4);
  }
  const inShip = t >= SW_SAT_END;
  const press = seaPressureAt(st);
  const eqAlt = seaEqAltAt(st);
  const wfReach = 4.5 * st;
  const shipAlt = 65 + Math.max(0, st - 14) * 6.8;

  let feed = inShip ? "PRINCE · ARABIAN SEA · MV SCALE" : "RUBY · WESTERN GHATS RAINFOREST";
  if (t < ARR_RUBY_SAT_END) feed = "SWITCHING · FRED → RUBY";
  else if (t >= SW_DEPART_START && t < SW_SAT_END) feed = "SWITCHING · RUBY → PRINCE";
  else if (t >= DEP_PRINCE_START) feed = "SWITCHING · PRINCE → MAYA";

  return {
    simT: st,
    gravity: 0.0,
    feedLabel: feed,
    pressureKpa: press,
    eqAltM: eqAlt,
    liftM: inShip ? shipAlt : 0.5 * 0.0318 * st * st + 1.4,
    extraLabel: inShip ? "OCEAN REBOUND LAUNCH" : "WATERFALL HORIZ. JET",
    extraVal: inShip ? "33–45" : `${wfReach.toFixed(0)}`,
    extraUnit: inShip ? "km/h" : "m",
    extraSub: inShip ? "17–31 M HYDRAULIC SEABED SPRING" : "4.5 M/S STRAIGHT OFF CLIFF",
    extraHot: inShip,
  };
}

const HUD_TAGS: HudTagDef[] = [
  { id: "t_wf", text: "ZERO-G HORIZONTAL JET", sub: "36–63 M STREAM · SURFACE TENSION SPHERES", at: S_GHATS_2.start + 1.5, until: SW_DEPART_START - 0.3, tone: "cyan" },
  { id: "t_oc", text: "275 ATM COMPRESSED SEA", sub: "17.1 M REBOUND IN 1.9 S · 31.3 M IN DEEP OCEAN", at: S_SHIP_2.start + 2.5, until: S_SHIP_3.start + 2.0, tone: "pink" },
  { id: "t_buoy", text: "BUOYANCY = ZERO", sub: "100,000-TON HULL + CONTAINERS AIRBORNE", at: S_SHIP_3.start + 2.2, until: DEP_PRINCE_START - 0.3, tone: "danger" },
];

/** Lush Western Ghats Gorge Detailing: dense multi-tier tropical trees, palms, ferns, stream, research outpost & fellow hikers! */
export const RainforestOverlookProps: React.FC<{ t: number; liftM: number }> = ({ t, liftM }) => {
  const foliage = useMemo(() => {
    // 48 lush tropical canopy trees & tall palms filling the gorge floor & slopes (zero empty green lawn!)
    const trees = Array.from({ length: 48 }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (16 + random(`rtx${i}`) * 34) + (i < 16 ? (random(`rtj${i}`) - 0.5) * 14 : 0);
      const z = 26 - random(`rtz${i}`) * 68;
      // Keep plunge pool basin (x in [-16..16], z in [-28..0]) and overlook deck (x in [-7..7], z in [11..21]) clear!
      if (Math.abs(x) < 17 && z > -28 && z < 4) return null;
      if (Math.abs(x) < 9 && z > 10 && z < 23) return null;
      const h = 8.5 + random(`rth${i}`) * 13;
      const r = 3.2 + random(`rtr${i}`) * 3.8;
      return { x, z, h, r, col: ["#1f6e26", "#2a8030", "#38943c", "#195c20", "#2f752b"][i % 5] };
    }).filter(Boolean) as { x: number; z: number; h: number; r: number; col: string }[];

    // 70 dense emerald understory fern bushes & mossy riverbank stones
    const ferns = Array.from({ length: 70 }, (_, i) => {
      const x = (random(`rfx${i}`) - 0.5) * 72;
      const z = 24 - random(`rfz${i}`) * 58;
      if (Math.hypot(x, z + 16) < 16.5) return null; // keep plunge pool surface clear
      return { x, z, s: 0.75 + random(`rfs${i}`) * 1.15, col: i % 3 === 0 ? "#3f9c42" : "#27732c" };
    }).filter(Boolean) as { x: number; z: number; s: number; col: string }[];

    return { trees, ferns };
  }, []);

  return (
    <group>
      {/* Winding turquoise jungle stream draining out of the waterfall plunge pool toward the viewer */}
      <mesh position={[-4, 0.06, 12]} rotation={[-Math.PI / 2, 0, 0.26]} receiveShadow material={flatMat("#299cd4")}>
        <planeGeometry args={[8.5, 42]} />
      </mesh>
      <mesh position={[-10.5, 0.06, 36]} rotation={[-Math.PI / 2, 0, -0.18]} receiveShadow material={flatMat("#2691c7")}>
        <planeGeometry args={[9.5, 34]} />
      </mesh>

      {/* Lush Foreground & Gorge Floor Tropical Trees (layered Minecraft-style faceted crowns!) */}
      {foliage.trees.map((tr, i) => (
        <group key={`tr${i}`} position={[tr.x, 0, tr.z]}>
          <Cyl p={[0, tr.h * 0.5, 0]} r={0.55} r2={0.35} h={tr.h} c="#5a3b24" seg={6} />
          <mesh position={[0, tr.h + tr.r * 0.2, 0]} castShadow material={flatMat(tr.col)}>
            <icosahedronGeometry args={[tr.r, 0]} />
          </mesh>
          <mesh position={[tr.r * 0.45, tr.h - tr.r * 0.25, tr.r * 0.35]} castShadow material={flatMat("#338a38")}>
            <icosahedronGeometry args={[tr.r * 0.68, 0]} />
          </mesh>
        </group>
      ))}

      {/* Dense Understory Ferns & Mossy Riverbank Stones */}
      {foliage.ferns.map((fn, i) => (
        <mesh key={`fn${i}`} position={[fn.x, fn.s * 0.45, fn.z]} scale={[fn.s * 1.3, fn.s * 0.65, fn.s * 1.3]} material={flatMat(fn.col)}>
          <icosahedronGeometry args={[1, 0]} />
        </mesh>
      ))}

      {/* Anchored Wooden Observation Deck with Trail Sign, Lanterns & Research Camp Hut */}
      <group position={[0, 14.5, 16]}>
        <Box p={[0, 0, 0]} s={[13, 0.4, 7.0]} c="#785032" />
        <Box p={[0, 1.15, -3.3]} s={[13, 0.14, 0.16]} c="#8c603c" />
        <Box p={[0, 0.65, -3.3]} s={[13, 0.08, 0.08]} c="#6e492c" />
        {[-6.0, -3.0, 0, 3.0, 6.0].map((px, i) => (
          <group key={i}>
            <Box p={[px, 0.6, -3.3]} s={[0.16, 1.2, 0.16]} c="#664329" />
            <Box p={[px, -7.5, -3.2]} s={[0.42, 15, 0.42]} c="#5c3c24" />
            <Box p={[px, -7.5, 3.2]} s={[0.42, 15, 0.42]} c="#5c3c24" />
          </group>
        ))}
        {/* Wooden Trail Signpost & Camp Lantern */}
        <Box p={[-5.4, 1.75, -3.1]} s={[1.6, 0.55, 0.1]} c="#e6c88a" />
        <mesh position={[5.4, 1.55, -3.1]}>
          <boxGeometry args={[0.28, 0.42, 0.28]} />
          <meshBasicMaterial color="#ffe49e" toneMapped={false} />
        </mesh>
        {/* Fellow Western Ghats Researcher gripping the wooden handrail! */}
        <group position={[-3.2, 0.25 + Math.min(0.6, liftM * 0.06), -2.4]}>
          <Box p={[-0.12, 0.38, 0]} s={[0.19, 0.76, 0.20]} c="#45503b" />
          <Box p={[0.12, 0.38, 0]} s={[0.19, 0.76, 0.20]} c="#45503b" />
          <Box p={[0, 1.06, 0]} s={[0.46, 0.60, 0.24]} c="#2f7ca8" />
          <Box p={[0, 1.52, 0]} s={[0.32, 0.32, 0.32]} c="#d9a17a" />
          <Box p={[0, 1.70, 0]} s={[0.46, 0.08, 0.46]} c="#8a7452" />
        </group>
      </group>

      {/* Timber Field Research Hut nestled beside the jungle stream */}
      <group position={[-17.5, 0, 10.5]} rotation={[0, 0.42, 0]}>
        <Box p={[0, 1.8, 0]} s={[6.2, 3.6, 5.0]} c="#7d5638" />
        <Box p={[0, 3.9, 0]} s={[7.4, 0.5, 6.2]} r={[0.16, 0, 0]} c="#355e3b" />
        <Box p={[0, 1.6, 2.55]} s={[1.4, 2.4, 0.12]} c="#3d2718" />
        <Box p={[-1.8, 2.1, 2.55]} s={[1.1, 1.0, 0.12]} c="#8cd4f0" />
        <Box p={[1.8, 2.1, 2.55]} s={[1.1, 1.0, 0.12]} c="#8cd4f0" />
      </group>

      {/* Unanchored Expedition Jeep + Camping Crates + Mossy Boulders lifting off cleanly! */}
      <group position={[-10.5, 0.5 + liftM * 1.12, -2.5]} rotation={[0.14 * Math.sin(t * 0.6), 0.72 + t * 0.10, -0.12 * Math.cos(t * 0.5)]}>
        <Box p={[0, 0.72, 0]} s={[2.1, 0.78, 4.4]} c={PAL.yellow} />
        <Box p={[0, 1.4, -0.3]} s={[1.95, 0.72, 2.2]} c="#203040" />
        <Box p={[0, 1.8, -0.3]} s={[2.0, 0.1, 2.25]} c={PAL.white} />
        {[-1.05, 1.05].flatMap((wx) =>
          [-1.35, 1.35].map((wz) => (
            <Cyl key={`${wx}${wz}`} p={[wx, 0.42, wz]} r={0.42} h={0.28} c="#1b1f26" rot={[0, 0, Math.PI / 2]} seg={10} />
          ))
        )}
      </group>
      {[
        [12.5, 2.0, -5.5, 1.3],
        [-14.5, 4.0, 3.5, 1.5],
        [14.0, 6.2, 4.2, 1.15],
        [-8.0, 7.5, -10.0, 1.25],
      ].map(([bx, by, bz, br], i) => (
        <mesh key={i} position={[bx, by + liftM * (0.85 + i * 0.12), bz]} rotation={[t * 0.15 + i, t * 0.18, 0]} castShadow material={flatMat(i % 2 === 0 ? "#5a695c" : "#4b594e")}>
          <icosahedronGeometry args={[br, 0]} />
        </mesh>
      ))}
    </group>
  );
};

export const V009Act2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const st = simTAt(t);
  const sky = atmosphereSkyAt(st);

  // Determine exact continuous mode (ZERO cuts!)
  const inArrSat  = t < ARR_RUBY_SAT_END;
  const inMidSat  = t >= SW_SAT_START && t < SW_SAT_END;
  const inEndSat  = t >= DEP_PRINCE_SAT;
  const inShip    = t >= SW_SAT_END && !inEndSat;

  // 1. Ruby in Western Ghats Rainforest
  const ghatsU = Math.min(1, Math.max(0, (t - ARR_RUBY_SAT_END) / Math.max(0.1, SW_SAT_START - ARR_RUBY_SAT_END)));
  const rubyY = 23.5 + ghatsU * 7.5;
  const rubyPovPos: V3 = [23.0 - ghatsU * 2.5, rubyY, 1.5 + ghatsU * 4.0];
  const rubyPovLook: V3 = [
    sampleKeys([[0, -2.0], [S_GHATS_2.start + 4, 2.0], [SW_SAT_START, 4.5]], t),
    sampleKeys([[0, 29.0], [S_GHATS_2.start + 4, 34.5], [S_GHATS_3.start + 3, 24.0], [SW_SAT_START, 28.0]], t),
    sampleKeys([[0, -22.0], [S_GHATS_2.start + 4, -10.0], [SW_SAT_START, -2.0]], t),
  ];
  const rubyFeet: V3 = [rubyPovPos[0], rubyPovPos[1] - 1.62, rubyPovPos[2]];

  let rubyCam = { pos: rubyPovPos, look: rubyPovLook, fov: 58, showBody3D: false, showPovHands: true, cloudVeil: 0 };
  if (!inArrSat && t < ARR_RUBY_END) {
    rubyCam = gtaArriveCam(rubyPovPos, rubyPovLook, rubyFeet, (t - ARR_RUBY_SAT_END) / (ARR_RUBY_END - ARR_RUBY_SAT_END));
  } else if (t >= SW_DEPART_START && t < SW_SAT_START) {
    rubyCam = gtaDepartCam(rubyPovPos, rubyPovLook, rubyFeet, (t - SW_DEPART_START) / (SW_SAT_START - SW_DEPART_START));
  }

  // 2. Prince on Arabian Sea Container Ship MV SCALE
  const shipDt = Math.max(0, t - SW_SAT_END);
  const shipU = Math.min(1, shipDt / Math.max(0.1, DEP_PRINCE_SAT - SW_SAT_END));
  const shipY = 58 + shipU * 58;
  const shipRoll = Math.sin(shipDt * 0.55) * 0.045;
  const shipPitch = 0.035 + Math.sin(shipDt * 0.4) * 0.018;
  const princePovPos: V3 = [-14.8, shipY + 26.45, 13.0];
  const princePovLook: V3 = [
    sampleKeys([[SW_SAT_END, -4.0], [S_SHIP_2.start + 4, -18.0], [S_SHIP_3.start + 2, 2.0], [ACT2_DURATION, -6.0]], t),
    shipY + sampleKeys([[SW_SAT_END, 19.5], [S_SHIP_2.start + 4, 4.0], [S_SHIP_3.start + 2, 24.5], [ACT2_DURATION, 16.0]], t),
    -52.0,
  ];
  const princeFeet: V3 = [-14.8, shipY + 24.83, 13.0];

  let princeCam = { pos: princePovPos, look: princePovLook, fov: 58, showBody3D: false, showPovHands: true, cloudVeil: 0 };
  if (inShip && t < SW_ARRIVE_END) {
    princeCam = gtaArriveCam(princePovPos, princePovLook, princeFeet, (t - SW_SAT_END) / (SW_ARRIVE_END - SW_SAT_END));
  } else if (inShip && t >= DEP_PRINCE_START) {
    princeCam = gtaDepartCam(princePovPos, princePovLook, princeFeet, (t - DEP_PRINCE_START) / (DEP_PRINCE_SAT - DEP_PRINCE_START));
  }

  // Soft cloud veil smoothly bridges satellite <-> world punches (0 on Act seams!)
  let cloudVeil = inShip ? princeCam.cloudVeil : rubyCam.cloudVeil;
  if (inArrSat && t > ARR_RUBY_SAT_END - 0.2) cloudVeil = (t - (ARR_RUBY_SAT_END - 0.2)) / 0.2;
  if (inMidSat) {
    const enterFade = Math.max(0, 1 - (t - SW_SAT_START) / 0.18);
    const exitFade = Math.max(0, (t - (SW_SAT_END - 0.18)) / 0.18);
    cloudVeil = Math.max(enterFade, exitFade);
  }
  if (inEndSat) cloudVeil = Math.max(0, 1 - (t - DEP_PRINCE_SAT) / 0.22);

  const cues: V009Cue[] = useMemo(
    () => [
      { at: 0.05, file: "sfx/earth_zoom.mp3", volume: 0.52, duration: 1.7 },
      { at: ARR_RUBY_END - 0.25, file: "sfx/v001_land_small.mp3", volume: 0.42, duration: 0.6 },
      { at: ARR_RUBY_SAT_END, file: "sfx/v009_waterfall_roar.mp3", volume: 0.42, duration: 16.0 },
      { at: S_GHATS_2.start + 2.0, file: "sfx/v005_water_ripple.mp3", volume: 0.48, duration: 4.5 },
      // GTA V swoop Ruby -> Prince
      { at: SW_DEPART_START, file: "sfx/v001_jump_small.mp3", volume: 0.45, duration: 0.5 },
      { at: SW_SAT_START - 0.15, file: "sfx/earth_zoom.mp3", volume: 0.58, duration: 1.7 },
      { at: SW_ARRIVE_END - 0.2, file: "sfx/v001_land_small.mp3", volume: 0.42, duration: 0.6 },
      { at: SW_SAT_END, file: "sfx/v009_ocean_rebound.mp3", volume: 0.52, duration: 10.0 },
      { at: S_SHIP_2.start + 3.0, file: "sfx/v003_structural_groan.mp3", volume: 0.48, duration: 6.5 },
      // ★ Silent Spectacle Pause #2 (after L023)
      { at: L23.end + 0.1, file: "sfx/v009_ocean_rebound.mp3", volume: 0.65, duration: 3.3 },
      { at: L23.end + 0.2, file: "sfx/v003_structural_groan.mp3", volume: 0.55, duration: 3.1 },
      // GTA V departure Prince -> Maya
      { at: DEP_PRINCE_START, file: "sfx/v001_jump_small.mp3", volume: 0.48, duration: 0.5 },
      { at: DEP_PRINCE_START + 0.45, file: "sfx/whoosh_up.mp3", volume: 0.62, duration: 1.1 },
    ],
    []
  );

  return (
    <AbsoluteFill style={{ background: "#071a3a" }}>
      <ThreeCanvas width={1920} height={1080} shadows dpr={1}>
        {inArrSat ? (
          // Starts at EXACT Act 1 last frame (u = 0, Mumbai 150 km, continuous global clock) -> glides south to Ruby!
          <GtaSatelliteGlide from="fred" to="ruby" u={t / ARR_RUBY_SAT_END} t={ACT2_START + t} sky={atmosphereSkyAt(8.0)} />
        ) : inMidSat ? (
          // Continuous satellite glide across coastline from Western Ghats (Ruby) -> Arabian Sea (Prince)!
          <GtaSatelliteGlide from="ruby" to="prince" u={(t - SW_SAT_START) / (SW_SAT_END - SW_SAT_START)} t={ACT2_START + t} sky={sky} />
        ) : inEndSat ? (
          // Pixel-locked 150 km Arabian Sea satellite overview -> exact seam into Act 3 frame 0!
          <GtaSatelliteGlide from="prince" to="maya" u={0} t={ACT2_START + t} sky={atmosphereSkyAt(22.0)} altOverride={GTA_SAT_ALT} />
        ) : !inShip ? (
          <>
            <AimedCamera makeDefault position={rubyCam.pos} look={rubyCam.look} fov={rubyCam.fov} near={0.1} far={2400} />
            <RainforestBackdrop focus={[0, 12, -16]} storm={0.08 + ghatsU * 0.08} detail={false} />
            {/* Tone-mapped bright sunlit tropical sky inside RainforestBackdrop's legacy SkyDome */}
            <DynamicSkyDome sky={sky} at={rubyCam.pos} />
            <RainforestOverlookProps t={t} liftM={3.2 + ghatsU * 8.5} />
            <ZeroGWaterfall position={[0, 0, -28]} t={t} zeroGAge={st} />
            <CondensationMistFX center={rubyCam.pos} t={t} strength={0.22} radius={32} />
            {/* Full 3D Ruby in crimson jacket, khaki cargos, safari hat & olive backpack revealed during GTA V arrive & depart! */}
            {rubyCam.showBody3D && (
              <BlockyCharacter3D character="ruby" position={rubyFeet} yaw={-2.25} t={t} floating />
            )}
            {rubyCam.showPovHands && (
              <InteractivePovFred character="ruby" camPos={rubyCam.pos} camLook={rubyCam.look} pose="reachWater" t={t} showFeet />
            )}
            <PostFX ao={0.8} aoRadius={0.8} strength={0.25} jitter={0.05} />
          </>
        ) : (
          <>
            <AimedCamera makeDefault position={princeCam.pos} look={princeCam.look} fov={princeCam.fov} near={0.15} far={4200} />
            <DynamicSkyDome sky={sky} at={princeCam.pos} starOpacity={0.12} />
            <fog attach="fog" args={[sky.fog, 220, 2400]} />
            <hemisphereLight args={[sky.hemiSky, "#1a5275", sky.hemiInt]} />
            <SunRig target={[0, shipY + 12, -32]} intensity={sky.sunInt} color={sky.sun} />
            <ReboundingOceanFX t={t} reboundProgress={0.55 + shipU * 0.42} shipY={shipY} />
            <ArabianSeaBoats t={t} baseY={shipY * 0.55} zeroGAge={st} />
            <OceanShipWorld position={[0, shipY, 0]} rotation={[shipPitch, 0, shipRoll]} zeroGAge={st} />
            <CondensationMistFX center={princeCam.pos} t={t} strength={0.24} radius={52} />
            {/* Full 3D Prince in gold-yellow & navy hi-vis marine jacket + officer cap gripping MV SCALE bridge wing! */}
            {princeCam.showBody3D && (
              <BlockyCharacter3D character="prince" position={princeFeet} yaw={Math.PI} t={t} floating />
            )}
            {princeCam.showPovHands && (
              <InteractivePovFred character="prince" camPos={princeCam.pos} camLook={princeCam.look} pose="gripRail" t={t} />
            )}
            <PostFX ao={0.65} aoRadius={1.2} strength={0.28} jitter={0.04} />
          </>
        )}
      </ThreeCanvas>

      <GtaCloudVeil strength={cloudVeil} t={t} />
      <GtaSwitchBanner active={t < ARR_RUBY_END - 0.15} from="fred" to="ruby" />
      <GtaSwitchBanner active={t >= SW_DEPART_START && t < SW_ARRIVE_END - 0.15} from="ruby" to="prince" />
      <GtaSwitchBanner active={t >= DEP_PRINCE_START} from="prince" to="maya" />

      <V009Hud t={t} snap={snapAct2} tags={HUD_TAGS} />
      <V009Voice lines={ACT2_SEQ.lines} />
      <V009MusicBed src="music/v005_bed_micro_flat.mp3" volume={0.055} />
      <V009Sfx cues={cues} lines={ACT2_SEQ.lines} />
    </AbsoluteFill>
  );
};
