import React from "react";
import { random } from "remotion";
import { clamp01, easeOut, FLAT_TITLE as TITLE, FLAT_BODY, useT, lerp, backOut, Defs, Grain, Scene, Svg, Pop, Txt, Draw, Chapter, Sfx, Door, MathCamera } from "../../../math";
import { vt, SFX, ACT2_START } from "../timeline";
import { WORLD_PATH, INDIA_PATH, mapXY } from "../data/worldMap";

// §4 "Could a human still win?" (storyboard shots 2.1-2.5, beats B1-B5).
// 2.1 push-in on the king that falls · 2.2 locked-off shrug · 2.3 CHESS door slams, music cuts, pull back
// 2.4 one big machine -> one phone -> pull back to a lit planet · 2.5 silence, the padlock clicks, ghost doors stay open.

const T = () => ({
  a: ACT2_START, b: vt.at("L020") + 0.2,
  l15: vt.at("L015"), beat: vt.cue("L015", "beat"), champ: vt.cue("L015", "champion"),
  l16: vt.at("L016"), calc: vt.cue("L016", "calculator"), catchUp: vt.cue("L016", "catch"), e16: vt.end("L016"),
  l17: vt.at("L017"), never: vt.cue("L017", "never"), y2006: vt.cue("L017", "2006"), won: vt.cue("L017", "won"), since: vt.cue("L017", "since"),
  l18: vt.at("L018"), machine: vt.cue("L018", "machine"), phone: vt.cue("L018", "phone"), better: vt.cue("L018", "better"), billion: vt.cue("L018", "billion"), e18: vt.end("L018"),
  l19: vt.at("L019"), pattern: vt.cue("L019", "pattern"), closes: vt.cue("L019", "closes"), never2: vt.cue("L019", "never"), e19: vt.end("L019"),
});

const SQ = 80, BX = 640, BY = 225; // board: 8x8, top-left
const sq = (c: number, r: number): [number, number] => [BX + c * SQ + SQ / 2, BY + r * SQ + SQ / 2];
const PIECES: [string, number, number, boolean][] = [
  ["♚", 6, 0, false], ["♜", 3, 0, false], ["♟", 5, 1, false], ["♟", 6, 1, false], ["♟", 7, 2, false], ["♞", 2, 2, false], ["♝", 4, 3, false],
  ["♛", 4, 4, true], ["♘", 5, 2, true], ["♙", 3, 4, true], ["♙", 5, 5, true], ["♖", 0, 7, true], ["♔", 6, 7, true], ["♙", 6, 6, true],
];
const KING = sq(6, 0);

const CITIES: [number, number][] = [
  [77.2, 28.6], [72.9, 19.1], [88.4, 22.6], [80.3, 13.1], [77.6, 13.0], [78.5, 17.4], [75.8, 26.9], [85.1, 25.6], [-74, 40.7], [-118.2, 34], [-87.6, 41.9], [-99.1, 19.4],
  [-46.6, -23.5], [-58.4, -34.6], [-77, -12], [-0.1, 51.5], [2.3, 48.9], [13.4, 52.5], [12.5, 41.9], [-3.7, 40.4], [37.6, 55.8], [28.9, 41], [31.2, 30], [3.4, 6.5],
  [36.8, -1.3], [18.4, -33.9], [28, -26.2], [55.3, 25.2], [46.7, 24.7], [51.4, 35.7], [67, 24.9], [90.4, 23.8], [100.5, 13.8], [106.8, -6.2], [103.8, 1.35], [121, 14.6],
  [116.4, 39.9], [121.5, 31.2], [114.1, 22.4], [127, 37.5], [139.7, 35.7], [151.2, -33.9], [144.9, -37.8], [174.8, -36.8], [-79.4, 43.7], [-123.1, 49.3], [-43.2, -22.9], [32.6, 0.3],
  [44.4, 33.3], [69.2, 41.3], [76.9, 43.2], [104.1, 30.7], [113.3, 23.1], [-70.6, -33.4], [-74.1, 4.7], [-66.9, 10.5], [7.5, 9.1], [-17.4, 14.7], [38.7, 9], [47.5, -18.9],
];
const IND = mapXY(79, 22);

