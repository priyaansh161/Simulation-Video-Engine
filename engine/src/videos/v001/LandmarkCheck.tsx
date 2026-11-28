// Dev check: the three CC-BY landmarks in the flat look, scaled to one frame.
import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { OrthographicCamera } from "@react-three/drei";
import { Model } from "../../three/Model";
import { FrameKick } from "../../three/SpaceKit";

export const LandmarkCheck: React.FC = () => (
  <AbsoluteFill style={{ background: "#9fc4e6" }}>
    <ThreeCanvas width={1920} height={1080}>
      <FrameKick />
      <OrthographicCamera makeDefault position={[0, 10, 80]} zoom={9} near={0.1} far={500} onUpdate={(c) => c.lookAt(0, 30, 0)} />
      <hemisphereLight args={["#bfe0ff", "#4a8a3a", 1.3]} /><directionalLight position={[-30, 40, 40]} intensity={2.2} />
      <Model look="flat" name="qutub" position={[-30, 0, 0]} yaw={0.4} />
      <Model look="flat" name="eiffel" height={66} position={[0, 0, 0]} yaw={0.4} />
      <Model look="flat" name="burj" height={83} position={[30, 0, 0]} yaw={0.4} />
    </ThreeCanvas>
  </AbsoluteFill>
);
