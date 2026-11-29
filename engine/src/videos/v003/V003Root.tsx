// Standalone Remotion Root for awkward-scale-03 (zero edits to engine/src/Root.tsx or any shared engine file).
import React from "react";
import { AbsoluteFill, Composition, Sequence } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { PostFX } from "../../three/PostFX";
import { FrameKick, Stars } from "../../three/SpaceKit";
import { C, FONT, glow } from "../../theme";
import { ACTS, TOTAL_S } from "./physics";
import { Act0Intro } from "./Act0Intro";
import { Act1Street } from "./Act1Street";
import { Act1World } from "./Act1World";
import { Act2OceanCity } from "./Act2OceanCity";
import { Act3EarthCrushes } from "./Act3EarthCrushes";
import { Act4MoonFalls } from "./Act4MoonFalls";
import { Act5SolarEnd } from "./Act5SolarEnd";
import { FlatSuperEarth } from "./PropsV3";

const FPS = 30;
const W = 1920;
const H = 1080;

const V003Complete: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence from={ACTS.act0.from * FPS} durationInFrames={ACTS.act0.dur * FPS}><Act0Intro /></Sequence>
    <Sequence from={ACTS.act1.from * FPS} durationInFrames={ACTS.act1.dur * FPS}><Act1Street /></Sequence>
    <Sequence from={ACTS.act2.from * FPS} durationInFrames={ACTS.act2.dur * FPS}><Act2OceanCity /></Sequence>
    <Sequence from={ACTS.act3.from * FPS} durationInFrames={ACTS.act3.dur * FPS}><Act3EarthCrushes /></Sequence>
    <Sequence from={ACTS.act4.from * FPS} durationInFrames={ACTS.act4.dur * FPS}><Act4MoonFalls /></Sequence>
    <Sequence from={ACTS.act5.from * FPS} durationInFrames={ACTS.act5.dur * FPS}><Act5SolarEnd /></Sequence>
  </AbsoluteFill>
);

/** 1280x720 YouTube thumbnail frame: dramatic glowing ringed super-Earth + bold 28g SUN GRAVITY visual. */
const V003Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#02050d" }}>
    <ThreeCanvas width={1280} height={720} gl={{ antialias: true, preserveDrawingBuffer: true }}>
      <FrameKick />
      <color attach="background" args={["#030816"]} />
      <PerspectiveCamera makeDefault fov={44} near={0.5} far={40000} position={[-38, 16, 118]} onUpdate={(c) => c.lookAt(-12, 0, 0)} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[180, 90, 120]} intensity={2.8} color="#fff2d6" />
      <directionalLight position={[-120, -40, -90]} intensity={0.75} color="#4e9eff" />
      <Stars count={2400} radius={16000} size={2.2} seed="v3thumb" />
      <FlatSuperEarth position={[18, -2, 0]} radius={34} spin={0.8} heat={0.96} ringAmount={1} />
      <PostFX strength={0.42} threshold={0.82} radius={0.46} />
    </ThreeCanvas>
    <div style={{ position: "absolute", left: 56, top: 68, display: "flex", flexDirection: "column", gap: 14, maxWidth: 620 }}>
      <div
        style={{
          alignSelf: "flex-start",
          background: C.danger,
          color: "#fff",
          fontFamily: FONT.title,
          fontSize: 36,
          letterSpacing: 3,
          padding: "8px 24px",
          borderRadius: 999,
          boxShadow: glow(C.danger, 0.8),
        }}
      >
        +0.25 g EVERY 4 SEC
      </div>
      <div
        style={{
          fontFamily: FONT.title,
          fontWeight: 900,
          fontSize: 108,
          lineHeight: 0.94,
          color: C.text,
          textShadow: `${glow(C.cyan, 0.8)}, 0 8px 0 rgba(5,16,40,0.85)`,
        }}
      >
        1g → 28g
      </div>
      <div
        style={{
          fontFamily: FONT.title,
          fontWeight: 900,
          fontSize: 66,
          lineHeight: 1.0,
          marginTop: 16,
          color: C.cyanCore,
          transform: "rotate(-4deg)",
          transformOrigin: "left center",
          textShadow: `${glow(C.cyan, 0.9)}, 0 6px 0 rgba(5,16,40,0.85)`,
        }}
      >
        SUN&apos;S GRAVITY
      </div>
      <div
        style={{
          fontFamily: FONT.mono,
          fontWeight: 700,
          fontSize: 28,
          color: "#ffd9b0",
          letterSpacing: 2,
          marginTop: 8,
          textShadow: "0 3px 10px rgba(0,0,0,0.9)",
        }}
      >
        EARTH CRUSHED · MOON SHATTERED
      </div>
    </div>
  </AbsoluteFill>
);

export const V003Root: React.FC = () => (
  <>
    <Composition id="V003-Act0" component={Act0Intro} durationInFrames={ACTS.act0.dur * FPS} fps={FPS} width={W} height={H} />
    <Composition id="V003-Act1" component={Act1Street} durationInFrames={ACTS.act1.dur * FPS} fps={FPS} width={W} height={H} />
    <Composition id="V4-Act1" component={Act1World} durationInFrames={ACTS.act1.dur * FPS} fps={FPS} width={W} height={H} />
    <Composition id="V003-Act2" component={Act2OceanCity} durationInFrames={ACTS.act2.dur * FPS} fps={FPS} width={W} height={H} />
    <Composition id="V003-Act3" component={Act3EarthCrushes} durationInFrames={ACTS.act3.dur * FPS} fps={FPS} width={W} height={H} />
    <Composition id="V003-Act4" component={Act4MoonFalls} durationInFrames={ACTS.act4.dur * FPS} fps={FPS} width={W} height={H} />
    <Composition id="V003-Act5" component={Act5SolarEnd} durationInFrames={ACTS.act5.dur * FPS} fps={FPS} width={W} height={H} />
    <Composition id="V003-Complete" component={V003Complete} durationInFrames={TOTAL_S * FPS} fps={FPS} width={W} height={H} />
    <Composition id="V003-Thumb" component={V003Thumbnail} durationInFrames={1} fps={FPS} width={1280} height={720} />
  </>
);
