// Reuses exact v003 narration MP3s (zero ElevenLabs credits) + steady, quiet flattened music bed (zero pumping).
import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import type { LinePlacement } from "../../lib/pacing";

export const V007Voice: React.FC<{ lines: LinePlacement[] }> = ({ lines }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {lines.map((l) => {
        const dur = Math.max(0.2, l.end - l.start);
        return (
          <Sequence key={l.id} from={Math.round(l.start * fps)} durationInFrames={Math.ceil((dur + 0.15) * fps)} layout="none">
            <Audio src={staticFile(`voice/v003/${l.id}.mp3`)} volume={1} />
          </Sequence>
        );
      })}
    </>
  );
};

/** Steady, quiet flattened music bed with smooth crossfades (no sidechain ducking / no pumping). */
export const V007MusicBed: React.FC<{
  src?: string;
  volume?: number;
  fadeOutAt?: number;
}> = ({ src = "music/v005_bed_atom_flat.mp3", volume = 0.065, fadeOutAt }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const totalS = durationInFrames / fps;
  return (
    <Audio
      src={staticFile(src)}
      loop
      volume={(f) => {
        const sec = f / fps;
        const fadeIn = Math.min(1, sec / 1.2);
        const endRef = fadeOutAt ?? totalS;
        const fadeOut = fadeOutAt !== undefined ? Math.max(0, Math.min(1, (endRef - sec) / 1.8)) : 1;
        return volume * fadeIn * fadeOut;
      }}
    />
  );
};
