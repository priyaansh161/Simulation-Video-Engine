import React from "react";
import { random } from "remotion";
import { clamp01, easeOut, FLAT_TITLE as TITLE, FLAT_BODY, useT, lerp, backOut, Defs, Grain, Scene, Svg, Pop, Txt, Draw, Chapter, Sfx, MathCamera } from "../../../math";
import { vt, SFX } from "../timeline";

// §5 "What changed?" (shots 2.6-2.8, beats B6-B8).
// 2.6 lateral dolly down a busy street; a machine-vision box hunts for the cat and gets it wrong
// 2.7 dolly across three jars as each fills · 2.8 they pour into one beaker, push in, green flash, pull back to the score.

const T = () => ({
  a: vt.at("L020") - 0.6, b: vt.at("L023") + 0.2,
  l20: vt.at("L020"), real: vt.cue("L020", "real"), recog: vt.cue("L020", "recognise"), cat: vt.cue("L020", "cat"), e20: vt.end("L020"),
  l21: vt.at("L021"), internet: vt.cue("L021", "internet"), photos: vt.cue("L021", "photos"), games: vt.cue("L021", "games"), chips: vt.cue("L021", "chips"),
  learning: vt.cue("L021", "learning"), examples: vt.cue("L021", "examples"), waiting: vt.cue("L021", "waiting"), e21: vt.end("L021"),
  l22: vt.at("L022"), y2012: vt.cue("L022", "2012"), mixed: vt.cue("L022", "mixed"), cards: vt.cue("L022", "cards"), beat: vt.cue("L022", "beat"), seeing: vt.cue("L022", "seeing"), mile: vt.cue("L022", "mile"), e22: vt.end("L022"),
});

const Building: React.FC<{ x: number; w: number; h: number; c: string; sign?: string; sc?: string }> = ({ x, w, h, c, sign, sc = "#E0263A" }) => (
  <g>
    <rect x={x} y={760 - h} width={w} height={h} fill={c} />
    {Array.from({ length: Math.floor(w / 70) * Math.floor((h - 140) / 90) }, (_, i) => {
      const cols = Math.floor(w / 70);
      return <rect key={i} x={x + 22 + (i % cols) * 70} y={760 - h + 30 + Math.floor(i / cols) * 90} width={36} height={50} rx={4} fill="#FFF3C4" opacity={0.85} />;
    })}
    {sign && (
      <g>
        <rect x={x + 16} y={640} width={w - 32} height={52} rx={6} fill={sc} />
        <text x={x + w / 2} y={677} fontSize={28} fontFamily={TITLE} fill="#fff" textAnchor="middle">{sign}</text>
      </g>
    )}
    <rect x={x + w / 2 - 34} y={700} width={68} height={60} fill="#3A2A20" opacity={0.6} />
  </g>
);

