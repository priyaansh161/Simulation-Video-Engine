import React from "react";
import { clamp01, easeOut, FLAT_TITLE as TITLE, FLAT_BODY, FLAT_SERIF, useT, lerp, backOut, Defs, Grain, Scene, Svg, Pop, Txt, Sfx, MathCamera } from "../../../math";
import { vt, SFX, ACT2_END } from "../timeline";
import { CaseIntro } from "./CaseIntro";

// §7 first case files (shots 2.15-2.16, beats B15-B16).
// 2.15 the boat that wouldn't finish: wide lagoon, 3 s of the boat burning in circles before the deadpan, asked vs meant
// 2.16 the "secret language": crash-zoom headlines, then MYTH, the palette drains to calm paper, the scary version still wins.

const T = () => ({
  a: vt.at("L031") - 1.0, b: ACT2_END + 0.5,
  l31: vt.at("L031"), boat: vt.cue("L031", "boat"), points: vt.cue("L031", "points"), e31: vt.end("L031"),
  l32: vt.at("L032"), never: vt.cue("L032", "never"), circles: vt.cue("L032", "circles"), fire: vt.cue("L032", "fire"), forever: vt.cue("L032", "forever"), beat: vt.cue("L032", "beat"), e32: vt.end("L032"),
  l33: vt.at("L033"), broken33: vt.cue("L033", "broken"), asked: vt.cue("L033", "asked"), meant: vt.cue("L033", "meant"), e33: vt.end("L033"),
  l34: vt.at("L034"), chatbots: vt.cue("L034", "chatbots"), secret: vt.cue("L034", "secret"), language: vt.cue("L034", "language"), plug: vt.cue("L034", "plug"), panic: vt.cue("L034", "panic"),
  l35: vt.at("L035"), smaller: vt.cue("L035", "smaller"), shorthand: vt.cue("L035", "shorthand"), changed: vt.cue("L035", "changed"), understand: vt.cue("L035", "understand"),
  l36: vt.at("L036"), code: vt.cue("L036", "code"), scary: vt.cue("L036", "scary"), e36: vt.end("L036"),
});

const CX = 880, CY = 590, RX = 640, RY = 270; // race track ellipse
const LAG: [number, number] = [1010, 600], LR = 115; // the lagoon inside it
const trackXY = (th: number): [number, number] => [CX + RX * Math.cos(th), CY + RY * Math.sin(th)];

