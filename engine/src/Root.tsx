import React from "react";
import { Composition } from "remotion";
import { EngineDemo, DEMO_DURATION_S } from "./videos/EngineDemo";
import { SpeedTest3D, SPEED3D_DURATION_S } from "./videos/SpeedTest3D";
import { FinalSample, FINAL_DURATION_S } from "./videos/FinalSample";
import { FPS } from "./theme";

export const Root: React.FC = () => (
  <>
    <Composition id="EngineDemo" component={EngineDemo} durationInFrames={Math.ceil(DEMO_DURATION_S * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="SpeedTest3D" component={SpeedTest3D} durationInFrames={SPEED3D_DURATION_S * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="FinalSample" component={FinalSample} durationInFrames={Math.ceil(FINAL_DURATION_S * FPS)} fps={FPS} width={1920} height={1080} />
  </>
);
