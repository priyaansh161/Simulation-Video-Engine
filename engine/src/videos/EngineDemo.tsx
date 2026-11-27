// Engine test reel (not for upload): exercises every toolkit piece and voice sync.
import React from "react";
import { AbsoluteFill, Audio, Img, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import track from "../../public/voice/demo.words.json";
import { Background } from "../kit/Background";
import { Title, Tag } from "../kit/Text";
import { StatsPanel } from "../kit/StatsPanel";
import { Orbits, ScrollingRuler, shake } from "../kit/Motifs";
import { Globe } from "../kit/Globe";
import { at } from "../lib/voice";
import { bigNumber, piecewise, speedLabel } from "../lib/units";
import { C, FONT, glow } from "../theme";

const V = 1.0; // voice starts 1 s in
const T = (word: string, n = 0) => V + at(track, word, n); // absolute seconds when a word is spoken
export const DEMO_DURATION_S = V + track.duration + 4;

// Elapsed "doubling seconds" pinned to the narration: 0 at "double", 4 at "Four", 5 at "Five", 8 at "Eight".
const clock = (t: number) =>
  piecewise(t, [[T("double"), 0], [T("Four"), 4], [T("Five", 1), 5], [T("Eight"), 8], [T("foot"), 8.4]]);
const speedAt = (t: number) => 5 * Math.pow(2, clock(t)); // km/h, starts at walking pace

export const EngineDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const sceneB = T("Now", 1); // "Now, zoom out."
  const xfade = interpolate(t, [sceneB - 0.2, sceneB + 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const outroAt = V + track.duration + 0.2;
  const outro = interpolate(t, [outroAt, outroAt + 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <Sequence from={Math.round(V * fps)}><Audio src={staticFile("voice/demo.mp3")} /></Sequence>
      {xfade < 1 && <AbsoluteFill style={{ opacity: 1 - xfade }}><SpeedScene t={t} /></AbsoluteFill>}
      {xfade > 0 && outro < 1 && <AbsoluteFill style={{ opacity: xfade * (1 - outro) }}><MapScene t={t} /></AbsoluteFill>}
      {outro > 0 && <AbsoluteFill style={{ opacity: outro }}><Outro start={outroAt} /></AbsoluteFill>}
    </AbsoluteFill>
  );
};

const SpeedScene: React.FC<{ t: number }> = ({ t }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const kmh = speedAt(t);
  const sp = speedLabel(kmh);
  // ruler scroll: integrate on-screen speed (log scale so it stays readable)
  let offset = 0;
  for (let f = 0; f <= frame; f++) offset += 3 + 9 * Math.log2(speedAt(f / fps) / 5 + 1);
  const boom = T("sound");
  const boomF = boom * fps;
  const flash = interpolate(frame, [boomF, boomF + 3, boomF + 16], [0, 0.85, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const supersonic = t >= boom;
  const trail = Math.min(520, 40 + 60 * Math.log2(kmh / 5 + 1));
  const runnerY = height * 0.66;

  return (
    <AbsoluteFill style={{ transform: shake(frame, boomF, 22, 22) }}>
      <Background drift={0.2 + Math.log2(kmh / 5 + 1) * 0.9} />
      <ScrollingRuler y={height * 0.78} offsetPx={offset} />
      {/* the runner: a glowing comet with a speed trail */}
      <svg width={width} height={height} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="trail" x1="1" x2="0"><stop offset="0" stopColor={supersonic ? C.pinkLight : C.cyanCore} /><stop offset="1" stopColor={C.cyan} stopOpacity={0} /></linearGradient>
        </defs>
        <rect x={width * 0.42 - trail} y={runnerY - 10} width={trail} height={20} rx={10} fill="url(#trail)" style={{ filter: "blur(2px)" }} />
        <circle cx={width * 0.42} cy={runnerY} r={22} fill={C.peach} style={{ filter: `drop-shadow(0 0 18px ${C.cyan}) drop-shadow(0 0 40px ${C.cyan})` }} />
        {supersonic && (() => {
          const rx = width * 0.42, k = Math.min(1, (t - boom) * 3);
          return (
            <path d={`M ${rx - 220 * k} ${runnerY - 200 * k} L ${rx + 26} ${runnerY} L ${rx - 220 * k} ${runnerY + 200 * k}`}
              fill="none" stroke={C.cyanCore} strokeWidth={5} strokeLinejoin="round" opacity={0.8}
              style={{ filter: `drop-shadow(0 0 12px ${C.cyan})` }} />
          );
        })()}
      </svg>
      <StatsPanel stats={[
        { label: "TIME", value: `T+${clock(t).toFixed(1)}`, unit: "s" },
        { label: "YOUR SPEED", value: sp.value, unit: sp.unit, sub: sp.sub, hot: supersonic },
      ]} />
      <div style={{ position: "absolute", right: 80, top: 70, fontFamily: FONT.mono, fontSize: 26, color: C.textDim, letterSpacing: 3 }}>
        RULE: SPEED DOUBLES EVERY SECOND
      </div>
      <div style={{ position: "absolute", left: width * 0.64, top: height * 0.3, display: "flex", flexDirection: "column", gap: 26 }}>
        <Tag text="USAIN BOLT" sub="44.7 km/h peak (2009)" at={T("Bolt")} until={T("Five", 1) - 0.2} />
        <Tag text="CHEETAH" sub="~105 km/h sprint" at={T("cheetah")} until={T("Eight") - 0.2} tone="pink" />
        <Tag text="SPEED OF SOUND" sub="1,235 km/h · Mach 1" at={T("sound")} tone="danger" />
      </div>
      {supersonic && (
        <div style={{ position: "absolute", left: width * 0.12, width: width * 0.5, top: height * 0.3, textAlign: "center" }}>
          <Title at={boom} size={180} color={C.text} tilt={-6}>BOOM.</Title>
        </div>
      )}
      <AbsoluteFill style={{ background: "white", opacity: flash }} />
    </AbsoluteFill>
  );
};

const MapScene: React.FC<{ t: number }> = ({ t }) => {
  const { fps } = useVideoConfig();
  const z0 = T("zoom"), z1 = T("India") + 0.3;
  const k = interpolate(t, [z0, z1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const cam = { lon: interpolate(k, [0, 1], [10, 79]), lat: interpolate(k, [0, 1], [15, 22]), zoom: interpolate(k, [0, 1], [0.95, 2.4]) };
  const india = t >= T("India");
  const pulse = india ? 0.5 + 0.5 * Math.sin((t - T("India")) * 4) : 0;
  const popK = interpolate(t, [T("one"), T("people") + 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const pop = 1_463_865_525 * popK;
  return (
    <AbsoluteFill>
      <Background hue="night" drift={0.15} bloomX={0.5} bloomY={0.45} />
      <Globe {...cam} highlight={india ? { "356": C.pink } : {}} pulse={pulse} />
      {india && (
        <div style={{ position: "absolute", left: 90, bottom: 110, display: "flex", flexDirection: "column", gap: 10 }}>
          <Title at={T("India")} size={96}>INDIA</Title>
          {t >= T("one") && (
            <div style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: 84, color: C.text, textShadow: glow(C.pink, 0.8), fontVariantNumeric: "tabular-nums" }}>
              {bigNumber(pop)} <span style={{ fontSize: 34, color: C.pinkLight, fontFamily: FONT.title, letterSpacing: 3 }}>PEOPLE</span>
            </div>
          )}
          {t >= T("people") && <div style={{ fontFamily: FONT.body, fontSize: 22, color: C.textDim, opacity: 0.8 }}>Source: World Bank, population 2025 (SP.POP.TOTL)</div>}
        </div>
      )}
    </AbsoluteFill>
  );
};

const Outro: React.FC<{ start: number }> = ({ start }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Background drift={0.15} bloomX={0.5} bloomY={0.5} />
      <Orbits cx={width / 2} cy={height * 0.42} r={260} />
      <Img src={staticFile("brand/logo_circle_transparent_800.png")} style={{ position: "absolute", left: width / 2 - 110, top: height * 0.42 - 110, width: 220, height: 220 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: height * 0.68, display: "flex", justifyContent: "center", gap: 28, alignItems: "baseline" }}>
        <Title at={start + 0.2} size={92}>AWKWARD</Title>
        <Title at={start + 0.45} size={92} color={C.cyanCore} tilt={-7}>SCALE</Title>
      </div>
    </AbsoluteFill>
  );
};
