import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { vt } from "./timeline";

/** All narration lines at their timeline positions (only lines that start before `until`). */
export const VoiceTrack: React.FC<{ until?: number }> = ({ until = Infinity }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {vt.lines.filter((l) => l.start < until).map((l) => (
        <Sequence key={l.id} from={Math.round(l.start * fps)} durationInFrames={Math.ceil((l.dur + 0.2) * fps)} layout="none">
          <Audio src={staticFile(`voice/v011/${l.id}.mp3`)} />
        </Sequence>
      ))}
    </>
  );
};

/** Quiet steady music bed (placeholder: the Pi bed). Crossfades fresh copies so the 180 s track never fades out mid-video. */
export const MusicBed: React.FC<{ volume?: number; endAt: number; startAt?: number; dips?: [number, number][] }> = ({ volume = 0.09, endAt, startAt = 0, dips = [] }) => {
  const { fps } = useVideoConfig();
  const endF = Math.round(endAt * fps);
  const STEP = 160, LEN = 168;
  const n = Math.ceil(endF / (STEP * fps));
  return (
    <>
      {Array.from({ length: n }, (_, k) => {
        const from = k * STEP * fps;
        const len = Math.min(LEN * fps, endF - from);
        return (
          <Sequence key={k} from={from} durationInFrames={len} layout="none">
            <Audio src={staticFile("music/v006_bed_a.mp3")} volume={(f) => {
              const fin = Math.min(1, f / (k === 0 ? 30 : 8 * fps));
              const fout = Math.min(1, (LEN * fps - f) / (8 * fps));
              const end = Math.min(1, (endF - from - f) / (1.5 * fps));
              const ts = (from + f) / fps;
              const dip = dips.reduce((m, [a, b]) => Math.min(m, ts < a - 0.6 || ts > b + 0.8 ? 1 : ts < a ? 1 - (ts - (a - 0.6)) / 0.6 * 0.88 : ts > b ? 0.12 + ((ts - b) / 0.8) * 0.88 : 0.12), 1);
              const st = Math.min(1, Math.max(0, (ts - startAt) / 1));
              return volume * dip * st * Math.max(0, Math.min(fin, fout, end));
            }} />
          </Sequence>
        );
      })}
    </>
  );
};
