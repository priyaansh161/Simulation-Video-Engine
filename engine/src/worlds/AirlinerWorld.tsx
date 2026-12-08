// REUSABLE COMMERCIAL AIRLINER WORLD (Engine v5.1 — Flight AS-409, Seat 14A):
// Detailed low-poly aircraft cabin surrounding Fred-04's POV + exterior swept wing, spinning/flaming-out
// turbofan engine, plunging low-poly cloud deck, and darkening stratospheric sky dome!
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { flatMat, PAL } from "../three/Flat";
import { signTex, texMat } from "../three/PixelTex";
import type { V3 } from "../physics/sim";

const Box: React.FC<{ p: V3; s: V3; c: string; r?: V3; m?: THREE.Material; shadow?: boolean }> = ({
  p, s, c, r, m, shadow = true,
}) => (
  <mesh position={p} rotation={r} castShadow={shadow} receiveShadow material={m ?? flatMat(c)}>
    <boxGeometry args={s} />
  </mesh>
);

const Cyl: React.FC<{ p: V3; r: number; r2?: number; h: number; c: string; seg?: number; rot?: V3; m?: THREE.Material }> = ({
  p, r, r2, h, c, seg = 10, rot, m,
}) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow material={m ?? flatMat(c)}>
    <cylinderGeometry args={[r2 ?? r, r, h, seg]} />
  </mesh>
);

const safetyCardMat = texMat(
  signTex("FLIGHT AS-409", { hindi: "SAFETY CARD", bg: "#eef4fa", fg: "#18395c", stripe: "#e0483f", border: "#2b6cb0", w: 256, h: 160 }),
  "safetyCardAS409"
);
const exitSignMat = new THREE.MeshBasicMaterial({ color: "#ff4757", toneMapped: false });
const cabinLightMat = new THREE.MeshBasicMaterial({ color: "#fff2d6", toneMapped: false });

/** Exterior plunging cloud deck + starry dark-purple stratospheric sky shell. */
export const StratosphereSkyAndClouds: React.FC<{
  t: number;
  climbProgress: number; // 0 = FL350 bright blue day, 1 = 18+ km deep indigo stratosphere!
  cloudDropM: number;    // how far below the plane the cloud deck has plunged!
}> = ({ t, climbProgress, cloudDropM }) => {
  const CLOUD_N = 140;
  const cloudRef = useRef<THREE.InstancedMesh>(null!);
  const starRef = useRef<THREE.InstancedMesh>(null!);

  const seeds = useMemo(() => {
    const clouds = Array.from({ length: CLOUD_N }, (_, i) => ({
      x: -45 - random(`acx${i}`) * 520,
      z: (random(`acz${i}`) - 0.5) * 680,
      y: -18 - random(`acy${i}`) * 24,
      sx: 24 + random(`acsx${i}`) * 54,
      sy: 7 + random(`acsy${i}`) * 12,
      sz: 24 + random(`acsz${i}`) * 54,
    }));
    const stars = Array.from({ length: 180 }, (_, i) => {
      const az = Math.PI * 0.55 + random(`asta${i}`) * Math.PI * 0.9; // visible out port window (-x)!
      const el = 0.08 + random(`aste${i}`) * 0.95;
      const D = 950;
      return {
        p: [Math.cos(az) * Math.cos(el) * D, Math.sin(el) * D, Math.sin(az) * Math.cos(el) * D] as V3,
        s: 1.4 + random(`asts${i}`) * 2.4,
      };
    });
    return { clouds, stars };
  }, []);

  const boxGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const cloudMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#f2f7fc", emissive: "#b8cde0", emissiveIntensity: 0.3, flatShading: true, roughness: 1 }),
    []
  );
  const starGeo = useMemo(() => new THREE.OctahedronGeometry(1, 0), []);
  const starMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: "#eef8ff", transparent: true, opacity: Math.max(0, (climbProgress - 0.28) * 1.35), toneMapped: false }),
    [climbProgress]
  );

  // Dynamic sky shader shifting cleanly from FL350 daytime azure -> deep stratospheric violet-indigo!
  const skyUniforms = useMemo(
    () => ({
      uTop: { value: new THREE.Color("#1f64b8") },
      uHor: { value: new THREE.Color("#a8d4f5") },
    }),
    []
  );
  skyUniforms.uTop.value.set("#1f64b8").lerp(new THREE.Color("#07081c"), Math.min(1, climbProgress * 1.15));
  skyUniforms.uHor.value.set("#a8d4f5").lerp(new THREE.Color("#33225c"), Math.min(1, climbProgress * 0.95));

  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: skyUniforms,
        vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; varying vec3 vD;
          void main(){
            float h = clamp(vD.y * 1.35 + 0.12, 0.0, 1.0);
            vec3 col = mix(uHor, uTop, smoothstep(0.0, 0.85, h));
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    [skyUniforms]
  );

  useLayoutEffect(() => {
    const cm = cloudRef.current;
    const sm = starRef.current;
    if (!cm || !sm) return;
    const m = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const scl = new THREE.Vector3();

    for (let i = 0; i < CLOUD_N; i++) {
      const c = seeds.clouds[i];
      // Clouds rush past aft (+z) at 900 km/h cruise & plunge away downward (-y) as the jet climbs steeply!
      const zWrap = ((c.z + t * 145 + 340) % 680) - 340;
      pos.set(c.x, c.y - cloudDropM, zWrap);
      scl.set(c.sx, c.sy, c.sz);
      m.compose(pos, quat, scl);
      cm.setMatrixAt(i, m);
    }
    cm.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < seeds.stars.length; i++) {
      const st = seeds.stars[i];
      pos.set(st.p[0], st.p[1], st.p[2]);
      scl.setScalar(st.s);
      m.compose(pos, quat, scl);
      sm.setMatrixAt(i, m);
    }
    sm.instanceMatrix.needsUpdate = true;
  }, [t, cloudDropM, seeds]);

  return (
    <group>
      <mesh material={skyMat} renderOrder={-10} frustumCulled={false}>
        <sphereGeometry args={[1400, 28, 16]} />
      </mesh>
      <instancedMesh ref={cloudRef} args={[boxGeo, cloudMat, CLOUD_N]} frustumCulled={false} />
      <instancedMesh ref={starRef} args={[starGeo, starMat, seeds.stars.length]} frustumCulled={false} />
    </group>
  );
};

