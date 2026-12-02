// HAWKING-GROUNDED MULTI-STAGE BLACK HOLE & TURBULENT GLSL PLASMA ENGINE (Engine v4.5):
//   - Pitch-black unlit Event Horizon void (#000000)
//   - Bloom-lit 1.5x r_s Photon Ring
//   - 120 fine Hawking virtual particle-antiparticle micro-sparks (cyan escaping / pink plunging)
//   - Custom GLSL turbulent Keplerian swirling plasma accretion disk with Doppler brightening & rim redshift
//   - 1,000+ pin-sharp micro-particle spaghettified InfallPlasmaSwarm
//   - Stylized Einstein-ring gravitational-lensing arches + twin relativistic polar jets
import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { InfallPlasmaSwarm } from "./VoxelFX";
import type { V3 } from "../physics/sim";

export type BlackHoleFXProps = {
  position: V3;
  radius: number;
  t: number;
  tempC: number;
  hawkingStrength?: number;
  diskStrength?: number;
  lensingStrength?: number;
  jetStrength?: number;
  diskTilt?: V3;
  seed?: string;
};

function diskColors(tempC: number): { inner: string; mid: string; outer: string; photon: string } {
  if (tempC < 400) {
    return { inner: "#fff2d6", mid: "#c79a6b", outer: "#5c534a", photon: "#bfefff" };
  }
  if (tempC < 3000) {
    return { inner: "#fffbe6", mid: "#ff9224", outer: "#a8240c", photon: "#ffe8a3" };
  }
  if (tempC < 50000) {
    return { inner: "#ffffff", mid: "#7fe9ff", outer: "#1b5eb8", photon: "#e0f7ff" };
  }
  return { inner: "#ffffff", mid: "#9ce8ff", outer: "#9b4dff", photon: "#ebd8ff" };
}

/** Custom GLSL turbulent Keplerian swirling plasma disk shader (smooth, detailed, Doppler-brightened!). */
function makePlasmaDiskMaterial(inner: string, mid: string, outer: string): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 1 },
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
          p *= 2.04;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        float r = length(vPos);
        // Normalized radial coordinate across ring [0.22 .. 1.0]
        float u = clamp((r - 0.22) / 0.78, 0.0, 1.0);
        if (r < 0.21 || r > 1.0) discard;

        float ang = atan(vPos.y, vPos.x);
        // Differential Keplerian spiral shear: inner plasma orbits much faster than outer rim!
        float swirl = ang + (3.8 / (u + 0.28)) - uTime * (2.6 - u * 1.4);
        float streaks = fbm(vec2(u * 14.0, sin(swirl) * 2.4 + cos(swirl) * 2.4));
        float fine = fbm(vec2(u * 28.0 - uTime * 1.4, swirl * 2.0));
        float filaments = smoothstep(0.24, 0.85, streaks * 0.65 + fine * 0.55);

        // Relativistic Doppler beaming: approaching side (-x) glows brighter!
        float doppler = 0.82 + 0.34 * (-vPos.x / max(0.2, r));

        // Radial color ramp: white-hot inner edge -> mid plasma -> deep outer rim + inner crimson redshift
        vec3 col = mix(uColInner, uColMid, smoothstep(0.04, 0.42, u));
        col = mix(col, uColOuter, smoothstep(0.42, 0.94, u));
        // Subtle Hawking crimson redshift right inside the innermost rim
        float redshift = 1.0 - smoothstep(0.0, 0.07, u);
        col = mix(col, vec3(0.85, 0.14, 0.08), redshift * 0.45);
        col *= (0.65 + 0.95 * filaments) * doppler;

        float innerFade = smoothstep(0.0, 0.06, u);
        float outerFade = 1.0 - smoothstep(0.68, 1.0, u);
        float alpha = innerFade * outerFade * (0.45 + 0.55 * filaments) * uOpacity;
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

