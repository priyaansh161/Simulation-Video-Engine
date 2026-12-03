// ANIME PLASMA & SPACE-TIME VFX SUITE (Engine v4.5 · Awkward Scale 04: Gojo vs. Minato):
// Extends BlackHoleFX's custom GLSL turbulent Keplerian swirling plasma shaders to render:
//   - PlasmaOrb ("blue" | "red" | "purple" | "rasengan" | "tbb")
//   - InfinityBarrierFX (spatial deceleration shimmer rings & frozen aura)
//   - FlyingRaijinKunai (iconic 3-pronged Hiraishin kunai with glowing golden seal tag)
//   - YellowFlashTrail (blinding golden Flying Raijin teleport streaks + afterimage sparks)
//   - GuidingThunderPortal (rotating golden geometric spacetime barrier swallowing energy)
//   - UnlimitedVoidDomain (cosmic starfield + blinding white-violet horizon + info data streaks)
import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { flatMat, PAL } from "./Flat";
import { BranchingLightning } from "./CrustAndSkyFX";
import { CosmicStarfield } from "./CosmicDestructionFX";
import type { V3 } from "../physics/sim";

export type PlasmaKind = "blue" | "red" | "purple" | "rasengan" | "tbb" | "gold";

const PLASMA_PALETTES: Record<PlasmaKind, { core: string; inner: string; mid: string; outer: string; spark: string; blackCore?: boolean }> = {
  blue:     { core: "#ffffff", inner: "#b8f4ff", mid: "#2898ff", outer: "#0a2a9e", spark: "#7fe9ff" },
  red:      { core: "#ffffff", inner: "#ffe5d4", mid: "#ff3324", outer: "#8c0808", spark: "#ff7a59" },
  purple:   { core: "#ffffff", inner: "#f5d4ff", mid: "#b036ff", outer: "#3a0878", spark: "#df80ff" },
  rasengan: { core: "#ffffff", inner: "#d6faff", mid: "#38d4ff", outer: "#1268c4", spark: "#9cf2ff" },
  tbb:      { core: "#000000", inner: "#ffdf7a", mid: "#ff4824", outer: "#590928", spark: "#ffb833", blackCore: true },
  gold:     { core: "#ffffff", inner: "#fff6bd", mid: "#ffb71c", outer: "#d95b00", spark: "#ffe169" },
};

