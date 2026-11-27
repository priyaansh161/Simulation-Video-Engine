// Bloom + output pass built directly on Three.js (the @react-three/postprocessing composer rendered blank
// frames under Remotion's headless renderer on this laptop).
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

export const PostFX: React.FC<{ strength?: number; radius?: number; threshold?: number }> = ({ strength = 0.7, radius = 0.45, threshold = 0.78 }) => {
  const { gl, scene, camera, size } = useThree();
  const { composer, bloom, pass } = useMemo(() => {
    const composer = new EffectComposer(gl);
    const pass = new RenderPass(scene, camera);
    composer.addPass(pass);
    const bloom = new UnrealBloomPass(new THREE.Vector2(size.width, size.height), strength, radius, threshold);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    return { composer, bloom, pass };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, scene, camera]);
  useEffect(() => composer.setSize(size.width, size.height), [composer, size]);
  bloom.strength = strength;
  bloom.radius = radius;
  bloom.threshold = threshold;
  useFrame((state) => {
    pass.camera = state.camera; // follow the active (makeDefault) camera
    composer.render();
  }, 1); // priority 1 = we own the final render
  return null;
};
