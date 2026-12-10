import React from "react";
import { AbsoluteFill, Sequence, staticFile, useVideoConfig } from "remotion";
import { Outro } from "../../brand/Outro";
import { MathStage } from "../../math";
import { partWindow, VIDEO_SECONDS, OUTRO_T, OUTRO_LEN, UP_NEXT } from "./timeline";
import { MusicBed, VoiceTrack, Drift, DigitDust } from "./common";
import { PI_DIGITS } from "./data/piDigits";
import { P0Cold } from "./parts/P0Cold";
import { P1What } from "./parts/P1What";
import { P2Why } from "./parts/P2Why";
import { P3Chase } from "./parts/P3Chase";
import { P4Exact } from "./parts/P4Exact";
import { P5Need } from "./parts/P5Need";
import { P6Digits } from "./parts/P6Digits";
import { P7Everything } from "./parts/P7Everything";
import { P8Escape } from "./parts/P8Escape";
import { P9Three } from "./parts/P9Three";

export { VIDEO_SECONDS };

// Video 06: Pi. Abstract math lane (black screen, no Fred). Parts are added act by act after owner approval.
export const Pi: React.FC = () => {
  const p0 = partWindow("0"), p1 = partWindow("1"), p2 = partWindow("2"), p3 = partWindow("3"), p4 = partWindow("4"), p5 = partWindow("5"), p6 = partWindow("6"), p7 = partWindow("7"), p8 = partWindow("8"), p9 = partWindow("9");
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
    <MathStage sounds={{ draw: staticFile("sfx/v006_pen.mp3"), pop: staticFile("sfx/v006_pop.mp3"), drawVolume: 0.18, popVolume: 0.25 }}>
      <DigitDust digits={PI_DIGITS.slice(1000, 1100)} />
      <Drift>
      <P0Cold end={p0[1]} />
      <P1What start={p1[0]} end={p1[1]} />
      <P2Why start={p2[0]} end={p2[1]} />
      <P3Chase start={p3[0]} end={p3[1]} />
      <P4Exact start={p4[0]} end={p4[1]} />
      <P5Need start={p5[0]} end={p5[1]} />
      <P6Digits start={p6[0]} end={p6[1]} />
      <P7Everything start={p7[0]} end={p7[1]} />
      <P8Escape start={p8[0]} end={p8[1]} />
      <P9Three start={p9[0]} end={p9[1]} />
      </Drift>
      <foreignObject width={0} height={0}>
        <VoiceTrack />
        <MusicBed endAt={OUTRO_T} />
      </foreignObject>
    </MathStage>
    <Sequence from={Math.round(OUTRO_T * fps)} durationInFrames={Math.round(OUTRO_LEN * fps)}>
      <Outro line={`Up next: ${UP_NEXT}`} stingVolume={0.4} />
    </Sequence>
    </AbsoluteFill>
  );
};
