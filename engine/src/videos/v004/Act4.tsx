// AWKWARD SCALE 04 · ACT 4 (4:48 - 6:24, 96 s): "PLASMA CLASH — HOLLOW PURPLE VS. TAILED BEAST BOMB"
// 100% CONTINUOUS SINGLE-TAKE CAMERA — PIXEL-LOCKED SEAMS (S3_4 -> S4_5)!
// Includes Polish Fix #1 (TBB spaced 4 m ahead of Minato's lens on release) & #2 (rim-light on Minato in storm clouds).
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { usePhysics } from "../../physics/Physics";
import { radialBlastField } from "../../physics/fields";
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
import { PlasmaOrb, YellowFlashTrail } from "../../three/AnimePlasmaFX";
import {
  BedrockFissures,
  BranchingLightning,
  LiftingCrustSlabs,
  StormCloudDeck,
} from "../../three/CrustAndSkyFX";
import { InfallPlasmaSwarm, ThermalMeltCubes, VoxelExplosion } from "../../three/VoxelFX";
import { NearMissLayer, nearMissBuffet, type NearMissEvent } from "../../three/NearMiss";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import {
  ACT4_DURATION,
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

export { ACT4_DURATION };

const ACT4_NEAR_MISSES: NearMissEvent[] = [
  { id: "nm-clash-girder", kind: "steelGirder", at: 64.2, dur: 1.5, side: 1 },
];

const ACT4_BEATS: PovBeat[] = [
  { start: 0.0,  pov: "gojo" },                                       // Exact SEAM 3->4 handoff!
  { start: 15.5, pov: "minato", glide: 1.6, arcX: -4.2, arcY: 2.2 },  // Glides along Purple beam into Minato firing TBB!
  { start: 30.0, pov: "gojo",   glide: 1.5, arcX: 4.5, arcY: 2.4 },   // Glides back to Gojo during thermal meltdown
  { start: 40.5, pov: "minato", glide: 1.5, arcX: -4.5, arcY: 2.4 },  // Glides to Minato as Purple overpowers & erases towers!
  { start: 77.5, pov: "gojo",   glide: 1.6, arcX: 4.0, arcY: 2.0 },   // Glides to Gojo rising ("I am the strongest.") -> EXACT SEAM 4->5!
];

function purpleCenterAt(t: number): V3 {
  if (t < 10) return [0, 17.5, -26.5];
  if (t < 28) return lerpV3([0, 17.5, -26.5], [0, 18.0, -48.0], smoothstep(10, 28, t));
  if (t < 56) return [0, 18.0, -48.0 + Math.sin(t * 9) * 1.1];
  return lerpV3([0, 18.0, -48.0], [0, 22.0, -112.0], smoothstep(56, 76, t));
}

function purpleEraseRadiusAt(t: number): number {
  if (t < 55 || t > 78) return 0;
  return sampleKeys([[55, 0], [58, 16.5], [76, 19.5], [78, 0]], t);
}

function buildAct4Scene(): SceneDef {
  return {
    key: "v004-act4-single-v2",
    duration: ACT4_DURATION,
    fps: 30,
    pieces: buildIndianSandboxCityPieces(),
    fields: [
      radialBlastField({
        id: "plasma-collision-shock1",
        origin: [0, 18, -52],
        at: 27.5,
        speed: 78,
        power: 165000,
        thickness: 14,
        loft: 0.5,
      }),
      radialBlastField({
        id: "purple-breakthrough",
        origin: [0, 20, -68],
        at: 57.5,
        speed: 92,
        power: 210000,
        thickness: 16,
        loft: 0.45,
      }),
    ],
  };
}

export const V004Act4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const scene = useMemo(buildAct4Scene, []);
  const sim = usePhysics(scene);

  const buffet = nearMissBuffet(ACT4_NEAR_MISSES, t);

  const gojoPos: V3 = t < 78
    ? SEAMS.S3_4.gojoPos
    : lerpV3(SEAMS.S3_4.gojoPos, SEAMS.S4_5.gojoPos, smoothstep(78, 96, t));

  const minatoPos: V3 = t < 66.5
    ? SEAMS.S3_4.minatoPos
    : t < 66.9
      ? lerpV3(SEAMS.S3_4.minatoPos, [-26.0, 46.0, -62.0], smoothstep(66.5, 66.9, t))
      : lerpV3([-26.0, 46.0, -62.0], SEAMS.S4_5.minatoPos, smoothstep(66.9, 96, t));

  const purplePos = purpleCenterAt(t);
  // Polish Fix #1: Launch TBB cleanly 6 m ahead of Minato's eyes (z=-69) at t=17..28 so it never washes out the lens!
  const tbbPos: V3 = t < 16
    ? SEAMS.S3_4.tbbPos
    : t < 28
      ? lerpV3([0, 22.8, -68.0], [0, 18.0, -54.0], smoothstep(16, 28, t))
      : lerpV3([0, 18.0, -54.0], [0, 20.5, -82.0], smoothstep(55, 68, t));

  const clashActive = t >= 27.5 && t < 68.0;
  const purpleActive = t >= 9.5 && t < 77.5;
  const tbbActive = t < 66.5;

  const cam = resolveSingleTakeCamera(t, ACT4_BEATS, (pov) => {
    if (pov === "gojo") {
      const look: V3 = t < 9.5
        ? SEAMS.S3_4.tbbPos
        : t >= 78
          ? [minatoPos[0], minatoPos[1] + 1.2, minatoPos[2]]
          : purplePos;
      return {
        pos: [gojoPos[0], gojoPos[1] + 1.65, gojoPos[2]],
        look,
        fov: t >= 27 && t < 66 ? 64 : 58,
      };
    }
    return {
      pos: [minatoPos[0] + Math.sin(t * 44) * buffet, minatoPos[1] + 1.55 + Math.cos(t * 36) * buffet * 0.6, minatoPos[2]],
      look: t >= 66.5 ? [0, 19.0, -72.0] : purplePos,
      fov: t >= 27 && t < 66 ? 64 : 58,
    };
  });

  let gojoPovAction: GojoPovAction = "idle";
  if (t < 10.0) gojoPovAction = "mergePurple";
  else if (t < 58) gojoPovAction = "firePurple";

  let minatoPovAction: MinatoPovAction = "chargeTBB";
  if (t >= 60 && t < 72) minatoPovAction = "brace";
  else if (t >= 72) minatoPovAction = "gripKunai";

  const kcm = sampleKeys([[0, SEAMS.S3_4.kcm], [58, 1.0], [68, 0.72], [96, SEAMS.S4_5.kcm]], t);
  const heat = sampleKeys([[0, SEAMS.S3_4.heat], [28, 0.45], [46, 0.94], [74, 0.80], [96, SEAMS.S4_5.heat]], t);
  const groundHeat = sampleKeys([[0, SEAMS.S3_4.groundHeat], [46, 0.94], [96, SEAMS.S4_5.groundHeat]], t);

  const flash = pulseAt(t, [10.0, 27.8, 57.5, 66.5], 0.28) * 0.45;
  const isGoldBlink = pulseAt(t, [66.5], 0.3) > 0.05;

  let techniqueCallout: { text: string; color: string } | null = null;
  if (t >= 2 && t < 15) techniqueCallout = { text: "HOLLOW TECHNIQUE: PURPLE", color: "#b036ff" };
  else if (t >= 27.5 && t < 36) techniqueCallout = { text: "PLASMA COLLISION · 3.94 kt TNT", color: "#ff7a33" };
  else if (t >= 57 && t < 66) techniqueCallout = { text: "IMAGINARY MASS · MATTER ERASURE", color: "#df80ff" };
  else if (t >= 81 && t < 92) techniqueCallout = { text: "I AM THE STRONGEST", color: "#63ecff" };

  const hudSnap: V004HudSnapshot = {
    pov: cam.activePov,
    hudOpacity: cam.hudOpacity,
    gojoEnergy: "∞",
    gojoState: t < 1.2 ? "MERGING HOLLOW PURPLE" : t < 76 ? "HOLLOW PURPLE · 200%" : "SIX EYES LOCKED",
    minatoChakraPct: sampleKeys([[0, SEAMS.S3_4.minatoChakraPct], [28, 340], [56, 220], [67, 145], [96, SEAMS.S4_5.minatoChakraPct]], t),
    minatoKcm: kcm > 0.25,
    minatoState: t >= 66.5 ? "LAST HIGH-ALTITUDE SEAL" : "KCM · MAX OUTPUT",
    damageUsd: sampleKeys([[0, SEAMS.S3_4.damageUsd], [28, 5.8e9], [56, 11.4e9], [76, 15.8e9], [96, SEAMS.S4_5.damageUsd]], t),
    flash,
    flashColor: isGoldBlink ? "#ffe46b" : "#df80ff",
    techniqueCallout,
  };

  return (
    <AbsoluteFill style={{ background: "#070b14" }}>
      <ThreeCanvas width={width} height={height} shadows dpr={1}>
        <FrameKick />
        <PerspectiveCamera makeDefault position={cam.camPos} fov={cam.fov} near={0.08} far={900} onUpdate={(c) => c.lookAt(...cam.camLook)} />

        <IndianSandboxBackdrop detail={false}
          storm={sampleKeys([[0, SEAMS.S3_4.storm], [20, 1.0], [96, SEAMS.S4_5.storm]], t)}
          night={sampleKeys([[0, SEAMS.S3_4.night], [30, 0.80], [96, SEAMS.S4_5.night]], t)}
          groundHeat={groundHeat}
          focus={[0, 18, -56]}
        />

        {sim && (
          <DestructiblePieces
            sim={sim}
            t={t}
            heat={heat}
            heatOrigin={[0, 18, -54]}
            heatRadius={70}
            consumeOriginAt={purpleCenterAt}
            consumeRadiusAt={purpleEraseRadiusAt}
          />
        )}

        <StormCloudDeck center={[0, 0, -56]} t={t} baseY={56} thickness={14} radius={115} underGlow={0.88} count={140} seed="a4cld" />
        <BedrockFissures center={[0, 0.08, -54]} radius={32} progress={smoothstep(24, 54, t)} seed="a4fis" />
        <LiftingCrustSlabs center={[0, 0.2, -54]} t={t} liftProgress={smoothstep(30, 62, t)} radius={28} count={200} seed="a4slb" />

        {t >= 30 && t < 84 && (
          <ThermalMeltCubes
            origin={[0, 8, -56]}
            bhPos={purplePos}
            t={t}
            intensity={smoothstep(30, 42, t) * (1 - smoothstep(74, 84, t))}
            spreadRadius={40}
            maxHeight={30}
            count={620}
            seed="a4melt"
          />
        )}

        {purpleActive && (
          <>
            <PlasmaOrb
              position={purplePos}
              radius={sampleKeys([[9.5, 0.6], [14, 4.0], [28, 5.6], [58, 8.2], [76, 9.2], [77.5, 0.1]], t)}
              kind="purple"
              t={t}
              sparkCount={220}
              withLightning
              seed="hpMain"
            />
            <InfallPlasmaSwarm center={purplePos} t={t} outerRadius={15} innerRadius={4.2} tempC={90000} count={600} seed="hpSw" />
          </>
        )}

        {tbbActive && (
          <PlasmaOrb
            position={tbbPos}
            radius={sampleKeys([[0, SEAMS.S3_4.tbbRadius], [28, 5.2], [56, 4.8], [66, 0.2]], t)}
            kind="tbb"
            t={t}
            sparkCount={180}
            withLightning
            seed="tbbMain"
          />
        )}

        {clashActive && (
          <>
            <VoxelExplosion origin={[0, 14, -52]} k={t - 27.6} scale={3.8} life={6.5} palette="fire" seed="clVx1" />
            <BranchingLightning from={[-28, 56, -54]} to={[0, 18, -52]} t={t} period={0.75} thickness={0.16} color="#df80ff" alwaysOn seed="clL1" />
            <BranchingLightning from={[28, 54, -56]} to={[0, 18, -52]} t={t} period={0.85} offset={0.25} thickness={0.16} color="#ffb71c" alwaysOn seed="clL2" />
          </>
        )}
        {t >= 57.5 && t < 66 && <VoxelExplosion origin={[0, 18, -72]} k={t - 57.5} scale={4.2} life={6.2} palette="hawking" seed="erVx" />}

        <YellowFlashTrail from={[0, 23.0, -76.0]} to={[-26.0, 47.0, -62.0]} t={t} at={66.5} dur={0.95} thickness={0.28} seed="escY" />

        {/* Polish Fix #2: Bright storm moonlight + golden rim spotlight illuminating Minato high in the clouds (78..96s)! */}
        {t >= 76 && (
          <>
            <pointLight position={[minatoPos[0] + 4, minatoPos[1] + 4, minatoPos[2] + 6]} color="#ffe48a" intensity={24} distance={40} decay={1.4} />
            <BranchingLightning from={[minatoPos[0] - 12, 68, minatoPos[2] - 8]} to={[minatoPos[0], minatoPos[1] + 2, minatoPos[2]]} t={t} period={2.2} thickness={0.12} color="#ffd23f" seed="rimL" />
          </>
        )}

        <NearMissLayer events={ACT4_NEAR_MISSES} camPos={cam.camPos} camLook={cam.camLook} t={t} />

        {cam.inGojoEyes && (
          <GojoPovRig
            camPos={cam.camPos}
            camLook={cam.camLook}
            action={gojoPovAction}
            t={t}
            orbProgress={t < 10 ? 0.65 + smoothstep(0, 10, t) * 0.35 : 1}
            sixEyesGlow={1}
          />
        )}
        {cam.inMinatoEyes && (
          <MinatoPovRig camPos={cam.camPos} camLook={cam.camLook} action={minatoPovAction} t={t} kcm={kcm} />
        )}
        {!cam.inGojoEyes && (
          <BlockyGojo
            position={gojoPos}
            rotation={[0, faceYaw(gojoPos, minatoPos), 0]}
            pose={t >= 76 ? "floatIdle" : "firePurple"}
            t={t}
            blindfold={false}
            infinityStrength={0.95}
          />
        )}
        {!cam.inMinatoEyes && (
          <BlockyMinato
            position={minatoPos}
            rotation={[0, faceYaw(minatoPos, gojoPos), 0]}
            pose={t >= 66.5 ? "standReady" : "tbbFire"}
            t={t}
            kcm={kcm}
          />
        )}

        <PostFX ao={0} jitter={0} strength={0.58} />
      </ThreeCanvas>

      <V004Hud snap={hudSnap} opacity={cam.hudOpacity} />
      <V004Audio act={4} duration={ACT4_DURATION} />
    </AbsoluteFill>
  );
};
