// Always-on sound bed (engine v2). Fixes video 001's silent pockets and thin SFX.
//  - Music: tracks per act that crossfade; never stops. Ducks under narration via `duck`.
//  - Wind: rises with altitude/speed (two loops blended). Space/moon ambience fades in above the atmosphere.
//  - Cues: whooshes at take-off, booms, impacts scaled to energy, HUD blips.
import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";

export type MusicTrack = { src: string; from: number; to: number; vol?: number; fade?: number }; // seconds on this timeline
export type Cue = { src: string; at: number; vol?: number; rate?: number; len?: number };
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/** Impact sound + volume for a landing of `energyJ` joules (kinetic energy). Louder with log10(energy). */
export function impactCue(at: number, energyJ: number): Cue {
  const l = Math.log10(Math.max(1, energyJ));
  const src = l < 4.3 ? "sfx/v001_land_small.mp3" : l < 6.5 ? "sfx/v001_land_medium.mp3" : "sfx/v001_land_huge.mp3";
  return { src, at, vol: clamp(0.35 + (l - 3) * 0.12, 0.35, 1) };
}
/** Take-off whoosh, a little louder and lower-pitched for bigger jumps. */
export const takeoffCue = (at: number, heightM: number): Cue => ({ src: heightM > 80 ? "sfx/v001_jump_big.mp3" : "sfx/v001_jump_small.mp3", at, vol: clamp(0.45 + Math.log10(Math.max(1, heightM)) * 0.15, 0.45, 0.9) });
export const boomCue = (at: number): Cue => ({ src: "sfx/sonic_boom.mp3", at, vol: 1 });
export const blipCue = (at: number): Cue => ({ src: "sfx/hud_blip.mp3", at, vol: 0.35 });

export const SoundBed: React.FC<{
  music: MusicTrack[];
  altitude?: (t: number) => number;  // metres above the ground at time t (drives wind + ambience)
  speed?: (t: number) => number;     // m/s
  atmosphereTop?: number;            // metres; wind fades out toward this and space ambience fades in (default 100 km)
  space?: "space" | "moon" | "none"; // ambience loop used above the atmosphere / on the Moon
  cues?: Cue[];
  voiceActive?: (t: number) => boolean; // true while narration is speaking (music ducks)
  musicVol?: number;
  sfxGain?: number; // scales wind/ambience/cues and ducks them under narration (1 = legacy behaviour)
}> = ({ music, altitude = () => 0, speed = () => 0, atmosphereTop = 100000, space = "space", cues = [], voiceActive, musicVol = 0.2, sfxGain = 1 }) => {
  const { fps } = useVideoConfig();
  const T = (f: number) => f / fps;
  const duck = (t: number) => (voiceActive && voiceActive(t) ? 0.55 : 1);
  const sg = (t: number) => (sfxGain === 1 ? 1 : sfxGain * (voiceActive && voiceActive(t) ? 0.4 : 1));
  const windVol = (t: number) => { const a = altitude(t), v = speed(t); const air = 1 - clamp((a - atmosphereTop * 0.3) / (atmosphereTop * 0.7)); return clamp(0.05 + Math.min(0.55, v / 400), 0, 0.6) * air + 0.03 * air; };
  const hiWind = (t: number) => { const a = altitude(t); const air = 1 - clamp((a - atmosphereTop * 0.5) / (atmosphereTop * 0.5)); return clamp((a - 300) / 4000, 0, 1) * 0.5 * air; };
  const amb = (t: number) => clamp((altitude(t) - atmosphereTop * 0.4) / (atmosphereTop * 0.6), space === "moon" ? 1 : 0, 1) * 0.6;
  return (
    <>
      {music.map((m, i) => {
        const d = m.to - m.from, fade = m.fade ?? 2;
        return (
          <Sequence key={i} from={Math.round(m.from * fps)} durationInFrames={Math.round(d * fps)}>
            <Audio src={staticFile(m.src)} loop volume={(f) => { const t = T(f); return clamp(Math.min(t / fade, (d - t) / fade)) * (m.vol ?? 1) * musicVol * duck(m.from + t); }} />
          </Sequence>
        );
      })}
      <Audio src={staticFile("sfx/wind_rush.mp3")} loop volume={(f) => windVol(T(f)) * sg(T(f))} />
      <Audio src={staticFile("sfx/v001_wind_high.mp3")} loop volume={(f) => hiWind(T(f)) * sg(T(f))} />
      {space !== "none" && <Audio src={staticFile(space === "moon" ? "sfx/moon_ambience.mp3" : "sfx/space_ambience.mp3")} loop volume={(f) => amb(T(f)) * sg(T(f))} />}
      {cues.map((c, i) => (
        <Sequence key={i} from={Math.round(c.at * fps)} durationInFrames={Math.round((c.len ?? 6) * fps)} layout="none">
          <Audio src={staticFile(c.src)} volume={(f) => (c.vol ?? 1) * sg(c.at + T(f))} playbackRate={c.rate ?? 1} />
        </Sequence>
      ))}
    </>
  );
};
