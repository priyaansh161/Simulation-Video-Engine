import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { PI_DIGITS } from "../data/piDigits";

// Video 06 thumbnails (1280x720). Own entry point (thumbs/index.ts) so the shared Root.tsx stays untouched.
// Brand: night-blue background, Segoe UI Black uppercase titles with one tilted key word, amber/cyan accents.
const BLACK = '"Segoe UI Black", "Segoe UI", Arial Black, sans-serif';
const MONO = '"Cascadia Mono", Consolas, monospace';
const AMBER = "#FFC857", CYAN = "#5EC8FF", WHITE = "#F4F7FB";
const NUMBER = "79380 00816"; // real pi digits (the run boxed in the cold open)

const Bg: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 70% 45%, #13508F 0%, #0B2F68 45%, #050E22 100%)" }} />
);

/** Faint wall of real pi digits across the frame. */
const DigitWall: React.FC<{ opacity?: number; size?: number; color?: string }> = ({ opacity = 0.16, size = 26, color = CYAN }) => {
  const cols = Math.ceil(1280 / (size * 0.6)) + 1, rows = Math.ceil(720 / (size * 1.2)) + 1;
  return (
    <AbsoluteFill style={{ fontFamily: MONO, fontSize: size, lineHeight: `${size * 1.2}px`, color, opacity, whiteSpace: "pre", overflow: "hidden",
      WebkitMaskImage: "radial-gradient(ellipse at 60% 50%, black 30%, transparent 85%)" }}>
      {Array.from({ length: rows }, (_, r) => <div key={r}>{PI_DIGITS.slice(r * cols, r * cols + cols)}</div>)}
    </AbsoluteFill>
  );
};

const Title: React.FC<{ lines: { text: string; color?: string; tilt?: number; size?: number }[]; x: number; y: number }> = ({ lines, x, y }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: BLACK, fontWeight: 900, textTransform: "uppercase", letterSpacing: 1 }}>
    {lines.map((l, i) => (
      <div key={i} style={{ fontSize: l.size ?? 104, lineHeight: 1.0, color: l.color ?? WHITE, transform: `rotate(${l.tilt ?? 0}deg)`, transformOrigin: "left center",
        textShadow: "0 6px 0 rgba(0,0,0,0.55), 0 0 30px rgba(0,0,0,0.6)", marginTop: i ? 10 : 0 }}>{l.text}</div>
    ))}
  </div>
);

const NumberPill: React.FC<{ x: number; y: number; size?: number }> = ({ x, y, size = 54 }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: MONO, fontWeight: 700, fontSize: size, color: "#1B1200", background: AMBER,
    padding: "6px 22px", borderRadius: 14, boxShadow: `0 0 40px ${AMBER}, 0 0 90px rgba(255,200,87,0.5), 0 8px 0 rgba(0,0,0,0.4)`, letterSpacing: 2 }}>
    {NUMBER}
  </div>
);

// A: giant glowing pi + "YOUR NUMBER IS IN HERE"
export const ThumbA: React.FC = () => (
  <AbsoluteFill>
    <Bg />
    <DigitWall />
    <div style={{ position: "absolute", left: 790, top: -120, fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 820, lineHeight: 1, color: AMBER,
      textShadow: `0 0 60px rgba(255,200,87,0.75), 0 0 140px rgba(255,200,87,0.45), 0 14px 0 #8A5A00` }}>π</div>
    <Title x={56} y={150} lines={[{ text: "Your number" }, { text: "is in here", color: AMBER, tilt: -6, size: 118 }]} />
    <NumberPill x={70} y={500} />
    <svg style={{ position: "absolute", left: 0, top: 0 }} width={1280} height={720}>
      <path d="M440 545 C 560 560, 640 520, 720 460" fill="none" stroke={WHITE} strokeWidth={9} strokeLinecap="round" />
      <path d="M690 452 L725 456 L716 490" fill="none" stroke={WHITE} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </AbsoluteFill>
);

// B: a huge pi made of pi's own digits, one number lit inside
export const ThumbB: React.FC = () => {
  const size = 22, cols = 64, rows = 30;
  const hitRow = 15, hitCol = 22;
  return (
    <AbsoluteFill>
      <Bg />
      <DigitWall opacity={0.08} />
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1280} height={720}>
        <defs>
          <clipPath id="piClip"><text x={560} y={660} fontFamily="Georgia, 'Times New Roman', serif" fontSize={860} fontWeight={700}>π</text></clipPath>
          <filter id="glow"><feGaussianBlur stdDeviation="10" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <text x={560} y={660} fontFamily="Georgia, 'Times New Roman', serif" fontSize={860} fontWeight={700} fill="#0A1E44" stroke={AMBER} strokeWidth={5} filter="url(#glow)" opacity={0.9}>π</text>
        <g clipPath="url(#piClip)" fontFamily={MONO} fontSize={size} fontWeight={700}>
          {Array.from({ length: rows }, (_, r) => (
            <text key={r} x={540} y={90 + r * size * 1.05} fill={AMBER} opacity={0.85} xmlSpace="preserve">
              {r === hitRow ? PI_DIGITS.slice(r * cols, r * cols + hitCol) : PI_DIGITS.slice(r * cols, r * cols + cols)}
            </text>
          ))}
        </g>
      </svg>
      <Title x={50} y={120} lines={[{ text: "Your", size: 96 }, { text: "phone", size: 96 }, { text: "number?", color: CYAN, tilt: -6, size: 104 }]} />
      <NumberPill x={760} y={90 + hitRow * size * 1.05 - 52} size={46} />
    </AbsoluteFill>
  );
};

export const Thumbs: React.FC = () => (
  <>
    <Composition id="ThumbA" component={ThumbA} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="ThumbB" component={ThumbB} durationInFrames={1} fps={30} width={1280} height={720} />
  </>
);
