// V010 Voice (Brandon), Voice-Ducked Diegetic SFX Engine, and Dynamic Music Bed (DIRECTION_GITA §6):
import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { isSpeaking, type LinePlacement } from "../../lib/pacing";
import { VO_TRIM } from "./data";

export type V010Cue = {
  at: number;
  file: string;
  volume: number;
  duration: number;
  /** Crisp transient impact (instant 8 ms attack & lighter voice ducking so punch thumps ALWAYS land!). */
  punch?: boolean;
};

export const V010Voice: React.FC<{ lines: LinePlacement[] }> = ({ lines }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {lines.map((l) => {
        const dur = Math.max(0.2, l.end - l.start);
        return (
          <Sequence
            key={l.id}
            from={Math.round(l.start * fps)}
            durationInFrames={Math.ceil((dur + 0.18) * fps)}
            layout="none"
          >
            <Audio
              src={staticFile(`voice/v010/${l.id}.mp3`)}
              startFrom={Math.round((VO_TRIM[l.id] ?? 0) * fps)}
              volume={1}
            />
          </Sequence>
        );
      })}
    </>
  );
};

/** Calibrated SFX gain (30% quieter than Ep 09 per owner review so Brandon stays effortlessly clear!). */
// v2 re-cut (owner 2026-12-10: "music and SFX too much"): 0.44 -> 0.30, voice duck 0.30 -> 0.20.
const SFX_MASTER_GAIN = 0.30;
/** v2: every act's music bed scaled down (~0.056 -> ~0.035). */
const MUSIC_TRIM = 0.62;

export const V010Sfx: React.FC<{ cues: V010Cue[]; lines: LinePlacement[] }> = ({ cues, lines }) => {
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
                const envIn = Math.min(1, localS / (c.punch ? 0.008 : 0.08));
                const envOut = Math.min(1, Math.max(0, (c.duration - localS) / 0.35));
                const duck = isSpeaking(lines)(absS) ? (c.punch ? 0.55 : 0.20) : (c.punch ? 1.0 : 0.80);
                return c.volume * SFX_MASTER_GAIN * envIn * envOut * duck;
              }}
            />
          </Sequence>
        );
      })}
    </>
  );
};

/** Dynamic story-reactive music bed (DIRECTION_GITA §6: quiet setup, tension swells, dramatic pre-impact drops). */
export const V010MusicBed: React.FC<{
  src: string;
  volume?: number;
  fadeOutAt?: number;
  /** Optional silence drop window `[startS, endS]` right before a colossal impact (e.g. Punch #32!). */
  dropWindow?: [number, number];
}> = ({ src, volume = 0.06, fadeOutAt, dropWindow }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const totalS = durationInFrames / fps;
  return (
    <Audio
      src={staticFile(src)}
      loop
      volume={(f) => {
        const sec = f / fps;
        const fadeIn = Math.min(1, sec / 1.0);
        const endRef = fadeOutAt ?? totalS;
        const fadeOut = fadeOutAt !== undefined ? Math.max(0, Math.min(1, (endRef - sec) / 1.6)) : 1;
        let drop = 1;
        if (dropWindow) {
          const [d0, d1] = dropWindow;
          if (sec >= d0 && sec <= d1) {
            const fadeDown = Math.max(0, 1 - (sec - d0) / 0.6);
            const fadeUp = Math.max(0, (sec - (d1 - 0.4)) / 0.4);
            drop = Math.max(0.12, Math.max(fadeDown, fadeUp));
          }
        }
        return volume * MUSIC_TRIM * fadeIn * fadeOut * drop;
      }}
    />
  );
};
