// WORLD AUDIT (engine v4.8): stand in any world at eye level (1.6 m) and look around, to check the
// "low-poly is NOT low-effort" rule (brand/STYLE_GUIDE.md). Frames 0-3 = looking N/E/S/W, frame 4 = high overview.
//   npx remotion still src/index.ts WorldAudit out/a.png --frame=2 --props='{"world":"desert"}'
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../three/AimedCamera";
import { PostFX } from "../three/PostFX";
import { usePhysics } from "../physics/Physics";
import type { SceneDef } from "../physics/sim";
import { DestructiblePieces } from "../destructible/DestructibleWorld";
import { buildSandboxCityPieces, SandboxCityBackdrop } from "../worlds/SandboxCity";
import { buildIndianSandboxCityPieces, IndianSandboxBackdrop } from "../worlds/IndianSandboxCity";
import { buildDesertPieces, DesertBackdrop } from "../worlds/DesertWorld";
import { buildRainforestPieces, RainforestBackdrop } from "../worlds/RainforestWorld";
import { buildLabGaragePieces, LabGarageFloor } from "../worlds/LabGarage";
import { PovScene } from "../pov/PovScene";

export type AuditWorld = "city" | "indian" | "desert" | "rainforest" | "lab" | "street" | "roof" | "moon";
type V3 = [number, number, number];
export const AUDIT_EYE: Record<AuditWorld, V3> = {
  city: [0, 1.6, 10], indian: [0, 1.6, 10], desert: [0, 1.6, 8], rainforest: [0, 1.6, 6], lab: [-21.5, 1.6, 5], street: [0, 0.45, 0], roof: [0, 120.45, 0], moon: [0, 0.47, 0],
};
const builders: Partial<Record<AuditWorld, () => ReturnType<typeof buildSandboxCityPieces>>> = {
  city: buildSandboxCityPieces, indian: buildIndianSandboxCityPieces, desert: buildDesertPieces, rainforest: buildRainforestPieces,
  lab: () => [...buildIndianSandboxCityPieces().filter((p) => p.groupId !== "houseW1"), ...buildLabGaragePieces()],
};

const look = (eye: V3, frame: number): { pos: V3; at: V3 } => {
  if (frame >= 4) return { pos: [eye[0] + 40, eye[1] + 30, eye[2] + 40], at: [eye[0], eye[1] - 1, eye[2]] };
  const a = (frame % 4) * (Math.PI / 2);
  return { pos: eye, at: [eye[0] - Math.sin(a) * 10, eye[1] - 0.3, eye[2] - Math.cos(a) * 10] };
};

const Destructible: React.FC<{ world: AuditWorld }> = ({ world }) => {
  const frame = useCurrentFrame();
  const def = useMemo<SceneDef>(() => ({ key: `audit-${world}-1`, duration: 0.2, fps: 30, gravity: 9.81, substeps: 1, ground: { top: 0.05, radius: 5000 }, pieces: builders[world]!() }), [world]);
  const sim = usePhysics(def);
  if (!sim) return <AbsoluteFill style={{ background: "#000" }} />;
  const eye = AUDIT_EYE[world], c = look(eye, frame), f: V3 = [eye[0], 0, eye[2]];
  return (
    <ThreeCanvas width={1920} height={1080} shadows gl={{ antialias: true, preserveDrawingBuffer: true }}>
      <AimedCamera makeDefault fov={70} near={0.05} far={20000} position={c.pos} look={c.at} />
      {world === "city" && <SandboxCityBackdrop focus={f} storm={0} sunExtent={85} />}
      {(world === "indian" || world === "lab") && <IndianSandboxBackdrop storm={0} />}
      {world === "desert" && <DesertBackdrop focus={f} storm={0} sunExtent={85} />}
      {world === "rainforest" && <RainforestBackdrop focus={f} storm={0} sunExtent={85} />}
      {world === "lab" && <LabGarageFloor />}
      <DestructiblePieces sim={sim} t={0} />
      <PostFX strength={0.25} threshold={0.9} radius={0.4} />
    </ThreeCanvas>
  );
};

const POV_DEF = (w: string, start: V3): SceneDef => ({ key: `audit-pov-${w}-1`, duration: 1, player: { start, cmds: [] } });

export const WorldAudit: React.FC<{ world: AuditWorld }> = ({ world }) => {
  const frame = useCurrentFrame();
  if (world === "street" || world === "roof" || world === "moon") {
    const yaw = frame >= 4 ? 0 : (frame % 4) * (Math.PI / 2);
    return <PovScene def={POV_DEF(world, AUDIT_EYE[world])} world={world} body={false} sound={false} opts={{ looks: [{ at: 0, yaw, pitch: frame >= 4 ? -0.4 : 0 }] }} />;
  }
  return <Destructible world={world} />;
};