/** Custom GLSL turbulent swirling plasma ring/disk shader (reused & generalized from BlackHoleFX.tsx). */
function makeSwirlPlasmaMaterial(inner: string, mid: string, outer: string, speed = 3.2): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uSpeed: { value: speed },
      uColInner: { value: new THREE.Color(inner) },
      uColMid: { value: new THREE.Color(mid) },
      uColOuter: { value: new THREE.Color(outer) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vPos;
      void main() {
        vPos = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uOpacity;
      uniform float uSpeed;
      uniform vec3 uColInner;
      uniform vec3 uColMid;
      uniform vec3 uColOuter;
      varying vec2 vPos;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.05;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        float r = length(vPos);
        if (r > 1.0 || r < 0.14) discard;
        float u = clamp((r - 0.14) / 0.86, 0.0, 1.0);
        float ang = atan(vPos.y, vPos.x);
        float swirl = ang + (4.2 / (u + 0.24)) - uTime * uSpeed * (1.6 - u * 0.8);
        float s1 = fbm(vec2(u * 12.0, sin(swirl) * 2.3 + cos(swirl) * 2.3));
        float s2 = fbm(vec2(u * 24.0 - uTime * 1.8, swirl * 2.2));
        float fil = smoothstep(0.20, 0.86, s1 * 0.6 + s2 * 0.6);

        vec3 col = mix(uColInner, uColMid, smoothstep(0.05, 0.44, u));
        col = mix(col, uColOuter, smoothstep(0.44, 0.94, u));
        col *= (0.72 + 1.15 * fil);

        float innerFade = smoothstep(0.0, 0.08, u);
        float outerFade = 1.0 - smoothstep(0.62, 1.0, u);
        float alpha = innerFade * outerFade * (0.48 + 0.52 * fil) * uOpacity;
        if (alpha < 0.02) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
}

/**
 * Multi-layered GLSL swirling plasma sphere for Blue, Red, Hollow Purple, Rasengan, and Tailed Beast Bomb.
 * Includes orbiting micro-spark swarm, dual crossed GLSL plasma planes, core, lightning (for Purple/TBB), and dynamic light!
 */
export const PlasmaOrb: React.FC<{
  position: V3;
  radius: number;
  kind: PlasmaKind;
  t: number;
  intensity?: number;
  sparkCount?: number;
  withLight?: boolean;
  withLightning?: boolean;
  seed?: string;
}> = ({
  position,
  radius,
  kind,
  t,
  intensity = 1,
  sparkCount = 140,
  withLight = true,
  withLightning = false,
  seed = "po",
}) => {
  const pal = PLASMA_PALETTES[kind];
  const r = Math.max(0.02, radius);
  const sparkRef = useRef<THREE.InstancedMesh>(null!);

  const mat = useMemo(
    () => makeSwirlPlasmaMaterial(pal.inner, pal.mid, pal.outer, kind === "rasengan" ? 5.2 : 3.2),
    [pal.inner, pal.mid, pal.outer, kind],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  mat.uniforms.uTime.value = t;
  mat.uniforms.uOpacity.value = Math.min(1, intensity);

  const { geo, sMat, seeds } = useMemo(() => {
    const g = new THREE.BoxGeometry(1, 1, 1);
    const m = new THREE.MeshBasicMaterial({ toneMapped: false });
    const arr = Array.from({ length: sparkCount }, (_, i) => ({
      a: random(`${seed}a${i}`) * Math.PI * 2,
      el: (random(`${seed}e${i}`) - 0.5) * Math.PI,
      phase: random(`${seed}p${i}`),
      spd: 0.9 + random(`${seed}s${i}`) * 1.4,
      rMult: 1.05 + random(`${seed}r${i}`) * 1.45,
      sz: 0.03 + random(`${seed}z${i}`) * 0.055,
    }));
    return { geo: g, sMat: m, seeds: arr };
  }, [sparkCount, seed]);

  useEffect(() => () => { geo.dispose(); sMat.dispose(); }, [geo, sMat]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    if (!sparkRef.current || intensity <= 0.02) return;
    for (let i = 0; i < sparkCount; i++) {
      const s = seeds[i];
      const u = (s.phase + t * 0.85 * s.spd) % 1;
      const rad = kind === "blue"
        ? r * (s.rMult * 1.4 * (1 - u * 0.72))
        : kind === "red"
          ? r * (0.9 + u * s.rMult * 1.35)
          : r * s.rMult * (0.85 + Math.sin(u * Math.PI * 2) * 0.2);
      const ang = s.a + t * s.spd * (kind === "rasengan" ? 6.5 : 3.4);
      const cel = Math.cos(s.el);
      dummy.position.set(Math.cos(ang) * cel * rad, Math.sin(s.el) * rad, Math.sin(ang) * cel * rad);
      dummy.rotation.set(t * 4 + i, ang, i);
      const fade = u < 0.15 ? u / 0.15 : u > 0.85 ? (1 - u) / 0.15 : 1;
      const sc = s.sz * r * fade * Math.min(1.2, intensity);
      dummy.scale.set(sc, sc, sc * 3.4);
      dummy.updateMatrix();
      sparkRef.current.setMatrixAt(i, dummy.matrix);
      col.set(i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? pal.spark : pal.mid);
      sparkRef.current.setColorAt(i, col);
    }
    sparkRef.current.instanceMatrix.needsUpdate = true;
    if (sparkRef.current.instanceColor) sparkRef.current.instanceColor.needsUpdate = true;
  }, [r, t, intensity, kind, sparkCount, seeds, pal.spark, pal.mid, dummy, col]);

  if (intensity <= 0.02 || r <= 0.01) return null;
  const pulse = 1 + Math.sin(t * 14) * 0.045;
  const diskScale = r * (kind === "rasengan" ? 2.15 : 3.2);

  return (
    <group position={position}>
      {withLight && (
        <pointLight color={pal.mid} intensity={Math.min(35, 7 * r * intensity)} distance={Math.max(12, r * 14)} decay={1.5} />
      )}
      {/* Dense inner core (pitch black for TBB, white-hot for Blue/Red/Purple/Rasengan) */}
      <mesh scale={pulse}>
        <icosahedronGeometry args={[r * (pal.blackCore ? 0.82 : 0.62), 2]} />
        <meshBasicMaterial color={pal.core} toneMapped={false} />
      </mesh>
      {/* Razor-bright inner plasma shell */}
      <mesh scale={pulse * 1.15} rotation={[t * 2.2, t * 3.4, 0]}>
        <icosahedronGeometry args={[r * 0.88, 2]} />
        <meshBasicMaterial
          color={pal.inner}
          transparent
          opacity={0.58 * intensity}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      {/* Outer energy bloom corona */}
      <mesh scale={pulse * 1.42} rotation={[-t * 1.5, t * 2.1, t]}>
        <icosahedronGeometry args={[r * 1.18, 1]} />
        <meshBasicMaterial
          color={pal.mid}
          transparent
          opacity={0.30 * intensity}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      {/* 3 crossed custom GLSL swirling plasma disks so it looks volumetric from EVERY camera angle! */}
      <mesh rotation={[-Math.PI / 2 + 0.25, t * 0.6, 0.18]} scale={[diskScale, diskScale, 1]} material={mat}>
        <planeGeometry args={[2, 2]} />
      </mesh>
      <mesh rotation={[0.35, t * 1.1, 0.72]} scale={[diskScale * 0.86, diskScale * 0.86, 1]} material={mat}>
        <planeGeometry args={[2, 2]} />
      </mesh>
      <mesh rotation={[Math.PI / 3, -t * 0.9, -0.5]} scale={[diskScale * 0.74, diskScale * 0.74, 1]} material={mat}>
        <planeGeometry args={[2, 2]} />
      </mesh>
      {/* Orbiting micro-plasma sparks */}
      <instancedMesh ref={sparkRef} args={[geo, sMat, sparkCount]} frustumCulled={false} />
      {/* Optional crackling arcs around Hollow Purple / Tailed Beast Bomb */}
      {withLightning && (
        <>
          <BranchingLightning from={[-r * 1.6, r * 0.8, 0]} to={[r * 1.6, -r * 0.7, r * 0.5]} t={t} period={0.45} thickness={Math.max(0.03, r * 0.045)} color={pal.spark} alwaysOn seed={`${seed}l1`} />
          <BranchingLightning from={[0, r * 1.5, -r * 1.1]} to={[r * 0.6, -r * 1.3, r * 1.2]} t={t} period={0.55} offset={0.2} thickness={Math.max(0.03, r * 0.04)} color={pal.mid} alwaysOn seed={`${seed}l2`} />
        </>
      )}
    </group>
  );
};

/** Gojo's shimmering spatial Infinity barrier + ripple rings where projectiles decelerate to zero. */
export const InfinityBarrierFX: React.FC<{
  position: V3;
  radius?: number;
  t: number;
  strength?: number;
  impactDir?: V3;
}> = ({ position, radius = 1.35, t, strength = 0.85, impactDir }) => {
  if (strength <= 0.02) return null;
  const pulse = 1 + Math.sin(t * 7.5) * 0.025;
  return (
    <group position={position}>
      <mesh scale={pulse} rotation={[t * 0.4, t * 0.7, 0]}>
        <icosahedronGeometry args={[radius, 2]} />
        <meshBasicMaterial
          color="#7fe9ff"
          wireframe
          transparent
          opacity={0.18 * strength}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh scale={pulse * 0.98}>
        <icosahedronGeometry args={[radius, 2]} />
        <meshBasicMaterial
          color="#4cc9ff"
          transparent
          opacity={0.09 * strength}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      {/* Concentric deceleration ripple rings facing incoming strike */}
      {impactDir && (
        <group position={[impactDir[0] * radius * 0.92, impactDir[1] * radius * 0.92, impactDir[2] * radius * 0.92]}>
          {[0, 1, 2].map((i) => {
            const u = ((t * 1.8 + i * 0.33) % 1);
            const rr = radius * (0.22 + u * 0.75);
            return (
              <mesh key={i}>
                <ringGeometry args={[rr * 0.86, rr, 28]} />
                <meshBasicMaterial
                  color={i === 0 ? "#ffffff" : "#7fe9ff"}
                  transparent
                  opacity={(1 - u) * 0.78 * strength}
                  side={THREE.DoubleSide}
                  toneMapped={false}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

/** Minato's iconic flat low-poly three-pronged Flying Raijin Kunai + glowing golden formula tag. */
export const FlyingRaijinKunai: React.FC<{
  position?: V3;
  rotation?: V3;
  scale?: number;
  glowSeal?: number;
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, glowSeal = 1 }) => (
  <group position={position} rotation={rotation} scale={scale}>
    {/* Center steel dagger blade pointing along -Z */}
    <mesh position={[0, 0, -0.26]} rotation={[-Math.PI / 2, 0, 0]} castShadow material={flatMat("#cfd8e3")}>
      <coneGeometry args={[0.045, 0.34, 4]} />
    </mesh>
    {/* Left & Right distinctive Hiraishin prongs */}
    <mesh position={[-0.075, 0, -0.14]} rotation={[-Math.PI / 2, 0, 0.48]} castShadow material={flatMat("#b8c4d4")}>
      <coneGeometry args={[0.032, 0.16, 4]} />
    </mesh>
    <mesh position={[0.075, 0, -0.14]} rotation={[-Math.PI / 2, 0, -0.48]} castShadow material={flatMat("#b8c4d4")}>
      <coneGeometry args={[0.032, 0.16, 4]} />
    </mesh>
    {/* Crossguard base */}
    <mesh position={[0, 0, -0.07]} material={flatMat("#3d4756")}>
      <boxGeometry args={[0.14, 0.032, 0.06]} />
    </mesh>
    {/* White/amber formula-wrapped grip */}
    <mesh position={[0, 0, 0.08]} material={flatMat("#f4e8c1")}>
      <boxGeometry args={[0.044, 0.044, 0.24]} />
    </mesh>
    {/* Glowing golden Flying Raijin formula mark on handle */}
    {glowSeal > 0.02 && (
      <mesh position={[0, 0, 0.08]}>
        <boxGeometry args={[0.054, 0.054, 0.16]} />
        <meshBasicMaterial
          color="#ffd23f"
          transparent
          opacity={0.78 * glowSeal}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    )}
    {/* Pommel ring */}
    <mesh position={[0, 0, 0.23]} rotation={[Math.PI / 2, 0, 0]} material={flatMat("#4a5568")}>
      <torusGeometry args={[0.042, 0.012, 6, 12]} />
    </mesh>
  </group>
);

/** Blinding golden Flying Raijin teleport flash streak between two 3D coordinates! */
export const YellowFlashTrail: React.FC<{
  from: V3;
  to: V3;
  t: number;
  at: number;
  dur?: number;
  thickness?: number;
  seed?: string;
}> = ({ from, to, t, at, dur = 0.55, thickness = 0.16, seed = "yf" }) => {
  const k = t - at;
  if (k < 0 || k > dur) return null;
  const fade = 1 - k / dur;
  return (
    <group>
      <BranchingLightning
        from={from}
        to={to}
        t={t}
        thickness={thickness * (0.6 + fade * 0.8)}
        color="#ffd23f"
        alwaysOn
        seed={seed}
      />
      {/* Bright golden departure & arrival flare bursts */}
      <mesh position={from} scale={0.45 + (1 - fade) * 1.4}>
        <icosahedronGeometry args={[0.6, 1]} />
        <meshBasicMaterial color="#ffe46b" transparent opacity={fade * 0.65} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh position={to} scale={0.35 + fade * 1.2}>
        <icosahedronGeometry args={[0.75, 1]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={fade * 0.78} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
    </group>
  );
};

/** Minato's Guiding Thunder (Hiraishin: Dorai) — glowing golden geometric space-time barrier swallowing energy! */
export const GuidingThunderPortal: React.FC<{
  position: V3;
  rotation?: V3;
  radius: number;
  t: number;
  intensity?: number;
}> = ({ position, rotation = [0, 0, 0], radius, t, intensity = 1 }) => {
  const mat = useMemo(() => makeSwirlPlasmaMaterial("#fff8cc", "#ffb71c", "#b84500", 4.4), []);
  useEffect(() => () => mat.dispose(), [mat]);
  mat.uniforms.uTime.value = t;
  mat.uniforms.uOpacity.value = Math.min(1, intensity);

  if (intensity <= 0.02) return null;

  return (
    <group position={position} rotation={rotation}>
      <pointLight color="#ffb71c" intensity={18 * intensity} distance={radius * 5} decay={1.5} />
      {/* Swirling golden spacetime vortex */}
      <mesh scale={[radius * 1.15, radius * 1.15, 1]} material={mat}>
        <planeGeometry args={[2, 2]} />
      </mesh>
      {/* Inner void sink that swallows Gojo's Red */}
      <mesh>
        <circleGeometry args={[radius * 0.32, 24]} />
        <meshBasicMaterial color="#1a0d00" transparent opacity={0.85 * intensity} side={THREE.DoubleSide} />
      </mesh>
      {/* Counter-rotating geometric seal rings */}
      <mesh rotation={[0, 0, t * 1.6]}>
        <ringGeometry args={[radius * 0.88, radius * 0.96, 8]} />
        <meshBasicMaterial color="#ffe46b" transparent opacity={0.92 * intensity} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh rotation={[0, 0, -t * 2.1]}>
        <ringGeometry args={[radius * 0.62, radius * 0.68, 8]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.85 * intensity} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      {/* 8 radiant seal-formula spokes */}
      {Array.from({ length: 8 }, (_, i) => {
        const ang = (i / 8) * Math.PI * 2 + t * 0.8;
        return (
          <mesh key={i} position={[Math.cos(ang) * radius * 0.78, Math.sin(ang) * radius * 0.78, 0.02]} rotation={[0, 0, ang]}>
            <boxGeometry args={[radius * 0.24, radius * 0.045, 0.02]} />
            <meshBasicMaterial color="#ffd23f" transparent opacity={0.88 * intensity} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Gojo's Domain Expansion: Unlimited Void — cosmic black space, blazing white-violet horizon & infinite info streaks! */
export const UnlimitedVoidDomain: React.FC<{
  center?: V3;
  t: number;
  intensity?: number;
}> = ({ center = [0, 0, 0], t, intensity = 1 }) => {
  const streakRef = useRef<THREE.InstancedMesh>(null!);
  const COUNT = 220;

  const { geo, sMat, seeds } = useMemo(() => {
    const g = new THREE.BoxGeometry(1, 1, 1);
    const m = new THREE.MeshBasicMaterial({ toneMapped: false });
    const arr = Array.from({ length: COUNT }, (_, i) => ({
      a: random(`uvA${i}`) * Math.PI * 2,
      el: (random(`uvE${i}`) - 0.5) * 1.4,
      r: 8 + random(`uvR${i}`) * 46,
      len: 4 + random(`uvL${i}`) * 18,
      spd: 0.4 + random(`uvS${i}`) * 1.2,
      phase: random(`uvP${i}`),
    }));
    return { geo: g, sMat: m, seeds: arr };
  }, []);

  useEffect(() => () => { geo.dispose(); sMat.dispose(); }, [geo, sMat]);

  const diskMat = useMemo(() => makeSwirlPlasmaMaterial("#ffffff", "#9ce8ff", "#7b2cff", 1.2), []);
  useEffect(() => () => diskMat.dispose(), [diskMat]);
  diskMat.uniforms.uTime.value = t;
  diskMat.uniforms.uOpacity.value = Math.min(1, intensity * 0.95);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    if (!streakRef.current || intensity <= 0.02) return;
    for (let i = 0; i < COUNT; i++) {
      const s = seeds[i];
      const u = (s.phase + t * 0.45 * s.spd) % 1;
      const dist = s.r * (1.25 - u * 0.85);
      const cel = Math.cos(s.el);
      const x = Math.cos(s.a) * cel * dist;
      const y = Math.sin(s.el) * dist;
      const z = Math.sin(s.a) * cel * dist;
      dummy.position.set(x, y, z);
      dummy.lookAt(center[0], center[1], center[2]);
      const fade = u < 0.15 ? u / 0.15 : u > 0.85 ? (1 - u) / 0.15 : 1;
      dummy.scale.set(0.06 * fade, 0.06 * fade, s.len * fade * intensity);
      dummy.updateMatrix();
      streakRef.current.setMatrixAt(i, dummy.matrix);
      col.set(i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? "#8cf0ff" : "#d896ff");
      streakRef.current.setColorAt(i, col);
    }
    streakRef.current.instanceMatrix.needsUpdate = true;
    if (streakRef.current.instanceColor) streakRef.current.instanceColor.needsUpdate = true;
  }, [t, intensity, center[0], center[1], center[2], seeds, dummy, col]);

  if (intensity <= 0.02) return null;

  return (
    <group position={center}>
      <CosmicStarfield radius={180} count={2400} />
      {/* Twin cosmic black-and-white event-horizon disks (-Z and +Z) so BOTH POVs see the iconic Unlimited Void backdrop! */}
      {[-55, 52].map((zPos, idx) => (
        <group key={idx} position={[0, 4, zPos]} rotation={[0.18, idx === 1 ? Math.PI : 0, -0.1]}>
          <mesh>
            <icosahedronGeometry args={[9.5, 3]} />
            <meshBasicMaterial color="#000000" toneMapped={false} />
          </mesh>
          <mesh>
            <torusGeometry args={[10.4, 0.45, 10, 64]} />
            <meshBasicMaterial color="#ffffff" toneMapped={false} />
          </mesh>
          <mesh rotation={[-Math.PI / 2 + 0.12, 0, 0]} scale={[34, 34, 1]} material={diskMat}>
            <planeGeometry args={[2, 2]} />
          </mesh>
        </group>
      ))}
      {/* Cascading radial infinite-information streaks */}
      <instancedMesh ref={streakRef} args={[geo, sMat, COUNT]} frustumCulled={false} />
    </group>
  );
};

// Re-export PAL just in case consumers need color consistency
export { PAL };
