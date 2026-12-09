// EPISODE 10 PROTOTYPE SHOWCASE (V010-FredTest · 6.0 s = 180 frames @ 30 fps):
// Visual approval test for Engine v5.3 upgrades:
//   1. Articulated "Minecraft+" Fred (14 joints: elbows, knees, waist twist, expressive blocky face, cyan watch, red wraps)
//   2. Tier 1 subtle Impact Frame (f=32, BEST Bus) + Mach Vapor Cone + translucent Fresnel ShockwaveDome + shredding wraps
//   3. Comedy `poseFightArm` + high-knee `posePanicSprint` down sunlit MumbaiStreet
//   4. Tier 4 extreme 3-frame Sakuga Impact sequence (f=112..114) + Newton's 3rd Law `poseRecoilFlight` backward launch!
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../../three/AimedCamera";
import { PostFX } from "../../three/PostFX";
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
import { ImpactFrameWrapper, type ImpactFrameSpec } from "../../kit/ImpactFrame";
import { CityBus, Crows, FOG, MumbaiStreetStatic, SkyAndClouds } from "../../worlds/MumbaiStreet";
import type { V3 } from "../../physics/sim";

export const FRED_TEST_SECONDS = 6.0;

const IMPACTS: ImpactFrameSpec[] = [
  // Tier 1 (low intensity, 1 frame) on BEST Bus impact
  { atFrame: 32, intensity: 0.38, durationFrames: 1, cx: 0.56, cy: 0.50, seed: "t1bus" },
  // Tier 4 (extreme sakuga, 3 frames) on Mega Recoil Strike
  { atFrame: 112, intensity: 0.90, durationFrames: 3, cx: 0.52, cy: 0.48, seed: "t4mega" },
];

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export const FredTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Timeline:
  //   0.00..0.45s: boxing guard facing BEST bus (+X along Mumbai road)
  //   0.45..1.75s: heavy right haymaker (contact at t = 32/30 = 1.067 s -> phase 0.44!)
  //   1.75..2.50s: poseFightArm (trying to hold back mutinous right arm)
  //   2.50..3.45s: posePanicSprint running along +X down the sunlit Mumbai street
  //   3.45..3.95s: involuntary mega haymaker (contact at f = 112 -> t = 3.733 s!)
  //   3.95..6.00s: Newton's 3rd law recoil launch hurtling BACKWARD (-X) & UP into the sky!
  const tHit1 = 32 / 30;  // 1.067 s
  const tHit2 = 112 / 30; // 3.733 s

  let fredPos: V3 = [0, -0.12, 6.4];
  let fredYaw = Math.PI / 2; // facing +X down center lane of Mumbai road (clear of sidewalk trees & autos!)
  let pose: ArticulatedPose = poseBoxingGuard(t, "focused");
  let fistGlow = 0;
  let fistColor = "#7fe9ff";
  const wrapsOn = frame < 32; // red wraps shred off on Punch #1 (Mach shockwave!)

  if (t < 0.45) {
    pose = poseBoxingGuard(t, "focused");
  } else if (t < 1.75) {
    // Punch #1 phase calibrated so phase = 0.44 lands right on f=32 (t=1.067s)
    const p1 = clamp((t - 0.45) / 1.40, 0, 1);
    pose = posePunch(p1, "haymaker", t < tHit1 ? "focused" : "surprised");
    fistGlow = p1 > 0.25 && p1 < 0.60 ? Math.sin(clamp((p1 - 0.25) / 0.35, 0, 1) * Math.PI) * 0.75 : 0;
    const skid = t > tHit1 ? Math.min(1, (t - tHit1) * 2.2) : 0;
    fredPos = [-skid * 1.1, -0.12, 6.4];
  } else if (t < 2.50) {
    const u = clamp((t - 1.75) / 0.22, 0, 1);
    pose = blendPose(poseBoxingGuard(t, "surprised"), poseFightArm(t, 1), u);
    fredPos = [-1.1, -0.12, 6.4];
    fistGlow = 0.45 + Math.sin(t * 24) * 0.15;
    fistColor = "#ff5a6e";
  } else if (t < 3.40) {
    const dt = t - 2.50;
    const u = clamp(dt / 0.18, 0, 1);
    const runPose = posePanicSprint(dt * 14.5, {
      glanceBack: dt > 0.35 && dt < 0.72 ? Math.sin(((dt - 0.35) / 0.37) * Math.PI) : 0,
      armTwitch: dt > 0.65 ? (dt - 0.65) * 2.4 : 0,
    });
    pose = blendPose(poseFightArm(t, 1), runPose, u);
    fredPos = [-1.1 + dt * 7.8, -0.12, 6.4];
    fistGlow = dt > 0.6 ? 0.55 : 0.22;
    fistColor = "#ff5a6e";
  } else if (t < 3.92) {
    const p2 = clamp((t - 3.30) / 0.98, 0, 1);
    pose = posePunch(p2, "haymaker", "grimace");
    fredPos = [5.92, -0.12, 6.4];
    fistGlow = 0.95;
    fistColor = "#7fe9ff";
  } else {
    // Newton's Third Law Recoil Launch backward (-X) and cleanly HIGH (+Y) down the open avenue!
    const dt = t - 3.92;
    const u = clamp(dt / 0.14, 0, 1);
    pose = blendPose(posePunch(0.65, "haymaker", "panicked"), poseRecoilFlight(t), u);
    const rx = 5.92 - dt * 15.5;
    const ry = -0.12 + dt * 10.2 - 1.4 * dt * dt;
    fredPos = [rx, Math.max(-0.12, ry), 6.4];
  }

  // BEST Red Bus launched forward & tumbling after f=32!
  const kBus = t - tHit1;
  const busPos: V3 =
    kBus <= 0
      ? [6.5, -0.12, 6.4]
      : [6.5 + kBus * 19.5, -0.12 + Math.max(0, 7.2 * kBus - 4.9 * kBus * kBus), 6.4 - kBus * 1.8];
  const busRot: V3 = kBus <= 0 ? [0, 0, 0] : [kBus * 1.4, -kBus * 1.1, -kBus * 1.9];

  // Dynamic 3rd-person action camera tracking Fred smoothly (clean outside shockwave dome!)
  let camPos: V3;
  let camLook: V3;
  if (t < 1.75) {
    const pull = t > tHit1 ? clamp((t - tHit1) * 2.2, 0, 1) : 0;
    camPos = [-2.5 - pull * 2.4, 1.7 + pull * 1.1, 10.6 + pull * 3.8];
    camLook = [2.4 + pull * 1.8, 1.2 + pull * 0.4, 6.3];
  } else if (t < 2.50) {
    camPos = [0.75, 1.50, 8.95];
    camLook = [-1.05, 1.22, 6.4];
  } else if (t < 3.40) {
    camPos = [fredPos[0] + 2.8, 1.42, 10.1];
    camLook = [fredPos[0] + 0.4, 1.05, 6.4];
  } else if (t < 3.92) {
    camPos = [fredPos[0] + 2.6, 1.30, 9.8];
    camLook = [fredPos[0] + 0.9, 1.15, 6.4];
  } else {
    camPos = [fredPos[0] + 5.8, fredPos[1] + 2.0, 12.8];
    camLook = [fredPos[0] - 0.8, fredPos[1] + 0.8, 6.4];
  }

  // Sample HUD preview values synced to the prototype timeline
  const stage2 = frame >= 112;
  const stage1 = frame >= 32;
  const punchNum = stage2 ? 16 : stage1 ? 7 : 6;
  const energyLabel = stage2 ? "100 PJ" : stage1 ? "100 MJ" : "10 MJ";
  const tntLabel = stage2 ? "23.9 MEGATONS TNT" : stage1 ? "23.9 KG TNT" : "2.4 KG TNT";
  const speedLabel = stage2 ? "69.1% c" : stage1 ? "Mach 24.2" : "Mach 7.7";
  const radiusLabel = stage2 ? "13.3 km" : stage1 ? "13 m" : "6.2 m";
  const dmgLabel = stage2 ? "$1.8T" : stage1 ? "$480,000" : "$95,000";

  return (
    <AbsoluteFill style={{ backgroundColor: "#071a3a" }}>
      <ImpactFrameWrapper frame={frame} impacts={IMPACTS}>
        <ThreeCanvas
          width={1920}
          height={1080}
          shadows="percentage"
          dpr={1}
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <color attach="background" args={[FOG]} />
          <fog attach="fog" args={[FOG, 32, 260]} />
          <AimedCamera makeDefault position={camPos} look={camLook} fov={46} near={0.15} far={900} />
          <ambientLight intensity={0.48} color="#dff0ff" />
          <hemisphereLight args={["#9bd3ff", "#7a6955", 0.52]} />
          <directionalLight
            position={[-26, 48, 32]}
            intensity={1.55}
            color="#fff2d6"
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-camera-left={-35}
            shadow-camera-right={35}
            shadow-camera-top={35}
            shadow-camera-bottom={-35}
            shadow-bias={-0.0005}
          />

          <SkyAndClouds vt={t} at={camPos} />
          <MumbaiStreetStatic />
          <Crows vt={t} />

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

          {/* Parked -> Launched Mumbai BEST Red Bus */}
          <group position={busPos} rotation={busRot}>
            <CityBus route="83  COLABA" />
          </group>

          {/* Shockwave #1 (BEST Bus Mach 24 + shredding wraps!) */}
          <PunchShockwave
            origin={[1.15, 1.05, 6.4]}
            dir={[1, 0, 0]}
            k={t - tHit1}
            radius={9.5}
            life={1.5}
            machCone
            shredWraps
            seed="ft1"
          />

          {/* Shockwave #2 (Tier 4 Relativistic Fusion Mega Punch!) */}
          <PunchShockwave
            origin={[7.2, 1.1, 6.4]}
            dir={[1, 0, 0]}
            k={t - tHit2}
            radius={18}
            life={1.8}
            machCone
            fusion
            seed="ft2"
          />

          <PostFX ao={0.8} aoRadius={0.8} strength={0.28} />
        </ThreeCanvas>
      </ImpactFrameWrapper>

      {/* EPISODE 10 HUD PREVIEW (Top-Left & Top-Right only; bottom 150 px strictly empty!) */}
      <div
        style={{
          position: "absolute",
          top: 34,
          left: 44,
          display: "flex",
          flexDirection: "column",
          gap: 12,
          fontFamily: "'Cascadia Mono', Consolas, monospace",
          color: "#f4fbff",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            background: "rgba(7, 26, 58, 0.78)",
            border: "2px solid rgba(127, 233, 255, 0.55)",
            borderRadius: 14,
            padding: "12px 20px",
            minWidth: 270,
            boxShadow: "0 0 24px rgba(127, 233, 255, 0.18)",
          }}
        >
          <div style={{ fontSize: 15, letterSpacing: 2, color: "#7fe9ff", fontWeight: 700 }}>PUNCH #</div>
          <div style={{ fontSize: 48, fontWeight: 900, lineHeight: 1.05 }}>#{punchNum}</div>
        </div>
        <div
          style={{
            background: "rgba(7, 26, 58, 0.78)",
            border: "2px solid rgba(127, 233, 255, 0.55)",
            borderRadius: 14,
            padding: "12px 20px",
            minWidth: 270,
          }}
        >
          <div style={{ fontSize: 15, letterSpacing: 2, color: "#7fe9ff", fontWeight: 700 }}>PUNCH ENERGY</div>
          <div style={{ fontSize: 42, fontWeight: 900, lineHeight: 1.1 }}>{energyLabel}</div>
          <div style={{ fontSize: 15, color: "#f3a4d8", fontWeight: 700, marginTop: 2 }}>{tntLabel}</div>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 34,
          right: 44,
          display: "flex",
          flexDirection: "column",
          gap: 10,
          fontFamily: "'Cascadia Mono', Consolas, monospace",
          color: "#f4fbff",
          textAlign: "right",
          pointerEvents: "none",
        }}
      >
        {[
          { label: "FIST SPEED", val: speedLabel, col: "#7fe9ff" },
          { label: "SHOCKWAVE RADIUS", val: radiusLabel, col: "#f4fbff" },
          { label: "PUBLIC DAMAGE", val: dmgLabel, col: "#ffd9b0" },
        ].map((m) => (
          <div
            key={m.label}
            style={{
              background: "rgba(7, 26, 58, 0.78)",
              border: "2px solid rgba(127, 233, 255, 0.45)",
              borderRadius: 12,
              padding: "9px 18px",
              minWidth: 255,
            }}
          >
            <div style={{ fontSize: 13, letterSpacing: 1.8, color: "#a8d8f0", fontWeight: 700 }}>{m.label}</div>
            <div style={{ fontSize: 30, fontWeight: 900, color: m.col, lineHeight: 1.12 }}>{m.val}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