const Board: React.FC<{ k: ReturnType<typeof T> }> = ({ k }) => {
  const t = useT();
  const fall = easeOut((t - k.champ) / 0.55);
  return (
    <g>
      <rect x={BX - 22} y={BY - 22} width={SQ * 8 + 44} height={SQ * 8 + 44} rx={14} fill="#C9A13B" filter="url(#sh-c)" />
      {Array.from({ length: 64 }, (_, i) => {
        const c = i % 8, r = Math.floor(i / 8);
        return <rect key={i} x={BX + c * SQ} y={BY + r * SQ} width={SQ} height={SQ} fill={(c + r) % 2 ? "#2B2A33" : "#EFE6D2"} />;
      })}
      {PIECES.map(([g, c, r, white], i) => {
        const [x, y] = sq(c, r);
        const isK = g === "♚";
        const rot = isK ? 90 * fall : 0;
        const s = backOut((t - (k.a + 0.4 + i * 0.05)) / 0.35);
        if (s <= 0) return null;
        return (
          <g key={i} transform={`translate(${x} ${y + 26}) rotate(${rot}) scale(${s})`}>
            <text y={0} fontSize={70} textAnchor="middle" fill={white ? "#FFF6DF" : "#141218"} stroke={white ? "#141218" : "#C9A13B"} strokeWidth={2} fontFamily="Segoe UI Symbol">{g}</text>
          </g>
        );
      })}
      {/* the shrug: the machine "just searches": a fan of dashed move arrows from the queen */}
      {Array.from({ length: 14 }, (_, i) => {
        const [qx, qy] = sq(4, 4);
        const c = Math.floor(random(`mv-${i}`) * 8), r = Math.floor(random(`mr-${i}`) * 8);
        const [x, y] = sq(c, r);
        return <Draw key={i} d={`M${qx} ${qy} L${x} ${y}`} t0={k.calc - 0.3 + i * 0.07} t1={k.calc + i * 0.07} color="#E0263A" width={4} dash="10 10" fadeAt={k.e16 - 0.1} />;
      })}
    </g>
  );
};

const Cabinet: React.FC = () => {
  const t = useT();
  return (
    <g filter="url(#sh-c)">
      <rect x={-130} y={-230} width={260} height={460} rx={14} fill="#1F3E8C" />
      <rect x={-110} y={-205} width={220} height={60} rx={6} fill="#0E1F4D" />
      {Array.from({ length: 24 }, (_, i) => (
        <circle key={i} cx={-80 + (i % 6) * 32} cy={-110 + Math.floor(i / 6) * 40} r={9} fill={Math.sin(t * 7 + i * 1.7) > 0.2 ? "#FFD23F" : "#3E5BA8"} />
      ))}
      <rect x={-110} y={70} width={220} height={130} rx={6} fill="#173273" />
      <text y={-165} fontSize={26} fontFamily={TITLE} fill="#9DB6FF" textAnchor="middle">DEEP BLUE</text>
    </g>
  );
};

const Phone: React.FC = () => (
  <g filter="url(#sh-c)">
    <rect x={-130} y={-250} width={260} height={500} rx={36} fill="#16161D" />
    <rect x={-112} y={-215} width={224} height={420} rx={14} fill="#F4EEDC" />
    {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-88 + (i % 4) * 44} y={-150 + Math.floor(i / 4) * 44} width={44} height={44} fill={(i + Math.floor(i / 4)) % 2 ? "#3A3846" : "#EFE6D2"} />)}
    <text y={-170} fontSize={22} fontFamily={TITLE} fill="#16161D" textAnchor="middle">free chess app</text>
    <text y={85} fontSize={44} textAnchor="middle" fontFamily="Segoe UI Symbol" fill="#16161D">♚</text>
    <rect x={-60} y={140} width={120} height={36} rx={18} fill="#2EE6A6" />
    <text y={165} fontSize={20} fontFamily={TITLE} fill="#0B3B2E" textAnchor="middle">PLAY</text>
    <rect x={-30} y={226} width={60} height={8} rx={4} fill="#3A3A44" />
  </g>
);

