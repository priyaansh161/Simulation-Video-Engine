// EPISODE 10 ENGINE v5.4 DIRECTED PROTOTYPE (V010-FredTest · 8.0 s = 240 frames @ 30 fps):
// Full DIRECTION_GITA.md + Engine v5.4 upgrade incorporating owner feedback:
//   - Vibrant sunlit CinematicCity (flavor="mumbai") + integrated Downtown Times Square Plaza (ZERO floating slabs!)
//   - WorldMood.sunlitPop + WorldLightingRig (fogExp2 aerial haze) + PostFX filmic sunlit grade
//   - Cone-free smooth volumetric PunchShockwave (glassy Fresnel shell + FBM VolumetricDustRing + glow sparks + pointLight)
//   - Engine v5.4 RadiantBlastDome + VolumetricSmokeColumn + EmberSwarm on high-energy hits
//   - Reactive NPCs (commuters turning heads + filming on SmartphoneScreen, PoliceCruiser strobes, SurveillanceDrone)
//   - Multi-angle Director cuts (3rd-person reverse -> macro insert -> lateral sprint dolly -> low sakuga hero -> aerial recoil)
//   - Borderless MinimalHud telemetry (Punch #, Joules, TNT, Speed, Blast Radius, Public Damage)
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../../three/AimedCamera";
import { PostFX } from "../../three/PostFX";
import { WORLD_MOODS, WorldLightingRig, applyAutoExposure, lerpWorldMood } from "../../three/WorldMood";
import { CinematicCity, GlossyCityBus } from "../../worlds/CinematicCity";
import {
  CROWD_LOOKS,
  NpcActor,
  PoliceCruiser,
  RESPONDER_LOOKS,
  SurveillanceDrone,
  moveBetween,
} from "../../three/NpcDirector";
import { PlazaBillboard, SmartphoneScreen, TrafficSignalPost } from "../../three/DiegeticScreen";
import {
  ArticulatedFred,
  blendPose,
  poseBoxingGuard,
  poseFightArm,
  posePanicSprint,
  posePunch,
  poseRecoilFlight,
  type ArticulatedPose,
} from "../../three/ArticulatedFred";
import { PunchShockwave } from "../../three/ShockwaveFX";
import { EmberSwarm, RadiantBlastDome, VolumetricSmokeColumn } from "../../three/CinematicVFX";
import { ImpactFrameWrapper, type ImpactFrameSpec } from "../../kit/ImpactFrame";
import { MinimalHud } from "../../kit/MinimalHud";
import { PerimeterRing } from "../../kit/Director";
import type { V3 } from "../../physics/sim";

export const FRED_TEST_SECONDS = 8.0;

