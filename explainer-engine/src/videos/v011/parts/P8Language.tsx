import React from "react";
import { random } from "remotion";
import { clamp01, easeOut, FLAT_TITLE as TITLE, FLAT_BODY, FLAT_TYPE, useT, lerp, backOut, Defs, Grain, Scene, Svg, Pop, Txt, Draw, Chapter, Sfx, MathCamera } from "../../../math";
import { vt, SFX, ACT3_START } from "../timeline";
import { WORLD_PATH, INDIA_PATH, mapXY } from "../data/worldMap";

// §8a "How did it learn to talk?" (shots 3.1-3.5, beats B17-B21).
// 3.1 LANGUAGE stamps in · 3.2 every word reaches for every other (attention) · 3.3 three pull-backs as the model grows
// 3.4 one chat window becomes a lit planet · 3.5 push to India, one sentence cycling through Indian scripts.

const T = () => ({
  a: ACT3_START, b: vt.at("L042") - 0.8,
  l37: vt.at("L037"), language: vt.cue("L037", "language"), e37: vt.end("L037"),
  l38: vt.at("L038"), y2017: vt.cue("L038", "2017"), read: vt.cue("L038", "read"), every: vt.cue("L038", "every"), matter: vt.cue("L038", "matter"), e38: vt.end("L038"),
  l39: vt.at("L039"), internet: vt.cue("L039", "internet"), bigger1: vt.cue("L039", "bigger", 1), bigger2: vt.cue("L039", "bigger", 2), essays: vt.cue("L039", "essays"), code: vt.cue("L039", "code"), poems: vt.cue("L039", "poems"), e39: vt.end("L039"),
  l40: vt.at("L040"), y2022: vt.cue("L040", "2022"), chat: vt.cue("L040", "chat"), world: vt.cue("L040", "world"), logged: vt.cue("L040", "logged"), e40: vt.end("L040"),
  l41: vt.at("L041"), india: vt.cue("L041", "india"), translates: vt.cue("L041", "translates"), n22: vt.cue("L041", "twentytwo"), seconds: vt.cue("L041", "seconds"), e41: vt.end("L041"),
});

const WORDS = ["The", "cat", "sat", "on", "the", "mat", "because", "it", "was", "tired."];
const WX = (() => { let x = 230; return WORDS.map((w) => { const c = x + (w.length * 30 + 40) / 2; x += w.length * 30 + 64; return c; }); })();
const WY = 560;

// one sentence, Indian scripts (Nirmala UI ships with Windows)
const SCRIPTS: [string, string][] = [
  ["How are you?", "English"], ["आप कैसे हैं?", "हिन्दी"], ["আপনি কেমন আছেন?", "বাংলা"], ["நீங்கள் எப்படி இருக்கிறீர்கள்?", "தமிழ்"],
  ["మీరు ఎలా ఉన్నారు?", "తెలుగు"], ["तुम्ही कसे आहात?", "मराठी"], ["તમે કેમ છો?", "ગુજરાતી"], ["ನೀವು ಹೇಗಿದ್ದೀರಿ?", "ಕನ್ನಡ"],
  ["സുഖമാണോ?", "മലയാളം"], ["ਤੁਸੀਂ ਕਿਵੇਂ ਹੋ?", "ਪੰਜਾਬੀ"], ["آپ کیسے ہیں؟", "اردو"], ["ଆପଣ କେମିତି ଅଛନ୍ତି?", "ଓଡ଼ିଆ"],
];

const PINGS: [number, number][] = [
  [77.2, 28.6], [72.9, 19.1], [88.4, 22.6], [80.3, 13.1], [77.6, 13.0], [78.5, 17.4], [75.8, 26.9], [85.1, 25.6], [73.9, 18.5], [76.3, 9.9], [91.7, 26.1], [83.0, 25.3],
  [-74, 40.7], [-118.2, 34], [-87.6, 41.9], [-99.1, 19.4], [-46.6, -23.5], [-58.4, -34.6], [-77, -12], [-0.1, 51.5], [2.3, 48.9], [13.4, 52.5], [12.5, 41.9], [-3.7, 40.4],
  [37.6, 55.8], [28.9, 41], [31.2, 30], [3.4, 6.5], [36.8, -1.3], [18.4, -33.9], [55.3, 25.2], [46.7, 24.7], [51.4, 35.7], [67, 24.9], [90.4, 23.8], [100.5, 13.8],
  [106.8, -6.2], [103.8, 1.35], [121, 14.6], [116.4, 39.9], [121.5, 31.2], [127, 37.5], [139.7, 35.7], [151.2, -33.9], [174.8, -36.8], [-79.4, 43.7], [-123.1, 49.3], [-43.2, -22.9],
];
const IND = mapXY(79, 22);

