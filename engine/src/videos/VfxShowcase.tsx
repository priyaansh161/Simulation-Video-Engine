// ENGINE v4.5 VFX & BLOCKY-FRED SHOWCASE (v2 — Amadeus-style volumetric fire/smoke + GLSL plasma + 2,400-star cosmos):
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { BlockyFred, PovFredRig } from "../three/BlockyFred";
import { VoxelExplosion } from "../three/VoxelFX";
import { BlackHoleFX } from "../three/BlackHoleFX";
import { BedrockFissures, BranchingLightning, LiftingCrustSlabs, StormCloudDeck } from "../three/CrustAndSkyFX";
import { CosmicStarfield, EarthRocheBreakup } from "../three/CosmicDestructionFX";
import { PostFX } from "../three/PostFX";
import { FrameKick } from "../three/SpaceKit";
import { PAL, flatMat } from "../three/Flat";
import { C, FONT } from "../theme";
import type { V3 } from "../physics/sim";

export const VFX_SHOWCASE_SECONDS = 12;

const LABELS = [
  "1 / 6 · BLOCKY FRED (CAP · WATCH · IDLE · REACH · BRACE · FLOAT)",
  "2 / 6 · VOLUMETRIC EXPLOSIONS (MUSHROOM FIREBALL & HAWKING BLAST)",
  "3 / 6 · GLSL PLASMA BLACK HOLE (HAWKING PAIRS & 1,644 °C SWIRL)",
  "4 / 6 · CRACKING BEDROCK + FINE ROCK SHARDS + 10,400 °C PLASMA",
  "5 / 6 · VOLUMETRIC STORM CLOUD CORRIDOR + LIGHTNING + FRED",
  "6 / 6 · 2,400-STAR COSMOS + EARTH ROCHE BREAKUP (INDIA MAP)",
];

