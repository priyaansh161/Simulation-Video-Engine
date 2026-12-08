// AWKWARD SCALE 09 · PART 5 (EPIC GTA V Orbital Dive 18,500 km -> Mumbai + Global Snap-Back Swoops + Sunny Callback!):
//   - Starts at EXACT Act 4 last frame (18,500 km whole Earth orbit + 360 GPa core rings — 100% PIXEL-IDENTICAL SEAM!)
//     -> executes an EPIC 2.2-second GTA V orbital dive from space straight through the Indian coastline and Antilia
//     skyline down onto FRED hovering 54.5 m beside the 11-ton BEST bus -> enters Fred's POV!
//   - T=60.0 s GRAVITY RESTORED (9.81 m/s^2): 3.35 s drop at 118 km/h + Minecraft-grade vehicle impacts!
//   - Continuous GTA V sky-swoops across the global snap-back payoffs (NO cuts, NO black cards!):
//       Fred (Mumbai) -> Ruby (Western Ghats Waterfall Collapse, crimson jacket!)
//       -> Prince (Arabian Sea 250 m Ship Mega Splash, gold-navy jacket!)
//       -> Kabir (Thar Desert Dust Rings & Shockwave, terracotta kurta!)
//       -> Fred (Sunny Mumbai Street Callback: catches cricket ball & sips cutting chai!)
//   - Mandatory End Card ("Next: What If the Sun Kept Getting Bigger?") + 5-Second Channel Outro!
import React, { useMemo } from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../../three/AimedCamera";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { Outro, OUTRO_SECONDS } from "../../kit/Outro";
import { at } from "../../lib/voice";
import { C, FONT, glow } from "../../theme";
import { RainforestBackdrop } from "../../worlds/RainforestWorld";
import { DesertBackdrop } from "../../worlds/DesertWorld";
import { ArabianSeaBoats, OceanShipWorld } from "../../worlds/OceanShipWorld";
import { ReboundingOceanFX, ZeroGWaterfall } from "../../three/ZeroGFluidFX";
import { MinecraftImpactBurst } from "../../three/MinecraftImpactFX";
import { altAt, PlanetPullOut, pullOutCam } from "../../worlds/PlanetPullOut";
import { SunRig } from "../../kit/SunRig";
import type { V3 } from "../../physics/sim";
import {
  ACT5_SEQ,
  PULLOUT_ORBIT_ALT,
  VO_TRACKS,
  atmosphereSkyAt,
  linePlacement,
  mumbaiLiftM,
  seaEqAltAt,
  seaPressureAt,
  shotOf,
  type GravityHudSnapshot,
} from "./data";
import { ACT4_DURATION, ACT4_END_HEADING, ACT4_LOOK, EscapingAtmosphereHalo } from "./Act4";
import { MumbaiZeroGWorld, DynamicSkyDome } from "./MumbaiZeroGWorld";
import { RainforestOverlookProps } from "./Act2";
import { DesertZeroGProps } from "./Act3";
import { InteractivePovFred, type V009FredPose } from "./FredPov";
import { BlockyCharacter3D, type CastKey } from "./Characters";
import {
  GtaCloudVeil,
  GtaSatelliteGlide,
  GtaSwitchBanner,
  gtaArriveCam,
  gtaDepartCam,
} from "./GtaSwitch";
import { V009Hud, type HudTagDef } from "./Hud";
import { V009MusicBed, V009Sfx, V009Voice, type V009Cue } from "./VoiceTrack";

export const ACT5_BODY_DUR = ACT5_SEQ.duration;
export const ACT5_DURATION = ACT5_BODY_DUR + OUTRO_SECONDS;

const S_COUNT    = shotOf(ACT5_SEQ.shots, "countdown");
const S_BILL     = shotOf(ACT5_SEQ.shots, "global_bill");
const S_GHATS    = shotOf(ACT5_SEQ.shots, "ghats_crash");
const S_SHIP     = shotOf(ACT5_SEQ.shots, "ship_crash");
const S_DESERT   = shotOf(ACT5_SEQ.shots, "desert_crash");
const S_CALLBACK = shotOf(ACT5_SEQ.shots, "sunny_callback");
const S_TAGLINE  = shotOf(ACT5_SEQ.shots, "tagline");

