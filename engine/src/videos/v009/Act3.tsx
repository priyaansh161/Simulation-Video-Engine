// AWKWARD SCALE 09 · PART 3 (GTA V Zero-Cut Sky-Swoops: Arabian Sea -> Maya on Flight AS-409 -> Kabir in Thar Desert!):
//   - Starts pixel-exact at 150 km Arabian Sea satellite view (matching Act 2 last frame!) -> glides northeast ->
//     dives straight down onto EXTERIOR climbing Flight AS-409 jet -> zooms right alongside the swept wing & glowing
//     emerald Window 14A -> sweeps straight through the glass into MAYA (emerald sweater & mustard scarf) in Seat 14A!
//   - Mid-Act GTA V Switch (Maya -> Kabir): after T+31.4 s turbofan flameout, camera pulls straight back OUT of Window 14A
//     showing the silent climbing jet in the purple stratosphere -> glides north over Gujarat onto the Thar Desert (26.9 N)
//     -> plunges straight down onto KABIR (terracotta desert kurta, sand trousers & aviator sunglasses) hovering 14 m above
//     the highway -> sweeps seamlessly into Kabir's POV!
//   - End of Act 3: GTA V pull-out from Kabir's eyes up to 150 km Thar Desert satellite view (exact Act 3 -> Act 4 seam!).
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { AimedCamera } from "../../three/AimedCamera";
import { PostFX } from "../../three/PostFX";
import { at } from "../../lib/voice";
import { DesertBackdrop } from "../../worlds/DesertWorld";
import { AirlinerCabinAndWing, StratosphereSkyAndClouds } from "../../worlds/AirlinerWorld";
import { CondensationMistFX } from "../../three/ZeroGFluidFX";
import { Box, Cyl } from "../../worlds/MumbaiStreet";
import { flatMat } from "../../three/Flat";
import type { V3 } from "../../physics/sim";
import {
  ACT3_SEQ,
  ACT3_START,
  VO_TRACKS,
  atmosphereSkyAt,
  cruiseVupKmhAt,
  desertLiftM,
  dryTempAt,
  linePlacement,
  sampleKeys,
  satelliteSeamSnap,
  seaEqAltAt,
  seaPressureAt,
  shotOf,
  type GravityHudSnapshot,
} from "./data";
import { InteractivePovFred } from "./FredPov";
import { DynamicSkyDome } from "./MumbaiZeroGWorld";
import { BlockyCharacter3D } from "./Characters";
import {
  ExteriorAirliner,
  GTA_SAT_ALT,
  GtaCloudVeil,
  GtaSatelliteGlide,
  GtaSwitchBanner,
  gtaArriveCam,
  gtaDepartCam,
} from "./GtaSwitch";
import { V009Hud, type HudTagDef } from "./Hud";
import { V009MusicBed, V009Sfx, V009Voice, type V009Cue } from "./VoiceTrack";

export const ACT3_DURATION = ACT3_SEQ.duration;

const S_JET_INTRO = shotOf(ACT3_SEQ.shots, "jet_intro");
const S_JET_LIFT  = shotOf(ACT3_SEQ.shots, "jet_lift");
const S_JET_CLIMB = shotOf(ACT3_SEQ.shots, "jet_climb");
const S_DESERT_1  = shotOf(ACT3_SEQ.shots, "desert_intro");
const S_DESERT_2  = shotOf(ACT3_SEQ.shots, "desert_peak");

const L29 = linePlacement(ACT3_SEQ.lines, "L029");
const L32 = linePlacement(ACT3_SEQ.lines, "L032");

const FLAMEOUT_AT = L29.start + at(VO_TRACKS.L029, "flame") - 0.1;
const EVEREST_TAG_AT = L32.start + at(VO_TRACKS.L032, "Everest") - 0.6;

