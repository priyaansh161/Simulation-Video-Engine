// AWKWARD SCALE 04 · ACT 1 (0:00 - 1:36, 96 s): "FIRST CONTACT — INFINITY MEETS THE YELLOW FLASH"
// 100% CONTINUOUS SINGLE-TAKE CAMERA — ZERO ABRUPT CUTS!
//   - Opens on sunlit Indian street (0..4.5s) gliding smoothly into Minato's eyes as Gojo descends!
//   - Every POV switch glides dynamically across the 3D battlefield (showing BOTH fighters mid-swoop).
//   - Ends at EXACT SEAMS.S1_2 state for pixel-exact zero-cut handoff into Act 2!
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { usePhysics } from "../../physics/Physics";
import { attractorField, radialBlastField } from "../../physics/fields";
import type { SceneDef, V3 } from "../../physics/sim";
import { DestructiblePieces } from "../../destructible/DestructibleWorld";
import { buildIndianSandboxCityPieces, IndianSandboxBackdrop } from "../../worlds/IndianSandboxCity";
import {
  BlockyGojo,
  BlockyMinato,
  GojoPovRig,
  MinatoPovRig,
  type GojoPovAction,
  type MinatoPovAction,
} from "../../three/AnimeFighters";
import {
  FlyingRaijinKunai,
  InfinityBarrierFX,
  PlasmaOrb,
  YellowFlashTrail,
} from "../../three/AnimePlasmaFX";
import { BedrockFissures } from "../../three/CrustAndSkyFX";
import { InfallPlasmaSwarm, VoxelExplosion } from "../../three/VoxelFX";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import {
  ACT1_DURATION,
  SEAMS,
  faceYaw,
  lerpV3,
  pulseAt,
  resolveSingleTakeCamera,
  sampleKeys,
  smoothstep,
  type PovBeat,
  type V004HudSnapshot,
} from "./data";
import { V004Hud } from "./Hud";
import { V004Audio } from "./AudioTrack";

export { ACT1_DURATION };

const PLANTED_KUNAI: { pos: V3; rot: V3; at: number }[] = [
  { pos: [-5.8, 0.28, -2.0], rot: [0.55, 0.4, 0], at: 17.5 },
  { pos: [5.4, 0.28, -4.5], rot: [0.52, -0.5, 0], at: 18.2 },
  { pos: [-7.2, 3.8, -8.0], rot: [0.1, 1.3, 0], at: 19.0 },
  { pos: [7.2, 3.9, -11.5], rot: [0.1, -1.3, 0], at: 19.8 },
  { pos: [-3.8, 1.65, 1.5], rot: [0.65, 0.2, 0], at: 20.6 },
  { pos: [4.2, 1.65, -5.5], rot: [0.65, -0.3, 0], at: 21.4 },
  { pos: [-6.4, 0.28, -17.5], rot: [0.55, 0.7, 0], at: 22.2 },
  { pos: [6.2, 0.28, -19.0], rot: [0.55, -0.7, 0], at: 23.0 },
  { pos: [-11.5, 5.2, -14.0], rot: [0.2, 1.4, 0], at: 23.8 },
  { pos: [11.5, 5.0, -14.0], rot: [0.2, -1.4, 0], at: 24.6 },
  { pos: [0.0, 0.28, -24.0], rot: [0.55, 0, 0], at: 25.4 },
  { pos: [-3.2, 0.28, -9.5], rot: [0.55, 0.3, 0], at: 26.2 },
];

// Single-take continuous POV beats (every transition swoops smoothly across 3D space!)
const ACT1_BEATS: PovBeat[] = [
  { start: 0.0,  pov: "wide" },                                       // Quiet sunny street glide-in
  { start: 3.5,  pov: "minato", glide: 2.0, arcX: 1.5, arcY: 0.8 },   // Smoothly enters Minato's eyes!
  { start: 27.5, pov: "gojo",   glide: 1.2, arcX: 2.4, arcY: 1.1 },   // Rides thrown kunai into Gojo's Infinity POV
  { start: 39.5, pov: "minato", glide: 1.1, arcX: -2.6, arcY: 1.2 },  // Swoops into Minato's Yellow Flash blitz
  { start: 53.5, pov: "gojo",   glide: 1.1, arcX: 2.2, arcY: 0.9 },   // Swoops into Gojo's eyes as Rasengan freezes!
  { start: 67.5, pov: "minato", glide: 1.1, arcX: -2.4, arcY: 1.2 },  // Swoops into Minato's crater slam & Level 2 blink
  { start: 81.5, pov: "gojo",   glide: 1.1, arcX: 2.2, arcY: 1.0 },   // Swoops into Gojo casting Lapse: Blue -> SEAM 1->2
];