export const P4Chess: React.FC = () => {
  const t = useT();
  const k = T();
  // palette per emotion: warm gold night -> cold steel ("we never did") -> deep navy planet -> steel again
  const cold = clamp01((t - (k.never - 0.1)) / 0.5);
  const navy = clamp01((t - (k.l18 - 0.2)) / 0.5) * (1 - clamp01((t - (k.l19 - 1.0)) / 0.6));
  const bg = navy > 0 ? `rgb(${lerp(lerp(42, 22, cold), 10, navy)},${lerp(lerp(34, 36, cold), 22, navy)},${lerp(lerp(51, 52, cold), 58, navy)})` : `rgb(${lerp(42, 22, cold)},${lerp(34, 36, cold)},${lerp(51, 52, cold)})`;
  const boardO = 1 - clamp01((t - (k.l17 - 0.25)) / 0.3);
  const doorO = clamp01((t - k.e16) / 0.25) * (1 - clamp01((t - (k.l18 - 0.2)) / 0.3)) + clamp01((t - (k.l19 - 0.9)) / 0.4);
  const pocketO = clamp01((t - (k.l18 - 0.2)) / 0.3) * (1 - clamp01((t - (k.l19 - 0.95)) / 0.4));
  // 2.4: cabinet shrinks into a phone, the phone shrinks into India, the planet lights up
  const shrinkCab = easeOut((t - (k.phone - 0.45)) / 0.5);
  const fly = easeOut((t - (k.billion - 0.7)) / 0.9);
  const mapO = clamp01((t - (k.billion - 0.7)) / 0.6);
  const lightOut = clamp01((t - k.never2) / 0.5);
  const lock = clamp01((t - k.closes) / 0.12);
  return (
    <Scene drift a={k.a} b={k.b} cx={640} cy={540} bg={bg}>
      <Svg>
        <Defs id="c" shadow="#000" />
        <rect width={1920} height={1080} fill={bg} />

        {/* 2.1-2.2 the board: push in on the falling king, then a hard cut to the locked-off shrug */}
        {boardO > 0 && (
          <g opacity={boardO}>
            <MathCamera keys={[
              { t: k.a, x: 960, y: 540, z: 0.92 }, { t: k.beat, x: 960, y: 540, z: 1.0 },
              { t: k.champ + 0.5, x: KING[0], y: KING[1] + 60, z: 1.75 }, { t: k.l16 - 0.05, x: KING[0], y: KING[1] + 60, z: 1.82 },
              { t: k.l16, x: 960, y: 540, z: 1.06 },
            ]}>
              <Board k={k} />
            </MathCamera>
            <Pop x={1600} y={300} t0={k.champ + 0.35} rot={4}>
              <rect x={-170} y={-70} width={340} height={140} rx={16} fill="#C9A13B" filter="url(#sh-c)" />
              <text y={-20} fontSize={26} fontFamily={TITLE} fill="#2A2233" textAnchor="middle">DEEP BLUE vs KASPAROV</text>
              <text y={42} fontSize={60} fontFamily={TITLE} fill="#2A2233" textAnchor="middle">3½ – 2½</text>
            </Pop>
            {/* the shrug */}
            <Pop x={1590} y={640} t0={k.catchUp - 0.35} rot={-3}>
              <path d="M-200 -80 h400 a20 20 0 0 1 20 20 v100 a20 20 0 0 1 -20 20 h-300 l-60 50 l10 -50 h-50 a20 20 0 0 1 -20 -20 v-100 a20 20 0 0 1 20 -20 z" fill="#FFF6DF" filter="url(#sh-c)" />
              <text y={-18} fontSize={34} fontFamily={TITLE} fill="#2A2233" textAnchor="middle">"Just a calculator."</text>
              <text y={34} fontSize={34} fontFamily={TITLE} fill="#2A2233" textAnchor="middle">"We'll catch up."</text>
            </Pop>
          </g>
        )}

        {/* 2.3 + 2.5 the CHESS door in the dark */}
        {doorO > 0 && (
          <g opacity={Math.min(1, doorO)}>
            <MathCamera keys={[
              { t: k.e16, x: 600, y: 520, z: 1.3 }, { t: k.never, x: 600, y: 520, z: 1.3 }, { t: k.never + 1.3, x: 600, y: 520, z: 1.02 }, { t: k.l18, x: 660, y: 500, z: 0.8 },
              { t: k.l19 - 0.9, x: 600, y: 520, z: 1.2 }, { t: k.pattern, x: 600, y: 520, z: 1.2 }, { t: k.pattern + 1.4, x: 1000, y: 540, z: 1.0 },
              { t: k.closes - 0.6, x: 900, y: 545, z: 1.1 }, { t: k.closes + 0.3, x: 690, y: 560, z: 1.55 }, { t: k.e19 + 1.5, x: 690, y: 560, z: 1.62 },
            ]}>
              {/* a bare bulb, set swinging by the slam: its light pool sways across the wall */}
              {(() => {
                const a = Math.max(0, t - k.never);
                const sw = Math.sin(a * 1.9) * 220 * Math.exp(-a * 0.05) * (t > k.never ? 1 : 0);
                return (
                  <g opacity={t > k.never ? 1 - lightOut * 0.6 : 0}>
                    <defs><radialGradient id="bulbPool"><stop offset="0" stopColor="#FFE7A8" stopOpacity={0.32} /><stop offset="1" stopColor="#FFE7A8" stopOpacity={0} /></radialGradient></defs>
                    <ellipse cx={600 + sw} cy={470} rx={430} ry={380} fill="url(#bulbPool)" />
                    <line x1={600} y1={-200} x2={600 + sw * 0.55} y2={150} stroke="#5A6577" strokeWidth={3} />
                    <circle cx={600 + sw * 0.55} cy={162} r={14} fill="#FFE7A8" filter="url(#glow-c)" />
                  </g>
                );
              })()}
              {/* light leaking under the shut door until "never" */}
              <rect x={440} y={778} width={320} height={10} fill="#FFD27A" opacity={(t > k.never ? 1 : 0) * (1 - lightOut)} filter="url(#glow-c)" />
              <Door x={440} y={260} w={320} h={520} tClose={k.never} label="CHESS" color="#3B4656" frame="#9AA6B5" id="c" fontSize={44} />
              {/* ghost doors: still open, light pouring out — which one is next? */}
              {[980, 1250, 1520].map((x, i) => (
                <g key={x} opacity={clamp01((t - (k.pattern + 0.2 + i * 0.2)) / 0.4) * 0.9}>
                  <Door x={x} y={400} w={190} h={380} tClose={9999} label="?" color="#5A6577" frame="#6D7888" id="c" />
                  <text x={x + 95} y={370} fontSize={48} fontFamily={TITLE} fill="#9AA6B5" textAnchor="middle">?</text>
                </g>
              ))}
              {/* padlock at the handle */}
              <Pop x={702} y={600} t0={k.closes - 0.55}>
                <path d={`M-26 ${-10 - 22 * (1 - lock)} v-22 a26 26 0 0 1 52 0 v${22 + 22 * (1 - lock)}`} stroke="#C9A13B" strokeWidth={10} fill="none" />
                <rect x={-36} y={-10} width={72} height={58} rx={10} fill="#C9A13B" filter="url(#sh-c)" />
                <circle cy={16} r={8} fill="#5A4410" />
              </Pop>
              <Txt x={600} y={850} t0={k.y2006 - 0.1} t1={k.l18 - 0.3} size={36} color="#C7D1DD" font={TITLE} anchor="middle">last big match: 2006 · machine won</Txt>
              {/* dust still hanging in the air after the slam */}
              {t > k.never && t < k.l18 && Array.from({ length: 34 }, (_, i) => {
                const a = t - k.never, r = random(`du-${i}`), r2 = random(`dv-${i}`);
                return <circle key={`du${i}`} cx={300 + r * 620 + 40 * Math.sin(a * (0.6 + r2) + i)} cy={820 - ((a * (14 + 30 * r2) + r * 500) % 600)} r={3 + 4 * r2} fill="#E7ECF2" opacity={0.5 * clamp01(a / 0.6)} />;
              })}
              {/* the last big match, as a scorecard pinned beside the door */}
              <Pop x={1010} y={470} t0={k.y2006 - 0.2} t1={k.l18 - 0.3} rot={3}>
                <rect x={-180} y={-90} width={360} height={180} rx={14} fill="#E7ECF2" filter="url(#sh-c)" />
                <text y={-42} fontSize={26} fontFamily={TITLE} fill="#3B4656" textAnchor="middle">BONN · 2006</text>
                <text x={-80} y={20} fontSize={30} fontFamily={TITLE} fill="#3B4656" textAnchor="middle">Kramnik</text>
                <text x={80} y={20} fontSize={30} fontFamily={TITLE} fill="#3B4656" textAnchor="middle">Deep Fritz</text>
                <text x={-80} y={70} fontSize={40} fontFamily={TITLE} fill="#8A93A0" textAnchor="middle">2</text>
                <text x={80} y={70} fontSize={40} fontFamily={TITLE} fill="#E0263A" textAnchor="middle">4</text>
              </Pop>
              {/* cobweb: nobody has tried since */}
              {[0, 1, 2, 3, 4].map((i) => {
                const a = (i / 4) * (Math.PI / 2);
                return <Draw key={i} d={`M424 244 L${424 + Math.cos(a) * 150} ${244 + Math.sin(a) * 150}`} t0={k.since - 0.1 + i * 0.05} t1={k.since + 0.4 + i * 0.05} color="#DDE3EA" width={2.5} />;
              })}
              {[50, 95, 140].map((r, i) => <Draw key={`w${i}`} d={`M${424 + r} 244 A${r} ${r} 0 0 1 424 ${244 + r}`} t0={k.since + 0.3 + i * 0.1} t1={k.since + 0.8 + i * 0.1} color="#DDE3EA" width={2.5} />)}
            </MathCamera>
          </g>
        )}

        {/* 2.4 one big machine -> one phone -> a billion phones */}
        {pocketO > 0 && (
          <g opacity={pocketO}>
            <g opacity={mapO}>
              <MathCamera keys={[{ t: k.billion - 0.7, x: IND[0], y: IND[1], z: 3.4 }, { t: k.billion + 1.6, x: 960, y: 520, z: 1.0 }, { t: k.e18 + 2, x: 960, y: 520, z: 0.97 }]}>
                <path d={WORLD_PATH} fill="#22346B" stroke="#33498A" strokeWidth={1} />
                <path d={INDIA_PATH} fill="#2F4C99" stroke="#FFD23F" strokeWidth={1.6} />
                {CITIES.map(([lo, la], i) => {
                  const [x, y] = mapXY(lo, la);
                  const t0 = k.billion - 0.5 + (i < 8 ? i * 0.04 : 0.4 + random(`ct-${i}`) * 2.2);
                  if (t < t0) return null;
                  const ring = ((t - t0) * 0.8) % 1;
                  return (
                    <g key={i}>
                      <circle cx={x} cy={y} r={14 + ring * 26} fill="none" stroke="#FFD23F" strokeWidth={2} opacity={0.6 * (1 - ring)} />
                      <circle cx={x} cy={y} r={7 * backOut((t - t0) / 0.3)} fill="#FFD23F" />
                    </g>
                  );
                })}
              </MathCamera>
            </g>
            <g transform={`translate(960 ${lerp(520, 540, fly)}) scale(${(1 - shrinkCab) * lerp(1.0, 1.18, clamp01((t - k.l18) / (k.phone - k.l18)))})`} opacity={1 - shrinkCab}>
              {shrinkCab < 1 && <Cabinet />}
            </g>
            <Txt x={960} y={835} t0={k.machine - 0.2} t1={k.phone - 0.3} size={32} color="#9DB6FF" font={TITLE} anchor="middle">1997 · a whole room · 1.4 tonnes</Txt>
            {t > k.phone - 0.25 && (
              <g transform={`translate(${lerp(820, 960, fly)} ${lerp(520, 520, fly)}) scale(${backOut((t - (k.phone - 0.25)) / 0.4) * lerp(1.3, 0.035, fly)})`} opacity={1 - clamp01((t - (k.billion + 0.5)) / 0.4)}>
                <Phone />
              </g>
            )}
            {/* the ladder: phone app above the world champion */}
            <g opacity={1 - clamp01((t - (k.billion - 0.8)) / 0.3)}>
              {[{ l: "world champion", v: "≈2,830", h: 283, c: "#9DB6FF", d: 0 }, { l: "phone app", v: "3,000+", h: 380, c: "#FFD23F", d: 0.35 }].map((b, i) => {
                const p = easeOut((t - (k.better - 0.2 + b.d)) / 0.6);
                if (p <= 0) return null;
                const x = 1110 + i * 190, base = 800;
                return (
                  <g key={i}>
                    <rect x={x} y={base - b.h * p} width={140} height={b.h * p} rx={10} fill={b.c} filter="url(#sh-c)" />
                    <text x={x + 70} y={base - b.h * p - 18} fontSize={34} fontFamily={TITLE} fill="#fff" textAnchor="middle">{b.v}</text>
                    <text x={x + 70} y={base + 40} fontSize={24} fontFamily={FLAT_BODY} fontWeight={700} fill="#C7D1F5" textAnchor="middle">{b.l}</text>
                  </g>
                );
              })}
              <Txt x={1300} y={300} t0={k.better} size={26} color="#C7D1F5" font={TITLE} anchor="middle">chess rating</Txt>
            </g>
            <Pop x={960} y={880} t0={k.billion + 0.1}>
              <rect x={-250} y={-42} width={500} height={84} rx={42} fill="#FFD23F" filter="url(#sh-c)" />
              <text y={14} fontSize={40} fontFamily={TITLE} fill="#16161D" textAnchor="middle">~1 billion phones</text>
            </Pop>
          </g>
        )}

        <Chapter id="c" t0={k.a + 0.5} t1={k.l17 - 0.3} bg="#C9A13B" fg="#2A2233">Could a human still win?</Chapter>
        <Txt x={110} y={200} t0={k.l15 + 0.1} t1={k.l17 - 0.3} size={28} color="#E8D9A8" font={TITLE}>1997 · Deep Blue vs Garry Kasparov</Txt>
      </Svg>
      <Grain opacity={0.06} />
    </Scene>
  );
};