// ---- GTA V ZERO-CUT TRANSITION WINDOWS ----
// 1. Arrival into Maya's Flight AS-409:
const ARR_MAYA_SAT_END = 0.78;  // 0..0.78 s: 150 km satellite glide Arabian Sea -> Flight AS-409
const ARR_MAYA_EXT_END = 1.68;  // 0.78..1.68 s: swoop outside climbing jet -> right through glowing emerald Window 14A!
// 2. Mid-Act Switch Maya -> Kabir:
const SW_JET_EXT_START = S_DESERT_1.start - 1.25; // pull back OUT of Window 14A showing climbing exterior jet!
const SW_SAT_START     = S_DESERT_1.start - 0.35; // 150 km satellite glide north to Thar Desert!
const SW_SAT_END       = S_DESERT_1.start + 0.50; // punch down through clouds into Thar Desert!
const SW_ARRIVE_END    = S_DESERT_1.start + 1.55; // plunge straight onto Kabir & enter POV!
// 3. Departure out of Kabir -> 150 km Thar Desert satellite lock (exact Act 4 frame 0!)
const DEP_KABIR_START  = ACT3_DURATION - 1.55;
const DEP_KABIR_SAT    = ACT3_DURATION - 0.28;

function simTAt(t: number): number {
  if (t < S_DESERT_1.start) {
    if (t <= FLAMEOUT_AT) {
      const u = t / Math.max(0.1, FLAMEOUT_AT);
      return 22.0 + u * 9.4;
    }
    const u = (t - FLAMEOUT_AT) / Math.max(0.1, S_DESERT_1.start - FLAMEOUT_AT);
    return 31.4 + u * 0.6;
  }
  if (t <= EVEREST_TAG_AT) {
    const u = (t - S_DESERT_1.start) / Math.max(0.1, EVEREST_TAG_AT - S_DESERT_1.start);
    return 32.0 + u * 2.1;
  }
  const u = (t - EVEREST_TAG_AT) / Math.max(0.1, ACT3_DURATION - EVEREST_TAG_AT);
  return 34.1 + u * 5.9;
}

function snapAct3(t: number): GravityHudSnapshot {
  const st = simTAt(t);
  if (t < ARR_MAYA_SAT_END) {
    return satelliteSeamSnap(st, "SWITCHING · PRINCE → MAYA", "ARABIAN SEA → FLIGHT AS-409", 119.4);
  }
  if (t >= DEP_KABIR_SAT) {
    return satelliteSeamSnap(st, "SWITCHING · KABIR → FRED", "THAR DESERT → MUMBAI", 21.5);
  }
  const inDesert = t >= SW_SAT_END;
  const press = seaPressureAt(st);
  const eqAlt = seaEqAltAt(st);
  const vUp = cruiseVupKmhAt(st);
  const desertTemp = dryTempAt(st) + 6.5;

  let feed = inDesert ? "KABIR · THAR DESERT HIGHWAY · 26.9°N" : "MAYA · FLIGHT AS-409 · SEAT 14A";
  if (t < ARR_MAYA_EXT_END) feed = "SWITCHING · PRINCE → MAYA";
  else if (t >= SW_JET_EXT_START && t < SW_SAT_END) feed = "SWITCHING · MAYA → KABIR";
  else if (t >= DEP_KABIR_START) feed = "SWITCHING · KABIR → FRED";

  return {
    simT: st,
    gravity: 0.0,
    feedLabel: feed,
    badge: !inDesert && t >= FLAMEOUT_AT && t < SW_JET_EXT_START ? "DUAL ENGINE FLAMEOUT · STRATOSPHERE" : undefined,
    pressureKpa: press,
    eqAltM: eqAlt,
    liftM: inDesert ? desertLiftM(st) : 10700 + (st - 22) * 380,
    extraLabel: inDesert ? "DESERT AIR TEMP" : "UPWARD AIR SURGE",
    extraVal: inDesert ? `${desertTemp.toFixed(1)}` : `${Math.round(vUp)}`,
    extraUnit: inDesert ? "°C" : "km/h",
    extraSub: inDesert ? "ADIABATIC FREEZE · DRY AIR" : t >= FLAMEOUT_AT ? "RAREFACTION WAVE HIT" : "AT 10.7 KM CRUISE ALT.",
    extraHot: true,
  };
}

const HUD_TAGS: HudTagDef[] = [
  { id: "t_lift", text: "+1.0 g UNOPPOSED WING LIFT", sub: "AIR COLUMN SURGING AT 761 KM/H", at: S_JET_LIFT.start + 1.5, until: FLAMEOUT_AT - 0.3, tone: "pink" },
  { id: "t_flame", text: "T+31.4 s · ENGINE FLAMEOUT", sub: "GROUND RAREFACTION WAVE ARRIVED", at: FLAMEOUT_AT, until: SW_JET_EXT_START - 0.2, tone: "danger" },
  { id: "t_everest", text: "33.7 kPa · MT. EVEREST SUMMIT", sub: "8,848 M EQUIVALENT ON A FLAT HIGHWAY", at: EVEREST_TAG_AT, until: DEP_KABIR_START - 0.3, tone: "danger" },
];

