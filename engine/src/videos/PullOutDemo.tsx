// PULL-OUT DEMO (engine v5.0): one unbroken camera rise from the Indian city street to the whole Earth while a
// calamity eats outward (kind "void" = black hole, "storm" = tornado). Regression + look-dev comp for PlanetPullOut.
//   npx remotion still src/index.ts PullOutDemo out/p.png --frame=600 --props='{"kind":"void"}'
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../three/AimedCamera";
import { PostFX } from "../three/PostFX";
import { usePhysics } from "../physics/Physics";
import type { SceneDef } from "../physics/sim";
import { DestructiblePieces } from "../destructible/DestructibleWorld";
import { buildIndianSandboxCityPieces, IndianSandboxBackdrop } from "../worlds/IndianSandboxCity";
import { altAt, lerpSky, PlanetPullOut, pullOutCam, SKY_PRESETS } from "../worlds/PlanetPullOut";

export const PULLOUT_DEMO_SECONDS = 36;
const ALT: [number, number][] = [[0, 25], [3, 60], [8, 900], [13, 9000], [19, 70000], [25, 600000], [31, 6000000], [36, 22000000]];

export const PullOutDemo: React.FC<{ kind: "void" | "storm"; debug?: boolean }> = ({ kind, debug }) => {
  (globalThis as any).__pullDebug = !!debug;
  const frame = useCurrentFrame(), { fps } = useVideoConfig(), t = frame / fps;
  const def = useMemo<SceneDef>(() => ({ key: "pullout-city-1", duration: 0.2, fps: 30, gravity: 9.81, substeps: 1, ground: { top: 0.05, radius: 5000 }, pieces: buildIndianSandboxCityPieces() }), []);
  const sim = usePhysics(def);
  if (!sim) return <AbsoluteFill style={{ background: "#000" }} />;
  const alt = altAt(t, ALT), cam = pullOutCam(alt, { look: [0, 0, -30] });
  // the calamity front stays a little ahead of what the camera can see, so every ring of the world is seen going
  const r = t < 2 ? 0 : Math.max(8, alt * 0.22) * Math.min(1, (t - 2) / 2);
  const sky = kind === "storm" ? lerpSky(SKY_PRESETS.noon, SKY_PRESETS.storm, Math.min(1, t / 6)) : lerpSky(SKY_PRESETS.noon, SKY_PRESETS.eerie, Math.min(1, t / 10) * 0.6);
  const cityGone = r > 380;
  return (
    <ThreeCanvas width={1920} height={1080} shadows gl={{ antialias: true, preserveDrawingBuffer: true }}>
      <AimedCamera makeDefault fov={cam.fov} near={cam.near} far={cam.far} position={cam.pos} look={cam.look} />
      {alt < 4000 && <IndianSandboxBackdrop storm={kind === "storm" ? Math.min(1, t / 6) : 0} sky={false} hideGround={alt > 250} focus={[0, 0, -30]} />}
      {alt < 4000 && !cityGone && <DestructiblePieces sim={sim} t={0} />}
      <PlanetPullOut alt={alt} cam={cam.pos} far={cam.far} vt={t} sky={sky} inner={900} lights={alt >= 4000} consume={r > 0 ? { r, kind } : undefined} />
      {kind === "void" && r > 0 && (
        <group position={[0, Math.max(4, r * 0.12), 0]} scale={Math.max(2, r * 0.1)}>
          <mesh><sphereGeometry args={[1, 32, 24]} /><meshBasicMaterial color="#000000" /></mesh>
          <mesh rotation={[Math.PI / 2 - 0.25, 0, 0]}><torusGeometry args={[2.1, 0.35, 8, 48]} /><meshBasicMaterial color="#ffb060" toneMapped={false} /></mesh>
        </group>
      )}
      <PostFX ao={0} strength={0.35} threshold={0.85} radius={0.5} />
    </ThreeCanvas>
  );
};