export const P4Sfx: React.FC = () => {
  const k = T();
  return (
    <>
      {PIECES.map((_, i) => <Sfx key={i} src={SFX.pop} t0={k.a + 0.4 + i * 0.05} dur={0.2} vol={0.12} rate={1.6} />)}
      <Sfx src={SFX.thump} t0={k.champ + 0.4} dur={0.6} vol={0.4} rate={1.4} />
      <Sfx src={SFX.pop} t0={k.champ + 0.35} dur={0.4} vol={0.3} />
      {Array.from({ length: 7 }, (_, i) => <Sfx key={`m${i}`} src={SFX.pen} t0={k.calc - 0.3 + i * 0.14} dur={0.15} vol={0.12} rate={1.8} />)}
      <Sfx src={SFX.pop} t0={k.catchUp - 0.35} dur={0.4} vol={0.25} rate={0.9} />
      {/* the slam: music dips out here (MUSIC_DIPS) */}
      <Sfx src={SFX.thump} t0={k.never} dur={1.0} vol={0.75} rate={0.7} />
      <Sfx src={SFX.thump} t0={k.never + 0.03} dur={0.8} vol={0.4} rate={0.5} />
      <Sfx src={SFX.pen} t0={k.since - 0.1} dur={0.9} vol={0.1} rate={0.5} />
      <Sfx src={SFX.pop} t0={k.l18 - 0.1} dur={0.4} vol={0.3} rate={0.6} />
      <Sfx src={SFX.pop} t0={k.phone - 0.25} dur={0.4} vol={0.35} rate={1.2} />
      <Sfx src={SFX.pop} t0={k.better - 0.2} dur={0.3} vol={0.25} />
      <Sfx src={SFX.pop} t0={k.better + 0.15} dur={0.3} vol={0.25} rate={1.3} />
      {Array.from({ length: 14 }, (_, i) => <Sfx key={`p${i}`} src={SFX.pop} t0={k.billion - 0.5 + i * 0.17} dur={0.2} vol={0.08 + 0.01 * (i % 3)} rate={1.4 + (i % 5) * 0.15} />)}
      {/* silence before the lock, then one click */}
      <Sfx src={SFX.pop} t0={k.closes - 0.55} dur={0.3} vol={0.2} rate={0.8} />
      <Sfx src={SFX.thump} t0={k.closes} dur={0.4} vol={0.5} rate={2.2} />
    </>
  );
};