export const DesertZeroGProps: React.FC<{
  t: number;
  liftM: number;
  snapAge?: number;
}> = ({ t, liftM, snapAge = -1 }) => {
  // 420 fine golden sand grains & subtle rising dust wisps concentrated low over dunes/highway (NO weird floating white discs!)
  const SAND_N = 420;
  const sandRef = useRef<THREE.InstancedMesh>(null!);
  const sandSeeds = useMemo(
    () =>
      Array.from({ length: SAND_N }, (_, i) => ({
        x: (random(`sdx${i}`) - 0.5) * 68,
        z: 4 - random(`sdz${i}`) * 84,
        yFrac: random(`sdy${i}`) ** 1.45,
        s: 0.045 + random(`sds${i}`) * 0.11,
        ph: random(`sdp${i}`) * Math.PI * 2,
      })),
    []
  );
  const sandGeo = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  const sandMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: "#d9a966", transparent: true, opacity: 0.58, depthWrite: false }),
    []
  );

  useLayoutEffect(() => {
    const im = sandRef.current;
    if (!im) return;
    const m = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const scl = new THREE.Vector3();
    for (let i = 0; i < SAND_N; i++) {
      const s = sandSeeds[i];
      // Stay cleanly in the low desert sand-curtain layer (0.2..11 m) — never floating white specks in dark sky!
      let y = 0.25 + s.yFrac * Math.min(11.5, liftM * 0.52 + 3.2) + Math.sin(t * 1.1 + s.ph) * 0.25;
      if (snapAge >= 0) y = Math.max(0.12, y - 0.5 * 9.81 * snapAge * snapAge);
      pos.set(s.x + Math.sin(t * 0.4 + s.ph) * 0.9, y, s.z);
      scl.set(s.s, s.s, s.s);
      m.compose(pos, quat, scl);
      im.setMatrixAt(i, m);
    }
    im.instanceMatrix.needsUpdate = true;
  }, [t, liftM, snapAge, sandSeeds]);

  const yOf = (baseY: number, mul: number) => {
    const up = liftM * mul;
    if (snapAge < 0) return baseY + up;
    return Math.max(baseY, baseY + up - 0.5 * 9.81 * snapAge * snapAge);
  };

  return (
    <group>
      <group position={[17, 0, -18]}>
        <Box p={[0, 2.2, -4]} s={[9.5, 4.4, 6.2]} c="#d69c65" />
        <Box p={[0, 4.6, -4]} s={[10.2, 0.5, 6.8]} c="#c95b38" />
        <Box p={[-5.5, 4.8, 3.5]} s={[8.5, 0.55, 7.2]} c="#e0483f" />
        <Box p={[-5.5, 5.15, 3.5]} s={[8.7, 0.2, 7.4]} c="#f4d35e" />
        {[-8.5, -2.5].map((cx, ci) => (
          <Box key={ci} p={[cx, 2.4, 3.5]} s={[0.45, 4.8, 0.45]} c="#e2e8f0" />
        ))}
      </group>
      <group position={[-19, 0, -22]}>
        {[[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]].map(([lx, lz], i) => (
          <Box key={i} p={[lx, 5.5, lz]} s={[0.45, 11, 0.45]} c="#7a5233" />
        ))}
        <Box p={[0, 11.1, 0]} s={[5.8, 0.45, 5.8]} c="#6d472b" />
        <Cyl p={[0, 14.0, 0]} r={2.5} h={5.4} c="#8c623d" seg={10} />
        <mesh position={[0.6, yOf(17.5, 1.12), 0.4]} scale={[3.2 + Math.sin(t * 3.1) * 0.22, 3.0 + Math.cos(t * 2.8) * 0.22, 3.1]}>
          <icosahedronGeometry args={[1, 1]} />
          <meshStandardMaterial color="#42b6eb" emissive="#1c74a8" emissiveIntensity={0.28} roughness={0.12} flatShading transparent opacity={0.88} />
        </mesh>
      </group>
      {[[-11, -6], [12, -32], [-15, -46], [14, -4], [-22, -8]].map(([cx, cz], i) => (
        <group key={i} position={[cx, 0, cz]}>
          <Cyl p={[0, 2.6, 0]} r={0.38} h={5.2} c="#3e7d3c" seg={7} />
          <Cyl p={[0.9, 3.1, 0]} r={0.28} h={1.8} c="#3e7d3c" seg={6} />
          <Box p={[0.45, 2.3, 0]} s={[0.9, 0.48, 0.48]} c="#3e7d3c" />
        </group>
      ))}
      {[
        { x: -3.5, z: -12, col: "#e67e22", mul: 1.02, ph: 0.5 },
        { x: 4.5, z: -28, col: "#2e8b8b", mul: 0.96, ph: 2.1 },
        { x: -4.2, z: -48, col: "#d6453a", mul: 1.08, ph: 3.7 },
      ].map((p, i) => {
        const py = yOf(0.15, p.mul);
        const tilt = py > 0.3 && snapAge < 0 ? 1 : 0;
        return (
          <group key={i} position={[p.x, py, p.z]} rotation={[tilt * 0.18 * Math.sin(t * 0.6 + p.ph), tilt * (0.4 + t * 0.14), tilt * 0.15 * Math.cos(t * 0.5 + p.ph)]}>
            <Box p={[0, 0.72, 0]} s={[2.1, 0.72, 4.9]} c={p.col} />
            <Box p={[0, 1.38, -0.45]} s={[1.95, 0.68, 1.9]} c="#203040" />
            <Box p={[0, 1.76, -0.45]} s={[2.0, 0.09, 1.95]} c={p.col} />
            {[-1.05, 1.05].flatMap((wx) =>
              [-1.5, 1.5].map((wz) => (
                <Cyl key={`${wx}${wz}`} p={[wx, 0.4, wz]} r={0.4} h={0.26} c="#1b1f26" rot={[0, 0, Math.PI / 2]} seg={10} />
              ))
            )}
          </group>
        );
      })}
      {[
        [-9.5, 0.8, -16, 1.4, 1.05],
        [9.8, 0.9, -24, 1.7, 0.95],
        [-12.5, 0.7, -34, 1.3, 1.12],
        [10.5, 1.0, -44, 1.9, 1.0],
        [-5.0, 0.6, -22, 0.95, 1.18],
      ].map(([bx, by, bz, br, mul], i) => (
        <mesh key={i} position={[bx, yOf(by, mul), bz]} rotation={[t * 0.2 + i, t * 0.25 + i, 0]} castShadow material={flatMat(i % 2 === 0 ? "#b86239" : "#a35330")}>
          <icosahedronGeometry args={[br, 0]} />
        </mesh>
      ))}
      {/* Highway roadside wooden telegraph poles, guardrails, fuel pumps & Rajasthan dhaba details! */}
      {[-4, -22, -40, -58, -76].map((pz, pi) => (
        <group key={`dp${pi}`} position={[-8.8, 0, pz]}>
          <Cyl p={[0, 4.2, 0]} r={0.14} r2={0.11} h={8.4} c="#6b4a2f" seg={6} />
          <Box p={[0, 7.6, 0]} s={[2.1, 0.14, 0.14]} c="#5c3e26" />
          {pi < 4 && (
            <>
              <Box p={[-0.75, 7.2, -9]} s={[0.04, 0.04, 18]} c="#22262e" shadow={false} />
              <Box p={[0.75, 7.2, -9]} s={[0.04, 0.04, 18]} c="#22262e" shadow={false} />
            </>
          )}
        </group>
      ))}
      <Box p={[11.5, 1.0, -14.5]} s={[0.9, 2.0, 0.7]} c="#e0483f" />
      <Box p={[11.5, 1.0, -17.5]} s={[0.9, 2.0, 0.7]} c="#e0483f" />
      <instancedMesh ref={sandRef} args={[sandGeo, sandMat, SAND_N]} frustumCulled={false} />
    </group>
  );
};

