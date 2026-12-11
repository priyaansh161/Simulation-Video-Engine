import { V011Thumb } from "./videos/v011/Thumb";
import { V011ThumbLied, V011ThumbChart } from "./videos/v011/ThumbB";
import React from "react";
import { Composition } from "remotion";
import { FPS } from "./theme";
import { MathTestCard, MATH_TEST_SECONDS } from "./videos/v006/MathTestCard";
import { KitTest, KIT_TEST_SECONDS } from "./videos/v006/KitTest";
import { Pi, VIDEO_SECONDS as V006_SECONDS } from "./videos/v006/Pi";
import { StyleTest, STYLE_TEST_SECONDS } from "./videos/v011/StyleTest";
import { AiAct1, ACT1_SECONDS, AiAct2, ACT2_SECONDS, AiAct3, ACT3_SECONDS, AiAct4, ACT4_SECONDS, AiFull, VIDEO_SECONDS } from "./videos/v011/AiTimeline";

// One import + one <Composition> per explainer video. Newest at the top.
export const Root: React.FC = () => (
  <>
    <Composition id="V011-Thumb" component={V011Thumb} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="V011-ThumbLied" component={V011ThumbLied} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="V011-ThumbChart" component={V011ThumbChart} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="V011" component={AiFull} durationInFrames={VIDEO_SECONDS * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="V011-Act4" component={AiAct4} durationInFrames={ACT4_SECONDS * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="V011-Act3" component={AiAct3} durationInFrames={ACT3_SECONDS * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="V011-Act2" component={AiAct2} durationInFrames={ACT2_SECONDS * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="V011-Act1" component={AiAct1} durationInFrames={ACT1_SECONDS * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="V011-StyleTest" component={StyleTest} durationInFrames={STYLE_TEST_SECONDS * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="V006-Pi" component={Pi} durationInFrames={V006_SECONDS * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="V006-MathTest" component={MathTestCard} durationInFrames={MATH_TEST_SECONDS * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="V006-KitTest" component={KitTest} durationInFrames={KIT_TEST_SECONDS * FPS} fps={FPS} width={1920} height={1080} />
  </>
);
