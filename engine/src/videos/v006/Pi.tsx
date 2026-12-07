import React from "react";
import { staticFile } from "remotion";
import { MathStage } from "../../math";
import { partWindow, VIDEO_SECONDS } from "./timeline";
import { MusicBed, VoiceTrack } from "./common";
import { P0Cold } from "./parts/P0Cold";
import { P1What } from "./parts/P1What";

export { VIDEO_SECONDS };

// Video 06: Pi. Abstract math lane (black screen, no Fred). Parts are added act by act after owner approval.
export const Pi: React.FC = () => {
  const p0 = partWindow("0"), p1 = partWindow("1");
  return (
    <MathStage sounds={{ draw: staticFile("sfx/v006_pen.mp3"), pop: staticFile("sfx/v006_pop.mp3"), drawVolume: 0.18, popVolume: 0.25 }}>
      <P0Cold end={p0[1]} />
      <P1What start={p1[0]} end={p1[1]} />
      <foreignObject width={0} height={0}>
        <VoiceTrack />
        <MusicBed />
      </foreignObject>
    </MathStage>
  );
};
