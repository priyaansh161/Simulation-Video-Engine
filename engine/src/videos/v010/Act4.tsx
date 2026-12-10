// AWKWARD SCALE 10 · ACT 4 (Engine v5.4 — Unbroken PlanetPullOut India Ascent, Relativistic Fusion & Chicxulub):
//   - Starts PIXEL-EXACT at SEAM_3_4_ALT = 1,800 m over Mumbai Harbor (matching Act 3 last frame!)
//   - Continuous unbroken recoil ascent 1.8 km -> 18,500 km whole Earth orbit (official world_ind.json India boundaries!)
//   - Punches #13-#15 (100 TJ Hiroshima -> 10 PJ Western Ghats shaved -> purple stratosphere!)
//   - Mid-video physics twist — Punch #16 (100 PJ, 69.1% c): RELATIVISTIC ATMOSPHERIC NUCLEAR FUSION!
//   - Punch #17 (1 EJ, 97.8% c, 4.8x Tsar Bomba · Tier 4 Extreme Sakuga 0.92, 3 frames): Kicks Fred into low Earth orbit!
//   - Punches #18-#22 (10 EJ -> 100 ZJ): Glowing orange tectonic fissures tear across India + cloud-stripping globe shock ring!
//   - Punch #23 (1 YJ, 2.4x Chicxulub · Tier 5 Sakuga 0.96, 4 frames): Molten ejecta plume shoots into orbit -> 6.5 s spectacle
//     stretch settling pixel-locked at SEAM_4_5_ALT = 18,500 km (exact seam into Act 5 frame 0!).
import React, { useMemo } from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { AimedCamera } from "../../three/AimedCamera";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { PlanetPullOut, altAt } from "../../worlds/PlanetPullOut";
import { surfaceMat } from "../../three/Flat";
import { ImpactFrameWrapper, type ImpactFrameSpec } from "../../kit/ImpactFrame";
import { at } from "../../lib/voice";
import type { V3 } from "../../physics/sim";
import {
  ACT4_SEQ,
  SEAM_3_4_ALT,
  SEAM_4_5_ALT,
  VO_TRACKS,
  linePlacement,
  orbitalSkyAt,
  pullOutCamSeam,
  shotOf,
} from "./data";
import { V010Hud } from "./Hud";
import { V010MusicBed, V010Sfx, V010Voice, type V010Cue } from "./VoiceTrack";

export const ACT4_DURATION = ACT4_SEQ.duration;

const S_P14  = shotOf(ACT4_SEQ.shots, "p14_15_ghat");
const S_P16  = shotOf(ACT4_SEQ.shots, "p16_twist");
const L30 = linePlacement(ACT4_SEQ.lines, "L030");
const L33 = linePlacement(ACT4_SEQ.lines, "L033");
const S_P17  = shotOf(ACT4_SEQ.shots, "p17_tsar");
const S_P18  = shotOf(ACT4_SEQ.shots, "p18_quake");
const S_P19  = shotOf(ACT4_SEQ.shots, "p19_20_zj");
const S_P21  = shotOf(ACT4_SEQ.shots, "p21_22_ring");
const S_P23  = shotOf(ACT4_SEQ.shots, "p23_chicx");

const L31 = linePlacement(ACT4_SEQ.lines, "L031");
const L32 = linePlacement(ACT4_SEQ.lines, "L032");
const L34 = linePlacement(ACT4_SEQ.lines, "L034");
const L35 = linePlacement(ACT4_SEQ.lines, "L035");
const L36 = linePlacement(ACT4_SEQ.lines, "L036");
const L37 = linePlacement(ACT4_SEQ.lines, "L037");
const L38 = linePlacement(ACT4_SEQ.lines, "L038");
const L39 = linePlacement(ACT4_SEQ.lines, "L039");

