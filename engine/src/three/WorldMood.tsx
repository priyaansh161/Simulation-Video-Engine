// ENGINE v5.4 SUNLIT CINEMATIC WORLD MOOD & LIGHTING RIG:
// Keeps Awkward Scale's poppy, vibrant sunlit palette (bright blue skies, crisp warm sunlight, bold reds/blues/greens)
// while adding true cinematic depth: directional sun-haze aerial perspective (fogExp2), warm-key / cool-shadow contrast,
// crisp backlit clouds, dynamic local lights (police strobes, traffic signals, glowing anomalies), and auto-exposure response!
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { V3 } from "../physics/sim";
import { SunRig } from "../kit/SunRig";

export type MoodPresetName = "sunlitPop" | "goldenPop" | "overcastTension" | "crimsonClimax" | "twilightNeon";

export type WorldMoodPreset = {
  top: string;
  mid: string;
  horizon: string;
  fog: string;
  fogDensity: number;        // exponential aerial perspective density (street scale ~0.0038..0.0065)
  sunColor: string;
  sunInt: number;
  sunDir: V3;                // normalized-ish direction TOWARD the sun (casts crisp angled shadows!)
  sunGlowColor: string;
  hemiSky: string;
  hemiGround: string;
  hemiInt: number;
  ambientColor: string;
  ambientInt: number;
  exposure: number;
  vibrance: number;
};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mixHex = (a: string, b: string, k: number) =>
  `#${new THREE.Color(a).lerp(new THREE.Color(b), clamp01(k)).getHexString()}`;

export const WORLD_MOODS: Record<MoodPresetName, WorldMoodPreset> = {
  // Flagship vibrant sunny daytime: rich azure sky, sunlit horizon glow, warm directional key + bright sunlit bounce!
  sunlitPop: {
    top: "#1578f0",
    mid: "#52b8ff",
    horizon: "#e2f4ff",
    fog: "#d6eefc",
    fogDensity: 0.0022,
    sunColor: "#fff5dc",
    sunInt: 2.75,
    sunDir: [-0.46, 0.58, -0.66],
    sunGlowColor: "#fff6d4",
    hemiSky: "#a8dcff",
    hemiGround: "#b0a288",
    hemiInt: 1.25,
    ambientColor: "#fff8eb",
    ambientInt: 0.48,
    exposure: 1.05,
    vibrance: 0.22,
  },
  // Vibrant golden-hour afternoon: bright sapphire zenith + warm golden sunlit canyon haze (poppy, never dull/brown!)
  goldenPop: {
    top: "#2268cc",
    mid: "#6da9e8",
    horizon: "#ffd8a6",
    fog: "#f5dbb8",
    fogDensity: 0.0028,
    sunColor: "#ffcf8a",
    sunInt: 2.75,
    sunDir: [-0.28, 0.34, -0.89],
    sunGlowColor: "#ffe4ae",
    hemiSky: "#aad4ff",
    hemiGround: "#b89670",
    hemiInt: 1.12,
    ambientColor: "#fff0dc",
    ambientInt: 0.42,
    exposure: 1.06,
    vibrance: 0.24,
  },
  // High-contrast dramatic storm build (still crisp & readable, rich cyan-steel skies, bright specular accents)
  overcastTension: {
    top: "#254a78",
    mid: "#6286b0",
    horizon: "#b4cbe2",
    fog: "#a8bfd6",
    fogDensity: 0.0034,
    sunColor: "#eef4ff",
    sunInt: 1.95,
    sunDir: [-0.4, 0.50, -0.76],
    sunGlowColor: "#ddeeff",
    hemiSky: "#a6c6ea",
    hemiGround: "#748078",
    hemiInt: 1.10,
    ambientColor: "#dce8f6",
    ambientInt: 0.40,
    exposure: 1.04,
    vibrance: 0.18,
  },
  // Fire / radiation / heat climax (auto-exposure pulls ambient sky dark so glowing fire & white-hot anomaly POP!)
  crimsonClimax: {
    top: "#231218",
    mid: "#7d281c",
    horizon: "#f26b2a",
    fog: "#c84c20",
    fogDensity: 0.0078,
    sunColor: "#ff9b52",
    sunInt: 1.45,
    sunDir: [0.0, 0.35, -0.92],
    sunGlowColor: "#ffbd66",
    hemiSky: "#d96a40",
    hemiGround: "#3b1c14",
    hemiInt: 0.72,
    ambientColor: "#ff9060",
    ambientInt: 0.16,
    exposure: 0.96,
    vibrance: 0.22,
  },
  // Clean vibrant dusk/night where glowing windows, neon shop signs & emergency strobes shine
  twilightNeon: {
    top: "#0b1a42",
    mid: "#1b3a78",
    horizon: "#4b6eb0",
    fog: "#1f3768",
    fogDensity: 0.0046,
    sunColor: "#9cc8ff",
    sunInt: 0.85,
    sunDir: [-0.4, 0.35, -0.84],
    sunGlowColor: "#7fe9ff",
    hemiSky: "#5c88d8",
    hemiGround: "#22293a",
    hemiInt: 0.65,
    ambientColor: "#8cb4f0",
    ambientInt: 0.18,
    exposure: 1.04,
    vibrance: 0.22,
  },
};

