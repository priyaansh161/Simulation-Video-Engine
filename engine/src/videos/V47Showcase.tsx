// Engine v4.7 showcase / regression comp for the Lemo-Opuscar-inspired kit (brand/INSPIRATION_LEMO_OPUSCAR.md):
// AO + block colour variation (street), rolling numbers + scale ribbon (HUD), unit stack, ring dive. 18 s.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PovScene } from "../pov/PovScene";
import type { SceneDef } from "../physics/sim";
import { AimedCamera } from "../three/AimedCamera";
import { PostFX } from "../three/PostFX";
import { PAL } from "../three/Flat";
import { UnitStack } from "../three/UnitStack";
import { MetricHud, type Metric } from "../kit/Metrics";
import { rolled } from "../kit/Roll";
import { ScaleRibbon } from "../kit/ScaleRibbon";
import { RingDive } from "../kit/RingDive";

export const V47_SHOWCASE_SECONDS = 18;
const STREET: SceneDef = { key: "v47-street-1", duration: 20, player: { start: [0, 0.45, 0], cmds: [] } };
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const size = (t: number) => 1.75 * Math.pow(0.5, Math.max(0, t - 1.5) / 1.2); // halves every 1.2 s for the demo

const metrics: Metric[] = [
  { id: "h", label: "FRED'S HEIGHT", value: (t) => rolled(size(t).toFixed(2), t, 0.4, 0.7, "h"), unit: "m" },
  { id: "w", label: "POWER", value: (t) => rolled("12,000", t, 1.0, 0.8, "w"), unit: "GW" },
  { id: "b", label: "BLOCKS", value: (t) => rolled(String(Math.floor(Math.min(240, Math.max(0, t - 6) * 40))), t, 6, 0.4, "b") },
];

const Street: React.FC<{ hud?: boolean }> = ({ hud = true }) => (
  <PovScene def={STREET} world="street" body={false} sound={false}
    overlay={(_s, t) => hud ? <>
      <MetricHud metrics={metrics} t={t} />
      <ScaleRibbon t={t} size={size(t)} from={1.75} min={1e-4} max={10} y={760}
        stops={[{ m: 1.75, label: "FRED" }, { m: 0.3, label: "CAT" }, { m: 0.02, label: "COIN" }, { m: 0.005, label: "ANT" }, { m: 5e-4, label: "SAND" }]} />
    </> : null} />
);

const StackScene: React.FC<{ t0: number }> = ({ t0 }) => {
  const frame = useCurrentFrame(); const { fps, width, height } = useVideoConfig();
  const t = frame / fps - t0;
  const shown = Math.min(240, Math.max(0, t) * 40);
  return (
    <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }}>
      <color attach="background" args={["#9fd3f2"]} />
      <fog attach="fog" args={["#9fd3f2", 30, 90]} />
      <AimedCamera makeDefault fov={45} position={[7 - t * 0.2, 4.5 + t * 0.15, 9]} look={[0, 1.8, 0]} />
      <hemisphereLight args={["#dff3ff", "#5b8a3a", 0.9]} />
      <directionalLight position={[8, 14, 6]} intensity={2.2} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[200, 200]} /><meshStandardMaterial color={PAL.leaf} roughness={1} /></mesh>
      <UnitStack shown={shown} total={240} cols={4} rows={3} unit={[0.9, 0.28, 0.9]} color={PAL.blue} markerColor={PAL.yellow} />
      <UnitStack shown={Math.min(60, shown / 4)} total={60} cols={4} rows={3} unit={[0.9, 0.28, 0.9]} color={PAL.red} markerColor={PAL.white} position={[-5, 0, -1]} />
      <PostFX strength={0.2} threshold={0.92} radius={0.4} />
    </ThreeCanvas>
  );
};

export const V47Showcase: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Sequence from={0} durationInFrames={6 * fps}><Street /></Sequence>
      <Sequence from={6 * fps} durationInFrames={6 * fps}><StackScene t0={0} /></Sequence>
      <Sequence from={12 * fps} durationInFrames={6 * fps}>
        <RingDive p={clamp((t - 13.5) / 2.5)} ringIn={clamp((t - 12.2) / 1)} target={[1150, 610]} r0={80}
          label="1 BLOCK = 50 GW" sub="240 BLOCKS = 12,000 GW" outer={<Street hud={false} />} inner={<StackScene t0={-6} />} />
      </Sequence>
    </AbsoluteFill>
  );
};
