// Act 0 (0:00–0:55, 55 s): Cold Open (ringed scorching super-Earth at 27.94 g) -> Smash cut to Fred on a sunny 1.00 g street + Rules.
import React, { useMemo } from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../../three/AimedCamera";
import { PovScene } from "../../pov/PovScene";
import type { SceneDef } from "../../physics/sim";
import { PostFX } from "../../three/PostFX";
import { FrameKick, Stars } from "../../three/SpaceKit";
import { SoundBed, blipCue, type Cue } from "../../kit/SoundBed";
import { Title } from "../../kit/Text";
import { C, FONT } from "../../theme";
import { PAL } from "../../three/Flat";
import { ACTS, clamp, smoothstep } from "./physics";
import { V003Hud } from "./Hud";
import { FlatNeighbor, FlatSuperEarth } from "./PropsV3";
import { ActVoice, isVoiceActive } from "./voice";

const STREET_DEF: SceneDef = {
  key: "v003-act0-street-1",
  duration: 33,
  player: { start: [0.2, 0.45, 0], heading: 0, cmds: [] },
};

const STREET_LOOKS = [
  { at: 0, yaw: 0, pitch: -0.05 },
  { at: 3.5, yaw: 0, pitch: -0.7 }, // glance down at Fred's flat shoes
  { at: 6.5, yaw: -0.75, pitch: 0.02 },
  { at: 12.0, yaw: 0.65, pitch: 0.02 },
  { at: 19.0, yaw: -0.25, pitch: 0.06 },
  { at: 27.0, yaw: 0, pitch: 0.0 },
  { at: 32.5, yaw: 0, pitch: 0.0 },
];

const ColdOpenOrbital: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const fade = interpolate(t, [0, 1.0], [0, 1], { extrapolateRight: "clamp" });
  const camX = -42 + t * 1.4;
  const camY = 18 - t * 0.25;
  const camZ = 148 - t * 1.6;

  return (
    <AbsoluteFill style={{ background: "#000", opacity: fade }}>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <FrameKick />
        <color attach="background" args={["#02050d"]} />
        <AimedCamera makeDefault fov={46} near={0.5} far={50000} position={[camX, camY, camZ]} look={[0, 0, 0]} />
        <ambientLight intensity={0.4} />
        <directionalLight position={[180, 90, 120]} intensity={2.6} color="#fff2d6" />
        <directionalLight position={[-120, -40, -90]} intensity={0.65} color="#4e9eff" />
        <Stars count={2400} radius={18000} size={2.2} seed="v3cold" />
        <FlatSuperEarth position={[0, 0, 0]} radius={36} spin={t * 0.14} heat={0.95} ringAmount={1} />
        <PostFX strength={0.35} threshold={0.85} radius={0.45} />
      </ThreeCanvas>
      <V003Hud
        tVideo={t}
        actT={t}
        phase="cold"
        tag={{ text: "SUN SURFACE GRAVITY · 27.94 g", sub: "EARTH, 7 MINUTES FROM NOW", tone: "danger", at: 2.0, until: 21.5 }}
      />
    </AbsoluteFill>
  );
};

