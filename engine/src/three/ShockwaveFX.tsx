// VISIBLE SHOCKWAVE & MACH-CONE KIT (Engine v5.3 — Episode 10 & reusable):
// Translucent Fresnel-rimmed hemispherical/spherical shockwave domes (never solid opaque balloons!),
// crisp Mach vapor cones wrapped around a fist/body axis, radial dust waves, wrap-shred embers,
// and relativistic atmospheric-fusion plasma cones. 100% deterministic via Remotion random().
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { V3 } from "../physics/sim";

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

const FRESNEL_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const FRESNEL_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uRimColor;
  uniform float uOpacity;
  uniform float uPower;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec2 vUv;
  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float ndv = abs(dot(N, V));
    float rim = pow(clamp(1.0 - ndv, 0.0, 1.0), uPower);
    float shell = clamp(rim * 1.15 + 0.02, 0.0, 1.0);
    vec3 col = mix(uColor, uRimColor, clamp(rim * 1.4, 0.0, 1.0));
    gl_FragColor = vec4(col, shell * uOpacity);
  }
`;

/** Translucent glassy Fresnel shockwave dome/sphere (interior stays clear so destruction shows through!). */
export const ShockwaveDome: React.FC<{
  origin: V3;
  /** Seconds since impact (negative = hidden). */
  k: number;
  /** Peak dome radius in meters. */
  maxRadius: number;
  /** Lifetime in seconds. */
  life?: number;
  /** Full sphere (space/air) vs hemisphere (street/ground). */
  hemisphere?: boolean;
  color?: string;
  rimColor?: string;
  opacity?: number;
}> = ({
  origin,
  k,
  maxRadius,
  life = 1.2,
  hemisphere = true,
  color = "#7fe9ff",
  rimColor = "#ffffff",
  opacity = 0.85,
}) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: FRESNEL_VERT,
        fragmentShader: FRESNEL_FRAG,
        uniforms: {
          uColor: { value: new THREE.Color(color) },
          uRimColor: { value: new THREE.Color(rimColor) },
          uOpacity: { value: 0 },
          uPower: { value: 3.1 },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [],
  );

  if (k < 0 || k > life) return null;
  const f = clamp(k / life, 0, 1);
  // Rapid Sedov-Taylor-like initial expansion: R ~ t^0.45
  const r = Math.max(0.25, maxRadius * Math.pow(f, 0.45));
  const alpha = opacity * 0.62 * Math.pow(1 - f, 1.45);

  mat.uniforms.uColor.value.set(color);
  mat.uniforms.uRimColor.value.set(rimColor);
  mat.uniforms.uOpacity.value = alpha;

  return (
    <group position={origin}>
      {/* Main translucent glassy Fresnel dome (crisp rim, crystal-clear center!) */}
      <mesh scale={r} material={mat} userData={{ noAO: true }}>
        <sphereGeometry args={[1, 24, 16, 0, Math.PI * 2, 0, hemisphere ? Math.PI * 0.52 : Math.PI]} />
      </mesh>
      {/* Crisp razor-thin leading shockwave ground ring */}
      <mesh
        position={[0, hemisphere ? 0.14 : 0, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={r * 1.02}
        userData={{ noAO: true }}
      >
        <ringGeometry args={[0.93, 1.0, 32]} />
        <meshBasicMaterial
          color={rimColor}
          transparent
          opacity={alpha * 0.95}
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      {/* Secondary trailing cyan pressure ring */}
      <mesh
        position={[0, hemisphere ? 0.08 : 0, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={r * 1.18}
        userData={{ noAO: true }}
      >
        <ringGeometry args={[0.96, 1.0, 32]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={alpha * 0.52}
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
};

/**
 * Complete punch impact shockwave package:
 *   - Blinding contact core flash
 *   - Translucent Fresnel shockwave dome + double ground rings
 *   - Optional Prandtl-Glauert Mach vapor cone along punch direction (`machCone`)
 *   - Radial dust puffs + flying sparks
 *   - Optional shredding red boxing wraps burst (`shredWraps`)
 */
export const PunchShockwave: React.FC<{
  origin: V3;
  /** Unit direction vector of the punch (default [0, 0, 1]). */
  dir?: V3;
  /** Seconds since impact (negative = hidden). */
  k: number;
  /** Peak shockwave dome radius (m). */
  radius: number;
  life?: number;
  hemisphere?: boolean;
  machCone?: boolean;
  fusion?: boolean;
  shredWraps?: boolean;
  dustCount?: number;
  seed?: string;
}> = ({
  origin,
  dir = [0, 0, 1],
  k,
  radius,
  life = 1.4,
  hemisphere = true,
  machCone = false,
  fusion = false,
  shredWraps = false,
  dustCount = 16,
  seed = "pw",
}) => {
  const quat = useMemo(() => {
    const d = new THREE.Vector3(...dir).normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  }, [dir[0], dir[1], dir[2]]);

  if (k < 0 || k > life) return null;
  const f = clamp(k / life, 0, 1);
  const flashA = k < 0.14 ? 1 - k / 0.14 : 0;
  const domeColor = fusion ? "#a6f0ff" : "#7fe9ff";
  const rimColor = fusion ? "#ff7b8e" : "#ffffff";

  return (
    <group position={origin}>
      {/* Contact flash orb */}
      {flashA > 0.01 && (
        <mesh scale={0.35 + k * radius * 2.2} userData={{ noAO: true }}>
          <icosahedronGeometry args={[0.7, 1]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={flashA * 0.92}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
      )}

      {/* Translucent Fresnel Shockwave Dome */}
      <ShockwaveDome
        origin={[0, 0, 0]}
        k={k}
        maxRadius={radius}
        life={life}
        hemisphere={hemisphere}
        color={domeColor}
        rimColor={rimColor}
        opacity={fusion ? 0.96 : 0.84}
      />

      {/* Prandtl-Glauert Mach Vapor Cone + trailing condensation rings along punch vector */}
      {machCone && k < life * 0.65 && (() => {
        const mf = clamp(k / (life * 0.65), 0, 1);
        const mo = Math.sin(mf * Math.PI) * 0.68;
        const coneL = Math.max(1.6, radius * 0.52) * (0.45 + 0.85 * Math.pow(mf, 0.5));
        const coneR = coneL * 0.62;
        return (
          <group quaternion={quat}>
            <mesh position={[0, -coneL * 0.42, 0]} rotation={[Math.PI, 0, 0]} userData={{ noAO: true }}>
              <coneGeometry args={[coneR, coneL, 16, 1, true]} />
              <meshBasicMaterial
                color={fusion ? "#bfefff" : "#e8f8ff"}
                transparent
                opacity={mo * 0.52}
                depthWrite={false}
                side={THREE.DoubleSide}
                blending={THREE.AdditiveBlending}
                toneMapped={false}
              />
            </mesh>
            {[0.28, 0.58, 0.86].map((frac, idx) => (
              <mesh key={idx} position={[0, -coneL * frac, 0]} rotation={[Math.PI / 2, 0, 0]} userData={{ noAO: true }}>
                <ringGeometry args={[coneR * frac * 0.86, coneR * frac, 20]} />
                <meshBasicMaterial
                  color={idx === 0 ? "#ffffff" : domeColor}
                  transparent
                  opacity={mo * (0.85 - idx * 0.2)}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                  blending={THREE.AdditiveBlending}
                  toneMapped={false}
                />
              </mesh>
            ))}
          </group>
        );
      })()}

      {/* Radial low-poly dust & blast cloud skirt */}
      {hemisphere && Array.from({ length: dustCount }, (_, i) => {
        const a = (i / dustCount) * Math.PI * 2 + random(`${seed}a${i}`) * 0.35;
        const spd = 0.65 + random(`${seed}s${i}`) * 0.45;
        const dist = radius * spd * Math.pow(f, 0.52);
        const h = (0.22 + random(`${seed}h${i}`) * 0.65) * Math.min(radius * 0.22, 2.2) * (0.4 + f);
        const sz = (0.28 + random(`${seed}z${i}`) * 0.42) * Math.max(0.5, Math.min(radius * 0.16, 2.4)) * (0.5 + f * 0.8);
        return (
          <mesh
            key={`d${i}`}
            position={[Math.cos(a) * dist, h, Math.sin(a) * dist]}
            rotation={[i * 1.1 + k * 2, i * 0.7, k * 1.4]}
            scale={sz}
            userData={{ noAO: true }}
          >
            <icosahedronGeometry args={[0.55, 0]} />
            <meshStandardMaterial
              color={i % 2 ? "#dcd5c8" : "#bdb4a3"}
              flatShading
              roughness={1}
              transparent
              opacity={Math.max(0, 0.68 * (1 - f * f))}
              depthWrite={false}
            />
          </mesh>
        );
      })}

      {/* High-energy sparks flying outward */}
      {Array.from({ length: 18 }, (_, i) => {
        const a = random(`${seed}sa${i}`) * Math.PI * 2;
        const elev = (hemisphere ? 0.12 : -0.8) + random(`${seed}se${i}`) * (hemisphere ? 1.0 : 1.6);
        const sp = radius * (0.9 + random(`${seed}ss${i}`) * 0.9);
        const rNow = sp * Math.pow(f, 0.58);
        return (
          <mesh
            key={`sp${i}`}
            position={[
              Math.cos(a) * Math.cos(elev) * rNow,
              Math.max(hemisphere ? 0.08 : -999, Math.sin(elev) * rNow),
              Math.sin(a) * Math.cos(elev) * rNow,
            ]}
            rotation={[k * 8 + i, k * 5, i]}
            scale={Math.max(0.01, (1 - f) * (0.08 + radius * 0.018))}
            userData={{ noAO: true }}
          >
            <boxGeometry args={[0.6, 0.6, 2.8]} />
            <meshBasicMaterial
              color={i % 3 === 0 ? "#ff5a6e" : i % 2 === 0 ? "#7fe9ff" : "#ffffff"}
              toneMapped={false}
            />
          </mesh>
        );
      })}

      {/* Shredding red boxing hand-wrap ribbons + glowing embers (Punch #5 Mach 2.4!) */}
      {shredWraps && Array.from({ length: 16 }, (_, i) => {
        const a = random(`wrA${i}`) * Math.PI * 2;
        const vy = 1.4 + random(`wrV${i}`) * 2.8;
        const vr = 2.2 + random(`wrR${i}`) * 3.8;
        const py = Math.max(0.05, 0.6 + vy * k - 3.6 * k * k);
        return (
          <mesh
            key={`wr${i}`}
            position={[Math.cos(a) * vr * k, py, Math.sin(a) * vr * k]}
            rotation={[k * (7 + i), k * (9 - i * 0.4), k * 5]}
            scale={Math.max(0.01, 1 - f * 0.7)}
            userData={{ noAO: true }}
          >
            <boxGeometry args={[0.04, 0.014, 0.24]} />
            <meshBasicMaterial color={i % 4 === 0 ? "#ff8844" : "#d93626"} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};
