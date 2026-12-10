// The Awkward Scale outro: the channel's signature ending, used at the end of EVERY video.
// Logo + orbiting rings + "AWKWARD" straight / "SCALE" tilted, with the sound sting.
// Length: OUTRO_SECONDS. Place it in a <Sequence> at the end of a video.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "./Background";
import { Orbits } from "./Motifs";
import { Title } from "./Text";
import { C, FONT } from "../theme";

export const OUTRO_SECONDS = 5;

export const Outro: React.FC<{ line?: string; grain?: boolean; stingVolume?: number }> = ({ line = "New videos every week", grain = false, stingVolume = 0.8 }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const logoIn = interpolate(t, [0, 0.6], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) });
  const fadeIn = interpolate(t, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(t, [OUTRO_SECONDS - 0.6, OUTRO_SECONDS], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: fadeIn * fadeOut }}>
      <Audio src={staticFile("sfx/outro_sting.mp3")} volume={stingVolume} />
      <Background drift={0.15} bloomX={0.5} bloomY={0.45} grain={grain} />
      <Orbits cx={width / 2} cy={height * 0.42} r={260 * logoIn} speed={1.4} />
      <Img src={staticFile("brand/logo_circle_transparent_800.png")}
        style={{ position: "absolute", left: width / 2 - 110 * logoIn, top: height * 0.42 - 110 * logoIn, width: 220 * logoIn, height: 220 * logoIn }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: height * 0.68, display: "flex", justifyContent: "center", gap: 28, alignItems: "baseline" }}>
        <Title at={0.35} size={92}>AWKWARD</Title>
        <Title at={0.6} size={92} color={C.cyanCore} tilt={-7}>SCALE</Title>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: height * 0.82, textAlign: "center", fontFamily: FONT.body, fontWeight: 600,
        fontSize: 30, letterSpacing: 4, color: C.textDim, opacity: interpolate(t, [1.1, 1.6], [0, 0.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
        {line.toUpperCase()}
      </div>
    </AbsoluteFill>
  );
};