const Street: React.FC = () => {
  const t = useT();
  return (
    <g>
      <rect x={-200} y={0} width={3600} height={760} fill="#8FD3FF" />
      <circle cx={2900} cy={170} r={70} fill="#FFE066" />
      <Building x={0} w={300} h={420} c="#FF8A5B" sign="CHAI" />
      <Building x={320} w={260} h={520} c="#4DB6AC" sign="MOBILE REPAIR" sc="#1E3A8A" />
      <Building x={600} w={340} h={380} c="#F6C445" sign="SWEETS" sc="#C2185B" />
      <Building x={960} w={280} h={560} c="#7E57C2" />
      <Building x={1260} w={320} h={440} c="#EF5350" sign="TAILOR" sc="#2E7D32" />
      <Building x={1600} w={300} h={500} c="#26A69A" sign="BOOKS" sc="#6D4C41" />
      <Building x={1920} w={360} h={400} c="#FFB74D" sign="PHARMACY" sc="#00897B" />
      <Building x={2300} w={300} h={540} c="#5C6BC0" />
      <Building x={2620} w={340} h={450} c="#EC407A" sign="TEA STALL" sc="#4E342E" />
      <Building x={2980} w={300} h={380} c="#66BB6A" />
      {/* bunting */}
      <path d="M0 330 Q 800 420 1600 330 T 3300 330" stroke="#5A4A3A" strokeWidth={3} fill="none" />
      {Array.from({ length: 40 }, (_, i) => {
        const x = i * 82 + 20, y = 330 + 45 * Math.sin((i / 40) * Math.PI * 2) * 0 + (i % 20 < 10 ? 0 : 0) + 40 * Math.sin(((i * 82) / 1600) * Math.PI) ** 2;
        return <path key={i} d={`M${x} ${y} l18 0 l-9 26 z`} fill={["#E0263A", "#FFD23F", "#2EE6A6", "#3B82F6"][i % 4]} />;
      })}
      <rect x={-200} y={760} width={3600} height={320} fill="#6B6F78" />
      <rect x={-200} y={760} width={3600} height={22} fill="#B9B2A3" />
      {Array.from({ length: 20 }, (_, i) => <rect key={i} x={i * 180} y={905} width={90} height={10} fill="#E8E2D2" />)}
      {/* auto-rickshaw, moving */}
      <g transform={`translate(${700 + ((t * 120) % 600)} 830)`}>
        <path d="M-90 30 V-40 Q-80 -90 0 -90 H70 V30 Z" fill="#2E7D32" />
        <path d="M-60 -10 V-60 Q-55 -78 -10 -78 H20 V-10 Z" fill="#FFD23F" />
        <rect x={20} y={-80} width={50} height={90} fill="#FFD23F" />
        <circle cx={-60} cy={34} r={20} fill="#222" /><circle cx={50} cy={34} r={20} fill="#222" />
      </g>
      {/* cow */}
      <g transform="translate(1450 830)">
        <rect x={-80} y={-60} width={160} height={70} rx={20} fill="#F5F0E6" />
        <circle cx={-30} cy={-35} r={14} fill="#3A3A3A" /><circle cx={30} cy={-20} r={10} fill="#3A3A3A" />
        <rect x={70} y={-80} width={50} height={46} rx={12} fill="#F5F0E6" />
        <path d="M78 -82 l-10 -18 M112 -82 l10 -18" stroke="#B08A5A" strokeWidth={6} strokeLinecap="round" />
        {[-60, -30, 30, 60].map((x) => <rect key={x} x={x - 6} y={8} width={12} height={40} fill="#E6DFD0" />)}
      </g>
      {/* people */}
      {[[400, "#3B82F6"], [1100, "#E0263A"], [1750, "#9C27B0"], [2050, "#FF9800"]].map(([x, c], i) => (
        <g key={i} transform={`translate(${x} ${790 + 4 * Math.sin(t * 6 + i)})`}>
          <circle cy={-110} r={20} fill="#C68B59" />
          <rect x={-22} y={-88} width={44} height={70} rx={10} fill={c as string} />
          <rect x={-18} y={-18} width={14} height={50} fill="#2A2A35" /><rect x={4} y={-18} width={14} height={50} fill="#2A2A35" />
        </g>
      ))}
      {/* dog */}
      <g transform="translate(2190 840)">
        <rect x={-50} y={-30} width={100} height={42} rx={16} fill="#B5835A" />
        <circle cx={58} cy={-40} r={24} fill="#B5835A" />
        <path d="M44 -60 l-6 -20 l16 10 z M70 -60 l6 -20 l-16 10 z" fill="#8A5E3B" />
        <path d="M-50 -20 q-25 -20 -20 -40" stroke="#B5835A" strokeWidth={10} fill="none" strokeLinecap="round" />
        {[-36, -12, 18, 40].map((x) => <rect key={x} x={x - 5} y={8} width={10} height={26} fill="#9A6E48" />)}
      </g>
      {/* shopping bag */}
      <g transform="translate(1900 850)">
        <rect x={-30} y={-40} width={60} height={60} rx={6} fill="#FF7043" />
        <path d="M-15 -40 q15 -30 30 0" stroke="#BF360C" strokeWidth={5} fill="none" />
      </g>
      {/* the cat, on a wall */}
      <rect x={2420} y={700} width={240} height={60} fill="#A1887F" />
      <g transform="translate(2540 668)">
        <ellipse cx={0} cy={0} rx={42} ry={30} fill="#FF9F43" />
        <circle cx={38} cy={-28} r={22} fill="#FF9F43" />
        <path d="M24 -44 l4 -20 l12 14 z M48 -44 l6 -20 l8 18 z" fill="#E67E22" />
        <path d={`M-40 0 q-30 ${-20 + 8 * Math.sin(t * 3)} -20 -50`} stroke="#FF9F43" strokeWidth={10} fill="none" strokeLinecap="round" />
        <circle cx={32} cy={-30} r={3} fill="#222" /><circle cx={46} cy={-30} r={3} fill="#222" />
      </g>
    </g>
  );
};

