import React from "react";
import { Composition } from "remotion";
import { PovAO, PovLayout, PovTour } from "./videos/PovTour";
import { V47Showcase, V47_SHOWCASE_SECONDS } from "./videos/V47Showcase";
import { WorldAudit } from "./videos/WorldAudit";
import { PullOutDemo, PULLOUT_DEMO_SECONDS } from "./videos/PullOutDemo";
import { PovHit, PovMoon, PovRoof, PovStreet } from "./videos/PovSamples";
import { ImpactSample } from "./videos/ImpactSample";
import { EngineDemo, DEMO_DURATION_S } from "./videos/EngineDemo";
import { SpeedTest3D, SPEED3D_DURATION_S } from "./videos/SpeedTest3D";
import { FinalSample, FINAL_DURATION_S } from "./videos/FinalSample";
import { ClipInfo } from "./videos/ClipInfo";
import { Act1 } from "./videos/v001/Act1";
import { ACT1 } from "./videos/v001/timeline";
import { Act2, ACT2 } from "./videos/v001/Act2";
import { V001Open, V001Space, V001Ending, OPEN, SPACE, ENDING } from "./videos/v001/ActSpace";
import { Outro, OUTRO_SECONDS } from "./kit/Outro";
import { ModelGallery } from "./videos/ModelGallery";
import { ExplainerKitCheck, KIT_CHECK_SECONDS } from "./videos/ExplainerKitCheck";
import { V2Proof, V2_DURATION_S } from "./videos/V2Proof";
import { StyleSample } from "./videos/StyleSample";
import { LandmarkCheck } from "./videos/v001/LandmarkCheck";
import { TornadoDemo, TornadoDesert, TornadoRainforest, TORNADO_DEMO_SECONDS } from "./videos/TornadoDemo";
import { V002Act1, ACT1_DURATION as V002_ACT1_DUR } from "./videos/v002/Act1";
import { V002Act2, ACT2_DURATION as V002_ACT2_DUR } from "./videos/v002/Act2";
import { V002Act3, ACT3_DURATION as V002_ACT3_DUR } from "./videos/v002/Act3";
import { V002Act4, ACT4_DURATION as V002_ACT4_DUR } from "./videos/v002/Act4";
import { V002Act5, ACT5_DURATION as V002_ACT5_DUR } from "./videos/v002/Act5";
import { VfxShowcase, VFX_SHOWCASE_SECONDS } from "./videos/VfxShowcase";
import { VfxClipCracks, VfxClipExplosions, VfxClipStorm, VFX_CLIP_SECONDS } from "./videos/VfxClips";
import { V003Act1, ACT1_DURATION as V003_ACT1_DUR } from "./videos/v003/Act1";
import { V003Act2, ACT2_DURATION as V003_ACT2_DUR } from "./videos/v003/Act2";
import { V003Act3, ACT3_DURATION as V003_ACT3_DUR } from "./videos/v003/Act3";
import { V003Act4, ACT4_DURATION as V003_ACT4_DUR } from "./videos/v003/Act4";
import { V003Act5, ACT5_DURATION as V003_ACT5_DUR } from "./videos/v003/Act5";
import { V004Act1, ACT1_DURATION as V004_ACT1_DUR } from "./videos/v004/Act1";
import { V004Act2, ACT2_DURATION as V004_ACT2_DUR } from "./videos/v004/Act2";
import { V004Act3, ACT3_DURATION as V004_ACT3_DUR } from "./videos/v004/Act3";
import { V004Act4, ACT4_DURATION as V004_ACT4_DUR } from "./videos/v004/Act4";
import { V004Act5, ACT5_DURATION as V004_ACT5_DUR } from "./videos/v004/Act5";
import { V005Act1, ACT1_DURATION as V005_ACT1_DUR } from "./videos/v005/Act1";
import { V005Act2, ACT2_DURATION as V005_ACT2_DUR } from "./videos/v005/Act2";
import { V005Full, FULL_DURATION as V005_FULL_DUR } from "./videos/v005/Full";
import { MathTestCard, MATH_TEST_SECONDS } from "./videos/v006/MathTestCard";
import { KitTest, KIT_TEST_SECONDS } from "./videos/v006/KitTest";
import { Pi, VIDEO_SECONDS as V006_SECONDS } from "./videos/v006/Pi";
import { V009Act1, ACT1_DURATION as V009_ACT1_DUR } from "./videos/v009/Act1";
import { V009Act2, ACT2_DURATION as V009_ACT2_DUR } from "./videos/v009/Act2";
import { V009Act3, ACT3_DURATION as V009_ACT3_DUR } from "./videos/v009/Act3";
import { V009Act4, ACT4_DURATION as V009_ACT4_DUR } from "./videos/v009/Act4";
import { V009Act5, ACT5_DURATION as V009_ACT5_DUR } from "./videos/v009/Act5";
import { FredTest, FRED_TEST_SECONDS } from "./videos/v010/FredTest";
import { V010Act1, ACT1_DURATION as V010_ACT1_DUR } from "./videos/v010/Act1";
import { V010Act2, ACT2_DURATION as V010_ACT2_DUR } from "./videos/v010/Act2";
import { V010Act3, ACT3_DURATION as V010_ACT3_DUR } from "./videos/v010/Act3";
import { V010Act4, ACT4_DURATION as V010_ACT4_DUR } from "./videos/v010/Act4";
import { V010Act5, ACT5_DURATION as V010_ACT5_DUR } from "./videos/v010/Act5";
import { V54WorldShowcase, V54_SHOWCASE_SECONDS } from "./videos/V54WorldShowcase";
import { RaceKitDemo, RACE_DEMO_SECONDS } from "./videos/RaceKitDemo";
import { V54TimesSquareShowcase, V54_TS_SECONDS } from "./videos/V54TimesSquareShowcase";
import { V008Act1, ACT1_DURATION as V008_ACT1_DUR } from "./videos/v008/Act1";
import { V008Act2, ACT2_DURATION as V008_ACT2_DUR } from "./videos/v008/Act2";
import { V008Act3, ACT3_DURATION as V008_ACT3_DUR } from "./videos/v008/Act3";
import { V008Act4, ACT4_DURATION as V008_ACT4_DUR } from "./videos/v008/Act4";
import { V008Act5, ACT5_DURATION as V008_ACT5_DUR } from "./videos/v008/Act5";
import { V007Act1, ACT1_DURATION as V007_ACT1_DUR } from "./videos/v007/Act1";
import { V007Act2, ACT2_DURATION as V007_ACT2_DUR } from "./videos/v007/Act2";
import { V007Act3, ACT3_DURATION as V007_ACT3_DUR } from "./videos/v007/Act3";
import { V007Act4, ACT4_DURATION as V007_ACT4_DUR } from "./videos/v007/Act4";
import { V007Act5, ACT5_DURATION as V007_ACT5_DUR } from "./videos/v007/Act5";
import { FPS } from "./theme";

