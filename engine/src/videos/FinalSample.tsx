// FINAL ENGINE TEST (not for upload): everything the engine can do in one ~36 s piece.
// Act 1: 3D city run (Remy, physics, voice-synced narration, SFX, boom, glass wave, crane reveal)
// Act 2: zoom out to Earth → India (official borders), live population count, sourced
// Act 3: the Awkward Scale outro (used at the end of every video)
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SpeedTest3D, SPEED3D_DURATION_S, T_BOOM, T_CRANE, when } from "./SpeedTest3D";
import { Background } from "../kit/Background";
import { Globe } from "../kit/Globe";
import { Title } from "../kit/Text";
import { Outro, OUTRO_SECONDS } from "../kit/Outro";
import { at, type VoiceTrack } from "../lib/voice";
import { bigNumber } from "../lib/units";
import { C, FONT, glow } from "../theme";
import demo from "../../public/voice/demo.words.json";
import ft1 from "../../public/voice/ft1.words.json";
import ft2 from "../../public/voice/ft2.words.json";
import ft3 from "../../public/voice/ft3.words.json";
import ft4 from "../../public/voice/ft4.words.json";
import ft5 from "../../public/voice/ft5.words.json";
import ft6 from "../../public/voice/ft6.words.json";
import ft7 from "../../public/voice/ft7.words.json";

const ACT2_START = SPEED3D_DURATION_S - 0.5; // overlap slightly for the transition
const DEMO_CUT = 13.8; // where "Now, zoom out..." starts inside demo.mp3
const ACT2_VOICE = ACT2_START + 0.9;
const ACT2_LEN = 8.6;
const ACT3_START = ACT2_START + ACT2_LEN;
export const FINAL_DURATION_S = ACT3_START + OUTRO_SECONDS;

/** Place a narration line so that `keyWord` is spoken exactly at `target` seconds. */
function lineAt(track: VoiceTrack, keyWord: string, target: number) {
  return Math.max(0, target - at(track, keyWord));
}

const NARRATION: { file: string; start: number }[] = [
  { file: "ft1", start: 0.4 },
  { file: "ft2", start: lineAt(ft2, "Now", 3.0) },
  { file: "ft3", start: lineAt(ft3, "Bolt", when(44.7 / 3.6)) },
  { file: "ft4", start: lineAt(ft4, "cheetah", when(110 / 3.6)) },
  { file: "ft5", start: lineAt(ft5, "train", when(300 / 3.6)) },
  { file: "ft6", start: T_BOOM + 1.1 },
  { file: "ft7", start: T_CRANE + 1.2 },
];
void ft1; void ft6; void ft7;

export const FinalSample: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <Sequence durationInFrames={Math.round(SPEED3D_DURATION_S * fps)}>
        <SpeedTest3D />
      </Sequence>
      {NARRATION.map((n) => (
        <Sequence key={n.file} from={Math.round(n.start * fps)}>
          <Audio src={staticFile(`voice/${n.file}.mp3`)} volume={1} />
        </Sequence>
      ))}
      <Sequence from={Math.round(ACT2_START * fps)} durationInFrames={Math.round((ACT2_LEN + 0.6) * fps)}>
        <EarthToIndia />
      </Sequence>
      <Sequence from={Math.round(ACT3_START * fps)}>
        <Outro />
      </Sequence>
    </AbsoluteFill>
  );
};

/** Act 2. Local time 0 = ACT2_START. */
const EarthToIndia: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const vo = ACT2_VOICE - ACT2_START; // narration offset inside this act
  const W = (w: string, n = 0) => vo + at(demo, w, n) - DEMO_CUT; // when a word is spoken (act-local)
  const fadeIn = interpolate(t, [0, 0.5], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(t, [ACT2_LEN - 0.4, ACT2_LEN + 0.2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const flash = interpolate(t, [0, 0.12, 0.6], [0, 0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // camera: starts far out in space, settles on the whole Earth, then dives to India on "India"
  const pull = interpolate(t, [0, 1.6], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const dive = interpolate(t, [W("zoom"), W("India") + 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const cam = {
    lon: interpolate(dive, [0, 1], [interpolate(t, [0, 3], [-20, 20]), 79]),
    lat: interpolate(dive, [0, 1], [18, 22]),
    zoom: interpolate(pull, [0, 1], [0.35, 0.95]) * interpolate(dive, [0, 1], [1, 2.45]),
  };
  const india = t >= W("India");
  const pulse = india ? 0.5 + 0.5 * Math.sin((t - W("India")) * 4) : 0;
  const popK = interpolate(t, [W("one"), W("people") + 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

  return (
    <AbsoluteFill style={{ opacity: fadeIn * fadeOut }}>
      <Audio src={staticFile("sfx/earth_zoom.mp3")} volume={0.8} />
      <Sequence from={Math.round(vo * fps)}>
        <Audio src={staticFile("voice/demo.mp3")} startFrom={Math.round(DEMO_CUT * fps)} />
      </Sequence>
      <Sequence from={Math.round(W("India") * fps)}><Audio src={staticFile("sfx/map_ping.mp3")} volume={0.6} /></Sequence>
      <Sequence from={Math.round(W("one") * fps)}><Audio src={staticFile("sfx/counter_tick.mp3")} volume={0.45} /></Sequence>
      <Background hue="night" drift={0.12} bloomX={0.5} bloomY={0.45} />
      <Globe {...cam} highlight={india ? { "356": C.pink } : {}} pulse={pulse} />
      {india && (
        <div style={{ position: "absolute", left: 90, bottom: 110, display: "flex", flexDirection: "column", gap: 10 }}>
          <Title at={W("India")} size={96}>INDIA</Title>
          {t >= W("one") && (
            <div style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: 84, color: C.text, textShadow: glow(C.pink, 0.8), fontVariantNumeric: "tabular-nums" }}>
              {bigNumber(1_463_865_525 * popK)} <span style={{ fontSize: 34, color: C.pinkLight, fontFamily: FONT.title, letterSpacing: 3 }}>PEOPLE</span>
            </div>
          )}
          {t >= W("people") && <div style={{ fontFamily: FONT.body, fontSize: 22, color: C.textDim, opacity: 0.8 }}>Source: World Bank, population 2025 (SP.POP.TOTL) · Map: official boundaries of India</div>}
        </div>
      )}
      <AbsoluteFill style={{ background: "#dff8ff", opacity: flash }} />
    </AbsoluteFill>
  );
};
