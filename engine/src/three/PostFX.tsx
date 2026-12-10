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
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { SimplexNoise } from "three/examples/jsm/math/SimplexNoise.js";
import { FLAT_LOOK } from "./Flat";

// Seeded RNG (mulberry32): three's GTAOPass builds its noise texture with Math.random, which made every render tab
// sample AO differently (frames flicker). Same seed = byte-identical frames in every tab.
const seeded = (seed: number) => ({ random: () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; } });

// Ambient occlusion (engine v4.6, idea from brand/INSPIRATION_LEMO_OPUSCAR.md): soft dark seams where blocks meet, under
// roofs/awnings and where props touch the ground. Makes flat low-poly read as rich without extra modelling.
// Three's GTAOPass only skips points/lines in its normal/depth pre-pass; billboard smoke, glows, sky domes and other
// see-through or unlit things must not cast AO either, so they are hidden too. Any mesh can opt out with userData.noAO.
class FlatAOPass extends GTAOPass {
  _generateNoise(size = 64) {
    const simplex = new SimplexNoise(seeded(20261207));
    const data = new Uint8Array(size * size * 4);
    for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) {
      const k = (i * size + j) * 4;
      data[k] = (simplex.noise(i, j) * 0.5 + 0.5) * 255;
      data[k + 1] = (simplex.noise(i + size, j) * 0.5 + 0.5) * 255;
      data[k + 2] = (simplex.noise(i, j + size) * 0.5 + 0.5) * 255;
      data[k + 3] = (simplex.noise(i + size, j + size) * 0.5 + 0.5) * 255;
    }
    const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.UnsignedByteType);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    return tex;
  }
  _overrideVisibility() {
    const cache = (this as any)._visibilityCache as THREE.Object3D[];
    this.scene.traverse((o: any) => {
      if (!o.visible) return;
      const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      const skip = o.isPoints || o.isLine || o.isLine2 || o.isSprite || o.userData?.noAO
        || mats.some((m: THREE.Material) => m.transparent || (m as any).isShaderMaterial || m.side === THREE.BackSide || m.depthWrite === false);
      if (skip) { o.visible = false; cache.push(o); }
    });
  }
}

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