export const VfxShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const beat = Math.min(5, Math.floor(t / 2));
  const lt = t - beat * 2;

  const bg = beat === 0 ? "#8bc4ec"
    : beat === 1 ? "#5c82a6"
    : beat === 2 ? "#1e2e45"
    : beat === 3 ? "#151d2e"
    : beat === 4 ? "#101b30"
    : "#030814";

  const camPos: V3 = beat === 0 ? [0, 1.85, 5.2]
    : beat === 1 ? [0, 5.6, 17.0]
    : beat === 2 ? [0, 1.75, 4.6]
    : beat === 3 ? [0, 15, 32]
    : beat === 4 ? [0, 26, 22]
    : [0, 5.5, 22];

  const camLook: V3 = beat === 0 ? [0, 1.05, 0]
    : beat === 1 ? [0, 2.8, 0]
    : beat === 2 ? [0, 1.55, -2.5]
    : beat === 3 ? [0, 4.0, 0]
    : beat === 4 ? [0, 8.0, -18]
    : [0, 0.5, 0];

  return (
    <AbsoluteFill style={{ background: bg }}>
      <ThreeCanvas width={width} height={height} shadows dpr={1}>
        <color attach="background" args={[bg]} />
        <PerspectiveCamera makeDefault position={camPos} fov={54} near={0.1} far={600} onUpdate={(c) => c.lookAt(...camLook)} />
        <ambientLight intensity={beat >= 4 ? 0.45 : 0.68} />
        <directionalLight position={[18, 28, 16]} intensity={beat >= 4 ? 1.15 : 1.4} castShadow />
        <hemisphereLight args={["#cceeff", "#48566a", 0.5]} />
        <FrameKick />

        {/* BEAT 1: BLOCKY FRED WITH BASEBALL CAP + WRISTWATCH */}
        {beat === 0 && (
          <group>
            <mesh position={[0, -0.1, 0]} receiveShadow material={flatMat(PAL.dark)}>
              <boxGeometry args={[18, 0.2, 12]} />
            </mesh>
            <mesh position={[-2.1, 0.03, 1.1]} material={flatMat(PAL.yellow)}>
              <cylinderGeometry args={[0.14, 0.14, 0.03, 12]} />
            </mesh>
            <BlockyFred pose="idle" t={t} showHead position={[-2.4, 0, 0]} rotation={[0, Math.PI, 0]} />
            <BlockyFred pose="reach" t={t} pull={0.35} showHead position={[-0.8, 0, 0]} rotation={[0, Math.PI, 0]} />
            <BlockyFred pose="brace" t={t} pull={0.8} showHead position={[0.8, 0, 0]} rotation={[0, Math.PI, 0]} />
            <BlockyFred pose="float" t={t} pull={0.9} tidalStretch={0.7} showHead position={[2.4, 0.35, 0]} rotation={[0, Math.PI, 0]} />
          </group>
        )}

        {/* BEAT 2: AMADEUS-STYLE VOLUMETRIC MUSHROOM FIREBALL + SMOKE + 320 SPARKS */}
        {beat === 1 && (
          <group>
            <mesh position={[0, -0.1, 0]} receiveShadow material={flatMat("#3d4756")}>
              <boxGeometry args={[56, 0.2, 40]} />
            </mesh>
            {/* Tiny reference blocky houses to show scale & real blast point-light contrast! */}
            <mesh position={[-11, 1.2, -3]} castShadow receiveShadow material={flatMat("#d9c7a8")}>
              <boxGeometry args={[2.6, 2.4, 2.6]} />
            </mesh>
            <mesh position={[11, 1.2, -3]} castShadow receiveShadow material={flatMat("#8fb3d1")}>
              <boxGeometry args={[2.6, 2.4, 2.6]} />
            </mesh>
            <VoxelExplosion origin={[-5.4, 0.1, 0]} k={lt * 0.9 + 0.35} scale={1.15} palette="fire" seed="vf1" />
            <VoxelExplosion origin={[5.4, 0.1, 0]} k={lt * 0.9 + 0.35} scale={1.15} palette="hawking" seed="vf2" />
          </group>
        )}

        {/* BEAT 3: GLSL TURBULENT PLASMA BLACK HOLE + 1,050 MICRO-PARTICLES + POV FRED HAND & WATCH */}
        {beat === 2 && (
          <group>
            <mesh position={[0, -0.1, 0]} receiveShadow material={flatMat("#262f3d")}>
              <boxGeometry args={[40, 0.2, 40]} />
            </mesh>
            <PovFredRig camPos={camPos} camLook={camLook} pose="reach" t={t} pull={0.45} />
            <BlackHoleFX
              position={[-2.1, 1.8, -1.9]}
              radius={0.32}
              t={t}
              tempC={250}
              hawkingStrength={1}
              diskStrength={0.45}
              lensingStrength={0.55}
              seed="sh1"
            />
            <BlackHoleFX
              position={[1.85, 1.9, -2.6]}
              radius={0.46}
              t={t}
              tempC={1644}
              hawkingStrength={0.08}
              diskStrength={1}
              lensingStrength={0.9}
              seed="sh2"
            />
          </group>
        )}

        {/* BEAT 4: READABLE CRACKING BEDROCK + 280 FINE ROCK SHARDS + 10,400 C BLUE-WHITE PLASMA */}
        {beat === 3 && (
          <group>
            <mesh position={[0, -0.1, 0]} receiveShadow material={flatMat("#262d38")}>
              <boxGeometry args={[120, 0.2, 120]} />
            </mesh>
            <BedrockFissures center={[0, 0.08, 0]} radius={26} progress={0.6 + lt * 0.2} seed="sf1" />
            <LiftingCrustSlabs center={[0, 0, 0]} t={t} liftProgress={0.55 + lt * 0.2} radius={24} count={280} seed="sl1" />
            <BlackHoleFX
              position={[0, 7.5, 0]}
              radius={1.85}
              t={t}
              tempC={10407}
              hawkingStrength={0}
              diskStrength={1}
              lensingStrength={1}
              jetStrength={0.45}
              seed="sh3"
            />
          </group>
        )}

        {/* BEAT 5: SCULPTED 3D STORM CLOUD CORRIDOR + RAZOR-THIN FORKED LIGHTNING */}
        {beat === 4 && (
          <group>
            <StormCloudDeck center={[0, 0, -28]} t={t} baseY={4} thickness={18} radius={22} underGlow={0.95} count={140} seed="sc1" />
            <BranchingLightning from={[-6, 3, -24]} to={[-3, 21, -20]} t={t} alwaysOn thickness={0.095} seed="bl1" />
            <BranchingLightning from={[7, 2, -25]} to={[8, 20, -19]} t={t} alwaysOn thickness={0.095} color="#ffd26a" seed="bl2" />
            <BlackHoleFX position={[0, 2.5, -28]} radius={2.2} t={t} tempC={903000} diskStrength={1} lensingStrength={0.9} jetStrength={0.65} seed="sh4" />
          </group>
        )}

        {/* BEAT 6: 2,400-STAR + MILKY WAY SPACE + EARTH ROCHE BREAKUP (OFFICIAL INDIA MAP) */}
        {beat === 5 && (
          <group>
            <CosmicStarfield radius={140} count={2400} seed="vs2" />
            <EarthRocheBreakup
              earthPos={[-6.2, 0, 0]}
              bhPos={[5.6, 0.4, 0]}
              earthRadius={4.2}
              bhRadius={1.35}
              t={t}
              disruption={0.42 + lt * 0.14}
            />
          </group>
        )}

        <PostFX strength={0.72} radius={0.45} threshold={0.74} />
      </ThreeCanvas>

      <div style={{
        position: "absolute",
        top: 32,
        left: "50%",
        transform: "translateX(-50%)",
        background: "rgba(6,18,40,0.78)",
        border: `2px solid ${C.cyan}66`,
        borderRadius: 14,
        padding: "10px 26px",
        fontFamily: FONT.mono,
        fontWeight: 700,
        fontSize: 21,
        color: C.text,
        letterSpacing: 2,
      }}>
        ENGINE v4.5 VFX SHOWCASE · {LABELS[beat]}
      </div>
    </AbsoluteFill>
  );
};
