// Act 3 (3:51–5:27, 96 s): 12.00 g -> 18.00 g — Mountains slump, sky shrinks under 600 m, Fred climbs into orbit over Uranus/Neptune-mass Earth.
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../../three/AimedCamera";
import { PhysicsImpacts, usePhysics } from "../../physics/Physics";
import type { BodyDef, ImpactDef, SceneDef } from "../../physics/sim";
import { PAL, flatMat } from "../../three/Flat";
import { SkyDome } from "../../three/Props";
import { PostFX } from "../../three/PostFX";
import { FrameKick, Stars } from "../../three/SpaceKit";
import { SunRig } from "../../kit/SunRig";
import { SoundBed, blipCue, impactCue, takeoffCue, type Cue } from "../../kit/SoundBed";
import { shakeOffset } from "../../three/Impact";
import { ACTS, clamp, kSmooth, lerp, smoothstep } from "./physics";
import { V003Hud } from "./Hud";
import { FlatMountains, FlatSuperEarth, ActFade } from "./PropsV3";
import { ActVoice, isVoiceActive } from "./voice";

function buildAct3Physics(): SceneDef {
  const bodies: BodyDef[] = [];
  // Rock avalanche boulders sliding off slumping mountains at t = 6..20 s
  for (let i = 0; i < 32; i++) {
    bodies.push({
      id: `rock${i}`,
      shape: { kind: "ball", r: 3.5 + (i % 4) * 1.4 },
      pos: [-160 + (i % 8) * 46, 75 + (i % 4) * 28, -150 - (i % 3) * 35],
      vel: [(i % 3 - 1) * 8, -10, 18 + (i % 4) * 5],
      angVel: [2, 1.5, -2],
      mass: 20000,
      restitution: 0.18,
      friction: 0.7,
      spawnAt: 6 + (i % 8) * 1.3,
      life: 22,
      color: i % 3 === 0 ? PAL.white : PAL.grey,
    });
  }
  const impacts: ImpactDef[] = [
    { id: "quake1", at: 9.0, pos: [0, 0.5, -190], mass: 3e5, speed: 35, maxRadius: 24, color: PAL.grey },
    { id: "quake2", at: 14.5, pos: [-110, 0.5, -165], mass: 4e5, speed: 40, maxRadius: 26, color: PAL.grey },
    { id: "quake3", at: 19.5, pos: [120, 0.5, -175], mass: 3.5e5, speed: 38, maxRadius: 24, color: PAL.grey },
  ];
  return {
    key: "v003-act3-earth-v1",
    duration: 50,
    gravity: 95,
    ground: { top: 0, radius: 2000 },
    bodies,
    impacts,
  };
}

const ACT3_DEF = buildAct3Physics();

