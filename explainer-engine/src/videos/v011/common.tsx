import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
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
  const STEP = 112, LEN = 120; // v011_bed is 120 s; copies overlap by 8 s
  const n = Math.ceil(endF / (STEP * fps));
  return (
    <>
      {Array.from({ length: n }, (_, k) => {
        const from = k * STEP * fps;
        const len = Math.min(LEN * fps, endF - from);
        return (
          <Sequence key={k} from={from} durationInFrames={len} layout="none">
            <Audio src={staticFile("music/v011_bed.mp3")} volume={(f) => {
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

/** A soft light pool that drifts across the frame during held beats, so a hold never reads as a
 *  frozen player (check_motion on the full-res render). Windows are in seconds on the video clock. */
export const DriftLight: React.FC<{ windows: [number, number][]; pale?: [number, number][] }> = ({ windows, pale = [] }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const w = windows.find(([a, b]) => t >= a && t <= b);
  if (!w) return null;
  const [a, b] = w;
  const dark = pale.some(([p0, p1]) => a >= p0 && b <= p1);
  const p = (t - a) / (b - a);
  const env = Math.min(1, (t - a) / 0.6, (b - t) / 0.6);
  const x = -300 + p * 2500, y = 380 + 160 * Math.sin(p * Math.PI);
  return (
    // on pale scenes a light pool is invisible, so it drifts as a soft warm shade instead
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: dark ? "multiply" : "screen", opacity: (dark ? 0.22 : 0.16) * Math.max(0, env),
      background: `radial-gradient(circle 620px at ${x}px ${y}px, ${dark ? "rgba(150,110,70,1), rgba(150,110,70,0)" : "rgba(255,240,210,1), rgba(255,240,210,0)"} 70%)` }} />
  );
};