export const V009Act3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const st = simTAt(t);
  const sky = atmosphereSkyAt(st);

  const inArrSat  = t < ARR_MAYA_SAT_END;
  const inArrExt  = t >= ARR_MAYA_SAT_END && t < ARR_MAYA_EXT_END;
  const inDepExt  = t >= SW_JET_EXT_START && t < SW_SAT_START;
  const inMidSat  = t >= SW_SAT_START && t < SW_SAT_END;
  const inEndSat  = t >= DEP_KABIR_SAT;
  const inDesert  = t >= SW_SAT_END && !inEndSat;

  // Exterior Flight AS-409 dive-into-Window-14A (inArrExt) & pull-out-of-Window-14A (inDepExt)!
  const extJetU = inArrExt
    ? (t - ARR_MAYA_SAT_END) / (ARR_MAYA_EXT_END - ARR_MAYA_SAT_END) // 0 = far sky, 1 = right against glowing Window 14A!
    : 1 - (t - SW_JET_EXT_START) / (SW_SAT_START - SW_JET_EXT_START); // 1 = Window 14A -> 0 = far purple sky!
  const extS = extJetU * extJetU * (3 - 2 * extJetU);
  const extCamPos: V3 = [
    -38 * (1 - extS) - 2.3 * extS,
    18 * (1 - extS) + 0.55 * extS,
    14 * (1 - extS) - 0.3 * extS,
  ];
  const extCamLook: V3 = [0, 0.55, -0.3];

  // Interior Seat 14A POV (Maya — seated cleanly 0.80 m clear of port cabin wall, ZERO arm clipping!)
  const jetU = Math.min(1, Math.max(0, (t - ARR_MAYA_EXT_END) / Math.max(0.1, SW_JET_EXT_START - ARR_MAYA_EXT_END)));
  const jetCamPos: V3 = [0.18, 1.26 + Math.sin(t * 1.1) * 0.008, 0.06];
  const jetCamLook: V3 = [
    sampleKeys([[ARR_MAYA_EXT_END, -1.6], [S_JET_INTRO.start + 7.0, -2.2], [S_JET_LIFT.start + 1.5, -5.6], [SW_JET_EXT_START, -6.2]], t),
    sampleKeys([[ARR_MAYA_EXT_END, 1.14], [S_JET_LIFT.start + 1.5, 1.04], [S_JET_CLIMB.start + 3.0, 1.22], [FLAMEOUT_AT, 0.96], [SW_JET_EXT_START, 1.08]], t),
    sampleKeys([[ARR_MAYA_EXT_END, -1.05], [S_JET_LIFT.start + 1.5, -1.75], [FLAMEOUT_AT, -1.90], [SW_JET_EXT_START, -1.75]], t),
  ];
  const zeroGFloat = Math.min(1, 0.35 + jetU * 0.65);
  const wingFlex = t >= FLAMEOUT_AT ? Math.max(0.18, 0.95 - (t - FLAMEOUT_AT) * 0.16) : Math.min(0.95, 0.35 + jetU * 0.65);
  const climbProgress = Math.min(1, 0.15 + jetU * 0.85);
  const cloudDropM = 30 + jetU * 360;
  const flameoutAge = t >= FLAMEOUT_AT ? t - FLAMEOUT_AT : -1;

  // Thar Desert POV (Kabir!)
  const desDt = Math.max(0, t - SW_SAT_END);
  const desU = Math.min(1, desDt / Math.max(0.1, DEP_KABIR_SAT - SW_SAT_END));
  const liftM = desertLiftM(st);
  const kabirPovPos: V3 = [1.2 + Math.sin(desDt * 0.35) * 1.8, Math.max(13.8, liftM), 4.0 - desU * 8.0];
  const kabirPovLook: V3 = [
    sampleKeys([[SW_SAT_END, -2.0], [S_DESERT_1.start + 8, -14.0], [S_DESERT_2.start + 4, 4.0], [ACT3_DURATION, -3.0]], t),
    Math.max(11, liftM - 1.5) + sampleKeys([[SW_SAT_END, 0], [S_DESERT_1.start + 8, 4.5], [ACT3_DURATION, 2.0]], t),
    -32.0,
  ];
  const kabirFeet: V3 = [kabirPovPos[0], kabirPovPos[1] - 1.62, kabirPovPos[2]];

  let kabirCam = { pos: kabirPovPos, look: kabirPovLook, fov: 58, showBody3D: false, showPovHands: true, cloudVeil: 0 };
  if (inDesert && t < SW_ARRIVE_END) {
    kabirCam = gtaArriveCam(kabirPovPos, kabirPovLook, kabirFeet, (t - SW_SAT_END) / (SW_ARRIVE_END - SW_SAT_END));
  } else if (inDesert && t >= DEP_KABIR_START) {
    kabirCam = gtaDepartCam(kabirPovPos, kabirPovLook, kabirFeet, (t - DEP_KABIR_START) / (DEP_KABIR_SAT - DEP_KABIR_START));
  }

  // Smooth volumetric cloud veil bridging sky transitions
  let cloudVeil = inDesert ? kabirCam.cloudVeil : 0;
  if (inArrSat && t > ARR_MAYA_SAT_END - 0.18) cloudVeil = (t - (ARR_MAYA_SAT_END - 0.18)) / 0.18;
  if (inArrExt) {
    const enterC = Math.max(0, 1 - (t - ARR_MAYA_SAT_END) / 0.22);
    const windowPass = Math.max(0, (t - (ARR_MAYA_EXT_END - 0.16)) / 0.16) * 0.72;
    cloudVeil = Math.max(enterC, windowPass);
  }
  if (!inArrSat && !inArrExt && t < ARR_MAYA_EXT_END + 0.18) {
    cloudVeil = Math.max(cloudVeil, (1 - (t - ARR_MAYA_EXT_END) / 0.18) * 0.72);
  }
  if (inDepExt) {
    const windowOut = Math.max(0, 1 - (t - SW_JET_EXT_START) / 0.16) * 0.72;
    const exitC = Math.max(0, (t - (SW_SAT_START - 0.2)) / 0.2);
    cloudVeil = Math.max(windowOut, exitC);
  }
  if (inMidSat) {
    const enterC = Math.max(0, 1 - (t - SW_SAT_START) / 0.18);
    const exitC = Math.max(0, (t - (SW_SAT_END - 0.18)) / 0.18);
    cloudVeil = Math.max(enterC, exitC);
  }
  if (inEndSat) cloudVeil = Math.max(0, 1 - (t - DEP_KABIR_SAT) / 0.22);

  const cues: V009Cue[] = useMemo(
    () => [
      { at: 0.05, file: "sfx/earth_zoom.mp3", volume: 0.52, duration: 1.6 },
      { at: ARR_MAYA_EXT_END - 0.15, file: "sfx/v001_land_small.mp3", volume: 0.40, duration: 0.5 },
      { at: ARR_MAYA_EXT_END, file: "sfx/v009_jet_climb_flameout.mp3", volume: 0.42, duration: 14.0 },
      { at: S_JET_CLIMB.start, file: "sfx/v001_wind_high.mp3", volume: 0.38, duration: 10.0 },
      { at: FLAMEOUT_AT - 0.1, file: "sfx/v009_jet_climb_flameout.mp3", volume: 0.62, duration: 5.5 },
      // GTA V swoop Maya -> Kabir
      { at: SW_JET_EXT_START, file: "sfx/v001_jump_small.mp3", volume: 0.45, duration: 0.5 },
      { at: SW_SAT_START - 0.1, file: "sfx/earth_zoom.mp3", volume: 0.58, duration: 1.7 },
      { at: SW_ARRIVE_END - 0.2, file: "sfx/v001_land_small.mp3", volume: 0.42, duration: 0.6 },
      { at: SW_SAT_END + 0.3, file: "sfx/v001_wind_high.mp3", volume: 0.34, duration: 14.0 },
      { at: EVEREST_TAG_AT, file: "sfx/v005_colour_drain.mp3", volume: 0.48, duration: 3.2 },
      // GTA V departure Kabir -> Fred
      { at: DEP_KABIR_START, file: "sfx/v001_jump_small.mp3", volume: 0.48, duration: 0.5 },
      { at: DEP_KABIR_START + 0.45, file: "sfx/whoosh_up.mp3", volume: 0.62, duration: 1.1 },
    ],
    []
  );

  return (
    <AbsoluteFill style={{ background: "#071a3a" }}>
      <ThreeCanvas width={1920} height={1080} shadows dpr={1}>
        {inArrSat ? (
          // Starts at EXACT Act 2 last frame (u = 0, Arabian Sea 150 km, global clock) -> glides toward Flight AS-409!
          <GtaSatelliteGlide from="prince" to="maya" u={t / ARR_MAYA_SAT_END} t={ACT3_START + t} sky={atmosphereSkyAt(22.0)} />
        ) : inArrExt || inDepExt ? (
          // Exterior climbing Flight AS-409 jet -> camera dives straight into glowing emerald Window 14A (or pulls back out)!
          <>
            <AimedCamera makeDefault position={extCamPos} look={extCamLook} fov={56} near={0.15} far={2600} />
            <StratosphereSkyAndClouds t={t} climbProgress={inDepExt ? 0.92 : 0.28} cloudDropM={inDepExt ? 380 : 60} />
            <ambientLight intensity={0.8} color="#dcebff" />
            <directionalLight position={[-20, 30, 15]} intensity={2.2} color="#fff4dc" castShadow />
            <ExteriorAirliner t={t} flamedOut={inDepExt} />
            <PostFX ao={0} strength={0.3} />
          </>
        ) : inMidSat ? (
          // Continuous satellite glide north over Gujarat to Kabir in the Thar Desert!
          <GtaSatelliteGlide from="maya" to="kabir" u={(t - SW_SAT_START) / (SW_SAT_END - SW_SAT_START)} t={ACT3_START + t} sky={sky} />
        ) : inEndSat ? (
          // Pixel-locked 150 km Thar Desert satellite overview -> exact seam into Act 4 frame 0!
          <GtaSatelliteGlide from="kabir" to="fred" u={0} t={ACT3_START + t} sky={atmosphereSkyAt(40.0)} altOverride={GTA_SAT_ALT} />
        ) : !inDesert ? (
          <>
            <AimedCamera makeDefault position={jetCamPos} look={jetCamLook} fov={56} near={0.04} far={2400} />
            <StratosphereSkyAndClouds t={t} climbProgress={climbProgress} cloudDropM={cloudDropM} />
            <ambientLight intensity={0.78} color="#dcebff" />
            <directionalLight position={[-14, 18, -6]} intensity={2.1} color="#fff6e0" castShadow />
            <AirlinerCabinAndWing t={t} zeroGFloat={zeroGFloat} wingFlex={wingFlex} pitchRad={0.18 + jetU * 0.22} flameoutAge={flameoutAge} />
            <InteractivePovFred character="maya" camPos={jetCamPos} camLook={jetCamLook} pose="cabinSeat" t={t} watchHot={t >= FLAMEOUT_AT} />
            <PostFX ao={0.65} aoRadius={0.45} strength={0.28} />
          </>
        ) : (
          <>
            <AimedCamera makeDefault position={kabirCam.pos} look={kabirCam.look} fov={kabirCam.fov} near={0.1} far={2800} />
            {/* detail={false} removes ugly low flat white cloud bars; tone-mapped DynamicSkyDome renders authentic icy desert sky! */}
            <DesertBackdrop focus={[0, 12, -26]} storm={0.16 + desU * 0.24} detail={false} />
            <DynamicSkyDome sky={sky} at={kabirCam.pos} starOpacity={desU * 0.25} />
            <directionalLight position={[40, 60, 20]} intensity={0.75} color="#cde6ff" />
            <DesertZeroGProps t={t} liftM={liftM} />
            <CondensationMistFX center={kabirCam.pos} t={t} strength={0.24 + desU * 0.22} frost radius={34} />
            {/* Full 3D Kabir in terracotta desert kurta, sand trousers & aviator sunglasses revealed during GTA V arrive & depart! */}
            {kabirCam.showBody3D && (
              <BlockyCharacter3D character="kabir" position={kabirFeet} yaw={Math.PI} t={t} floating />
            )}
            {kabirCam.showPovHands && (
              <InteractivePovFred character="kabir" camPos={kabirCam.pos} camLook={kabirCam.look} pose="floatStreet" t={t} showFeet sodaCan watchHot={t >= EVEREST_TAG_AT} />
            )}
            <PostFX ao={0.8} aoRadius={0.9} strength={0.24} jitter={0.05} />
          </>
        )}
      </ThreeCanvas>

      <GtaCloudVeil strength={cloudVeil} t={t} />
      <GtaSwitchBanner active={t < ARR_MAYA_EXT_END} from="prince" to="maya" />
      <GtaSwitchBanner active={t >= SW_JET_EXT_START && t < SW_ARRIVE_END - 0.15} from="maya" to="kabir" />
      <GtaSwitchBanner active={t >= DEP_KABIR_START} from="kabir" to="fred" />

      <V009Hud t={t} snap={snapAct3} tags={HUD_TAGS} />
      <V009Voice lines={ACT3_SEQ.lines} />
      <V009MusicBed src="music/v005_bed_atom_flat.mp3" volume={0.055} />
      <V009Sfx cues={cues} lines={ACT3_SEQ.lines} />
    </AbsoluteFill>
  );
};