/** 120 fine Hawking virtual-pair micro-sparks (cyan escaping outward, pink snapping into the horizon). */
const HawkingPairEmitter: React.FC<{ radius: number; t: number; strength: number; seed: string }> = ({
  radius, t, strength, seed,
}) => {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const PAIRS = 60;
  const COUNT = PAIRS * 2;

  const { geo, mat, pairs } = useMemo(() => {
    const g = new THREE.BoxGeometry(1, 1, 1);
    const m = new THREE.MeshBasicMaterial({ toneMapped: false });
    const arr = Array.from({ length: PAIRS }, (_, i) => {
      const th = random(`${seed}ha${i}`) * Math.PI * 2;
      const ph = Math.acos(2 * random(`${seed}hb${i}`) - 1);
      return {
        dir: [Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)] as V3,
        phase: random(`${seed}hp${i}`),
        spd: 0.7 + random(`${seed}hs${i}`) * 0.95,
        sz: 0.022 + random(`${seed}hz${i}`) * 0.032, // fine pin-sharp micro-sparks!
      };
    });
    return { geo: g, mat: m, pairs: arr };
  }, [seed]);

  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    if (!ref.current) return;
    for (let i = 0; i < PAIRS; i++) {
      const p = pairs[i];
      const u = (p.phase + t * 0.95 * p.spd) % 1;
      const sBase = p.sz * Math.max(0.28, radius * 1.6) * strength;

      const rOut = radius * (1.28 + u * 4.8);
      const sOut = sBase * (u < 0.14 ? u / 0.14 : 1 - (u - 0.14) / 0.86);
      dummy.position.set(p.dir[0] * rOut, p.dir[1] * rOut, p.dir[2] * rOut);
      dummy.rotation.set(t * 6 + i, t * 5, i);
      dummy.scale.setScalar(Math.max(0.0005, sOut));
      dummy.updateMatrix();
      ref.current.setMatrixAt(i * 2, dummy.matrix);
      col.set(u < 0.22 ? "#ffffff" : "#7fe9ff");
      ref.current.setColorAt(i * 2, col);

      const rIn = radius * (1.25 - Math.min(1, u * 2.2) * 0.78);
      const sIn = u < 0.45 ? sBase * (1 - u / 0.45) : 0.0001;
      dummy.position.set(-p.dir[0] * rIn, -p.dir[1] * rIn, -p.dir[2] * rIn);
      dummy.scale.setScalar(Math.max(0.0001, sIn));
      dummy.updateMatrix();
      ref.current.setMatrixAt(i * 2 + 1, dummy.matrix);
      col.set("#f3a4d8");
      ref.current.setColorAt(i * 2 + 1, col);
    }
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, [radius, t, strength, pairs, dummy, col]);

  if (strength <= 0.02) return null;
  return <instancedMesh ref={ref} args={[geo, mat, COUNT]} frustumCulled={false} />;
};

