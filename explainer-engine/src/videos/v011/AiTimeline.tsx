import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { ACT1_END, ACT2_START, ACT2_END, ACT3_START, ACT3_END, ACT4_START, OUTRO_T, OUTRO_LEN, VIDEO_END, UP_NEXT, TAGLINE, MUSIC_DIPS } from "./timeline";
import { Outro } from "../../brand/Outro";
import { VoiceTrack, MusicBed, DriftLight } from "./common";
import { P0Hook, P0Sfx } from "./parts/P0Hook";
import { P1Sepia, P1Sfx } from "./parts/P1Sepia";
import { P2Eliza, P2Sfx } from "./parts/P2Eliza";
import { P3Winter, P3Sfx } from "./parts/P3Winter";
import { P4Chess, P4Sfx } from "./parts/P4Chess";
import { P5Recipe, P5Sfx } from "./parts/P5Recipe";
import { P6Go, P6Sfx } from "./parts/P6Go";
import { P7Cases, P7Sfx } from "./parts/P7Cases";
import { P8Language, P8Sfx } from "./parts/P8Language";
import { P8Cases, P8CaseSfx } from "./parts/P8Cases";
import { P9Science, P9Sfx } from "./parts/P9Science";
import { P10Clever, P10Sfx } from "./parts/P10Clever";
import { P11Future, P12Awkward, P11Sfx } from "./parts/P11Future";

// Video 11: AI timeline. Colourful flat-2D explainer (kit: math/Flat). Acts are added one at a time after owner approval.
export const ACT1_SECONDS = Math.ceil(ACT1_END);

export const AiAct1: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <P0Hook />
    <P1Sepia />
    <P2Eliza />
    <P3Winter />
    <VoiceTrack until={ACT1_END} />
    <MusicBed endAt={ACT1_END} />
    <P0Sfx />
    <P1Sfx />
    <P2Sfx />
    <P3Sfx />
  </AbsoluteFill>
);

/** Act 2 preview (script §4-7), with a 2.5 s lead-in from the end of Act 1 to check the seam. */
const LEAD = 2.5;
export const ACT2_SECONDS = Math.ceil(ACT2_END - ACT2_START + LEAD);
export const AiAct2: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence from={-Math.round((ACT2_START - LEAD) * 30)} layout="none">
      <AbsoluteFill>
        <P3Winter />
        <P4Chess />
        <P5Recipe />
        <P6Go />
        <P7Cases />
      </AbsoluteFill>
      <VoiceTrack until={ACT2_END} />
      <MusicBed endAt={ACT2_END} dips={MUSIC_DIPS} />
      <P3Sfx />
      <P4Sfx />
      <P5Sfx />
      <P6Sfx />
      <P7Sfx />
    </Sequence>
  </AbsoluteFill>
);

/** Act 3 preview (script §8-10), with a 2.5 s lead-in from the end of Act 2. */
export const ACT3_SECONDS = Math.ceil(ACT3_END - ACT3_START + LEAD);
export const AiAct3: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence from={-Math.round((ACT3_START - LEAD) * 30)} layout="none">
      <AbsoluteFill>
        <P7Cases />
        <P8Language />
        <P8Cases />
        <P9Science />
        <P10Clever />
      </AbsoluteFill>
      <VoiceTrack until={ACT3_END} />
      <MusicBed endAt={ACT3_END} dips={MUSIC_DIPS} />
      <P7Sfx />
      <P8Sfx />
      <P8CaseSfx />
      <P9Sfx />
      <P10Sfx />
    </Sequence>
  </AbsoluteFill>
);

/** Act 4 preview (script §11-13 + end card + channel outro), with a 2.5 s lead-in from the end of Act 3. */
export const ACT4_SECONDS = Math.ceil(VIDEO_END - ACT4_START + LEAD);
export const AiAct4: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence from={-Math.round((ACT4_START - LEAD) * 30)} layout="none">
      <AbsoluteFill>
        <P10Clever />
        <P11Future />
        <P12Awkward />
      </AbsoluteFill>
      <VoiceTrack />
      <MusicBed endAt={OUTRO_T} dips={MUSIC_DIPS} />
      <P10Sfx />
      <P11Sfx />
      <Sequence from={Math.round(OUTRO_T * 30)} durationInFrames={Math.round(OUTRO_LEN * 30)}>
        <Outro tagline={TAGLINE} upNext={UP_NEXT} seconds={OUTRO_LEN} stingVolume={0.4} />
      </Sequence>
    </Sequence>
  </AbsoluteFill>
);

/** The whole video, start to finish (all four approved acts + the single end slide). */
export const VIDEO_SECONDS = Math.ceil(VIDEO_END);
export const AiFull: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <P0Hook /><P1Sepia /><P2Eliza /><P3Winter />
    <P4Chess /><P5Recipe /><P6Go /><P7Cases />
    <P8Language /><P8Cases /><P9Science /><P10Clever />
    <P11Future /><P12Awkward />
    {/* held beats that read as still on the full-res render (check_motion, 2026-12-11) */}
    <DriftLight windows={[[0.9, 5.4], [97.8, 101.0], [237.1, 240.6], [242.3, 245.1], [281.8, 285.0], [381.2, 386.9], [405.2, 411.0]]} pale={[[237, 246]]} />
    <VoiceTrack />
    <MusicBed endAt={OUTRO_T} dips={MUSIC_DIPS} />
    <P0Sfx /><P1Sfx /><P2Sfx /><P3Sfx /><P4Sfx /><P5Sfx /><P6Sfx /><P7Sfx />
    <P8Sfx /><P8CaseSfx /><P9Sfx /><P10Sfx /><P11Sfx />
    <Sequence from={Math.round(OUTRO_T * 30)} durationInFrames={Math.round(OUTRO_LEN * 30)}>
      <Outro tagline={TAGLINE} upNext={UP_NEXT} seconds={OUTRO_LEN} stingVolume={0.4} />
    </Sequence>
  </AbsoluteFill>
);