export const P8Language: React.FC = () => {
  const t = useT();
  const k = T();
  const wordsO = clamp01((t - (k.l38 - 0.4)) / 0.3) * (1 - clamp01((t - (k.l39 - 0.3)) / 0.3));
  const barsO = clamp01((t - (k.l39 - 0.3)) / 0.3) * (1 - clamp01((t - (k.l40 - 0.3)) / 0.3));
  const chatO = clamp01((t - (k.l40 - 0.3)) / 0.3);
  const shrink = easeOut((t - (k.world - 0.3)) / 0.8);
  const mapO = clamp01((t - (k.world - 0.3)) / 0.5);
  const saffron = clamp01((t - (k.india - 0.2)) / 0.8);
  const bg = saffron > 0 ? `rgb(${lerp(14, 60, saffron)},${lerp(18, 30, saffron)},${lerp(48, 20, saffron)})` : chatO > 0 ? "#0E1230" : "#3A0E52";
  // 3.3 model sizes (ratio 117M : 1.5B : 175B)
  const SQS = [26, 93, 1006]; // square side ∝ √(parameters): 117M, 1.5B, 175B
  const g1 = easeOut((t - (k.l39 + 0.1)) / 0.5), g2 = easeOut((t - k.bigger1) / 0.6), g3 = easeOut((t - k.bigger2) / 1.4);
  const sIdx = Math.min(SCRIPTS.length - 1, Math.max(0, Math.floor((t - k.translates) / 0.42)));
  return (
    <Scene drift a={k.a} b={k.b} cx={960} cy={540} bg="#C2185B">
      <Svg>
        <Defs id="l" shadow="#1A0626" />
        <rect width={1920} height={1080} fill={bg} />

        {/* 3.1 LANGUAGE */}
        {t < k.l38 + 0.2 && (
          <g opacity={1 - clamp01((t - (k.l38 - 0.6)) / 0.3)}>
            <rect width={1920} height={1080} fill="#C2185B" />
            {/* letters from many scripts rising: the raw material of language */}
            {Array.from({ length: 40 }, (_, i) => {
              const ch = "AअஅあاΩЖ한ক文ಕBζתกमശЯ"[i % 20];
              const r = random(`lt-${i}`), r2 = random(`lu-${i}`);
              const y = 1150 - (((t - k.a) * (60 + 90 * r2) + r * 1200) % 1300);
              return <text key={`lt${i}`} x={40 + r * 1840} y={y} fontSize={40 + 60 * r2} fontFamily='"Nirmala UI", "Segoe UI", sans-serif' fontWeight={700} fill="#FFFFFF" opacity={0.16 + 0.12 * r2} textAnchor="middle">{ch}</text>;
            })}
            <MathCamera keys={[{ t: k.a, x: 960, y: 560, z: 1.5 }, { t: k.language, x: 960, y: 560, z: 1.5 }, { t: k.e37 + 0.6, x: 960, y: 560, z: 1.0 }, { t: k.l38, x: 960, y: 560, z: 0.95 }]}>
              {"LANGUAGE".split("").map((ch, i) => (
                <Pop key={i} x={330 + i * 180} y={600} t0={k.language - 0.05 + i * 0.06} from={2.2}>
                  <text y={0} fontSize={230} fontFamily={TITLE} fill="#FFF0F6" textAnchor="middle" filter="url(#sh-l)">{ch}</text>
                </Pop>
              ))}
            </MathCamera>
            <Txt x={960} y={330} t0={k.l37 + 0.1} size={46} color="#FFD6E8" font={TITLE} anchor="middle">Then came the big one…</Txt>
          </g>
        )}

        {/* 3.2 attention: every word reaches for every other */}
        {wordsO > 0 && (
          <g opacity={wordsO}>
            <MathCamera keys={[{ t: k.l38 - 0.4, x: 960, y: 560, z: 1.0 }, { t: k.matter - 0.3, x: 960, y: 540, z: 1.0 }, { t: k.matter + 0.8, x: (WX[1] + WX[7]) / 2, y: 470, z: 1.35 }, { t: k.l39, x: (WX[1] + WX[7]) / 2, y: 470, z: 1.4 }]}>
              {/* arcs from every word to every other on "every word at once" */}
              {t > k.every && WORDS.map((_, i) => WORDS.map((__, j) => {
                if (j <= i) return null;
                const x1 = WX[i], x2 = WX[j], h = 40 + Math.abs(x2 - x1) * 0.32;
                const strong = (i === 1 && j === 7);
                const d = `M${x1} ${WY - 40} Q ${(x1 + x2) / 2} ${WY - 40 - h} ${x2} ${WY - 40}`;
                const o = strong ? 1 : t > k.matter ? 0.12 : 0.45;
                return <g key={`${i}-${j}`} opacity={o}><Draw d={d} t0={k.every + (i + j) * 0.02} t1={k.every + 0.5 + (i + j) * 0.02} color={strong ? "#FFE066" : "#F8BBD9"} width={strong && t > k.matter ? 9 : 3} /></g>;
              }))}
              {WORDS.map((w, i) => {
                const lit = t > k.every;
                const key = t > k.matter && (i === 1 || i === 7);
                return (
                  <Pop key={i} x={WX[i]} y={WY} t0={k.l38 - 0.3 + i * 0.05}>
                    <rect x={-(w.length * 30 + 40) / 2} y={-40} width={w.length * 30 + 40} height={80} rx={18} fill={key ? "#FFE066" : lit ? "#FFFFFF" : "#E1BEE7"} filter="url(#sh-l)" />
                    <text y={16} fontSize={46} fontFamily={FLAT_BODY} fontWeight={800} fill="#3A0E52" textAnchor="middle">{w}</text>
                  </Pop>
                );
              })}
              <Txt x={(WX[1] + WX[7]) / 2} y={720} t0={k.matter + 0.3} size={36} color="#FFE066" font={TITLE} anchor="middle">"it" = the cat</Txt>
            </MathCamera>
            <Chapter id="l" t0={k.l38 - 0.2} t1={k.l39 - 0.3} bg="#FFE066" fg="#3A0E52">How did it learn to talk?</Chapter>
            <Txt x={110} y={200} t0={k.y2017} t1={k.l39 - 0.3} size={30} color="#F8BBD9" font={TITLE}>2017 · Google · "look at every word at once"</Txt>
          </g>
        )}

        {/* 3.3 bigger, then bigger again */}
        {barsO > 0 && (
          <g opacity={barsO}>
            <MathCamera keys={[
              // keep each square centred near screen (1250, 560), clear of the captions on the left
              { t: k.l39 - 0.3, x: 13 - 290 / 8, y: 993 - 20 / 8, z: 8 }, { t: k.bigger1 - 0.1, x: 13 - 290 / 8, y: 993 - 20 / 8, z: 8 },
              { t: k.bigger1 + 0.7, x: 46.5 - 290 / 2.4, y: 959.5 - 20 / 2.4, z: 2.4 }, { t: k.bigger2, x: 46.5 - 290 / 2.3, y: 959.5 - 20 / 2.3, z: 2.3 },
              { t: k.bigger2 + 1.6, x: 503 - 290 / 0.82, y: 503 - 20 / 0.82, z: 0.82 }, { t: k.e39 + 1, x: 503 - 290 / 0.8, y: 503 - 20 / 0.8, z: 0.8 },
            ]}>
              {[2, 1, 0].map((i) => {
                const g = [g1, g2, g3][i], s = SQS[i] * g;
                return <rect key={i} x={0} y={1006 - s} width={s} height={s} fill={["#F8BBD9", "#CE93D8", "#FFE066"][i]} stroke="#3A0E52" strokeWidth={i === 2 ? 4 : i === 1 ? 1.2 : 0.4} />;
              })}
              {/* the internet raining in */}
              {t > k.internet && t < k.bigger1 && Array.from({ length: 16 }, (_, i) => {
                const ph = ((t - k.internet) * 1.6 + random(`dc-${i}`)) % 1;
                return <rect key={i} x={2 + random(`dx-${i}`) * 22} y={950 + ph * 50} width={3} height={4} fill="#fff" opacity={1 - ph} />;
              })}
            </MathCamera>
            {/* sizes, in plain words */}
            {[{ y: "2018", v: "117 million settings", t0: k.l39 + 0.1 }, { y: "2019", v: "1.5 billion", t0: k.bigger1 }, { y: "2020", v: "175 billion", t0: k.bigger2 }].map((r, i) => (
              <g key={i}>
                <Txt x={110} y={380 + i * 90} t0={r.t0} size={34} color="#F8BBD9" font={TITLE}>{r.y}</Txt>
                <Txt x={230} y={380 + i * 90} t0={r.t0 + 0.05} size={i === 2 ? 52 : 34} color={i === 2 ? "#FFE066" : "#FFFFFF"} font={TITLE}>{r.v}</Txt>
              </g>
            ))}
            <Txt x={110} y={300} t0={k.l39} size={26} color="#CE93D8" font={TITLE}>size of the model (area to scale)</Txt>
            {/* what it writes */}
            {[{ w: "essays", t0: k.essays, x: 1350, y: 330, r: -6 }, { w: "code", t0: k.code, x: 1620, y: 520, r: 5 }, { w: "poems", t0: k.poems, x: 1400, y: 720, r: -3 }].map((c) => (
              <Pop key={c.w} x={c.x} y={c.y} t0={c.t0 - 0.1} rot={c.r} from={0.3}>
                <rect x={-150} y={-90} width={300} height={180} rx={14} fill="#FFFFFF" filter="url(#sh-l)" />
                {c.w === "code"
                  ? ["def hello():", "  print('hi')", "hello()"].map((s, i) => <text key={i} x={-125} y={-40 + i * 34} fontSize={24} fontFamily={FLAT_TYPE} fill="#3A0E52">{s}</text>)
                  : Array.from({ length: 4 }, (_, i) => <rect key={i} x={-120} y={-50 + i * 26} width={c.w === "poems" ? 140 - (i % 2) * 50 : 240 - (i === 3 ? 90 : 0)} height={10} rx={5} fill="#E1BEE7" />)}
                <text y={78} fontSize={30} fontFamily={TITLE} fill="#C2185B" textAnchor="middle">{c.w}</text>
              </Pop>
            ))}
          </g>
        )}

        {/* 3.4-3.5 a chat window becomes the planet, then India */}
        {chatO > 0 && (
          <g opacity={chatO}>
            <g opacity={mapO}>
              <MathCamera keys={[
                { t: k.world - 0.3, x: 960, y: 520, z: 2.2 }, { t: k.world + 1.2, x: 960, y: 520, z: 1.0 }, { t: k.india - 0.2, x: 960, y: 520, z: 1.0 },
                { t: k.india + 1.0, x: IND[0] - 60, y: IND[1], z: 3.2 }, { t: k.e41 + 1, x: IND[0] - 60, y: IND[1], z: 3.4 },
              ]}>
                <path d={WORLD_PATH} fill="#22306B" stroke="#33438A" strokeWidth={1} />
                <path d={INDIA_PATH} fill={saffron > 0.5 ? "#FF9933" : "#2F4C99"} stroke="#FFD23F" strokeWidth={1.4} />
                {PINGS.map(([lo, la], i) => {
                  const [x, y] = mapXY(lo, la);
                  const t0 = k.world + (i < 12 ? 0.1 + i * 0.03 : 0.3 + random(`pg-${i}`) * 1.6);
                  if (t < t0) return null;
                  const ring = ((t - t0) * 0.9) % 1;
                  return <g key={i}><circle cx={x} cy={y} r={10 + ring * 22} fill="none" stroke="#7CF5D3" strokeWidth={2} opacity={0.6 * (1 - ring) * (1 - saffron * 0.7)} /><circle cx={x} cy={y} r={6} fill="#7CF5D3" /></g>;
                })}
              </MathCamera>
            </g>
            {/* the chat window */}
            {shrink < 1 && (
              <g transform={`translate(960 520) scale(${lerp(1, 0.02, shrink)})`} opacity={1 - clamp01((t - (k.world + 0.3)) / 0.3)}>
                <Pop x={0} y={0} t0={k.chat - 0.3}>
                  <rect x={-430} y={-280} width={860} height={560} rx={28} fill="#FFFFFF" filter="url(#sh-l)" />
                  <rect x={-430} y={-280} width={860} height={70} rx={28} fill="#10A37F" />
                  <text x={-390} y={-232} fontSize={30} fontFamily={TITLE} fill="#fff">new chat</text>
                  <rect x={-60} y={-170} width={430} height={66} rx={20} fill="#E8F5E9" />
                  <text x={-40} y={-128} fontSize={28} fontFamily={FLAT_BODY} fill="#1B5E20">write me a poem about rain</text>
                  {Array.from({ length: 4 }, (_, i) => <rect key={i} x={-370} y={-70 + i * 38} width={clamp01((t - (k.chat + 0.2 + i * 0.25)) / 0.3) * (i === 3 ? 260 : 480)} height={16} rx={8} fill="#CFD8DC" />)}
                  <rect x={-390} y={190} width={780} height={60} rx={30} fill="#F1F3F4" />
                  <text x={-360} y={230} fontSize={26} fontFamily={FLAT_BODY} fill="#90A4AE">Message…</text>
                </Pop>
              </g>
            )}
            <Pop x={960} y={150} t0={k.y2022 - 0.1} t1={k.world}>
              <rect x={-170} y={-40} width={340} height={80} rx={40} fill="#10A37F" />
              <text y={14} fontSize={36} fontFamily={TITLE} fill="#fff" textAnchor="middle">30 Nov 2022</text>
            </Pop>
            <Pop x={960} y={880} t0={k.logged} t1={k.india - 0.2}>
              <rect x={-330} y={-44} width={660} height={88} rx={44} fill="#7CF5D3" filter="url(#sh-l)" />
              <text y={15} fontSize={40} fontFamily={TITLE} fill="#0E1230" textAnchor="middle">1 million users in 5 days</text>
            </Pop>
            {/* India: one sentence, many scripts */}
            {t > k.translates - 0.3 && (
              <Pop x={1420} y={480} t0={k.translates - 0.3}>
                <rect x={-380} y={-130} width={760} height={260} rx={24} fill="#FFF8EC" filter="url(#sh-l)" />
                <text y={10} fontSize={58} fontFamily='"Nirmala UI", "Segoe UI", sans-serif' fontWeight={700} fill="#3A1A08" textAnchor="middle" opacity={0.4 + 0.6 * clamp01(((t - k.translates) % 0.42) / 0.12)}>{SCRIPTS[sIdx][0]}</text>
                <text y={80} fontSize={28} fontFamily='"Nirmala UI", "Segoe UI", sans-serif' fill="#B35C00" textAnchor="middle">{SCRIPTS[sIdx][1]}</text>
              </Pop>
            )}
            <Pop x={1420} y={720} t0={k.n22 - 0.1}>
              <rect x={-250} y={-44} width={500} height={88} rx={44} fill="#FF9933" filter="url(#sh-l)" />
              <text y={15} fontSize={38} fontFamily={TITLE} fill="#3A1A08" textAnchor="middle">22 official languages</text>
            </Pop>
          </g>
        )}
      </Svg>
      <Grain opacity={0.06} />
    </Scene>
  );
};

