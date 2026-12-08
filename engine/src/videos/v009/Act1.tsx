// AWKWARD SCALE 09 · PART 1 (GTA V Zero-Cut Character-Switch Edition!):
//   - Hook (L001-L003): Fred floating 54.5 m above Mumbai beside the 11-ton BEST bus & Antilia -> snappy GTA V sky-swoop
//     to Prince (yellow-navy marine jacket on airborne MV SCALE) -> sky-swoop to Maya (emerald sweater on Flight AS-409)
//     -> swoop back to Fred as gravity slams on -> luminous rewind to sunny afternoon!
//   - Setup (L004-L007): Sunny Mumbai street by Raju Cutting Chai; Fred bounces a cricket ball & holds cutting chai.
//   - Slow-Mo 0.25x (L008-L010 + 3.6 s Silent Spectacle Pause #1): Rising cricket ball + wobbling chai spheres + finger poke!
//   - Real-Time Lift-Off (L011-L016): Fred's sneakers lift off; autos/bus rise while lamps/buildings stay anchored; dew-point mist!
//   - GTA V Departure Swoop (last 1.65 s): Camera pulls smoothly BACK & UP out of Fred's eyes — revealing full 3D blocky Fred
//     in his sky-blue polo, denim jeans & cap floating above Mumbai — punches through soft cloud wisps, and locks pixel-exact
//     onto the 150 km India satellite map above Mumbai (exact Act 1 -> Act 2 seam!).
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../../three/AimedCamera";
import { PostFX } from "../../three/PostFX";
import { at } from "../../lib/voice";
import type { V3 } from "../../physics/sim";
import { ArabianSeaBoats, ContainerShip } from "../../worlds/OceanShipWorld";
import { ReboundingOceanFX } from "../../three/ZeroGFluidFX";
import { AirlinerCabinAndWing, StratosphereSkyAndClouds } from "../../worlds/AirlinerWorld";
import {
  ACT1_SEQ,
  VO_TRACKS,
  atmosphereSkyAt,
  dryTempAt,
  linePlacement,
  mumbaiLiftM,
  sampleKeys,
  satelliteSeamSnap,
  seaEqAltAt,
  seaPressureAt,
  shotOf,
  type GravityHudSnapshot,
} from "./data";
import { MumbaiZeroGWorld, DynamicSkyDome } from "./MumbaiZeroGWorld";
import { InteractivePovFred, type V009FredPose } from "./FredPov";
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

export const ACT1_DURATION = ACT1_SEQ.duration;

const S_HOOK_GLOBAL = shotOf(ACT1_SEQ.shots, "hook_global");
const S_HOOK_SNAP   = shotOf(ACT1_SEQ.shots, "hook_snap");
const S_REWIND      = shotOf(ACT1_SEQ.shots, "rewind");
const S_TAPRI       = shotOf(ACT1_SEQ.shots, "tapri_intro");
const S_CORE        = shotOf(ACT1_SEQ.shots, "core_rule");
const S_ZERO        = shotOf(ACT1_SEQ.shots, "zero_trigger");
const S_BALL        = shotOf(ACT1_SEQ.shots, "slowmo_ball");
const S_CHAI        = shotOf(ACT1_SEQ.shots, "slowmo_chai");
const S_SNEAKERS    = shotOf(ACT1_SEQ.shots, "sneakers_up");
const S_SPIN        = shotOf(ACT1_SEQ.shots, "spin_myth");
const S_ANCHORED    = shotOf(ACT1_SEQ.shots, "anchored");
const S_AIR         = shotOf(ACT1_SEQ.shots, "air_expand");

const L02 = linePlacement(ACT1_SEQ.lines, "L002");
const L03 = linePlacement(ACT1_SEQ.lines, "L003");
const L08 = linePlacement(ACT1_SEQ.lines, "L008");
const L10 = linePlacement(ACT1_SEQ.lines, "L010");
const L16 = linePlacement(ACT1_SEQ.lines, "L016");

