import React from "react";
import { AbsoluteFill } from "remotion";
import { FLAT_TITLE as TITLE, FLAT_BODY as BODY } from "../../math";

// Thumbnail options v2 (owner, 2026-12-11): dark, high contrast, 1-2 huge words, one glowing focus.
// A: a robot ticking "I'm not a robot" + IT LIED.   B: 60 flat years, then the spike + WE'RE HERE.

const Big: React.FC<{ x: number; y: number; size: number; fill?: string; anchor?: "start" | "middle" | "end"; children: React.ReactNode }> = ({ x, y, size, fill = "#FFFFFF", anchor = "start", children }) => (
  <text x={x} y={y} fontSize={size} fontFamily={TITLE} fontWeight={900} fill={fill} textAnchor={anchor}
    stroke="#000000" strokeWidth={size * 0.09} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-size * 0.02}>{children}</text>
);

export const V011ThumbLied: React.FC = () => (
  <AbsoluteFill style={{ background: "#07070C" }}>
    <svg viewBox="0 0 1920 1080" width="100%" height="100%">
      <defs>
        <radialGradient id="redglow" cx="0.72" cy="0.5" r="0.6">
          <stop offset="0" stopColor="#7A0D1A" /><stop offset="0.55" stopColor="#2A0610" /><stop offset="1" stopColor="#07070C" />
        </radialGradient>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30" /></filter>
        <pattern id="scan" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="2" fill="#FFFFFF" opacity="0.035" /></pattern>
      </defs>
      <rect width={1920} height={1080} fill="url(#redglow)" />
      <rect width={1920} height={1080} fill="url(#scan)" />

      {/* robot head */}
      <g transform="translate(1390 470)">
        <ellipse cx={0} cy={20} rx={360} ry={330} fill="#FF2E4D" opacity={0.25} filter="url(#soft)" />
        <line x1={0} y1={-255} x2={0} y2={-330} stroke="#49E3FF" strokeWidth={12} />
        <circle cx={0} cy={-345} r={26} fill="#FF2E4D" filter="url(#glow)" />
        <rect x={-290} y={-255} width={580} height={480} rx={90} fill="#141B26" stroke="#49E3FF" strokeWidth={12} filter="url(#glow)" />
        <rect x={-235} y={-180} width={470} height={250} rx={60} fill="#03070C" />
        {/* left eye open, glancing sideways */}
        <rect x={-180} y={-110} width={120} height={110} rx={40} fill="#49E3FF" filter="url(#glow)" />
        <rect x={-180} y={-110} width={120} height={46} rx={20} fill="#03070C" />
        {/* right eye half-lidded: the sly look */}
        <rect x={60} y={-80} width={120} height={80} rx={34} fill="#49E3FF" filter="url(#glow)" />
        <path d="M50 -95 L190 -62 L190 -40 L50 -70 Z" fill="#03070C" />
        {/* smirk */}
        <path d="M-70 130 Q30 175 120 105" stroke="#49E3FF" strokeWidth={16} fill="none" strokeLinecap="round" filter="url(#glow)" />
        {/* ears */}
        <rect x={-330} y={-60} width={40} height={130} rx={14} fill="#49E3FF" />
        <rect x={290} y={-60} width={40} height={130} rx={14} fill="#49E3FF" />
      </g>

      {/* the checkbox it ticked */}
      <g transform="translate(1000 760) rotate(-4)">
        <rect x={0} y={0} width={820} height={220} rx={22} fill="#F4F5F7" stroke="#000000" strokeWidth={8} />
        <rect x={50} y={55} width={110} height={110} rx={12} fill="#FFFFFF" stroke="#9AA3AD" strokeWidth={8} />
        <path d="M68 108 L100 145 L178 30" stroke="#18B85A" strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <text x={205} y={138} fontSize={76} fontFamily={BODY} fontWeight={600} fill="#2B2F36">I'm not a robot</text>
      </g>

      <Big x={80} y={430} size={330}>IT</Big>
      <Big x={70} y={730} size={300} fill="#FF2E4D">LIED.</Big>
    </svg>
  </AbsoluteFill>
);

export const V011ThumbChart: React.FC = () => {
  const flat = "M100 880 C300 872 420 884 560 874 S820 868 980 862";
  const spike = "M980 862 C1180 852 1330 790 1430 600 S1560 160 1620 -40";
  return (
    <AbsoluteFill style={{ background: "#05080D" }}>
      <svg viewBox="0 0 1920 1080" width="100%" height="100%">
        <defs>
          <linearGradient id="hot" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#FFB020" /><stop offset="0.5" stopColor="#FF3B3B" /><stop offset="1" stopColor="#FF2E8A" /></linearGradient>
          <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF3B3B" stopOpacity="0.45" /><stop offset="1" stopColor="#FF3B3B" stopOpacity="0" /></linearGradient>
          <radialGradient id="vig" cx="0.7" cy="0.4" r="0.8"><stop offset="0" stopColor="#1A1020" /><stop offset="1" stopColor="#05080D" /></radialGradient>
          <filter id="glow2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <rect width={1920} height={1080} fill="url(#vig)" />
        {Array.from({ length: 12 }, (_, i) => <line key={`v${i}`} x1={100 + i * 160} y1={0} x2={100 + i * 160} y2={960} stroke="#1C2A3A" strokeWidth={3} />)}
        {Array.from({ length: 7 }, (_, i) => <line key={`h${i}`} x1={100} y1={960 - i * 160} x2={1920} y2={960 - i * 160} stroke="#1C2A3A" strokeWidth={3} />)}
        <line x1={100} y1={960} x2={1920} y2={960} stroke="#C9D3DE" strokeWidth={6} />
        <line x1={100} y1={0} x2={100} y2={960} stroke="#C9D3DE" strokeWidth={6} />
        {[["1950", 100], ["2012", 980], ["NOW", 1440]].map(([l, x]) => (
          <text key={l} x={Number(x)} y={1030} fontSize={54} fontFamily={TITLE} fill="#8FA0B3" textAnchor={x === 100 ? "start" : "middle"}>{l}</text>
        ))}
        <path d={flat} stroke="#2EC5FF" strokeWidth={18} fill="none" strokeLinecap="round" filter="url(#glow2)" />
        <path d={spike} stroke="url(#hot)" strokeWidth={22} fill="none" strokeLinecap="round" filter="url(#glow2)" />
        {/* we're here */}
        <circle cx={1432} cy={597} r={34} fill="#FFFFFF" stroke="#000000" strokeWidth={8} filter="url(#glow2)" />
        <path d="M860 470 C1060 420 1260 470 1386 576" stroke="#FFFFFF" strokeWidth={16} fill="none" strokeLinecap="round" />
        <path d="M1328 580 L1394 584 L1378 518" stroke="#FFFFFF" strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <Big x={110} y={300} size={210}>WE'RE HERE</Big>
        <Big x={130} y={810} size={92} fill="#2EC5FF">60 SLOW YEARS</Big>
      </svg>
    </AbsoluteFill>
  );
};
