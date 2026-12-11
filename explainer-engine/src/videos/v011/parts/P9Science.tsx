import React from "react";
import { clamp01, easeOut, FLAT_TITLE as TITLE, FLAT_BODY, useT, lerp, backOut, Defs, Grain, Scene, Svg, Pop, Txt, Sfx, Door, MathCamera } from "../../../math";
import { vt, SFX } from "../timeline";

// §9 "From chat to science" (shot 3.8, beat B24): full rainbow, acceleration.
// The chat bubble shatters into colour; a protein ribbon folds itself; two Nobel medals; a maths gold;
// then a lateral dolly along the row of doors: CHESS, GO, PROTEIN slams, MATHS slams, more still open.

const T = () => ({
  a: vt.at("L048") - 0.5, b: vt.at("L052") - 0.9,
  l48: vt.at("L048"), chatbot: vt.cue("L048", "chatbot"),
  l49: vt.at("L049"), predicted: vt.cue("L049", "predicted"), every: vt.cue("L049", "every"), fifty: vt.cue("L049", "fifty"), e49: vt.end("L049"),
  l50: vt.at("L050"), y2024: vt.cue("L050", "2024"), two: vt.cue("L050", "two"), nobel: vt.cue("L050", "nobel"), week: vt.cue("L050", "week"), gold: vt.cue("L050", "gold"), maths: vt.cue("L050", "maths"), e50: vt.end("L050"),
  l51: vt.at("L051"), door: vt.cue("L051", "door"), another2: vt.cue("L051", "another", 2), e51: vt.end("L051"),
});

const N = 90;
const straight = (s: number): [number, number] => [300 + 1320 * s, 560];
const folded = (s: number): [number, number] => [
  900 + 230 * Math.sin(s * 13.0) + 110 * Math.sin(s * 37 + 1) + 60 * Math.cos(s * 71),
  560 + 190 * Math.sin(s * 9.0 + 1.2) + 80 * Math.cos(s * 41) + 40 * Math.sin(s * 83),
];

const Medal: React.FC<{ label: string; sub: string; color?: string; spin: number }> = ({ label, sub, color = "#FFD23F", spin }) => (
  <g>
    <path d="M-50 -230 L-10 -120 L10 -120 L50 -230 Z" fill="#1E88E5" />
    <path d="M-20 -230 L0 -130 L20 -230 Z" fill="#E53935" />
    <g transform={`scale(${Math.cos(spin * Math.PI * 2) * 0.9 + 0.1 * Math.sign(Math.cos(spin * Math.PI * 2) || 1)} 1)`}>
      <circle r={120} fill={color} stroke="#B8860B" strokeWidth={10} filter="url(#sh-s)" />
      <circle r={88} fill="none" stroke="#B8860B" strokeWidth={4} />
      {Array.from({ length: 10 }, (_, i) => <ellipse key={i} cx={Math.cos((i / 10) * Math.PI * 2) * 104} cy={Math.sin((i / 10) * Math.PI * 2) * 104} rx={8} ry={14} fill="#C9A13B" transform={`rotate(${(i / 10) * 360 + 90} ${Math.cos((i / 10) * Math.PI * 2) * 104} ${Math.sin((i / 10) * Math.PI * 2) * 104})`} />)}
      <text y={14} fontSize={44} fontFamily={TITLE} fill="#7A5A10" textAnchor="middle">★</text>
    </g>
    <text y={175} fontSize={38} fontFamily={TITLE} fill="#fff" textAnchor="middle">{label}</text>
    <text y={218} fontSize={28} fontFamily={TITLE} fill="#FFF3C4" textAnchor="middle">{sub}</text>
  </g>
);