export const Root: React.FC = () => (
  <>
    <Composition id="V55-RaceKit" component={RaceKitDemo} durationInFrames={Math.ceil(RACE_DEMO_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V54-WorldShowcase" component={V54WorldShowcase} durationInFrames={Math.ceil(V54_SHOWCASE_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V54-TimesSquare" component={V54TimesSquareShowcase} durationInFrames={Math.ceil(V54_TS_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V010-FredTest" component={FredTest} durationInFrames={Math.ceil(FRED_TEST_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V010-Act1" component={V010Act1} durationInFrames={Math.ceil(V010_ACT1_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V010-Act2" component={V010Act2} durationInFrames={Math.ceil(V010_ACT2_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V010-Act3" component={V010Act3} durationInFrames={Math.ceil(V010_ACT3_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V010-Act4" component={V010Act4} durationInFrames={Math.ceil(V010_ACT4_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V010-Act5" component={V010Act5} durationInFrames={Math.ceil(V010_ACT5_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V009-Act1" component={V009Act1} durationInFrames={Math.ceil(V009_ACT1_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V009-Act2" component={V009Act2} durationInFrames={Math.ceil(V009_ACT2_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V009-Act3" component={V009Act3} durationInFrames={Math.ceil(V009_ACT3_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V009-Act4" component={V009Act4} durationInFrames={Math.ceil(V009_ACT4_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V009-Act5" component={V009Act5} durationInFrames={Math.ceil(V009_ACT5_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V008-Act1" component={V008Act1} durationInFrames={Math.ceil(V008_ACT1_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V008-Act2" component={V008Act2} durationInFrames={Math.ceil(V008_ACT2_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V008-Act3" component={V008Act3} durationInFrames={Math.ceil(V008_ACT3_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V008-Act4" component={V008Act4} durationInFrames={Math.ceil(V008_ACT4_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V008-Act5" component={V008Act5} durationInFrames={Math.ceil(V008_ACT5_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V007-Act1" component={V007Act1} durationInFrames={Math.ceil(V007_ACT1_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V007-Act2" component={V007Act2} durationInFrames={Math.ceil(V007_ACT2_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V007-Act3" component={V007Act3} durationInFrames={Math.ceil(V007_ACT3_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V007-Act4" component={V007Act4} durationInFrames={Math.ceil(V007_ACT4_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V007-Act5" component={V007Act5} durationInFrames={Math.ceil(V007_ACT5_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V006-MathTest" component={MathTestCard} durationInFrames={MATH_TEST_SECONDS * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="V006-KitTest" component={KitTest} durationInFrames={KIT_TEST_SECONDS * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="V006-Pi" component={Pi} durationInFrames={V006_SECONDS * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="V005-Act1" component={V005Act1} durationInFrames={Math.ceil(V005_ACT1_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V005-Act2" component={V005Act2} durationInFrames={Math.ceil(V005_ACT2_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V005-Full" component={V005Full} durationInFrames={Math.ceil(V005_FULL_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V004-Act1"component={V004Act1} durationInFrames={Math.ceil(V004_ACT1_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V004-Act2" component={V004Act2} durationInFrames={Math.ceil(V004_ACT2_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V004-Act3" component={V004Act3} durationInFrames={Math.ceil(V004_ACT3_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V004-Act4" component={V004Act4} durationInFrames={Math.ceil(V004_ACT4_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V004-Act5" component={V004Act5} durationInFrames={Math.ceil(V004_ACT5_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V003-Act1" component={V003Act1} durationInFrames={Math.ceil(V003_ACT1_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V003-Act2" component={V003Act2} durationInFrames={Math.ceil(V003_ACT2_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V003-Act3" component={V003Act3} durationInFrames={Math.ceil(V003_ACT3_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V003-Act4" component={V003Act4} durationInFrames={Math.ceil(V003_ACT4_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V003-Act5" component={V003Act5} durationInFrames={Math.ceil(V003_ACT5_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="VfxShowcase" component={VfxShowcase} durationInFrames={VFX_SHOWCASE_SECONDS * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="VfxClip-Explosions" component={VfxClipExplosions} durationInFrames={VFX_CLIP_SECONDS * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="VfxClip-Cracks" component={VfxClipCracks} durationInFrames={VFX_CLIP_SECONDS * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="VfxClip-Storm" component={VfxClipStorm} durationInFrames={VFX_CLIP_SECONDS * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="V002-Act1" component={V002Act1} durationInFrames={Math.ceil(V002_ACT1_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V002-Act2" component={V002Act2} durationInFrames={Math.ceil(V002_ACT2_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V002-Act3" component={V002Act3} durationInFrames={Math.ceil(V002_ACT3_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V002-Act4" component={V002Act4} durationInFrames={Math.ceil(V002_ACT4_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V002-Act5" component={V002Act5} durationInFrames={Math.ceil(V002_ACT5_DUR * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="TornadoDemo" component={TornadoDemo} durationInFrames={Math.ceil(TORNADO_DEMO_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="TornadoDesert" component={TornadoDesert} durationInFrames={Math.ceil(TORNADO_DEMO_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="TornadoRainforest" component={TornadoRainforest} durationInFrames={Math.ceil(TORNADO_DEMO_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="EngineDemo" component={EngineDemo} durationInFrames={Math.ceil(DEMO_DURATION_S * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="SpeedTest3D" component={SpeedTest3D} durationInFrames={SPEED3D_DURATION_S * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="FinalSample" component={FinalSample} durationInFrames={Math.ceil(FINAL_DURATION_S * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="ModelGallery" component={ModelGallery} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="ExplainerKitCheck" component={ExplainerKitCheck} durationInFrames={KIT_CHECK_SECONDS * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="V2Proof" component={V2Proof} durationInFrames={V2_DURATION_S * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="Style-flat" component={StyleSample} defaultProps={{ look: "flat" as const }} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="Style-clay" component={StyleSample} defaultProps={{ look: "clay" as const }} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="Style-blueprint" component={StyleSample} defaultProps={{ look: "blueprint" as const }} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="ImpactSample" component={ImpactSample} durationInFrames={90} fps={FPS} width={1920} height={1080} />
    <Composition id="Pov-street" component={PovStreet} durationInFrames={360} fps={FPS} width={1920} height={1080} />
    <Composition id="Pov-hit" component={PovHit} durationInFrames={360} fps={FPS} width={1920} height={1080} />
    <Composition id="Pov-tour" component={PovTour} durationInFrames={720} fps={FPS} width={1920} height={1080} />
    <Composition id="Pov-layout" component={PovLayout} durationInFrames={240} fps={FPS} width={1920} height={1080} />
    <Composition id="PullOutDemo" component={PullOutDemo} durationInFrames={PULLOUT_DEMO_SECONDS * FPS} fps={FPS} width={1920} height={1080} defaultProps={{ kind: "void" as const }} />
    <Composition id="WorldAudit" component={WorldAudit} durationInFrames={5} fps={FPS} width={1920} height={1080} defaultProps={{ world: "city" as const }} />
    <Composition id="V47-Showcase" component={V47Showcase} durationInFrames={V47_SHOWCASE_SECONDS * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="Pov-ao" component={PovAO} durationInFrames={240} fps={FPS} width={1920} height={1080} defaultProps={{ ao: 0.8 }} />
    <Composition id="Pov-roof" component={PovRoof} durationInFrames={240} fps={FPS} width={1920} height={1080} />
    <Composition id="Pov-moon" component={PovMoon} durationInFrames={360} fps={FPS} width={1920} height={1080} />
    <Composition id="LandmarkCheck" component={LandmarkCheck} durationInFrames={1} fps={FPS} width={1920} height={1080} />
    <Composition id="ClipInfo" component={ClipInfo} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="V001-Act1" component={Act1} durationInFrames={Math.ceil(ACT1.duration * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V001-Act2" component={Act2} durationInFrames={Math.ceil(ACT2.duration * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V001-Open" component={V001Open} durationInFrames={Math.ceil(OPEN.duration * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V001-Space" component={V001Space} durationInFrames={Math.ceil(SPACE.duration * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V001-Ending" component={V001Ending} durationInFrames={Math.ceil(ENDING.duration * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="V001-Outro" component={Outro} durationInFrames={OUTRO_SECONDS * FPS} fps={FPS} width={1920} height={1080} />
  </>
);