// Engine v5.4 Cinematic Sunlit Grading Pass: keeps poppy vibrant sunlit colors rich and punchy
// (vibrance, crisp S-curve contrast, warm highlight roll-off, dynamic exposure for blinding events, subtle edge vignette).
// Opt-in via `grade` prop so published videos v001-v009 stay 100% pixel-identical!
const CinematicGradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uExposure: { value: 1.06 },
    uVibrance: { value: 0.18 },
    uContrast: { value: 1.06 },
    uWarmth: { value: 0.03 },
    uVignette: { value: 0.16 },
    uFocusBlur: { value: 0.0 },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uExposure;
    uniform float uVibrance;
    uniform float uContrast;
    uniform float uWarmth;
    uniform float uVignette;
    uniform float uFocusBlur;
    varying vec2 vUv;

    vec3 acesFilm(vec3 x) {
      return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
    }

    void main() {
      vec2 d = vUv - 0.5;
      float r2 = dot(d, d);
      vec4 base = texture2D(tDiffuse, vUv);
      vec3 c = base.rgb;

      // Optional subtle peripheral softness for tight macro/insert close-up shots (keeps center tack-sharp!)
      if (uFocusBlur > 0.001) {
        float bAmt = smoothstep(0.06, 0.42, r2) * uFocusBlur * 0.0045;
        if (bAmt > 0.0001) {
          vec3 acc = c * 0.36;
          acc += texture2D(tDiffuse, vUv + vec2( bAmt,  0.0)).rgb * 0.16;
          acc += texture2D(tDiffuse, vUv + vec2(-bAmt,  0.0)).rgb * 0.16;
          acc += texture2D(tDiffuse, vUv + vec2( 0.0,  bAmt * 1.77)).rgb * 0.16;
          acc += texture2D(tDiffuse, vUv + vec2( 0.0, -bAmt * 1.77)).rgb * 0.16;
          c = acc;
        }
      }

      // Clean sRGB sunlit lift & exposure (NO second ACES pass — OutputPass already tone-mapped linear HDR!)
      // Gentle shadow lift (gamma 0.95) keeps shadowed walls, concrete & interiors bright, airy, and readable
      c = pow(max(c, vec3(0.0)), vec3(0.95)) * uExposure;
      c = clamp(c, 0.0, 1.0);

      // Gentle sunlit warmth bias on highlights, clean neutral shadows
      float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c.r *= 1.0 + uWarmth * smoothstep(0.25, 0.95, luma);
      c.g *= 1.0 + uWarmth * 0.35 * smoothstep(0.30, 0.95, luma);

      // Smart vibrance (boosts mid-saturated colors like red buses, blue skies, warm bricks & green leaves cleanly)
      float mx = max(c.r, max(c.g, c.b));
      float mn = min(c.r, min(c.g, c.b));
      float sat = mx - mn;
      c = mix(vec3(luma), c, 1.0 + uVibrance * (1.0 - sat * 0.75));

      // Crisp subtle contrast around midtone without crushing shadows
      c = clamp((c - 0.48) * uContrast + 0.48, 0.0, 1.0);

      // Ultra-light cinema vignette so daylight edges stay bright & clean
      float vig = 1.0 - smoothstep(0.30, 0.92, r2) * uVignette;
      c *= vig;

      gl_FragColor = vec4(c, base.a);
    }
  `,
};

// ao: AO strength 0..1. ON by default (0.8, owner 2026-12-07) for every new world video; published videos v001-v005 pin ao={0}
// so re-renders match what is on YouTube. Pass ao={0} for scenes where it hurts (pure space, glowing-only shots).
// aoRadius: reach in WORLD units (metres at human scale; scale it with the scene, e.g. 0.6 * S in a shrink world).
// grade (engine v5.4): enables crisp vibrant sunlit filmic grading + dynamic exposure + optional macro edge softness.
export const PostFX: React.FC<{
  strength?: number;
  radius?: number;
  threshold?: number;
  sanitize?: boolean;
  ao?: number;
  aoRadius?: number;
  aoDebug?: boolean;
  jitter?: number;
  grade?: boolean;
  exposure?: number;
  vibrance?: number;
  contrast?: number;
  warmth?: number;
  vignette?: number;
  focusBlur?: number;
}> = ({
  strength = 0.7,
  radius = 0.45,
  threshold = 0.78,
  sanitize = false,
  ao = 0.8,
  aoRadius = 0.8,
  aoDebug = false,
  jitter = 0.05,
  grade = false,
  exposure = 1.06,
  vibrance = 0.18,
  contrast = 1.06,
  warmth = 0.03,
  vignette = 0.14,
  focusBlur = 0,
}) => {
  FLAT_LOOK.jitter.value = jitter; // per-block colour variation on every flatMat (see Flat.tsx); published videos pin 0
  const { gl, scene, camera, size } = useThree();
  // GTAO rebuilds positions from a standard perspective depth buffer; with logarithmicDepthBuffer (huge-scale scenes like
  // ep05) it reads garbage and just greys the frame, so AO is skipped there.
  const logDepth = (gl.capabilities as any).logarithmicDepthBuffer === true;
  if (ao > 0 && logDepth) console.warn("PostFX: ao ignored, the canvas uses logarithmicDepthBuffer");
  const useAO = ao > 0 && !logDepth;
  const { composer, bloom, pass, aoPass, gradePass } = useMemo(() => {
    const composer = new EffectComposer(gl);
    const pass = new RenderPass(scene, camera);
    composer.addPass(pass);
    if (sanitize) composer.addPass(new ShaderPass(SanitizeShader));
    let aoPass: FlatAOPass | null = null;
    if (useAO) {
      aoPass = new FlatAOPass(scene, camera, size.width, size.height);
      aoPass.output = aoDebug ? GTAOPass.OUTPUT.Denoise : GTAOPass.OUTPUT.Default; // Default = AO multiplied onto the frame; aoDebug shows the AO map alone
      // pd = Poisson denoise; deterministic (fixed noise texture), so render tabs stay identical
      aoPass.updateGtaoMaterial({ distanceFallOff: 0.6, samples: 16 }); // these two recompile the shader: set once only
      aoPass.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
      composer.addPass(aoPass);
    }
    const bloom = new UnrealBloomPass(new THREE.Vector2(size.width, size.height), strength, radius, threshold);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    let gradePass: ShaderPass | null = null;
    if (grade) {
      gradePass = new ShaderPass(CinematicGradeShader);
      composer.addPass(gradePass);
    }
    return { composer, bloom, pass, aoPass, gradePass };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, scene, camera, useAO, aoDebug, grade]);
  useEffect(() => composer.setSize(size.width, size.height), [composer, size]);
  bloom.strength = strength;
  bloom.radius = radius;
  bloom.threshold = threshold;
  if (aoPass) {
    aoPass.blendIntensity = Math.min(1, ao);
    aoPass.updateGtaoMaterial({ radius: aoRadius, distanceExponent: 1, thickness: aoRadius, scale: 1 }); // uniforms only, safe every frame
  }
  if (gradePass) {
    gradePass.uniforms.uExposure.value = exposure;
    gradePass.uniforms.uVibrance.value = vibrance;
    gradePass.uniforms.uContrast.value = contrast;
    gradePass.uniforms.uWarmth.value = warmth;
    gradePass.uniforms.uVignette.value = vignette;
    gradePass.uniforms.uFocusBlur.value = focusBlur;
  }
  useFrame((state) => {
    pass.camera = state.camera; // follow the active (makeDefault) camera
    if (aoPass) aoPass.camera = state.camera;
    composer.render();
  }, 1); // priority 1 = we own the final render
  return null;
};