// Exact word-synced punch triggers across the orbital climb!
const HIT13 = L31.start + at(VO_TRACKS.L031, "thirteen");
const HIT14 = L32.start + at(VO_TRACKS.L032, "fourteen");
const HIT15 = L32.start + at(VO_TRACKS.L032, "Fifteen");
const HIT16 = L34.start + at(VO_TRACKS.L034, "fusion") - 0.35;
const HIT17 = L35.start + at(VO_TRACKS.L035, "seventeen");
const HIT18 = L36.start + at(VO_TRACKS.L036, "eighteen");
const HIT19 = L37.start + at(VO_TRACKS.L037, "nineteen");
const HIT20 = L37.start + at(VO_TRACKS.L037, "twenty");
const HIT21 = L38.start + at(VO_TRACKS.L038, "twenty-one");
const HIT22 = L38.start + at(VO_TRACKS.L038, "twenty-two");
const HIT23 = L39.start + at(VO_TRACKS.L039, "twenty-three");

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const smooth = (u: number) => { const c = clamp(u, 0, 1); return c * c * (3 - 2 * c); };

/** One limb segment (box) from a to b in camera space. */
export const Seg: React.FC<{ a: V3; b: V3; w: number; color: string }> = ({ a, b, w, color }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const d = B.clone().sub(A);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.clone().normalize());
  const m = A.clone().add(B).multiplyScalar(0.5);
  return (
    <mesh position={[m.x, m.y, m.z]} quaternion={q} material={surfaceMat(color, "matte")}>
      <boxGeometry args={[w, w, d.length()]} />
    </mesh>
  );
};

/** v2 POV in space: Fred's own arms enter from the bottom of frame (sleeves from the shoulders), right fist punches
 *  down at the planet, left wrist carries the watch. Built in camera space, scaled to the near plane. */
