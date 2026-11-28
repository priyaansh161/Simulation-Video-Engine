// Impact kit sample: Actor on a flat roof pad; big landing (crater, shockwave, dust, debris, world shake) and a Mach cone.
// `remotion still ImpactSample --frame=N` (30 fps; contact at frame 15). World shakes, the actor does not.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { Actor } from "../three/Actor";
import { Model } from "../three/Model";
import { SkyDome } from "../three/Props";
import { Impact, MachCone, WorldShake } from "../three/Impact";

export const ImpactSample: React.FC<{ energyJ?: number }> = ({ energyJ = 3e9 }) => {
  const k = useCurrentFrame() / 30 - 0.5;
  return (
    <AbsoluteFill style={{ background: "#8cc4ee" }}>
      <ThreeCanvas width={1920} height={1080} shadows>
        <PerspectiveCamera makeDefault position={[7, 2.6, 9]} fov={50} near={0.1} far={5000} onUpdate={(c) => c.lookAt(0, 1.2, 0)} />
        <SkyDome top="#3f8fe0" horizon="#d9efff" />
        <hemisphereLight args={["#bfe0ff", "#4a8a3a", 1.25]} />
        <directionalLight position={[-30, 30, 20]} intensity={2.2} color="#fff1d0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} />
        <WorldShake k={k} amp={0.25}>
          <mesh position={[0, -0.25, 0]} receiveShadow><cylinderGeometry args={[30, 30, 0.5, 8]} /><meshStandardMaterial color="#b8c0c8" flatShading /></mesh>
          <Model name="lamp" position={[-4, 0, -3]} /><Model name="trashcan" position={[3, 0, -3]} /><Model name="bmw" position={[-6, 0, 4]} />
        </WorldShake>
        <Impact origin={[0, 0, 0]} k={k} energyJ={energyJ} />
        <MachCone origin={[0, 0.9, 0]} k={k - 99} />
        <Actor poses={[{ clip: "idle", t: 1 }]} position={[0, 0, 0]} rotation={[0, -2.2, 0]} look="flat" />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
