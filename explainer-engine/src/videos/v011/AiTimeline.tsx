import React from "react";
import { AbsoluteFill } from "remotion";
import { ACT1_END } from "./timeline";
import { VoiceTrack, MusicBed } from "./common";
import { P0Hook, P0Sfx } from "./parts/P0Hook";
import { P1Sepia, P1Sfx } from "./parts/P1Sepia";
import { P2Eliza, P2Sfx } from "./parts/P2Eliza";
import { P3Winter, P3Sfx } from "./parts/P3Winter";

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