export const PovSpaceArms: React.FC<{ camPos: V3; camLook: V3; near: number; fist: V3; glow: number; glowColor: string; watch: number; lFist?: V3 }> = ({
  camPos, camLook, near, fist, glow, glowColor, watch, lFist = [-0.3, -0.4, -0.58],
}) => {
  const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...camPos), new THREE.Vector3(...camLook), new THREE.Vector3(0, 1, 0));
  const q = new THREE.Quaternion().setFromRotationMatrix(m);
  const s = near * 5;
  const SLEEVE = "#2196f3", SKIN = "#e0ac82";
  const rSh: V3 = [0.46, -0.66, 0.08];
  const rEl: V3 = [lerp(rSh[0], fist[0], 0.55) + 0.04, lerp(rSh[1], fist[1], 0.55) - 0.03, lerp(rSh[2], fist[2], 0.55)];
  const lSh: V3 = [-0.46, -0.66, 0.08];
  const lEl: V3 = [lerp(lSh[0], lFist[0], 0.5) - 0.06, lerp(lSh[1], lFist[1], 0.5) - 0.04, lerp(lSh[2], lFist[2], 0.5)];
  return (
    <group position={camPos} quaternion={q} scale={s}>
      <Seg a={rSh} b={rEl} w={0.13} color={SLEEVE} />
      <Seg a={rEl} b={fist} w={0.105} color={SKIN} />
      <mesh position={fist} material={surfaceMat(SKIN, "matte")}><boxGeometry args={[0.14, 0.14, 0.14]} /></mesh>
      {glow > 0.02 && (
        <mesh position={fist} userData={{ noAO: true }}>
          <icosahedronGeometry args={[0.1 + glow * 0.09, 1]} />
          <meshBasicMaterial color={glowColor} transparent opacity={0.55 * glow} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
      <Seg a={lSh} b={lEl} w={0.13} color={SLEEVE} />
      <Seg a={lEl} b={lFist} w={0.105} color={SKIN} />
      <mesh position={lFist} material={surfaceMat(SKIN, "matte")}><boxGeometry args={[0.13, 0.13, 0.13]} /></mesh>
      {/* watch */}
      <mesh position={[lerp(lEl[0], lFist[0], 0.72), lerp(lEl[1], lFist[1], 0.72) + 0.05, lerp(lEl[2], lFist[2], 0.72)]} userData={{ noAO: true }}>
        <boxGeometry args={[0.09, 0.03, 0.07]} />
        <meshBasicMaterial color={watch > 0.5 ? "#bff6ff" : "#5fd8f0"} toneMapped={false} />
      </mesh>
    </group>
  );
};

/** Mushroom cloud of fixed physical size (metres) rising from the strike point. */
const Mushroom: React.FC<{ k: number; height: number; seed: number }> = ({ k, height, seed }) => {
  if (k < 0) return null;
  const rise = 1 - Math.exp(-k / 2.2);
  const h = height * rise;
  const capR = height * 0.32 * (0.4 + 0.6 * rise);
  const fade = clamp(1 - (k - 9) / 4, 0, 1);
  const off = (seed % 3) * height * 0.25;
  return (
    <group position={[off, 0, -off * 0.6]}>
      <mesh position={[0, h * 0.45, 0]} userData={{ noAO: true }}>
        <cylinderGeometry args={[capR * 0.22, capR * 0.38, h * 0.9, 14]} />
        <meshStandardMaterial color="#d9cfc4" transparent opacity={0.85 * fade} roughness={1} depthWrite={false} />
      </mesh>
      <mesh position={[0, h, 0]} scale={[1, 0.55, 1]} userData={{ noAO: true }}>
        <sphereGeometry args={[capR, 20, 14]} />
        <meshStandardMaterial color={k < 0.8 ? "#ffd7a0" : "#efe6dc"} emissive="#ff8a3c" emissiveIntensity={Math.max(0, 0.9 - k * 0.3)} transparent opacity={0.9 * fade} roughness={1} depthWrite={false} />
      </mesh>
      <mesh position={[0, h * 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={capR * (1.2 + k * 0.9)} userData={{ noAO: true }}>
        <ringGeometry args={[0.85, 1.0, 48]} />
        <meshBasicMaterial color="#f4efe6" transparent opacity={0.6 * clamp(1 - k / 5, 0, 1)} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
};

const ACT4_SFX: V010Cue[] = [
  { at: 0, file: "sfx/v001_wind_high.mp3", volume: 0.42, duration: S_P17.start },
  { at: S_P17.start, file: "sfx/space_ambience.mp3", volume: 0.45, duration: ACT4_DURATION - S_P17.start },
  { at: HIT13 - 0.06, file: "sfx/v004_red_blast.mp3", volume: 0.85, duration: 3.4 },
  { at: HIT15 - 0.06, file: "sfx/sonic_boom.mp3", volume: 0.88, duration: 3.2 },
  { at: HIT16 - 0.08, file: "sfx/v003_plasma_furnace.mp3", volume: 0.92, duration: 5.5 },
  { at: HIT17 - 0.08, file: "sfx/v004_purple_clash.mp3", volume: 0.98, duration: 4.4 },
  { at: HIT18 - 0.08, file: "sfx/v003_structural_groan.mp3", volume: 0.82, duration: 4.5 },
  { at: HIT23 - 0.08, file: "sfx/v009_gravity_snap_impact.mp3", volume: 1.0, duration: 5.2 },
];

export const V010Act4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Gradual Impact Frame Ladder:
  //   #17 Tsar Bomba = Tier 4 Extreme Sakuga (0.92, 3 frames)
  //   #23 Chicxulub  = Tier 5 Max Sakuga (0.96, 4 frames, darkScene: true!)
  const impacts: ImpactFrameSpec[] = [
    { atFrame: Math.round(HIT16 * fps), intensity: 0.86, durationFrames: 2, cx: 0.50, cy: 0.52, darkScene: true, seed: "a4p16" },
    { atFrame: Math.round(HIT17 * fps), intensity: 0.92, durationFrames: 3, cx: 0.50, cy: 0.52, darkScene: true, seed: "a4p17" },
    { atFrame: Math.round(HIT23 * fps), intensity: 0.96, durationFrames: 4, cx: 0.50, cy: 0.50, darkScene: true, seed: "a4p23" },
  ];

  // Unbroken log-smooth altitude curve (1,800 m -> 18,500 km whole Earth globe!)
  const alt = altAt(t, [
    [0, SEAM_3_4_ALT],
    [L30.end + 0.3, 70_000],   // NEW-1: "Mumbai is a grey smudge now" — the fist covers the whole city
    [S_P14.start, 110_000],
    [S_P16.start, 180_000],
    [S_P17.start, 320_000],
    [S_P18.start, 880_000],
    [S_P19.start, 2_400_000],
    [S_P21.start, 6_200_000],
    [S_P23.start, 11_500_000],
    [ACT4_DURATION, SEAM_4_5_ALT],
  ]);

  const cam = pullOutCamSeam(alt);
  const heat = clamp((t - HIT16) / Math.max(1, ACT4_DURATION - HIT16), 0, 1);
  const sky = orbitalSkyAt(alt, heat * 0.55);

  // Expanding surface devastation / shockwave radius scaled cleanly to altitude (never flat blocks!)
  const rHole = Math.max(120, alt * 0.22);

  // Expanding planetary shockwave pulse rings triggered on every major milestone hit!
  const hitTimes = [
    { at: HIT13, col: "#ffd494", life: 3.5 },
    { at: HIT15, col: "#ffaa66", life: 3.5 },
    { at: HIT16, col: "#8cefff", life: 4.5 }, // Relativistic blue-white air fusion!
    { at: HIT17, col: "#ff6e88", life: 4.8 }, // 4.8x Tsar Bomba!
    { at: HIT18, col: "#ff8833", life: 4.5 }, // Mag 9.5 Indian crust cracks!
    { at: HIT21, col: "#d6f4ff", life: 5.5 }, // Cloud-stripping globe shockwave!
    { at: HIT23, col: "#ff5a6e", life: 6.5 }, // 2.4x Chicxulub molten plume!
  ];

  // Jagged multi-segment fractal tectonic magma cracks radiating across India from Punch #18 onward (no wagon-wheel sticks!)
  const fissures = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => {
        const baseAng = (i / 10) * Math.PI * 2 + (random(`fisA${i}`) - 0.5) * 0.45;
        const segs: { x0: number; z0: number; x1: number; z1: number; w: number }[] = [];
        let cx = 0;
        let cz = 0;
        let ang = baseAng;
        for (let s = 0; s < 5; s++) {
          const step = 0.22 + random(`fisS${i}_${s}`) * 0.26;
          ang += (random(`fisD${i}_${s}`) - 0.5) * 0.75;
          const nx = cx + Math.cos(ang) * step;
          const nz = cz + Math.sin(ang) * step;
          segs.push({ x0: cx, z0: cz, x1: nx, z1: nz, w: 0.022 * (1 - s * 0.14) });
          cx = nx;
          cz = nz;
        }
        return segs;
      }),
    [],
  );

  // v2 POV fist: rests low-right, drives down at each hit, and at NEW-1 is held out over Mumbai (it covers the city).
  const hits = [HIT13, HIT14, HIT15, HIT16, HIT17, HIT18, HIT19, HIT20, HIT21, HIT22, HIT23];
  const REST: V3 = [0.24, -0.25, -0.64];
  const OUT: V3 = [0.1, -0.13, -0.92];
  const COVER: V3 = [0.0, -0.02, -0.78];
  let fist: V3 = [REST[0], REST[1] + Math.sin(t * 1.3) * 0.01, REST[2]];
  const coverU = smooth((t - (L30.end + 0.05)) / 0.8) * (1 - smooth((t - (L31.start - 0.5)) / 0.6));
  fist = [lerp(fist[0], COVER[0], coverU), lerp(fist[1], COVER[1], coverU), lerp(fist[2], COVER[2], coverU)];
  // During L034 the fist rises into view and the air around the knuckles starts to glow (fusion builds).
  const fusionU = smooth((t - L34.start) / Math.max(1, HIT16 - L34.start)) * (1 - smooth((t - HIT16 - 0.2) / 0.8));
  const RAISE: V3 = [0.06, -0.16, -0.72];
  fist = [lerp(fist[0], RAISE[0], fusionU), lerp(fist[1], RAISE[1], fusionU), lerp(fist[2], RAISE[2], fusionU)];
  for (const h of hits) {
    const d = t - h;
    if (d > -0.35 && d < 0.6) {
      const u = d < 0 ? smooth((d + 0.35) / 0.35) : 1 - smooth(d / 0.6);
      fist = [lerp(fist[0], OUT[0], u), lerp(fist[1], OUT[1], u), lerp(fist[2], OUT[2], u)];
    }
  }
  // Punch 17 anime beat: knuckles glow blue, then white, in slow build; star flash whites out the frame.
  const build17 = smooth((t - (HIT17 - 1.8)) / 1.8);
  const glow = t < HIT16 ? 0.35 + 0.65 * fusionU : t < HIT17 + 0.2 ? 0.55 + 0.45 * build17 : 0.5;
  const glowColor = build17 > 0.6 ? "#ffffff" : "#7fe9ff";
  const starFlash = t >= HIT17 ? clamp(1 - (t - HIT17 - 0.25) / 1.8, 0, 1) : 0;
  const quiet = t >= L33.end && t < L34.start; // two seconds of near silence: watch glows

  const hudPunch =
    t >= HIT23 ? 23 :
    t >= HIT22 ? 22 :
    t >= HIT21 ? 21 :
    t >= HIT20 ? 20 :
    t >= HIT19 ? 19 :
    t >= HIT18 ? 18 :
    t >= HIT17 ? 17 :
    t >= HIT16 ? 16 :
    t >= HIT15 ? 15 :
    t >= HIT14 ? 14 :
    t >= HIT13 ? 13 : 12;

  return (
    <AbsoluteFill style={{ backgroundColor: "#040914" }}>
      <V010Voice lines={ACT4_SEQ.lines} />
      <V010Sfx cues={ACT4_SFX} lines={ACT4_SEQ.lines} />
      <V010MusicBed src="music/v004_battle_tension.mp3" volume={0.056} />

      <ImpactFrameWrapper frame={frame} impacts={impacts}>
        <ThreeCanvas
          width={1920}
          height={1080}
          shadows="percentage"
          dpr={1}
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <AimedCamera makeDefault position={cam.pos} look={[cam.look[0] + Math.sin(t * 37) * alt * 0.006 * build17 * (t < HIT17 ? 1 : 0), cam.look[1], cam.look[2] + Math.sin(t * 29 + 1) * alt * 0.006 * build17 * (t < HIT17 ? 1 : 0)]} fov={cam.fov} near={cam.near} far={cam.far} />
          <FrameKick />
          {/* Full sunlit-to-orbital lighting so PlanetPullOut India coastlines & Earth render BRIGHT & VIBRANT! */}
          <ambientLight intensity={0.64} color="#dceeff" />
          <hemisphereLight args={["#9ad4ff", "#5c7058", 0.74]} />
          <directionalLight position={[-1.4e7, 2.2e7, 1.2e7]} intensity={2.35} color="#fff3dc" />

          {/* Unbroken Engine v5.0 PlanetPullOut over official world_ind.json India coastlines (ZERO tornado spiral!) */}
          <PlanetPullOut
            alt={alt}
            cam={cam.pos}
            far={cam.far}
            vt={t}
            sky={sky}
            inner={200}
          />

          {/* Glowing Expanding Shockwave Rings & Relativistic Fusion Flash anchored on Mumbai epicenter! */}
          {hitTimes.map((h, i) => {
            const hk = t - h.at;
            if (hk < 0 || hk > h.life) return null;
            const hf = hk / h.life;
            const ringR = alt * (0.08 + Math.pow(hf, 0.52) * 0.62);
            const alpha = Math.pow(1 - hf, 1.45) * 0.92;
            return (
              <group key={i} position={[0, Math.max(40, alt * 0.004), 0]}>
                <mesh rotation={[-Math.PI / 2, 0, 0]} scale={ringR} userData={{ noAO: true }}>
                  <ringGeometry args={[0.88, 1.0, 56]} />
                  <meshBasicMaterial
                    color={h.col}
                    transparent
                    opacity={alpha}
                    side={THREE.DoubleSide}
                    blending={THREE.AdditiveBlending}
                    depthWrite={false}
                    toneMapped={false}
                  />
                </mesh>
                {/* Blinding relativistic fusion / Chicxulub core glow */}
                {hk < 1.1 && (
                  <mesh scale={alt * 0.035 * (1 - hk / 1.1)} userData={{ noAO: true }}>
                    <sphereGeometry args={[1, 20, 14]} />
                    <meshBasicMaterial
                      color="#ffffff"
                      transparent
                      opacity={(1 - hk / 1.1) * 0.88}
                      blending={THREE.AdditiveBlending}
                      depthWrite={false}
                      toneMapped={false}
                    />
                  </mesh>
                )}
              </group>
            );
          })}

          {/* Jagged Fractal Orange Tectonic Magma Cracks curving cleanly along Earth's sphere (NEVER protruding into space!) */}
          {t >= HIT18 && (
            <group position={[0, 0, 0]}>
              {fissures.map((chain, ci) => {
                const grow = clamp((t - HIT18 - ci * 0.08) / 3.2, 0, 1);
                const scaleR = Math.min(2_100_000, rHole * 1.25);
                return chain.map((seg, si) => {
                  const f = clamp(grow * 5 - si, 0, 1);
                  if (f <= 0) return null;
                  const mx = (seg.x0 + (seg.x1 - seg.x0) * f * 0.5) * scaleR;
                  const mz = (seg.z0 + (seg.z1 - seg.z0) * f * 0.5) * scaleR;
                  const dist = Math.hypot(mx, mz);
                  if (dist > 3_400_000) return null;
                  const yCurve = -(dist * dist) / (2 * 6_371_000) + Math.max(160, alt * 0.002);
                  const len = Math.hypot(seg.x1 - seg.x0, seg.z1 - seg.z0) * scaleR * f;
                  const ang = Math.atan2(seg.z1 - seg.z0, seg.x1 - seg.x0);
                  const w = Math.max(300, Math.min(26_000, scaleR * seg.w * 0.5));
                  return (
                    <mesh key={`${ci}_${si}`} position={[mx, yCurve, mz]} rotation={[0, -ang, 0]} userData={{ noAO: true }}>
                      <boxGeometry args={[len, w * 0.35, w]} />
                      <meshBasicMaterial color={si < 2 ? "#ffae3b" : "#ff5a1f"} toneMapped={false} />
                    </mesh>
                  );
                });
              })}
            </group>
          )}

          {/* Molten Ejecta Plume erupting straight into orbit on Punch #23 Chicxulub! */}
          {t >= HIT23 && (
            <group position={[0, 0, 0]}>
              {Array.from({ length: 32 }, (_, i) => {
                const pk = t - HIT23;
                const ang = (i / 32) * Math.PI * 2 + random(`ejA${i}`) * 0.3;
                const rad = (i % 4 === 0 ? 0.01 + random(`ejR${i}`) * 0.05 : 0.04 + random(`ejR${i}`) * 0.22) * alt * Math.min(1, pk / 4.5);
                const h = (i % 4 === 0 ? 0.6 + random(`ejH${i}`) * 0.9 : 0.08 + random(`ejH${i}`) * 0.38) * alt * Math.pow(Math.min(1, pk / 4.0), 0.7);
                const sz = alt * (0.006 + random(`ejZ${i}`) * 0.009);
                return (
                  <mesh key={i} position={[Math.cos(ang) * rad, h, Math.sin(ang) * rad]} rotation={[pk * 2 + i, i, pk]} userData={{ noAO: true }}>
                    <icosahedronGeometry args={[sz, 0]} />
                    <meshBasicMaterial color={i % 3 === 0 ? "#fff0a8" : "#ff6b22"} toneMapped={false} />
                  </mesh>
                );
              })}
            </group>
          )}

          <Mushroom k={t - HIT13} height={16_000} seed={0} />
          <Mushroom k={t - HIT14} height={26_000} seed={1} />
          <Mushroom k={t - HIT15} height={42_000} seed={2} />

          <PovSpaceArms camPos={cam.pos} camLook={cam.look} near={cam.near} fist={fist} glow={glow} glowColor={glowColor} watch={quiet ? 1 : 0} />

          <PostFX ao={0} strength={0.44} radius={0.48} threshold={0.82} sanitize />
        </ThreeCanvas>
      </ImpactFrameWrapper>

      {starFlash > 0 && <AbsoluteFill style={{ backgroundColor: "#ffffff", opacity: starFlash }} />}
      <V010Hud punchNum={hudPunch} sinceHit={t - (hits.filter((h) => h <= t).pop() ?? -99)} opacity={1 - starFlash} />
    </AbsoluteFill>
  );
};