// machine-vision box: jumps between guesses
const GUESSES: { x: number; y: number; w: number; h: number; label: string; ok: boolean }[] = [
  { x: 2125, y: 780, w: 160, h: 100, label: "cat? 61%", ok: false },
  { x: 1855, y: 790, w: 90, h: 90, label: "cat? 48%", ok: false },
  { x: 2470, y: 610, w: 140, h: 90, label: "???", ok: false },
];

const Jar: React.FC<{ x: number; fill: number; color: string; label: string; children?: React.ReactNode }> = ({ x, fill, color, label, children }) => {
  const H = 300, W = 220, top = 410;
  const lvl = H * clamp01(fill);
  return (
    <g>
      <rect x={x - W / 2 + 18} y={top - 30} width={W - 36} height={34} rx={8} fill="#B0BEC5" />
      <clipPath id={`jar-${x}`}><rect x={x - W / 2} y={top} width={W} height={H} rx={34} /></clipPath>
      <rect x={x - W / 2} y={top} width={W} height={H} rx={34} fill="#FFFFFF" opacity={0.55} />
      <g clipPath={`url(#jar-${x})`}>
        <rect x={x - W / 2} y={top + H - lvl} width={W} height={lvl} fill={color} />
        {children}
      </g>
      <rect x={x - W / 2} y={top} width={W} height={H} rx={34} fill="none" stroke="#37474F" strokeWidth={6} />
      <rect x={x - W / 2 + 22} y={top + 26} width={18} height={H - 80} rx={9} fill="#fff" opacity={0.6} />
      <rect x={x - 90} y={top + H + 30} width={180} height={56} rx={28} fill="#263238" />
      <text x={x} y={top + H + 68} fontSize={30} fontFamily={TITLE} fill="#fff" textAnchor="middle">{label}</text>
    </g>
  );
};