const HOOK_JET_AT = L02.start + at(VO_TRACKS.L002, "clouds") - 0.25;
const HOOK_SNAP_AT = L03.start + at(VO_TRACKS.L003, "gravity");
const ZERO_AT = L08.start + 0.12;
const POKE_AT = L10.start + at(VO_TRACKS.L010, "poke") + 0.15;
const MIST_AT = L16.start + at(VO_TRACKS.L016, "mist") - 1.2;

// GTA V Departure Swoop out of Fred's body at the end of Act 1 -> locks pixel-exact on 150 km India satellite map!
const DEPART_START = ACT1_DURATION - 1.55;
const DEPART_SAT_AT = ACT1_DURATION - 0.28; // last 0.28 s settles cleanly onto 150 km Mumbai satellite view!

function simTAt(t: number): number {
  if (t < S_REWIND.start) {
    if (t < HOOK_SNAP_AT) return 57.0 + (t / Math.max(0.1, HOOK_SNAP_AT)) * 3.0;
    return 60.0 + (t - HOOK_SNAP_AT);
  }
  if (t < ZERO_AT) {
    const u = (t - S_REWIND.start) / Math.max(0.1, ZERO_AT - S_REWIND.start);
    return -5.0 + u * 5.0;
  }
  if (t < S_SNEAKERS.start) {
    const u = (t - ZERO_AT) / Math.max(0.1, S_SNEAKERS.start - ZERO_AT);
    return u * 2.0;
  }
  const u = (t - S_SNEAKERS.start) / Math.max(0.1, ACT1_DURATION - S_SNEAKERS.start);
  return 2.0 + u * 6.0;
}

function snapAct1(t: number): GravityHudSnapshot {
  const st = simTAt(t);
  if (t >= DEPART_SAT_AT) {
    return satelliteSeamSnap(st, "SWITCHING · FRED → RUBY", "MUMBAI → WESTERN GHATS", 5.5);
  }
  const isHook = t < S_REWIND.start;
  const isSlowMo = t >= ZERO_AT && t < S_SNEAKERS.start;
  const isHookShip = t >= S_HOOK_GLOBAL.start && t < HOOK_JET_AT;
  const isHookJet = t >= HOOK_JET_AT && t < S_HOOK_SNAP.start;

  const grav = st >= 0 && st < 60 ? 0.0 : 9.81;
  const press = st <= 0 ? 101.3 : st >= 60 ? 18.9 : seaPressureAt(st);
  const eqAlt = st <= 0 ? 0 : st >= 60 ? 14154 : seaEqAltAt(st);
  const lift = st <= 0 ? 0 : isHook ? 54.5 : Math.max(mumbaiLiftM(st), st > 2 ? (st - 2) * 0.92 : 0);
  const temp = st <= 0 ? 28.0 : dryTempAt(Math.min(60, st));

  let feed = "FRED · MUMBAI STREET · 19.08°N";
  if (isHookShip) feed = "PRINCE · ARABIAN SEA · MV SCALE";
  else if (isHookJet) feed = "MAYA · FLIGHT AS-409 · 10.7 KM";
  else if (t >= DEPART_START) feed = "SWITCHING · FRED → RUBY";

  let badge: string | undefined;
  if (isHook && st >= 60) badge = "GRAVITY RESTORED · 9.81 m/s²";
  else if (isSlowMo) badge = "SLOW MOTION · 0.25×";
  else if (t >= S_REWIND.start && t < S_TAPRI.start) badge = "REWINDING −60 SECONDS";

  return {
    simT: st,
    gravity: grav,
    feedLabel: feed,
    badge,
    pressureKpa: press,
    eqAltM: eqAlt,
    liftM: isHookShip ? 120.0 : isHookJet ? 12400.0 : lift,
    extraLabel: "STREET AIR TEMP",
    extraVal: `${temp.toFixed(1)}`,
    extraUnit: "°C",
    extraSub: temp < 22 ? "BELOW DEW POINT · MIST FLASH" : "SUNNY MUMBAI AFTERNOON",
    extraHot: temp < 16,
  };
}

