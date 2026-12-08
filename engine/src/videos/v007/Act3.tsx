// AWKWARD SCALE 07 · PART 3 (Engine v5.0 SHOWCASE — CONTINUOUS STREET-TO-PLANET PULL-OUT):
// "CITY -> FARMS -> RAINFOREST & MOUNTAINS -> DESERT -> INDIA -> WHOLE EARTH" (L014..L018)
// ZERO CUTS! One continuous unbroken camera rise using `PlanetPullOut` + `pullOutCam` + `altAt`:
//   - Starts at EXACT Part 2 end (`alt = 32 m`, `pullOutCam(32, { look: [0, 0, -16] })`, `r = 7.04 m`).
//   - Climbs log-smoothly from 32 m -> 22,000,000 m (22,000 km whole Earth globe).
//   - `consume={{ r, kind: "void" }}` held at `r = 0.22 * alt` so EVERY ring of the world is visibly eaten in order:
//       a. Downtown + whole city sprawl (`L014`: 32 m -> 1.2 km)
//       b. Patchwork farms, coast, Western Ghats rainforest & mountain ridge (`L015`: 1.2 km -> 18 km)
//       c. Plateau, desert north, Arabian Sea & Bay of Bengal as borders/roads fade (`L016`: 18 km -> 120 km)
//       d. ★ 4.0 s SILENT SPECTACLE PAUSE (no talking, rich SFX blooming!) (`120 km -> 1,200 km` over India)
//       e. Indian subcontinent (official `world_ind.json`) -> whole Earth globe (`L017..L018`: 1,200 km -> 22,000 km)
//   - Upgraded beyond PullOutDemo: full GLSL `BlackHoleFX` (Keplerian plasma disk, photon ring, Einstein lensing,
//     twin relativistic jets) centered in the glowing void at every altitude!
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../../three/AimedCamera";
import { usePhysics } from "../../physics/Physics";
import type { SceneDef, V3 } from "../../physics/sim";
import { DestructiblePieces } from "../../destructible/DestructibleWorld";
import { buildIndianSandboxCityPieces, IndianSandboxBackdrop } from "../../worlds/IndianSandboxCity";
import { altAt, lerpSky, PlanetPullOut, pullOutCam, SKY_PRESETS } from "../../worlds/PlanetPullOut";
import { BlackHoleFX } from "../../three/BlackHoleFX";
import type { FredPose } from "../../three/BlockyFred";
import { NearMissLayer, nearMissBuffet, type NearMissEvent } from "../../three/NearMiss";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { SoundBed, type Cue } from "../../kit/SoundBed";
import { isSpeaking } from "../../lib/pacing";
import { at } from "../../lib/voice";
import {
  ACT3_SEQ,
  VO_TRACKS,
  buildPlateauKeys,
  linePlacement,
  sampleKeys,
  sampleLogKeys,
  shotOf,
  type BlackHoleMetricsSnapshot,
} from "./data";
import { SEAM_2_3_ALT } from "./Act2";
import { V007Hud, type HudTagDef, type MiniGaugeDef } from "./Hud";
import { V007MusicBed, V007Voice } from "./VoiceTrack";
import { ConnectedPovFredRig } from "./FredPov";

export const ACT3_DURATION = ACT3_SEQ.duration;

const S_S11 = shotOf(ACT3_SEQ.shots, "s11_crust");
const S_S12 = shotOf(ACT3_SEQ.shots, "s12_clouds");
const S_S13 = shotOf(ACT3_SEQ.shots, "s13_oceans");
const S_S14 = shotOf(ACT3_SEQ.shots, "s14_moonmass");
const S_S15 = shotOf(ACT3_SEQ.shots, "s15_plates");

// 4.0 s silent spectacle pause sits at the tail of S_S13 (after L016 finishes speaking, before L017 starts)
const L14 = linePlacement(ACT3_SEQ.lines, "L014");
const L16 = linePlacement(ACT3_SEQ.lines, "L016");
const PAUSE_START = L16.end + 0.15;
const PAUSE_END = S_S14.start;

// Near-Miss #4: glowing basalt slab early in L014 while still low over downtown (near plane still small!)
const SLAB_AT = L14.start + at(VO_TRACKS.L014, "boulders");
const ACT3_NEAR_MISSES: NearMissEvent[] = [
  { id: "nm-slab", kind: "glowingSlab", at: SLAB_AT, dur: 1.55, side: 1 },
];

