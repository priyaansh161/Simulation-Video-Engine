// WorldMap: ONE shared flat world made of reusable ZONES on an endless ocean. A video picks the zones it needs, places them
// (map coordinates in metres), and flies Fred between them along a camera path. Zones only mount when the camera is near
// (distance culling: the streaming-scenery cost trap from video 02). See WORKFLOW.md "WORLD ZONE MAP".
import React, { createContext, useContext } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../three/AimedCamera";
import { AtmosphereLayer } from "./SkyLayer";
import { atmosphere } from "./atmosphere";
import { PostFX } from "../three/PostFX";
import { PAL, flatMat } from "../three/Flat";
import { SunRig } from "../kit/SunRig";
import { samplePath, type CamState, type Key, type V3 } from "./path";
import { DestroyCtx, ZoneCtx, type DestroyEvent } from "./zones/common";

export type ZoneDef = {
  id: string;
  center: V3;               // map position (x east, z "north" = -z forward, y up)
  radius: number;           // zone footprint; mounted while camera is within radius + margin
  margin?: number;
  Component: React.FC<{ t: number; center: V3 }>;
};

const CamCtx = createContext<CamState | null>(null);
export const useCam = () => useContext(CamCtx)!;

/** Endless flat ocean: a big plane that follows the camera in XZ so there is no edge; faceted wave strips near the camera. */
export const EndlessOcean: React.FC<{ t: number; level?: number; color?: string }> = ({ t, level = 0, color = PAL.blue }) => {
  const cam = useCam();
  const gx = Math.round(cam.pos[0] / 40) * 40, gz = Math.round(cam.pos[2] / 40) * 40; // snap so strips don't swim
  return (
    <group>
      <mesh position={[cam.pos[0], level - 0.6, cam.pos[2]]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={flatMat(color)}>
        <planeGeometry args={[60000, 60000]} />
      </mesh>
      {Array.from({ length: 60 }, (_, i) => {
        const x = gx + ((i * 53) % 400) - 200, z = gz + ((i * 97) % 400) - 200, ph = t * 0.8 + i;
        return (
          <mesh key={i} position={[x, level + 0.05 + Math.sin(ph) * 0.12, z]} rotation={[-Math.PI / 2, 0, (i % 7) * 0.4]} material={flatMat(i % 3 ? PAL.glass : PAL.white)}>
            <planeGeometry args={[14 + (i % 5) * 5, 1.2]} />
          </mesh>
        );
      })}
    </group>
  );
};

const NO_DESTROY: DestroyEvent[] = [];
export const WorldMap: React.FC<{
  keys: Key[];
  zones: ZoneDef[];
  sky?: { top: string; horizon: string };   // optional fixed override; default = altitude-driven atmosphere(cam alt)
  ocean?: boolean;
  sea?: number;                              // sea level (y). Land sits at y=0, so the sea is below it (default -1.5)
  heat?: number;                             // 0..1 orange glow on haze/limb for a heated planet
  destroy?: DestroyEvent[];                  // shockwaves that remove instanced scenery (pair with solidBodies debris from the physics layer)
  children?: (cam: CamState, t: number) => React.ReactNode; // per-video extras (physics debris, effects, actors)
  bloom?: boolean;
}> = ({ keys, zones, sky, ocean = true, sea = -1.5, heat = 0, children, bloom = true, destroy = NO_DESTROY }) => {
  const frame = useCurrentFrame(), { fps, width, height } = useVideoConfig(), t = frame / fps;
  const cam = samplePath(keys, t);
  const a = atmosphere(cam.pos[1], heat), horizon = sky?.horizon ?? a.horizon;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <CamCtx.Provider value={cam}><DestroyCtx.Provider value={destroy}>
          <color attach="background" args={[horizon]} />
          <fog attach="fog" args={[horizon, a.fogNear + 1500, a.fogFar]} />
          <AimedCamera makeDefault fov={cam.fov} near={0.3} far={60000} position={cam.pos} look={cam.look} roll={cam.roll * 0.0174533} />
          <AtmosphereLayer alt={cam.pos[1]} heat={heat} follow={cam.pos} />
          <hemisphereLight args={["#b6d6ff", "#7d8a70", a.ambient]} />
          <SunRig target={cam.pos} extent={500} offset={[-180, 240, 160]} />
          {ocean && <EndlessOcean t={t} level={sea} />}
          {zones.map((z) => {
            const d = Math.hypot(cam.pos[0] - z.center[0], cam.pos[2] - z.center[2]);
            return d < z.radius + (z.margin ?? 1500) ? <group key={z.id} position={z.center}><ZoneCtx.Provider value={z.center}><z.Component t={t} center={z.center} /></ZoneCtx.Provider></group> : null;
          })}
          {children?.(cam, t)}
          {bloom && <PostFX strength={0.25} threshold={0.9} radius={0.4} />}
        </DestroyCtx.Provider></CamCtx.Provider>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