export const P9Science: React.FC = () => {
  const t = useT();
  const k = T();
  const fold = easeOut((t - (k.predicted - 0.2)) / 2.6);
  const proteinO = clamp01((t - (k.l49 - 0.3)) / 0.3) * (1 - clamp01((t - (k.l50 - 0.3)) / 0.3));
  const medalsO = clamp01((t - (k.l50 - 0.3)) / 0.3) * (1 - clamp01((t - (k.l51 - 0.35)) / 0.3));
  const doorsO = clamp01((t - (k.l51 - 0.35)) / 0.3);
  const shatter = clamp01((t - k.chatbot) / 1.0);
  const hue = (t * 40) % 360;
  return (
    <Scene drift a={k.a} b={k.b} cx={960} cy={540} bg={`linear-gradient(120deg, hsl(${hue},85%,58%), hsl(${(hue + 90) % 360},85%,55%), hsl(${(hue + 200) % 360},80%,52%))`}>
      <Svg>
        <Defs id="s" shadow="#1A1030" />
        <rect width={1920} height={1080} fill="#120A2A" opacity={0.35} />

        {/* the chatbot shatters into colour */}
        {shatter < 1 && (
          <g>
            {t < k.chatbot ? (
              <Pop x={960} y={540} t0={k.a + 0.2}>
                <rect x={-220} y={-110} width={440} height={220} rx={50} fill="#FFFFFF" filter="url(#sh-s)" />
                <path d="M-140 100 l-40 60 l90 -60 z" fill="#FFFFFF" />
                {[0, 1, 2].map((i) => <circle key={i} cx={-70 + i * 70} cy={0} r={22} fill="#90A4AE" opacity={0.5 + 0.5 * Math.sin(t * 8 + i)} />)}
              </Pop>
            ) : Array.from({ length: 26 }, (_, i) => {
              const a = (i / 26) * Math.PI * 2, d = 700 * easeOut(shatter);
              return <rect key={i} x={960 + Math.cos(a) * d - 20} y={540 + Math.sin(a) * d - 20} width={40} height={40} rx={6} fill={`hsl(${(i * 37) % 360},90%,60%)`} transform={`rotate(${shatter * 400 + i * 20} ${960 + Math.cos(a) * d} ${540 + Math.sin(a) * d})`} opacity={1 - shatter} />;
            })}
            <Txt x={960} y={780} t0={k.l48 + 0.2} t1={k.chatbot + 0.3} size={40} color="#FFFFFF" font={TITLE} anchor="middle">just a chatbot?</Txt>
          </g>
        )}

        {/* the protein folds itself */}
        {proteinO > 0 && (
          <g opacity={proteinO}>
            <MathCamera keys={[{ t: k.l49 - 0.3, x: 960, y: 560, z: 1.0 }, { t: k.predicted + 2.4, x: 900, y: 560, z: 1.25 }, { t: k.l50, x: 900, y: 560, z: 1.3 }]}>
              {Array.from({ length: N - 1 }, (_, i) => {
                const s0 = i / (N - 1), s1 = (i + 1) / (N - 1);
                const p = clamp01(fold * 1.15 - s0 * 0.15);
                const [ax, ay] = straight(s0), [bx, by] = folded(s0), [cx, cy] = straight(s1), [dx, dy] = folded(s1);
                const p2 = clamp01(fold * 1.15 - s1 * 0.15);
                return <line key={i} x1={lerp(ax, bx, p)} y1={lerp(ay, by, p)} x2={lerp(cx, dx, p2)} y2={lerp(cy, dy, p2)} stroke={`hsl(${s0 * 300},90%,62%)`} strokeWidth={18} strokeLinecap="round" />;
              })}
            </MathCamera>
            <Pop x={1500} y={300} t0={k.every - 0.1}>
              <rect x={-260} y={-60} width={520} height={120} rx={24} fill="#FFFFFF" filter="url(#sh-s)" />
              <text y={-6} fontSize={40} fontFamily={TITLE} fill="#311B92" textAnchor="middle">~200 million</text>
              <text y={36} fontSize={28} fontFamily={FLAT_BODY} fontWeight={700} fill="#5E35B1" textAnchor="middle">protein shapes predicted</text>
            </Pop>
            <Pop x={1500} y={800} t0={k.fifty - 0.1}>
              <rect x={-230} y={-44} width={460} height={88} rx={44} fill="#FFD23F" filter="url(#sh-s)" />
              <text y={14} fontSize={36} fontFamily={TITLE} fill="#311B92" textAnchor="middle">a 50-year puzzle</text>
            </Pop>
            <Txt x={110} y={150} t0={k.l49} size={34} color="#FFFFFF" font={TITLE}>From chat to science</Txt>
          </g>
        )}

        {/* two Nobels in one week, then a maths gold */}
        {medalsO > 0 && (
          <g opacity={medalsO}>
            <Txt x={960} y={600} t0={k.y2024 - 0.1} t1={k.two - 0.15} size={220} color="#FFFFFF" font={TITLE} anchor="middle">2024</Txt>
            <MathCamera keys={[{ t: k.l50 - 0.3, x: 760, y: 540, z: 1.05 }, { t: k.week + 0.3, x: 760, y: 540, z: 1.0 }, { t: k.gold + 0.5, x: 1000, y: 540, z: 0.95 }]}>
              <Pop x={460} y={520} t0={k.two - 0.15} from={0.2}><Medal label="Nobel · Physics" sub="Oct 2024" spin={clamp01((t - (k.two - 0.15)) / 0.9)} /></Pop>
              <Pop x={900} y={520} t0={k.nobel - 0.1} from={0.2}><Medal label="Nobel · Chemistry" sub="Oct 2024" spin={clamp01((t - (k.nobel - 0.1)) / 0.9)} /></Pop>
              {t > k.gold - 0.2 && (
                <g transform={`translate(1430 ${lerp(-300, 520, backOut((t - (k.gold - 0.2)) / 0.5))})`}>
                  <Medal label="Maths Olympiad" sub="2025 · gold-medal score" color="#FFE066" spin={clamp01((t - (k.gold + 0.2)) / 0.9)} />
                </g>
              )}
            </MathCamera>
            <Pop x={680} y={150} t0={k.week - 0.1}>
              <rect x={-180} y={-42} width={360} height={84} rx={42} fill="#FFFFFF" filter="url(#sh-s)" />
              <text y={14} fontSize={38} fontFamily={TITLE} fill="#311B92" textAnchor="middle">same week</text>
            </Pop>
          </g>
        )}

        {/* the row of doors: they shut faster now */}
        {doorsO > 0 && (
          <g opacity={doorsO}>
            <MathCamera keys={[{ t: k.l51 - 0.35, x: 820, y: 540, z: 1.0 }, { t: k.door + 0.1, x: 980, y: 540, z: 1.0 }, { t: k.another2 + 0.2, x: 1240, y: 540, z: 1.0 }, { t: k.e51 + 2.5, x: 1500, y: 540, z: 0.9 }]}>
              {[
                { l: "CHESS", c: "#3B4656", f: "#9AA6B5", tc: 0, y: "1997" },
                { l: "GO", c: "#3A2410", f: "#E3B566", tc: 0, y: "2016" },
                { l: "PROTEIN", c: "#6A1B9A", f: "#CE93D8", tc: k.door + 0.1, y: "2020" },
                { l: "MATHS", c: "#0D47A1", f: "#90CAF9", tc: k.another2 + 0.2, y: "2025" },
                { l: "?", c: "#455A64", f: "#B0BEC5", tc: 99999, y: "" },
                { l: "?", c: "#455A64", f: "#B0BEC5", tc: 99999, y: "" },
              ].map((d, i) => (
                <g key={i}>
                  <Door id="s" x={240 + i * 330} y={330} w={230} h={420} tClose={d.tc} label={d.l} color={d.c} frame={d.f} fontSize={d.l.length > 5 ? 28 : 38} />
                  <text x={355 + i * 330} y={810} fontSize={32} fontFamily={TITLE} fill="#FFFFFF" textAnchor="middle">{d.y}</text>
                </g>
              ))}
            </MathCamera>
          </g>
        )}
      </Svg>
      <Grain opacity={0.06} />
    </Scene>
  );
};