const IMPACTS: ImpactFrameSpec[] = [
  // Tier 1 (low intensity, 1 frame) on BEST Bus impact (f=36 -> t=1.20 s)
  { atFrame: 36, intensity: 0.38, durationFrames: 1, cx: 0.54, cy: 0.50, seed: "v54bus" },
  // Tier 4 (extreme sakuga, 3 frames) on Mega Building/Plaza Strike (f=150..152 -> t=5.00 s)
  { atFrame: 150, intensity: 0.90, durationFrames: 3, cx: 0.50, cy: 0.48, seed: "v54mega" },
];

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export const FredTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Timeline (8.0 s = 240 frames):
  //   0.00..2.20s: Shot 1 — Sunlit intersection, Fred faces glossy red BEST bus (hit at t=1.20s, f=36: Tier 1 impact + cone-free shockwave + bus flips!)
  //   2.20..3.45s: Shot 2 — Tight macro insert (focusBlur) on Fred fighting his mutinous right wrist while bystander films & cruiser strobes flash
  //   3.45..4.60s: Shot 3 — Lateral dolly tracking Fred's high-knee panic sprint down the sunlit avenue (-Z) past shocked crowd & hovering drone
  //   4.60..5.90s: Shot 4 — Dramatic hero strike (hit at t=5.00s, f=150..152: Tier 4 sakuga + RadiantBlastDome + VolumetricSmokeColumn + Times Square ALERT!)
  //   5.90..8.00s: Shot 5 — Newton's 3rd law recoil launch sailing smoothly backward (+Z, high down sunlit skyscraper canyon — ZERO floating slabs!)
  const tHit1 = 36 / 30;  // 1.20 s
  const tHit2 = 150 / 30; // 5.00 s

  let fredPos: V3 = [0, 0, 0.35];
  const fredYaw = Math.PI; // facing -Z straight toward the BEST bus & Downtown Times Square Plaza!
  let pose: ArticulatedPose = poseBoxingGuard(t, "focused");
  let fistGlow = 0;
  let fistColor = "#7fe9ff";
  const wrapsOn = frame < 36; // red wraps shred off on Punch #1!

  if (t < 0.55) {
    pose = poseBoxingGuard(t, "focused");
  } else if (t < 2.20) {
    // Phase calibrated so contact (0.44) lands cleanly on f=36 (t=1.20s)
    const p1 = clamp((t - 0.55) / 1.48, 0, 1);
    pose = posePunch(p1, "haymaker", t < tHit1 ? "focused" : "surprised");
    fistGlow = p1 > 0.28 && p1 < 0.58 ? Math.sin(clamp((p1 - 0.28) / 0.30, 0, 1) * Math.PI) * 0.65 : 0;
    const skid = t > tHit1 ? Math.min(1, (t - tHit1) * 1.9) : 0;
    fredPos = [0, 0, 0.35 + skid * 1.8];
  } else if (t < 3.45) {
    const u = clamp((t - 2.20) / 0.20, 0, 1);
    pose = blendPose(poseBoxingGuard(t, "surprised"), poseFightArm(t, 1), u);
    fredPos = [0, 0, 2.15];
    fistGlow = 0.45 + Math.sin(t * 24) * 0.14;
    fistColor = "#ff5a6e";
  } else if (t < 4.55) {
    const dt = t - 3.45;
    const u = clamp(dt / 0.18, 0, 1);
    const runPose = posePanicSprint(dt * 14.2, {
      glanceBack: dt > 0.35 && dt < 0.78 ? Math.sin(((dt - 0.35) / 0.43) * Math.PI) : 0,
      armTwitch: dt > 0.72 ? (dt - 0.72) * 2.5 : 0,
    });
    pose = blendPose(poseFightArm(t, 1), runPose, u);
    fredPos = [0, 0, 2.15 - dt * 8.2]; // sprinting straight down -Z toward downtown!
    fistGlow = dt > 0.65 ? 0.55 : 0.22;
    fistColor = "#ff5a6e";
  } else if (t < 5.30) {
    // Mega Punch #2: contact at t = 5.00 s (f=150)
    const p2 = clamp((t - 4.55) / 1.02, 0, 1);
    pose = posePunch(p2, "haymaker", "grimace");
    fredPos = [0, 0, -6.87];
    fistGlow = 0.92;
    fistColor = "#7fe9ff";
  } else {
    // Newton's Third Law Recoil Launch backward (+Z) and cleanly HIGH (+Y) down the open sunlit boulevard!
    const dt = t - 5.30;
    const u = clamp(dt / 0.15, 0, 1);
    pose = blendPose(posePunch(0.68, "haymaker", "panicked"), poseRecoilFlight(t), u);
    const rz = -6.87 + dt * 13.5;
    const ry = 0.1 + dt * 6.8 - 0.55 * dt * dt;
    fredPos = [0, Math.max(0.1, ry), rz];
  }

  // Glossy Red Mumbai BEST Bus launched flying down -Z toward Times Square Plaza!
  const kBus = t - tHit1;
  const busPos: V3 =
    kBus <= 0
      ? [0.2, 0, -2.0]
      : [0.2 + kBus * 2.2, Math.max(0, 7.8 * kBus - 4.6 * kBus * kBus), -2.0 - kBus * 21.0];
  const busRot: V3 = kBus <= 0 ? [0, 0.08, 0] : [kBus * 1.7, 0.08 - kBus * 1.1, kBus * 1.35];

  // Multi-angle Director camera cuts across ONE continuous sunlit world timeline (DIRECTION_GITA §2)!
  let camPos: V3;
  let camLook: V3;
  let fov = 48;
  let focusBlur = 0;

  if (t < 2.20) {
    // Shot 1: Vibrant 3rd-person action angle framing Fred, glossy BEST bus, crowd, PoliceCruiser & Times Square towers behind!
    const pull = t > tHit1 ? clamp((t - tHit1) * 1.6, 0, 1) : 0;
    camPos = [4.6 + pull * 3.8, 1.9 + pull * 1.4, 5.4 + pull * 4.2];
    camLook = [-0.4, 1.45 + pull * 0.5, -2.4 - pull * 4.0];
    fov = 48 + pull * 4;
  } else if (t < 3.45) {
    // Shot 2: Tight cinematic macro insert on Fred fighting his mutinous right arm (auto focusBlur!)
    const u = (t - 2.20) / 1.25;
    camPos = [2.35 - u * 0.35, 1.48, 0.05 + u * 0.35];
    camLook = [0.0, 1.25, 2.15];
    fov = 38;
    focusBlur = 0.55;
  } else if (t < 4.55) {
    // Shot 3: Low lateral tracking dolly beside Fred's high-knee panic sprint past bystanders & neon plaza!
    camPos = [5.2, 1.45, fredPos[2] - 2.4];
    camLook = [0.0, 1.15, fredPos[2] - 0.6];
    fov = 48;
  } else if (t < 5.95) {
    // Shot 4: Low hero angle -> pulls smoothly wide as RadiantBlastDome & VolumetricSmokeColumn erupt under ALERT billboards!
    const pull = t > tHit2 ? clamp((t - tHit2) * 1.5, 0, 1) : 0;
    camPos = [-5.4 - pull * 6.5, 1.6 + pull * 4.5, -1.8 + pull * 9.5];
    camLook = [0.0, 1.8 + pull * 2.5, -11.5 - pull * 5.0];
    fov = 50 + pull * 6;
  } else {
    // Shot 5: Sweeping sunlit skyscraper-canyon aerial follow tracking Fred's recoil flight backward!
    camPos = [7.6, fredPos[1] + 2.8, fredPos[2] + 9.2];
    camLook = [0.0, fredPos[1] + 0.6, fredPos[2] - 6.0];
    fov = 52;
  }

  // Sunlit WorldMood + smooth auto-exposure response when the mega blast ignites!
  const kBlast2 = t - tHit2;
  const flashGlow = kBlast2 > 0 && kBlast2 < 1.6 ? Math.sin(clamp(kBlast2 / 1.6, 0, 1) * Math.PI) * 0.42 : 0;
  const baseMood =
    t > tHit2
      ? lerpWorldMood(WORLD_MOODS.sunlitPop, WORLD_MOODS.goldenPop, clamp((t - tHit2) * 0.8, 0, 0.55))
      : WORLD_MOODS.sunlitPop;
  const mood = applyAutoExposure(baseMood, flashGlow);

  // Reactive bystander running away after Punch #1
  const runner = moveBetween([9.8, 0.13, 3.2], [11.5, 0.13, 18.5], t, tHit1 + 0.25, 4.5);

  // Live clean MinimalHud values (top-left = Punch # & Joules, top-right = Speed/Blast/Public Damage)
  const stage2 = frame >= 150;
  const stage1 = frame >= 36;
  const punchTitle = stage2 ? "PUNCH #16 · 100 PJ" : stage1 ? "PUNCH #7 · 100 MJ" : "PUNCH #6 · 10 MJ";
  const punchSub = stage2 ? "10¹⁷ JOULES · 23.9 MEGATONS TNT" : stage1 ? "10⁸ JOULES · 23.9 KG TNT" : "10⁷ JOULES · 2.4 KG TNT";
  const rightTop = stage2 ? "69.1% c · 13.3 KM BLAST" : stage1 ? "MACH 24.2 · 13 M BLAST" : "MACH 7.7 · 6.2 M BLAST";
  const rightSub = stage2 ? "PUBLIC DAMAGE $1.8T" : stage1 ? "PUBLIC DAMAGE $480K" : "PUBLIC DAMAGE $95K";

  return (
    <AbsoluteFill style={{ backgroundColor: mood.fog }}>
      <ImpactFrameWrapper frame={frame} impacts={IMPACTS}>
        <ThreeCanvas
          width={1920}
          height={1080}
          shadows="percentage"
          dpr={1}
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <AimedCamera makeDefault position={camPos} look={camLook} fov={fov} near={0.15} far={1800} />

          <WorldLightingRig
            mood={mood}
            target={[0, 1, fredPos[2]]}
            camPos={camPos}
            t={t}
            shadowExtent={72}
          />

          {/* ENGINE v5.4 SUNLIT CINEMATIC CITY + INTEGRATED DOWNTOWN TIMES SQUARE PLAZA (ZERO FLOATING SLABS!) */}
          <CinematicCity
            flavor="mumbai"
            t={t}
            traffic={false}
            downtownPlaza
            plazaLiveMode={stage2 ? "alert" : stage1 ? "aerial" : "normal"}
            plazaHeadline={stage2 ? "EMERGENCY ALERT" : "SHOCKWAVE IN DOWNTOWN MUMBAI"}
            plazaSubline={stage2 ? "EVACUATE AVENUE IMMEDIATELY" : "LIVE SKYCAM · UNEXPLAINED BLAST"}
            plazaSpecks={stage2 ? 0.35 : 0}
          />

          {/* Working 3D Traffic Signals & Live Flush Avenue Billboards */}
          <TrafficSignalPost position={[8.6, 0.13, 8.6]} yaw={Math.PI} state={stage1 ? "red" : "green"} walk={!stage1} />
          <TrafficSignalPost position={[-8.6, 0.13, -8.6]} yaw={0} state="red" walk={false} />
          <PlazaBillboard
            position={[-15.65, 11.8, -24.0]}
            rotation={[0, Math.PI * 0.5, 0]}
            width={12.0}
            height={6.2}
            mode={stage2 ? "alert" : stage1 ? "aerial" : "news"}
            headline={stage2 ? "EMERGENCY ALERT" : "SHOCKWAVE AT INTERSECTION"}
            subline={stage2 ? "TAKE SHELTER NOW" : "LIVE AERIAL FEED"}
            t={t}
          />

          {/* Reactive NPCs & Civic Machinery (DIRECTION_GITA §3 — never empty the street!) */}
          <PoliceCruiser position={[-5.4, 0, 11.2]} yaw={0.35} t={t} strobes doorOpen={0.75} phase={0.1} />
          <NpcActor
            position={[-3.2, 0, 10.6]}
            yaw={2.85}
            look={RESPONDER_LOOKS.sergeant}
            behavior={stage1 ? "point" : "cordon"}
            lookAt={fredPos}
            t={t}
          />
          {/* Bystander filming Fred on live SmartphoneScreen */}
          <NpcActor
            position={[9.6, 0.13, 1.6]}
            yaw={-1.45}
            look={CROWD_LOOKS[0]}
            behavior="raiseDevice"
            lookAt={fredPos}
            t={t}
            holdR={<SmartphoneScreen position={[0, -0.05, 0.12]} rotation={[1.4, 0, 0]} mode={stage1 ? "alert" : "camera"} t={t} />}
          />
          <NpcActor
            position={[10.2, 0.13, -4.5]}
            yaw={-1.9}
            look={CROWD_LOOKS[3]}
            behavior={stage1 ? "backAway" : "idle"}
            lookAt={fredPos}
            t={t}
          />
          <NpcActor
            position={runner.pos}
            yaw={runner.yaw}
            look={CROWD_LOOKS[1]}
            behavior={runner.moving ? "sprint" : "idle"}
            lookAt={runner.moving ? undefined : fredPos}
            t={t}
          />
          <SurveillanceDrone
            position={[-4.5, 4.6, fredPos[2] - 4.0]}
            t={t}
            failAge={t - tHit2}
          />

          {/* ARTICULATED MINECRAFT+ FRED */}
          <ArticulatedFred
            position={fredPos}
            rotation={[0, fredYaw, 0]}
            pose={pose}
            t={t}
            wraps={wrapsOn}
            fistGlow={fistGlow}
            fistGlowColor={fistColor}
          />

          {/* Glossy Red Mumbai BEST Bus launched down -Z! */}
          <group position={busPos} rotation={busRot}>
            <GlossyCityBus position={[0, 0, 0]} color="#e0352b" stripe="#fff3d6" />
          </group>

          {/* CONE-FREE ENGINE v5.4 VOLUMETRIC SHOCKWAVE #1 (BEST Bus Punch #7!) */}
          <PunchShockwave
            origin={[0, 1.05, -0.75]}
            dir={[0, 0, -1]}
            k={t - tHit1}
            radius={11.5}
            life={1.65}
            shredWraps
            dustCount={36}
            seed="v54p1"
          />

          {/* CONE-FREE ENGINE v5.4 VOLUMETRIC SHOCKWAVE #2 + RADIANT BLAST DOME + VOLUMETRIC SMOKE COLUMN! */}
          <PunchShockwave
            origin={[0, 1.1, -9.2]}
            dir={[0, 0, -1]}
            k={kBlast2}
            radius={22}
            life={2.0}
            fusion
            dustCount={42}
            seed="v54p2"
          />
          {kBlast2 > 0 && kBlast2 < 2.6 && (
            <>
              <RadiantBlastDome
                position={[0, 0.2, -13.5]}
                radius={Math.min(5.2, 0.8 + kBlast2 * 5.8)}
                domeRadius={Math.min(18.5, 1.8 + Math.pow(kBlast2, 0.5) * 14.5)}
                t={t}
                intensity={Math.max(0, 1 - kBlast2 / 2.6)}
              />
              <VolumetricSmokeColumn
                position={[0, 0.2, -13.5]}
                radius={4.5}
                height={24}
                count={42}
                t={kBlast2 * 2.4}
                fireGlow={Math.max(0.15, 0.85 - kBlast2 * 0.35)}
                opacity={Math.min(0.88, kBlast2 * 2.2)}
                seed="v54smk"
              />
              <EmberSwarm position={[0, 0.5, -13.5]} radius={12} height={18} count={110} t={t} seed="v54emb" />
              <PerimeterRing
                center={[0, 0.05, -13.5]}
                radius={13.0}
                progress={clamp(kBlast2 * 2.2, 0, 1)}
                color="#7fe9ff"
              />
            </>
          )}

          {/* Engine v5.4 Filmic Sunlit Grading + AO + Bloom + Macro Focus Blur */}
          <PostFX
            ao={0.8}
            aoRadius={0.85}
            strength={0.30}
            radius={0.38}
            threshold={0.88}
            grade
            exposure={mood.exposure}
            vibrance={mood.vibrance}
            contrast={1.06}
            warmth={0.03}
            vignette={0.10}
            focusBlur={focusBlur}
          />
        </ThreeCanvas>
      </ImpactFrameWrapper>

      {/* ENGINE v5.4 CLEAN BORDERLESS MINIMAL HUD (96% pure cinema + all requested Joules/Punch/Damage telemetry!) */}
      <MinimalHud primary={punchTitle} secondary={punchSub} corner="top-left" scrim />
      <MinimalHud
        primary={rightTop}
        secondary={rightSub}
        accent={stage2 ? "NEWTON'S 3RD LAW RECOIL LAUNCH" : stage1 ? "SONIC SHOCKWAVE · NO CONE" : "LIVE PHYSICS"}
        accentColor={stage2 ? "#ff7a90" : "#7fe9ff"}
        corner="top-right"
        scrim
      />
    </AbsoluteFill>
  );
};