const L40 = linePlacement(ACT5_SEQ.lines, "L040");
const L41 = linePlacement(ACT5_SEQ.lines, "L041");
const L42 = linePlacement(ACT5_SEQ.lines, "L042");
const L45 = linePlacement(ACT5_SEQ.lines, "L045");

const SNAP_AT = L41.start + at(VO_TRACKS.L041, "snaps") - 0.1;
const SHIP_SPLASH_AT = L45.start + at(VO_TRACKS.L045, "slamming");
const DESERT_HIT_AT = S_DESERT.start + 2.4;

// ---- GTA V ORBITAL DIVE & GLOBAL SNAP-BACK SWOOP WINDOWS ----
// 0.00 -> 1.35 s: EPIC Orbital dive from 18,500 km -> 320 m Mumbai skyline!
// 1.35 -> 2.35 s: GTA V plunge onto full 3D Fred hovering 54.5 m beside the BEST bus -> enters Fred's POV!
const ORB_DIVE_SAT_END = 1.35;
const ORB_DIVE_END     = 2.35;

// Snappy 1.8 s GTA V swoop helper for global snap-back transitions centered at `swAt`:
// [swAt - 0.85 .. swAt - 0.25]: pull out of outgoing character (revealing 3D body!)
// [swAt - 0.25 .. swAt + 0.25]: fast 150 km India satellite glide
// [swAt + 0.25 .. swAt + 0.95]: plunge straight onto incoming character (revealing 3D body!) -> enter POV!
const SW_GHATS = S_GHATS.start;
const SW_SHIP  = S_SHIP.start;
const SW_DES   = S_DESERT.start;
const SW_CB    = S_CALLBACK.start;

const ORB_DIVE_KEYS: [number, number][] = [
  [0, PULLOUT_ORBIT_ALT],
  [0.55, 850_000],
  [1.05, 18_000],
  [ORB_DIVE_SAT_END, 520],
];

function simTAt(t: number): number {
  if (t >= SW_CB + 0.25) return -2.0;
  if (t < SNAP_AT) {
    const u = t / Math.max(0.1, SNAP_AT);
    return 56.0 + u * 4.0;
  }
  return 60.0 + (t - SNAP_AT) * 0.35;
}

