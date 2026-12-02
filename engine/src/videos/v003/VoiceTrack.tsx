// Plays tight-paced ElevenLabs voiceover MP3 lines for Episode 03 (v003).
import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import type { LinePlacement } from "../../lib/pacing";

export const V003Voice: React.FC<{ lines: LinePlacement[] }> = ({ lines }) => {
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
