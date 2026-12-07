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
  const { fps, durationInFrames } = useVideoConfig();
  const endF = endAt === undefined ? durationInFrames : Math.round(endAt * fps);
  // The 180 s track fades out on its own from ~170 s, so never loop it: start a fresh copy every STEP s and
  // crossfade over the 8 s overlap. Level stays steady (owner: quiet, even music, no pumping).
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
              const fin = Math.min(1, f / (k === 0 ? 45 : 8 * fps));
              const fout = Math.min(1, (LEN * fps - f) / (8 * fps));
              const end = Math.min(1, (endF - from - f) / (2 * fps));
              return volume * Math.max(0, Math.min(fin, fout, end));
            }} />
          </Sequence>
        );
      })}
    </>
  );
};

/** Keeps held beats alive (motion check: no fully still stretch over 2 s): a very slow sway of the whole stage. */
export const Drift: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const t = useT();
  const k = 1 + 0.012 * Math.sin((2 * Math.PI * t) / 14);
  const dx = 7 * Math.sin((2 * Math.PI * t) / 23), dy = 5 * Math.sin((2 * Math.PI * t) / 19 + 1);
  return <g transform={`translate(${960 + dx} ${520 + dy}) scale(${k}) translate(-960 -520)`}>{children}</g>;
};

/** Faint digits of pi floating up behind everything (ambient motion on the black stage). */
export const DigitDust: React.FC<{ digits: string; n?: number }> = ({ digits, n = 120 }) => {
  const t = useT();
  return (
    <g fontFamily='"Cascadia Mono", Consolas, monospace' fill="#FFFFFF">
      {Array.from({ length: n }, (_, i) => {
        const r1 = ((i * 7919) % 1000) / 1000, r2 = ((i * 104729) % 1000) / 1000, r3 = ((i * 1299709) % 1000) / 1000;
        const speed = 10 + 18 * r2;
        const y = 920 - ((r3 * 760 + t * speed) % 760);
        const x = 40 + r1 * 1840 + 14 * Math.sin(t * 0.4 + i);
        const edge = Math.min(1, (920 - y) / 80, (y - 160) / 80);
        return <text key={i} x={x} y={y} fontSize={18 + 10 * r2} opacity={Math.max(0, edge) * (0.08 + 0.09 * r1)}>{digits[i % digits.length]}</text>;
      })}
    </g>
  );
};
