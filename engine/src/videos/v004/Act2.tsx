// AWKWARD SCALE 04 · ACT 2 (1:36 - 3:12, 96 s): "VACUUM VS. SPEED — BLUE, RED & GUIDING THUNDER"
// 100% CONTINUOUS SINGLE-TAKE CAMERA — PIXEL-LOCKED SEAMS (S1_2 -> S2_3)!
//   - Starts at EXACT SEAMS.S1_2 (Gojo POV looking down at the cobalt Blue implosion at [0, 4.8, -22])
//   - Smoothly glides across the Blue vortex into Minato's rooftop escape -> Gojo's Reversal: Red ->
//     rides alongside the crimson Red projectile into Minato's Guiding Thunder portal -> Red sky blast ->
//     Gojo unmasks Six Eyes -> rooftop shockwave blitz -> ends at EXACT SEAMS.S2_3!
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
  GuidingThunderPortal,
  PlasmaOrb,
  YellowFlashTrail,
} from "../../three/AnimePlasmaFX";
import { BedrockFissures, StormCloudDeck } from "../../three/CrustAndSkyFX";
import { InfallPlasmaSwarm, VoxelExplosion } from "../../three/VoxelFX";
import { NearMissLayer, nearMissBuffet, type NearMissEvent } from "../../three/NearMiss";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import {
  ACT2_DURATION,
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

export { ACT2_DURATION };

const ACT2_NEAR_MISSES: NearMissEvent[] = [
  { id: "nm-blue-auto", kind: "stopSign", at: 5.5, dur: 1.4, side: 1 },
  { id: "nm-roof-tank", kind: "waterTankFacade", at: 84.5, dur: 1.3, side: -1 },
];

const ACT2_BEATS: PovBeat[] = [
  { start: 0.0,  pov: "gojo" },                                       // Exact SEAM 1->2 handoff!
  { start: 1.4,  pov: "minato", glide: 1.4, arcX: 3.0, arcY: 1.2 },   // Glides across Blue into Minato's escape
  { start: 15.8, pov: "gojo",   glide: 1.3, arcX: -3.2, arcY: 2.0 },  // Glides up to Gojo compressing Reversal: Red
  { start: 29.2, pov: "minato", glide: 1.4, arcX: 2.8, arcY: 1.5 },   // Rides Red projectile into Minato's Guiding Thunder!
  { start: 61.5, pov: "gojo",   glide: 1.4, arcX: -3.0, arcY: 1.8 },  // Glides back to Gojo unmasking Six Eyes!
  { start: 77.2, pov: "minato", glide: 1.2, arcX: 2.6, arcY: 1.4 },   // Glides into Minato bracing for rooftop warp!
  { start: 91.5, pov: "gojo",   glide: 1.5, arcX: -2.4, arcY: 1.8 },  // Glides cleanly into Gojo POV -> EXACT SEAM 2->3!
];

function buildAct2Scene(): SceneDef {
  return {
    key: "v004-act2-single-v2",
    duration: ACT2_DURATION,
    fps: 30,
    pieces: buildIndianSandboxCityPieces(),
    fields: [
      attractorField({
        id: "blue-street-v2",
        center: () => SEAMS.S1_2.bluePos,
        strength: (t) => (t > 20 ? 0 : sampleKeys([[0, 62000], [14, 78000], [20, 0]], t)),
        softening: 3.4,
        swirl: 0.34,
      }),
      radialBlastField({
        id: "rooftop-punch",
        origin: [-19.5, 18.4, -44.5],
        at: 82.5,
        speed: 55,
        power: 72000,
        thickness: 7.0,
        loft: 0.45,
      }),
    ],
  };
}

export const V004Act2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const scene = useMemo(buildAct2Scene, []);
  const sim = usePhysics(scene);

  const buffet = nearMissBuffet(ACT2_NEAR_MISSES, t);

  // Continuous fighter trajectories starting at SEAMS.S1_2 and ending at SEAMS.S2_3!
  let gojoPos: V3 = SEAMS.S1_2.gojoPos;
  let minatoPos: V3 = SEAMS.S1_2.minatoPos;

  if (t < 16) {
    gojoPos = lerpV3(SEAMS.S1_2.gojoPos, [0, 19.5, -15.0], smoothstep(0, 16, t));
    if (t < 4.5) minatoPos = SEAMS.S1_2.minatoPos;
    else if (t < 8.5) minatoPos = lerpV3(SEAMS.S1_2.minatoPos, [-8.5, 11.5, -24.0], smoothstep(4.5, 4.8, t));
    else if (t < 12.2) minatoPos = lerpV3([-8.5, 11.5, -24.0], [10.5, 15.0, -34.0], smoothstep(8.5, 8.8, t));
    else minatoPos = lerpV3([10.5, 15.0, -34.0], [-19.5, 18.4, -43.0], smoothstep(12.2, 12.5, t));
  } else if (t < 62) {
    gojoPos = [0, 19.5, -15.0];
    minatoPos = [-19.5, 18.4, -43.0];
  } else if (t < 78) {
    gojoPos = lerpV3([0, 19.5, -15.0], [0, 21.0, -18.0], smoothstep(62, 74, t));
    minatoPos = [-19.5, 18.4, -43.0];
  } else if (t < 87) {
    gojoPos = lerpV3([0, 21.0, -18.0], [-17.8, 18.8, -38.5], smoothstep(78.0, 80.5, t));
    minatoPos = t < 86.2
      ? [-19.5, 18.4, -43.0]
      : lerpV3([-19.5, 18.4, -43.0], [14.0, 18.0, -42.0], smoothstep(86.2, 86.55, t));
  } else {
    // Smooth convergence onto EXACT SEAMS.S2_3 positions!
    gojoPos = lerpV3([-17.8, 18.8, -38.5], SEAMS.S2_3.gojoPos, smoothstep(87.0, 96.0, t));
    minatoPos = lerpV3([14.0, 18.0, -42.0], SEAMS.S2_3.minatoPos, smoothstep(87.0, 95.0, t));
  }

  const cam = resolveSingleTakeCamera(t, ACT2_BEATS, (pov) => {
    if (pov === "gojo") {
      const look: V3 = t < 2.2
        ? SEAMS.S1_2.bluePos
        : t >= 91.5
          ? lerpV3([minatoPos[0], minatoPos[1] + 1.3, minatoPos[2]], [0, 12.0, -68.0], smoothstep(91.5, 96.0, t))
          : [minatoPos[0], minatoPos[1] + 1.3, minatoPos[2]];
      return {
        pos: [gojoPos[0], gojoPos[1] + 1.65, gojoPos[2]],
        look,
        fov: 58,
      };
    }
    const look: V3 = t >= 48 && t < 61.5
      ? lerpV3([gojoPos[0], gojoPos[1] + 1.3, gojoPos[2]], [24, 58, -75], smoothstep(48, 51, t))
      : t < 12
        ? SEAMS.S1_2.bluePos
        : [gojoPos[0], gojoPos[1] + 1.3, gojoPos[2]];
    return {
      pos: [minatoPos[0] + Math.sin(t * 38) * buffet, minatoPos[1] + 1.55 + Math.cos(t * 32) * buffet * 0.6, minatoPos[2]],
      look,
      fov: 58,
    };
  });

  const redInFlight = t >= 27.5 && t < 39.5;
  const redPos: V3 = lerpV3([0, 20.2, -16.5], [-15.2, 19.6, -37.2], smoothstep(27.5, 38.5, t));

  const portalStrength = t >= 31.5 && t < 47.0
    ? (t < 33.5 ? smoothstep(31.5, 33.5, t) : t > 44.5 ? 1 - smoothstep(44.5, 47.0, t) : 1)
    : 0;
  const skyRedBlast = t >= 51.0 && t < 59.0;

  let gojoPovAction: GojoPovAction = "idle";
  if (t < 2.2) gojoPovAction = "castBlue";
  else if (t >= 16 && t < 30) gojoPovAction = "castRed";
  else if (t >= 62 && t < 72) gojoPovAction = "removeBlindfold";
  else if (t >= 91.5) gojoPovAction = "castBlue";

  let minatoPovAction: MinatoPovAction = "gripKunai";
  if (t >= 31 && t < 47) minatoPovAction = "guidingThunder";
  else if (t >= 80 && t < 87) minatoPovAction = "brace";

  const blindfoldOn = t < 67.0;
  const flash = pulseAt(t, [4.5, 8.5, 12.2, 51.0, 82.5, 86.2], 0.24) * 0.45;
  const isCrimson = pulseAt(t, [51.0], 0.3) > 0.05;

  let techniqueCallout: { text: string; color: string } | null = null;
  if (t >= 19 && t < 28) techniqueCallout = { text: "CURSED TECHNIQUE REVERSAL: RED", color: "#ff3324" };
  else if (t >= 33 && t < 45) techniqueCallout = { text: "FLYING RAIJIN · GUIDING THUNDER", color: "#ffb71c" };
  else if (t >= 64 && t < 73) techniqueCallout = { text: "SIX EYES · UNMASKED", color: "#63ecff" };

  const hudSnap: V004HudSnapshot = {
    pov: cam.activePov,
    hudOpacity: cam.hudOpacity,
    gojoEnergy: "∞",
    gojoState: t < 15 ? "LAPSE: BLUE" : t < 30 ? "REVERSAL: RED" : t >= 91.5 ? "TWIN LAPSE: BLUE" : t >= 67 ? "SIX EYES UNMASKED" : "INFINITY: ACTIVE",
    minatoChakraPct: sampleKeys([[0, SEAMS.S1_2.minatoChakraPct], [16, 72], [32, 70], [46, 58], [78, 56], [96, SEAMS.S2_3.minatoChakraPct]], t),
    minatoState: portalStrength > 0.1 ? "GUIDING THUNDER ACTIVE" : `ACTIVE SEALS: ${Math.round(sampleKeys([[0, 12], [96, 8]], t))}`,
    damageUsd: sampleKeys([[0, SEAMS.S1_2.damageUsd], [20, 65e6], [52, 145e6], [83, 280e6], [96, SEAMS.S2_3.damageUsd]], t),
    flash,
    flashColor: isCrimson ? "#ff5a36" : "#ffe46b",
    techniqueCallout,
  };

  return (
    <AbsoluteFill style={{ background: "#09101d" }}>
      <ThreeCanvas width={width} height={height} shadows dpr={1}>
        <FrameKick />
        <PerspectiveCamera makeDefault position={cam.camPos} fov={cam.fov} near={0.08} far={900} onUpdate={(c) => c.lookAt(...cam.camLook)} />

        <IndianSandboxBackdrop detail={false}
          storm={sampleKeys([[0, SEAMS.S1_2.storm], [48, 0.56], [96, SEAMS.S2_3.storm]], t)}
          night={sampleKeys([[0, SEAMS.S1_2.night], [96, SEAMS.S2_3.night]], t)}
          focus={[0, 14, -36]}
        />

        {sim && <DestructiblePieces sim={sim} t={t} />}

        {/* Persistent Act 1 crater fissure + rising storm clouds */}
        <BedrockFissures center={[0, 0.08, -12.0]} radius={10} progress={1.0} seed="act1cr" />
        <StormCloudDeck center={[0, 0, -48]} t={t} baseY={54} thickness={14} radius={95} underGlow={skyRedBlast ? 1.0 : 0.35} count={120} seed="a2cld" />

        {/* Blue vortex continuing seamlessly from SEAM 1->2 */}
        {t < 20 && (
          <>
            <PlasmaOrb position={SEAMS.S1_2.bluePos} radius={sampleKeys([[0, SEAMS.S1_2.blueRadius], [15, 2.75], [20, 0.05]], t)} kind="blue" t={t} sparkCount={160} withLightning seed="act1Blue" />
            <InfallPlasmaSwarm center={SEAMS.S1_2.bluePos} t={t} outerRadius={SEAMS.S1_2.blueRadius * 4.8} innerRadius={SEAMS.S1_2.blueRadius * 0.9} tempC={18000} count={650} seed="blueSw" />
          </>
        )}

        {/* Golden blink trails */}
        <YellowFlashTrail from={[6.4, 7.2, -20.0]} to={[-8.5, 12.5, -24.0]} t={t} at={4.5} dur={0.65} seed="a2y1" />
        <YellowFlashTrail from={[-8.5, 12.5, -24.0]} to={[10.5, 16.0, -34.0]} t={t} at={8.5} dur={0.65} seed="a2y2" />
        <YellowFlashTrail from={[10.5, 16.0, -34.0]} to={[-19.5, 19.4, -43.0]} t={t} at={12.2} dur={0.65} seed="a2y3" />
        <YellowFlashTrail from={[-19.5, 19.4, -43.0]} to={[14.0, 19.0, -42.0]} t={t} at={86.2} dur={0.7} seed="a2y4" />

        {redInFlight && (
          <PlasmaOrb position={redPos} radius={sampleKeys([[27.5, 0.5], [34.0, 2.1], [38.5, 0.2]], t)} kind="red" t={t} sparkCount={150} withLightning seed="a2Red" />
        )}

        {portalStrength > 0.02 && (
          <GuidingThunderPortal
            position={[-15.2, 19.6, -37.2]}
            rotation={[0, faceYaw([-15.2, 19.6, -37.2], gojoPos), 0]}
            radius={4.6 * portalStrength}
            t={t}
            intensity={portalStrength}
          />
        )}

        {skyRedBlast && (
          <>
            <GuidingThunderPortal position={[24, 58, -75]} rotation={[0.4, -0.3, 0]} radius={6.5} t={t} intensity={1 - smoothstep(52.5, 55.5, t)} />
            <PlasmaOrb position={[24, 58, -75]} radius={sampleKeys([[51, 1.0], [53.2, 8.8], [58.5, 0.2]], t)} kind="red" t={t} sparkCount={180} withLightning seed="skyRed" />
            <VoxelExplosion origin={[24, 56, -75]} k={t - 51.0} scale={3.6} life={5.5} palette="fire" seed="skyVx" />
          </>
        )}

        {t >= 82.2 && t < 88 && (
          <VoxelExplosion origin={[-19.0, 18.4, -41.5]} k={t - 82.2} scale={2.0} life={4.0} palette="hawking" seed="roofVx" />
        )}

        <NearMissLayer events={ACT2_NEAR_MISSES} camPos={cam.camPos} camLook={cam.camLook} t={t} />

        {/* Single-Take POV Rigs & Full 3D Fighters */}
        {cam.inGojoEyes && (
          <GojoPovRig
            camPos={cam.camPos}
            camLook={cam.camLook}
            action={gojoPovAction}
            t={t}
            orbProgress={t < 30 ? smoothstep(18, 27, t) : t >= 91.5 ? 1 : smoothstep(63, 70, t)}
            sixEyesGlow={blindfoldOn ? 0 : 1}
          />
        )}
        {cam.inMinatoEyes && (
          <MinatoPovRig camPos={cam.camPos} camLook={cam.camLook} action={minatoPovAction} t={t} />
        )}
        {!cam.inGojoEyes && (
          <BlockyGojo
            position={gojoPos}
            rotation={[0, faceYaw(gojoPos, minatoPos), 0]}
            pose={t >= 80 ? "castBlue" : t >= 26 && t < 38 ? "castRed" : "floatIdle"}
            t={t}
            blindfold={blindfoldOn}
            infinityStrength={0.9}
          />
        )}
        {!cam.inMinatoEyes && (
          <BlockyMinato
            position={minatoPos}
            rotation={[0, faceYaw(minatoPos, gojoPos), 0]}
            pose={t >= 26 && t < 48 ? "guidingThunder" : "standReady"}
            t={t}
          />
        )}

        <PostFX ao={0} jitter={0} strength={0.58} />
      </ThreeCanvas>

      <V004Hud snap={hudSnap} opacity={cam.hudOpacity} />
      <V004Audio act={2} duration={ACT2_DURATION} />
    </AbsoluteFill>
  );
};