function snapAct5(t: number): GravityHudSnapshot {
  const st = simTAt(t);
  // Pixel-identical HUD lock to Act 4 last frame at t = 0 before Orbital Dive HUD kicks in!
  if (t < 0.05) {
    return {
      simT: 56.0,
      gravity: 0.0,
      feedLabel: "ORBITAL VIEW · INDIA / EARTH",
      pressureKpa: seaPressureAt(56.0),
      eqAltM: seaEqAltAt(56.0),
      liftM: mumbaiLiftM(56.0),
      extraLabel: "CORE PRESSURE (LOCKED)",
      extraVal: "360",
      extraUnit: "GPa",
      extraSub: "3.55M ATM · WOULD FRACTURE IN 15 S",
      extraHot: true,
    };
  }
  if (t >= SW_CB + 0.25) {
    return {
      simT: -2.0,
      gravity: 9.81,
      feedLabel: "FRED · MUMBAI STREET · 19.08°N",
      badge: "NORMAL GRAVITY · 9.81 m/s²",
      pressureKpa: 101.3,
      eqAltM: 0,
      liftM: 0,
      extraLabel: "STREET AIR TEMP",
      extraVal: "28.0",
      extraUnit: "°C",
      extraSub: "CHAI SAFE · BALL CAUGHT",
    };
  }
  const snapped = t >= SNAP_AT;
  const inGhats = t >= SW_GHATS + 0.25 && t < SW_SHIP - 0.25;
  const inShip = t >= SW_SHIP + 0.25 && t < SW_DES - 0.25;
  const inDesert = t >= SW_DES + 0.25 && t < SW_CB - 0.25;

  const press = snapped ? Math.min(101.3, 18.9 + (t - SNAP_AT) * 3.8) : seaPressureAt(st);
  const eqAlt = snapped ? Math.max(0, 14154 - (t - SNAP_AT) * 520) : seaEqAltAt(st);

  let feed = "FRED · MUMBAI · 54.5 M ALTITUDE";
  if (t < ORB_DIVE_SAT_END) feed = "ORBITAL DIVE · EARTH → FRED";
  else if (inGhats) feed = "RUBY · WESTERN GHATS CANYON";
  else if (inShip) feed = "PRINCE · ARABIAN SEA · MV SCALE";
  else if (inDesert) feed = "KABIR · THAR DESERT HIGHWAY";

  let extraLabel = "DROP IMPACT SPEED";
  let extraVal = snapped ? "118" : "0";
  let extraUnit = "km/h";
  let extraSub = snapped ? "3.35 S FALL · INFRASTRUCTURE ONLY" : "SUSPENDED AT 54.5 M";

  if (inShip) {
    extraLabel = "SPLASH ENERGY";
    extraVal = t >= SHIP_SPLASH_AT ? "58.6" : "252";
    extraUnit = t >= SHIP_SPLASH_AT ? "TONS TNT" : "km/h";
    extraSub = t >= SHIP_SPLASH_AT ? "245 GJ · 100,000-TON SHIP" : "7.14 S DROP FROM 250 M";
  } else if (inGhats) {
    extraLabel = "WATERFALL COLLAPSE";
    extraVal = "270";
    extraUnit = "m";
    extraSub = "SUSPENDED HORIZONTAL RIVER";
  } else if (inDesert) {
    extraLabel = "ATMOSPHERE RETURN";
    extraVal = "SHOCKWAVE";
    extraUnit = "";
    extraSub = "COMPRESSION DOWNDRAFT";
  }

  return {
    simT: st,
    gravity: snapped ? 9.81 : 0.0,
    feedLabel: feed,
    badge: snapped ? "GRAVITY RESTORED · 9.81 m/s²" : t >= S_COUNT.start ? "COUNTDOWN TO IMPACT" : undefined,
    pressureKpa: press,
    eqAltM: eqAlt,
    liftM: snapped ? 0 : 54.5,
    extraLabel,
    extraVal,
    extraUnit,
    extraSub,
    extraHot: snapped,
  };
}

const HUD_TAGS: HudTagDef[] = [
  { id: "t_snap", text: "GRAVITY RESTORED: 9.81 m/s²", sub: "118 KM/H FREEFALL · 5.9 MJ BUS IMPACT", at: SNAP_AT, until: S_BILL.start - 0.2, tone: "danger" },
  { id: "t_ship_tnt", text: "58.6 TONS TNT SPLASH ENERGY", sub: "252 KM/H IMPACT · PUBLIC INFRASTRUCTURE ONLY", at: SHIP_SPLASH_AT, until: SW_DES - 0.8, tone: "danger" },
  { id: "t_shock", text: "GLOBAL COMPRESSION SHOCKWAVE", sub: "EXPANDED ATMOSPHERE CRASHES BACK", at: DESERT_HIT_AT, until: SW_CB - 0.8, tone: "pink" },
];

