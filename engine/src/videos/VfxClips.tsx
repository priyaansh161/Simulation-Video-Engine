// THREE DEDICATED 5-SECOND MOTION PREVIEW CLIPS FOR ENGINE v4.5 VFX APPROVAL:
//   1. VfxClip-Explosions (5 s): Fire Mushroom Blast + Hawking Quantum Detonation from t=0 ignition -> billowing cap
//   2. VfxClip-Cracks     (5 s): Fractal Bedrock Fissures cracking outward 0->1 + 280 fine shards spiraling into 10,400 C plasma
//   3. VfxClip-Storm      (5 s): Sculpted 3D Storm Clouds building/swirling/expanding + Fred rising past forked lightning
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { VoxelExplosion } from "../three/VoxelFX";
import { BlackHoleFX } from "../three/BlackHoleFX";
import { BedrockFissures, BranchingLightning, LiftingCrustSlabs, StormCloudDeck } from "../three/CrustAndSkyFX";
import { PostFX } from "../three/PostFX";
import { FrameKick } from "../three/SpaceKit";
import { flatMat } from "../three/Flat";
import { C, FONT } from "../theme";
import type { V3 } from "../physics/sim";

export const VFX_CLIP_SECONDS = 5;

const Banner: React.FC<{ text: string }> = ({ text }) => (
  <div style={{
    position: "absolute",
    top: 28,
    left: "50%",
    transform: "translateX(-50%)",
    background: "rgba(6,18,40,0.78)",
    border: `2px solid ${C.cyan}66`,
    borderRadius: 12,
    padding: "8px 24px",
    fontFamily: FONT.mono,
    fontWeight: 700,
    fontSize: 20,
    color: C.text,
    letterSpacing: 2,
  }}>
    {text}
  </div>
);

/** CLIP 1 (5 s): Full animated Fire Mushroom Explosion + Hawking Quantum Detonation from t=0.25 s -> 5 s! */
export const VfxClipExplosions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  // Subtle camera pullback & shock shudder right at ignition (t = 0.25 s)
  const k = t - 0.25;
  const shake = k > 0 && k < 0.7 ? Math.sin(k * 55) * 0.22 * (1 - k / 0.7) : 0;
  const camPos: V3 = [shake, 5.2 + t * 0.35, 16.5 + t * 0.6];
  const camLook: V3 = [0, 2.8 + t * 0.25, 0];

  return (
    <AbsoluteFill style={{ background: "#5c82a6" }}>
      <ThreeCanvas width={width} height={height} shadows dpr={1}>
        <color attach="background" args={["#5c82a6"]} />
        <PerspectiveCamera makeDefault position={camPos} fov={54} near={0.1} far={300} onUpdate={(c) => c.lookAt(...camLook)} />
        <ambientLight intensity={0.62} />
        <directionalLight position={[18, 28, 16]} intensity={1.35} castShadow />
        <hemisphereLight args={["#cceeff", "#48566a", 0.45]} />
        <FrameKick />

        <mesh position={[0, -0.1, 0]} receiveShadow material={flatMat("#3d4756")}>
          <boxGeometry args={[60, 0.2, 44]} />
        </mesh>
        {/* Reference blocky buildings to show real dynamic blast point-light & scale */}
        <mesh position={[-11.5, 1.3, -2.5]} castShadow receiveShadow material={flatMat("#d9c7a8")}>
          <boxGeometry args={[2.8, 2.6, 2.8]} />
        </mesh>
        <mesh position={[11.5, 1.3, -2.5]} castShadow receiveShadow material={flatMat("#8fb3d1")}>
          <boxGeometry args={[2.8, 2.6, 2.8]} />
        </mesh>

        <VoxelExplosion origin={[-5.4, 0.1, 0]} k={k} life={4.4} scale={1.18} palette="fire" seed="c1f" />
        <VoxelExplosion origin={[5.4, 0.1, 0]} k={k} life={4.4} scale={1.18} palette="hawking" seed="c1h" />

        <PostFX strength={0.72} radius={0.45} threshold={0.74} />
      </ThreeCanvas>
      <Banner text="CLIP 1 · VOLUMETRIC EXPLOSIONS (FIRE BLAST & HAWKING DETONATION · 5 s)" />
    </AbsoluteFill>
  );
};

