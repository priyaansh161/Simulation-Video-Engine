// Contact-sheet composition: every library model in a grid (for checking orientation / look).
import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { OrthographicCamera } from "@react-three/drei";
import { Model } from "../three/Model";
import { MODELS, type ModelName } from "../three/models";

export const ModelGallery: React.FC = () => {
  const names = Object.keys(MODELS) as ModelName[];
  const cols = 8;
  return (
    <AbsoluteFill style={{ background: "#9fb4c8" }}>
      <ThreeCanvas width={1920} height={1080}>
        <OrthographicCamera makeDefault position={[0, 30, 70]} zoom={22} near={0.1} far={500} onUpdate={(c) => c.lookAt(0, 3, 0)} />
        <ambientLight intensity={1.6} /><directionalLight position={[20, 40, 30]} intensity={2.2} />
        {names.map((n, i) => (
          <Model key={n} name={n} height={Math.min(MODELS[n].h, 8)} position={[(i % cols - (cols - 1) / 2) * 7, 0, -Math.floor(i / cols) * 8]} yaw={0.6} />
        ))}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