export const V009Act5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const st = simTAt(t);
  const inOutro = t >= ACT5_BODY_DUR;

  // Satellite glide checks across global snap-back transitions
  let activeSat: { from: CastKey; to: CastKey; u: number } | null = null;
  if (!inOutro && Math.abs(t - SW_GHATS) <= 0.25) activeSat = { from: "fred", to: "ruby", u: (t - (SW_GHATS - 0.25)) / 0.5 };
  else if (!inOutro && Math.abs(t - SW_SHIP) <= 0.25) activeSat = { from: "ruby", to: "prince", u: (t - (SW_SHIP - 0.25)) / 0.5 };
  else if (!inOutro && Math.abs(t - SW_DES) <= 0.25) activeSat = { from: "prince", to: "kabir", u: (t - (SW_DES - 0.25)) / 0.5 };
  else if (!inOutro && Math.abs(t - SW_CB) <= 0.25) activeSat = { from: "kabir", to: "fred", u: (t - (SW_CB - 0.25)) / 0.5 };

  const inOrbDive = !inOutro && t < ORB_DIVE_SAT_END;
  const inMumbaiSnap = !inOutro && !inOrbDive && !activeSat && t < SW_GHATS - 0.25;
  const inGhats = !inOutro && !activeSat && t > SW_GHATS + 0.25 && t < SW_SHIP - 0.25;
  const inShip = !inOutro && !activeSat && t > SW_SHIP + 0.25 && t < SW_DES - 0.25;
  const inDesert = !inOutro && !activeSat && t > SW_DES + 0.25 && t < SW_CB - 0.25;
  const inCallback = !inOutro && !activeSat && t > SW_CB + 0.25;

  // 0. Orbital Dive camera (starts at EXACT Act 4 end: 18,500 km, ACT4_END_HEADING, ACT4_LOOK!)
  const orbAlt = altAt(t, ORB_DIVE_KEYS);
  const orbCam = pullOutCam(orbAlt, { heading: ACT4_END_HEADING, elevLow: 0.22, elevHigh: 1.38, look: ACT4_LOOK, fov: 56 });

  // 1. Mumbai Hover -> Drop -> Landing (Fred!)
  const snapAge = t >= SNAP_AT ? t - SNAP_AT : -1;
  const tFallFred = Math.sqrt((2 * 52.8) / 9.81);
  const fredY =
    snapAge < 0
      ? 54.5 + Math.sin(t * 0.7) * 0.45
      : snapAge < tFallFred
      ? 54.5 - 0.5 * 9.81 * snapAge * snapAge
      : 1.68 + Math.max(0, 2.2 * (snapAge - tFallFred) - 0.5 * 9.81 * (snapAge - tFallFred) ** 2);
  const landingShake = snapAge >= tFallFred && snapAge < tFallFred + 1.2 ? Math.sin(t * 48) * 0.35 * (1 - (snapAge - tFallFred) / 1.2) : 0;

  const mumBasePos: V3 = inCallback
    ? [-4.8 + Math.sin(t * 0.4) * 0.14, 1.68, 0.85]
    : [-2.5 + landingShake, Math.max(1.68, fredY), -2.5 + (snapAge >= tFallFred ? 1.5 : 0)];
  const mumBaseLook: V3 = inCallback
    ? [4.5, 3.2 + Math.sin(t * 0.3) * 0.25, 22.0]
    : [14.0 + landingShake * 0.6, snapAge < 0 ? 54.0 : snapAge < tFallFred ? Math.max(2.2, fredY - 6.0) : 4.2, 24.0];
  const fredFeet: V3 = [mumBasePos[0], mumBasePos[1] - 1.62, mumBasePos[2]];

  let mumCam = { pos: mumBasePos, look: mumBaseLook, fov: inCallback ? 55 : 58, showBody3D: false, showPovHands: true, cloudVeil: 0 };
  if (inMumbaiSnap && t < ORB_DIVE_END) {
    mumCam = gtaArriveCam(mumBasePos, mumBaseLook, fredFeet, (t - ORB_DIVE_SAT_END) / (ORB_DIVE_END - ORB_DIVE_SAT_END));
  } else if (inMumbaiSnap && t > SW_GHATS - 0.85) {
    mumCam = gtaDepartCam(mumBasePos, mumBaseLook, fredFeet, (t - (SW_GHATS - 0.85)) / 0.60);
  } else if (inCallback && t < SW_CB + 0.95) {
    mumCam = gtaArriveCam(mumBasePos, mumBaseLook, fredFeet, (t - (SW_CB + 0.25)) / 0.70);
  }

  const mumPose: V009FredPose = inCallback
    ? "chaiAndBall"
    : snapAge >= 0 && snapAge < tFallFred + 0.9
    ? "brace"
    : "floatStreet";

  // 2. Western Ghats Waterfall Collapse (Ruby!)
  const ghatsSnapAge = Math.max(0, t - (SW_GHATS + 0.25));
  const rubyBasePos: V3 = [24.0 + Math.sin(t * 0.6) * 0.8, 22.0, 2.0];
  const rubyBaseLook: V3 = [0, 24 - Math.min(16, ghatsSnapAge * 4.5), -14];
  const rubyFeet: V3 = [rubyBasePos[0], rubyBasePos[1] - 1.62, rubyBasePos[2]];
  let rubyCam = { pos: rubyBasePos, look: rubyBaseLook, fov: 58, showBody3D: false, showPovHands: true, cloudVeil: 0 };
  if (inGhats && t < SW_GHATS + 0.95) {
    rubyCam = gtaArriveCam(rubyBasePos, rubyBaseLook, rubyFeet, (t - (SW_GHATS + 0.25)) / 0.70);
  } else if (inGhats && t > SW_SHIP - 0.85) {
    rubyCam = gtaDepartCam(rubyBasePos, rubyBaseLook, rubyFeet, (t - (SW_SHIP - 0.85)) / 0.60);
  }

  // 3. Arabian Sea Container Ship 250 m Plunge -> Mega Splash (Prince!)
  const shipDropDur = Math.max(0.5, SHIP_SPLASH_AT - (SW_SHIP + 0.25));
  const shipDropU = Math.min(1, Math.max(0, (t - (SW_SHIP + 0.25)) / shipDropDur));
  const shipY = t < SHIP_SPLASH_AT ? 240 * (1 - shipDropU * shipDropU) : Math.max(-2, 4 * Math.sin((t - SHIP_SPLASH_AT) * 2.5) * Math.exp(-(t - SHIP_SPLASH_AT) * 0.9));
  const shipSplashAge = t >= SHIP_SPLASH_AT ? t - SHIP_SPLASH_AT : -1;
  const shipShake = shipSplashAge >= 0 && shipSplashAge < 1.4 ? Math.sin(t * 42) * 0.8 * (1 - shipSplashAge / 1.4) : 0;
  const shipBasePos: V3 = [-135 + shipShake, Math.max(68, shipY + 62), 95];
  const shipBaseLook: V3 = [0, Math.max(18, shipY + 12), -30];
  const princeFeet: V3 = [-14.8, shipY + 24.83, 13.0];
  let shipCam = { pos: shipBasePos, look: shipBaseLook, fov: 56, showBody3D: true, showPovHands: false, cloudVeil: 0 };
  if (inShip && t < SW_SHIP + 0.85) {
    shipCam = gtaArriveCam(shipBasePos, shipBaseLook, [-135, Math.max(68, shipY + 62) - 1.62, 95], (t - (SW_SHIP + 0.25)) / 0.60);
  } else if (inShip && t > SW_DES - 0.85) {
    shipCam = gtaDepartCam(shipBasePos, shipBaseLook, [-135, Math.max(68, shipY + 62) - 1.62, 95], (t - (SW_DES - 0.85)) / 0.60);
  }

  // 4. Thar Desert Snap-Back Impacts (Kabir!)
  const desSnapAge = Math.max(0, t - (SW_DES + 0.25));
  const kabirBasePos: V3 = [1.5, Math.max(2.2, 22 - 0.5 * 9.81 * Math.min(2.0, desSnapAge) ** 2), 6.5];
  const kabirBaseLook: V3 = [-2.0, 5.5, -26.0];
  const kabirFeet: V3 = [kabirBasePos[0], kabirBasePos[1] - 1.62, kabirBasePos[2]];
  let kabirCam = { pos: kabirBasePos, look: kabirBaseLook, fov: 58, showBody3D: false, showPovHands: true, cloudVeil: 0 };
  if (inDesert && t < SW_DES + 0.95) {
    kabirCam = gtaArriveCam(kabirBasePos, kabirBaseLook, kabirFeet, (t - (SW_DES + 0.25)) / 0.70);
  } else if (inDesert && t > SW_CB - 0.85) {
    kabirCam = gtaDepartCam(kabirBasePos, kabirBaseLook, kabirFeet, (t - (SW_CB - 0.85)) / 0.60);
  }

  // Smooth volumetric cloud veil across all orbital/satellite cloud punches
  let cloudVeil = inMumbaiSnap || inCallback ? mumCam.cloudVeil : inGhats ? rubyCam.cloudVeil : inShip ? shipCam.cloudVeil : inDesert ? kabirCam.cloudVeil : 0;
  if (inOrbDive && t > ORB_DIVE_SAT_END - 0.18) cloudVeil = (t - (ORB_DIVE_SAT_END - 0.18)) / 0.18;
  if (activeSat) {
    const edgeIn = Math.max(0, 1 - activeSat.u / 0.28);
    const edgeOut = Math.max(0, (activeSat.u - 0.72) / 0.28);
    cloudVeil = Math.max(edgeIn, edgeOut);
  }

  const cues: V009Cue[] = useMemo(
    () => [
      // Epic Orbital GTA V dive whoosh!
      { at: 0.05, file: "sfx/earth_zoom.mp3", volume: 0.62, duration: 2.2 },
      { at: ORB_DIVE_END - 0.2, file: "sfx/v001_land_small.mp3", volume: 0.45, duration: 0.6 },
      { at: ORB_DIVE_END, file: "sfx/v001_wind_high.mp3", volume: 0.38, duration: 14.0 },
      { at: L40.start, file: "sfx/counter_tick.mp3", volume: 0.52, duration: 3.1 },
      { at: SNAP_AT - 0.05, file: "sfx/v009_gravity_snap_impact.mp3", volume: 0.72, duration: 6.0 },
      { at: SNAP_AT + 0.3, file: "sfx/v005_fall_wind.mp3", volume: 0.55, duration: 3.3 },
      { at: L42.end - 0.5, file: "sfx/v001_land_huge.mp3", volume: 0.70, duration: 3.2 },
      { at: L42.end + 0.8, file: "sfx/sonic_boom.mp3", volume: 0.52, duration: 2.8 },
      // GTA V swoops across global snap-back payoffs
      { at: SW_GHATS - 0.75, file: "sfx/whoosh_up.mp3", volume: 0.52, duration: 1.5 },
      { at: SW_GHATS + 0.35, file: "sfx/v009_waterfall_roar.mp3", volume: 0.60, duration: 7.5 },
      { at: SW_SHIP - 0.75, file: "sfx/whoosh_up.mp3", volume: 0.52, duration: 1.5 },
      { at: SHIP_SPLASH_AT - 0.15, file: "sfx/v009_ship_mega_splash.mp3", volume: 0.75, duration: 6.0 },
      { at: SW_DES - 0.75, file: "sfx/whoosh_up.mp3", volume: 0.52, duration: 1.5 },
      { at: DESERT_HIT_AT, file: "sfx/v001_land_huge.mp3", volume: 0.62, duration: 3.5 },
      { at: DESERT_HIT_AT + 1.0, file: "sfx/wind_rush.mp3", volume: 0.54, duration: 6.0 },
      { at: SW_CB - 0.75, file: "sfx/earth_zoom.mp3", volume: 0.52, duration: 1.5 },
      { at: SW_CB + 0.4, file: "sfx/v005_mumbai_street.mp3", volume: 0.25, duration: 15.0 },
      { at: SW_CB + 3.4, file: "sfx/v009_cricket_bounce.mp3", volume: 0.45, duration: 1.4 },
    ],
    []
  );

  if (inOutro) {
    return (
      <AbsoluteFill>
        <Sequence from={Math.round(ACT5_BODY_DUR * fps)} durationInFrames={Math.ceil(OUTRO_SECONDS * fps)}>
          <Outro line="NEXT: WHAT IF THE SUN KEPT GETTING BIGGER?" stingVolume={0.48} />
        </Sequence>
      </AbsoluteFill>
    );
  }

  const showUpNextCard = t >= S_TAGLINE.start + 1.2;

  return (
    <AbsoluteFill style={{ background: "#040814" }}>
      <ThreeCanvas width={1920} height={1080} shadows dpr={1}>
        {inOrbDive ? (
          // Starts PIXEL-IDENTICAL to Act 4 last frame (18,500 km whole Earth + 360 GPa rings) -> dives into Mumbai!
          <>
            <AimedCamera makeDefault position={orbCam.pos} look={orbCam.look} fov={orbCam.fov} near={orbCam.near} far={orbCam.far} />
            <FrameKick />
            <PlanetPullOut alt={orbAlt} cam={orbCam.pos} far={orbCam.far} vt={ACT4_DURATION + t} sky={atmosphereSkyAt(56)} lights inner={310} sink={320} sprawl />
            {orbAlt < 4_500 && (
              <MumbaiZeroGWorld t={t} camPos={orbCam.pos} sky={atmosphereSkyAt(56)} zeroGLift={54.5} showSkyDome={false} showTrain={false} />
            )}
            <EscapingAtmosphereHalo t={ACT4_DURATION + t} alt={orbAlt} showTangent={false} showCorePulse={orbAlt > 4_000_000} />
            <PostFX ao={orbAlt < 600 ? 0.75 : 0} aoRadius={Math.max(0.8, orbAlt * 0.015)} strength={0.28} />
          </>
        ) : activeSat ? (
          <GtaSatelliteGlide from={activeSat.from} to={activeSat.to} u={activeSat.u} t={t} sky={atmosphereSkyAt(activeSat.to === "fred" && t > SW_CB - 1 ? 0 : 62)} />
        ) : inMumbaiSnap || inCallback ? (
          <>
            <AimedCamera makeDefault position={mumCam.pos} look={mumCam.look} fov={mumCam.fov} near={0.08} far={2800} />
            <MumbaiZeroGWorld
              t={t}
              camPos={mumCam.pos}
              sky={inCallback ? atmosphereSkyAt(0) : atmosphereSkyAt(st)}
              zeroGLift={inCallback ? 0 : 54.5}
              snapAge={inCallback ? -1 : snapAge}
              mistStrength={inCallback ? 0 : Math.max(0.12, 0.45 - Math.max(0, snapAge) * 0.06)}
              frost={!inCallback && snapAge < 3}
              starOpacity={!inCallback && snapAge < 2 ? 0.45 : 0}
            />
            {mumCam.showBody3D && (
              <BlockyCharacter3D character="fred" position={fredFeet} yaw={0.45} t={t} floating={!inCallback && snapAge < tFallFred} />
            )}
            {mumCam.showPovHands && (
              <InteractivePovFred
                character="fred"
                camPos={mumCam.pos}
                camLook={mumCam.look}
                pose={mumPose}
                t={t}
                zeroGAge={-1}
                ballBouncePhase={inCallback ? (t * 0.65) % 1 : 0}
                showFeet={!inCallback && mumPose === "floatStreet"}
                watchHot={!inCallback}
                tremor={!inCallback && snapAge >= 0 && snapAge < tFallFred + 1.0 ? 0.9 : 0}
              />
            )}
            <PostFX ao={0.8} aoRadius={0.8} strength={0.25} jitter={0.05} />
          </>
        ) : inGhats ? (
          <>
            <AimedCamera makeDefault position={rubyCam.pos} look={rubyCam.look} fov={rubyCam.fov} near={0.1} far={2400} />
            <RainforestBackdrop focus={[0, 10, -16]} storm={0.12} detail={false} />
            <DynamicSkyDome sky={atmosphereSkyAt(62)} at={rubyCam.pos} />
            <RainforestOverlookProps t={t} liftM={Math.max(0, 10 - 0.5 * 9.81 * ghatsSnapAge * ghatsSnapAge)} />
            <ZeroGWaterfall position={[0, 0, -28]} t={t} zeroGAge={60} snapAge={ghatsSnapAge} />
            {rubyCam.showBody3D && (
              <BlockyCharacter3D character="ruby" position={rubyFeet} yaw={-2.25} t={t} bracing />
            )}
            {rubyCam.showPovHands && (
              <InteractivePovFred character="ruby" camPos={rubyCam.pos} camLook={rubyCam.look} pose="brace" t={t} watchHot />
            )}
            <PostFX ao={0.8} aoRadius={0.8} strength={0.25} jitter={0.05} />
          </>
        ) : inShip ? (
          <>
            <AimedCamera makeDefault position={shipCam.pos} look={shipCam.look} fov={shipCam.fov} near={0.2} far={4500} />
            <DynamicSkyDome sky={atmosphereSkyAt(62)} at={shipCam.pos} />
            <fog attach="fog" args={[atmosphereSkyAt(62).fog, 260, 2800]} />
            <hemisphereLight args={["#b0d6f2", "#1a4d6e", 1.15]} />
            <SunRig target={[0, 15, -30]} intensity={2.1} color="#fff4dc" />
            <ReboundingOceanFX t={t} reboundProgress={shipSplashAge >= 0 ? 0.1 : 0.72} shipY={shipY} splashAge={shipSplashAge} />
            <ArabianSeaBoats t={t} baseY={110} zeroGAge={60} snapAge={Math.max(0, t - (SW_SHIP + 0.25))} />
            <OceanShipWorld position={[0, shipY, 0]} rotation={[0.06, 0, -0.04]} zeroGAge={60} snapAge={Math.max(0, t - (SW_SHIP + 0.25))} />
            {/* Visible 3D Prince in gold-navy marine jacket gripping bridge wing as ship slams down! */}
            <BlockyCharacter3D character="prince" position={princeFeet} yaw={Math.PI} t={t} bracing scale={1.8} />
            <PostFX ao={0.6} aoRadius={1.4} strength={0.3} />
          </>
        ) : (
          <>
            <AimedCamera makeDefault position={kabirCam.pos} look={kabirCam.look} fov={kabirCam.fov} near={0.1} far={2800} />
            <DesertBackdrop focus={[0, 8, -26]} storm={0.26} detail={false} />
            <DynamicSkyDome sky={atmosphereSkyAt(62)} at={kabirCam.pos} />
            <DesertZeroGProps t={t} liftM={34} snapAge={desSnapAge} />
            {[
              { id: "desImp1", at: 2.1, pos: [-3.5, 0.2, -12] as V3, scale: 2.2 },
              { id: "desImp2", at: 2.35, pos: [4.5, 0.2, -28] as V3, scale: 2.5 },
              { id: "desImp3", at: 2.55, pos: [-9.5, 0.2, -16] as V3, scale: 2.0 },
              { id: "desImp4", at: 2.75, pos: [9.8, 0.2, -24] as V3, scale: 2.4 },
            ].map((sp) => (
              <MinecraftImpactBurst key={sp.id} spec={{ ...sp, palette: "desert" }} t={desSnapAge} floorY={0.1} />
            ))}
            {kabirCam.showBody3D && (
              <BlockyCharacter3D character="kabir" position={kabirFeet} yaw={Math.PI} t={t} bracing />
            )}
            {kabirCam.showPovHands && (
              <InteractivePovFred character="kabir" camPos={kabirCam.pos} camLook={kabirCam.look} pose="brace" t={t} watchHot />
            )}
            <PostFX ao={0.8} aoRadius={0.9} strength={0.25} jitter={0.05} />
          </>
        )}
      </ThreeCanvas>

      <GtaCloudVeil strength={cloudVeil} t={t} />
      <GtaSwitchBanner active={t >= 0.08 && t < ORB_DIVE_END} from="fred" to="fred" customRoute="ORBIT → FRED" />
      <GtaSwitchBanner active={Math.abs(t - SW_GHATS) <= 0.9} from="fred" to="ruby" />
      <GtaSwitchBanner active={Math.abs(t - SW_SHIP) <= 0.9} from="ruby" to="prince" />
      <GtaSwitchBanner active={Math.abs(t - SW_DES) <= 0.9} from="prince" to="kabir" />
      <GtaSwitchBanner active={Math.abs(t - SW_CB) <= 0.9} from="kabir" to="fred" />

      {showUpNextCard && (
        <div
          style={{
            position: "absolute",
            right: 52,
            bottom: 176,
            padding: "16px 26px",
            borderRadius: 14,
            background: "rgba(7, 22, 48, 0.82)",
            border: `2px solid ${C.cyan}88`,
            boxShadow: glow(C.cyan, 0.6),
            backdropFilter: "blur(6px)",
            pointerEvents: "none",
          }}
        >
          <div style={{ fontFamily: FONT.mono, fontSize: 13, letterSpacing: 2.5, color: C.pink, marginBottom: 4 }}>
            UP NEXT ON AWKWARD SCALE
          </div>
          <div style={{ fontFamily: FONT.title, fontSize: 22, letterSpacing: 1, color: C.text }}>
            What If the Sun Kept Getting Bigger?
          </div>
        </div>
      )}

      <V009Hud t={t} snap={snapAct5} tags={HUD_TAGS} opacity={inCallback && t > S_TAGLINE.start + 3.5 ? 0 : 1} />
      <V009Voice lines={ACT5_SEQ.lines} />
      <V009MusicBed src="music/v005_bed_end_flat.mp3" volume={0.055} fadeOutAt={ACT5_BODY_DUR} />
      <V009Sfx cues={cues} lines={ACT5_SEQ.lines} />
    </AbsoluteFill>
  );
};
