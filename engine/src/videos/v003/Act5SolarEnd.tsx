// Act 5 (7:03–8:30, 87 s):
//   0–64 s (7:03–8:07): 24.00 g -> 28.00 g — Inner Solar System zoom-out, Venus/Mars orbit wobble, Sun mass check, Tick 108 = Sun gravity (27.94 g)!
//  64–75 s (8:07–8:18): Quiet orbital hold on ringed furnace Earth
//  75–82 s (8:18–8:25): Quiet smash callback to Fred's calm 1.00 g street + bobbing pigeon
//  82–87 s (8:25–8:30): Mandatory 5-second Awkward Scale Outro (<Outro />)
import React, { useMemo } from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../../three/AimedCamera";
import { PovScene } from "../../pov/PovScene";
import type { SceneDef } from "../../physics/sim";
import { FlatPigeon, PAL, flatMat } from "../../three/Flat";
import { PostFX } from "../../three/PostFX";
import { FrameKick, Star, Stars } from "../../three/SpaceKit";
import { Outro, OUTRO_SECONDS } from "../../kit/Outro";
import { SoundBed, blipCue, boomCue, type Cue } from "../../kit/SoundBed";
import { ACTS, clamp, kSmooth, lerp, smoothstep } from "./physics";
import { V003Hud } from "./Hud";
import { FlatNeighbor, FlatSuperEarth, OrbitRing, ActFade } from "./PropsV3";
import { ActVoice, isVoiceActive } from "./voice";

const CALLBACK_DEF: SceneDef = {
  key: "v003-act5-callback-1",
  duration: 7,
  player: { start: [0.2, 0.45, 0], heading: 0, cmds: [] },
};

const CALLBACK_LOOKS = [
  { at: 0, yaw: 0, pitch: -0.35 },
  { at: 3.5, yaw: 0.15, pitch: -0.05 },
  { at: 7.0, yaw: 0.0, pitch: 0.0 },
];

const SolarAndFinale: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps; // 0..75 s (master 423..498 s)
  const tVideo = ACTS.act5.from + t;
  const k = kSmooth(tVideo);

  // Inner Solar System (0..63 s) -> close hero hold on ringed super-Earth (63..75 s)
  const panSun = smoothstep((t - 28) / 8) * (1 - smoothstep((t - 42) / 6));
  const closeHero = smoothstep((t - 58) / 7);

  // Orbital angles
  const angMerc = 0.6 + t * 0.24;
  const angVenus = 1.9 + t * 0.14;
  const angEarth = 1.2 + t * 0.095;
  const angMars = 0.55 + t * 0.06;

  // Visible orbital wobble on Venus & Mars from 25-28x heavier Earth
  const wobble = smoothstep(t / 40);
  const rVenus = 110 + Math.sin(t * 2.1) * 9 * wobble;
  const rMars = 230 + Math.cos(t * 1.7) * 14 * wobble;
  const rEarth = 165;

  const ex = Math.cos(angEarth) * rEarth;
  const ez = Math.sin(angEarth) * rEarth;

  // Camera: high angled inner Solar System overview -> glance at huge Sun -> zoom into glowing ringed super-Earth for Tick 108 & quiet hold
  const overviewPos: [number, number, number] = [lerp(40, -25, panSun), lerp(210, 85, panSun), lerp(310, 155, panSun)];
  const overviewLook: [number, number, number] = [lerp(ex * 0.3, 0, panSun), 0, lerp(ez * 0.3, 0, panSun)];

  const heroPos: [number, number, number] = [ex - 24, 16, ez + 58];
  const camPos: [number, number, number] = [
    lerp(overviewPos[0], heroPos[0], closeHero),
    lerp(overviewPos[1], heroPos[1], closeHero),
    lerp(overviewPos[2], heroPos[2], closeHero),
  ];
  const camLook: [number, number, number] = [
    lerp(overviewLook[0], ex, closeHero),
    lerp(overviewLook[1], 0, closeHero),
    lerp(overviewLook[2], ez, closeHero),
  ];

  const tag =
    t >= 3 && t < 27
      ? { text: "VENUS & MARS PULLED ×25–27 HARDER", sub: "INNER SOLAR SYSTEM DESTABILIZING", at: 3, until: 27, tone: "pink" as const }
      : t >= 28 && t < 44
        ? { text: "EARTH = 0.0084% OF SUN MASS", sub: "THE SUN BARELY FLINCHES", at: 28, until: 44, tone: "cyan" as const }
        : t >= 45 && t < 64
          ? { text: "TICK 108 · SUN SURFACE GRAVITY!", sub: "27.94 g · 274 m/s² · ESCAPE 59.2 km/s", at: 45, until: 64, tone: "danger" as const }
          : undefined;

  const topBanner =
    t >= 45 && t < 64
      ? { text: "TICK 108 · SUN GRAVITY REACHED!", tone: "danger" as const }
      : undefined;

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <FrameKick />
        <color attach="background" args={["#02050d"]} />
        <AimedCamera makeDefault fov={48} near={0.5} far={60000} position={camPos} look={camLook} />
        <ambientLight intensity={0.45} />
        <pointLight position={[0, 0, 0]} intensity={3.2} distance={1500} decay={0.3} color="#fff2cc" />
        <Stars count={3000} radius={26000} size={2.2} seed="v3a5" />

        {/* Glowing flat Sun at center */}
        <Star position={[0, 0, 0]} radius={32} color="#ffd86b" />

        {/* Glowing planetary orbital tracks (Venus & Mars tracks shift pink/coral as wobble increases) */}
        <OrbitRing radius={68} color="#9aa7b4" opacity={0.28} thickness={0.005} />
        <OrbitRing radius={110} color={wobble > 0.3 ? "#f3a4d8" : "#ffd9b0"} opacity={0.45} thickness={0.006} rot={[Math.PI / 2 + 0.06 * wobble, 0, 0.04 * Math.sin(t)]} />
        <OrbitRing radius={rEarth} color="#7fe9ff" opacity={0.55} thickness={0.007} />
        <OrbitRing radius={230} color={wobble > 0.3 ? "#ff5a6e" : "#e07a5f"} opacity={0.45} thickness={0.005} rot={[Math.PI / 2 - 0.05 * wobble, 0, -0.04 * Math.cos(t)]} />

        {/* Mercury */}
        <mesh position={[Math.cos(angMerc) * 68, 0, Math.sin(angMerc) * 68]} material={flatMat(PAL.grey)}>
          <icosahedronGeometry args={[3.4, 1]} />
        </mesh>

        {/* Venus */}
        <mesh position={[Math.cos(angVenus) * rVenus, Math.sin(t * 1.5) * 4 * wobble, Math.sin(angVenus) * rVenus]} material={flatMat("#e8c37d")}>
          <icosahedronGeometry args={[6.2, 1]} />
        </mesh>

        {/* Ringed Super-Earth at 24–28 g */}
        <FlatSuperEarth position={[ex, 0, ez]} radius={12} spin={t * 0.25} heat={0.98} ringAmount={1} />

        {/* Mars */}
        <mesh position={[Math.cos(angMars) * rMars, Math.cos(t * 1.3) * 5 * wobble, Math.sin(angMars) * rMars]} material={flatMat("#d96443")}>
          <icosahedronGeometry args={[5.0, 1]} />
        </mesh>

        <PostFX strength={0.38} threshold={0.82} radius={0.46} />
      </ThreeCanvas>

      <ActFade dur={ACTS.act5.dur} fin />
      <V003Hud tVideo={tVideo} actT={t} phase="solar" tag={tag} topBanner={topBanner} />
    </AbsoluteFill>
  );
};

