import React, { createContext, useContext } from "react";
import { Audio, Sequence, useVideoConfig } from "remotion";

/** Sounds the kit plays by itself: `draw` loops under every stroke while it draws, `pop` on every Dot.
 * Set once on <MathStage sounds={...}>, so no SFX is ever hand-placed (event-driven, like the physics layer).
 * Volumes stay low: they sit under the narration. */
export type MathSounds = { draw?: string; pop?: string; drawVolume?: number; popVolume?: number };
export const MathSoundContext = createContext<MathSounds>({});

/** Plays `src` from t0 for `dur` seconds. Wrapped in foreignObject so it is valid inside the SVG stage. */
export const SfxAt: React.FC<{ src?: string; t0: number; dur: number; volume: number; loop?: boolean }> = ({ src, t0, dur, volume, loop }) => {
  const { fps } = useVideoConfig();
  if (!src || dur <= 0) return null;
  const frames = Math.max(1, Math.round(dur * fps));
  return (
    <foreignObject width={0} height={0}>
      <Sequence from={Math.round(t0 * fps)} durationInFrames={frames} layout="none">
        <Audio src={src} loop={loop} volume={(f) => volume * Math.min(1, f / 3, (frames - f) / 4)} />
      </Sequence>
    </foreignObject>
  );
};

export const useMathSounds = () => useContext(MathSoundContext);
