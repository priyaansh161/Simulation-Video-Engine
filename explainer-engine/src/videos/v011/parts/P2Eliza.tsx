import React from "react";
import { clamp01, easeOut, FLAT_TITLE as TITLE, FLAT_TYPE as TYPE, useT, lerp, Defs, Grain, Scene, Svg, Pop, Txt, Chapter, Sfx, Door } from "../../../math";
import { vt, SFX } from "../timeline";

// §2 ELIZA, 1966 — amber terminal: a chat that only mirrors your words; people confide anyway; the secretary.

const AMBER = "#FFC857", DIM = "#8A6A2A";

const T = () => {
  const l10 = vt.at("L010"), l11 = vt.at("L011"), l12 = vt.at("L012");
  return {
    a: l10 - 0.9, b: vt.at("L013") - 0.9 + 0.8,
    l10, l11, l12,
    chat: vt.cue("L010", "chat"), nothing: vt.cue("L010", "nothing"), bounced: vt.cue("L010", "bounced"),
    hearts: vt.cue("L011", "hearts"), secretary: vt.cue("L011", "secretary"), room: vt.cue("L011", "room"),
  };
};

// Our own example exchange in ELIZA's style (not a quote from the 1966 paper).
const CHAT: { who: "you" | "eliza"; text: string; at: (k: ReturnType<typeof T>) => number }[] = [
  { who: "eliza", text: "HELLO. WHAT IS ON YOUR MIND?", at: (k) => k.l10 + 0.2 },
  { who: "you", text: "I feel lonely today.", at: (k) => k.chat - 0.2 },
  { who: "eliza", text: "WHY DO YOU FEEL LONELY TODAY?", at: (k) => k.chat + 1.0 },
  { who: "you", text: "My exam went badly.", at: (k) => k.nothing + 0.2 },
  { who: "eliza", text: "TELL ME MORE ABOUT YOUR EXAM.", at: (k) => k.bounced - 0.3 },
];

const typed = (t: number, s: string, t0: number, cps = 26) => s.slice(0, Math.max(0, Math.floor((t - t0) * cps)));