const StreetSetup: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps; // 0..33 s (master tVideo = 22..55 s)
  const tVideo = 22 + t;
  const titleVis = t >= 0.4 && t <= 6.2;
  const titleOut = 1 - smoothstep((t - 5.2) / 1.0);

  const tag =
    t >= 11 && t < 20.5
      ? { text: "RULE 1 · +0.25 g EVERY 4 SECONDS", sub: "108 TICKS -> 27.94 g (SUN)", at: 11, until: 20.5, tone: "cyan" as const }
      : t >= 20.8 && t < 28
        ? { text: "RULE 2 · FRED IS INVINCIBLE", sub: "FIRST-PERSON POV OBSERVER", at: 20.8, until: 28, tone: "pink" as const }
        : t >= 28.4
          ? { text: "RULE 3 · REAL PHYSICS ONLY", sub: "CLOCK STARTS AT 1.00 g", at: 28.4, until: 33, tone: "cyan" as const }
          : undefined;

  return (
    <PovScene
      def={STREET_DEF}
      world="street"
      body
      sound={false}
      opts={{ looks: STREET_LOOKS }}
      overlay={(_sim, st) => (
        <>
          <V003Hud tVideo={tVideo} actT={st} phase="street" tag={tag} />
          {titleVis && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                opacity: titleOut,
                background: "rgba(4,14,32,0.38)",
                pointerEvents: "none",
              }}
            >
              <Title at={0.5} size={64}>WHAT IF EARTH&apos;S GRAVITY</Title>
              <Title at={0.9} size={78} color={C.cyanCore} tilt={-4}>MATCHED THE SUN?</Title>
              <div style={{ fontFamily: FONT.mono, fontSize: 24, color: C.textDim, letterSpacing: 4, marginTop: 8 }}>
                1.00 g → 27.94 g · +0.25 g EVERY 4 SECONDS
              </div>
            </div>
          )}
        </>
      )}
    >
      {(_sim, st) => (
        <>
          {/* Busy neighborhood flat-primitive neighbors walking calmly at 1.00 g */}
          <FlatNeighbor position={[-3.3, 0.03, -8 + Math.sin(st * 0.4) * 1.5]} yaw={0.1} shirt={PAL.red} pants={PAL.navy} k={1} t={st} seed="n1" />
          <FlatNeighbor position={[9.3, 0.03, -11 - st * 0.25]} yaw={Math.PI} shirt={PAL.yellow} pants={PAL.dark} k={1} t={st} seed="n2" />
          <FlatNeighbor position={[-3.5, 0.03, -18]} yaw={0.35} shirt={PAL.teal} pants={PAL.brown} k={1} t={st} seed="n3" />
          <FlatNeighbor position={[9.5, 0.03, -24 + Math.sin(st * 0.3) * 2]} yaw={-0.3} shirt={PAL.purple} pants={PAL.navy} k={1} t={st} seed="n4" />
          <FlatNeighbor position={[-3.4, 0.03, -29]} yaw={0.2} shirt={PAL.orange} pants={PAL.dark} k={1} t={st} seed="n5" />
        </>
      )}
    </PovScene>
  );
};

export const Act0Intro: React.FC = () => {
  const { fps } = useVideoConfig();
  const cues: Cue[] = useMemo(
    () => [
      blipCue(2.0),
      { src: "sfx/earth_zoom.mp3", at: 21.4, vol: 0.75, len: 2.0 },
      { src: "sfx/v001_pigeon.mp3", at: 23.0, vol: 0.45, len: 3.0 },
      blipCue(33.0),
      blipCue(42.8),
      blipCue(50.4),
      { src: "sfx/counter_tick.mp3", at: 54.4, vol: 0.85, len: 1.0 },
    ],
    []
  );
  const voiceActive = useMemo(() => (t: number) => isVoiceActive(ACTS.act0.from + t), []);

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <SoundBed
        sfxGain={0.3}
        music={[
          { src: "music/v001_space.mp3", from: 0, to: 22.5, vol: 1.0, fade: 1.2 },
          { src: "music/v001_earth.mp3", from: 21.8, to: 55, vol: 0.95, fade: 1.0 },
        ]}
        altitude={(t) => (t < 22 ? 120000 : 0)}
        space="space"
        cues={cues}
        voiceActive={voiceActive}
        musicVol={0.22}
      />
      <ActVoice actStartS={ACTS.act0.from} actDurS={ACTS.act0.dur} />

      <Sequence from={0} durationInFrames={22 * fps}>
        <ColdOpenOrbital />
      </Sequence>
      <Sequence from={22 * fps} durationInFrames={33 * fps}>
        <StreetSetup />
      </Sequence>
    </AbsoluteFill>
  );
};
void clamp;
