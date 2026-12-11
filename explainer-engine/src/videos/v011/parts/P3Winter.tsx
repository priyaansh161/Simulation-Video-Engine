import React from "react";
import { random } from "remotion";
import { clamp01, easeOut, FLAT_TITLE as TITLE, useT, lerp, Defs, Grain, Scene, Svg, Pop, Txt, Draw, Chapter, Sfx } from "../../../math";
import { vt, SFX, ACT1_END } from "../timeline";

// §3 "Why did it stall?" — promises outrun the machine, the money freezes twice, one flame survives:
// "let the machine learn from examples". Ends the act with the frost cracking around the flame.

const T = () => {
  const l13 = vt.at("L013"), l14 = vt.at("L014"), e14 = vt.end("L014");
  return {
    a: l13 - 0.9, b: ACT1_END + 0.2,
    l13, l14, e14,
    machines: vt.cue("L013", "machines"), twice: vt.cue("L013", "twice"), froze: vt.cue("L013", "froze"),
    alive: vt.cue("L014", "alive"), rules: vt.cue("L014", "rules"), learn: vt.cue("L014", "learn"), examples: vt.cue("L014", "examples"),
  };
};

const tx = (yr: number) => 260 + (yr - 1960) * (1400 / 40); // mini timeline 1960-2000

const Flame: React.FC<{ s: number }> = ({ s }) => {
  const t = useT();
  const w = 1 + 0.06 * Math.sin(t * 9) + 0.04 * Math.sin(t * 23);
  return (
    <g transform={`scale(${s})`}>
      <circle r={110} fill="#FFB347" opacity={0.18 + 0.05 * Math.sin(t * 5)} />
      <path d={`M0 ${-120 * w} C 50 -60, 70 -10, 50 30 C 35 60, -35 60, -50 30 C -70 -10, -40 -50, 0 ${-120 * w} Z`} fill="#FF6A3D" />
      <path d={`M0 ${-70 * w} C 25 -35, 35 0, 22 22 C 12 38, -12 38, -22 22 C -35 0, -20 -30, 0 ${-70 * w} Z`} fill="#FFD23F" />
      <rect x={-46} y={44} width={92} height={22} rx={8} fill="#5A3A20" />
    </g>
  );
};

const Net: React.FC<{ k: ReturnType<typeof T> }> = ({ k }) => {
  const t = useT();
  const L = [[0, 1, 2], [0, 1, 2, 3], [0, 1]].map((col, ci) => col.map((r) => ({ x: 1280 + ci * 210, y: 560 + (r - (col.length - 1) / 2) * 105 })));
  const edges: [number, number, number, number][] = [];
  for (let c = 0; c < 2; c++) L[c].forEach((a) => L[c + 1].forEach((b) => edges.push([a.x, a.y, b.x, b.y])));
  const t0 = k.learn - 0.2;
  return (
    <g>
      {edges.map(([x1, y1, x2, y2], i) => <Draw key={i} d={`M${x1} ${y1} L${x2} ${y2}`} t0={t0 + i * 0.02} t1={t0 + 0.5 + i * 0.02} color="#9FD2F2" width={3} />)}
      {L.flat().map((n, i) => <Pop key={i} x={n.x} y={n.y} t0={t0 + 0.1 + i * 0.05}><circle r={22} fill="#fff" stroke="#3A78A8" strokeWidth={5} /></Pop>)}
      {/* signals flowing through */}
      {t > t0 + 0.8 && edges.map(([x1, y1, x2, y2], i) => {
        const ph = ((t - t0 - 0.8) * 1.1 + random(`sg-${i}`)) % 1;
        return <circle key={`s${i}`} cx={lerp(x1, x2, ph)} cy={lerp(y1, y2, ph)} r={6} fill="#FFD23F" opacity={0.9} />;
      })}
      {/* examples feeding in */}
      {["🐱", "🐱", "🐶"].map((e, i) => (
        <Pop key={`e${i}`} x={1130} y={455 + i * 105} t0={k.examples - 0.1 + i * 0.12}>
          <rect x={-38} y={-38} width={76} height={76} rx={12} fill="#fff" filter="url(#sh-w)" />
          <text y={18} fontSize={46} textAnchor="middle">{e}</text>
        </Pop>
      ))}
    </g>
  );
};

