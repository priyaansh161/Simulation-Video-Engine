// AWKWARD SCALE 04 · ACT 5 (6:24 - 8:00, 96 s): "CHECKMATE — UNLIMITED VOID & SIMULATION VERDICT"
// 100% CONTINUOUS SINGLE-TAKE CAMERA — PIXEL-LOCKED SEAM FROM ACT 4 (SEAMS.S4_5)!
//   - Starts at EXACT SEAMS.S4_5 (Gojo POV looking up at Minato in the storm clouds)
//   - Smoothly glides up into Minato's 6-kunai gambit -> glides to Gojo's crossed-finger Domain sign
//     (Polish Fix #3: crisp crossed fingers with zero Rasengan glare washout!)
//   - SEAMLESS EXPANDING COSMIC DOMAIN BARRIER SPHERE swallows the sky into Unlimited Void (ZERO hard cut!)
//   - Smoothly glides between frozen Minato POV & Gojo's 0.2s palm release -> dissolves back into quiet ruined town
//   - Continuous rising drone pullback into Combat Matrix Verdict -> Official Awkward Scale Outro!
import React, { useMemo } from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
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
import {
  FlyingRaijinKunai,
  UnlimitedVoidDomain,
  YellowFlashTrail,
} from "../../three/AnimePlasmaFX";
import { BedrockFissures, BranchingLightning, StormCloudDeck } from "../../three/CrustAndSkyFX";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { Outro } from "../../kit/Outro";
import { FPS } from "../../theme";
import {
  ACT5_DURATION,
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
import { CombatMatrixCard, V004Hud } from "./Hud";
import { V004Audio } from "./AudioTrack";

export { ACT5_DURATION };

const ACT5_BEATS: PovBeat[] = [
  { start: 0.0,  pov: "gojo" },                                       // Exact SEAM 4->5 handoff!
  { start: 1.4,  pov: "minato", glide: 1.5, arcX: -3.2, arcY: 2.0 },  // Glides up into Minato's 6-kunai final gambit
  { start: 17.5, pov: "gojo",   glide: 1.3, arcX: 2.6, arcY: 1.2 },   // Glides into Gojo's crossed-finger Domain sign!
  { start: 32.5, pov: "minato", glide: 1.4, arcX: -2.4, arcY: 1.0 },  // Inside Unlimited Void: glides into frozen Minato POV
  { start: 51.5, pov: "gojo",   glide: 1.4, arcX: 2.2, arcY: 0.9 },   // Glides back to Gojo for 0.2s controlled release
  { start: 64.0, pov: "minato", glide: 1.6, arcX: -2.8, arcY: 1.4 },  // Domain dissolves -> glides into Minato kneeling on ruined road
  { start: 76.5, pov: "wide",   glide: 2.2, arcX: 4.5, arcY: 3.5 },   // Continuous rising drone pullback for Combat Matrix Verdict!
];

function buildAct5Scene(): SceneDef {
  return {
    key: "v004-act5-single-v2",
    duration: ACT5_DURATION,
    fps: 30,
    pieces: buildIndianSandboxCityPieces(),
    fields: [
      radialBlastField({
        id: "pre-ruin",
        origin: [0, 12, -52],
        at: 0.01,
        speed: 140,
        power: 190000,
        thickness: 22,
        loft: 0.35,
      }),
    ],
  };
}

export const V004Act5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const scene = useMemo(buildAct5Scene, []);
  const sim = usePhysics(scene);

  const inOutro = t >= 91.0;
  // Seamless Domain Expansion envelope: expands 29.8..32.0s, holds 32.0..62.2s, dissolves smoothly 62.2..64.2s!
  const voidMix = t < 29.8
    ? 0
    : t < 32.0
      ? smoothstep(29.8, 32.0, t)
      : t < 62.2
        ? 1
        : 1 - smoothstep(62.2, 64.2, t);
  const inVoidFull = voidMix > 0.85;
  const inVerdict = t >= 79.0 && t < 91.0;

  // Continuous fighter paths (starting at EXACT SEAMS.S4_5, smoothly descending post-Void to ruined street!)
  let gojoPos: V3 = SEAMS.S4_5.gojoPos;
  let minatoPos: V3 = SEAMS.S4_5.minatoPos;

  if (t < 18) {
    gojoPos = SEAMS.S4_5.gojoPos;
    if (t < 11.5) {
      minatoPos = lerpV3(SEAMS.S4_5.minatoPos, [-4.5, 36.5, -54.0], smoothstep(0, 11.5, t));
    } else if (t < 11.85) {
      minatoPos = lerpV3([-4.5, 36.5, -54.0], [2.4, 34.4, -44.2], smoothstep(11.5, 11.85, t));
    } else {
      minatoPos = lerpV3([2.4, 34.4, -44.2], [0.4, 34.1, -43.6], smoothstep(11.85, 18.0, t));
    }
  } else if (t < 32) {
    gojoPos = SEAMS.S4_5.gojoPos;
    // Polish Fix #3: Keep Minato ~4.4 m ahead of Gojo during crossed-finger Domain sign so his Rasengan NEVER glares over Gojo's fingers!
    minatoPos = [0.4, 34.1, -43.6];
  } else if (t < 62.2) {
    // Inside Unlimited Void cosmic space!
    minatoPos = [0.2, 34.1, -43.6];
    gojoPos = t < 51.5
      ? SEAMS.S4_5.gojoPos
      : lerpV3(SEAMS.S4_5.gojoPos, [0.2, 34.1, -45.0], smoothstep(51.5, 59.0, t));
  } else {
    // Smooth descent from 34m altitude down onto the quiet smoking street during Domain dissolve (62.2..65.5s)!
    const drop = smoothstep(62.2, 65.5, t);
    minatoPos = lerpV3([0.2, 34.1, -43.6], [0, 0.05, -24.0], drop);
    gojoPos = lerpV3([0.2, 34.1, -45.0], [0, 0.05, -36.0], drop);
  }

  const cam = resolveSingleTakeCamera(t, ACT5_BEATS, (pov) => {
    if (pov === "gojo") {
      return {
        pos: [gojoPos[0], gojoPos[1] + 1.65, gojoPos[2]],
        look: [minatoPos[0], minatoPos[1] + 1.2, minatoPos[2]],
        fov: inVoidFull ? 64 : 58,
      };
    }
    if (pov === "minato") {
      return {
        pos: [minatoPos[0], minatoPos[1] + (t >= 64 ? 0.95 : 1.55), minatoPos[2]],
        look: [gojoPos[0], gojoPos[1] + 1.35, gojoPos[2]],
        fov: inVoidFull ? 66 : 58,
      };
    }
    // Continuous rising drone pullback for Combat Matrix Verdict!
    const u = smoothstep(76.5, 90.0, t);
    return {
      pos: lerpV3([6, 8, -14], [18, 42, 6], u),
      look: [0, 8, -48],
      fov: 56,
    };
  });

  let gojoPovAction: GojoPovAction = "idle";
  if (t >= 17.5 && t < 32) gojoPovAction = "domainSign";
  else if (t >= 51.5 && t < 64) gojoPovAction = "palmTouch";

  let minatoPovAction: MinatoPovAction = "rasengan";
  if (t < 9) minatoPovAction = "fanKunai";
  else if (t < 18) minatoPovAction = "rasengan";
  else if (voidMix > 0.5) minatoPovAction = "frozenVoid";
  else if (t >= 64) minatoPovAction = "kneel";

  const kcm = t < 32 ? SEAMS.S4_5.kcm : t < 64 ? 0.28 : 0;
  const flash = pulseAt(t, [11.5, 31.4, 63.2], 0.35) * 0.55;
  const isVoidFlash = pulseAt(t, [31.4, 63.2], 0.4) > 0.05;

  let techniqueCallout: { text: string; color: string } | null = null;
  if (t >= 20 && t < 31) techniqueCallout = { text: "DOMAIN EXPANSION · UNLIMITED VOID", color: "#ffffff" };
  else if (t >= 33 && t < 48) techniqueCallout = { text: "UNLIMITED VOID · ∞ INFORMATION OVERLOAD", color: "#df80ff" };
  else if (t >= 54 && t < 62) techniqueCallout = { text: "0.2 SECOND CONTROLLED RELEASE", color: "#63ecff" };

  const hudSnap: V004HudSnapshot = {
    pov: cam.activePov,
    hudOpacity: cam.hudOpacity,
    gojoEnergy: "∞",
    gojoState: inVoidFull ? "UNLIMITED VOID · ACTIVE" : t >= 64 ? "MATCH COMPLETE" : t < 2 ? "SIX EYES LOCKED" : "DOMAIN EXPANSION",
    minatoChakraPct: sampleKeys([[0, SEAMS.S4_5.minatoChakraPct], [18, 42], [32, 34], [64, 4], [78, 4]], t),
    minatoKcm: kcm > 0.25 && !inVoidFull,
    minatoVoidLocked: inVoidFull,
    minatoState: inVoidFull ? "TELEPORT LOCKED · COGNITIVE FREEZE" : t >= 64 ? "CHAKRA DEPLETED" : "FINAL BARRAGE · 6 KUNAI",
    damageUsd: sampleKeys([[0, SEAMS.S4_5.damageUsd], [32, 18.4e9], [96, 18.4e9]], t),
    flash,
    flashColor: isVoidFlash ? "#ffffff" : "#ffd23f",
    techniqueCallout,
  };

  // Expanding/dissolving cosmic Domain Barrier Shell (gives a true ZERO-CUT spatial transition!)
  const domeR = t < 32.0 ? 2.5 + smoothstep(29.8, 32.0, t) * 48 : 50 - smoothstep(62.2, 64.2, t) * 48;

  return (
    <AbsoluteFill style={{ background: "#03050a" }}>
      {!inOutro && (
        <ThreeCanvas width={width} height={height} shadows dpr={1}>
          <FrameKick />
          <PerspectiveCamera makeDefault position={cam.camPos} fov={cam.fov} near={0.08} far={900} onUpdate={(c) => c.lookAt(...cam.camLook)} />

          {inVoidFull ? (
            <>
              <color attach="background" args={["#020308"]} />
              <ambientLight intensity={0.85} color="#d8e8ff" />
              <directionalLight position={[10, 20, 10]} intensity={1.3} color="#ffffff" />
              <UnlimitedVoidDomain center={[0, 34, -46]} t={t} intensity={voidMix} />
            </>
          ) : (
            <>
              <IndianSandboxBackdrop detail={false}
                storm={t < 32 ? SEAMS.S4_5.storm : 0.48}
                night={t < 32 ? SEAMS.S4_5.night : 0.56}
                groundHeat={t < 32 ? SEAMS.S4_5.groundHeat : 0.22}
                focus={[0, 12, -48]}
              />
              {sim && <DestructiblePieces sim={sim} t={Math.max(4.5, t)} heat={t < 32 ? SEAMS.S4_5.heat : 0.16} heatOrigin={[0, 10, -52]} heatRadius={65} />}
              <StormCloudDeck center={[0, 0, -56]} t={t} baseY={56} thickness={14} radius={115} underGlow={t < 32 ? 0.88 : 0.2} count={140} seed="a4cld" />
              <BedrockFissures center={[0, 0.08, -54]} radius={32} progress={0.95} seed="a4fis" />
              {/* Matching SEAM 4->5 moonlight rim light on Minato in the storm clouds (0..8s)! */}
              {t < 10 && (
                <>
                  <pointLight position={[minatoPos[0] + 4, minatoPos[1] + 4, minatoPos[2] + 6]} color="#ffe48a" intensity={24} distance={40} decay={1.4} />
                  <BranchingLightning from={[minatoPos[0] - 12, 68, minatoPos[2] - 8]} to={[minatoPos[0], minatoPos[1] + 2, minatoPos[2]]} t={t} period={2.2} thickness={0.12} color="#ffd23f" seed="rimL" />
                </>
              )}
              {/* Expanding/dissolving black-violet Domain Barrier Dome swallowing the ruined sky! */}
              {voidMix > 0.02 && (
                <mesh position={[gojoPos[0], gojoPos[1] + 1.5, gojoPos[2]]}>
                  <icosahedronGeometry args={[domeR, 2]} />
                  <meshBasicMaterial color="#0b0618" transparent opacity={voidMix * 0.92} side={THREE.BackSide} depthWrite={false} />
                </mesh>
              )}
            </>
          )}

          {/* 6-point golden kunai ring around Gojo during Minato's final gambit (6..30s) */}
          {!inVoidFull && t >= 6 && t < 30.5 && (
            <group position={[gojoPos[0], gojoPos[1] + 1.2, gojoPos[2]]}>
              {Array.from({ length: 6 }, (_, i) => {
                const ang = (i / 6) * Math.PI * 2 + t * 0.6;
                return (
                  <FlyingRaijinKunai
                    key={i}
                    position={[Math.cos(ang) * 3.8, Math.sin(ang * 2) * 0.9, Math.sin(ang) * 3.8]}
                    rotation={[0, -ang + Math.PI / 2, 0]}
                    scale={1.2}
                    glowSeal={1}
                  />
                );
              })}
            </group>
          )}

          {!inVoidFull && <YellowFlashTrail from={[-4.5, 37.5, -54.0]} to={[2.4, 35.2, -44.2]} t={t} at={11.5} dur={0.75} thickness={0.22} seed="a5y1" />}

          {/* Single-Take POV Rigs & Full 3D Fighters */}
          {cam.inGojoEyes && (
            <GojoPovRig camPos={cam.camPos} camLook={cam.camLook} action={gojoPovAction} t={t} sixEyesGlow={1} />
          )}
          {cam.inMinatoEyes && (
            <MinatoPovRig camPos={cam.camPos} camLook={cam.camLook} action={minatoPovAction} t={t} kcm={kcm} />
          )}
          {!cam.inGojoEyes && (
            <BlockyGojo
              position={gojoPos}
              rotation={[0, faceYaw(gojoPos, minatoPos), 0]}
              pose={inVoidFull ? "floatIdle" : t >= 64 ? "victory" : t >= 17.5 ? "domainSign" : "floatIdle"}
              t={t}
              blindfold={t >= 68}
              infinityStrength={inVoidFull ? 0.35 : 0.9}
            />
          )}
          {!cam.inMinatoEyes && (
            <BlockyMinato
              position={minatoPos}
              rotation={[0, faceYaw(minatoPos, gojoPos), 0]}
              pose={inVoidFull ? "frozenVoid" : t >= 64 ? "kneelAftermath" : t >= 18 ? "standReady" : "rasenganDive"}
              t={t}
              kcm={kcm}
            />
          )}

          <PostFX ao={0} jitter={0} strength={inVoidFull ? 0.85 : 0.58} />
        </ThreeCanvas>
      )}

      {!inOutro && <V004Hud snap={hudSnap} opacity={inVerdict ? 0 : cam.hudOpacity} />}
      {inVerdict && <CombatMatrixCard progress={smoothstep(79.2, 81.0, t)} />}

      <V004Audio act={5} duration={ACT5_DURATION} />
      <Sequence from={Math.round(91 * FPS)} durationInFrames={Math.round(5 * FPS)}>
        <Outro line="Next: What If Gravity Turned Off for 60 Seconds?" grain />
      </Sequence>
    </AbsoluteFill>
  );
};
