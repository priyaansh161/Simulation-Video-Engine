// AWKWARD SCALE 04 · ACT 3 (3:12 - 4:48, 96 s): "OVERDRIVE — SAGE MODE & KURAMA CHAKRA MODE"
// 100% CONTINUOUS SINGLE-TAKE CAMERA — PIXEL-LOCKED SEAMS (S2_3 -> S3_4)!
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
import { PlasmaOrb, YellowFlashTrail } from "../../three/AnimePlasmaFX";
import { BedrockFissures, BranchingLightning, StormCloudDeck } from "../../three/CrustAndSkyFX";
import { InfallPlasmaSwarm, VoxelExplosion } from "../../three/VoxelFX";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import {
  ACT3_DURATION,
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

export { ACT3_DURATION };

const ACT3_BEATS: PovBeat[] = [
  { start: 0.0,  pov: "gojo" },                                       // Exact SEAM 2->3 handoff!
  { start: 17.5, pov: "minato", glide: 1.4, arcX: -3.2, arcY: 1.4 },  // Swoops down onto highway gantry into Minato POV
  { start: 51.5, pov: "gojo",   glide: 1.3, arcX: 3.0, arcY: 1.6 },   // Swoops into Gojo POV bracing for KCM 4-angle blitz
  { start: 71.5, pov: "minato", glide: 1.4, arcX: -3.4, arcY: 2.0 },  // Swoops up to Minato charging Tailed Beast Bomb
  { start: 85.2, pov: "gojo",   glide: 1.5, arcX: 3.2, arcY: 1.6 },   // Swoops back to Gojo merging Blue + Red -> EXACT SEAM 3->4!
];

function buildAct3Scene(): SceneDef {
  return {
    key: "v004-act3-single-v2",
    duration: ACT3_DURATION,
    fps: 30,
    pieces: buildIndianSandboxCityPieces(),
    fields: [
      attractorField({
        id: "twin-blue-left",
        center: (t) => [-12, 12, -45 - t * 2.2],
        strength: (t) => (t < 18 ? 65000 : 0),
        softening: 3.5,
        swirl: 0.4,
      }),
      attractorField({
        id: "twin-blue-right",
        center: (t) => [12, 12, -45 - t * 2.2],
        strength: (t) => (t < 18 ? 65000 : 0),
        softening: 3.5,
        swirl: -0.4,
      }),
      radialBlastField({
        id: "kcm-blitz-1",
        origin: [0, 14, -58],
        at: 56.0,
        speed: 65,
        power: 95000,
        thickness: 8,
        loft: 0.4,
      }),
      radialBlastField({
        id: "kcm-blitz-2",
        origin: [0, 14, -40],
        at: 62.5,
        speed: 70,
        power: 115000,
        thickness: 9,
        loft: 0.45,
      }),
    ],
  };
}

export const V004Act3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const scene = useMemo(buildAct3Scene, []);
  const sim = usePhysics(scene);

  const kcm = smoothstep(32.0, 38.0, t);

  // Smooth continuous fighter paths starting at SEAMS.S2_3 and ending at SEAMS.S3_4!
  let gojoPos: V3 = SEAMS.S2_3.gojoPos;
  let minatoPos: V3 = SEAMS.S2_3.minatoPos;

  if (t < 18) {
    gojoPos = lerpV3(SEAMS.S2_3.gojoPos, [0, 19.5, -38.0], smoothstep(0, 18, t));
    minatoPos = SEAMS.S2_3.minatoPos;
  } else if (t < 36) {
    gojoPos = lerpV3([0, 19.5, -38.0], [0, 20.0, -58.0], smoothstep(18, 32, t));
    minatoPos = SEAMS.S2_3.minatoPos;
  } else if (t < 52) {
    gojoPos = lerpV3([0, 20.0, -58.0], [0, 16.0, -64.0], smoothstep(36, 50, t));
    minatoPos = lerpV3([0, 9.2, -41.0], [0, 15.8, -59.0], smoothstep(37.5, 51.5, t));
  } else if (t < 72) {
    gojoPos = lerpV3([0, 16.0, -64.0], SEAMS.S3_4.gojoPos, smoothstep(55.5, 70.0, t));
    if (t < 56) minatoPos = lerpV3([0, 15.8, -59.0], [-4.2, 16.2, -64.5], smoothstep(52, 55.8, t));
    else if (t < 60) minatoPos = lerpV3([-4.2, 16.2, -64.5], [4.5, 17.0, -56.0], smoothstep(56.0, 56.3, t));
    else if (t < 65) minatoPos = lerpV3([4.5, 17.0, -56.0], [-3.8, 15.8, -44.5], smoothstep(60.0, 60.3, t));
    else minatoPos = lerpV3([-3.8, 15.8, -44.5], SEAMS.S3_4.minatoPos, smoothstep(65.0, 65.4, t));
  } else {
    gojoPos = SEAMS.S3_4.gojoPos;
    minatoPos = SEAMS.S3_4.minatoPos;
  }

  const cam = resolveSingleTakeCamera(t, ACT3_BEATS, (pov) => {
    if (pov === "gojo") {
      const look: V3 = t < 18
        ? [0, 12.0, -68.0]
        : t >= 85
          ? SEAMS.S3_4.tbbPos
          : [minatoPos[0], minatoPos[1] + 1.4, minatoPos[2]];
      return {
        pos: [gojoPos[0], gojoPos[1] + 1.65, gojoPos[2]],
        look,
        fov: t >= 52 && t < 71.5 ? 64 : 58,
      };
    }
    return {
      pos: [minatoPos[0], minatoPos[1] + 1.55, minatoPos[2]],
      look: [gojoPos[0], gojoPos[1] + 1.3, gojoPos[2]],
      fov: t >= 36 && t < 51.5 ? 70 : 58,
    };
  });

  let gojoPovAction: GojoPovAction = "idle";
  if (t < 18) gojoPovAction = "castBlue";
  else if (t >= 52 && t < 68) gojoPovAction = "brace";
  else if (t >= 85.2) gojoPovAction = "mergePurple";

  let minatoPovAction: MinatoPovAction = "gripKunai";
  if (t >= 28 && t < 40) minatoPovAction = "kcmIgnite";
  else if (t >= 40 && t < 52) minatoPovAction = "rasengan";
  else if (t >= 71.5) minatoPovAction = "chargeTBB";

  const flash = pulseAt(t, [34.0, 56.0, 60.0, 65.0], 0.24) * 0.45;

  let techniqueCallout: { text: string; color: string } | null = null;
  if (t >= 3 && t < 12) techniqueCallout = { text: "TWIN BLUE · KUNAI GRID PURGE", color: "#2898ff" };
  else if (t >= 32 && t < 44) techniqueCallout = { text: "KURAMA CHAKRA MODE · OVERDRIVE", color: "#ffb71c" };
  else if (t >= 54 && t < 64) techniqueCallout = { text: "KCM ODAMA RASENGAN BLITZ", color: "#ffd23f" };
  else if (t >= 74 && t < 83) techniqueCallout = { text: "TAILED BEAST BOMB · CHARGING", color: "#ff4824" };
  else if (t >= 87 && t < 95.2) techniqueCallout = { text: "LAPSE BLUE + REVERSAL RED", color: "#b036ff" };

  const hudSnap: V004HudSnapshot = {
    pov: cam.activePov,
    hudOpacity: cam.hudOpacity,
    gojoEnergy: "∞",
    gojoState: t >= 85.2 ? "MERGING HOLLOW PURPLE" : t >= 52 && t < 72 ? "INFINITY LOAD: 84%" : "TWIN LAPSE: BLUE",
    minatoChakraPct: sampleKeys([[0, SEAMS.S2_3.minatoChakraPct], [18, 46], [31, 44], [36, 480], [52, 462], [72, 435], [86, 390], [96, SEAMS.S3_4.minatoChakraPct]], t),
    minatoKcm: kcm > 0.2,
    minatoState: kcm > 0.2 ? (t >= 72 ? "KCM · TAILED BEAST BOMB" : "KCM LINK · MACH 14.5") : `ACTIVE SEALS: ${Math.max(1, Math.round(sampleKeys([[0, 8], [30, 1]], t)))}`,
    damageUsd: sampleKeys([[0, SEAMS.S2_3.damageUsd], [18, 720e6], [52, 1.15e9], [70, 1.85e9], [96, SEAMS.S3_4.damageUsd]], t),
    flash,
    flashColor: "#ffb71c",
    techniqueCallout,
  };

  return (
    <AbsoluteFill style={{ background: "#09101d" }}>
      <ThreeCanvas width={width} height={height} shadows dpr={1}>
        <FrameKick />
        <PerspectiveCamera makeDefault position={cam.camPos} fov={cam.fov} near={0.08} far={900} onUpdate={(c) => c.lookAt(...cam.camLook)} />

        <IndianSandboxBackdrop detail={false}
          storm={sampleKeys([[0, SEAMS.S2_3.storm], [48, 0.88], [96, SEAMS.S3_4.storm]], t)}
          night={sampleKeys([[0, SEAMS.S2_3.night], [48, 0.45], [96, SEAMS.S3_4.night]], t)}
          groundHeat={sampleKeys([[0, 0], [56, 0.15], [96, SEAMS.S3_4.groundHeat]], t)}
          focus={[0, 16, -54]}
        />

        {sim && <DestructiblePieces sim={sim} t={t} heat={sampleKeys([[0, 0], [96, SEAMS.S3_4.heat]], t)} heatOrigin={[0, 14, -56]} heatRadius={65} />}
        <StormCloudDeck center={[0, 0, -56]} t={t} baseY={52} thickness={14} radius={105} underGlow={0.55 + kcm * 0.3} count={140} seed="a3cld" />

        {/* Twin Blue spheres smoothly ignite from 0.05 -> 2.4 over t=0..1.2s for pixel-exact SEAM 2->3! */}
        {t < 18 && (
          <>
            <PlasmaOrb position={[-12, 12, -45 - t * 2.2]} radius={sampleKeys([[0, 0.05], [1.2, 2.4]], t)} kind="blue" t={t} sparkCount={110} seed="tbL" />
            <PlasmaOrb position={[12, 12, -45 - t * 2.2]} radius={sampleKeys([[0, 0.05], [1.2, 2.4]], t)} kind="blue" t={t} sparkCount={110} seed="tbR" />
            {t > 0.6 && (
              <>
                <InfallPlasmaSwarm center={[-12, 12, -45 - t * 2.2]} t={t} outerRadius={11} innerRadius={2.4} tempC={18000} count={360} seed="tbSL" />
                <InfallPlasmaSwarm center={[12, 12, -45 - t * 2.2]} t={t} outerRadius={11} innerRadius={2.4} tempC={18000} count={360} seed="tbSR" />
              </>
            )}
          </>
        )}

        {t >= 34 && t < 70 && (
          <>
            <BranchingLightning from={[-16, 48, -52]} to={[0, 14, -54]} t={t} period={1.1} thickness={0.12} color="#ffb71c" seed="kcmL1" />
            <BranchingLightning from={[18, 46, -62]} to={[0, 16, -48]} t={t} period={1.3} offset={0.4} thickness={0.12} color="#ffe46b" seed="kcmL2" />
          </>
        )}

        <YellowFlashTrail from={[-4.2, 17.0, -64.5]} to={[4.5, 17.8, -56.0]} t={t} at={56.0} dur={0.75} thickness={0.22} seed="kcmY1" />
        <YellowFlashTrail from={[4.5, 17.8, -56.0]} to={[-3.8, 16.6, -44.5]} t={t} at={60.0} dur={0.75} thickness={0.22} seed="kcmY2" />
        <YellowFlashTrail from={[-3.8, 16.6, -44.5]} to={[0, 22.8, -76.0]} t={t} at={65.0} dur={0.8} thickness={0.22} seed="kcmY3" />

        {t >= 55.8 && t < 61 && <VoxelExplosion origin={[2.5, 13.5, -66]} k={t - 55.8} scale={2.2} life={4.2} palette="fire" seed="kcmVx1" />}
        {t >= 62.2 && t < 68 && <VoxelExplosion origin={[-3.0, 13.5, -52]} k={t - 62.2} scale={2.4} life={4.4} palette="fire" seed="kcmVx2" />}
        {t >= 56 && <BedrockFissures center={[0, 0.08, -48]} radius={18} progress={smoothstep(56, 70, t)} seed="a3cr" />}

        {t >= 84 && (
          <>
            <BranchingLightning from={[-20, 52, -42]} to={[0, 16, -24]} t={t} period={0.9} thickness={0.14} color="#df80ff" alwaysOn seed="hpS1" />
            <BranchingLightning from={[22, 54, -74]} to={[0, 22, -76]} t={t} period={1.0} offset={0.3} thickness={0.14} color="#ff4824" alwaysOn seed="hpS2" />
          </>
        )}

        {/* Tailed Beast Bomb visible on Minato from Gojo's POV (85..96s -> EXACT SEAM 3->4!) */}
        {!cam.inMinatoEyes && t >= 84 && (
          <PlasmaOrb position={SEAMS.S3_4.tbbPos} radius={SEAMS.S3_4.tbbRadius} kind="tbb" t={t} sparkCount={150} withLightning seed="tbbMain" />
        )}

        {cam.inGojoEyes && (
          <GojoPovRig
            camPos={cam.camPos}
            camLook={cam.camLook}
            action={gojoPovAction}
            t={t}
            orbProgress={t >= 85.2 ? smoothstep(85.2, 96.0, t) * 0.65 : 1}
            sixEyesGlow={1}
          />
        )}
        {cam.inMinatoEyes && (
          <MinatoPovRig
            camPos={cam.camPos}
            camLook={cam.camLook}
            action={minatoPovAction}
            t={t}
            kcm={kcm}
            orbProgress={t >= 71.5 ? smoothstep(71.5, 85, t) : smoothstep(32, 38, t)}
          />
        )}
        {!cam.inGojoEyes && (
          <BlockyGojo
            position={gojoPos}
            rotation={[0, faceYaw(gojoPos, minatoPos), 0]}
            pose={t >= 76 ? "mergePurple" : t >= 42 ? "brace" : "castBlue"}
            t={t}
            blindfold={false}
            infinityStrength={0.95}
          />
        )}
        {!cam.inMinatoEyes && (
          <BlockyMinato
            position={minatoPos}
            rotation={[0, faceYaw(minatoPos, gojoPos), 0]}
            pose={t >= 72 ? "tbbCharge" : t >= 52 ? "rasenganDive" : "standReady"}
            t={t}
            kcm={kcm}
            sage={t >= 26 && t < 35}
          />
        )}

        <PostFX ao={0} jitter={0} strength={0.62 + kcm * 0.1} />
      </ThreeCanvas>

      <V004Hud snap={hudSnap} opacity={cam.hudOpacity} />
      <V004Audio act={3} duration={ACT3_DURATION} />
    </AbsoluteFill>
  );
};
