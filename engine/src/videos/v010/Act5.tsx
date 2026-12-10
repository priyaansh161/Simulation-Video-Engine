// AWKWARD SCALE 10 · ACT 5 (Engine v5.4 — Planet Killer Climax, Quiet Sunlit Gym Callback & Mandatory Outro):
//   - Starts at deep-space orbital view of Earth (official world_ind.json textures + Milky Way CosmicStarfield!)
//   - Punches #24-#27: Global firestorm -> 1 RJ steam veil -> 10 RJ boils EVERY drop of Earth's oceans & strips atmosphere!
//   - Punches #28-#31: Global magma ocean -> mantle split -> continents lift off -> 40% binding energy cracks Earth wide open!
//   - Punch #32 (1,000 QJ = 10^33 J, 4.0x Earth PREM Binding Energy · Tier 5 MAX 4-Frame Sakuga 1.00!):
//     Blinding spherical shockwave rips through Earth's core and SHATTERS EARTH completely into a glowing orbital debris ring!
//   - 7.6 s quiet cosmic drift -> soft bright rewind back to the intact sunlit neighborhood gym:
//     Training partner waves goodbye calmly at the open door; Fred sets his red hand-wraps neatly on the bench and walks out behind him!
//   - Mandatory 5-Second Channel Outro ("NEXT: WHAT IF THE SUN KEPT GETTING BIGGER?").
import React, { useMemo } from "react";
import { AbsoluteFill, Sequence, random, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { AimedCamera } from "../../three/AimedCamera";
import { PostFX } from "../../three/PostFX";
import { FrameKick, faceLatLon } from "../../three/SpaceKit";
import { CosmicStarfield } from "../../three/CosmicDestructionFX";
import { procEarthTexture } from "../../three/planetTextures";
import { WORLD_MOODS, WorldLightingRig } from "../../three/WorldMood";
import { CinematicCity } from "../../worlds/CinematicCity";
import { NpcActor, moveBetween } from "../../three/NpcDirector";
import { ArticulatedFred, blendPose, poseBoxingGuard } from "../../three/ArticulatedFred";
import { ImpactFrameWrapper, type ImpactFrameSpec } from "../../kit/ImpactFrame";
import { Outro, OUTRO_SECONDS } from "../../kit/Outro";
import { at } from "../../lib/voice";
import type { V3 } from "../../physics/sim";
import { ACT5_SEQ, VO_TRACKS, linePlacement, shotOf } from "./data";
import { GYM_ORIGIN } from "./Act1";
import { GymV010 } from "./GymV010";
import { V010Hud, getPunch } from "./Hud";
import { PovSpaceArms } from "./Act4";
import { V010MusicBed, V010Sfx, V010Voice, type V010Cue } from "./VoiceTrack";

const ACT5_BODY_DUR = ACT5_SEQ.duration;
// Owner (2026-12-10): the tagline "Awkward Scale. Simulations where reality gets pushed..." is spoken OVER the outro card,
// so the brand name and the logo land together. The card starts with the tagline line and holds 2 s after it.
const OUTRO_AT = shotOf(ACT5_SEQ.shots, "tagline").start;
const OUTRO_LEN = Math.max(OUTRO_SECONDS, ACT5_BODY_DUR - OUTRO_AT + 2.0);
export const ACT5_DURATION = OUTRO_AT + OUTRO_LEN;

const S_P24  = shotOf(ACT5_SEQ.shots, "p24_25");
const S_P26  = shotOf(ACT5_SEQ.shots, "p26_27_boil");
const S_P28  = shotOf(ACT5_SEQ.shots, "p28_30_mag");
const S_P31  = shotOf(ACT5_SEQ.shots, "p31_split");
const S_P32  = shotOf(ACT5_SEQ.shots, "p32_earth");
const S_CB   = shotOf(ACT5_SEQ.shots, "callback");

const L41 = linePlacement(ACT5_SEQ.lines, "L041");
const L42 = linePlacement(ACT5_SEQ.lines, "L042");
const L44 = linePlacement(ACT5_SEQ.lines, "L044");
const L45 = linePlacement(ACT5_SEQ.lines, "L045");
const L46 = linePlacement(ACT5_SEQ.lines, "L046");
const L47 = linePlacement(ACT5_SEQ.lines, "L047");
const L48 = linePlacement(ACT5_SEQ.lines, "L048");
const L49 = linePlacement(ACT5_SEQ.lines, "L049");

const HIT24 = L41.start + at(VO_TRACKS.L041, "twenty-four");
const HIT25 = L41.start + at(VO_TRACKS.L041, "Twenty-five");
const HIT26 = L42.start + at(VO_TRACKS.L042, "twenty-six");
const HIT27 = L42.start + at(VO_TRACKS.L042, "Twenty-seven");
const HIT28 = L44.start + at(VO_TRACKS.L044, "Twenty-eight");
const HIT29 = L44.start + at(VO_TRACKS.L044, "Twenty-nine");
const HIT30 = L44.start + at(VO_TRACKS.L044, "Thirty");
const HIT31 = L45.start + at(VO_TRACKS.L045, "thirty-one");
const HIT32 = L46.end + 0.35; // Fires cleanly right after Brandon finishes "Four times the energy holding Earth together."!
const CB_AT = L48.end + 2.0; // v2: rewind (debris reassembles) then a soft flash into the sunlit gym
const REW_A = L48.start - 0.1;
const COCK = L45.start + at(VO_TRACKS.L045, "cocks");
const L43END = linePlacement(ACT5_SEQ.lines, "L043").end;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const smooth = (u: number) => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c); };
const fmtGamma = (g: number) => {
  const units: [number, string][] = [[1e15, "quadrillion"], [1e12, "trillion"], [1e9, "billion"], [1e6, "million"]];
  for (const [v, n] of units) if (g >= v) return `${(g / v).toFixed(1)} ${n}`;
  return g.toFixed(0);
};