export const P2Eliza: React.FC = () => {
  const t = useT();
  const k = T();
  const flicker = 0.92 + 0.08 * Math.sin(t * 47) * Math.sin(t * 13);
  const rulesOut = clamp01((t - (k.secretary - 0.4)) / 0.3);
  const echo = clamp01((t - k.bounced) / 0.6);
  return (
    <Scene drift a={k.a} b={k.b} cx={720} cy={530} bg="radial-gradient(circle at 40% 50%, #2A2414 0%, #0F0E0A 75%)">
      <Svg>
        <Defs id="e2" shadow="#000" />
        <Chapter id="e2" t0={k.a + 0.5} bg={AMBER} fg="#1A1206">Can it talk?</Chapter>
        <Txt x={120} y={215} t0={k.l10} size={38} color={DIM} font={TITLE}>1966 · ELIZA</Txt>

        {/* CRT */}
        <g filter="url(#sh-e2)">
          <rect x={160} y={260} width={1020} height={620} rx={40} fill="#D9CBA3" />
          <rect x={200} y={295} width={940} height={510} rx={24} fill="#1A1206" />
          <rect x={560} y={830} width={220} height={30} rx={8} fill="#B8A87E" />
        </g>
        <g opacity={flicker}>
          {CHAT.map((c, i) => {
            const t0 = c.at(k);
            if (t < t0) return null;
            const s = typed(t, (c.who === "you" ? "> " : "") + c.text, t0, c.who === "you" ? 18 : 30);
            return <text key={i} x={240} y={355 + i * 66} fontSize={c.who === "you" ? 36 : 34} fontFamily={TYPE} fontWeight={700} fill={c.who === "you" ? "#FFE7A8" : AMBER}>{s}{Math.floor(t * 3) % 2 === 0 && s.length < c.text.length + 2 ? "█" : ""}</text>;
          })}
          {/* the echo: your word jumps into its reply */}
          {echo > 0 && echo < 1 && (
            <text x={lerp(560, 760, easeOut(echo))} y={lerp(553, 619, easeOut(echo))} fontSize={38} fontFamily={TYPE} fontWeight={700} fill="#FF7A3D" opacity={1 - echo}>exam</text>
          )}
          {/* hearts pouring out */}
          {t > k.hearts && Array.from({ length: 14 }, (_, i) => {
            const age = t - k.hearts - i * 0.12;
            if (age < 0 || age > 2.4) return null;
            const x = 330 + ((i * 137) % 680), y = 760 - age * 160;
            return <text key={i} x={x + 20 * Math.sin(age * 3 + i)} y={y} fontSize={40} fill="#FF5A7A" opacity={clamp01(1.2 - age / 2)}>♥</text>;
          })}
          {Array.from({ length: 26 }, (_, i) => <rect key={i} x={200} y={295 + i * 20} width={940} height={2} fill="#000" opacity={0.25} />)}
        </g>

        {/* the rules behind it */}
        {rulesOut < 1 && (
          <Pop x={1530} y={520} t0={k.nothing}>
            <g opacity={1 - rulesOut} filter="url(#sh-e2)">
              <rect x={-290} y={-220} width={580} height={440} rx={18} fill="#2A2414" stroke={AMBER} strokeWidth={4} />
              <text x={-250} y={-160} fontSize={34} fontFamily={TITLE} fill={AMBER}>ALL OF ITS "THINKING":</text>
              {[
                ["I feel X", "WHY DO YOU FEEL X?"],
                ["my X", "TELL ME MORE ABOUT YOUR X."],
                ["anything else", "PLEASE GO ON."],
              ].map(([a, b], i) => (
                <Pop key={i} x={-250} y={-80 + i * 110} t0={k.nothing + 0.3 + i * 0.35}>
                  <text x={0} y={0} fontSize={30} fontFamily={TYPE} fontWeight={700} fill="#FFE7A8">if "{a}"</text>
                  <text x={0} y={42} fontSize={28} fontFamily={TYPE} fontWeight={700} fill={AMBER}>→ {b}</text>
                </Pop>
              ))}
            </g>
          </Pop>
        )}

        {/* the secretary: "please leave the room" and the door closes */}
        {t > k.secretary - 0.2 && (
          <g opacity={clamp01((t - (k.secretary - 0.2)) / 0.3)}>
            <Pop x={1520} y={290} t0={k.secretary} t1={k.l12 - 0.1}>
              <rect x={-250} y={-48} width={500} height={96} rx={24} fill="#FFE7A8" />
              <path d="M-40 48 l-20 30 l50 -30z" fill="#FFE7A8" />
              <text y={14} fontSize={34} fontFamily={TITLE} fill="#2A2414" textAnchor="middle">"Could you leave the room?"</text>
            </Pop>
            <Door id="e2" x={1400} y={400} w={240} h={420} tClose={k.room + 0.45} label="ELIZA" color={AMBER} frame="#6B5418" />
          </g>
        )}

        {/* remember her */}
        <Pop x={1520} y={280} t0={k.l12 + 0.1} rot={6} from={1.6}>
          <rect x={-150} y={-60} width={300} height={120} fill="#FFE066" filter="url(#sh-e2)" />
          <circle cy={-48} r={10} fill="#E0263A" />
          <text y={0} fontSize={32} fontFamily={TITLE} fill="#5A3A00" textAnchor="middle">REMEMBER</text>
          <text y={40} fontSize={32} fontFamily={TITLE} fill="#5A3A00" textAnchor="middle">HER</text>
        </Pop>
      </Svg>
      <Grain opacity={0.08} />
    </Scene>
  );
};

export const P2Sfx: React.FC = () => {
  const k = T();
  return (
    <>
      {CHAT.map((c, i) => {
        const t0 = c.at(k);
        const n = Math.min(10, Math.ceil(c.text.length / 3));
        return Array.from({ length: n }, (_, j) => <Sfx key={`${i}-${j}`} src={SFX.pop} t0={t0 + j * (c.who === "you" ? 0.16 : 0.1)} dur={0.1} vol={0.1} rate={c.who === "you" ? 2.2 : 3} />);
      })}
      <Sfx src={SFX.pop} t0={k.nothing} dur={0.4} vol={0.35} />
      {[0, 1, 2].map((i) => <Sfx key={`r${i}`} src={SFX.pop} t0={k.nothing + 0.3 + i * 0.35} dur={0.3} vol={0.25} rate={1.3} />)}
      {Array.from({ length: 6 }, (_, i) => <Sfx key={`h${i}`} src={SFX.pop} t0={k.hearts + i * 0.25} dur={0.2} vol={0.14} rate={1.8} />)}
      <Sfx src={SFX.pop} t0={k.secretary} dur={0.4} vol={0.35} />
      <Sfx src={SFX.thump} t0={k.room + 0.45} dur={0.9} vol={0.7} rate={0.9} />
      <Sfx src={SFX.thump} t0={k.l12 + 0.1} dur={0.6} vol={0.35} rate={1.4} />
    </>
  );
};
