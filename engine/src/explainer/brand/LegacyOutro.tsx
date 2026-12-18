// LEGACY Awkward Scale outro (before the 2026-12-12 rebrand to Mostly Unpacked).
// Kept so videos made under the old name (v006, v011, v012 until its tagline is re-voiced) re-render unchanged.
// New videos use ./Outro.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "./Background";
import { Orbits } from "./Motifs";
import { Title } from "./Text";
import { C, FONT } from "../theme";

export const OUTRO_SECONDS = 5;

/** Channel tagline for the outro (owner, 2026-12-12). Narrate it and pass it as `tagline`. */
export const TAGLINE = "Big ideas, pushed until reality gets awkward.";

/** With `tagline` + `upNext` it is the whole end slide (logo, name, tagline, Up Next) and runs `seconds` long. */
export const Outro: React.FC<{ line?: string; grain?: boolean; stingVolume?: number; tagline?: string; upNext?: string; seconds?: number }> = ({ line = "New videos every week", grain = false, stingVolume = 0.8, tagline, upNext, seconds = OUTRO_SECONDS }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const logoIn = interpolate(t, [0, 0.6], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) });
  const fadeIn = interpolate(t, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(t, [seconds - 0.6, seconds], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: fadeIn * fadeOut }}>
      <Audio src={staticFile("sfx/outro_sting.mp3")} volume={stingVolume} />
      <Background drift={0.15} bloomX={0.5} bloomY={0.45} grain={grain} />
      <Orbits cx={width / 2} cy={height * (tagline ? 0.3 : 0.42)} r={260 * logoIn} speed={1.4} />
      <Img src={staticFile("brand/logo_circle_transparent_800.png")}
        style={{ position: "absolute", left: width / 2 - 110 * logoIn, top: height * (tagline ? 0.3 : 0.42) - 110 * logoIn, width: 220 * logoIn, height: 220 * logoIn }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: height * (tagline ? 0.5 : 0.68), display: "flex", justifyContent: "center", gap: 28, alignItems: "baseline" }}>
        <Title at={0.35} size={92}>AWKWARD</Title>
        <Title at={0.6} size={92} color={C.cyanCore} tilt={-7}>SCALE</Title>
      </div>
      {tagline ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: height * 0.655, textAlign: "center", fontFamily: FONT.body, fontWeight: 700, fontSize: 40, color: C.text,
            opacity: interpolate(t, [0.9, 1.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>{tagline}</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: height * 0.745, textAlign: "center", fontFamily: FONT.body, fontWeight: 700, fontSize: 28, letterSpacing: 6, color: "#FFD23F",
            opacity: interpolate(t, [1.8, 2.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>UP NEXT</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: height * 0.785, textAlign: "center", fontFamily: FONT.body, fontWeight: 800, fontSize: 50, color: C.cyanCore,
            opacity: interpolate(t, [2.1, 2.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>{upNext}</div>
        </>
      ) : (
        <div style={{ position: "absolute", left: 0, right: 0, top: height * 0.82, textAlign: "center", fontFamily: FONT.body, fontWeight: 600,
          fontSize: 30, letterSpacing: 4, color: C.textDim, opacity: interpolate(t, [1.1, 1.6], [0, 0.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          {line.toUpperCase()}
        </div>
      )}
    </AbsoluteFill>
  );
};
