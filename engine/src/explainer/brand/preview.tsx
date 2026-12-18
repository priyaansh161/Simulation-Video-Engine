// Stand-alone preview of the brand outro, separate from Root.tsx so it can be checked without touching a video.
// npx remotion still src/brand/preview.tsx BrandOutro out.png --frame=90
import React from "react";
import { Composition, registerRoot } from "remotion";
import { Outro, TAGLINE } from "./Outro";

const BrandOutro: React.FC = () => <Outro tagline={TAGLINE} upNext="The next big story" seconds={6} />;

registerRoot(() => (
  <Composition id="BrandOutro" component={BrandOutro} durationInFrames={180} fps={30} width={1920} height={1080} />
));