/** Smooth continuous interpolation between any two world moods (zero lighting pops!). */
export function lerpWorldMood(a: WorldMoodPreset, b: WorldMoodPreset, k: number): WorldMoodPreset {
  const u = clamp01(k);
  const sd: V3 = [
    mix(a.sunDir[0], b.sunDir[0], u),
    mix(a.sunDir[1], b.sunDir[1], u),
    mix(a.sunDir[2], b.sunDir[2], u),
  ];
  const len = Math.hypot(sd[0], sd[1], sd[2]) || 1;
  return {
    top: mixHex(a.top, b.top, u),
    mid: mixHex(a.mid, b.mid, u),
    horizon: mixHex(a.horizon, b.horizon, u),
    fog: mixHex(a.fog, b.fog, u),
    fogDensity: mix(a.fogDensity, b.fogDensity, u),
    sunColor: mixHex(a.sunColor, b.sunColor, u),
    sunInt: mix(a.sunInt, b.sunInt, u),
    sunDir: [sd[0] / len, sd[1] / len, sd[2] / len],
    sunGlowColor: mixHex(a.sunGlowColor, b.sunGlowColor, u),
    hemiSky: mixHex(a.hemiSky, b.hemiSky, u),
    hemiGround: mixHex(a.hemiGround, b.hemiGround, u),
    hemiInt: mix(a.hemiInt, b.hemiInt, u),
    ambientColor: mixHex(a.ambientColor, b.ambientColor, u),
    ambientInt: mix(a.ambientInt, b.ambientInt, u),
    exposure: mix(a.exposure, b.exposure, u),
    vibrance: mix(a.vibrance, b.vibrance, u),
  };
}

/**
 * Auto-exposure helper: when an in-world light source grows blindingly bright (`anomalyIntensity` 0..1),
 * smoothly darkens the ambient sky & sun fill so the blinding glow feels truly incandescent!
 */
export function applyAutoExposure(mood: WorldMoodPreset, anomalyIntensity: number): WorldMoodPreset {
  const k = clamp01(anomalyIntensity);
  if (k <= 0.001) return mood;
  const dim = 1 - k * 0.68;
  return {
    ...mood,
    top: mixHex(mood.top, "#090f22", k * 0.72),
    mid: mixHex(mood.mid, "#1a2238", k * 0.65),
    horizon: mixHex(mood.horizon, "#3d3338", k * 0.50),
    fog: mixHex(mood.fog, "#2b2834", k * 0.45),
    sunInt: mood.sunInt * dim,
    hemiInt: mood.hemiInt * dim,
    ambientInt: mood.ambientInt * dim,
  };
}