// Altitude curve copied from PullOutDemo and stretched to fit L014..L018 + 4s breathing room!
//   0 s            ->      32 m  (exact Part 2 handoff: downtown)
//   S_S11 + 8 s    ->     110 m  (swallowing downtown)
//   S_S12.start    ->   1,200 m  (whole city sprawl)
//   S_S12 + 10 s   ->   7,500 m  (farms, coast, Western Ghats rainforest)
//   S_S13.start    ->  22,000 m  (mountain ridge, plateau, cloud deck)
//   PAUSE_START    -> 110,000 m  (desert, coastlines, borders & roads faded!)
//   PAUSE_END      -> 950,000 m  (★ 4s silent spectacle: void eating Indian subcontinent!)
//   S_S15.start    -> 6,500,000 m (country & subcontinent scale)
//   ACT3_DURATION  -> 22,000,000 m (whole Earth globe in star-filled space!)
const ALT_KEYS: [number, number][] = [
  [0, SEAM_2_3_ALT],
  [S_S11.start + 7, 95],
  [S_S12.start, 1_200],
  [S_S12.start + 10, 7_500],
  [S_S13.start, 22_000],
  [PAUSE_START, 110_000],
  [PAUSE_END, 950_000],
  [S_S15.start, 6_500_000],
  [ACT3_DURATION, 22_000_000],
];

const seg = (s: { start: number; dur: number }, val: number) => ({ start: s.start, end: s.start + s.dur, val });

const K_MASS = buildPlateauKeys([
  seg(S_S11, 5.0e19), seg(S_S12, 8.0e20), seg(S_S13, 1.0e22),
  seg(S_S14, 7.34e22), seg(S_S15, 8.0e23),
], 0.85);
const K_DS = buildPlateauKeys([
  seg(S_S11, 1.485e-7), seg(S_S12, 2.38e-6), seg(S_S13, 2.97e-5),
  seg(S_S14, 2.18e-4), seg(S_S15, 2.38e-3),
], 0.85);
const K_G = buildPlateauKeys([
  seg(S_S11, 8.51e7), seg(S_S12, 1.36e9), seg(S_S13, 1.70e10),
  seg(S_S14, 1.25e11), seg(S_S15, 1.36e12),
], 0.85);
const K_DMG = buildPlateauKeys([
  seg(S_S11, 140e9), seg(S_S12, 850e9), seg(S_S13, 4.5e12),
  seg(S_S14, 19e12), seg(S_S15, 48e12),
], 0.85);
const K_RICHTER = buildPlateauKeys([
  seg(S_S11, 9.9), seg(S_S12, 11.0), seg(S_S13, 12.1),
  seg(S_S14, 13.1), seg(S_S15, 14.7),
], 0.85);
const K_TEMP = buildPlateauKeys([
  seg(S_S11, 356827), seg(S_S12, 903128), seg(S_S13, 1.90e6),
  seg(S_S14, 4.10e6), seg(S_S15, 8.71e6),
], 0.85);
const K_PROG = buildPlateauKeys([
  seg(S_S11, 0.54), seg(S_S12, 0.60), seg(S_S13, 0.66),
  seg(S_S14, 0.71), seg(S_S15, 0.75),
], 0.85);

function snapAct3(t: number): BlackHoleMetricsSnapshot {
  return {
    massKg: sampleLogKeys(K_MASS, t),
    dsMeters: sampleLogKeys(K_DS, t),
    gPull: sampleLogKeys(K_G, t),
    gaugeLabel: "AT 2 m DISTANCE",
    damageUsd: sampleLogKeys(K_DMG, t),
    richter: sampleKeys(K_RICHTER, t),
    tempC: sampleLogKeys(K_TEMP, t),
    scaleProgress: sampleKeys(K_PROG, t),
  };
}

function fmtAlt(altM: number): string {
  if (altM >= 1_000_000) return `${(altM / 1_000_000).toFixed(1)}K km`;
  if (altM >= 10_000) return `${Math.round(altM / 1000).toLocaleString("en-US")} km`;
  if (altM >= 1_000) return `${(altM / 1000).toFixed(1)} km`;
  return `${Math.round(altM)} m`;
}