const HUD_TAGS: HudTagDef[] = [
  { id: "t_core", text: "LOCKED CORE: 360 GPa", sub: "INTERIOR HELD INTACT FOR SIMULATION", at: S_CORE.start + 1.0, until: S_ZERO.start - 0.3, tone: "pink" },
  { id: "t_surf", text: "SURFACE TENSION DOMINATES", sub: "CHAI PINCHES INTO FLOATING SPHERES", at: L10.start + 1.8, until: S_SNEAKERS.start - 0.3, tone: "cyan" },
  { id: "t_anch", text: "ANCHORED STRUCTURES HOLD", sub: "ONLY UNANCHORED OBJECTS LIFT OFF", at: S_ANCHORED.start + 0.5, until: S_AIR.start - 0.2, tone: "cyan" },
  { id: "t_mist", text: "83.4 kPa · DEW-POINT MIST", sub: "LIKE TELEPORTING 1,640 M UP A MOUNTAIN", at: MIST_AT, until: DEPART_START - 0.2, tone: "danger" },
];

export const V009Act1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const st = simTAt(t);

  const isHookShip = t >= S_HOOK_GLOBAL.start && t < HOOK_JET_AT;
  const isHookJet = t >= HOOK_JET_AT && t < S_HOOK_SNAP.start;
  const isHookMumbai = t < S_HOOK_GLOBAL.start || (t >= S_HOOK_SNAP.start && t < S_REWIND.start);
  const inEndSat = t >= DEPART_SAT_AT;

  // Base POV state for Fred in Mumbai
  let camPos: V3 = [-4.8, 1.68, 0.85];
  let camLook: V3 = [3.5, 3.2, 22.0];
  let fov = 56;
  let pose: V009FredPose = "chaiAndBall";
  let showFeet = false;
  let zeroGAge = -1;
  let pokeAge = -1;
  let zeroGLift = 0;
  let snapAge = -1;
  let mistStrength = 0;
  let showFredBody3D = false;
  let showPovHands = true;
  let cloudVeil = 0;

  // Hook GTA-style cloud-swoop transitions between Fred -> Prince -> Maya -> Fred
  const hookSwoop1 = Math.max(0, 1 - Math.abs(t - S_HOOK_GLOBAL.start) / 0.22);
  const hookSwoop2 = Math.max(0, 1 - Math.abs(t - HOOK_JET_AT) / 0.22);
  const hookSwoop3 = Math.max(0, 1 - Math.abs(t - S_HOOK_SNAP.start) / 0.22);
  cloudVeil = Math.max(hookSwoop1, hookSwoop2, hookSwoop3);

  if (isHookMumbai) {
    const dropT = Math.max(0, t - HOOK_SNAP_AT);
    const dropY = 54.5 - 0.5 * 9.81 * dropT * dropT;
    const basePos: V3 = [-2.5 + Math.sin(t * 0.7) * 0.4, Math.max(20, dropY), -2.5];
    const baseLook: V3 = [14.0, Math.max(16, dropY + 1.2), 24.0];
    // Brief rapid pull-out just before jumping to Prince in the hook
    if (t > S_HOOK_GLOBAL.start - 0.55 && t < S_HOOK_GLOBAL.start) {
      const u = (t - (S_HOOK_GLOBAL.start - 0.55)) / 0.55;
      const g = gtaDepartCam(basePos, baseLook, [basePos[0], basePos[1] - 1.62, basePos[2]], u);
      camPos = g.pos; camLook = g.look; fov = g.fov; showFredBody3D = g.showBody3D; showPovHands = g.showPovHands;
      cloudVeil = Math.max(cloudVeil, g.cloudVeil);
    } else {
      camPos = basePos; camLook = baseLook; fov = 58 + dropT * 6;
    }
    pose = dropT > 0.05 ? "brace" : "floatStreet";
    showFeet = dropT <= 0.05;
    zeroGLift = 54.5;
    snapAge = dropT > 0 ? dropT : -1;
    mistStrength = 0.42;
  } else if (!isHookShip && !isHookJet && !inEndSat) {
    if (t < ZERO_AT) {
      const swayX = Math.sin(t * 0.45) * 0.16;
      camPos = [-4.8 + swayX, 1.68, 0.85];
      const lookYaw = t < S_CORE.start ? 0 : Math.sin((t - S_CORE.start) * 0.25) * 4.5;
      camLook = [3.5 + lookYaw, 3.2 + Math.sin(t * 0.35) * 0.4, 22.0];
      pose = "chaiAndBall";
    } else if (t < S_SNEAKERS.start) {
      const slowVisualAge = (t - ZERO_AT) * 0.28;
      zeroGAge = slowVisualAge;
      pokeAge = t >= POKE_AT ? (t - POKE_AT) * 0.55 : -1;
      zeroGLift = slowVisualAge * 0.25;
      camPos = [-4.8 + Math.sin(t * 0.4) * 0.06, 1.68 + slowVisualAge * 0.08, 0.85];
      const lookY = sampleKeys(
        [
          [ZERO_AT, 2.8],
          [S_BALL.start + 3.5, 5.2],
          [S_CHAI.start + 0.8, 2.4],
          [S_SNEAKERS.start, 2.6],
        ],
        t
      );
      camLook = [2.8, lookY, 22.0];
      fov = 52;
      pose = t >= S_CHAI.start + 0.5 ? "pokeChai" : "chaiAndBall";
      mistStrength = Math.max(0, (st - 1.5) * 0.08);
    } else {
      const liftT = Math.min(t, DEPART_START) - S_SNEAKERS.start;
      const liftDur = DEPART_START - S_SNEAKERS.start;
      const u = Math.min(1, liftT / Math.max(0.1, liftDur));
      const fredY = 1.68 + u * 7.2;
      zeroGLift = 0.5 + u * 6.5;
      const basePos: V3 = [-4.6 + u * 1.8, fredY, 0.9 + u * 1.4];
      const lookY = sampleKeys(
        [
          [S_SNEAKERS.start, fredY - 2.0],
          [S_SNEAKERS.start + 3.2, fredY - 1.4],
          [S_SPIN.start + 2.0, fredY + 1.2],
          [S_ANCHORED.start + 2.5, fredY - 0.2],
          [DEPART_START, fredY + 1.6],
        ],
        Math.min(t, DEPART_START)
      );
      const lookX = sampleKeys(
        [
          [S_SNEAKERS.start, 0.5],
          [S_SPIN.start + 3.0, 9.5],
          [S_ANCHORED.start + 3.0, -6.5],
          [S_AIR.start + 3.0, 12.0],
          [DEPART_START, 15.0],
        ],
        Math.min(t, DEPART_START)
      );
      const baseLook: V3 = [lookX, lookY, 24.0];
      pose = "floatStreet";
      showFeet = true;
      mistStrength = sampleKeys(
        [
          [S_SNEAKERS.start, 0.06],
          [S_AIR.start, 0.18],
          [MIST_AT, 0.35],
          [DEPART_START, 0.45],
        ],
        Math.min(t, DEPART_START)
      );

      // ★ GTA V DEPARTURE SWOOP OUT OF FRED'S BODY (DEPART_START -> DEPART_SAT_AT)!
      if (t >= DEPART_START) {
        const du = (t - DEPART_START) / Math.max(0.1, DEPART_SAT_AT - DEPART_START);
        const g = gtaDepartCam(basePos, baseLook, [basePos[0], basePos[1] - 1.62, basePos[2]], du);
        camPos = g.pos;
        camLook = g.look;
        fov = g.fov;
        showFredBody3D = g.showBody3D;
        showPovHands = g.showPovHands;
        cloudVeil = g.cloudVeil;
      } else {
        camPos = basePos;
        camLook = baseLook;
        fov = 56;
      }
    }
  }

  // Smooth fade-out of cloud veil right as Act 1 lands cleanly on 150 km satellite map (exact Act 2 frame 0 match!)
  if (inEndSat) {
    const su = (t - DEPART_SAT_AT) / Math.max(0.05, ACT1_DURATION - DEPART_SAT_AT);
    cloudVeil = Math.max(0, 1 - su * 3.8);
  }

  // Hook Prince rapid arrive swoop on MV SCALE
  const hookShipBasePos: V3 = [-14.8, 122.4, 13.0];
  const hookShipBaseLook: V3 = [-4.5, 115.5, -52.0];
  const hookShipArr = isHookShip && t < S_HOOK_GLOBAL.start + 0.7
    ? gtaArriveCam(hookShipBasePos, hookShipBaseLook, [-14.8, 120.78, 13.0], (t - S_HOOK_GLOBAL.start) / 0.7)
    : { pos: hookShipBasePos, look: hookShipBaseLook, fov: 58, showBody3D: false, showPovHands: true, cloudVeil: 0 };

  const cues: V009Cue[] = useMemo(
    () => [
      { at: 0.1, file: "sfx/v005_fall_wind.mp3", volume: 0.35, duration: 5.5 },
      { at: S_HOOK_GLOBAL.start - 0.45, file: "sfx/whoosh_up.mp3", volume: 0.55, duration: 1.0 },
      { at: HOOK_JET_AT - 0.25, file: "sfx/whoosh_up.mp3", volume: 0.52, duration: 0.9 },
      { at: HOOK_SNAP_AT, file: "sfx/v009_gravity_snap_impact.mp3", volume: 0.65, duration: 2.5 },
      { at: S_REWIND.start, file: "sfx/v005_rewind.mp3", volume: 0.55, duration: 2.8 },
      { at: S_TAPRI.start + 0.2, file: "sfx/v005_mumbai_street.mp3", volume: 0.22, duration: 18 },
      { at: S_TAPRI.start + 2.8, file: "sfx/v009_cricket_bounce.mp3", volume: 0.45, duration: 1.4 },
      { at: S_TAPRI.start + 5.2, file: "sfx/v009_cricket_bounce.mp3", volume: 0.42, duration: 1.4 },
      { at: ZERO_AT - 0.1, file: "sfx/v009_zero_g_shift.mp3", volume: 0.68, duration: 4.0 },
      { at: S_BALL.start + 2.2, file: "sfx/v009_cricket_bounce.mp3", volume: 0.50, duration: 1.4 },
      { at: POKE_AT, file: "sfx/v005_drip_plink.mp3", volume: 0.72, duration: 1.5 },
      { at: L10.end + 0.3, file: "sfx/v003_gravity_hum.mp3", volume: 0.48, duration: 3.4 },
      { at: S_SNEAKERS.start, file: "sfx/whoosh_up.mp3", volume: 0.36, duration: 2.0 },
      { at: MIST_AT, file: "sfx/wind_rush.mp3", volume: 0.42, duration: 5.5 },
      // Classic GTA V rhythmic departure zoom whoosh!
      { at: DEPART_START, file: "sfx/v001_jump_small.mp3", volume: 0.48, duration: 0.5 },
      { at: DEPART_START + 0.45, file: "sfx/whoosh_up.mp3", volume: 0.62, duration: 1.1 },
    ],
    []
  );

  const sky = atmosphereSkyAt(isHookMumbai ? 58 : Math.max(0, st));
  const rewindFlash = Math.abs(t - S_REWIND.start) < 0.35 ? Math.cos((Math.abs(t - S_REWIND.start) / 0.35) * (Math.PI / 2)) : 0;
  // Exact Fred body position when GTA V departure pulls out of him
  const fredFeetPos: V3 = isHookMumbai
    ? [-2.5, Math.max(20, 54.5) - 1.62, -2.5]
    : [-2.8, 8.88 - 1.62, 2.3];

  return (
    <AbsoluteFill style={{ background: "#071a3a" }}>
      <ThreeCanvas width={1920} height={1080} shadows dpr={1}>
        {inEndSat ? (
          // Pixel-locked 150 km Mumbai satellite overview -> exact seam into Act 2 frame 0!
          <GtaSatelliteGlide from="fred" to="ruby" u={0} t={t} sky={atmosphereSkyAt(8.0)} altOverride={GTA_SAT_ALT} />
        ) : isHookShip ? (
          <>
            <AimedCamera makeDefault position={hookShipArr.pos} look={hookShipArr.look} fov={hookShipArr.fov} near={0.2} far={3800} />
            <DynamicSkyDome sky={atmosphereSkyAt(48)} at={hookShipArr.pos} starOpacity={0.35} />
            <fog attach="fog" args={[atmosphereSkyAt(48).fog, 160, 1800]} />
            <hemisphereLight args={["#9fc8e8", "#1a4c6e", 1.1]} />
            <directionalLight position={[120, 180, 90]} intensity={2.0} color="#fff2d6" castShadow />
            <ReboundingOceanFX t={t} reboundProgress={0.85} shipY={96} />
            <ArabianSeaBoats t={t} baseY={52} zeroGAge={16 + (t - S_HOOK_GLOBAL.start)} />
            <ContainerShip position={[0, 96, 0]} rotation={[0.04, 0, -0.05]} zeroGAge={16 + (t - S_HOOK_GLOBAL.start)} />
            {hookShipArr.showBody3D && (
              <BlockyCharacter3D character="prince" position={[-14.8, 120.78, 13.0]} yaw={Math.PI} t={t} floating />
            )}
            {hookShipArr.showPovHands && (
              <InteractivePovFred character="prince" camPos={hookShipArr.pos} camLook={hookShipArr.look} pose="gripRail" t={t} />
            )}
            <PostFX ao={0} strength={0.28} />
          </>
        ) : isHookJet ? (
          <>
            <AimedCamera makeDefault position={[0.16, 1.24, 0.04]} look={[-6.0, 1.04, -2.0]} fov={56} near={0.05} far={2400} />
            <StratosphereSkyAndClouds t={t} climbProgress={0.78} cloudDropM={220 + (t - HOOK_JET_AT) * 45} />
            <ambientLight intensity={0.75} color="#dcebff" />
            <directionalLight position={[-12, 16, -6]} intensity={2.1} color="#fff6e0" />
            <AirlinerCabinAndWing t={t} zeroGFloat={0.88} wingFlex={0.92} pitchRad={0.32} flameoutAge={-1} />
            <InteractivePovFred character="maya" camPos={[0.16, 1.24, 0.04]} camLook={[-6.0, 1.04, -2.0]} pose="cabinSeat" t={t} />
            <PostFX ao={0} strength={0.3} />
          </>
        ) : (
          <>
            <AimedCamera makeDefault position={camPos} look={camLook} fov={fov} near={0.08} far={2600} />
            <MumbaiZeroGWorld
              t={t}
              camPos={camPos}
              sky={sky}
              zeroGLift={zeroGLift}
              snapAge={snapAge}
              mistStrength={mistStrength}
              frost={isHookMumbai}
              starOpacity={isHookMumbai ? 0.55 : 0}
            />
            {/* Full 3D blocky Fred revealed in sky-blue polo, denim jeans & cap as GTA V camera pulls UP out of him! */}
            {showFredBody3D && (
              <BlockyCharacter3D character="fred" position={fredFeetPos} yaw={0.45} t={t} floating />
            )}
            {showPovHands && (
              <InteractivePovFred
                character="fred"
                camPos={camPos}
                camLook={camLook}
                pose={pose}
                t={t}
                zeroGAge={zeroGAge}
                pokeAge={pokeAge}
                ballBouncePhase={(t * 0.72) % 1}
                showFeet={showFeet}
                watchHot={isHookMumbai}
                tremor={isHookMumbai && snapAge >= 0 ? 0.85 : 0}
              />
            )}
            <PostFX ao={0.8} aoRadius={0.8} strength={0.22} jitter={0.05} />
          </>
        )}
      </ThreeCanvas>

      {/* Volumetric cloud-punch veil during GTA V sky transitions (zero dark cuts!) */}
      <GtaCloudVeil strength={cloudVeil} t={t} />
      <GtaSwitchBanner active={t >= DEPART_START} from="fred" to="ruby" />

      {rewindFlash > 0.02 && (
        <AbsoluteFill style={{ background: `rgba(127, 233, 255, ${0.72 * rewindFlash})`, pointerEvents: "none" }} />
      )}

      <V009Hud t={t} snap={snapAct1} tags={HUD_TAGS} />
      <V009Voice lines={ACT1_SEQ.lines} />
      <V009MusicBed src="music/v005_bed_tapri_flat.mp3" volume={0.055} />
      <V009Sfx cues={cues} lines={ACT1_SEQ.lines} />
    </AbsoluteFill>
  );
};