// Soft backlit sunlit cloud deck (high altitude, airy & stylized — zero heavy grey floating bars!)
const SKY_CLOUDS = Array.from({ length: 16 }, (_, i) => {
  const az = (i / 16) * Math.PI * 2 + random(`scaz${i}`) * 0.28;
  const el = 0.14 + Math.pow(random(`scel${i}`), 1.4) * 0.42;
  const parts = Array.from({ length: 4 + Math.floor(random(`scn${i}`) * 4) }, (_, k) => ({
    x: (random(`scx${i}${k}`) - 0.5) * 140,
    y: random(`scy${i}${k}`) * 14,
    z: (random(`scz${i}${k}`) - 0.5) * 48,
    w: 44 + random(`scw${i}${k}`) * 64,
    h: 9 + random(`sch${i}${k}`) * 11,
    d: 28 + random(`scd${i}${k}`) * 36,
  }));
  return { az, el, parts, scale: 0.72 + random(`scs${i}`) * 0.65 };
});

/** Camera-centered sunlit sky dome with Rayleigh gradient, directional Mie sun glow, and airy sunlit clouds. */
export const SunlitSkyDome: React.FC<{
  mood: WorldMoodPreset;
  at: V3;
  t?: number;
  cloudOpacity?: number;
  radius?: number;
}> = ({ mood, at, t = 0, cloudOpacity = 0.92, radius = 1400 }) => {
  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTop: { value: new THREE.Color(mood.top) },
          uMid: { value: new THREE.Color(mood.mid) },
          uHor: { value: new THREE.Color(mood.horizon) },
          uSunDir: { value: new THREE.Vector3(...mood.sunDir).normalize() },
          uSunCol: { value: new THREE.Color(mood.sunGlowColor) },
        },
        vertexShader: `
          varying vec3 vDir;
          void main() {
            vDir = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uTop;
          uniform vec3 uMid;
          uniform vec3 uHor;
          uniform vec3 uSunDir;
          uniform vec3 uSunCol;
          varying vec3 vDir;
          void main() {
            vec3 d = normalize(vDir);
            float h = clamp(d.y, 0.0, 1.0);
            vec3 col = mix(uHor, uMid, smoothstep(0.0, 0.24, h));
            col = mix(col, uTop, smoothstep(0.20, 0.85, h));
            // Directional Mie scattering halo + crisp sun disc along street canyon
            float s = max(dot(d, normalize(uSunDir)), 0.0);
            float horizonBand = exp(-abs(d.y) * 5.5);
            col += uSunCol * (
              smoothstep(0.99945, 0.99975, s) * 2.6 +
              pow(s, 36.0) * 0.42 +
              pow(s, 5.0) * 0.16 * (0.55 + 0.45 * horizonBand)
            );
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
        side: THREE.BackSide,
        depthWrite: false,
        depthTest: false,
        fog: false,
      }),
    []
  );

  skyMat.uniforms.uTop.value.set(mood.top);
  skyMat.uniforms.uMid.value.set(mood.mid);
  skyMat.uniforms.uHor.value.set(mood.horizon);
  skyMat.uniforms.uSunDir.value.set(...mood.sunDir).normalize();
  skyMat.uniforms.uSunCol.value.set(mood.sunGlowColor);

  const cloudTopMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#f4f9ff",
        transparent: true,
        opacity: cloudOpacity,
        fog: false,
        depthWrite: false,
        depthTest: true,
      }),
    [cloudOpacity]
  );
  const cloudBotMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: mixHex(mood.horizon, "#b8d7f5", 0.5),
        transparent: true,
        opacity: cloudOpacity * 0.85,
        fog: false,
        depthWrite: false,
        depthTest: true,
      }),
    [cloudOpacity, mood.horizon]
  );

  return (
    <group position={at}>
      <mesh material={skyMat} renderOrder={-20} frustumCulled={false} userData={{ noAO: true }}>
        <sphereGeometry args={[radius, 32, 18]} />
      </mesh>
      {cloudOpacity > 0.02 &&
        SKY_CLOUDS.map((c, i) => {
          const az = c.az + t * 0.0022;
          const D = radius * 0.74;
          const cx = Math.cos(az) * Math.cos(c.el) * D;
          const cy = Math.sin(c.el) * D + 65;
          const cz = Math.sin(az) * Math.cos(c.el) * D;
          return (
            <group key={i} position={[cx, cy, cz]} rotation={[0, -az + Math.PI / 2, 0]} scale={c.scale}>
              {c.parts.map((q, k) => (
                <group key={k}>
                  <mesh position={[q.x, q.y + q.h * 0.2, q.z]} material={cloudTopMat} userData={{ noAO: true }}>
                    <boxGeometry args={[q.w, q.h * 0.62, q.d]} />
                  </mesh>
                  <mesh position={[q.x, q.y - q.h * 0.22, q.z]} material={cloudBotMat} userData={{ noAO: true }}>
                    <boxGeometry args={[q.w * 0.9, q.h * 0.34, q.d * 0.88]} />
                  </mesh>
                </group>
              ))}
            </group>
          );
        })}
    </group>
  );
};

/**
 * One-line sunlit atmospheric lighting rig: SunlitSkyDome + exponential aerial haze (fogExp2) +
 * warm directional SunRig + cool sky hemisphere fill + subtle ambient fill.
 */
export const WorldLightingRig: React.FC<{
  mood: WorldMoodPreset;
  target: V3;
  camPos: V3;
  t?: number;
  shadowExtent?: number;
  fogScale?: number;
  clouds?: boolean;
}> = ({ mood, target, camPos, t = 0, shadowExtent = 75, fogScale = 1, clouds = true }) => {
  const sunOffset: V3 = [mood.sunDir[0] * 110, Math.max(24, mood.sunDir[1] * 110), mood.sunDir[2] * 110];
  // Linear aerial perspective fog starting WELL past the foreground (0% haze on foreground hero props & buildings!)
  const effDensity = Math.max(0.0005, mood.fogDensity * fogScale);
  const fogNear = Math.max(45, Math.min(180, 0.16 / effDensity));
  const fogFar = Math.max(fogNear + 240, Math.min(1350, 1.15 / effDensity));
  return (
    <>
      <color attach="background" args={[mood.fog]} />
      <fog attach="fog" args={[mood.fog, fogNear, fogFar]} />
      <SunlitSkyDome mood={mood} at={camPos} t={t} cloudOpacity={clouds ? 0.88 : 0} />
      <ambientLight color={mood.ambientColor} intensity={mood.ambientInt} />
      <hemisphereLight args={[mood.hemiSky, mood.hemiGround, mood.hemiInt]} />
      <SunRig target={target} offset={sunOffset} extent={shadowExtent} intensity={mood.sunInt} color={mood.sunColor} />
    </>
  );
};

/** Flashing red/blue emergency strobe light casting real colored light onto nearby asphalt, cars & walls! */
export const EmergencyStrobeLight: React.FC<{
  position: V3;
  t: number;
  phase?: number;
  intensity?: number;
  distance?: number;
}> = ({ position, t, phase = 0, intensity = 16, distance = 18 }) => {
  const cyc = (t * 4.5 + phase) % 1;
  const isRed = cyc < 0.5;
  const pulse = Math.pow(Math.sin((cyc % 0.5) * 2 * Math.PI), 2);
  const col = isRed ? "#ff2638" : "#2277ff";
  return (
    <pointLight
      position={position}
      color={col}
      intensity={intensity * (0.25 + 0.75 * pulse)}
      distance={distance}
      decay={1.8}
    />
  );
};
