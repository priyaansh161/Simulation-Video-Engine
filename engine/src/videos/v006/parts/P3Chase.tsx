import React, { useMemo } from "react";
import { LineSketch, DrawLine, DrawPath, Dot, Label, Title, SubHeadings, Tex, M, MFONT, clamp01, circlePath, polygonPath, regularPolygon, samplePath, morphPath } from "../../../math";
import { INDIA_BOX, INDIA_PATH } from "../data/indiaPath";
import { SKETCH_ARCHIMEDES } from "../data/sketch_archimedes";
import { SKETCH_JONES } from "../data/sketch_jones";
import { vt } from "../timeline";
import { useT, Window } from "../common";

const c = vt.cue;
// number line 3.10 → 3.17 across the top band
const NL = { x0: 200, x1: 1720, y: 300, v0: 3.1, v1: 3.17 };
const nx = (v: number) => NL.x0 + ((v - NL.v0) / (NL.v1 - NL.v0)) * (NL.x1 - NL.x0);

/** Inscribed + circumscribed polygons that double their sides at the given times (6 → 96). */
const Squeeze: React.FC<{ cx: number; cy: number; r: number; steps: number[] }> = ({ cx, cy, r, steps }) => {
  const t = useT();
  const ns = [6, 12, 24, 48, 96];
  const shapes = useMemo(() => ns.map((n) => ({
    inn: samplePath(polygonPath(regularPolygon(cx, cy, r, n)), 192),
    out: samplePath(polygonPath(regularPolygon(cx, cy, r / Math.cos(Math.PI / n), n)), 192),
  })), [cx, cy, r]);
  let k = 0;
  while (k < steps.length - 1 && t >= steps[k + 1]) k++;
  const nxt = Math.min(k + 1, ns.length - 1);
  const p = k + 1 < steps.length ? clamp01((t - steps[k + 1] + 0.45) / 0.45) : 0;
  const e = p * p * (3 - 2 * p);
  if (t < steps[0]) return null;
  const o = clamp01((t - steps[0]) / 0.4);
  const n = e > 0.5 ? ns[nxt] : ns[k];
  return (
    <g opacity={o}>
      <path d={morphPath(shapes[k].out, shapes[nxt].out, e)} fill="none" stroke={M.coral} strokeWidth={4} />
      <path d={morphPath(shapes[k].inn, shapes[nxt].inn, e)} fill="none" stroke={M.amber} strokeWidth={4} />
      <text x={cx} y={cy + r + 90} textAnchor="middle" fontFamily={MFONT.mono} fontSize={44} fill={M.white}>{n} sides</text>
    </g>
  );
};

/** Era dot on the number line with a label above/below. */
const Era: React.FC<{ v: number; t0: number; label: string; sub: string; up?: boolean; color?: string }> = ({ v, t0, label, sub, up, color = M.amber }) => (
  <g>
    <Dot x={nx(v)} y={NL.y} t0={t0} color={color} r={12} />
    <Label x={nx(v)} y={up ? NL.y - 70 : NL.y + 62} t0={t0 + 0.1} size={32} anchor="middle" color={color}>{label}</Label>
    <Label x={nx(v)} y={up ? NL.y - 34 : NL.y + 98} t0={t0 + 0.2} size={26} anchor="middle" color={M.dim} mono>{sub}</Label>
  </g>
);

/** Log-scale digits counter (1,000 → 314 trillion). */
const DigitsRecord: React.FC<{ x: number; y: number; t0: number; t1: number }> = ({ x, y, t0, t1 }) => {
  const t = useT();
  if (t < t0) return null;
  const p = clamp01((t - t0) / (t1 - t0));
  const e = 1 - Math.pow(1 - p, 2);
  const v = Math.round(Math.pow(10, 3 + e * (Math.log10(314e12) - 3)));
  return <text x={x} y={y} textAnchor="middle" fontFamily={MFONT.mono} fontSize={92} fill={M.white} opacity={clamp01((t - t0) / 0.3)}>{v.toLocaleString("en-US")}</text>;
};

/** Partial sums 4(1 - 1/3 + 1/5 ...) zig-zagging in on pi, on a small number line. */
const SeriesWalk: React.FC<{ x0: number; x1: number; y: number; t0: number; t1: number }> = ({ x0, x1, y, t0, t1 }) => {
  const t = useT();
  if (t < t0) return null;
  const v0 = 2.6, v1 = 4.1, X = (v: number) => x0 + ((v - v0) / (v1 - v0)) * (x1 - x0);
  const terms = Math.min(40, Math.floor(1 + clamp01((t - t0) / (t1 - t0)) * 40));
  let s = 0; const pts: number[] = [];
  for (let i = 0; i < terms; i++) { s += (i % 2 ? -4 : 4) / (2 * i + 1); pts.push(s); }
  return (
    <g>
      <line x1={x0} y1={y} x2={x1} y2={y} stroke={M.dim} strokeWidth={2} />
      <line x1={X(Math.PI)} y1={y - 26} x2={X(Math.PI)} y2={y + 26} stroke={M.white} strokeWidth={3} strokeDasharray="6 6" />
      <text x={X(Math.PI)} y={y + 64} textAnchor="middle" fontFamily={MFONT.serif} fontSize={36} fill={M.white}>π</text>
      {pts.slice(0, -1).map((v, i) => <circle key={i} cx={X(v)} cy={y} r={5} fill={M.cyan} opacity={0.15 + 0.5 * (i / pts.length)} />)}
      <circle cx={X(pts[pts.length - 1])} cy={y} r={10} fill={M.cyan} />
    </g>
  );
};