/** CLIP 2 (5 s): Fractal Bedrock Fissures cracking outward 0->1 + 280 fine shards spiraling into 10,400 C plasma! */
export const VfxClipCracks: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const u = Math.min(1, t / 4.6);
  const camPos: V3 = [Math.sin(t * 0.28) * 5, 13.5 + t * 0.9, 31 - t * 0.5];
  const camLook: V3 = [0, 3.8 + t * 0.35, 0];

  return (
    <AbsoluteFill style={{ background: "#141c2c" }}>
      <ThreeCanvas width={width} height={height} shadows dpr={1}>
        <color attach="background" args={["#141c2c"]} />
        <PerspectiveCamera makeDefault position={camPos} fov={54} near={0.1} far={400} onUpdate={(c) => c.lookAt(...camLook)} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[18, 28, 16]} intensity={1.15} castShadow />
        <hemisphereLight args={["#99ccff", "#382820", 0.45]} />
        <FrameKick />

        <mesh position={[0, -0.1, 0]} receiveShadow material={flatMat("#262d38")}>
          <boxGeometry args={[120, 0.2, 120]} />
        </mesh>

        <BedrockFissures center={[0, 0.08, 0]} radius={27} progress={u} seed="c2f" />
        <LiftingCrustSlabs center={[0, 0, 0]} t={t} liftProgress={Math.max(0, (u - 0.12) / 0.88)} radius={24} count={280} seed="c2s" />
        <BlackHoleFX
          position={[0, 6.8, 0]}
          radius={1.1 + u * 0.85}
          t={t}
          tempC={1644 + u * 9000}
          hawkingStrength={0}
          diskStrength={1}
          lensingStrength={1}
          jetStrength={0.15 + u * 0.4}
          seed="c2bh"
        />

        <PostFX strength={0.72} radius={0.45} threshold={0.74} />
      </ThreeCanvas>
      <Banner text="CLIP 2 · FRACTAL CRACKING BEDROCK + FINE SHARDS + PLASMA (5 s)" />
    </AbsoluteFill>
  );
};

/** CLIP 3 (5 s): Storm Cloud Deck swirling, expanding & building around the open eye + forked 3D lightning! */
export const VfxClipStorm: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const u = Math.min(1, t / 5.0);
  // Continuous upward ascent rising alongside and above the expanding storm cloud deck!
  const camPos: V3 = [Math.sin(t * 0.35) * 3.5, 11 + u * 18, 20 + u * 12];
  const camLook: V3 = [0, 5 + u * 4, -22];

  return (
    <AbsoluteFill style={{ background: "#0e1729" }}>
      <ThreeCanvas width={width} height={height} shadows dpr={1}>
        <color attach="background" args={["#0e1729"]} />
        <PerspectiveCamera makeDefault position={camPos} fov={56} near={0.1} far={500} onUpdate={(c) => c.lookAt(...camLook)} />
        <ambientLight intensity={0.46} />
        <directionalLight position={[14, 34, 18]} intensity={1.15} />
        <hemisphereLight args={["#7aa3d6", "#d95b26", 0.55]} />
        <FrameKick />

        {/* Storm clouds visibly expanding & churning upward around the central singularity */}
        <StormCloudDeck
          center={[0, 0, -24]}
          t={t * 2.2}
          baseY={3}
          thickness={12 + u * 12}
          radius={16 + u * 10}
          underGlow={0.6 + u * 0.4}
          count={160}
          seed="c3c"
        />

        {/* Forked razor-thin 3D lightning bolts flickering cleanly around the storm eye! */}
        <BranchingLightning from={[-7, 3, -18]} to={[-4, 24, -14]} t={t} period={1.1} offset={0.05} thickness={0.095} seed="c3l1" />
        <BranchingLightning from={[8, 2, -19]} to={[9, 23, -13]} t={t} period={1.3} offset={0.45} thickness={0.095} color="#ffd26a" seed="c3l2" />
        <BranchingLightning from={[-2, 4, -15]} to={[3, 25, -11]} t={t} period={1.5} offset={0.85} thickness={0.085} color="#7fe9ff" seed="c3l3" />

        <BlackHoleFX
          position={[0, 2.5, -24]}
          radius={1.8 + u * 0.9}
          t={t}
          tempC={903000}
          diskStrength={1}
          lensingStrength={0.9}
          jetStrength={0.45 + u * 0.35}
          seed="c3bh"
        />

        <PostFX strength={0.74} radius={0.45} threshold={0.74} />
      </ThreeCanvas>
      <Banner text="CLIP 3 · STORM CLOUDS BUILDING & SWIRLING + FORKED LIGHTNING (5 s)" />
    </AbsoluteFill>
  );
};
