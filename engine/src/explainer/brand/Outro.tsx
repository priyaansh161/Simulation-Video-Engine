// The Mostly Unpacked outro (rebrand 2026-12-12): the channel's signature ending, used at the end of EVERY video.
// The box's flaps swing open and the orange world rises out, then "mostly unpacked", tagline and Up Next.
// Length: OUTRO_SECONDS. Place it in a <Sequence> at the end of a video.
// Videos made under the old name use ./LegacyOutro. `sting` picks the sound (v14 on: a new one, owner 2026-12-13).
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT } from "../theme";

export const OUTRO_SECONDS = 5;

/** Channel tagline (owner, 2026-12-12). Narrate it and pass it as `tagline`. */
export const TAGLINE = "The world's biggest stories, opened up.";

/** Brand colours from ../Simulation-Video-Engine/brand/rebrand (logo 4, "open box, world rising"). */
export const MU = { ink: "#141414", cream: "#F5F1E8", creamShade: "#E3DDD0", side: "#C9C3B6", inside: "#3A3A3A", orange: "#FF5A1F", dim: "#8B867C" };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

/** The logo mark, animated: `open` 0..1 swings the flaps out, `rise` 0..1 lifts the world out of the box. */
export const LogoMark: React.FC<{ size: number; open?: number; rise?: number }> = ({ size, open = 1, rise = 1 }) => {
  // Flap tips move from closed (lying on the opening) to open (the logo's pose).
  const lx = interpolate(open, [0, 1], [100, 44]), ly = interpolate(open, [0, 1], [132, 90]);
  const lx2 = interpolate(open, [0, 1], [142, 86]), ly2 = interpolate(open, [0, 1], [112, 70]);
  const rx = interpolate(open, [0, 1], [100, 156]), ry = interpolate(open, [0, 1], [132, 90]);
  const rx2 = interpolate(open, [0, 1], [58, 114]), ry2 = interpolate(open, [0, 1], [112, 70]);
  const cy = interpolate(rise, [0, 1], [118, 62]);
  const r = interpolate(rise, [0, 0.3, 1], [0, 16, 22], clamp);
  return (
    <svg width={size} height={size} viewBox="0 0 200 200">
      <g transform="translate(0,-4)">
        <polygon points="58,112 100,92 142,112 100,132" fill={MU.inside} />
        <circle cx="100" cy={cy} r={r} fill={MU.orange} />
        <polygon points="58,112 100,132 100,176 58,156" fill={MU.cream} />
        <polygon points="100,132 142,112 142,156 100,176" fill={MU.side} />
        {open > 0.02 && <polygon points={`58,112 100,92 ${lx2},${ly2} ${lx},${ly}`} fill={MU.creamShade} />}
        {open > 0.02 && <polygon points={`142,112 100,92 ${rx2},${ry2} ${rx},${ry}`} fill={MU.cream} />}
      </g>
    </svg>
  );
};

/** With `tagline` + `upNext` it is the whole end slide (logo, name, tagline, Up Next) and runs `seconds` long. */
export const Outro: React.FC<{ line?: string; grain?: boolean; stingVolume?: number; tagline?: string; upNext?: string; seconds?: number; sting?: string }> = ({ line = "New videos every week", stingVolume = 0.8, tagline, upNext, seconds = OUTRO_SECONDS, sting = "sfx/outro_sting.mp3" }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const fadeIn = interpolate(t, [0, 0.3], [0, 1], clamp);
  const fadeOut = interpolate(t, [seconds - 0.6, seconds], [1, 0], clamp);
  const open = easeOut(interpolate(t, [0.15, 0.6], [0, 1], clamp));
  const rise = easeOut(interpolate(t, [0.45, 1.05], [0, 1], clamp));
  const nameIn = interpolate(t, [0.8, 1.2], [0, 1], clamp);
  const logoSize = tagline ? 300 : 380;
  const logoY = height * (tagline ? 0.1 : 0.2);
  const nameTop = logoY + logoSize - 10;
  return (
    <AbsoluteFill style={{ opacity: fadeIn * fadeOut, background: MU.ink }}>
      <Audio src={staticFile(sting)} volume={stingVolume} />
      <div style={{ position: "absolute", left: width / 2 - 700, top: logoY - 300, width: 1400, height: 1000,
        background: `radial-gradient(circle, ${MU.orange}1E 0%, ${MU.orange}00 60%)`, opacity: rise }} />
      <div style={{ position: "absolute", left: width / 2 - logoSize / 2, top: logoY }}><LogoMark size={logoSize} open={open} rise={rise} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: nameTop, textAlign: "center", color: MU.cream, fontFamily: FONT.body,
        fontSize: 104, letterSpacing: -2, lineHeight: 1, opacity: nameIn, transform: `translateY(${(1 - nameIn) * 18}px)` }}>
        <span style={{ fontWeight: 300 }}>mostly </span><span style={{ fontWeight: 800 }}>unpacked</span>
      </div>
      {tagline ? (
        upNext && <>
          <div style={{ position: "absolute", left: 0, right: 0, top: nameTop + 135, textAlign: "center", fontFamily: FONT.body, fontWeight: 600, fontSize: 40, color: MU.side,
            opacity: interpolate(t, [1.2, 1.6], [0, 1], clamp) }}>{tagline}</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: height * 0.775, textAlign: "center", fontFamily: FONT.body, fontWeight: 700, fontSize: 28, letterSpacing: 6, color: MU.orange,
            opacity: interpolate(t, [1.8, 2.2], [0, 1], clamp) }}>UP NEXT</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: height * 0.815, textAlign: "center", fontFamily: FONT.body, fontWeight: 800, fontSize: 50, color: MU.cream,
            opacity: interpolate(t, [2.1, 2.6], [0, 1], clamp) }}>{upNext}</div>
        </>
      ) : (
        <div style={{ position: "absolute", left: 0, right: 0, top: height * 0.82, textAlign: "center", fontFamily: FONT.body, fontWeight: 600,
          fontSize: 30, letterSpacing: 4, color: MU.dim, opacity: interpolate(t, [1.2, 1.6], [0, 0.9], clamp) }}>
          {line.toUpperCase()}
        </div>
      )}
    </AbsoluteFill>
  );
};
