// ENGINE v5.4 CINEMATIC VOLUMETRIC & SHADER VFX:
// Contrasts luminous, fluid natural phenomena (fire tongues, billowing lit smoke plumes, refractive shockwave domes,
// swirling sparks/embers) cleanly against crisp vibrant blocky low-poly worlds — 100% procedural & deterministic.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { V3 } from "../physics/sim";
import { glowSpriteTexture, makeBillboardMaterial, makeLitVolumetricPuffMaterial } from "./VolumetricKit";

/**
 * Multi-blade procedural GLSL fire tongues + glowing base + optional local orange point light.
 * Zero blocky spheres — reads like crisp animated cinematic fire right over low-poly cars, bins & towers!
 */
export const StylizedFlame: React.FC<{
  position: V3;
  scale?: number;
  height?: number;
  t: number;
  seed?: number;
  light?: boolean;
  intensity?: number;
}> = ({ position, scale = 1, height = 2.2, t, seed = 1, light = true, intensity = 1 }) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uT: { value: 0 },
          uSeed: { value: seed },
          uInt: { value: intensity },
        },
        vertexShader: `
          uniform float uT;
          uniform float uSeed;
          varying vec2 vUv;
          void main() {
            vUv = uv;
            vec3 p = position;
            float sway = sin(uT * 7.5 + uv.y * 5.2 + uSeed * 4.1) * 0.16 * uv.y;
            float flutter = cos(uT * 13.0 + uv.y * 8.0 + uSeed * 9.3) * 0.06 * uv.y;
            p.x += sway + flutter;
            p.z += flutter * 0.7;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uT;
          uniform float uSeed;
          uniform float uInt;
          varying vec2 vUv;

          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
          }
          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
              mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
              u.y
            );
          }
          float fbm(vec2 p) {
            float v = 0.0;
            float a = 0.55;
            for (int i = 0; i < 4; i++) {
              v += a * noise(p);
              p *= 2.05;
              a *= 0.5;
            }
            return v;
          }

          void main() {
            vec2 uv = vUv;
            float n = fbm(vec2(uv.x * 3.8 + uSeed * 3.1, uv.y * 3.2 - uT * 3.6));
            float n2 = fbm(vec2(uv.x * 7.5 - uSeed * 1.9, uv.y * 6.0 - uT * 6.2));
            float dx = abs(uv.x - 0.5) * 2.0;
            // Taper sharply into licking flame tongues toward the top
            float widthAtY = mix(0.95, 0.12, pow(uv.y, 0.72));
            float mask = smoothstep(widthAtY, widthAtY * 0.25, dx + (n - 0.5) * 0.58 + (n2 - 0.5) * 0.24);
            float verticalFade = smoothstep(0.0, 0.14, uv.y) * smoothstep(1.0, 0.35, uv.y + (n - 0.5) * 0.35);
            float alpha = clamp(mask * verticalFade * 1.35, 0.0, 1.0) * uInt;
            if (alpha < 0.04) discard;

            // Hot yellow-white core -> poppy orange body -> deep crimson flame tongues (no whiteout wash!)
            float heat = clamp((1.0 - uv.y * 0.92) * (1.0 - dx * 0.62) + n2 * 0.28, 0.0, 1.0);
            vec3 col = mix(vec3(0.95, 0.14, 0.02), vec3(1.0, 0.50, 0.05), smoothstep(0.16, 0.55, heat));
            col = mix(col, vec3(1.0, 0.88, 0.42), smoothstep(0.66, 0.96, heat));
            gl_FragColor = vec4(col * 0.92, alpha * 0.92);
          }
        `,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.NormalBlending,
        toneMapped: true,
      }),
    [seed]
  );

  mat.uniforms.uT.value = t;
  mat.uniforms.uInt.value = intensity;

  const flicker = 0.82 + 0.18 * Math.sin(t * 17 + seed * 5.3) * Math.cos(t * 9.7 + seed);
  return (
    <group position={position} scale={[scale, scale, scale]}>
      {[0, Math.PI / 3, (2 * Math.PI) / 3].map((ry, i) => (
        <mesh
          key={i}
          position={[0, height * 0.5, 0]}
          rotation={[0, ry + seed, 0]}
          material={mat}
          userData={{ noAO: true }}
        >
          <planeGeometry args={[1.45, height, 4, 12]} />
        </mesh>
      ))}
      {light && intensity > 0.05 && (
        <pointLight
          position={[0, height * 0.45, 0]}
          color="#ff7a29"
          intensity={14 * scale * intensity * flicker}
          distance={14 * scale}
          decay={1.8}
        />
      )}
    </group>
  );
};

/**
 * Towering billowing volumetric smoke / fire plume built from boundaryless domain-warped FBM billboards.
 * Supports `fireGlow` (0..1) to light the lower plume from underneath like a real city fire / volcanic column!
 */