export const Act3EarthCrushes: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps; // 0..96 s (master 231..327 s)
  const tVideo = ACTS.act3.from + t;
  const k = kSmooth(tVideo);
  const sim = usePhysics(ACT3_DEF);

  const cues: Cue[] = useMemo(() => {
    const out: Cue[] = [];
    for (let i = 1; i <= 24; i++) {
      out.push({ src: "sfx/counter_tick.mp3", at: i * 4, vol: i % 4 === 0 ? 0.5 : 0.28, len: 0.6 });
    }
    out.push(
      impactCue(9.0, 2e8),
      impactCue(14.5, 4e8),
      impactCue(19.5, 3e8),
      takeoffCue(24.0, 1200),
      blipCue(40.0),
      { src: "sfx/earth_zoom.mp3", at: 50.0, vol: 0.75, len: 3.0 },
      blipCue(64.0)
    );
    return out;
  }, []);
  const voiceActive = useMemo(() => (s: number) => isVoiceActive(ACTS.act3.from + s), []);

  // Phase A (0..50 s): Mountains slumping (0..24 s) -> Fred climbs straight up through the razor-thin 600 m atmosphere into pitch-black space (24..50 s)
  // Phase B (50..96 s): High-orbit POV looking down at fractured, orange-hazed Earth passing Uranus (14.5 M) & Neptune (17.1 M)
  const inOrbit = t >= 50;

  // Phase A camera
  const slump = smoothstep((t - 5) / 18);
  const climb = smoothstep((t - 24) / 24);
  const altA = lerp(95, 1350, climb);
  const qShake = [
    shakeOffset(t - 9.0, 2.2, 2.2),
    shakeOffset(t - 14.5, 2.6, 2.2),
    shakeOffset(t - 19.5, 2.1, 2.0),
  ];
  const sx = qShake.reduce((a, b) => a + b[0], 0);
  const sy = qShake.reduce((a, b) => a + b[1], 0);
  const sz = qShake.reduce((a, b) => a + b[2], 0);

  // Sky turns black within a few km because the air piles into a thin layer!
  const spaceFade = smoothstep((altA - 280) / 550);
  const skyTop = spaceFade > 0.5 ? "#02040a" : "#1d3d73";
  const skyHorizon = spaceFade > 0.6 ? "#091833" : "#e5b085";

  // Phase B orbital camera pulling smoothly back from Earth
  const orbU = clamp((t - 50) / 46);
  const orbPos: [number, number, number] = [lerp(-22, -46, orbU), lerp(16, 24, orbU), lerp(92, 138, orbU)];

  const tag =
    t >= 3 && t < 24
      ? { text: "MAX MOUNTAIN HEIGHT < 800 m", sub: "EVEREST (8,849 m) SLUMPS · MEGA-QUAKES", at: 3, until: 24, tone: "danger" as const }
      : t >= 25 && t < 40
        ? { text: "AIR PILED INTO A THIN LAYER", sub: "BLACK SKY WITHIN A FEW KM", at: 25, until: 40, tone: "cyan" as const }
        : t >= 40 && t < 62
          ? { text: "EARTH MASS > URANUS (14.5 M⊕)", sub: "ESCAPE SPEED 42.6 km/s", at: 40, until: 62, tone: "pink" as const }
          : t >= 63
            ? { text: "EARTH MASS > NEPTUNE (17.1 M⊕)", sub: "ESCAPE 46.5 km/s · NO ROCKET LEAVES", at: 63, until: 96, tone: "danger" as const }
            : undefined;

  if (!sim) return <AbsoluteFill style={{ background: "#000" }} />;

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <SoundBed
        sfxGain={0.3}
        music={[
          { src: "music/v001_earth.mp3", from: 0, to: 52, vol: 0.9, fade: 2.0 },
          { src: "music/v001_space.mp3", from: 49, to: ACTS.act3.dur, vol: 1.0, fade: 2.0 },
        ]}
        altitude={(s) => (s < 24 ? 2000 : s < 50 ? 2000 + (s - 24) * 3500 : 120000)}
        speed={(s) => (s >= 24 && s < 50 ? 240 : 15)}
        space="space"
        cues={cues}
        voiceActive={voiceActive}
        musicVol={0.22}
      />
      <ActVoice actStartS={ACTS.act3.from} actDurS={ACTS.act3.dur} />

      <ThreeCanvas width={width} height={height} shadows={!inOrbit} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <FrameKick />
        {!inOrbit ? (
          <>
            <color attach="background" args={["#02040a"]} />
            <AimedCamera
              makeDefault
              fov={lerp(60, 72, climb)}
              near={0.5}
              far={40000}
              position={[sx + Math.sin(t * 0.45) * 22, altA + sy + Math.sin(t * 0.7) * 3, 140 + climb * 260 + sz]}
              look={[Math.sin(t * 0.3) * 40, lerp(110, altA * 0.88, climb), lerp(-260, -1400, climb)]}
            />
            <SkyDome top={skyTop} horizon={skyHorizon} radius={22000} />
            <hemisphereLight args={["#b6d6ff", "#5c5349", lerp(1.25, 0.55, spaceFade)]} />
            <SunRig target={[0, 40, -240]} extent={420} offset={[-180, 140, 160]} />
            {spaceFade > 0.15 && <Stars count={2400} radius={18000} size={2.2} seed="v3a3s" />}

            {/* Ground plateau */}
            <mesh position={[0, -30000, -200]} receiveShadow material={flatMat("#dfe8f1")}>
              <sphereGeometry args={[30000, 96, 48]} />
            </mesh>

            {/* Thin glowing horizon ribbon representing the crushed <600 m atmosphere hugging the ground below */}
            {climb > 0.15 && (
              <mesh position={[0, 22, -460]}>
                <boxGeometry args={[3200, 16, 26]} />
                <meshBasicMaterial color="#7fe9ff" transparent opacity={0.32 * climb} depthWrite={false} toneMapped={false} />
              </mesh>
            )}

            <FlatMountains slump={slump} />
            <PhysicsImpacts sim={sim} t={t} />
          </>
        ) : (
          <>
            <color attach="background" args={["#02050d"]} />
            <AimedCamera
              makeDefault
              fov={48}
              near={0.5}
              far={50000}
              position={orbPos}
              look={[0, 0, 0]}
            />
            <ambientLight intensity={0.42} />
            <directionalLight position={[180, 95, 110]} intensity={2.5} color="#fff2d6" />
            <directionalLight position={[-120, -40, -80]} intensity={0.6} color="#5aa6ff" />
            <Stars count={2600} radius={20000} size={2.2} seed="v3orb1" />
            <FlatSuperEarth
              position={[0, 0, 0]}
              radius={36}
              spin={(t - 50) * 0.12}
              heat={lerp(0.38, 0.72, orbU)}
              ringAmount={0}
            />
          </>
        )}
        <PostFX strength={0.32} threshold={0.86} radius={0.42} />
      </ThreeCanvas>

      <ActFade dur={ACTS.act3.dur} fin fout mid={50} />
      <V003Hud tVideo={tVideo} actT={t} phase="earth" tag={tag} />
    </AbsoluteFill>
  );
};
