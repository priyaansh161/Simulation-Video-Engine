// 30-SECOND ESCALATING TORNADO PROOF ACROSS BIOMES (engine v4):
// Pure visual showcase (no HUD, no audio). Uses the EXACT same untouched physics engine (sim.ts + fields.ts),
// exact same tornado force-field escalation, and exact same street-to-bird's-eye camera pullback across:
//   - TornadoDemo (SandboxCity — now 100% hollow wall-by-wall buildings)
//   - TornadoDesert (DesertWorld — hollow gas station/adobes, water towers, cacti, boulders, scrub)
//   - TornadoRainforest (RainforestWorld — giant multi-piece canopy trees, palms, ferns, hollow stilt huts)
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { usePhysics } from "../physics/Physics";
import { vortexField } from "../physics/fields";
import type { SceneDef, V3 } from "../physics/sim";
import { DestructiblePieces } from "../destructible/DestructibleWorld";
import { buildSandboxCityPieces, SandboxCityBackdrop } from "../worlds/SandboxCity";
import { buildDesertPieces, DesertBackdrop } from "../worlds/DesertWorld";
import { buildRainforestPieces, RainforestBackdrop } from "../worlds/RainforestWorld";
import { TornadoFX, type TornadoTheme } from "../three/TornadoFX";
import { PostFX } from "../three/PostFX";
import { FrameKick } from "../three/SpaceKit";

export const TORNADO_DEMO_SECONDS = 30;
export type TornadoBiome = "city" | "desert" | "rainforest";

function sampleCurve(keys: [number, number][], t: number): number {
  if (t <= keys[0][0]) return keys[0][1];
  const last = keys[keys.length - 1];
  if (t >= last[0]) return last[1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t >= t0 && t <= t1) {
      const u = (t - t0) / Math.max(1e-5, t1 - t0);
      const s = u * u * (3 - 2 * u);
      return v0 + (v1 - v0) * s;
    }
  }
  return last[1];
}

function sampleVec3(keys: [number, V3][], t: number): V3 {
  return [
    sampleCurve(keys.map(([k, v]) => [k, v[0]]), t),
    sampleCurve(keys.map(([k, v]) => [k, v[1]]), t),
    sampleCurve(keys.map(([k, v]) => [k, v[2]]), t),
  ];
}

// Identical tornado path & escalation across ALL worlds (proving world-agnostic physics!)
const CENTER_X: [number, number][] = [[0, 1.8], [7, -1.2], [15, 2.2], [23, -2.5], [30, 1.0]];
const CENTER_Z: [number, number][] = [[0, -64], [7, -46], [15, -24], [23, -16], [30, -34]];
const CORE_R: [number, number][] = [[0, 2.8], [6, 5.4], [12, 10.2], [20, 19.5], [30, 31.0]];
const WIND_SPD: [number, number][] = [[0, 35], [6, 56], [12, 86], [20, 132], [30, 190]];
const FUNNEL_H: [number, number][] = [[0, 76], [6, 88], [12, 110], [20, 148], [30, 188]];

const tornadoCenter = (t: number): [number, number] => [sampleCurve(CENTER_X, t), sampleCurve(CENTER_Z, t)];
const tornadoRadius = (t: number) => sampleCurve(CORE_R, t);
const tornadoWind = (t: number) => sampleCurve(WIND_SPD, t);
const tornadoHeight = (t: number) => sampleCurve(FUNNEL_H, t);

// Identical street-level -> gradual zoom-out -> high bird's-eye camera trajectory
const CAM_POS: [number, V3][] = [
  [0, [-1.6, 2.25, 19.5]],
  [5, [-2.8, 3.8, 24.0]],
  [12, [-16.0, 22.0, 46.0]],
  [20, [-34.0, 58.0, 86.0]],
  [30, [-22.0, 118.0, 132.0]],
];
const CAM_LOOK: [number, V3][] = [
  [0, [0.4, 7.2, -46]],
  [5, [0.2, 9.5, -42]],
  [12, [0.0, 12.5, -27]],
  [20, [0.0, 22.0, -30]],
  [30, [0.0, 30.0, -34]],
];
const CAM_FOV: [number, number][] = [[0, 54], [12, 54], [22, 52], [30, 50]];

