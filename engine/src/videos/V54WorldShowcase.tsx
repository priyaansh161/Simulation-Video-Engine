// ENGINE v5.4 SUNLIT CINEMATIC WORLD & DIRECTION SHOWCASE (12 s = 360 frames @ 30 fps):
// Verifies every upgrade in one continuous vibrant sunlit Mumbai/Metro intersection:
//   Shot 1 (0..2s): Wide sunlit urban canyon & poppy Mumbai intersection (sunlitPop + MinimalHud)
//   Shot 2 (2..4s): Tight macro insert close-up on AnalogSurveyMeter & SmartphoneScreen (auto focusBlur)
//   Shot 3 (4..6s): Reactive NPC civic escalation (PoliceCruiser strobes, HazmatTruck, officers, live aerial PlazaBillboard)
//   Shot 4 (6..8s): 3rd-person reverse observational shot past SurveillanceDrone + BombSquadRobot + ArticulatedFred
//   Shot 5 (8..10s): God's-eye top-down tactical diagram with animated PerimeterRing
//   Shot 6 (10..12s): Smooth volumetric StylizedFlame + VolumetricSmokeColumn + EmberSwarm over crisp blocky city!
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../three/AimedCamera";
import { PostFX } from "../three/PostFX";
import { WORLD_MOODS, WorldLightingRig, lerpWorldMood } from "../three/WorldMood";
import { CinematicCity } from "../worlds/CinematicCity";
import {
  AnalogSurveyMeter,
  BeltPager,
  PlazaBillboard,
  SmartphoneScreen,
  TrafficSignalPost,
} from "../three/DiegeticScreen";
import {
  BombSquadRobot,
  CROWD_LOOKS,
  HazmatTruck,
  NpcActor,
  PoliceCruiser,
  RESPONDER_LOOKS,
  SurveillanceDrone,
} from "../three/NpcDirector";
import { ArticulatedFred, poseBoxingGuard } from "../three/ArticulatedFred";
import { EmberSwarm, StylizedFlame, VolumetricSmokeColumn } from "../three/CinematicVFX";
import { PerimeterRing, resolveDirectorShot, type DirectorShot } from "../kit/Director";
import { MinimalHud } from "../kit/MinimalHud";
import type { V3 } from "../physics/sim";

export const V54_SHOWCASE_SECONDS = 12;

const FRED_POS: V3 = [10.4, 0.13, 14.8];

const SHOTS: DirectorShot[] = [
  {
    id: "wide_canyon",
    kind: "dolly",
    from: 0,
    to: 2,
    pos: [6.8, 2.5, 23.0],
    posEnd: [4.2, 2.3, 18.5],
    look: [-2.5, 6.5, -24.0],
    lookEnd: [-1.8, 5.8, -28.0],
    fov: 50,
  },
  {
    id: "insert_meter",
    kind: "insert",
    from: 2,
    to: 4,
    pos: [10.68, 1.56, 13.52],
    posEnd: [10.72, 1.56, 13.42],
    look: [11.24, 1.52, 12.68],
    lookEnd: [11.24, 1.52, 12.68],
    fov: 32,
    focusBlur: 0.72,
  },
  {
    id: "npc_response",
    kind: "dolly",
    from: 4,
    to: 6,
    pos: [14.6, 2.25, 18.8],
    posEnd: [11.8, 2.15, 16.5],
    look: [-3.5, 4.6, -3.5],
    lookEnd: [-2.8, 5.2, -5.0],
    fov: 52,
  },
  {
    id: "reverse_drone",
    kind: "reverse",
    from: 6,
    to: 8,
    pos: [4.2, 2.85, 7.6],
    posEnd: [4.8, 2.65, 8.8],
    look: [10.8, 2.1, 15.2],
    lookEnd: [10.4, 1.6, 14.8],
    fov: 46,
  },
  {
    id: "top_down",
    kind: "topDown",
    from: 8,
    to: 10,
    pos: [0.0, 56.0, 4.0],
    posEnd: [0.0, 62.0, 4.0],
    look: [0.0, 0.0, 0.0],
    fov: 46,
    handheld: 0,
  },
  {
    id: "volumetric_fire",
    kind: "dolly",
    from: 10,
    to: 12,
    pos: [-8.2, 2.4, 17.5],
    posEnd: [-6.4, 2.6, 15.2],
    look: [2.5, 4.8, -4.0],
    lookEnd: [2.8, 5.4, -5.5],
    fov: 50,
  },
];