const GYM_FRIEND_LOOK = {
  skin: "#d69c72",
  top: "#e65042",
  bottom: "#232e42",
  shoe: "#eef2f6",
  hair: "#1d1816",
  towel: "#f4f6fa",
  watch: "#222",
};

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

const ACT5_SFX: V010Cue[] = [
  { at: 0, file: "sfx/space_ambience.mp3", volume: 0.45, duration: CB_AT },
  { at: HIT27 - 0.08, file: "sfx/v003_plasma_furnace.mp3", volume: 0.78, duration: 4.5 },
  { at: HIT31 - 0.08, file: "sfx/v003_structural_groan.mp3", volume: 0.85, duration: 4.0 },
  { at: HIT32 - 0.06, file: "sfx/v010_planet_shatter.mp3", volume: 1.0, duration: 6.0 },
  { at: REW_A, file: "sfx/v005_rewind.mp3", volume: 0.58, duration: 2.6 },
  { at: CB_AT, file: "sfx/v005_mumbai_street.mp3", volume: 0.24, duration: Math.max(2, ACT5_BODY_DUR - CB_AT) },
];

export const V010Act5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // All hooks unconditionally at the top (before any early returns for Outro / Callback!)
  // Earth texture (official world_ind.json India boundaries!) oriented with INDIA (19.08 N, 72.88 E) facing +Z camera!
  const earthTex = useMemo(() => procEarthTexture(), []);
  const earthQuat = useMemo(() => faceLatLon(19.08, 72.88, [0, 0, 1]), []);
  // 10 massive glowing planetary continental/mantle megachunks + 76 medium asteroid shards for an epic Punch #32 shatter!
  const megaChunks = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => {
        const th = (i / 10) * Math.PI * 2 + (random(`mcT${i}`) - 0.5) * 0.3;
        const ph = (random(`mcP${i}`) - 0.5) * 1.25;
        const spd = 1.6 + random(`mcS${i}`) * 2.2;
        const sz = 2.8 + random(`mcZ${i}`) * 2.4;
        return { th, ph, spd, sz };
      }),
    [],
  );
  const crustPlates = useMemo(
    () =>
      Array.from({ length: 76 }, (_, i) => {
        const th = random(`epT${i}`) * Math.PI * 2;
        const ph = Math.acos(2 * random(`epP${i}`) - 1) - Math.PI / 2;
        const spd = 2.0 + random(`epS${i}`) * 4.8;
        const w = 1.4 + random(`epW${i}`) * 2.0;
        const h = 1.1 + random(`epH${i}`) * 1.7;
        const d = 0.65 + random(`epD${i}`) * 0.95;
        return { th, ph, spd, w, h, d, hot: i % 3 === 0 };
      }),
    [],
  );
  // Extra glowing molten core shatter fragments bursting on #32!
  const coreShards = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => {
        const th = random(`csT${i}`) * Math.PI * 2;
        const ph = (random(`csP${i}`) - 0.5) * Math.PI * 0.85;
        const spd = 1.8 + random(`csS${i}`) * 5.8;
        const sz = 0.25 + random(`csZ${i}`) * 0.72;
        return { th, ph, spd, sz, hot: i % 3 === 0 };
      }),
    [],
  );

  // Mandatory 5-Second Channel Outro
  if (t >= OUTRO_AT) {
    return (
      <AbsoluteFill style={{ backgroundColor: "#071a3a" }}>
        <V010Voice lines={ACT5_SEQ.lines} />
        <V010MusicBed src="music/v005_bed_end_flat.mp3" volume={0.055} fadeOutAt={ACT5_DURATION} />
        <Sequence from={Math.round(OUTRO_AT * fps)} durationInFrames={Math.ceil(OUTRO_LEN * fps)}>
          <Outro line="NEXT: WHAT IF THE SUN KEPT GETTING BIGGER?" stingVolume={0.3} />
        </Sequence>
      </AbsoluteFill>
    );
  }

  // Tier 5 MAXIMUM CLIMAX 4-Frame Sakuga Impact Sequence right on Punch #32 (darkScene: true)!
  const impacts: ImpactFrameSpec[] = [
    { atFrame: Math.round(HIT32 * fps), intensity: 1.0, durationFrames: 4, cx: 0.50, cy: 0.50, darkScene: true, seed: "a5p32" },
  ];

  const inCallback = t >= CB_AT;

  // ==================== PHASE B: QUIET SUNLIT GYM CALLBACK (L049..L050) ====================
  if (inCallback) {
    const dt = t - CB_AT;
    const unwrapAt = L49.start + at(VO_TRACKS.L049, "unwrap");
    const walkOutAt = L49.start + at(VO_TRACKS.L049, "walk");
    const wrapsOnBench = t >= unwrapAt + 1.4;

    // Training partner calmly waves goodbye at the open shutter and walks into the sunlight!
    const friendLeave = moveBetween(
      [GYM_ORIGIN[0] - 2.6, GYM_ORIGIN[1] + 0.12, GYM_ORIGIN[2] - 1.0],
      [GYM_ORIGIN[0] - 6.8, 0.0, GYM_ORIGIN[2] - 2.0],
      t,
      CB_AT + 4.0,
      CB_AT + 12.0,
    );

    // Fred calmly stares at his fist, sets red wraps neatly on the bench, and walks quietly out behind his friend!
    let fredPos: V3 = [GYM_ORIGIN[0], GYM_ORIGIN[1] + 0.12, GYM_ORIGIN[2] + 0.2];
    let fredYaw = Math.PI;
    let pose = poseBoxingGuard(t, "calm");
    if (t >= unwrapAt && t < walkOutAt) {
      const u = clamp((t - unwrapAt) / Math.max(0.1, walkOutAt - unwrapAt), 0, 1);
      fredPos = [GYM_ORIGIN[0] + u * 1.4, GYM_ORIGIN[1] + 0.12, GYM_ORIGIN[2] + 0.2 + u * 0.9];
      fredYaw = Math.PI / 2;
      pose = poseBoxingGuard(t, "calm");
    } else if (t >= walkOutAt) {
      const u = clamp((t - walkOutAt) / Math.max(0.5, ACT5_BODY_DUR - walkOutAt), 0, 1);
      fredPos = [GYM_ORIGIN[0] + 1.4 - u * 5.6, GYM_ORIGIN[1] + 0.12, GYM_ORIGIN[2] + 1.1 - u * 1.4];
      fredYaw = -Math.PI / 2;
      pose = blendPose(poseBoxingGuard(t, "calm"), { ...poseBoxingGuard(t, "calm"), hipPitch: 0.04, lLeg: { hipPitch: Math.sin(dt * 5.2) * 0.4, kneeBend: 0.25 }, rLeg: { hipPitch: -Math.sin(dt * 5.2) * 0.4, kneeBend: 0.25 } }, 0.85);
    }

    const camPos: V3 = [GYM_ORIGIN[0] - 3.6 - dt * 0.08, GYM_ORIGIN[1] + 1.85, GYM_ORIGIN[2] + 2.8];
    const camLook: V3 = [GYM_ORIGIN[0] + 0.4, GYM_ORIGIN[1] + 1.3, GYM_ORIGIN[2] - 0.6];
    const mood = WORLD_MOODS.sunlitPop;
    const flashFade = clamp(1 - dt / 0.85, 0, 1);

    return (
      <AbsoluteFill style={{ backgroundColor: mood.fog }}>
        <V010Voice lines={ACT5_SEQ.lines} />
        <V010Sfx cues={ACT5_SFX} lines={ACT5_SEQ.lines} />
        <V010MusicBed src="music/v005_bed_end_flat.mp3" volume={0.055} fadeOutAt={ACT5_DURATION} />

        <ThreeCanvas
          width={1920}
          height={1080}
          shadows="percentage"
          dpr={1}
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <AimedCamera makeDefault position={camPos} look={camLook} fov={46} near={0.12} far={1400} />
          <WorldLightingRig mood={mood} target={GYM_ORIGIN} camPos={camPos} t={t} shadowExtent={65} />

          <CinematicCity flavor="mumbai" t={t} traffic downtownPlaza plazaLiveMode="normal" />
          <GymV010 position={GYM_ORIGIN} k1={-1} k2={-1} k3={-1} wrapsOnBench={wrapsOnBench} />

          <ArticulatedFred
            position={fredPos}
            rotation={[0, fredYaw, 0]}
            pose={pose}
            t={t}
            wraps={!wrapsOnBench}
          />
          <NpcActor
            position={friendLeave.pos}
            yaw={t < CB_AT + 4.0 ? 1.4 : friendLeave.yaw}
            look={GYM_FRIEND_LOOK}
            behavior={t < CB_AT + 4.0 ? "point" : "walk"}
            lookAt={t < CB_AT + 4.0 ? fredPos : undefined}
            t={t}
          />

          <PostFX
            ao={0.8}
            aoRadius={0.8}
            strength={0.30}
            radius={0.38}
            threshold={0.90}
            grade
            exposure={mood.exposure}
            vibrance={mood.vibrance}
            contrast={1.04}
            warmth={0.04}
            vignette={0.06}
          />
        </ThreeCanvas>

        {/* Soft bright white-cyan rewind arrival dissolve */}
        {flashFade > 0.01 && (
          <AbsoluteFill style={{ backgroundColor: `rgba(235, 250, 255, ${flashFade.toFixed(2)})`, pointerEvents: "none" }} />
        )}
      </AbsoluteFill>
    );
  }

  // ==================== PHASE A: ORBITAL PLANET KILLER (Punches #24 -> #32!) ====================
  // v2 rewind: during "Let's put the planet back together" the world clock runs backward (debris reassembles).
  const rewU = t >= REW_A ? smooth((t - REW_A) / Math.max(0.5, CB_AT - 0.45 - REW_A)) : 0;
  const tw = t >= REW_A ? lerp(REW_A, HIT24 - 1.5, rewU) : t;
  const rewinding = t >= REW_A;

  // Earth (R = 10) far away: in POV it's a whole globe a bit smaller than your fist.
  const k32 = tw - HIT32;
  const pull = clamp(tw / Math.max(1, HIT32), 0, 1);
  const postPull = k32 > 0 ? clamp(k32 / 7.5, 0, 1) : 0;
  // v2: slow drift around the planet + a floating bob, so deep space never freezes.
  const orbitA = tw * 0.004 + Math.sin(tw * 0.035) * 0.18;
  const camR = 62.0 + pull * 6.0 + postPull * 22.0;
  const camPos: V3 = [Math.sin(orbitA) * camR + Math.sin(t * 0.37) * 1.2, 5.0 + pull * 2.0 + postPull * 6.0 + Math.sin(t * 0.51) * 1.0, Math.cos(orbitA) * camR];
  const camLook: V3 = [0, 0, 0];

  // Gradual planet change (one continuous state, no jumps): firestorm glow -> steam veil -> steam blows off -> bare brown -> magma.
  const fire = smooth((tw - HIT24) / Math.max(0.5, HIT26 - HIT24));
  const steam = smooth((tw - HIT26) / 2.5);
  const steamOff = smooth((tw - (HIT27 + 0.5)) / Math.max(1, L43END - HIT27 - 0.5));
  const bare = steamOff;
  const magmaGlow = clamp((tw - HIT28) / Math.max(0.5, HIT31 - HIT28), 0, 1);
  const steamShell = steam * (1 - steamOff);
  const breakup =
    k32 >= 0
      ? Math.min(1, 0.36 + Math.pow(clamp(k32 / 5.5, 0, 1), 0.72) * 0.64)
      : tw >= HIT31
        ? 0.22 + clamp((tw - HIT31) / Math.max(0.5, HIT32 - HIT31), 0, 1) * 0.14
        : tw >= HIT30
          ? clamp((tw - HIT30) / Math.max(0.5, HIT31 - HIT30), 0, 1) * 0.22
          : 0;
  const hexLerp = (a: string, b: string, u: number) => {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const ch = (sh: number) => Math.round(lerp((pa >> sh) & 255, (pb >> sh) & 255, u));
    return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, "0")}`;
  };
  const earthColor = hexLerp("#ffffff", "#c08a66", bare);
  const earthEmissive = magmaGlow > 0.02 ? "#ff4e14" : "#ff7a2a";
  const earthEmissiveI = magmaGlow > 0.02 ? magmaGlow * 0.58 : fire * 0.22 * (1 - steam);

  // POV arms: right fist drives at each hit; on "cocks back" it leaves the frame and the shot holds; then punch 32.
  const hits = [HIT24, HIT25, HIT26, HIT27, HIT28, HIT29, HIT30, HIT31, HIT32];
  const REST: V3 = [0.24, -0.25, -0.64];
  const OUT: V3 = [0.08, -0.1, -0.95];
  const COCKED: V3 = [0.62, -0.95, 0.15];
  let fist: V3 = [REST[0] + Math.sin(t * 0.9) * 0.012, REST[1] + Math.sin(t * 1.2) * 0.02, REST[2]];
  const cockU = smooth((t - COCK) / 0.6) * (1 - smooth((t - (HIT32 - 0.35)) / 0.3));
  fist = [lerp(fist[0], COCKED[0], cockU), lerp(fist[1], COCKED[1], cockU), lerp(fist[2], COCKED[2], cockU)];
  for (const h of hits) {
    const d = t - h;
    if (d > -0.35 && d < (h === HIT32 ? 1.6 : 0.6)) {
      const u = d < 0 ? (h === HIT32 ? 1 : smooth((d + 0.35) / 0.35)) : 1 - smooth(d / (h === HIT32 ? 1.6 : 0.6));
      fist = [lerp(fist[0], OUT[0], u), lerp(fist[1], OUT[1], u), lerp(fist[2], OUT[2], u)];
    }
  }
  if (rewinding) fist = REST;
  // Left wrist raised so the watch is readable: the only big number is the Lorentz factor.
  const L_FIST: V3 = [-0.2 + Math.sin(t * 0.8 + 1) * 0.01, -0.1 + Math.sin(t * 1.1 + 1) * 0.015, -0.56];
  const hudPunchW = tw >= HIT32 ? 32 : tw >= HIT31 ? 31 : tw >= HIT30 ? 30 : tw >= HIT29 ? 29 : tw >= HIT28 ? 28 : tw >= HIT27 ? 27 : tw >= HIT26 ? 26 : tw >= HIT25 ? 25 : tw >= HIT24 ? 24 : 23;
  const gamma = getPunch(hudPunchW).speed.gamma as number;
  const FOV = 46;
  const tanH = Math.tan((FOV * Math.PI) / 360);
  const L_EL: V3 = [lerp(-0.46, L_FIST[0], 0.5) - 0.06, lerp(-0.66, L_FIST[1], 0.5) - 0.04, lerp(0.08, L_FIST[2], 0.5)];
  const W: V3 = [lerp(L_EL[0], L_FIST[0], 0.72), lerp(L_EL[1], L_FIST[1], 0.72) + 0.05, lerp(L_EL[2], L_FIST[2], 0.72)];
  const watchX = 0.5 + (W[0] / -W[2]) / (tanH * (16 / 9)) * 0.5;
  const watchY = 0.5 - (W[1] / -W[2]) / tanH * 0.5;
  const sinceHit = t - (hits.filter((h) => h <= t).pop() ?? -99);

  // 32-dot recap (whole journey in ~3 s) after L047, ending on the gym bag.
  const recapT = t - (L47.start + 0.6);
  const recapA = recapT > -0.3 && t < REW_A ? clamp((recapT + 0.3) / 0.3, 0, 1) * (1 - clamp((t - (REW_A - 0.5)) / 0.5, 0, 1)) : 0;
  const lit = Math.floor(clamp(recapT / 3.0, 0, 1) * 32);

  const rewindFlash = t > CB_AT - 0.45 ? clamp((t - (CB_AT - 0.45)) / 0.45, 0, 1) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#040812" }}>
      <V010Voice lines={ACT5_SEQ.lines} />
      <V010Sfx cues={ACT5_SFX} lines={ACT5_SEQ.lines} />
      <V010MusicBed
        src="music/v001_space.mp3"
        volume={0.056}
        dropWindow={[HIT32 - 2.6, HIT32 - 0.1]}
      />

      <ImpactFrameWrapper frame={frame} impacts={impacts}>
        <ThreeCanvas
          width={1920}
          height={1080}
          shadows="percentage"
          dpr={1}
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <AimedCamera makeDefault position={camPos} look={camLook} fov={46} near={0.2} far={2500} />
          <FrameKick />
          <ambientLight intensity={0.45} color="#c6dfff" />
          <directionalLight position={[65, 38, 48]} intensity={2.2} color="#fff3dc" />

          <CosmicStarfield radius={750} count={2400} />

          {/* PLANET EARTH (official world_ind.json India facing camera!) -> SCORCHED -> MAGMA SPLIT -> 360° RADIAL SHATTER! */}
          {k32 < 0.12 && (
            <group rotation={[0, -0.52 + tw * 0.022, 0]}>
              <group quaternion={earthQuat}>
                <mesh>
                  <sphereGeometry args={[10, 48, 36]} />
                  <meshStandardMaterial
                    map={earthTex}
                    color={earthColor}
                    emissive={earthEmissive}
                    emissiveIntensity={earthEmissiveI}
                    roughness={lerp(0.68, 0.92, bare)}
                  />
                </mesh>
              </group>
              {/* Atmospheric blue limb halo (strips away cleanly on Punch #27!) */}
              {bare < 0.98 && (
                <mesh scale={1.032 + bare * 0.06} userData={{ noAO: true }}>
                  <sphereGeometry args={[10, 32, 24]} />
                  <meshBasicMaterial color="#66c8ff" transparent opacity={0.22 * (1 - bare)} side={THREE.BackSide} depthWrite={false} />
                </mesh>
              )}
              {/* Glowing equatorial & crustal magma cracks (#29-#31) */}
              {tw >= HIT29 && (
                <group>
                  {Array.from({ length: 11 }, (_, i) => [random(`ckA${i}`) * 6.28, random(`ckB${i}`) * 6.28, random(`ckC${i}`) * 6.28, 0.5 + random(`ckL${i}`) * 1.1] as const).map(([rx, ry, rz, arc], i) => (
                    <mesh key={i} rotation={[rx, ry, rz]} scale={10.08} userData={{ noAO: true }}>
                      <torusGeometry args={[1, 0.012 + breakup * 0.03, 5, 24, arc * clamp((tw - HIT29) / 3 + 0.3, 0.3, 1)]} />
                      <meshBasicMaterial color={i % 2 === 0 ? "#ff7a22" : "#ffe082"} toneMapped={false} />
                    </mesh>
                  ))}
                </group>
              )}
            </group>
          )}

          {/* Lifting Tectonic Continents (#30-#31) -> Full 360° Explosive Planetary Crust Shatter (#32)! */}
          {(breakup > 0.02 || k32 >= 0) && (
            <group>
              {/* Glowing Exposed Molten Iron Core fading after #32 shatter */}
              {k32 >= 0 && k32 < 4.5 && (
                <mesh scale={Math.max(0.5, 5.2 * (1 - k32 / 4.5))} userData={{ noAO: true }}>
                  <icosahedronGeometry args={[1, 2]} />
                  <meshBasicMaterial
                    color="#fff4c4"
                    transparent
                    opacity={Math.max(0, 1 - k32 / 4.5)}
                    toneMapped={false}
                  />
                </mesh>
              )}
              {/* 10 Massive Glowing Planetary Megachunks drifting majestically apart on #32! */}
              {k32 >= 0 &&
                megaChunks.map((m, i) => {
                  const lift = 4.2 + Math.pow(k32, 0.72) * m.spd * 2.8;
                  return (
                    <mesh
                      key={`mc${i}`}
                      position={[
                        Math.cos(m.th) * Math.cos(m.ph) * lift,
                        Math.sin(m.ph) * lift,
                        Math.sin(m.th) * Math.cos(m.ph) * lift,
                      ]}
                      rotation={[k32 * 0.35 + i, k32 * 0.28 + m.th, i * 0.5]}
                      scale={m.sz}
                    >
                      <dodecahedronGeometry args={[1, 0]} />
                      <meshStandardMaterial
                        color="#3b261e"
                        emissive={i % 2 === 0 ? "#ff681e" : "#ff9632"}
                        emissiveIntensity={Math.max(0.35, 1.5 - k32 * 0.12)}
                        flatShading
                        roughness={0.85}
                      />
                    </mesh>
                  );
                })}
              {crustPlates.map((p, i) => {
                const lift = k32 >= 0 ? 7.5 + Math.pow(k32, 0.70) * p.spd * 3.1 : 10.0 + breakup * 3.4 * (0.4 + (i % 5) * 0.15);
                const rotAmt = k32 >= 0 ? k32 * 0.55 : breakup * 0.4;
                return (
                  <mesh
                    key={i}
                    position={[
                      Math.cos(p.th) * Math.cos(p.ph) * lift,
                      Math.sin(p.ph) * lift,
                      Math.sin(p.th) * Math.cos(p.ph) * lift,
                    ]}
                    rotation={[rotAmt + i, rotAmt * 0.7 + p.th, i * 0.4]}
                  >
                    <boxGeometry args={[p.w, p.h, p.d]} />
                    <meshStandardMaterial
                      color={p.hot ? "#4a241c" : "#3a332f"}
                      emissive={p.hot ? "#ff621c" : "#d93a14"}
                      emissiveIntensity={k32 >= 0 ? Math.max(0.25, 1.4 - k32 * 0.14) : 0.65 + magmaGlow * 0.6}
                      flatShading
                      roughness={0.85}
                    />
                  </mesh>
                );
              })}
            </group>
          )}

          {/* Punch #26-#27 Global Ocean Steam Veil expanding off Earth */}
          {steamShell > 0.02 && (
            <mesh scale={10.4 + steam * 0.5 + steamOff * 7.5} userData={{ noAO: true }}>
              <sphereGeometry args={[1, 32, 24]} />
              <meshBasicMaterial
                color="#eef8ff"
                transparent
                opacity={steamShell * 0.7}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
          )}

          {/* Punch #28-#31 Global Magma Glow Overlay */}
          {magmaGlow > 0.02 && k32 < 0.8 && (
            <mesh scale={10.12} userData={{ noAO: true }}>
              <sphereGeometry args={[1, 32, 24]} />
              <meshBasicMaterial
                color="#ff541a"
                transparent
                opacity={magmaGlow * 0.45 * (k32 > 0 ? Math.max(0, 1 - k32 / 0.8) : 1)}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
          )}

          {/* PUNCH #32 COLOSSAL PLANET-SHATTERING SHOCKWAVE SPHERE & GLOWING DEBRIS RING! */}
          {k32 >= 0 && (
            <group>
              {/* Blinding initial core shockwave ring tearing through Earth */}
              {k32 < 3.6 && (
                <>
                  <mesh rotation={[Math.PI * 0.36, 0.2, 0]} scale={10 + Math.pow(k32, 0.58) * 34} userData={{ noAO: true }}>
                    <ringGeometry args={[0.88, 1.0, 64]} />
                    <meshBasicMaterial
                      color="#7fe9ff"
                      transparent
                      opacity={Math.pow(1 - k32 / 3.6, 1.35) * 0.95}
                      side={THREE.DoubleSide}
                      blending={THREE.AdditiveBlending}
                      depthWrite={false}
                      toneMapped={false}
                    />
                  </mesh>
                  <mesh rotation={[-Math.PI * 0.25, 0.4, 0]} scale={8 + Math.pow(k32, 0.52) * 28} userData={{ noAO: true }}>
                    <ringGeometry args={[0.92, 1.0, 56]} />
                    <meshBasicMaterial
                      color="#ffffff"
                      transparent
                      opacity={Math.pow(1 - k32 / 3.6, 1.6) * 0.9}
                      side={THREE.DoubleSide}
                      blending={THREE.AdditiveBlending}
                      depthWrite={false}
                      toneMapped={false}
                    />
                  </mesh>
                </>
              )}
              {/* Glowing molten core shards expanding gently into an orbital ring */}
              {coreShards.map((s, i) => {
                const r = 6.5 + Math.pow(k32, 0.72) * s.spd * 3.8;
                return (
                  <mesh
                    key={i}
                    position={[
                      Math.cos(s.th) * Math.cos(s.ph) * r,
                      Math.sin(s.ph) * r * 0.65,
                      Math.sin(s.th) * Math.cos(s.ph) * r,
                    ]}
                    rotation={[k32 * 0.8 + i, k32 * 0.5, i]}
                    scale={s.sz}
                    userData={{ noAO: true }}
                  >
                    <icosahedronGeometry args={[1, 0]} />
                    <meshBasicMaterial color={s.hot ? "#ff9248" : "#ff4b2b"} toneMapped={false} />
                  </mesh>
                );
              })}
            </group>
          )}

          {/* The Moon, beyond the debris */}
          <mesh position={[-62, 16, -150]}>
            <sphereGeometry args={[2.7, 32, 24]} />
            <meshStandardMaterial color="#bdb8b0" roughness={0.95} />
          </mesh>

          <PovSpaceArms
            camPos={camPos}
            camLook={camLook}
            near={0.2}
            fist={fist}
            lFist={L_FIST}
            glow={tw >= HIT31 - 1 && !rewinding ? 1.0 : 0.5}
            glowColor="#7fe9ff"
            watch={1}
          />

          <PostFX ao={0} strength={0.48} radius={0.52} threshold={0.80} sanitize />
        </ThreeCanvas>
      </ImpactFrameWrapper>

      {/* Watch face: the Lorentz factor (diegetic, on Fred's wrist) */}
      {!rewinding && t < L47.start && (
        <div style={{ position: "absolute", left: `${watchX * 100}%`, top: `${watchY * 100}%`, transform: "translate(-50%, -150%)", fontFamily: "JetBrains Mono, Consolas, monospace", fontSize: 30, color: "#bff6ff", background: "rgba(6,18,30,0.82)", padding: "6px 14px", borderRadius: 8, border: "2px solid #3fb8d8", whiteSpace: "nowrap" }}>
          γ = {fmtGamma(gamma)}
        </div>
      )}
      {/* 32-dot recap */}
      {recapA > 0.01 && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 230, display: "flex", justifyContent: "center", alignItems: "center", gap: 10, opacity: recapA }}>
          {Array.from({ length: 32 }, (_, i) => (
            <div key={i} style={{ width: 18, height: 18, borderRadius: 9, background: i < lit ? (i < 16 ? "#7fe9ff" : "#ffb36b") : "rgba(255,255,255,0.18)", boxShadow: i < lit ? "0 0 12px rgba(127,233,255,0.8)" : "none" }} />
          ))}
          <div style={{ width: 30, height: 52, borderRadius: 10, marginLeft: 16, background: lit >= 32 ? "#d8382f" : "rgba(216,56,47,0.25)", border: "3px solid #2a1a14" }} />
        </div>
      )}
      {/* Rewind cue (echoes the hook's rewind) */}
      {rewinding && rewU < 0.99 && (
        <div style={{ position: "absolute", right: 60, top: 44, fontFamily: "JetBrains Mono, Consolas, monospace", fontSize: 44, color: "#ffffff", opacity: 0.55 + 0.45 * Math.sin(t * 10) }}>◀◀</div>
      )}
      {/* Soft bright rewind flash leading cleanly into sunlit gym callback */}
      {rewindFlash > 0.01 && (
        <AbsoluteFill style={{ backgroundColor: `rgba(235, 250, 255, ${rewindFlash.toFixed(2)})`, pointerEvents: "none" }} />
      )}

      <V010Hud punchNum={hudPunchW} sinceHit={sinceHit} opacity={t > L47.start ? Math.max(0, 1 - (t - L47.start) / 0.8) : 1} />
    </AbsoluteFill>
  );
};
