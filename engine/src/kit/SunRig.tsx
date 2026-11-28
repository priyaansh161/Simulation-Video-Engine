// Shadow-casting sun that follows a target (so the shadow map always covers the action). Engine v2.
import React, { useMemo } from "react";
import * as THREE from "three";

export const SunRig: React.FC<{ target: [number, number, number]; offset?: [number, number, number]; extent?: number; intensity?: number; color?: string; shadows?: boolean }> = ({
  target, offset = [-40, 38, 30], extent = 60, intensity = 2.2, color = "#fff1d0", shadows = true,
}) => {
  const tgt = useMemo(() => new THREE.Object3D(), []);
  tgt.position.set(...target);
  return (
    <>
      <primitive object={tgt} />
      <directionalLight target={tgt} position={[target[0] + offset[0], target[1] + offset[1], target[2] + offset[2]]} intensity={intensity} color={color}
        castShadow={shadows} shadow-mapSize={[2048, 2048]} shadow-camera-left={-extent} shadow-camera-right={extent} shadow-camera-top={extent} shadow-camera-bottom={-extent}
        shadow-camera-near={1} shadow-camera-far={Math.max(220, extent * 4)} shadow-bias={-0.0004} />
    </>
  );
};