export const VolumetricSmokeColumn: React.FC<{
  position: V3;
  radius?: number;
  height?: number;
  count?: number;
  t: number;
  seed?: string;
  smokeColor?: string;
  fireGlow?: number;
  opacity?: number;
}> = ({
  position,
  radius = 3.2,
  height = 18,
  count = 44,
  t,
  seed = "smk",
  smokeColor = "#4a4e58",
  fireGlow = 0.55,
  opacity = 0.86,
}) => {
  const mat = useMemo(
    () => makeLitVolumetricPuffMaterial("#ffae3b", "#ff541a", [0.45, 0.82, 0.35]),
    []
  );

  const puffs = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        phase: random(`${seed}p${i}`),
        ang: random(`${seed}a${i}`) * Math.PI * 2,
        radFrac: 0.15 + random(`${seed}r${i}`) * 0.85,
        sizeBase: 0.72 + random(`${seed}s${i}`) * 0.85,
        rotSpeed: (random(`${seed}rs${i}`) - 0.5) * 0.45,
        seedVal: random(`${seed}sv${i}`) * 100,
      })),
    [count, seed]
  );

  const im = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1, 1);
    const mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false;
    mesh.userData = { noAO: true };
    const aAlpha = new Float32Array(count);
    const aRot = new Float32Array(count);
    const aSeed = new Float32Array(count);
    const aHeat = new Float32Array(count);
    geo.setAttribute("aAlpha", new THREE.InstancedBufferAttribute(aAlpha, 1));
    geo.setAttribute("aRot", new THREE.InstancedBufferAttribute(aRot, 1));
    geo.setAttribute("aSeed", new THREE.InstancedBufferAttribute(aSeed, 1));
    geo.setAttribute("aHeat", new THREE.InstancedBufferAttribute(aHeat, 1));
    return mesh;
  }, [count, mat]);

  const M = useMemo(() => new THREE.Matrix4(), []);
  const posV = useMemo(() => new THREE.Vector3(), []);
  const quat = useMemo(() => new THREE.Quaternion(), []);
  const sclV = useMemo(() => new THREE.Vector3(), []);
  const col = useMemo(() => new THREE.Color(), []);
  const baseC = useMemo(() => new THREE.Color(smokeColor), [smokeColor]);

  const aAlpha = im.geometry.getAttribute("aAlpha") as THREE.InstancedBufferAttribute;
  const aRot = im.geometry.getAttribute("aRot") as THREE.InstancedBufferAttribute;
  const aSeed = im.geometry.getAttribute("aSeed") as THREE.InstancedBufferAttribute;
  const aHeat = im.geometry.getAttribute("aHeat") as THREE.InstancedBufferAttribute;

  for (let i = 0; i < count; i++) {
    const p = puffs[i];
    const life = (p.phase + t * 0.11) % 1;
    const y = life * height;
    const spread = radius * (0.45 + life * 1.15) * p.radFrac;
    const driftX = Math.sin(life * 3.1 + p.ang) * spread + life * radius * 0.35;
    const driftZ = Math.cos(life * 2.7 + p.ang) * spread;
    const sz = radius * (0.9 + life * 1.45) * p.sizeBase;

    posV.set(driftX, y, driftZ);
    sclV.set(sz, sz, 1);
    M.compose(posV, quat, sclV);
    im.setMatrixAt(i, M);

    const fade = Math.sin(Math.min(1, life / 0.16) * (Math.PI / 2)) * (1 - Math.max(0, (life - 0.68) / 0.32));
    aAlpha.setX(i, fade * opacity);
    aRot.setX(i, p.ang + t * p.rotSpeed);
    aSeed.setX(i, p.seedVal);
    aHeat.setX(i, Math.max(0, 1 - life * 2.4) * fireGlow);

    col.copy(baseC).multiplyScalar(0.78 + 0.38 * life);
    im.setColorAt(i, col);
  }
  im.instanceMatrix.needsUpdate = true;
  if (im.instanceColor) im.instanceColor.needsUpdate = true;
  aAlpha.needsUpdate = true;
  aRot.needsUpdate = true;
  aSeed.needsUpdate = true;
  aHeat.needsUpdate = true;

  return (
    <group position={position}>
      <primitive object={im} />
    </group>
  );
};

/**
 * Rising luminous ember sparks & ash motes (1 instanced draw call).
 */