/**
 * Full Window-Seat 14A Cabin + Swept Port Wing + Turbofan Engine with Flameout FX!
 * Coordinate frame:
 *   - Fred sits in seat 14A at roughly [0, 1.25, 0], facing forward (-z) & looking out the port window (-x)!
 *   - Port window opening sits on the left wall at x = -0.68, y = 1.02..1.52, z = -0.58..+0.02!
 */
export const AirlinerCabinAndWing: React.FC<{
  t: number;
  zeroGFloat: number;   // 0..1 how far cup/headphones have floated off tray table
  wingFlex: number;     // 0..1 aerodynamic +1g upward flex of the swept wing!
  pitchRad: number;     // aircraft nose-up pitch angle (applied to exterior horizon tilt or cabin shake)
  flameoutAge: number;  // >= 0 at T+31.4 s when rarefaction wave starves & flames out the turbofan!
}> = ({ t, zeroGFloat, wingFlex, pitchRad, flameoutAge }) => {
  // Engine fan spin slows smoothly to a crawl after flameout!
  const fanRot = flameoutAge < 0 ? t * 28 : 28 * 9 + (1 - Math.exp(-flameoutAge * 0.7)) * 18;
  const flamePop = flameoutAge >= 0 && flameoutAge < 1.1 ? Math.sin((flameoutAge / 1.1) * Math.PI) : 0;

  return (
    <group>
      {/* ==================== CABIN INTERIOR (SEAT 14A) ==================== */}
      {/* Cabin floor carpet */}
      <Box p={[0.5, 0, 0]} s={[2.6, 0.08, 7.5]} c="#273852" />
      {/* Right-side aisle seats & fuselage closure (so no empty void anywhere in 360°!) */}
      <Box p={[1.65, 1.35, 0]} s={[0.14, 2.7, 7.5]} c="#e6e9ef" />
      {/* Curved cream ceiling + overhead luggage bins */}
      <Box p={[0.45, 2.38, 0]} s={[2.4, 0.14, 7.5]} c="#eef2f6" />
      <Box p={[-0.28, 2.02, 0]} s={[0.72, 0.42, 7.2]} r={[0, 0, -0.22]} c="#dde3ec" />
      <Box p={[0.05, 1.84, -0.45]} s={[0.16, 0.04, 1.6]} c="#fff2d6" m={cabinLightMat} shadow={false} />
      {/* Glowing cabin EXIT sign forward down aisle */}
      <Box p={[0.55, 2.12, -2.9]} s={[0.38, 0.14, 0.06]} c="#ff4757" m={exitSignMat} shadow={false} />

      {/* PORT CABIN WALL with real cutout window frame at z = -0.62 .. +0.02, y = 0.96 .. 1.56! */}
      {/* Lower wall below window */}
      <Box p={[-0.68, 0.48, 0]} s={[0.16, 0.96, 7.5]} c="#e2e6ed" />
      {/* Upper wall above window */}
      <Box p={[-0.68, 1.98, 0]} s={[0.16, 0.84, 7.5]} c="#e2e6ed" />
      {/* Wall pillar FORWARD of window 14A */}
      <Box p={[-0.68, 1.26, -2.35]} s={[0.16, 0.64, 3.45]} c="#e2e6ed" />
      {/* Wall pillar AFT of window 14A */}
      <Box p={[-0.68, 1.26, 1.85]} s={[0.16, 0.64, 3.65]} c="#e2e6ed" />
      {/* Crisp bevelled inner window surround trim */}
      <Box p={[-0.62, 0.96, -0.3]} s={[0.20, 0.05, 0.72]} c="#cdd4de" />
      <Box p={[-0.62, 1.56, -0.3]} s={[0.20, 0.05, 0.72]} c="#cdd4de" />
      <Box p={[-0.62, 1.26, -0.64]} s={[0.20, 0.64, 0.06]} c="#cdd4de" />
      <Box p={[-0.62, 1.26, 0.04]} s={[0.20, 0.64, 0.06]} c="#cdd4de" />
      {/* Partially raised cream window shade lip at top */}
      <Box p={[-0.64, 1.51, -0.3]} s={[0.04, 0.08, 0.62]} c="#f4f6f9" />

      {/* SEAT 13A (directly in front of Fred at z = -0.88) + open tray table + safety card */}
      <group position={[-0.08, 0, -0.88]}>
        <Box p={[0, 0.42, 0]} s={[0.56, 0.14, 0.52]} c="#1e3c6b" />
        <Box p={[0, 0.92, 0.22]} s={[0.56, 0.96, 0.12]} r={[-0.1, 0, 0]} c="#24477d" />
        {/* Crisp white headrest antimacassar */}
        <Box p={[0, 1.28, 0.26]} s={[0.42, 0.22, 0.04]} c="#f4f7fb" />
        {/* Seatback pocket + AS-409 safety card */}
        <Box p={[0, 0.56, 0.30]} s={[0.42, 0.22, 0.04]} c="#173057" />
        <mesh position={[0, 0.69, 0.31]} material={safetyCardMat}>
          <planeGeometry args={[0.24, 0.16]} />
        </mesh>
        {/* Folded-down light-grey tray table at y = 0.74, z = +0.52 */}
        <Box p={[0, 0.74, 0.48]} s={[0.48, 0.03, 0.34]} c="#d5dce5" />
      </group>

      {/* Seat 14A armrests beside Fred */}
      <Box p={[-0.44, 0.66, -0.05]} s={[0.09, 0.07, 0.48]} c="#2d3848" />
      <Box p={[0.32, 0.66, -0.05]} s={[0.09, 0.07, 0.48]} c="#2d3848" />

      {/* Seat 13B & 12A ahead for cabin depth */}
      <group position={[0.58, 0, -0.88]}>
        <Box p={[0, 0.92, 0.22]} s={[0.56, 0.96, 0.12]} r={[-0.1, 0, 0]} c="#24477d" />
        <Box p={[0, 1.28, 0.26]} s={[0.42, 0.22, 0.04]} c="#f4f7fb" />
      </group>
      <group position={[-0.08, 0, -1.85]}>
        <Box p={[0, 0.92, 0.22]} s={[0.56, 0.96, 0.12]} r={[-0.1, 0, 0]} c="#24477d" />
        <Box p={[0, 1.28, 0.26]} s={[0.42, 0.22, 0.04]} c="#f4f7fb" />
      </group>

      {/* ==================== FLOATING TRAY PROPS (CUP + WATER GLOBES + HEADPHONES) ==================== */}
      {/* Plastic water cup rising smoothly off the tray table & tilting gently in zero-g! */}
      <group
        position={[-0.18 + Math.sin(t * 1.4) * 0.04 * zeroGFloat, 0.81 + zeroGFloat * 0.44, -0.42 + Math.cos(t * 1.1) * 0.05 * zeroGFloat]}
        rotation={[zeroGFloat * 0.65, zeroGFloat * 0.8, zeroGFloat * 0.4]}
      >
        <Cyl p={[0, 0, 0]} r={0.032} r2={0.04} h={0.10} c="#dceeff" seg={8} />
        <Cyl p={[0, 0.01, 0]} r={0.03} r2={0.035} h={0.055} c="#4ec3f7" seg={8} />
      </group>
      {/* Floating shimmering water spheres escaped from the cup right in front of Fred's face! */}
      {zeroGFloat > 0.15 &&
        [
          [-0.08, 1.18, -0.45, 0.024],
          [-0.25, 1.28, -0.48, 0.018],
          [0.02, 1.32, -0.52, 0.016],
          [-0.14, 1.06, -0.36, 0.015],
        ].map(([wx, wy, wz, wr], wi) => (
          <mesh
            key={wi}
            position={[
              wx + Math.sin(t * 1.9 + wi * 1.7) * 0.05,
              wy + (zeroGFloat - 0.15) * 0.18 + Math.cos(t * 2.1 + wi) * 0.03,
              wz,
            ]}
            scale={wr * (0.9 + 0.14 * Math.sin(t * 6 + wi))}
          >
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color="#58ccf7" emissive="#2a8ec2" emissiveIntensity={0.25} roughness={0.12} flatShading />
          </mesh>
        ))}

      {/* Over-ear black/cyan headphones floating off the tray right beside Fred's right hand */}
      <group
        position={[0.12 + Math.cos(t * 1.2) * 0.05 * zeroGFloat, 0.80 + zeroGFloat * 0.36, -0.44 + Math.sin(t * 1.3) * 0.04 * zeroGFloat]}
        rotation={[zeroGFloat * 0.55 + t * 0.25 * zeroGFloat, zeroGFloat * 0.9, zeroGFloat * 0.45]}
      >
        <Box p={[-0.08, 0, 0]} s={[0.04, 0.09, 0.08]} c="#1f2630" />
        <Box p={[0.08, 0, 0]} s={[0.04, 0.09, 0.08]} c="#1f2630" />
        <Box p={[-0.08, 0, 0]} s={[0.046, 0.05, 0.05]} c="#7fe9ff" />
        <Box p={[0.08, 0, 0]} s={[0.046, 0.05, 0.05]} c="#7fe9ff" />
        <Box p={[0, 0.08, 0]} s={[0.18, 0.025, 0.03]} c="#2d3748" />
      </group>

      {/* ==================== EXTERIOR SWEPT WING + TURBOFAN ENGINE (CENTERED IN WINDOW 14A!) ==================== */}
      <group position={[-0.9, 0.72, -1.1]} rotation={[pitchRad * 0.12, 0, -wingFlex * 0.14]}>
        {/* Inner wing root & leading edge */}
        <Box p={[-4.5, 0.05, -0.4]} s={[9.5, 0.42, 4.2]} r={[0, 0.36, -wingFlex * 0.04]} c="#eef2f6" />
        {/* Mid swept wing flexing visibly upward under +1g unopposed lift! */}
        <group position={[-9.0, 0.18 + wingFlex * 0.42, 1.2]} rotation={[0, 0.38, -wingFlex * 0.11]}>
          <Box p={[-4.5, 0, 0]} s={[9.5, 0.30, 3.0]} c="#e4ebf2" />
          {/* Flap track fairings under wing */}
          <Box p={[-2.4, -0.22, 1.2]} s={[0.55, 0.32, 1.8]} c="#c4cdd8" />
          <Box p={[-6.4, -0.20, 1.1]} s={[0.48, 0.28, 1.6]} c="#c4cdd8" />
          {/* Outer wing + upturned Awkward Scale cyan winglet + red nav beacon */}
          <group position={[-9.0, 0.22 + wingFlex * 0.55, 0.2]} rotation={[0, 0.06, -wingFlex * 0.12]}>
            <Box p={[-3.2, 0, 0]} s={[6.8, 0.22, 2.0]} c="#dce4ee" />
            {/* Upturned cyan-accented winglet */}
            <Box p={[-6.7, 1.15, 0.3]} s={[0.24, 2.4, 1.4]} r={[0, 0, -0.24]} c="#2898c8" />
            <mesh position={[-6.9, 2.35, 0.3]}>
              <octahedronGeometry args={[0.22, 0]} />
              <meshBasicMaterial color="#ff4757" toneMapped={false} />
            </mesh>
          </group>
        </group>

        {/* UNDERSLUNG TURBOFAN ENGINE NACELLE (prominently framed straight outside oval window 14A!) */}
        <group position={[-5.4, 0.18, -1.65]}>
          {/* Pylon */}
          <Box p={[0, 0.72, 0.8]} s={[0.55, 0.95, 2.4]} c="#cfd6df" />
          {/* Outer engine cowling */}
          <Cyl p={[0, 0, 0]} r={1.22} r2={1.16} h={3.8} c="#eef3f8" seg={12} rot={[Math.PI / 2, 0, 0]} />
          {/* Awkward Scale cyan livery band */}
          <Cyl p={[0, 0, 0.2]} r={1.24} r2={1.23} h={0.65} c="#2898c8" seg={12} rot={[Math.PI / 2, 0, 0]} />
          {/* Metallic intake lip */}
          <Cyl p={[0, 0, -1.92]} r={1.18} r2={1.10} h={0.28} c="#aeb8c4" seg={12} rot={[Math.PI / 2, 0, 0]} />
          {/* Dark inner fan duct + spinning fan blades */}
          <Cyl p={[0, 0, -1.75]} r={1.02} h={0.18} c="#141920" seg={12} rot={[Math.PI / 2, 0, 0]} />
          <group position={[0, 0, -1.65]} rotation={[0, 0, fanRot]}>
            {[0, 1, 2, 3, 4, 5].map((bi) => (
              <Box key={bi} p={[0, 0, 0]} s={[1.88, 0.16, 0.08]} r={[0, 0, (bi * Math.PI) / 6]} c="#687382" shadow={false} />
            ))}
            <Cyl p={[0, 0, -0.1]} r={0.28} r2={0.06} h={0.35} c="#222933" seg={8} rot={[Math.PI / 2, 0, 0]} />
          </group>
          {/* Exhaust nozzle cone aft */}
          <Cyl p={[0, 0, 2.15]} r={0.85} r2={0.55} h={0.9} c="#454e59" seg={10} rot={[Math.PI / 2, 0, 0]} />

          {/* FLAMEOUT SPARK BURST & TRAILING SMOKE PUFFS AT T+31.4 s! */}
          {flamePop > 0.02 && (
            <group position={[0, 0, 2.65]}>
              <mesh scale={[1.1 * flamePop, 1.1 * flamePop, 2.4 * flamePop]}>
                <icosahedronGeometry args={[0.85, 0]} />
                <meshBasicMaterial color="#ff9d2e" transparent opacity={flamePop * 0.95} toneMapped={false} />
              </mesh>
              <mesh position={[0, 0, 0.9]} scale={[0.7 * flamePop, 0.7 * flamePop, 1.6 * flamePop]}>
                <icosahedronGeometry args={[0.6, 0]} />
                <meshBasicMaterial color="#fff3c4" transparent opacity={flamePop} toneMapped={false} />
              </mesh>
            </group>
          )}
          {flameoutAge >= 0 && flameoutAge < 4.5 &&
            [0, 1, 2, 3, 4, 5].map((si) => {
              const sage = flameoutAge - si * 0.22;
              if (sage < 0) return null;
              const op = Math.max(0, 0.62 * (1 - sage / 2.2));
              return (
                <mesh key={si} position={[Math.sin(si * 2.1) * sage * 0.6, sage * 0.3, 2.8 + sage * 11]} scale={0.65 + sage * 0.9}>
                  <icosahedronGeometry args={[1, 0]} />
                  <meshBasicMaterial color="#9aa4b0" transparent opacity={op} depthWrite={false} />
                </mesh>
              );
            })}
        </group>
      </group>
    </group>
  );
};
