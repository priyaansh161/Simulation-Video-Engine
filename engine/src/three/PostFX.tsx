// Bloom + output pass built directly on Three.js (the @react-three/postprocessing composer rendered blank
// frames under Remotion's headless renderer on this laptop).
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";

// Replaces NaN/Inf pixels and clamps extreme HDR values before the bloom blur, so one bad pixel can't wash out the frame
// (seen with huge world scales in ep05: the blur spread a non-finite pixel over the whole screen).
const SanitizeShader = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
    void main(){ vec4 c = texture2D(tDiffuse, vUv);
      if (any(isnan(c)) || any(isinf(c))) c = vec4(0.0, 0.0, 0.0, 1.0);
      gl_FragColor = clamp(c, vec4(0.0), vec4(16.0)); }`,
};

export const PostFX: React.FC<{ strength?: number; radius?: number; threshold?: number; sanitize?: boolean }> = ({ strength = 0.7, radius = 0.45, threshold = 0.78, sanitize = false }) => {
  const { gl, scene, camera, size } = useThree();
  const { composer, bloom, pass } = useMemo(() => {
    const composer = new EffectComposer(gl);
    const pass = new RenderPass(scene, camera);
    composer.addPass(pass);
    if (sanitize) composer.addPass(new ShaderPass(SanitizeShader));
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
