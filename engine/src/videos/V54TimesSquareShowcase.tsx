// ENGINE v5.4 TIMES SQUARE DOWNTOWN PLAZA SHOWCASE (6 s = 180 frames @ 30 fps):
//   Shot 1 (0..2s, f=30): Sunlit vibrant daytime Times Square bowtie plaza inside CinematicCity (z = -84)
//   Shot 2 (2..4s, f=90): Full-plaza LIVE AERIAL CHOPPER / BREAKING NEWS + EMERGENCY ALERT takeover!
//   Shot 3 (4..6s, f=150): Glowing Twilight Neon view with vibrant billboards lighting up the plaza!
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../three/AimedCamera";
import { PostFX } from "../three/PostFX";
import { WORLD_MOODS, WorldLightingRig } from "../three/WorldMood";
import { CinematicCity } from "../worlds/CinematicCity";
import { PoliceCruiser } from "../three/NpcDirector";
import { resolveDirectorShot, type DirectorShot } from "../kit/Director";
import { MinimalHud } from "../kit/MinimalHud";

export const V54_TS_SECONDS = 6;

// Integrated Times Square Plaza lives at [0, 0, -84] inside CinematicCity!
const SHOTS: DirectorShot[] = [
  {
    id: "ts_day",
    kind: "dolly",
    from: 0,
    to: 2,
    pos: [5.5, 3.2, -55.0],
    posEnd: [3.2, 3.6, -59.5],
    look: [0.0, 14.5, -98.5],
    lookEnd: [0.0, 15.5, -98.5],
    fov: 54,
  },
  {
    id: "ts_alert",
    kind: "dolly",
    from: 2,
    to: 4,
    pos: [-6.5, 4.2, -58.0],
    posEnd: [-4.5, 4.8, -62.0],
    look: [0.5, 13.0, -98.5],
    lookEnd: [0.0, 14.0, -98.5],
    fov: 56,
  },
  {
    id: "ts_twilight",
    kind: "dolly",
    from: 4,
    to: 6,
    pos: [7.0, 4.5, -56.0],
    posEnd: [4.0, 5.2, -61.0],
    look: [0.0, 15.0, -98.5],
    lookEnd: [-1.0, 16.0, -98.5],
    fov: 56,
  },
];

export const V54TimesSquareShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const shot = resolveDirectorShot(SHOTS, t);
  const mode = t < 2 ? "aerial" : t < 4 ? "alert" : "normal";
  const mood = t < 2 ? WORLD_MOODS.sunlitPop : t < 4 ? WORLD_MOODS.goldenPop : WORLD_MOODS.twilightNeon;

  return (
    <AbsoluteFill style={{ backgroundColor: mood.fog }}>
      <ThreeCanvas
        width={1920}
        height={1080}
        shadows="percentage"
        dpr={1}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <AimedCamera makeDefault position={shot.pos} look={shot.look} fov={shot.fov} near={0.15} far={1800} />
        <WorldLightingRig mood={mood} target={[0, 8, -84]} camPos={shot.pos} t={t} shadowExtent={78} />

        {/* Full CinematicCity with our integrated Downtown Times Square Plaza at z = -84! */}
        <CinematicCity
          flavor="mumbai"
          t={t}
          traffic
          downtownPlaza
          plazaLiveMode={mode}
          plazaHeadline={mode === "alert" ? "EMERGENCY ALERT" : "AVENUE CLOSED AT RUSH HOUR"}
          plazaSubline={mode === "alert" ? "GET INSIDE · STAY INSIDE" : "LIVE DOWNTOWN COVERAGE"}
        />

        {/* Patrol cruisers framing the downtown plaza entrance during alert */}
        {mode === "alert" && (
          <>
            <PoliceCruiser position={[-5.2, 0.0, -64.5]} yaw={0.45} t={t} strobes phase={0.1} />
            <PoliceCruiser position={[6.0, 0.0, -65.2]} yaw={-0.38} t={t} strobes phase={0.55} />
          </>
        )}

        <PostFX
          ao={0.8}
          aoRadius={0.85}
          strength={t >= 4 ? 0.45 : 0.28}
          radius={0.38}
          threshold={0.90}
          grade
          exposure={mood.exposure}
          vibrance={mood.vibrance}
          contrast={1.06}
          warmth={0.03}
          vignette={0.10}
        />
      </ThreeCanvas>

      <MinimalHud
        primary={t < 2 ? "DOWNTOWN PLAZA · 14:20" : t < 4 ? "ALERT BROADCAST · 14:46" : "DOWNTOWN PLAZA · 20:15"}
        secondary={t < 2 ? "SUNLIT DAYTIME · LIVE SKYCAM" : t < 4 ? "ALL SCREENS OVERRIDDEN" : "TWILIGHT NEON MODE"}
      />
    </AbsoluteFill>
  );
};