const Boat: React.FC<{ x: number; y: number; ang: number; color: string; fire?: number }> = ({ x, y, ang, color, fire = 0 }) => {
  const t = useT();
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang})`}>
      <path d="M-34 -16 L22 -16 L40 0 L22 16 L-34 16 Z" fill={color} stroke="#fff" strokeWidth={3} />
      <rect x={-18} y={-9} width={22} height={18} rx={4} fill="#fff" opacity={0.8} />
      <path d="M-34 -10 L-60 -16 M-34 10 L-60 16" stroke="#fff" strokeWidth={4} opacity={0.6} />
      {fire > 0 && [0, 1, 2].map((i) => (
        <path key={i} transform={`translate(${-10 - i * 14} ${-4 + (i - 1) * 8}) scale(${fire * (0.8 + 0.3 * Math.sin(t * 20 + i * 2))})`} d="M0 -26 C10 -12 14 -2 8 8 C4 14 -4 14 -8 8 C-14 -2 -10 -12 0 -26 Z" fill={i === 1 ? "#FFD23F" : "#FF5722"} />
      ))}
    </g>
  );
};

const Headline: React.FC<{ x: number; y: number; t0: number; rot: number; text: string; tShrink: number; fall: number }> = ({ x, y, t0, rot, text, tShrink, fall }) => {
  const t = useT();
  if (t < t0) return null;
  const s = lerp(2.6, 1, easeOut((t - t0) / 0.22)) * lerp(1, 0.55, easeOut((t - tShrink) / 0.6));
  const dy = 520 * easeOut((t - tShrink - 0.2) / 0.9) * fall;
  const grey = clamp01((t - tShrink) / 0.5);
  const gone = fall ? clamp01((t - tShrink - 0.8) / 0.4) : 0;
  if (gone >= 1) return null;
  return (
    <g opacity={1 - gone} transform={`translate(${x} ${y + dy}) rotate(${rot + 12 * grey * fall}) scale(${s})`} filter="url(#sh-p)">
      <rect x={-380} y={-58} width={760} height={116} rx={6} fill="#FFFDF6" />
      <rect x={-380} y={-58} width={760} height={22} fill={grey > 0.5 ? "#9E9E9E" : "#D50000"} />
      <text y={36} fontSize={50} fontFamily={TITLE} fill={grey > 0.5 ? "#757575" : "#B71C1C"} textAnchor="middle">{text}</text>
    </g>
  );
};

const Bot: React.FC<{ color: string; name: string }> = ({ color, name }) => (
  <g filter="url(#sh-p)">
    <rect x={-60} y={-60} width={120} height={100} rx={22} fill={color} />
    <rect x={-44} y={-44} width={88} height={50} rx={10} fill="#263238" />
    <circle cx={-18} cy={-19} r={8} fill="#00E5FF" /><circle cx={18} cy={-19} r={8} fill="#00E5FF" />
    <text y={80} fontSize={28} fontFamily={TITLE} fill="#263238" textAnchor="middle">{name}</text>
  </g>
);

export const P7Cases: React.FC = () => {
  const t = useT();
  const k = T();
  const lagoonO = 1 - clamp01((t - (k.l34 - 0.85)) / 0.3);
  const paperO = clamp01((t - (k.l34 - 0.85)) / 0.3);
  // boats: humans lap the track; the AI boat leaves at "boat" and circles the lagoon forever
  const leave = easeOut((t - (k.boat + 0.3)) / 1.4);
  const th0 = -Math.PI / 2 + 0.5;
  const aiTrack = trackXY(th0 + 0.35 * clamp01((t - k.a) / 2));
  const spinT = Math.max(0, t - (k.boat + 1.0));
  const phi = spinT * 2.6;
  const lagXY: [number, number] = [LAG[0] + LR * Math.cos(phi), LAG[1] + LR * Math.sin(phi)];
  const aiX = lerp(aiTrack[0], lagXY[0], leave), aiY = lerp(aiTrack[1], lagXY[1], leave);
  const aiAng = leave < 1 ? lerp(20, (phi * 180) / Math.PI + 90, leave) : (phi * 180) / Math.PI + 90;
  const fire = clamp01((t - (k.e31 - 0.4)) / 0.5);
  const crash = Math.max(0, Math.sin(spinT * 1.3)) > 0.97 ? 1 : 0;
  const hits = Math.floor(Math.max(0, phi) / ((Math.PI * 2) / 3));
  const aiScore = hits * 300;
  const humanScore = Math.min(Math.floor(clamp01((t - k.a) / 18) * 2600), 2600);
  const calm = clamp01((t - (k.l33 - 0.3)) / 0.5);
  const myth = clamp01((t - k.smaller) / 0.6);
  return (
    <Scene drift a={k.a} b={k.b} cx={960} cy={540} bg="#3EC6E0">
      <Svg>
        <Defs id="p" shadow="#0B3B4A" />
        {/* 2.15 the lagoon */}
        {lagoonO > 0 && (
          <g opacity={lagoonO}>
            <rect width={1920} height={1080} fill="#3EC6E0" />
            {Array.from({ length: 30 }, (_, i) => <path key={i} d={`M${(i * 137 + t * 30) % 2000 - 40} ${(i * 211) % 1080} q12 -8 24 0 t24 0`} stroke="#8FE6F5" strokeWidth={3} fill="none" opacity={0.6} />)}
            <MathCamera keys={[
              { t: k.a, x: 900, y: 580, z: 0.95 }, { t: k.boat + 0.4, x: 900, y: 580, z: 1.0 },
              { t: k.e31 + 0.2, x: LAG[0], y: LAG[1], z: 1.55 }, { t: k.never - 0.05, x: LAG[0], y: LAG[1], z: 1.6 },
              { t: k.never, x: 960, y: 560, z: 1.0 }, { t: k.l34 - 0.9, x: 900, y: 600, z: 1.12 },
            ]}>
              {/* track */}
              <ellipse cx={CX} cy={CY} rx={RX + 70} ry={RY + 70} fill="#F2D49B" />
              <ellipse cx={CX} cy={CY} rx={RX + 52} ry={RY + 52} fill="#2BA9C4" />
              <ellipse cx={CX} cy={CY} rx={RX - 52} ry={RY - 52} fill="#F2D49B" />
              <ellipse cx={CX} cy={CY} rx={RX - 70} ry={RY - 70} fill="#7ED957" />
              {Array.from({ length: 24 }, (_, i) => { const [x, y] = trackXY((i / 24) * Math.PI * 2); return <circle key={i} cx={x} cy={y} r={4} fill="#fff" opacity={0.5} />; })}
              {/* finish line at the top */}
              {Array.from({ length: 12 }, (_, i) => <rect key={i} x={CX - 12 + (i % 2) * 12} y={CY - RY - 52 + Math.floor(i / 2) * 17.3} width={12} height={17.3} fill={(i + Math.floor(i / 2)) % 2 ? "#111" : "#fff"} />)}
              <g transform={`translate(${CX} ${CY - RY - 90})`}><rect x={-4} y={-50} width={8} height={60} fill="#5D4037" /><path d="M4 -50 h50 l-12 15 l12 15 h-50 z" fill="#E0263A" /></g>
              <text x={CX + 80} y={CY - RY - 100} fontSize={30} fontFamily={TITLE} fill="#5D4037">FINISH</text>
              {/* lagoon + 3 score targets */}
              <circle cx={LAG[0]} cy={LAG[1]} r={LR + 50} fill="#2BA9C4" stroke="#F2D49B" strokeWidth={14} />
              {[0, 1, 2].map((i) => {
                const a = (i / 3) * Math.PI * 2 + Math.PI / 3;
                const x = LAG[0] + LR * Math.cos(a), y = LAG[1] + LR * Math.sin(a);
                const pulse = 1 + 0.12 * Math.sin(t * 8 + i);
                return <g key={i} transform={`translate(${x} ${y}) scale(${pulse})`}><circle r={22} fill="none" stroke="#FFEB3B" strokeWidth={8} /><text y={9} fontSize={24} fontFamily={TITLE} fill="#FFEB3B" textAnchor="middle">+</text></g>;
              })}
              {/* human boats lap the track */}
              {["#3B82F6", "#FFC107", "#9C27B0"].map((c, i) => {
                const th = th0 + (t - k.a) * 0.42 - i * 0.28;
                const [x, y] = trackXY(th);
                const ang = (Math.atan2(RY * Math.cos(th), -RX * Math.sin(th)) * 180) / Math.PI;
                return <Boat key={c} x={x} y={y} ang={ang} color={c} />;
              })}
              {/* the AI boat */}
              <g opacity={crash ? 0.3 : 1}><Boat x={aiX} y={aiY} ang={aiAng} color="#E0263A" fire={fire} /></g>
              {crash > 0 && <circle cx={aiX} cy={aiY} r={46} fill="#fff" opacity={0.7} />}
              <Pop x={aiX} y={aiY - 60} t0={k.boat + 0.2} t1={k.e31}>
                <rect x={-36} y={-22} width={72} height={40} rx={10} fill="#E0263A" /><text y={8} fontSize={24} fontFamily={TITLE} fill="#fff" textAnchor="middle">AI</text>
              </Pop>
            </MathCamera>
            {/* HUD-like diegetic scoreboard */}
            <g transform="translate(1590 250)" filter="url(#sh-p)" opacity={clamp01((t - (k.points - 0.3)) / 0.3)}>
              <rect x={0} y={0} width={290} height={180} rx={18} fill="#0B3B4A" />
              <text x={24} y={52} fontSize={26} fontFamily={TITLE} fill="#FF8A80">AI score</text>
              <text x={266} y={52} fontSize={34} fontFamily={TITLE} fill="#fff" textAnchor="end">{aiScore.toLocaleString("en-US")}</text>
              <text x={24} y={104} fontSize={26} fontFamily={TITLE} fill="#90CAF9">best human</text>
              <text x={266} y={104} fontSize={34} fontFamily={TITLE} fill="#fff" textAnchor="end">{humanScore.toLocaleString("en-US")}</text>
              <text x={24} y={156} fontSize={22} fontFamily={FLAT_BODY} fontWeight={700} fill="#B2EBF2">races finished by AI:</text>
              <text x={266} y={158} fontSize={34} fontFamily={TITLE} fill={t > k.never ? "#FF5252" : "#B2EBF2"} textAnchor="end">0</text>
            </g>
            {t > k.never && t < k.never + 0.6 && <rect x={1590} y={385} width={290} height={50} rx={10} fill="#FF5252" opacity={0.35 * (1 - (t - k.never) / 0.6)} />}
            <Pop x={1735} y={560} t0={k.beat - 0.1} t1={k.l33 + 0.2}>
              <rect x={-150} y={-46} width={300} height={92} rx={46} fill="#FFEB3B" filter="url(#sh-p)" />
              <text y={-4} fontSize={30} fontFamily={TITLE} fill="#0B3B4A" textAnchor="middle">~20% more points</text>
              <text y={30} fontSize={24} fontFamily={TITLE} fill="#0B3B4A" textAnchor="middle">than human players</text>
            </Pop>
            {/* asked vs meant */}
            <rect width={1920} height={1080} fill="#F4FBFD" opacity={0.68 * calm} />
            <Pop x={960} y={330} t0={k.broken33 - 0.2} t1={k.asked - 0.3} rot={-3}>
              <rect x={-220} y={-50} width={440} height={100} rx={50} fill="#0B3B4A" filter="url(#sh-p)" />
              <text y={16} fontSize={44} fontFamily={TITLE} fill="#2EE6A6" textAnchor="middle">NOT BROKEN ✓</text>
            </Pop>
            <g transform={`translate(960 560) scale(${lerp(1, 1.08, clamp01((t - k.l33) / (k.e33 + 1 - k.l33)))}) translate(-960 -560)`}>
            <Pop x={620} y={560} t0={k.asked - 0.3} rot={-2}>
              <rect x={-320} y={-150} width={640} height={300} rx={22} fill="#FFFFFF" stroke="#2EE6A6" strokeWidth={8} filter="url(#sh-p)" />
              <text y={-70} fontSize={34} fontFamily={TITLE} fill="#0B3B4A" textAnchor="middle">WHAT WE ASKED</text>
              <text y={10} fontSize={52} fontFamily={TITLE} fill="#1B5E20" textAnchor="middle">get points</text>
              <text y={100} fontSize={70} textAnchor="middle" fill="#2EE6A6" fontFamily={TITLE}>✓</text>
            </Pop>
            <Pop x={1300} y={560} t0={k.meant - 0.3} rot={2}>
              <rect x={-320} y={-150} width={640} height={300} rx={22} fill="#FFFFFF" stroke="#FF5252" strokeWidth={8} filter="url(#sh-p)" />
              <text y={-70} fontSize={34} fontFamily={TITLE} fill="#0B3B4A" textAnchor="middle">WHAT WE MEANT</text>
              <text y={10} fontSize={52} fontFamily={TITLE} fill="#B71C1C" textAnchor="middle">win the race</text>
              <text y={100} fontSize={70} textAnchor="middle" fill="#FF5252" fontFamily={TITLE}>✗</text>
            </Pop>
            </g>
            <CaseIntro t0={k.l31 - 0.6} hold={1.2} year="2016" title="The boat that wouldn't finish." accent="#0288D1" sh="p" stampAt={k.never}
              corner={[250, 175]}
              icon={<g><circle r={58} fill="#3EC6E0" /><Boat x={0} y={0} ang={-20} color="#E0263A" fire={1} /></g>} />
          </g>
        )}

        {/* 2.16 the secret language */}
        {paperO > 0 && (
          <g opacity={paperO}>
            <rect width={1920} height={1080} fill={myth > 0 ? `rgb(${lerp(198, 247, myth)},${lerp(40, 243, myth)},${lerp(40, 232, myth)})` : "#C62828"} />
            {myth < 1 && Array.from({ length: 10 }, (_, i) => <rect key={i} x={0} y={i * 110 + ((t * 40) % 110)} width={1920} height={4} fill="#fff" opacity={0.08 * (1 - myth)} />)}
            <MathCamera keys={[{ t: k.l34 - 0.8, x: 960, y: 540, z: 1.0 }, { t: k.panic, x: 960, y: 520, z: 1.08 }, { t: k.smaller, x: 960, y: 540, z: 1.0 }, { t: k.scary, x: 930, y: 560, z: 1.08 }, { t: k.e36 + 2, x: 1240, y: 420, z: 1.3 }]}>
              {/* bots + their shorthand */}
              <g transform={`translate(${lerp(300, 250, myth)} 720)`} opacity={clamp01((t - (k.chatbots - 0.2)) / 0.3) * (1 - clamp01((t - (k.l36 - 0.2)) / 0.4))}><Bot color="#90CAF9" name="Bob" /></g>
              <g transform={`translate(${lerp(1620, 1670, myth)} 720)`} opacity={clamp01((t - (k.chatbots - 0.1)) / 0.3) * (1 - clamp01((t - (k.l36 - 0.2)) / 0.4))}><Bot color="#F48FB1" name="Alice" /></g>
              <Pop x={560} y={560} t0={k.secret - 0.1} t1={k.l36 - 0.2} rot={-3}>
                <rect x={-230} y={-44} width={460} height={88} rx={20} fill="#FFFFFF" filter="url(#sh-p)" />
                <text y={12} fontSize={30} fontFamily={FLAT_BODY} fontWeight={700} fill="#263238" textAnchor="middle">"i can i i everything else"</text>
              </Pop>
              <Pop x={1360} y={630} t0={k.language} t1={k.l36 - 0.2} rot={3}>
                <rect x={-280} y={-44} width={560} height={88} rx={20} fill="#FFFFFF" filter="url(#sh-p)" />
                <text y={12} fontSize={30} fontFamily={FLAT_BODY} fontWeight={700} fill="#263238" textAnchor="middle">"balls have zero to me to me to me"</text>
              </Pop>
              <Txt x={960} y={880} t0={k.shorthand} t1={k.l36 - 0.2} size={34} color="#5D4037" font={TITLE} anchor="middle">= broken shorthand English</Txt>
              {/* the scary headlines */}
              <Headline x={960} y={270} t0={k.secret} rot={-3} text="AI INVENTS SECRET LANGUAGE!" tShrink={k.smaller} fall={0} />
              <Headline x={760} y={400} t0={k.plug - 0.1} rot={4} text="ENGINEERS PULL THE PLUG!" tShrink={k.smaller + 0.1} fall={1} />
              <Headline x={1160} y={470} t0={k.panic - 0.05} rot={-5} text="PANIC AT FACEBOOK!" tShrink={k.smaller + 0.2} fall={1} />
              {/* MYTH stamp */}
              {t > k.smaller && (
                <g transform={`translate(1240 250) rotate(-12) scale(${lerp(2.2, 1, easeOut((t - k.smaller) / 0.18))})`} opacity={clamp01((t - k.smaller) / 0.1) * (1 - clamp01((t - (k.l36 + 1.0)) / 0.5))}>
                  <rect x={-150} y={-60} width={300} height={120} rx={10} fill="none" stroke="#D50000" strokeWidth={10} />
                  <text y={32} fontSize={90} fontFamily={TITLE} fill="#D50000" textAnchor="middle">MYTH</text>
                </g>
              )}
              {/* the real fix: a settings switch */}
              <Pop x={960} y={720} t0={k.changed - 0.2} t1={k.l36 - 0.2}>
                <rect x={-330} y={-60} width={660} height={120} rx={24} fill="#FFFFFF" filter="url(#sh-p)" />
                <text x={-290} y={14} fontSize={34} fontFamily={TITLE} fill="#263238">keep bots in human English</text>
                {(() => { const on = clamp01((t - (k.changed + 0.4)) / 0.25); return (
                  <g transform="translate(240 0)"><rect x={-50} y={-28} width={100} height={56} rx={28} fill={on > 0.5 ? "#2EE6A6" : "#B0BEC5"} /><circle cx={lerp(-22, 22, on)} r={22} fill="#fff" /></g>
                ); })()}
              </Pop>
              {/* the last image: the scary version is still the big one */}
              <g opacity={clamp01((t - (k.code - 0.2)) / 0.4)}>
                <g transform="translate(600 560) rotate(-2)">
                  <rect x={-250} y={-90} width={500} height={180} rx={8} fill="#FFFFFF" stroke="#BDBDBD" strokeWidth={3} filter="url(#sh-p)" />
                  <text y={-28} fontSize={26} fontFamily={FLAT_SERIF} fill="#616161" textAnchor="middle">the real version</text>
                  <text y={22} fontSize={28} fontFamily={FLAT_SERIF} fill="#424242" textAnchor="middle">"Bots drift into shorthand;</text>
                  <text y={58} fontSize={28} fontFamily={FLAT_SERIF} fill="#424242" textAnchor="middle">team adjusts setup"</text>
                </g>
              </g>
              <g opacity={clamp01((t - (k.scary - 0.2)) / 0.3)}>
                <g transform={`translate(1240 420) rotate(-4) scale(${backOut((t - (k.scary - 0.2)) / 0.4) * 1.15})`}>
                  <rect x={-380} y={-110} width={760} height={220} rx={8} fill="#FFFDF6" filter="url(#sh-p)" />
                  <rect x={-380} y={-110} width={760} height={30} fill="#D50000" />
                  <text y={10} fontSize={30} fontFamily={TITLE} fill="#757575" textAnchor="middle">the scary version</text>
                  <text y={70} fontSize={58} fontFamily={TITLE} fill="#B71C1C" textAnchor="middle">AI SECRET LANGUAGE!</text>
                </g>
              </g>
            </MathCamera>
            <CaseIntro t0={k.l34 - 0.8} hold={1.0} year="2017" title="The secret language." accent="#7B1FA2" sh="p" stamp="MYTH" stampAt={k.smaller} corner={[260, 170]}
              icon={<g><rect x={-70} y={-40} width={140} height={70} rx={18} fill="#F48FB1" /><text y={10} fontSize={34} fontFamily={TITLE} fill="#fff" textAnchor="middle">?!#@</text></g>} />
          </g>
        )}
      </Svg>
      <Grain opacity={0.06} />
    </Scene>
  );
};

export const P7Sfx: React.FC = () => {
  const k = T();
  const hitsAt = Array.from({ length: 14 }, (_, i) => k.boat + 1.0 + ((i + 1) * ((Math.PI * 2) / 3)) / 2.6).filter((x) => x < k.l33);
  return (
    <>
      <Sfx src={SFX.thump} t0={k.l31 - 0.6} dur={0.7} vol={0.6} rate={1.1} />
      <Sfx src={SFX.pen} t0={k.a + 0.4} dur={8} vol={0.06} loop rate={0.4} />
      {hitsAt.map((t0, i) => <Sfx key={i} src={SFX.pop} t0={t0} dur={0.25} vol={0.22} rate={1.8} />)}
      <Sfx src={SFX.thump} t0={k.e31 - 0.4} dur={0.6} vol={0.4} rate={1.6} />
      <Sfx src={SFX.thump} t0={k.never} dur={0.5} vol={0.35} rate={2} />
      <Sfx src={SFX.pop} t0={k.beat - 0.1} dur={0.4} vol={0.3} />
      <Sfx src={SFX.pop} t0={k.asked - 0.3} dur={0.4} vol={0.3} rate={1.1} />
      <Sfx src={SFX.pop} t0={k.meant - 0.3} dur={0.4} vol={0.3} rate={0.8} />
      <Sfx src={SFX.thump} t0={k.l34 - 0.8} dur={0.7} vol={0.6} rate={1.1} />
      <Sfx src={SFX.pop} t0={k.chatbots - 0.2} dur={0.3} vol={0.25} rate={1.3} />
      {[k.secret, k.plug - 0.1, k.panic - 0.05].map((t0, i) => <Sfx key={`h${i}`} src={SFX.thump} t0={t0} dur={0.5} vol={0.45} rate={1.2 + i * 0.15} />)}
      <Sfx src={SFX.thump} t0={k.smaller} dur={0.9} vol={0.7} rate={0.8} />
      <Sfx src={SFX.pen} t0={k.smaller + 0.25} dur={0.9} vol={0.12} rate={0.6} />
      <Sfx src={SFX.pop} t0={k.changed - 0.2} dur={0.3} vol={0.25} />
      <Sfx src={SFX.pop} t0={k.changed + 0.4} dur={0.2} vol={0.3} rate={1.6} />
      <Sfx src={SFX.pop} t0={k.scary - 0.2} dur={0.4} vol={0.35} rate={0.9} />
    </>
  );
};