export const EmberSwarm: React.FC<{
  position: V3;
  radius?: number;
  height?: number;
  count?: number;
  t: number;
  color?: string;
  seed?: string;
}> = ({ position, radius = 6, height = 14, count = 120, t, color = "#ffaa44", seed = "emb" }) => {
  const mat = useMemo(() => makeBillboardMaterial(glowSpriteTexture(), true), []);
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x0: (random(`${seed}x${i}`) - 0.5) * 2 * radius,
        z0: (random(`${seed}z${i}`) - 0.5) * 2 * radius,
        ph: random(`${seed}p${i}`),
        spd: 0.18 + random(`${seed}s${i}`) * 0.28,
        sz: 0.12 + random(`${seed}sz${i}`) * 0.24,
        sway: 0.5 + random(`${seed}sw${i}`) * 1.4,
      })),
    [count, radius, seed]
  );

  const im = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1, 1);
    const mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false;
    mesh.userData = { noAO: true };
    geo.setAttribute("aAlpha", new THREE.InstancedBufferAttribute(new Float32Array(count), 1));
    geo.setAttribute("aRot", new THREE.InstancedBufferAttribute(new Float32Array(count), 1));
    return mesh;
  }, [count, mat]);

  const M = useMemo(() => new THREE.Matrix4(), []);
  const posV = useMemo(() => new THREE.Vector3(), []);
  const quat = useMemo(() => new THREE.Quaternion(), []);
  const sclV = useMemo(() => new THREE.Vector3(), []);
  const col = useMemo(() => new THREE.Color(color), [color]);
  const aAlpha = im.geometry.getAttribute("aAlpha") as THREE.InstancedBufferAttribute;

  for (let i = 0; i < count; i++) {
    const e = items[i];
    const u = (e.ph + t * e.spd) % 1;
    const x = e.x0 + Math.sin(t * 2.2 + e.ph * 18) * e.sway;
    const y = u * height;
    const z = e.z0 + Math.cos(t * 1.9 + e.ph * 14) * e.sway;
    posV.set(x, y, z);
    sclV.set(e.sz, e.sz, 1);
    M.compose(posV, quat, sclV);
    im.setMatrixAt(i, M);
    im.setColorAt(i, col);
    aAlpha.setX(i, Math.sin(u * Math.PI) * 0.95);
  }
  im.instanceMatrix.needsUpdate = true;
  if (im.instanceColor) im.instanceColor.needsUpdate = true;
  aAlpha.needsUpdate = true;

  return (
    <group position={position}>
      <primitive object={im} />
    </group>
  );
};

/**
 * Smooth displaced fiery blast core + translucent refractive Wilson condensation shockwave dome!
 * Zero chunky faceted icosahedra — matches cinematic nuclear/energy set-pieces cleanly over low-poly cities.
 */
export const RadiantBlastDome: React.FC<{
  position: V3;
  radius: number;
  domeRadius?: number;
  t: number;
  intensity?: number;
}> = ({ position, radius, domeRadius, t, intensity = 1 }) => {
  const coreMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uT: { value: 0 }, uInt: { value: intensity } },
        vertexShader: `
          uniform float uT;
          varying vec3 vNorm;
          varying float vDisp;
          float h(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
          float n3(vec3 p) {
            vec3 i = floor(p); vec3 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            float a = mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y);
            float b = mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y);
            return mix(a, b, f.z);
          }
          void main() {
            vec3 q = normal * 2.8 + vec3(0.0, -uT * 0.9, uT * 0.4);
            float d = n3(q) * 0.65 + n3(q * 2.1 + 3.7) * 0.35;
            vDisp = d;
            vNorm = normalize(normalMatrix * normal);
            vec3 p = position + normal * (d - 0.42) * 0.34;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uInt;
          varying vec3 vNorm;
          varying float vDisp;
          void main() {
            float fres = pow(1.0 - abs(vNorm.z), 1.8);
            vec3 darkCrust = vec3(0.38, 0.08, 0.03);
            vec3 midFire   = vec3(1.0, 0.46, 0.08);
            vec3 hotCore   = vec3(1.0, 0.95, 0.72);
            vec3 col = mix(darkCrust, midFire, smoothstep(0.25, 0.62, vDisp));
            col = mix(col, hotCore, smoothstep(0.60, 0.88, vDisp) * 0.95);
            col += vec3(1.0, 0.55, 0.22) * fres * 0.45;
            gl_FragColor = vec4(col * 1.35 * uInt, 1.0);
          }
        `,
        toneMapped: false,
      }),
    []
  );

  const domeMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uInt: { value: intensity } },
        vertexShader: `
          varying vec3 vN;
          varying vec3 vV;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vN = normalize(normalMatrix * normal);
            vV = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform float uInt;
          varying vec3 vN;
          varying vec3 vV;
          void main() {
            float rim = pow(1.0 - max(dot(vN, vV), 0.0), 2.6);
            float alpha = clamp(rim * 0.72 + 0.06, 0.0, 0.85) * uInt;
            vec3 col = mix(vec3(0.88, 0.94, 1.0), vec3(1.0, 0.84, 0.65), rim);
            gl_FragColor = vec4(col, alpha);
          }
        `,
        transparent: true,
        depthWrite: false,
        side: THREE.FrontSide,
        toneMapped: false,
      }),
    []
  );

  coreMat.uniforms.uT.value = t;
  coreMat.uniforms.uInt.value = intensity;
  domeMat.uniforms.uInt.value = intensity;
  const dR = domeRadius ?? radius * 1.95;

  return (
    <group position={position}>
      <mesh scale={radius} material={coreMat} userData={{ noAO: true }}>
        <icosahedronGeometry args={[1, 4]} />
      </mesh>
      <mesh scale={dR} material={domeMat} userData={{ noAO: true }}>
        <sphereGeometry args={[1, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
      </mesh>
      <pointLight position={[0, radius * 0.6, 0]} color="#ff9d42" intensity={radius * 18 * intensity} distance={radius * 14} decay={1.6} />
    </group>
  );
};