export const P5Recipe: React.FC = () => {
  const t = useT();
  const k = T();
  const streetO = 1 - clamp01((t - (k.l21 - 0.4)) / 0.4);
  const labO = clamp01((t - (k.l21 - 0.4)) / 0.4);
  const fData = easeOut((t - k.internet) / 2.4), fChips = easeOut((t - k.games) / 2.0), fLearn = easeOut((t - k.learning) / 1.8);
  const pour = easeOut((t - (k.mixed - 0.3)) / 0.9);
  const drain = clamp01((t - k.mixed) / 1.6);
  const beakerFill = clamp01((t - (k.mixed + 0.1)) / 1.6);
  const flash = clamp01(1 - Math.abs(t - k.seeing) / 0.35);
  const green = clamp01((t - k.seeing) / 0.5);
  // guess box
  const gi = t < k.recog - 0.3 ? -1 : t < k.recog + 0.35 ? 0 : t < k.cat - 0.2 ? 1 : 2;
  const g = gi >= 0 ? GUESSES[gi] : null;
  const jarX = (base: number, dir: number) => lerp(base, 760 + dir * 150, pour);
  return (
    <Scene drift a={k.a} b={k.b} cx={960} cy={540} bg="#8FD3FF">
      <Svg>
        <Defs id="r" shadow="#1B3A4B" />
        {/* 2.6 street, lateral dolly that stops on the cat */}
        {streetO > 0 && (
          <g opacity={streetO}>
            <MathCamera keys={[{ t: k.a, x: 700, y: 560, z: 1.0 }, { t: k.cat + 0.2, x: 2300, y: 600, z: 1.08 }, { t: k.e20 + 1, x: 2380, y: 620, z: 1.18 }]}>
              <Street />
              {g && (
                <g>
                  <rect x={g.x - 8} y={g.y - 8} width={g.w + 16} height={g.h + 16} fill="none" stroke="#00E676" strokeWidth={6} strokeDasharray="22 12" />
                  <rect x={g.x - 8} y={g.y - 60} width={190} height={46} rx={6} fill="#00E676" />
                  <text x={g.x + 87} y={g.y - 27} fontSize={28} fontFamily={TITLE} fill="#0B3B2E" textAnchor="middle">{g.label}</text>
                </g>
              )}
            </MathCamera>
            {/* chess was neat: a tidy board card leaves as the messy world slides in */}
            <g transform={`translate(${960} ${lerp(470, -300, easeOut((t - k.real) / 0.7))}) rotate(-4)`} opacity={t < k.a + 0.2 ? 0 : 1}>
              <rect x={-170} y={-170} width={340} height={340} rx={16} fill="#2A2233" filter="url(#sh-r)" />
              {Array.from({ length: 64 }, (_, i) => <rect key={i} x={-150 + (i % 8) * 37.5} y={-150 + Math.floor(i / 8) * 37.5} width={37.5} height={37.5} fill={(i + Math.floor(i / 8)) % 2 ? "#2B2A33" : "#EFE6D2"} />)}
              <rect x={-120} y={185} width={240} height={50} rx={25} fill="#C9A13B" />
              <text y={220} fontSize={28} fontFamily={TITLE} fill="#2A2233" textAnchor="middle">neat rules</text>
            </g>
            <Chapter id="r" t0={k.a + 0.5} t1={k.l21 - 0.4} bg="#1E3A8A" fg="#FFFFFF">Can it even see?</Chapter>
          </g>
        )}

        {/* 2.7-2.8 the lab */}
        {labO > 0 && (
          <g opacity={labO}>
            <rect width={1920} height={1080} fill={green > 0 ? `rgb(${lerp(255, 18, green)},${lerp(241, 40, green)},${lerp(214, 30, green)})` : "#FFF1D6"} />
            {Array.from({ length: 12 }, (_, i) => <rect key={i} x={0} y={i * 90} width={1920} height={2} fill={green > 0.5 ? "#1F6F3A" : "#F2DDB5"} />)}
            <MathCamera keys={[
              { t: k.l21 - 0.4, x: 960, y: 560, z: 1.0 }, { t: k.internet, x: 960, y: 560, z: 1.0 },
              { t: k.internet + 0.8, x: 480, y: 560, z: 1.4 }, { t: k.games, x: 520, y: 560, z: 1.42 },
              { t: k.games + 0.8, x: 960, y: 560, z: 1.4 }, { t: k.learning, x: 1000, y: 560, z: 1.42 },
              { t: k.learning + 0.8, x: 1440, y: 560, z: 1.4 }, { t: k.waiting, x: 1440, y: 560, z: 1.42 },
              { t: k.waiting + 0.9, x: 960, y: 560, z: 1.0 }, { t: k.mixed - 0.3, x: 960, y: 560, z: 1.0 },
              { t: k.mixed + 1.0, x: 760, y: 600, z: 1.35 }, { t: k.seeing + 0.3, x: 760, y: 600, z: 1.55 },
              { t: k.mile - 0.4, x: 960, y: 560, z: 1.0 }, { t: k.e22 + 2, x: 960, y: 560, z: 0.98 },
            ]}>
              {/* jars */}
              <g transform={`translate(${jarX(480, -1) - 480} ${-120 * pour}) rotate(${70 * pour} 480 410)`} opacity={1 - clamp01((t - (k.mixed + 1.6)) / 0.4)}>
                <Jar x={480} fill={fData * (1 - drain)} color="#BBDEFB" label="DATA">
                  {Array.from({ length: 30 }, (_, i) => {
                    const p = clamp01((t - (k.internet + i * 0.06)) / 0.4);
                    if (p <= 0) return null;
                    const x = 390 + (i % 5) * 37, y = 680 - Math.floor(i / 5) * 42 - (1 - p) * 120;
                    return <g key={i}><rect x={x} y={y} width={34} height={34} rx={4} fill="#fff" stroke="#90CAF9" /><text x={x + 17} y={y + 26} fontSize={22} textAnchor="middle">{["🐱", "🚌", "🥭", "🛺", "🐶", "🌺"][i % 6]}</text></g>;
                  })}
                </Jar>
              </g>
              <g transform={`translate(${jarX(960, 0) - 960} ${-140 * pour}) rotate(${10 * pour} 960 410)`} opacity={1 - clamp01((t - (k.mixed + 1.6)) / 0.4)}>
                <Jar x={960} fill={fChips * (1 - drain)} color="#39FF88" label="CHIPS">
                  {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={880 + random(`bb-${i}`) * 160} cy={700 - ((t * 60 + i * 40) % 260)} r={6} fill="#C8FFD9" opacity={fChips} />)}
                </Jar>
              </g>
              <g transform={`translate(${jarX(1440, 1) - 1440} ${-120 * pour}) rotate(${-70 * pour} 1440 410)`} opacity={1 - clamp01((t - (k.mixed + 1.6)) / 0.4)}>
                <Jar x={1440} fill={fLearn * (1 - drain)} color="#FFB74D" label="LEARNING">
                  {[[1390, 640], [1440, 600], [1490, 640], [1415, 690], [1465, 690]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={12} fill="#fff" stroke="#E65100" strokeWidth={4} opacity={fLearn} />)}
                </Jar>
              </g>
              {/* what fills each jar */}
              <Pop x={480} y={330} t0={k.photos - 0.2} t1={k.mixed - 0.3}><text fontSize={30} fontFamily={TITLE} fill="#1E3A8A" textAnchor="middle">millions of labelled photos</text></Pop>
              <Pop x={960} y={300} t0={k.chips - 0.2} t1={k.mixed - 0.3}>
                <rect x={-120} y={-52} width={240} height={84} rx={10} fill="#1B1B22" filter="url(#sh-r)" />
                <rect x={-104} y={-38} width={150} height={56} rx={6} fill="#39FF88" />
                <circle cx={78} cy={-10} r={24} fill="#333" stroke="#39FF88" strokeWidth={4} />
                <text y={70} fontSize={26} fontFamily={TITLE} fill="#1B5E20" textAnchor="middle">gaming chips</text>
              </Pop>
              <Pop x={1440} y={330} t0={k.examples - 0.2} t1={k.mixed - 0.3}><text fontSize={30} fontFamily={TITLE} fill="#E65100" textAnchor="middle">learning from examples</text></Pop>

              {/* pour streams */}
              {pour > 0.6 && drain < 1 && [[-1, "#BBDEFB"], [0, "#39FF88"], [1, "#FFB74D"]].map(([d, c], i) => (
                <path key={i} d={`M${760 + (d as number) * 150} ${300 + (d === 0 ? -40 : 60)} Q ${760 + (d as number) * 60} 420 760 520`} stroke={c as string} strokeWidth={16 * (1 - drain)} fill="none" strokeLinecap="round" />
              ))}
              {/* the beaker */}
              <g opacity={clamp01((t - (k.mixed - 0.4)) / 0.3)}>
                <circle cx={760} cy={640} r={260 * flash + 160 * green} fill="#39FF88" opacity={0.25 * Math.max(flash, green * 0.6)} />
                <clipPath id="beaker"><path d="M680 480 V560 L600 760 Q590 800 630 800 H890 Q930 800 920 760 L840 560 V480 Z" /></clipPath>
                <path d="M680 480 V560 L600 760 Q590 800 630 800 H890 Q930 800 920 760 L840 560 V480 Z" fill="#FFFFFF" opacity={0.6} />
                <g clipPath="url(#beaker)">
                  <rect x={580} y={800 - 300 * beakerFill} width={360} height={300} fill={green > 0 ? "#39FF88" : "#8BD3A8"} />
                </g>
                <path d="M680 480 V560 L600 760 Q590 800 630 800 H890 Q930 800 920 760 L840 560 V480 Z" fill="none" stroke="#37474F" strokeWidth={7} />
                <rect x={668} y={466} width={184} height={20} rx={8} fill="#37474F" />
              </g>
              {/* two gaming cards under the beaker */}
              {[0, 1].map((i) => (
                <Pop key={i} x={680 + i * 160} y={850} t0={k.cards - 0.25 + i * 0.15}>
                  <rect x={-70} y={-24} width={140} height={48} rx={6} fill="#1B1B22" />
                  <rect x={-60} y={-15} width={80} height={30} rx={4} fill="#39FF88" />
                  <circle cx={44} cy={0} r={14} fill="#333" stroke="#39FF88" strokeWidth={3} />
                </Pop>
              ))}
              <Txt x={760} y={920} t0={k.cards} t1={k.mile - 0.4} size={26} color={green > 0.5 ? "#CFFFE0" : "#1B5E20"} font={TITLE} anchor="middle">two gaming cards</Txt>
              {/* score: mistakes per 100 photos */}
              <g opacity={clamp01((t - (k.mile - 0.5)) / 0.3)}>
                <text x={1460} y={330} fontSize={32} fontFamily={TITLE} fill="#CFFFE0" textAnchor="middle">mistakes per 100 photos</text>
                {[{ l: "best rival", v: 26, c: "#FF6B6B" }, { l: "2012 net", v: 15, c: "#39FF88" }].map((b, i) => {
                  const p = easeOut((t - (k.mile - 0.4 + i * 0.4)) / 0.6);
                  const h = b.v * 15 * p, x = 1290 + i * 220, base = 800;
                  return (
                    <g key={i}>
                      <rect x={x} y={base - h} width={140} height={h} rx={10} fill={b.c} />
                      <text x={x + 70} y={base - h - 16} fontSize={44} fontFamily={TITLE} fill="#fff" textAnchor="middle" opacity={p}>{b.v}</text>
                      <text x={x + 70} y={base + 40} fontSize={26} fontFamily={FLAT_BODY} fontWeight={700} fill="#CFFFE0" textAnchor="middle" opacity={p}>{b.l}</text>
                    </g>
                  );
                })}
              </g>
            </MathCamera>
            <rect width={1920} height={1080} fill="#E8FFF0" opacity={0.85 * flash} />
            <Chapter id="r" t0={k.l21 - 0.2} bg={green > 0.5 ? "#39FF88" : "#263238"} fg={green > 0.5 ? "#0B3B2E" : "#FFFFFF"}>What changed?</Chapter>
            <Txt x={110} y={200} t0={k.y2012} size={28} color={green > 0.5 ? "#CFFFE0" : "#263238"} font={TITLE}>2012 · a computer learns to see</Txt>
          </g>
        )}
      </Svg>
      <Grain opacity={0.06} />
    </Scene>
  );
};

