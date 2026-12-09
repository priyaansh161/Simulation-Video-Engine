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
import { ArticulatedFred, posePunch, poseSpaceBrace } from "../../three/ArticulatedFred";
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

const S_P13  = shotOf(ACT4_SEQ.shots, "p13_hiro");
const S_P14  = shotOf(ACT4_SEQ.shots, "p14_15_ghat");
const S_P16  = shotOf(ACT4_SEQ.shots, "p16_twist");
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
    { atFrame: Math.round(HIT17 * fps), intensity: 0.92, durationFrames: 3, cx: 0.50, cy: 0.52, darkScene: true, seed: "a4p17" },
    { atFrame: Math.round(HIT23 * fps), intensity: 0.96, durationFrames: 4, cx: 0.50, cy: 0.50, darkScene: true, seed: "a4p23" },
  ];

  // Unbroken log-smooth altitude curve (1,800 m -> 18,500 km whole Earth globe!)
  const alt = altAt(t, [
    [0, SEAM_3_4_ALT],
    [S_P14.start, 14_000],
    [S_P16.start, 68_000],
    [S_P17.start, 240_000],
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

  // Camera-space foreground articulated Fred silhouette cleanly framed in lower-left during Relativistic Fusion (#16-#17)!
  const showHeroFred = t >= S_P16.start + 1.2 && t <= S_P17.start + 6.5;
  const fredScale = Math.max(0.4, cam.near * 1.32);
  const camVec = useMemo(() => {
    const p = new THREE.Vector3(...cam.pos);
    const l = new THREE.Vector3(...cam.look);
    const fwd = l.clone().sub(p).normalize();
    const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
    const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
    const dist = cam.near * 9.5;
    const pos = p.clone().addScaledVector(fwd, dist).addScaledVector(right, -dist * 0.30).addScaledVector(up, -dist * 0.18);
    const m = new THREE.Matrix4().lookAt(pos, l, up);
    const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromRotationMatrix(m), "YXZ");
    return { pos: [pos.x, pos.y, pos.z] as V3, rot: [e.x, e.y + Math.PI, e.z] as V3 };
  }, [cam.pos[0], cam.pos[1], cam.pos[2], cam.look[0], cam.look[1], cam.look[2], cam.near]);

  const fredPose =
    Math.abs(t - HIT16) < 0.75
      ? posePunch(clamp((t - (HIT16 - 0.55)) / 1.25, 0, 1), "downward", "grimace")
      : Math.abs(t - HIT17) < 0.75
        ? posePunch(clamp((t - (HIT17 - 0.55)) / 1.25, 0, 1), "downward", "grimace")
        : poseSpaceBrace(t, t > HIT17 - 1.5 && t < HIT17 ? 0.85 : 0.25);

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

  const accentText =
    t >= HIT23 ? "2.4× CHICXULUB EJECTA PLUME" :
    t >= HIT21 ? "GLOBE-WRAPPING SHOCKWAVE RING" :
    t >= HIT18 ? "TECTONIC CRUST FRACTURING" :
    t >= HIT17 ? "4.8× TSAR BOMBA · LOW EARTH ORBIT" :
    t >= HIT16 ? "69.1% c · ATMOSPHERIC NUCLEAR FUSION" :
    t >= HIT13 ? "1.6× HIROSHIMA · MUMBAI BAY" : undefined;

  return (
    <AbsoluteFill style={{ backgroundColor: "#040914" }}>
      <V010Voice lines={ACT4_SEQ.lines} />
      <V010Sfx cues={ACT4_SFX} lines={ACT4_SEQ.lines} />
      <V010MusicBed src="music/v004_battle_overdrive.mp3" volume={0.056} />

      <ImpactFrameWrapper frame={frame} impacts={impacts}>
        <ThreeCanvas
          width={1920}
          height={1080}
          shadows="percentage"
          dpr={1}
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <AimedCamera makeDefault position={cam.pos} look={cam.look} fov={cam.fov} near={cam.near} far={cam.far} />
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

          {/* Glowing Volcanic/Plasma Impact Caldera hugging curved Earth surface (fades in smoothly after seam & capped cleanly on globe!) */}
          {t > 1.2 && (
            <mesh position={[0, Math.max(40, alt * 0.002), 0]} rotation={[-Math.PI / 2, 0, 0]} userData={{ noAO: true }}>
              <circleGeometry args={[Math.min(1_250_000, Math.max(80, rHole * (t >= HIT16 ? 0.45 : 0.30))), 36]} />
              <meshBasicMaterial
                color={t >= HIT16 ? "#ff7228" : "#ffe6b8"}
                transparent
                opacity={(t >= HIT16 ? 0.72 : 0.45) * clamp((t - 1.2) / 1.5, 0, 1)}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
          )}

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
                  <mesh scale={alt * 0.14 * (1 - hk / 1.1)} userData={{ noAO: true }}>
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
                const grow = clamp((t - HIT18) / 3.5, 0, 1);
                const scaleR = Math.min(2_100_000, rHole * 1.25) * grow;
                return chain.map((seg, si) => {
                  const mx = ((seg.x0 + seg.x1) * 0.5) * scaleR;
                  const mz = ((seg.z0 + seg.z1) * 0.5) * scaleR;
                  const dist = Math.hypot(mx, mz);
                  if (dist > 3_400_000) return null;
                  const yCurve = -(dist * dist) / (2 * 6_371_000) + Math.max(160, alt * 0.002);
                  const len = Math.hypot(seg.x1 - seg.x0, seg.z1 - seg.z0) * scaleR;
                  const ang = Math.atan2(seg.z1 - seg.z0, seg.x1 - seg.x0);
                  const w = Math.max(450, Math.min(48_000, scaleR * seg.w));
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
                const rad = (0.04 + random(`ejR${i}`) * 0.22) * alt * Math.min(1, pk / 4.5);
                const h = (0.08 + random(`ejH${i}`) * 0.38) * alt * Math.pow(Math.min(1, pk / 4.0), 0.7);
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

          {/* Foreground Hero Articulated Fred riding the recoil skyward during Relativistic Fusion (#16-#17)! */}
          {showHeroFred && (
            <ArticulatedFred
              position={camVec.pos}
              rotation={camVec.rot}
              scale={fredScale}
              pose={fredPose}
              t={t}
              wraps={false}
              fistGlow={1.0}
              fistGlowColor="#7fe9ff"
            />
          )}

          <PostFX ao={0} strength={0.44} radius={0.48} threshold={0.82} sanitize />
        </ThreeCanvas>
      </ImpactFrameWrapper>

      <V010Hud punchNum={hudPunch} accent={accentText} accentColor={t >= HIT16 ? "#ff7a90" : "#7fe9ff"} />
    </AbsoluteFill>
  );
};