export const P9Sfx: React.FC = () => {
  const k = T();
  return (
    <>
      <Sfx src={SFX.pop} t0={k.a + 0.2} dur={0.3} vol={0.25} />
      <Sfx src={SFX.thump} t0={k.chatbot} dur={0.7} vol={0.5} rate={1.2} />
      <Sfx src={SFX.shimmer} t0={k.chatbot} dur={1.4} vol={0.35} />
      {Array.from({ length: 8 }, (_, i) => <Sfx key={i} src={SFX.pop} t0={k.chatbot + i * 0.05} dur={0.15} vol={0.1} rate={1.5 + i * 0.1} />)}
      <Sfx src={SFX.pen} t0={k.predicted - 0.2} dur={2.6} vol={0.18} loop rate={0.8} />
      <Sfx src={SFX.pop} t0={k.every - 0.1} dur={0.3} vol={0.25} />
      <Sfx src={SFX.pop} t0={k.fifty - 0.1} dur={0.3} vol={0.25} rate={1.2} />
      <Sfx src={SFX.thump} t0={k.two - 0.15} dur={0.6} vol={0.45} rate={1.3} />
      <Sfx src={SFX.thump} t0={k.nobel - 0.1} dur={0.6} vol={0.45} rate={1.45} />
      <Sfx src={SFX.pop} t0={k.week - 0.1} dur={0.3} vol={0.25} />
      <Sfx src={SFX.thump} t0={k.gold + 0.2} dur={0.8} vol={0.55} rate={1.0} />
      <Sfx src={SFX.thump} t0={k.door + 0.1} dur={0.9} vol={0.65} rate={0.75} />
      <Sfx src={SFX.thump} t0={k.another2 + 0.2} dur={0.9} vol={0.7} rate={0.7} />
    </>
  );
};