export const P5Sfx: React.FC = () => {
  const k = T();
  return (
    <>
      <Sfx src={SFX.pen} t0={k.real - 0.1} dur={0.6} vol={0.14} rate={0.7} />
      {[k.recog - 0.3, k.recog + 0.35, k.cat - 0.2].map((t0, i) => <Sfx key={i} src={SFX.pop} t0={t0} dur={0.25} vol={0.22} rate={1.7 - i * 0.2} />)}
      <Sfx src={SFX.pen} t0={k.internet} dur={2.0} vol={0.12} loop rate={1.4} />
      <Sfx src={SFX.pop} t0={k.chips - 0.2} dur={0.4} vol={0.3} />
      <Sfx src={SFX.pen} t0={k.games} dur={1.6} vol={0.1} loop rate={0.6} />
      <Sfx src={SFX.pop} t0={k.examples - 0.2} dur={0.4} vol={0.25} rate={1.2} />
      <Sfx src={SFX.pen} t0={k.mixed - 0.2} dur={1.6} vol={0.25} loop rate={0.5} />
      {[0, 1].map((i) => <Sfx key={`c${i}`} src={SFX.pop} t0={k.cards - 0.25 + i * 0.15} dur={0.3} vol={0.25} rate={1.3} />)}
      <Sfx src={SFX.thump} t0={k.seeing - 0.05} dur={0.9} vol={0.6} rate={0.8} />
      <Sfx src={SFX.sting} t0={k.seeing - 0.05} dur={1.6} vol={0.18} />
      <Sfx src={SFX.pop} t0={k.mile - 0.4} dur={0.3} vol={0.25} />
      <Sfx src={SFX.pop} t0={k.mile} dur={0.3} vol={0.3} rate={1.3} />
    </>
  );
};
