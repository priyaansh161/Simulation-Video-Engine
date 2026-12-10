import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  MathStage, MathCamera, Tex, MorphPath, DrawCircle, Dot, Label, Title, DigitField, M, circlePath, polygonPath,
  regularPolygon, path3d, helix, project, makeVoiceTimeline, VoiceLine,
} from "../../math";
import voice from "./data/voice.json";
import { PI_DIGITS } from "./data/piDigits";

export const KIT_TEST_SECONDS = 16;
const vt = makeVoiceTimeline(voice as VoiceLine[]);

// Kit check: camera pan/zoom, morphs, pseudo-3D helix, digit field with word-cued marks.
export const KitTest: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const sq = "M300 300 L600 300 L600 600 L300 600 Z";
  const yaw = -0.5 + t * 0.12;
  const cam = { yaw, pitch: 0.25, dist: 900, cx: 1350, cy: 420, scale: 0.9 };
  const dotA = (t * 2.2) % (2 * Math.PI);
  const [dx, dy] = project([-260, 120 * Math.sin(dotA), 120 * Math.cos(dotA)], cam);
  // shift a cue so it lands inside this 16 s test: the Feynman word time relative to its own line start
  const nines = vt.cue("L027", "nines") - vt.at("L027");
  return (
    <MathStage>
      <Title>Kit test</Title>
      <MathCamera keys={[{ t: 0 }, { t: 4, x: 700, y: 520, z: 1.25 }, { t: 9, x: 960, y: 540, z: 1 }]}>
        <MorphPath from={sq} to={circlePath(450, 450, 170)} t0={1} t1={3} color={M.cyan} />
        <MorphPath from={polygonPath(regularPolygon(450, 820, 0.0001 + 90, 6))} to={polygonPath(regularPolygon(450, 820, 90, 96))} t0={3} t1={6} color={M.amber} width={5} />
        <DrawCircle cx={450} cy={820} r={90} t0={0.2} t1={1} color={M.dim} width={3} />
        <path d={path3d(helix(120, 3, 520, -260), cam)} stroke={M.coral} strokeWidth={4} fill="none" />
        <path d={path3d([[-300, 0, 0], [320, 0, 0]], cam)} stroke={M.white} strokeWidth={2} strokeDasharray="10 10" fill="none" />
        <Dot x={dx} y={dy} t0={0.5} color={M.white} r={10} />
      </MathCamera>
      <DigitField digits={PI_DIGITS} first={(tt) => 1 + Math.min(700, tt * 60)} cols={30} rows={7} x={1000} y={720} size={24}
        marks={[{ pos: 762, len: 6, color: M.amber, label: "999999 at 762", t0: 9 + nines }]} />
      <Tex tex={String.raw`\frac{223}{71} < \pi < \frac{22}{7}`} x={1350} y={180} t0={10} size={64} anchor="middle" color={M.amber} />
      <Tex tex={String.raw`1+\frac{1}{4}+\frac{1}{9}+\cdots=\frac{\pi^2}{6}`} x={1350} y={330} t0={11} size={60} anchor="middle" />
      <Tex tex={String.raw`f=\frac{1}{2\pi\sqrt{LC}}`} x={1350} y={470} t0={12.5} size={64} anchor="middle" color={M.cyan} />
      <Label x={1000} y={980 - 60} t0={0} size={28} color={M.dim}>{`cue L027 "nines" = ${nines.toFixed(2)} s into the line`}</Label>
    </MathStage>
  );
};
