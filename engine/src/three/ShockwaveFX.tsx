// ENGINE v5.4 VISIBLE SHOCKWAVE & VOLUMETRIC BLAST KIT (No Cones, No Lingering Soap-Bubble Dome!):
// Physically crisp daylight air-blast visualization:
//   - Razor-fast (0.38 s) whisper-thin atmospheric pressure ripple shell (never lingers like a milky glass dome!)
//   - Crisp dual expanding ground shockwave rings racing outward across the asphalt
//   - Directional billowing domain-warped FBM volumetric dust & blast wave (`VolumetricDustRing`) driven along punch direction
//   - Luminous additive glow-sprite sparks + dynamic local `<pointLight>` lighting up surrounding glossy vehicles & walls
//   - Optional shredding red boxing hand-wrap ribbons (Punch #5 Mach 2.4!)
// 100% deterministic via Remotion random(), clean `userData.noAO = true`.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { V3 } from "../physics/sim";
import { glowSpriteTexture, makeBillboardMaterial, makeLitVolumetricPuffMaterial } from "./VolumetricKit";

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

const RIPPLE_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const RIPPLE_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float ndv = abs(dot(N, V));
    // Ultra-thin crisp refractive rim ONLY (zero milky interior fill!)
    float rim = pow(clamp(1.0 - ndv, 0.0, 1.0), 5.5);
    gl_FragColor = vec4(uColor, rim * uOpacity);
  }