// 3. The 4,000-year chase (~55 s)
export const P3Chase: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const a12 = vt.at("L012"), a14 = vt.at("L014"), a15 = vt.at("L015"), a16 = vt.at("L016"), a17 = vt.at("L017");
  const piT = a12 + 0.6;
  const steps = [c("L014", "trap"), c("L014", "Squeeze"), c("L014", "sides"), c("L014", "until"), c("L014", "hide")];
  const kx = (lon: number) => 1180 + (lon - INDIA_BOX.lon0) * INDIA_BOX.k * 0.62, ky = (lat: number) => 300 + (INDIA_BOX.lat1 - lat) * INDIA_BOX.ky * 0.62;
  return (
    <Window t0={start} t1={end}>
      <Title t0={start + 0.3}>Chasing π</Title>
      <SubHeadings items={[
        { text: "4,000 years of getting closer", t0: a12, t1: a14 - 0.2 },
        { text: "Archimedes: trap the circle", t0: a14, t1: a15 - 0.2 },
        { text: "China: seven decimals", t0: a15, t1: a16 - 0.2 },
        { text: "Kerala: a sum that never stops", t0: a16, t1: vt.end("L016") + 0.3 },
        { text: "A name for it", t0: vt.end("L016") + 0.5, t1: a17 - 0.2 },
        { text: "Then came computers", t0: a17 },
      ]} />

      {/* the number line holds through Babylon, Archimedes and Zu; it clears before Kerala gets the stage */}
      <Window t0={a12 - 0.3} t1={a16 - 0.1}>
        <DrawLine x1={NL.x0} y1={NL.y} x2={NL.x1} y2={NL.y} t0={a12 - 0.3} t1={a12 + 0.6} color={M.dim} width={3} sparks={false} />
        {[3.1, 3.11, 3.12, 3.13, 3.14, 3.15, 3.16, 3.17].map((v, i) => (
          <g key={v}>
            <DrawLine x1={nx(v)} y1={NL.y - 12} x2={nx(v)} y2={NL.y + 12} t0={a12 + 0.1 * i} t1={a12 + 0.1 * i + 0.2} color={M.dim} width={2} sparks={false} silent />
            <Label x={nx(v)} y={NL.y + 150} t0={a12 + 0.1 * i} size={22} anchor="middle" color="#555" mono>{v.toFixed(2)}</Label>
          </g>
        ))}
        <DrawLine x1={nx(Math.PI)} y1={NL.y - 40} x2={nx(Math.PI)} y2={NL.y + 40} t0={piT} t1={piT + 0.4} color={M.white} width={3} sparks={false} />
        <Label x={nx(Math.PI) + 14} y={NL.y + 56} t0={piT} size={36}>π</Label>
        <Era v={3.125} t0={c("L013", "Babylon")} label="Babylon" sub="~1900–1680 BCE · 25/8" />
        <Era v={3.1408} t0={c("L014", "hide") - 0.4} label="" sub="" color={M.amber} />
        <Era v={3.1429} t0={c("L014", "hide") - 0.2} label="Archimedes" sub="~250 BCE" up color={M.coral} />
        <Era v={3.1415927} t0={c("L015", "pinned")} label="" sub="" color={M.cyan} />
      </Window>

      {/* Babylon */}
      <Window t0={c("L013", "Babylon") - 0.2} t1={a14 - 0.1}>
        <Tex tex={String.raw`\frac{25}{8} = 3.125`} x={960} y={620} t0={c("L013", "three") - 0.2} size={84} anchor="middle" color={M.amber} />
        <Label x={960} y={790} t0={c("L013", "Close")} size={40} anchor="middle" color={M.dim}>off by about half a percent</Label>
      </Window>

      {/* Archimedes squeeze */}
      <Window t0={a14 - 0.1} t1={a15 + 1.0}>
        <DrawPath d={circlePath(470, 640, 180)} t0={a14 + 0.2} t1={a14 + 1.2} color={M.cyan} width={6} />
        <Squeeze cx={470} cy={640} r={180} steps={steps} />
        <LineSketch data={SKETCH_ARCHIMEDES} x={1500} y={490} height={340} t0={a14} t1={a14 + 2.6} />
        <Label x={1640} y={838} t0={a14 + 1.0} size={22} anchor="middle" color={M.dim}>Archimedes, as imagined by Domenico Fetti, c. 1620</Label>
        <Tex tex={String.raw`\frac{223}{71} < \pi < \frac{22}{7}`} x={1030} y={600} t0={c("L014", "hide") - 0.3} size={72} anchor="middle" />
        <Label x={1030} y={760} t0={c("L014", "hide") + 0.6} size={32} anchor="middle" color={M.dim}>96 sides: 3.1408 &lt; π &lt; 3.1429</Label>
      </Window>

      {/* Zu Chongzhi */}
      <Window t0={a15 - 0.1} t1={a16 - 0.1}>
        <Label x={960} y={560} t0={c("L015", "Zu") - 0.1} size={48} anchor="middle" color={M.cyan}>Zu Chongzhi · ~480 CE</Label>
        <Tex tex={String.raw`3.1415926 < \pi < 3.1415927`} x={960} y={680} t0={c("L015", "pinned")} size={68} anchor="middle" />
        <Tex tex={String.raw`\pi \approx \frac{355}{113}`} x={960} y={830} t0={c("L015", "places")} size={56} anchor="middle" color={M.dim} />
      </Window>

      {/* Madhava, Kerala */}
      <Window t0={a16 - 0.1} t1={vt.end("L016") + 0.5}>
        <g transform={`translate(1180 300) scale(0.62)`} opacity={0.9}>
          <DrawPath d={INDIA_PATH} t0={a16} t1={c("L016", "around") + 0.6} color="#6A7A8C" width={2.5 / 0.62} sparks={false} silent seed="india" />
        </g>
        <Dot x={kx(76.2)} y={ky(10.35)} t0={c("L016", "Kerala")} color={M.amber} r={12} />
        <Label x={kx(76.2) - 30} y={ky(10.35) + 10} t0={c("L016", "Kerala")} size={36} anchor="end" color={M.amber}>Kerala</Label>
        <Label x={kx(76.2) - 30} y={ky(10.35) + 50} t0={c("L016", "school")} size={30} anchor="end" color={M.dim}>Madhava's school · ~1400</Label>
        <Tex tex={String.raw`\frac{\pi}{4} = 1 - \frac{1}{3} + \frac{1}{5} - \frac{1}{7} + \cdots`} x={600} y={360} t0={c("L016", "sum") - 0.2} size={58} anchor="middle" />
        <SeriesWalk x0={160} x1={1040} y={570} t0={c("L016", "creeps") - 0.3} t1={c("L016", "Eleven")} />
        <Label x={600} y={740} t0={c("L016", "Eleven")} size={52} anchor="middle" mono color={M.cyan}>3.14159265359</Label>
        <Label x={600} y={790} t0={c("L016", "hand")} size={30} anchor="middle" color={M.dim}>11 decimals, by hand</Label>
        <Label x={600} y={880} t0={c("L016", "Centuries")} size={30} anchor="middle" color={M.dim}>Europe: Gregory 1671, Leibniz 1674</Label>
      </Window>

      {/* 1706: the symbol (silent beat, ~3 s) */}
      <Window t0={vt.end("L016") + 0.4} t1={a17 - 0.1} fade={0.35}>
        <LineSketch data={SKETCH_JONES} x={420} y={330} height={460} t0={vt.end("L016") + 0.5} t1={vt.end("L016") + 2.3} />
        <Label x={610} y={838} t0={vt.end("L016") + 0.9} size={22} anchor="middle" color={M.dim}>William Jones, by William Hogarth, 1740</Label>
        <Tex tex={String.raw`\pi`} x={1260} y={520} t0={vt.end("L016") + 0.8} t1={vt.end("L016") + 1.6} size={260} anchor="middle" color={M.amber} />
        <Label x={1260} y={760} t0={vt.end("L016") + 1.2} size={40} anchor="middle">1706: the symbol π is born</Label>
      </Window>

      {/* computers → 314 trillion; Ramanujan on screen */}
      <Window t0={a17 - 0.1} t1={end}>
        <DigitsRecord x={960} y={560} t0={c("L017", "computers")} t1={c("L017", "trillions")} />
        <Label x={960} y={650} t0={c("L017", "computers")} size={40} anchor="middle" color={M.dim}>digits of π computed</Label>
        <Label x={480} y={820} t0={c("L017", "computers") + 0.3} size={30} anchor="middle" color={M.dim}>1914 · Ramanujan's series</Label>
        <Label x={480} y={860} t0={c("L017", "computers") + 0.5} size={24} anchor="middle" color="#666">the root of today's record method</Label>
        <Label x={960} y={820} t0={c("L017", "chase")} size={30} anchor="middle" color={M.dim}>1949 · ENIAC: 2,037 digits</Label>
        <Label x={1440} y={820} t0={c("L017", "trillions")} size={30} anchor="middle" color={M.amber}>2025 · 314 trillion digits</Label>
      </Window>
    </Window>
  );
};