export const P3Winter: React.FC = () => {
  const t = useT();
  const k = T();
  const freeze = clamp01((t - (k.froze - 0.3)) / 1.0);
  const part1Out = clamp01((t - (k.l14 - 0.3)) / 0.4);
  const crack = clamp01((t - (k.e14 + 0.2)) / 2.4);
  const warm = clamp01((t - (k.e14 + 1.2)) / 2.0);
  const bars = [1, 0.9, 0.75, 0.5, 0.95, 0.4];
  return (
    <Scene drift a={k.a} b={k.b} cx={960} cy={520} bg={`linear-gradient(180deg, ${freeze > 0.5 ? "#CFE6F5" : "#E3F1FA"} 0%, #7FA9CC 100%)`}>
      <Svg>
        <Defs id="w" shadow="#2D5577" />
        <Chapter id="w" t0={k.a + 0.5} bg="#2D5577" fg="#FFFFFF">Why did it stall?</Chapter>

        {/* promises outrun the machine */}
        <g opacity={1 - part1Out}>
          {["THINK!", "TALK!", "TRANSLATE!", "SEE!"].map((w, i) => {
            const t0 = k.l13 + 0.2 + i * 0.25;
            const x = lerp(260, 820 + i * 240, easeOut((t - t0) / 1.6));
            if (t < t0) return null;
            return (
              <g key={w} transform={`translate(${x} ${300 + (i % 2) * 70})`} filter="url(#sh-w)">
                <rect x={-95} y={-34} width={190} height={68} rx={34} fill="#FF7AB8" />
                <text y={12} fontSize={30} fontFamily={TITLE} fill="#fff" textAnchor="middle">{w}</text>
              </g>
            );
          })}
          <g transform={`translate(${lerp(170, 360, clamp01((t - k.l13) / 4))} 470)`} filter="url(#sh-w)">
            <rect x={-80} y={-60} width={160} height={110} rx={12} fill="#6E7F8F" />
            <rect x={-60} y={-44} width={120} height={50} rx={6} fill="#3E4C59" />
            <circle cx={-48} cy={58} r={18} fill="#2E3A44" /><circle cx={48} cy={58} r={18} fill="#2E3A44" />
            <text x={0} y={-80} fontSize={24} fontFamily={TITLE} fill="#2D5577" textAnchor="middle">the machines</text>
          </g>
          {/* funding bars freezing */}
          <g transform="translate(1180 760)">
            <Txt x={0} y={-330} t0={k.twice - 0.2} size={26} color="#2D5577" font={TITLE}>MONEY FOR AI</Txt>
            {bars.map((h, i) => {
              const grow = easeOut((t - (k.twice - 0.2 + i * 0.06)) / 0.5);
              const hh = 260 * h * grow * (1 - 0.65 * freeze * (i >= 3 ? 1 : 0.6));
              return (
                <g key={i}>
                  <rect x={i * 90} y={-hh} width={66} height={hh} rx={6} fill={freeze > 0 ? `rgb(${Math.round(lerp(255, 190, freeze))},${Math.round(lerp(196, 225, freeze))},${Math.round(lerp(71, 245, freeze))})` : "#FFC447"} />
                  {freeze > 0 && <rect x={i * 90 - 4} y={-hh - 10} width={74} height={14} rx={7} fill="#fff" opacity={freeze} />}
                </g>
              );
            })}
          </g>
        </g>

        {/* mini timeline with the two winters (stays) */}
        <g opacity={clamp01((t - (k.twice - 0.3)) / 0.4)}>
          <line x1={tx(1960)} x2={tx(2000)} y1={880} y2={880} stroke="#2D5577" strokeWidth={5} />
          {[1960, 1970, 1980, 1990, 2000].map((y) => <text key={y} x={tx(y)} y={918} fontSize={24} fontFamily={TITLE} fill="#2D5577" textAnchor="middle">{y}</text>)}
          {[[1974, 1980, k.twice + 0.05], [1987, 1993, k.twice + 0.45]].map(([y0, y1, t0], i) => {
            const p = easeOut((t - t0) / 0.4);
            return (
              <g key={i} opacity={p}>
                <rect x={tx(y0)} y={846} width={(tx(y1) - tx(y0)) * p} height={34} rx={8} fill="#FFFFFF" stroke="#9FD2F2" strokeWidth={3} />
                <text x={(tx(y0) + tx(y1)) / 2} y={835} fontSize={24} fontFamily={TITLE} fill="#2D5577" textAnchor="middle">❄ AI winter</text>
              </g>
            );
          })}
        </g>

        {/* frost creeping in from the edges */}
        {freeze > 0 && Array.from({ length: 22 }, (_, i) => {
          const side = i % 4, r = random(`fr-${i}`);
          const len = 40 + 140 * r * freeze;
          const x = side === 0 ? 0 : side === 1 ? 1920 : r * 1920, y = side === 2 ? 0 : side === 3 ? 1080 : random(`fy-${i}`) * 1080;
          const ang = side === 0 ? 0 : side === 1 ? 180 : side === 2 ? 90 : -90;
          return <g key={i} transform={`translate(${x} ${y}) rotate(${ang + (r - 0.5) * 50})`} opacity={0.7 * freeze * (1 - crack)}><path d={`M0 0 L${len} 0 M${len * 0.5} 0 l${len * 0.25} -${len * 0.2} M${len * 0.5} 0 l${len * 0.25} ${len * 0.2}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" /></g>;
        })}

        {/* the flame that stayed lit */}
        <g transform="translate(640 540)">
          <Pop x={0} y={0} t0={k.l14 - 0.1}>
            <Flame s={1 + 0.5 * crack} />
          </Pop>
          <Txt x={0} y={150} t0={k.l14 + 0.3} size={34} color="#2D5577" font={TITLE} anchor="middle">neural networks</Txt>
        </g>
        {/* don't write the rules */}
        <Pop x={1000} y={360} t0={k.rules - 0.5} t1={k.learn - 0.2} rot={-4}>
          <g transform="scale(1.4)">
          <rect x={-90} y={-60} width={180} height={120} rx={10} fill="#8C5A3C" filter="url(#sh-w)" />
          <rect x={-78} y={-50} width={156} height={100} rx={6} fill="#F4E6C6" />
          {Array.from({ length: 4 }, (_, i) => <rect key={i} x={-62} y={-34 + i * 22} width={i === 3 ? 70 : 124} height={8} fill="#C9A979" />)}
          <text y={-80} fontSize={26} fontFamily={TITLE} fill="#2D5577" textAnchor="middle">RULES</text>
          {t > k.rules && <path d="M-90 -60 L90 60 M90 -60 L-90 60" stroke="#E0263A" strokeWidth={12} strokeLinecap="round" />}
          </g>
        </Pop>
        <Net k={k} />

        {/* frost cracks open around the flame */}
        {crack > 0 && Array.from({ length: 9 }, (_, i) => {
          const a = (i / 9) * Math.PI * 2 + 0.3;
          const len = 120 + 260 * random(`ck-${i}`);
          const d = `M${640 + Math.cos(a) * 120} ${540 + Math.sin(a) * 120} l${Math.cos(a) * len * 0.5} ${Math.sin(a) * len * 0.5} l${Math.cos(a + 0.4) * len * 0.3} ${Math.sin(a + 0.4) * len * 0.3} l${Math.cos(a - 0.3) * len * 0.3} ${Math.sin(a - 0.3) * len * 0.3}`;
          return <Draw key={i} d={d} t0={k.e14 + 0.2 + i * 0.08} t1={k.e14 + 1.0 + i * 0.08} color="#FFFFFF" width={5} />;
        })}
        <rect width={1920} height={1080} fill="#FFB347" opacity={0.18 * warm} />
      </Svg>
      <Grain opacity={0.06} />
    </Scene>
  );
};

export const P3Sfx: React.FC = () => {
  const k = T();
  return (
    <>
      {[0, 1, 2, 3].map((i) => <Sfx key={i} src={SFX.pop} t0={k.l13 + 0.2 + i * 0.25} dur={0.3} vol={0.25} rate={1.2 + i * 0.1} />)}
      {Array.from({ length: 6 }, (_, i) => <Sfx key={`b${i}`} src={SFX.pen} t0={k.twice - 0.2 + i * 0.06} dur={0.4} vol={0.1} />)}
      <Sfx src={SFX.thump} t0={k.twice + 0.05} dur={0.6} vol={0.35} rate={1.3} />
      <Sfx src={SFX.thump} t0={k.twice + 0.45} dur={0.6} vol={0.35} rate={1.3} />
      <Sfx src={SFX.pen} t0={k.froze - 0.3} dur={1.0} vol={0.22} loop rate={0.6} />
      <Sfx src={SFX.pop} t0={k.l14 - 0.1} dur={0.5} vol={0.4} rate={0.8} />
      <Sfx src={SFX.pop} t0={k.rules - 0.5} dur={0.4} vol={0.3} />
      <Sfx src={SFX.thump} t0={k.rules} dur={0.5} vol={0.4} rate={1.5} />
      <Sfx src={SFX.pen} t0={k.learn - 0.2} dur={0.7} vol={0.18} loop />
      {[0, 1, 2].map((i) => <Sfx key={`e${i}`} src={SFX.pop} t0={k.examples - 0.1 + i * 0.12} dur={0.3} vol={0.25} rate={1.4} />)}
      <Sfx src={SFX.pen} t0={k.e14 + 0.2} dur={1.6} vol={0.3} loop rate={0.5} />
      {Array.from({ length: 5 }, (_, i) => <Sfx key={`c${i}`} src={SFX.pop} t0={k.e14 + 0.3 + i * 0.18} dur={0.2} vol={0.18} rate={0.6} />)}
    </>
  );
};