export const V54WorldShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const shot = resolveDirectorShot(SHOTS, t);
  const isFireShot = t >= 10;
  const mood = isFireShot
    ? lerpWorldMood(WORLD_MOODS.goldenPop, WORLD_MOODS.crimsonClimax, 0.22)
    : t >= 6 && t < 10
      ? lerpWorldMood(WORLD_MOODS.sunlitPop, WORLD_MOODS.goldenPop, 0.35)
      : WORLD_MOODS.sunlitPop;

  const hudPrimary =
    t < 2
      ? "TIME PASSED 04:15"
      : t < 4
        ? "TIME PASSED 18:40"
        : t < 6
          ? "TIME PASSED 31:20"
          : t < 8
            ? "TIME PASSED 46:50"
            : t < 10
              ? "TIME PASSED 52:10"
              : "TIME PASSED 64:30";

  const hudSecondary =
    t < 2
      ? "BASELINE · NORMAL DAYLIGHT"
      : t < 4
        ? "ANOMALY × 84,000"
        : t < 6
          ? "ANOMALY × 140 MILLION"
          : t < 8
            ? "ANOMALY × 1.8 TRILLION"
            : t < 10
              ? "PERIMETER RADIUS · 30 M"
              : "THERMAL OUTPUT × 48 QUADRILLION";

  return (
    <AbsoluteFill style={{ backgroundColor: mood.fog }}>
      <ThreeCanvas
        width={1920}
        height={1080}
        shadows="percentage"
        dpr={1}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <AimedCamera
          makeDefault
          position={shot.pos}
          look={shot.look}
          fov={shot.fov}
          roll={shot.roll}
          near={0.12}
          far={1800}
        />

        <WorldLightingRig
          mood={mood}
          target={[0, 0, 0]}
          camPos={shot.pos}
          t={t}
          shadowExtent={72}
          fogScale={shot.kind === "topDown" ? 0.45 : 1.0}
        />

        {/* Flagship upgraded sunlit architectural city with integrated Downtown Times Square Plaza down -Z! */}
        <CinematicCity
          flavor="mumbai"
          t={t}
          traffic={!isFireShot}
          downtownPlaza
          plazaLiveMode={t < 6 ? "aerial" : t < 10 ? "alert" : "nosignal"}
          plazaHeadline={t < 6 ? "AVENUE CLOSED AT RUSH HOUR" : "EMERGENCY ALERT"}
          plazaSubline="GET INSIDE · STAY INSIDE"
          plazaSpecks={t >= 4 && t < 6 ? 0.35 : 0}
        />

        {/* Working 3D Traffic Signals & Walk Signals on the intersection corners */}
        <TrafficSignalPost position={[8.6, 0.13, 8.6]} yaw={Math.PI} state={t < 6 ? "green" : "red"} walk={t < 6} />
        <TrafficSignalPost position={[-8.6, 0.13, -8.6]} yaw={0} state="red" walk={false} />

        {/* Giant Diegetic LED Plaza Billboards mounted 100% FLUSH on exact inner avenue facades (zero clipping!) */}
        <PlazaBillboard
          position={[-15.65, 11.8, -24.0]}
          rotation={[0, Math.PI * 0.5, 0]}
          width={12.0}
          height={6.2}
          mode={t < 6 ? "aerial" : t < 10 ? "alert" : "nosignal"}
          headline={t < 6 ? "AVENUE CLOSED AT RUSH HOUR" : "EMERGENCY ALERT"}
          subline="GET INSIDE · STAY INSIDE"
          specks={t >= 4 && t < 6 ? 0.35 : 0}
          t={t}
        />
        <PlazaBillboard
          position={[21.15, 11.8, 24.0]}
          rotation={[0, -Math.PI * 0.5, 0]}
          width={10.2}
          height={5.4}
          mode={t < 6 ? "news" : "alert"}
          headline="EMERGENCY ALERT"
          subline="STAY CLEAR OF INTERSECTION"
          t={t}
        />

        {/* Fred (human vessel) on the corner plaza */}
        <ArticulatedFred
          position={FRED_POS}
          rotation={[0, -2.55, 0]}
          pose={poseBoxingGuard(t, t > 6 ? "surprised" : "calm")}
          t={t}
          wraps={false}
          fistGlow={isFireShot ? 0.75 : 0}
        />

        {/* Reactive NPCs & Civic Escalation Choreography */}
        {/* 1. Sergeant holding the live AnalogSurveyMeter upright toward the viewer + Officer holding SmartphoneScreen */}
        <NpcActor
          position={[11.6, 0.13, 12.2]}
          yaw={-0.35}
          look={RESPONDER_LOOKS.sergeant}
          behavior="raiseDevice"
          lookAt={FRED_POS}
          t={t}
          holdR={
            <AnalogSurveyMeter
              position={[0.02, -0.06, 0.14]}
              rotation={[1.38, -0.25, 0]}
              scale={1.15}
              reading={6.2 + (t % 2) * 1.9}
              multiplier="x100"
              unit="mR/hr"
              dialAngle={0.4}
            />
          }
        />
        <NpcActor
          position={[10.5, 0.13, 11.7]}
          yaw={0.25}
          look={RESPONDER_LOOKS.police}
          behavior="raiseDevice"
          lookAt={FRED_POS}
          t={t}
          holdR={
            <SmartphoneScreen
              position={[0.02, -0.04, 0.14]}
              rotation={[1.38, 0.25, 0]}
              mode="camera"
              specks={0.62}
              scale={1.45}
              t={t}
            />
          }
        />
        {/* Live Belt Pager on the nearby patrol officer */}
        <BeltPager position={[10.68, 0.96, 11.82]} rotation={[0, 0.3, 0]} valueText="0.38" bars={7} alarm t={t} />

        {/* 2. Patrol Cruisers blocking intersection with REAL red/blue strobe light pools + Hazmat team */}
        <PoliceCruiser position={[1.8, 0.0, 2.2]} yaw={0.62} t={t} strobes doorOpen={0.85} phase={0.1} />
        <PoliceCruiser position={[-4.2, 0.0, -5.8]} yaw={-0.48} t={t} strobes phase={0.55} />
        <HazmatTruck position={[-6.8, 0.0, 1.8]} yaw={0.25} t={t} />

        {/* Hi-vis cordon officers & yellow hazmat techs backing away */}
        <NpcActor position={[4.5, 0.0, 5.2]} yaw={0.8} look={RESPONDER_LOOKS.hivis} behavior="cordon" lookAt={FRED_POS} t={t} />
        <NpcActor position={[-2.2, 0.0, 4.6]} yaw={1.1} look={RESPONDER_LOOKS.hazmat} behavior="backAway" lookAt={FRED_POS} t={t} phase={0.4} />
        <NpcActor position={[-3.4, 0.0, 6.2]} yaw={1.0} look={RESPONDER_LOOKS.hazmat} behavior="backAway" lookAt={FRED_POS} t={t} phase={1.7} />

        {/* Commuters & bystanders actively reacting along crosswalk & plaza */}
        {CROWD_LOOKS.map((look, i) => (
          <NpcActor
            key={i}
            position={[-9.5 - (i % 3) * 1.4, 0.13, 9.5 + Math.floor(i / 3) * 2.2 + (i % 2) * 0.6]}
            yaw={t > 5 ? -Math.PI * 0.75 : 0.85}
            look={look}
            behavior={t > 5 ? "sprint" : "walk"}
            lookAt={FRED_POS}
            t={t}
            phase={i * 1.3}
          />
        ))}

        {/* 3. Bomb-Squad Robot & Hovering Police Drone */}
        <BombSquadRobot position={[8.6, 0.13, 13.4]} yaw={0.75} active={t < 7} t={t} />
        <SurveillanceDrone
          position={[6.2, 2.65, 10.6]}
          yaw={0.65}
          t={t}
          failAge={t > 7.4 ? t - 7.4 : -1}
        />

        {/* 4. Top-Down Perimeter Ring (Shot 5) */}
        {t >= 8 && t < 10 && (
          <PerimeterRing
            center={[0, 0.06, 0]}
            radius={22}
            progress={Math.min(1, (t - 8) / 1.45)}
            thickness={0.75}
            color="#ffe042"
          />
        )}

        {/* 5. Smooth Volumetric Fire, Smoke Column & Embers over crisp blocky city (Shot 6) */}
        {isFireShot && (
          <group>
            <StylizedFlame position={[1.2, 0.05, 1.8]} scale={2.4} height={3.6} t={t} seed={1.2} />
            <StylizedFlame position={[4.8, 0.05, -2.5]} scale={2.8} height={4.4} t={t} seed={3.7} />
            <StylizedFlame position={[-3.2, 0.05, -5.0]} scale={2.2} height={3.2} t={t} seed={6.1} />
            <StylizedFlame position={[8.2, 0.13, 6.2]} scale={1.8} height={2.8} t={t} seed={8.4} />
            <VolumetricSmokeColumn
              position={[2.5, 0.6, -2.0]}
              radius={4.6}
              height={26}
              count={52}
              t={t}
              smokeColor="#424752"
              fireGlow={0.82}
              opacity={0.84}
            />
            <EmberSwarm position={[2.0, 0.4, -1.0]} radius={9.5} height={18} count={140} t={t} />
          </group>
        )}

        {/* Engine v5.4 Graded PostFX: AO + Calibrated Bloom + Crisp Sunlit Filmic Vibrance + Auto Macro FocusBlur! */}
        <PostFX
          ao={0.8}
          aoRadius={0.85}
          strength={0.32}
          radius={0.38}
          threshold={0.92}
          grade
          exposure={mood.exposure}
          vibrance={mood.vibrance}
          contrast={1.06}
          warmth={0.03}
          vignette={0.10}
          focusBlur={shot.focusBlur}
        />
      </ThreeCanvas>

      {/* Clean 2-Line Minimal Cinematic HUD */}
      <MinimalHud primary={hudPrimary} secondary={hudSecondary} />
    </AbsoluteFill>
  );
};