function buildAct1Scene(): SceneDef {
  return {
    key: "v004-act1-single-v2",
    duration: ACT1_DURATION,
    fps: 30,
    pieces: buildIndianSandboxCityPieces(),
    fields: [
      radialBlastField({
        id: "rasengan-infinity-ring",
        origin: [0, 2.2, -12],
        at: 56.0,
        speed: 42,
        power: 32000,
        thickness: 5.5,
        loft: 0.42,
      }),
      radialBlastField({
        id: "rasengan-crater",
        origin: [0, 0.6, -12],
        at: 70.0,
        speed: 48,
        power: 50000,
        thickness: 6.0,
        loft: 0.55,
      }),
      attractorField({
        id: "lapse-blue-street",
        center: () => SEAMS.S1_2.bluePos,
        strength: (t) => (t < 84.0 ? 0 : sampleKeys([[84.0, 0], [86.5, 24000], [92.0, 48000], [96.0, 62000]], t)),
        softening: 3.2,
        swirl: 0.36,
      }),
    ],
  };
}

export const V004Act1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const scene = useMemo(buildAct1Scene, []);
  const sim = usePhysics(scene);

  // Smooth continuous fighter trajectories (ZERO discontinuous jumps — even blinks zip in 0.28s!)
  let gojoPos: V3 = [0, 2.2, -13.5];
  let minatoPos: V3 = [0, 0.05, 3.0];

  if (t < 6.0) {
    // Gojo drifts smoothly down from above Main Avenue as Minato steps onto the crosswalk
    gojoPos = lerpV3([0, 9.5, -14.0], [0, 2.2, -12.5], smoothstep(0.0, 5.5, t));
    minatoPos = lerpV3([0, 0.05, 7.5], [0, 0.05, 3.0], smoothstep(0.0, 4.2, t));
  } else if (t < 16) {
    gojoPos = [0, 2.2 + Math.sin(t * 2.4) * 0.14, -12.5];
    minatoPos = [0, 0.05, 3.0];
  } else if (t < 28) {
    const u = smoothstep(16, 28, t);
    minatoPos = [Math.sin(u * Math.PI * 2) * 3.4, 0.05, 3.0 - u * 5.8];
    gojoPos = lerpV3([0, 2.2, -12.5], [0, 2.3, -13.5], smoothstep(16, 22, t));
  } else if (t < 40) {
    gojoPos = [0, 2.3, -13.5];
    minatoPos = [-2.2, 0.05, -2.5];
  } else if (t < 54) {
    // 3 ultra-fast 0.28s Flying Raijin whip-zips along golden lightning trails!
    if (t < 41.5) minatoPos = [-2.2, 0.05, -2.5];
    else if (t < 45.0) minatoPos = lerpV3([-2.2, 0.05, -2.5], [-6.2, 0.2, -11.5], smoothstep(41.5, 41.78, t));
    else if (t < 48.2) minatoPos = lerpV3([-6.2, 0.2, -11.5], [2.4, 0.8, -19.5], smoothstep(45.0, 45.28, t));
    else if (t < 49.0) minatoPos = lerpV3([2.4, 0.8, -19.5], [6.8, 4.6, -11.2], smoothstep(48.2, 48.5, t));
    else minatoPos = lerpV3([6.8, 4.6, -11.2], [0.2, 2.2, -11.2], smoothstep(49.0, 54.0, t));
    gojoPos = [0, 2.3, -13.5];
  } else if (t < 68) {
    gojoPos = [0, 2.3, -13.5];
    minatoPos = lerpV3([0.2, 2.2, -11.2], [0.0, 0.05, -5.5], smoothstep(63.5, 67.5, t));
  } else if (t < 82) {
    gojoPos = [0, 2.5, -13.5];
    if (t < 75.5) {
      minatoPos = lerpV3([0.0, 0.05, -5.5], [0.6, 0.05, -11.2], smoothstep(68.0, 71.2, t));
    } else if (t < 75.85) {
      minatoPos = lerpV3([0.6, 0.05, -11.2], [0.3, 8.8, -13.2], smoothstep(75.5, 75.85, t));
    } else {
      minatoPos = lerpV3([0.3, 8.8, -13.2], [0.2, 5.2, -13.2], smoothstep(75.85, 81.8, t));
    }
  } else {
    // Smooth ascent directly to EXACT SEAMS.S1_2 positions!
    gojoPos = lerpV3([0, 2.5, -13.5], SEAMS.S1_2.gojoPos, smoothstep(82.0, 96.0, t));
    minatoPos = lerpV3([0.2, 5.2, -13.2], SEAMS.S1_2.minatoPos, smoothstep(83.5, 96.0, t));
  }

  // Resolve continuous single-take camera across Gojo POV, Minato POV, and Opening Street Glide!
  const cam = resolveSingleTakeCamera(t, ACT1_BEATS, (pov) => {
    if (pov === "wide") {
      return {
        pos: lerpV3([4.2, 4.8, 12.5], [1.4, 2.4, 5.2], smoothstep(0, 3.8, t)),
        look: [0, 3.4, -12.5],
        fov: 56,
      };
    }
    if (pov === "gojo") {
      const look: V3 = t >= 82.0
        ? lerpV3([minatoPos[0], minatoPos[1] + 1.2, minatoPos[2]], SEAMS.S1_2.bluePos, smoothstep(83.2, 86.5, t))
        : [minatoPos[0], minatoPos[1] + 1.35, minatoPos[2]];
      return {
        pos: [gojoPos[0], gojoPos[1] + 1.65, gojoPos[2]],
        look,
        fov: t >= 28 && t < 40 ? 48 : 58,
      };
    }
    return {
      pos: [minatoPos[0], minatoPos[1] + 1.55, minatoPos[2]],
      look: [gojoPos[0], gojoPos[1] + 1.3, gojoPos[2]],
      fov: t >= 41 && t < 54 ? 64 : 58,
    };
  });

  let gojoPovAction: GojoPovAction = "idle";
  if (t >= 28 && t < 40) gojoPovAction = "flickKunai";
  else if (t >= 82) gojoPovAction = "castBlue";

  let minatoPovAction: MinatoPovAction = "gripKunai";
  if (t >= 16 && t < 28) minatoPovAction = "fanKunai";
  else if (t >= 46 && t < 54) minatoPovAction = "rasengan";
  else if (t >= 68 && t < 82) minatoPovAction = "rasengan";

  // Subtle golden flash ONLY on Flying Raijin teleports (zero hard-cut flashes!)
  const blinkFlash = pulseAt(t, [41.5, 45.0, 48.2, 75.5], 0.22);
  const activeSeals = PLANTED_KUNAI.filter((k) => t >= k.at).length;
  const chakra = sampleKeys([[0, 100], [16, 100], [28, 94], [48, 88], [68, 84], [82, 80], [96, SEAMS.S1_2.minatoChakraPct]], t);
  const dmg = sampleKeys([[0, 0], [55, 0], [58, 1.4e6], [71, 4.2e6], [85, 8.5e6], [96, SEAMS.S1_2.damageUsd]], t);

  let techniqueCallout: { text: string; color: string } | null = null;
  if (t >= 30 && t < 36) techniqueCallout = { text: "LIMITLESS · INFINITY", color: "#63ecff" };
  else if (t >= 41.5 && t < 47) techniqueCallout = { text: "FLYING RAIJIN · YELLOW FLASH", color: "#ffd23f" };
  else if (t >= 55 && t < 61) techniqueCallout = { text: "RASENGAN vs. INFINITY", color: "#38d4ff" };
  else if (t >= 75.5 && t < 80) techniqueCallout = { text: "FLYING RAIJIN · LEVEL 2", color: "#ffd23f" };
  else if (t >= 84 && t < 91) techniqueCallout = { text: "CURSED TECHNIQUE LAPSE: BLUE", color: "#2898ff" };

  const hudSnap: V004HudSnapshot = {
    pov: cam.activePov,
    hudOpacity: cam.hudOpacity,
    gojoEnergy: "∞",
    gojoState: t >= 82 ? "LAPSE: BLUE" : "INFINITY: ACTIVE",
    minatoChakraPct: chakra,
    minatoState: activeSeals > 0 ? `ACTIVE SEALS: ${activeSeals}` : "FLYING RAIJIN: READY",
    damageUsd: dmg,
    flash: blinkFlash * 0.45,
    flashColor: "#ffe46b",
    techniqueCallout,
  };

  const blueActive = t >= 83.5;
  const blueRadius = blueActive ? sampleKeys([[83.5, 0.25], [86.5, 1.45], [96.0, SEAMS.S1_2.blueRadius]], t) : 0;

  return (
    <AbsoluteFill style={{ background: "#09101d" }}>
      <ThreeCanvas width={width} height={height} shadows dpr={1}>
        <FrameKick />
        <PerspectiveCamera makeDefault position={cam.camPos} fov={cam.fov} near={0.08} far={900} onUpdate={(c) => c.lookAt(...cam.camLook)} />

        <IndianSandboxBackdrop detail={false}
          storm={sampleKeys([[0, 0], [82, 0.08], [96, SEAMS.S1_2.storm]], t)}
          night={sampleKeys([[0, 0], [96, SEAMS.S1_2.night]], t)}
          focus={[0, 2, -16]}
        />

        {sim && <DestructiblePieces sim={sim} t={t} />}

        {/* Planted Flying Raijin Kunai Field */}
        {PLANTED_KUNAI.map((k, idx) => (
          t >= k.at ? <FlyingRaijinKunai key={idx} position={k.pos} rotation={k.rot} scale={1.15} glowSeal={0.95} /> : null
        ))}

        {/* Bullet-Time Frozen Kunai on Gojo's Infinity (28..40s) */}
        {t >= 28 && t < 40 && (
          <group>
            {[
              [-0.24, 0.08, -0.82],
              [0.02, -0.02, -0.74],
              [0.26, 0.12, -0.86],
            ].map((off, idx) => {
              const creep = smoothstep(28, 36, t) * 0.04;
              const flick = idx === 1 && t > 36.2 ? smoothstep(36.2, 38.5, t) : 0;
              const kPos: V3 = [
                gojoPos[0] + off[0] + flick * 1.4,
                gojoPos[1] + 1.62 + off[1] + flick * 0.5,
                gojoPos[2] - off[2] - creep + flick * 0.6,
              ];
              return <FlyingRaijinKunai key={idx} position={kPos} rotation={[0, Math.PI, idx * 0.4 + flick * 4]} scale={0.95} glowSeal={1} />;
            })}
            <InfinityBarrierFX position={[gojoPos[0], gojoPos[1] + 1.55, gojoPos[2] + 0.5]} radius={0.72} t={t} strength={1} impactDir={[0, 0, 1]} />
          </group>
        )}

        {/* Golden Flying Raijin Teleport Lightning Trails */}
        <YellowFlashTrail from={[-2.2, 1.2, -2.5]} to={[-6.2, 1.4, -11.5]} t={t} at={41.5} dur={0.65} seed="yf1" />
        <YellowFlashTrail from={[-6.2, 1.4, -11.5]} to={[2.4, 2.0, -19.5]} t={t} at={45.0} dur={0.65} seed="yf2" />
        <YellowFlashTrail from={[2.4, 2.0, -19.5]} to={[6.8, 5.4, -11.2]} t={t} at={48.2} dur={0.65} seed="yf3" />
        <YellowFlashTrail from={[0.6, 1.4, -11.2]} to={[0.3, 9.2, -13.2]} t={t} at={75.5} dur={0.7} seed="yf4" />

        {/* Rasengan Pressure Ring + Crater */}
        {t >= 55.5 && t < 61 && (
          <VoxelExplosion origin={[0, 1.8, -11.6]} k={t - 55.8} scale={1.1} life={3.2} palette="hawking" seed="rasRing" />
        )}
        {t >= 69.8 && (
          <>
            <BedrockFissures center={[0, 0.08, -12.0]} radius={10} progress={smoothstep(69.8, 73.0, t)} seed="act1cr" />
            {t < 74 && <VoxelExplosion origin={[0, 0.4, -12.0]} k={t - 69.8} scale={1.65} life={3.8} palette="hawking" seed="rasCrat" />}
          </>
        )}

        {/* Gojo's Lapse: Blue Street Implosion Vortex (83.5..96s -> EXACT SEAM 1->2!) */}
        {blueActive && (
          <>
            <PlasmaOrb position={SEAMS.S1_2.bluePos} radius={blueRadius} kind="blue" t={t} sparkCount={180} withLightning seed="act1Blue" />
            <InfallPlasmaSwarm center={SEAMS.S1_2.bluePos} t={t} outerRadius={blueRadius * 4.8} innerRadius={blueRadius * 0.9} tempC={18000} count={650} seed="blueSw" />
          </>
        )}

        {/* Render POV Rig ONLY when seated in that fighter's eyes; BOTH 3rd-person fighters visible mid-glide! */}
        {cam.inGojoEyes && (
          <GojoPovRig camPos={cam.camPos} camLook={cam.camLook} action={gojoPovAction} t={t} orbProgress={smoothstep(82, 85, t)} />
        )}
        {cam.inMinatoEyes && (
          <MinatoPovRig camPos={cam.camPos} camLook={cam.camLook} action={minatoPovAction} t={t} />
        )}
        {!cam.inGojoEyes && (
          <BlockyGojo
            position={gojoPos}
            rotation={[0, faceYaw(gojoPos, minatoPos), 0]}
            pose={t >= 80 ? "castBlue" : t >= 46 ? "infinityFlick" : "floatIdle"}
            t={t}
            blindfold
            infinityStrength={0.85}
          />
        )}
        {!cam.inMinatoEyes && (
          <BlockyMinato
            position={minatoPos}
            rotation={[0, faceYaw(minatoPos, gojoPos), 0]}
            pose={t >= 54 && t < 64 ? "rasenganDive" : t >= 82 ? "brace" : "kunaiThrow"}
            t={t}
          />
        )}

        <PostFX ao={0} jitter={0} strength={0.48} />
      </ThreeCanvas>

      <V004Hud snap={hudSnap} opacity={cam.hudOpacity} />
      <V004Audio act={1} duration={ACT1_DURATION} />
    </AbsoluteFill>
  );
};
