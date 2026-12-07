import React from "react";
import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01 } from "../../math";
import { vt } from "./timeline";

export const useT = () => useCurrentFrame() / useVideoConfig().fps;

/** Group visible during [t0, t1] with soft fades (no hard cuts on the black stage). */
export const Window: React.FC<{ t0: number; t1: number; fade?: number; children: React.ReactNode }> = ({ t0, t1, fade = 0.5, children }) => {
  const t = useT();
  if (t < t0 - 0.01 || t > t1 + 0.01) return null;
  const o = Math.min(clamp01((t - t0) / fade), clamp01((t1 - t) / fade));
  return <g opacity={t0 <= 0.01 ? clamp01((t1 - t) / fade) : o}>{children}</g>;
};

/** All narration lines at their timeline positions. */
export const VoiceTrack: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      {vt.lines.map((l) => (
        <Sequence key={l.id} from={Math.round(l.start * fps)} durationInFrames={Math.ceil((l.dur + 0.2) * fps)}>
          <Audio src={staticFile(`voice/v006/${l.id}.mp3`)} />
        </Sequence>
      ))}
    </>
  );
};

/** Quiet steady music bed (owner: soft electronic, ~-36 LUFS, never ducked). Loudness is finalised at assembly. */
export const MusicBed: React.FC<{ volume?: number; endAt?: number }> = ({ volume = 0.1, endAt }) => {
  const { fps } = useVideoConfig();
  const endF = endAt === undefined ? Infinity : endAt * fps;
  return <Audio src={staticFile("music/v006_bed_a.mp3")} loop volume={(f) => volume * Math.max(0, Math.min(1, f / 45, (endF - f) / (2 * fps)))} />;
};