export const BlackHoleFX: React.FC<BlackHoleFXProps> = ({
  position,
  radius,
  t,
  tempC,
  hawkingStrength = 0,
  diskStrength = 1,
  lensingStrength = 0.85,
  jetStrength = 0,
  diskTilt = [0.24, 0, -0.14],
  seed = "bh",
}) => {
  const cols = diskColors(tempC);
  const pulse = 1 + Math.sin(t * 6.5) * 0.03;
  const r = Math.max(0.04, radius);
  const diskOuter = r * (4.0 + diskStrength * 3.4);

  const diskMat = useMemo(
    () => makePlasmaDiskMaterial(cols.inner, cols.mid, cols.outer),
    [cols.inner, cols.mid, cols.outer],
  );
  useEffect(() => () => diskMat.dispose(), [diskMat]);
  diskMat.uniforms.uTime.value = t;
  diskMat.uniforms.uOpacity.value = diskStrength;

  return (
    <group position={position}>
      {/* 1. PITCH-BLACK EVENT HORIZON CORE (zero specular reflection) */}
      <mesh>
        <icosahedronGeometry args={[r, 3]} />
        <meshBasicMaterial color="#000000" toneMapped={false} />
      </mesh>

      {/* 2. RAZOR-BRIGHT 1.5x r_s PHOTON RING */}
      <mesh scale={pulse}>
        <torusGeometry args={[r * 1.44, r * 0.06, 8, 48]} />
        <meshBasicMaterial color={cols.photon} toneMapped={false} />
      </mesh>

      {/* 3. HAWKING VIRTUAL-PAIR MICRO-SPARKS & CORONA */}
      {hawkingStrength > 0.02 && (
        <>
          <mesh scale={pulse * (1.15 + hawkingStrength * 0.35)}>
            <icosahedronGeometry args={[r * 1.65, 2]} />
            <meshBasicMaterial
              color="#7fe9ff"
              transparent
              opacity={0.28 * hawkingStrength}
              toneMapped={false}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <HawkingPairEmitter radius={r} t={t} strength={hawkingStrength} seed={seed} />
        </>
      )}

      {/* 4. TURBULENT GLSL SWIRLING PLASMA ACCRETION DISK + 1,000 MICRO-PARTICLES */}
      <group rotation={diskTilt}>
        {diskStrength > 0.02 && (
          <>
            <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[diskOuter, diskOuter, 1]} material={diskMat}>
              <planeGeometry args={[2, 2]} />
            </mesh>
            <InfallPlasmaSwarm
              center={[0, 0, 0]}
              t={t}
              outerRadius={diskOuter * 1.08}
              innerRadius={r * 1.38}
              tempC={tempC}
              count={1050}
              seed={`${seed}sw`}
            />
          </>
        )}

        {/* 5. BENT EINSTEIN-RING GRAVITATIONAL LENSING ARCHES (cool cyan upper + warm amber lower contrast!) */}
        {lensingStrength > 0.02 && (
          <group>
            <mesh>
              <torusGeometry args={[r * 2.02, r * 0.20, 8, 42, Math.PI]} />
              <meshBasicMaterial
                color="#bdf2ff"
                transparent
                opacity={0.64 * lensingStrength}
                toneMapped={false}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
            <mesh rotation={[0, 0, Math.PI]}>
              <torusGeometry args={[r * 1.94, r * 0.16, 8, 42, Math.PI]} />
              <meshBasicMaterial
                color="#ff9c3b"
                transparent
                opacity={0.48 * lensingStrength}
                toneMapped={false}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
            <mesh>
              <ringGeometry args={[r * 2.65, r * 2.78, 48]} />
              <meshBasicMaterial
                color="#dff6ff"
                transparent
                opacity={0.32 * lensingStrength}
                side={THREE.DoubleSide}
                toneMapped={false}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
          </group>
        )}

        {/* 6. TWIN COLLIMATED RELATIVISTIC POLAR JETS */}
        {jetStrength > 0.02 && (
          <group>
            {[1, -1].map((sign) => (
              <group key={sign}>
                <mesh position={[0, sign * r * 6.5, 0]} rotation={[sign > 0 ? 0 : Math.PI, t * 3, 0]}>
                  <cylinderGeometry args={[r * 0.72, r * 0.14, r * 11.5, 12, 1, true]} />
                  <meshBasicMaterial
                    color="#ffffff"
                    transparent
                    opacity={0.62 * jetStrength}
                    side={THREE.DoubleSide}
                    toneMapped={false}
                    blending={THREE.AdditiveBlending}
                    depthWrite={false}
                  />
                </mesh>
                <mesh position={[0, sign * r * 7.5, 0]} rotation={[sign > 0 ? 0 : Math.PI, -t * 2, 0]}>
                  <cylinderGeometry args={[r * 1.65, r * 0.28, r * 13.5, 12, 1, true]} />
                  <meshBasicMaterial
                    color={cols.mid}
                    transparent
                    opacity={0.35 * jetStrength}
                    side={THREE.DoubleSide}
                    toneMapped={false}
                    blending={THREE.AdditiveBlending}
                    depthWrite={false}
                  />
                </mesh>
              </group>
            ))}
          </group>
        )}
      </group>
    </group>
  );
};
