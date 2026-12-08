// V009 Voice (Brandon), Crisp Voice-Ducked SFX Engine, and Quiet Steady Flattened Music Bed (no ducking pump!)
import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { isSpeaking, type LinePlacement } from "../../lib/pacing";

export type V009Cue = {
  at: number;
  file: string;
  volume: number;
  duration: number;
};

export const V009Voice: React.FC<{ lines: LinePlacement[] }> = ({ lines }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {lines.map((l) => {
        const dur = Math.max(0.2, l.end - l.start);
        return (
          <Sequence key={l.id} from={Math.round(l.start * fps)} durationInFrames={Math.ceil((dur + 0.18) * fps)} layout="none">
            <Audio src={staticFile(`voice/v009/${l.id}.mp3`)} volume={1} />
          </Sequence>
        );
      })}
    </>
  );
};

/** Master SFX attenuation (-38% per owner review so SFX stay punchy without overpowering Brandon!). */
const SFX_MASTER_GAIN = 0.62;

/** Crisp SFX cues cleanly ducked beneath Brandon's voice, blooming to balanced richness during 3.5-4.5 s silent pauses! */
export const V009Sfx: React.FC<{ cues: V009Cue[]; lines: LinePlacement[] }> = ({ cues, lines }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {cues.map((c, i) => {
        const from = Math.max(0, Math.round(c.at * fps));
        const durFrames = Math.max(6, Math.ceil(c.duration * fps));
        return (
          <Sequence key={`${c.file}_${i}`} from={from} durationInFrames={durFrames} layout="none">
            <Audio
              src={staticFile(c.file)}
              volume={(localF) => {
                const localS = localF / fps;
                const absS = c.at + localS;
                const envIn = Math.min(1, localS / 0.12);
                const envOut = Math.min(1, Math.max(0, (c.duration - localS) / 0.35));
                const duck = isSpeaking(lines)(absS) ? 0.38 : 1.0;
                return c.volume * SFX_MASTER_GAIN * envIn * envOut * duck;
              }}
            />
          </Sequence>
        );
      })}
    </>
  );
};

export const V009MusicBed: React.FC<{
  src?: string;
  volume?: number;
  fadeOutAt?: number;
}> = ({ src = "music/v005_bed_tapri_flat.mp3", volume = 0.055, fadeOutAt }) => {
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