const SHARED_VORTEX = vortexField({
  id: "shared-tornado",
  center: tornadoCenter,
  coreRadius: tornadoRadius,
  windSpeed: tornadoWind,
  height: tornadoHeight,
  spin: 1,
  updraftRatio: 0.44,
  suctionRatio: 0.38,
});

const SCENE_CACHE: Partial<Record<TornadoBiome, SceneDef>> = {};
function sceneFor(biome: TornadoBiome): SceneDef {
  if (!SCENE_CACHE[biome]) {
    const pieces = biome === "city"
      ? buildSandboxCityPieces()
      : biome === "desert"
        ? buildDesertPieces()
        : buildRainforestPieces();
    SCENE_CACHE[biome] = {
      key: `tornado-${biome}-v4-hollow-1`,
      duration: TORNADO_DEMO_SECONDS,
      fps: 30,
      gravity: 9.81,
      substeps: 2,
      ground: { top: 0.05, radius: 5000 },
      pieces,
      fields: [SHARED_VORTEX],
    };
  }
  return SCENE_CACHE[biome]!;
}

const THEME_BY_BIOME: Record<TornadoBiome, TornadoTheme> = {
  city: "storm",
  desert: "dust",
  rainforest: "jungle",
};

const BG_BY_BIOME: Record<TornadoBiome, string> = {
  city: "#1d2a3d",
  desert: "#5e4a35",
  rainforest: "#182c2c",
};

export const TornadoWorldSim: React.FC<{ biome?: TornadoBiome }> = ({ biome = "city" }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const def = useMemo(() => sceneFor(biome), [biome]);
  const sim = usePhysics(def);

  const cx = useMemo(() => tornadoCenter(t), [t]);
  const rCore = tornadoRadius(t);
  const wSpd = tornadoWind(t);
  const fH = tornadoHeight(t);
  const storm = Math.min(1, Math.max(0, (t / TORNADO_DEMO_SECONDS) * 0.92 + 0.08));

  const basePos = sampleVec3(CAM_POS, t);
  const baseLook = sampleVec3(CAM_LOOK, t);
  const fov = sampleCurve(CAM_FOV, t);

  const distToFunnel = Math.hypot(basePos[0] - cx[0], basePos[2] - cx[1]);
  const shakeAmp = Math.min(0.42, (wSpd / 180) * (18 / Math.max(18, distToFunnel)) * 0.55);
  const camPos: V3 = [
    basePos[0] + Math.sin(t * 23.1) * shakeAmp * 0.6,
    basePos[1] + Math.cos(t * 19.7) * shakeAmp * 0.45,
    basePos[2] + Math.sin(t * 17.3) * shakeAmp * 0.35,
  ];
  const sunExtent = 75 + (t / TORNADO_DEMO_SECONDS) * 85;

  if (!sim) return <AbsoluteFill style={{ background: "#000" }} />;

  return (
    <AbsoluteFill style={{ backgroundColor: BG_BY_BIOME[biome] }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <FrameKick />
        <PerspectiveCamera
          makeDefault
          fov={fov}
          near={0.15}
          far={25000}
          position={camPos}
          onUpdate={(c) => c.lookAt(baseLook[0], baseLook[1], baseLook[2])}
        />
        {biome === "city" && <SandboxCityBackdrop focus={[cx[0], 0, cx[1]]} storm={storm} sunExtent={sunExtent} />}
        {biome === "desert" && <DesertBackdrop focus={[cx[0], 0, cx[1]]} storm={storm} sunExtent={sunExtent} />}
        {biome === "rainforest" && <RainforestBackdrop focus={[cx[0], 0, cx[1]]} storm={storm} sunExtent={sunExtent} />}
        <DestructiblePieces sim={sim} t={t} />
        <TornadoFX center={cx} coreRadius={rCore} windSpeed={wSpd} height={fH} t={t} theme={THEME_BY_BIOME[biome]} />
        <PostFX strength={0.18} threshold={0.94} radius={0.35} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const TornadoDemo: React.FC = () => <TornadoWorldSim biome="city" />;
export const TornadoDesert: React.FC = () => <TornadoWorldSim biome="desert" />;
export const TornadoRainforest: React.FC = () => <TornadoWorldSim biome="rainforest" />;