export const V007Act3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  // Lightweight static city shell for the first few seconds at street level (disappears as void swallows downtown)
  const streetDef = useMemo<SceneDef>(() => ({
    key: "v007-act3-street-shell",
    duration: 0.2,
    fps: 30,
    gravity: 9.81,
    substeps: 1,
    ground: { top: 0.05, radius: 5000 },
    pieces: buildIndianSandboxCityPieces().filter((p) => p.groupId !== "houseW1"),
  }), []);
  const sim = usePhysics(streetDef);

  const alt = altAt(t, ALT_KEYS);
  const cam = pullOutCam(alt, { look: [0, 0, -16] });
  const buffet = alt < 2500 ? nearMissBuffet(ACT3_NEAR_MISSES, t) : 0;
  const camPos: V3 = [
    cam.pos[0] + Math.sin(t * 42) * buffet * (alt * 0.04),
    cam.pos[1] + Math.cos(t * 38) * buffet * (alt * 0.025),
    cam.pos[2],
  ];

  // Eaten radius strictly locked to ~0.22 * altitude so every ring of the world is visibly seen going!
  const r = Math.max(SEAM_2_3_ALT * 0.22, alt * 0.22);
  const cityGone = r > 380;

  // Eerie sky preset (matches Part 2 end `eerie * 0.6`, deepening cleanly to space black via PlanetPullOut SkyShell)
  const sky = lerpSky(SKY_PRESETS.noon, SKY_PRESETS.eerie, 0.6);

  // Full GLSL BlackHoleFX centered inside the void: keep radius tighter at orbital altitudes (0.085 * r)
  // so the pitch-black eaten void & hot glowing rim frame the swirling Keplerian plasma disk with crisp contrast!
  const diskRatio = sampleKeys([[0, 0.14], [PAUSE_START, 0.12], [PAUSE_END, 0.082], [ACT3_DURATION, 0.075]], t);
  const bhVisualR = Math.max(2.6, r * diskRatio);
  const bhY = Math.max(8.2, r * 0.09);

  // Fred's connected body visible during low-altitude launch (with near-plane safe scale) & vertical brace on Near-Miss #4
  const showFred = alt < 1800;
  const fredPose: FredPose = buffet > 0.01 ? "brace" : "float";
  const fredScale = Math.max(1, cam.near * 2.4);

  const sNow = snapAct3(t);

  // Strictly non-overlapping milestone tags at y >= 560 (clear during the 4.0 s silent spectacle pause so the screen breathes!)
  const tags: HudTagDef[] = [
    { id: "t-chile", text: "M 9.9 > 1960 CHILE EARTHQUAKE", sub: "DOWNTOWN & CITY SPRAWL SWALLOWED", at: S_S11.start + 2.0, until: S_S12.start - 0.5, tone: "danger" },
    { id: "t-magma", text: "903,000 °C MANTLE PLUME", sub: "FARMS, RAINFOREST & WESTERN GHATS CONSUMED", at: S_S12.start + 2.0, until: S_S13.start - 0.5, tone: "danger" },
    { id: "t-oceans", text: "ARABIAN SEA & BAY OF BENGAL BOIL", sub: "1.9M °C STEAM SPIRAL · BORDERS FADE TO LAND & WATER", at: S_S13.start + 2.0, until: PAUSE_START - 0.3, tone: "cyan" },
    { id: "t-moon", text: "1 MOON MASS · HORIZON = 0.22 mm", sub: "BARELY A GRAIN OF SAND ABOVE INDIA'S COASTLINE", at: S_S14.start + 2.5, until: S_S15.start - 0.5, tone: "pink" },
    { id: "t-plates", text: "GLOBAL TECTONIC COLLAPSE · $48T", sub: "CONTINENTAL PLATES BUCKLE INTO AN 8.7M °C RING", at: S_S15.start + 2.0, until: ACT3_DURATION - 0.4, tone: "danger" },
  ];

  const gauge = (tt: number): MiniGaugeDef | null => {
    // Keep the 4.0 s silent spectacle pause uncluttered!
    if (tt >= PAUSE_START - 0.2 && tt <= PAUSE_END + 0.3) return null;
    const fill = Math.min(1, Math.max(0, (Math.log10(Math.max(32, altAt(tt, ALT_KEYS))) - 1.5) / 5.85));
    return {
      title: `PULL-OUT ALTITUDE · ${fmtAlt(altAt(tt, ALT_KEYS))}`,
      leftLabel: "STREET (32 m)",
      rightLabel: "WHOLE EARTH (22K km)",
      fill,
      hot: tt >= PAUSE_END,
    };
  };

  const stageLabel =
    alt < 1_000 ? "CITY SPRAWL CONSUMED" :
    alt < 20_000 ? "FARMS, RAINFOREST & GHATS" :
    alt < 120_000 ? "DESERT & OCEANS · STRATOSPHERE" :
    alt < 2_500_000 ? "KÁRMÁN LINE · INDIAN SUBCONTINENT" :
    "WHOLE EARTH GLOBE · 22,000 km";

  // Rich SFX cleanly ducked under voice, blooming naturally during the 4.0 s silent spectacle pause!
  const speaking = isSpeaking(ACT3_SEQ.lines);
  const cues: Cue[] = [
    { at: SLAB_AT - 0.25, src: "sfx/v005_near_whoosh.mp3", vol: 0.20, len: 1.3 },
    { at: S_S12.start + 1.5, src: "sfx/v003_structural_groan.mp3", vol: 0.16, len: 3.2 },
    { at: PAUSE_START, src: "sfx/earth_zoom.mp3", vol: 0.24, len: 4.0 },
    { at: PAUSE_START + 0.3, src: "sfx/v004_domain_void.mp3", vol: 0.20, len: 3.8 },
    { at: S_S14.start + 0.4, src: "sfx/sonic_boom.mp3", vol: 0.16, len: 2.2 },
  ];

  return (
    <AbsoluteFill style={{ background: "#030814" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} dpr={1}>
        <FrameKick />
        <AimedCamera makeDefault fov={cam.fov} near={cam.near} far={cam.far} position={camPos} look={cam.look} />

        {/* Street-level detailed Indian backdrop with `sky={false}` so PlanetPullOut sky takes over seamlessly */}
        {alt < 4000 && (
          <IndianSandboxBackdrop storm={1} night={0.45} groundHeat={0.85} sky={false} hideGround={alt > 250} focus={[0, 0, -16]} />
        )}
        {alt < 4000 && !cityGone && sim && (
          <DestructiblePieces sim={sim} t={0} heat={0.75} heatOrigin={[0, 8, -16]} heatRadius={90} />
        )}

        {/* Engine v5.0 continuous street-to-planet pull-out on true-curvature Earth sphere (world_ind.json!) */}
        <PlanetPullOut
          alt={alt}
          cam={camPos}
          far={cam.far}
          vt={t}
          sky={sky}
          inner={900}
          lights={alt >= 4000}
          consume={{ r, kind: "void" }}
        />

        {/* Hero GLSL BlackHoleFX centered inside the void (far richer than PullOutDemo's basic torus!) */}
        <BlackHoleFX
          position={[0, bhY, alt < 2500 ? -16 : 0]}
          radius={bhVisualR}
          t={t}
          tempC={Math.min(sNow.tempC, 22000)}
          diskStrength={0.92}
          lensingStrength={0.95}
          jetStrength={alt < 120_000 ? 0.65 : 0.25}
          seed="a3bh"
        />

        {showFred && (
          <ConnectedPovFredRig camPos={camPos} camLook={cam.look} pose={fredPose} t={t} pull={1} scale={fredScale} />
        )}
        {alt < 2500 && (
          <NearMissLayer events={ACT3_NEAR_MISSES} camPos={camPos} camLook={cam.look} t={t} />
        )}

        <PostFX ao={alt < 1200 ? 0.8 : 0} strength={0.55} threshold={0.82} radius={0.5} />
      </ThreeCanvas>

      <V007Hud t={t} chapter={stageLabel} snap={snapAct3} tags={tags} gauge={gauge} />
      <V007Voice lines={ACT3_SEQ.lines} />
      <V007MusicBed volume={0.06} />

      {/* Restrained plasma & gravity drones that bloom naturally during the 4.0 s silent spectacle pause */}
      <Audio
        src={staticFile("sfx/v003_plasma_furnace.mp3")}
        loop
        volume={(f) => {
          const sec = f / fps;
          const inPause = sec >= PAUSE_START && sec <= PAUSE_END;
          if (inPause) return 0.14;
          return speaking(sec) ? 0.04 : 0.08;
        }}
      />
      <Audio
        src={staticFile("sfx/v003_gravity_hum.mp3")}
        loop
        volume={(f) => {
          const sec = f / fps;
          const inPause = sec >= PAUSE_START && sec <= PAUSE_END;
          if (inPause) return 0.16;
          return speaking(sec) ? 0.05 : 0.10;
        }}
      />
      <SoundBed music={[]} cues={cues} voiceActive={speaking} />
    </AbsoluteFill>
  );
};