`;

/**
 * Razor-fast atmospheric shockwave pressure wave:
 *   - Brief (0.38 s) whisper-thin outer pressure rim expanding at supersonic speed (never looks like a hovering bubble!)
 *   - Crisp expanding ground shockwave rings + directional shock arc
 */
export const ShockwaveDome: React.FC<{
  origin: V3;
  /** Seconds since impact (negative = hidden). */
  k: number;
  /** Peak blast radius in meters. */
  maxRadius: number;
  life?: number;
  hemisphere?: boolean;
  color?: string;
  rimColor?: string;
  opacity?: number;
}> = ({
  origin,
  k,
  maxRadius,
  life = 0.85,
  hemisphere = true,
  color = "#bcecff",
  rimColor = "#ffffff",
  opacity = 0.72,
}) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: RIPPLE_VERT,
        fragmentShader: RIPPLE_FRAG,
        uniforms: {
          uColor: { value: new THREE.Color(rimColor) },
          uOpacity: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.FrontSide,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [],
  );

  if (k < 0 || k > life) return null;
  const f = clamp(k / life, 0, 1);
  // Fast shock front: shoots out quickly in first 0.38s and dissipates cleanly
  const r = Math.max(0.3, maxRadius * Math.pow(f, 0.45));
  const r2 = Math.max(0.2, maxRadius * 0.82 * Math.pow(clamp((k - 0.05) / life, 0, 1), 0.50));
  const ringAlpha = opacity * Math.pow(1 - f, 1.65);

  // Outer thin air-refraction flash vanishes in 0.36 s so there is NEVER a lingering bubble!
  const shellDur = Math.min(0.36, life * 0.42);
  const sf = clamp(k / shellDur, 0, 1);
  const shellAlpha = sf < 1 ? Math.pow(1 - sf, 1.8) * 0.32 : 0;
  const shellR = Math.max(0.35, maxRadius * Math.pow(sf, 0.52));

  mat.uniforms.uColor.value.set(rimColor);
  mat.uniforms.uOpacity.value = shellAlpha;

  return (
    <group position={origin}>
      {/* Whisper-thin 0.36 s supersonic air-refraction rim (vanishes cleanly, never sits like a dome!) */}
      {shellAlpha > 0.01 && (
        <mesh scale={shellR} material={mat} userData={{ noAO: true }}>
          <sphereGeometry args={[1, 32, 20, 0, Math.PI * 2, 0, hemisphere ? Math.PI * 0.5 : Math.PI]} />
        </mesh>
      )}

      {/* Razor-sharp leading ground shockwave ring */}
      <mesh
        position={[0, hemisphere ? 0.12 : 0, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={r}
        userData={{ noAO: true }}
      >
        <ringGeometry args={[0.93, 1.0, 48]} />
        <meshBasicMaterial
          color={rimColor}
          transparent
          opacity={ringAlpha * 0.92}
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      {/* Secondary echo pressure ripple ring */}
      {k > 0.05 && (
        <mesh
          position={[0, hemisphere ? 0.08 : 0, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={r2}
          userData={{ noAO: true }}
        >
          <ringGeometry args={[0.955, 1.0, 40]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={ringAlpha * 0.55}
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
      )}
    </group>
  );
};

/**
 * Directional billowing ground dust & debris blast wave built from Engine v5.4 domain-warped FBM puffs!
 * Sweeps outward + forward along punch direction `dir` so impacts feel raw, kinetic, and grounded.
 */
export const VolumetricDustRing: React.FC<{
  origin: V3;
  dir?: V3;
  k: number;
  maxRadius: number;
  life?: number;
  count?: number;
  dustColor?: string;
  fireGlow?: number;
  seed?: string;
}> = ({
  origin,
  dir = [0, 0, 1],
  k,
  maxRadius,
  life = 1.6,
  count = 36,
  dustColor = "#d8cfc0",
  fireGlow = 0.25,
  seed = "vd",
}) => {
  const mat = useMemo(
    () => makeLitVolumetricPuffMaterial("#ffd082", "#ff6826", [0.45, 0.82, 0.35]),
    [],
  );

  const puffs = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        ang: (i / count) * Math.PI * 2 + (random(`${seed}a${i}`) - 0.5) * 0.28,
        radBias: 0.65 + random(`${seed}r${i}`) * 0.45,
        szBias: 0.65 + random(`${seed}s${i}`) * 0.72,
        lift: 0.25 + random(`${seed}l${i}`) * 0.85,
        rot0: random(`${seed}rt${i}`) * Math.PI * 2,
        rotSpd: (random(`${seed}rs${i}`) - 0.5) * 1.5,
        sv: random(`${seed}sv${i}`) * 100,
      })),
    [count, seed],
  );

  const im = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1, 1);
    const mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false;
    mesh.userData = { noAO: true };
    geo.setAttribute("aAlpha", new THREE.InstancedBufferAttribute(new Float32Array(count), 1));
    geo.setAttribute("aRot", new THREE.InstancedBufferAttribute(new Float32Array(count), 1));
    geo.setAttribute("aSeed", new THREE.InstancedBufferAttribute(new Float32Array(count), 1));
    geo.setAttribute("aHeat", new THREE.InstancedBufferAttribute(new Float32Array(count), 1));
    return mesh;
  }, [count, mat]);

  const M = useMemo(() => new THREE.Matrix4(), []);
  const posV = useMemo(() => new THREE.Vector3(), []);
  const quat = useMemo(() => new THREE.Quaternion(), []);
  const sclV = useMemo(() => new THREE.Vector3(), []);
  const baseC = useMemo(() => new THREE.Color(dustColor), [dustColor]);
  const col = useMemo(() => new THREE.Color(), []);

  if (k < 0 || k > life) return null;
  const f = clamp(k / life, 0, 1);
  const dLen = Math.hypot(dir[0], dir[1], dir[2]) || 1;
  const dx = dir[0] / dLen;
  const dz = dir[2] / dLen;

  const aAlpha = im.geometry.getAttribute("aAlpha") as THREE.InstancedBufferAttribute;
  const aRot = im.geometry.getAttribute("aRot") as THREE.InstancedBufferAttribute;
  const aSeed = im.geometry.getAttribute("aSeed") as THREE.InstancedBufferAttribute;
  const aHeat = im.geometry.getAttribute("aHeat") as THREE.InstancedBufferAttribute;

  const frontR = maxRadius * Math.pow(f, 0.48);
  const fade = Math.sin(Math.min(1, f / 0.12) * (Math.PI / 2)) * Math.pow(1 - f, 1.35);

  for (let i = 0; i < count; i++) {
    const p = puffs[i];
    const dist = frontR * p.radBias * 0.88;
    const fwdPush = frontR * 0.34;
    const sz = Math.max(0.65, Math.min(maxRadius * 0.30, 5.8)) * (0.42 + f * 0.90) * p.szBias;
    const y = sz * 0.24 + p.lift * Math.min(maxRadius * 0.16, 2.5) * Math.pow(f, 0.72);

    posV.set(Math.cos(p.ang) * dist + dx * fwdPush, y, Math.sin(p.ang) * dist + dz * fwdPush);
    sclV.set(sz, sz, 1);
    M.compose(posV, quat, sclV);
    im.setMatrixAt(i, M);

    aAlpha.setX(i, fade * 0.72);
    aRot.setX(i, p.rot0 + k * p.rotSpd);
    aSeed.setX(i, p.sv);
    aHeat.setX(i, Math.max(0, 1 - f * 2.8) * fireGlow);

    col.copy(baseC).multiplyScalar(0.84 + 0.22 * (i % 3) * 0.5);
    im.setColorAt(i, col);
  }
  im.instanceMatrix.needsUpdate = true;
  if (im.instanceColor) im.instanceColor.needsUpdate = true;
  aAlpha.needsUpdate = true;
  aRot.needsUpdate = true;
  aSeed.needsUpdate = true;
  aHeat.needsUpdate = true;

  return (
    <group position={origin}>
      <primitive object={im} />
    </group>
  );
};

/**
 * Complete Engine v5.4 kinetic punch shockwave package (zero cones, zero lingering glass bubble!):
 *   - Crisp contact flash core + real local blast `<pointLight>`
 *   - Razor-fast 0.36 s atmospheric pressure flash rim + dual expanding ground shockwave rings
 *   - Directional billowing FBM `VolumetricDustRing` sweeping outward & forward across the ground
 *   - Luminous radial spark & ember burst (glow sprites)
 *   - Optional shredding red boxing hand-wrap ribbons (`shredWraps`, Punch #5 Mach 2.4!)
 */
export const PunchShockwave: React.FC<{
  origin: V3;
  dir?: V3;
  k: number;
  radius: number;
  life?: number;
  hemisphere?: boolean;
  /** Draw the translucent pressure-ripple dome (default true). v010 v2 turns it off. */
  dome?: boolean;
  fusion?: boolean;
  fiery?: boolean;
  shredWraps?: boolean;
  dustCount?: number;
  seed?: string;
}> = ({
  origin,
  dir = [0, 0, 1],
  k,
  radius,
  life = 1.45,
  hemisphere = true,
  dome = true,
  fusion = false,
  fiery = false,
  shredWraps = false,
  dustCount = 34,
  seed = "pw",
}) => {
  const sparkMat = useMemo(() => makeBillboardMaterial(glowSpriteTexture(), true), []);
  const sparkCount = 44;

  const sparkMeta = useMemo(
    () =>
      Array.from({ length: sparkCount }, (_, i) => ({
        ang: random(`${seed}sa${i}`) * Math.PI * 2,
        elev: 0.06 + random(`${seed}se${i}`) * 0.88,
        spd: 0.65 + random(`${seed}ss${i}`) * 0.98,
        sz: 0.14 + random(`${seed}sz${i}`) * 0.28,
      })),
    [seed],
  );

  const sparkIm = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1, 1);
    const mesh = new THREE.InstancedMesh(geo, sparkMat, sparkCount);
    mesh.frustumCulled = false;
    mesh.userData = { noAO: true };
    geo.setAttribute("aAlpha", new THREE.InstancedBufferAttribute(new Float32Array(sparkCount), 1));
    geo.setAttribute("aRot", new THREE.InstancedBufferAttribute(new Float32Array(sparkCount), 1));
    return mesh;
  }, [sparkMat]);

  const M = useMemo(() => new THREE.Matrix4(), []);
  const posV = useMemo(() => new THREE.Vector3(), []);
  const quat = useMemo(() => new THREE.Quaternion(), []);
  const sclV = useMemo(() => new THREE.Vector3(), []);
  const col = useMemo(() => new THREE.Color(), []);

  if (k < 0 || k > life) return null;
  const f = clamp(k / life, 0, 1);
  const flashA = k < 0.16 ? Math.pow(1 - k / 0.16, 1.4) : 0;

  const domeColor = fusion ? "#8ae8ff" : fiery ? "#ffd29b" : "#bcecff";
  const rimColor = fusion ? "#ff7a90" : fiery ? "#fff2d0" : "#ffffff";
  const lightCol = fusion ? "#8ce8ff" : fiery ? "#ff9b42" : "#d4f2ff";
  const dLen = Math.hypot(dir[0], dir[1], dir[2]) || 1;
  const dx = dir[0] / dLen;
  const dz = dir[2] / dLen;

  const aAlpha = sparkIm.geometry.getAttribute("aAlpha") as THREE.InstancedBufferAttribute;
  for (let i = 0; i < sparkCount; i++) {
    const sp = sparkMeta[i];
    const rNow = radius * sp.spd * Math.pow(f, 0.52);
    const px = Math.cos(sp.ang) * Math.cos(sp.elev) * rNow + dx * rNow * 0.35;
    const py = Math.max(hemisphere ? 0.12 : -999, Math.sin(sp.elev) * rNow * 0.80 - 2.0 * k * k);
    const pz = Math.sin(sp.ang) * Math.cos(sp.elev) * rNow + dz * rNow * 0.35;
    const s = sp.sz * Math.max(0.45, Math.min(radius * 0.11, 2.0)) * (1 - f * 0.65);
    posV.set(px, py, pz);
    sclV.set(s, s, 1);
    M.compose(posV, quat, sclV);
    sparkIm.setMatrixAt(i, M);
    col.set(
      fusion
        ? i % 3 === 0
          ? "#ff6884"
          : "#8ef0ff"
        : fiery
          ? i % 2 === 0
            ? "#ffaa44"
            : "#fff0b0"
          : i % 3 === 0
            ? "#7fe9ff"
            : "#ffffff",
    );
    sparkIm.setColorAt(i, col);
    aAlpha.setX(i, Math.pow(1 - f, 1.25) * 0.92);
  }
  sparkIm.instanceMatrix.needsUpdate = true;
  if (sparkIm.instanceColor) sparkIm.instanceColor.needsUpdate = true;
  aAlpha.needsUpdate = true;

  return (
    <group position={origin}>
      {/* Contact flash + real local blast pointLight */}
      {flashA > 0.01 && (
        <>
          <mesh scale={0.30 + Math.pow(k / 0.16, 0.5) * Math.min(radius * 0.28, 3.6)} userData={{ noAO: true }}>
            <sphereGeometry args={[1, 20, 14]} />
            <meshBasicMaterial
              color={fusion ? "#c8f6ff" : "#fff8eb"}
              transparent
              opacity={flashA * 0.92}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
          <pointLight
            position={[0, Math.min(radius * 0.25, 3.0), 0]}
            color={lightCol}
            intensity={Math.min(180, radius * 16) * flashA}
            distance={Math.max(18, radius * 3.5)}
            decay={1.6}
          />
        </>
      )}

      {/* Razor-fast atmospheric pressure ripple + dual ground rings (ZERO lingering bubble!) */}
      {dome && <ShockwaveDome
        origin={[0, 0, 0]}
        k={k}
        maxRadius={radius}
        life={Math.min(0.9, life * 0.62)}
        hemisphere={hemisphere}
        color={domeColor}
        rimColor={rimColor}
        opacity={fusion ? 0.88 : 0.72}
      />}

      {/* Directional Engine v5.4 Billowing Volumetric FBM Ground Dust Blast */}
      {hemisphere && (
        <VolumetricDustRing
          origin={[0, 0, 0]}
          dir={dir}
          k={k}
          maxRadius={radius * 0.95}
          life={life * 1.15}
          count={dustCount}
          dustColor={fusion ? "#c9dce8" : "#ddd4c4"}
          fireGlow={fusion ? 0.55 : fiery ? 0.65 : 0.18}
          seed={`${seed}dr`}
        />
      )}

      {/* Luminous spark spray */}
      <primitive object={sparkIm} />

      {/* Shredding red boxing hand-wrap ribbons (Punch #5 Mach 2.4!) */}
      {shredWraps &&
        Array.from({ length: 18 }, (_, i) => {
          const a = random(`wrA${i}`) * Math.PI * 2;
          const vy = 1.6 + random(`wrV${i}`) * 3.2;
          const vr = 2.4 + random(`wrR${i}`) * 4.4;
          const py = Math.max(0.05, 0.8 + vy * k - 3.8 * k * k);
          return (
            <mesh
              key={`wr${i}`}
              position={[Math.cos(a) * vr * k + dx * k * 2.8, py, Math.sin(a) * vr * k + dz * k * 2.8]}
              rotation={[k * (7 + i), k * (9 - i * 0.4), k * 5]}
              scale={Math.max(0.01, 1 - f * 0.65)}
              userData={{ noAO: true }}
            >
              <boxGeometry args={[0.042, 0.014, 0.26]} />
              <meshBasicMaterial color={i % 4 === 0 ? "#ff9248" : "#d93626"} toneMapped={false} />
            </mesh>
          );
        })}
    </group>
  );
};