export const P8Sfx: React.FC = () => {
  const k = T();
  return (
    <>
      {Array.from({ length: 8 }, (_, i) => <Sfx key={i} src={SFX.thump} t0={k.language - 0.05 + i * 0.06} dur={0.3} vol={0.18} rate={1.4 + i * 0.05} />)}
      {Array.from({ length: 10 }, (_, i) => <Sfx key={`w${i}`} src={SFX.pop} t0={k.l38 - 0.3 + i * 0.05} dur={0.15} vol={0.1} rate={1.8} />)}
      <Sfx src={SFX.pen} t0={k.every} dur={1.0} vol={0.2} loop rate={1.3} />
      <Sfx src={SFX.pop} t0={k.matter} dur={0.4} vol={0.35} rate={0.9} />
      <Sfx src={SFX.pop} t0={k.bigger1} dur={0.4} vol={0.3} rate={0.9} />
      <Sfx src={SFX.thump} t0={k.bigger2 + 0.2} dur={1.2} vol={0.5} rate={0.6} />
      {[k.essays, k.code, k.poems].map((t0, i) => <Sfx key={`c${i}`} src={SFX.pop} t0={t0 - 0.1} dur={0.3} vol={0.28} rate={1.1 + i * 0.15} />)}
      <Sfx src={SFX.pop} t0={k.chat - 0.3} dur={0.4} vol={0.3} />
      <Sfx src={SFX.pen} t0={k.chat + 0.2} dur={1.0} vol={0.12} rate={1.6} />
      {Array.from({ length: 12 }, (_, i) => <Sfx key={`p${i}`} src={SFX.pop} t0={k.world + 0.1 + i * 0.14} dur={0.15} vol={0.08} rate={1.5 + (i % 4) * 0.15} />)}
      <Sfx src={SFX.pop} t0={k.logged} dur={0.4} vol={0.3} />
      {Array.from({ length: 10 }, (_, i) => <Sfx key={`s${i}`} src={SFX.pop} t0={k.translates + i * 0.42} dur={0.12} vol={0.07} rate={2} />)}
      <Sfx src={SFX.thump} t0={k.n22 - 0.1} dur={0.5} vol={0.35} rate={1.5} />
    </>
  );
};