const StreetCallback: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps; // 0..7 s (master 498..505 s)
  const tVideo = 498 + t;

  return (
    <PovScene
      def={CALLBACK_DEF}
      world="street"
      body
      sound={false}
      opts={{ looks: CALLBACK_LOOKS }}
      overlay={(_sim, st) => (
        <V003Hud
          tVideo={tVideo}
          actT={st}
          phase="callback"
          tag={{ text: "1.00 g · 9.81 m/s²", sub: "BACK TO TUESDAY MORNING", at: 0.4, until: 6.8, tone: "cyan" }}
        />
      )}
    >
      {(_sim, st) => (
        <>
          <FlatPigeon position={[0.9 - st * 0.12, 0.06, -3.5]} headTilt={Math.sin(st * 5) * 0.25} rotY={-0.6} />
          <FlatNeighbor position={[-3.3, 0.03, -9]} yaw={0.1} shirt={PAL.red} pants={PAL.navy} k={1} t={st} seed="cb1" />
          <FlatNeighbor position={[9.3, 0.03, -15]} yaw={Math.PI} shirt={PAL.teal} pants={PAL.dark} k={1} t={st} seed="cb2" />
        </>
      )}
    </PovScene>
  );
};

export const Act5SolarEnd: React.FC = () => {
  const { fps } = useVideoConfig();
  const cues: Cue[] = useMemo(() => {
    const out: Cue[] = [];
    // Remaining 4-second ticks up to Tick 108 (t = 64 s)
    for (let i = 1; i <= 16; i++) {
      out.push({ src: "sfx/counter_tick.mp3", at: i * 4, vol: i === 16 ? 0.9 : 0.35, len: 0.7 });
    }
    out.push(
      blipCue(3),
      blipCue(28),
      boomCue(63.0), // Sun surface gravity reached!
      { src: "sfx/earth_zoom.mp3", at: 74.4, vol: 0.65, len: 1.5 },
      { src: "sfx/v001_pigeon.mp3", at: 75.5, vol: 0.5, len: 2.5 }
    );
    return out;
  }, []);
  const voiceActive = useMemo(() => (s: number) => isVoiceActive(ACTS.act5.from + s), []);

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <SoundBed
        sfxGain={0.3}
        music={[
          { src: "music/v001_space.mp3", from: 0, to: 75.5, vol: 0.95, fade: 1.5 },
          { src: "music/v001_earth.mp3", from: 75.0, to: 83.0, vol: 0.85, fade: 0.8 },
        ]}
        altitude={(s) => (s < 75 ? 300000 : 0)}
        space="space"
        cues={cues}
        voiceActive={voiceActive}
        musicVol={0.22}
      />
      <ActVoice actStartS={ACTS.act5.from} actDurS={ACTS.act5.dur} />

      <Sequence from={0} durationInFrames={75 * fps}>
        <SolarAndFinale />
      </Sequence>
      <Sequence from={75 * fps} durationInFrames={7 * fps}>
        <StreetCallback />
      </Sequence>
      <Sequence from={82 * fps} durationInFrames={OUTRO_SECONDS * fps}>
        <Outro />
      </Sequence>
    </AbsoluteFill>
  );
};
void clamp;
void kSmooth;
