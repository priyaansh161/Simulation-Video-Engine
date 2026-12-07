import React, { useMemo } from "react";
import { DigitField, DrawLine, DrawPath, Dot, Label, KeyPoint, Title, SubHeadings, Tex, M, MFONT, clamp01, polygonPath, regularPolygon } from "../../../math";
import { PI_DIGITS } from "../data/piDigits";
import { PI_BINARY } from "../data/piBinary";
import { vt } from "../timeline";
import { useT, Window } from "../common";
import { EndlessDecimal } from "../props";

const c = vt.cue;
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
const smooth = (p: number) => { const q = clamp01(p); return q * q * (3 - 2 * q); };
/** Exponential sweep a → b (positions grow by orders of magnitude). */
const expSweep = (t: number, t0: number, t1: number, a: number, b: number) =>
  Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * smooth((t - t0) / (t1 - t0)));

const NO_SEVEN = (() => { let s = ""; for (let n = 1; s.length < 400; n++) s += "0".repeat(n - 1) + "1"; return s; })();
const DIGIT_COUNTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => PI_DIGITS.split(String(d)).length - 1);

// first position (last digit) at which each 4-digit PIN has appeared, from the real digits
const PIN_FIRST: number[] = (() => {
  const f = new Array(10000).fill(Infinity);
  for (let i = 0; i + 4 <= PI_DIGITS.length; i++) {
    const v = +PI_DIGITS.slice(i, i + 4);
    if (f[v] === Infinity) f[v] = i + 4;
  }
  return f;
})();

/** 100 × 100 grid, one cell per PIN 0000-9999, lit once pi has produced it. */
const PinGrid: React.FC<{ x: number; y: number; pos: number; t0: number }> = ({ x, y, pos, t0 }) => {
  const t = useT();
  if (t < t0) return null;
  const cell = 6;
  const rows: React.ReactNode[] = [];
  for (let r = 0; r < 100; r++) {
    let d = "";
    for (let k = 0; k < 100; k++) if (PIN_FIRST[r * 100 + k] <= pos) d += `M${x + k * cell} ${y + r * cell}h5v5h-5z`;
    if (d) rows.push(<path key={r} d={d} fill={M.amber} />);
  }
  return (
    <g opacity={clamp01((t - t0) / 0.4)}>
      <rect x={x - 6} y={y - 6} width={100 * cell + 11} height={100 * cell + 11} fill="none" stroke="#333" strokeWidth={2} />
      {rows}
    </g>
  );
};

/** Ten-sided die: a decagon reading off the digits of pi, one roll at a time. */
const Die: React.FC<{ x: number; y: number; r: number; t0: number }> = ({ x, y, r, t0 }) => {
  const t = useT();
  if (t < t0) return null;
  const k = Math.floor((t - t0) / 0.16);
  const wob = Math.sin((t - t0) * 9) * 6;
  return (
    <g opacity={clamp01((t - t0) / 0.3)} transform={`rotate(${wob} ${x} ${y})`}>
      <path d={polygonPath(regularPolygon(x, y, r, 10, -Math.PI / 2))} fill="none" stroke={M.cyan} strokeWidth={6} strokeLinejoin="round" />
      <path d={polygonPath(regularPolygon(x, y, r * 0.55, 10, -Math.PI / 2 + Math.PI / 10))} fill="none" stroke={M.cyan} strokeWidth={2} opacity={0.4} />
      <text x={x} y={y + r * 0.32} textAnchor="middle" fontFamily={MFONT.mono} fontSize={r * 0.9} fill={M.white}>{PI_DIGITS[k % PI_DIGITS.length]}</text>
    </g>
  );
};

/** One-point-perspective corridor of digit books with no end and no catalogue. */
const Library: React.FC<{ t0: number; glow: { t: number; tag: string }[] }> = ({ t0, glow }) => {
  const t = useT();
  if (t < t0) return null;
  const vx = 960, vy = 470, f = 620;
  const travel = (t - t0) * 0.9;
  const DZ = 0.55, N = 34, levels = [-0.95, -0.45, 0.05, 0.55, 1.05];
  const out: React.ReactNode[] = [];
  const tags: React.ReactNode[] = [];
  const used = new Set<number>();
  for (const side of [-1, 1]) {
    for (let i = N - 1; i >= 0; i--) {
      const idx = i + Math.floor(travel / DZ);
      const z0 = 1 + i * DZ - (travel % DZ), z1 = z0 + DZ * 0.86;
      if (z0 < 0.35) continue;
      const fog = clamp01(1 - (z0 - 1) / (N * DZ * 0.8));
      const X0 = vx + (side * 1.6 * f) / z0, X1 = vx + (side * 1.6 * f) / z1;
      for (let l = 0; l < levels.length - 1; l++) {
        const h0 = levels[l] + 0.06, h1 = levels[l + 1] - 0.02;
        const seed = (idx * 7 + l * 13 + (side > 0 ? 5 : 0)) % 97;
        const hTop = h0 + (h1 - h0) * (0.12 + (seed % 5) * 0.05);
        const pts: [number, number][] = [[X0, vy + (f * h1) / z0], [X1, vy + (f * h1) / z1], [X1, vy + (f * hTop) / z1], [X0, vy + (f * hTop) / z0]];
        const gi = glow.findIndex((g, k) => g.t <= t && t < g.t + 1.6 && !used.has(k) && l === 1 && side === (k % 2 ? 1 : -1) && z0 > 1.5 && z0 < 2.4);
        const lit = gi >= 0 ? glow[gi] : undefined;
        if (gi >= 0) used.add(gi);
        out.push(<path key={`${side}-${i}-${l}`} d={polygonPath(pts)} fill={lit ? "#3A2E10" : "#0C0C0C"} stroke={lit ? M.amber : seed % 3 ? "#8A7350" : "#5E6E80"} strokeWidth={Math.max(1, 3 / z0)} opacity={fog} />);
        if (z0 < 3.2) {
          const cx = (X0 + X1) / 2, cy = vy + (f * (hTop + h1)) / 2 / ((z0 + z1) / 2);
          const fs = Math.max(6, 26 / z0);
          out.push(<text key={`d${side}-${i}-${l}`} x={cx} y={cy} textAnchor="middle" fontFamily={MFONT.mono} fontSize={fs} fill={lit ? M.amber : "#777"} opacity={fog * clamp01((3.2 - z0) / 0.8)}>{PI_DIGITS.slice((seed * 31 + idx * 11) % 190000, (seed * 31 + idx * 11) % 190000 + 3)}</text>);
          if (lit) tags.push(<text key={`tag${side}${i}`} x={cx} y={vy + (f * hTop) / z0 - 18} textAnchor="middle" fontFamily={MFONT.serif} fontSize={34} fill={M.amber}>{lit.tag}</text>);
        }
      }
      // shelf boards
      for (const h of levels) out.push(<line key={`s${side}${i}${h}`} x1={X0} y1={vy + (f * h) / z0} x2={X1} y2={vy + (f * h) / z1} stroke="#4A4A4A" strokeWidth={Math.max(1, 4 / z0)} opacity={fog} />);
    }
  }
  return (
    <g opacity={clamp01((t - t0) / 1.0)}>
      <defs>
        <clipPath id="libclip"><rect x={0} y={200} width={1920} height={720} /></clipPath>
        <linearGradient id="libfade" x1={0} x2={0} y1={200} y2={920} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#000" stopOpacity={1} /><stop offset="0.12" stopColor="#000" stopOpacity={0} />
          <stop offset="0.88" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={1} />
        </linearGradient>
      </defs>
      <g clipPath="url(#libclip)">
        {out}
        <rect x={0} y={200} width={1920} height={720} fill="url(#libfade)" />
      </g>
      {tags}
    </g>
  );
};

// 7. Does pi contain everything? (~2 min, centrepiece)
export const P7Everything: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const t = useT();
  const A = (id: string) => vt.at(id), E = (id: string) => vt.end(id);
  const a29 = A("L029"), a30 = A("L030"), a31 = A("L031"), a32 = A("L032"), a33 = A("L033"), a35 = A("L035"), a36 = A("L036");
  const a37 = A("L037"), a38 = A("L038"), a39 = A("L039"), a40 = A("L040"), a41 = A("L041"), a42 = A("L042"), a43 = A("L043"), a44 = A("L044");

  // B1: field scrolls past real finds
  const f1 = (tt: number) => 1 + smooth((tt - a29) / (a30 - 0.3 - a29)) * 2700;
  const tAt = (pos: number) => a29 + ((pos - 480) / 2700) * (a30 - 0.3 - a29) * 0.9;

  // B5: how far into pi we've read
  const w0 = c("L033", "watch"), w1 = c("L034", "digit") + 0.3, b0 = c("L035", "Its"), b1 = c("L035", "in") + 0.2;
  const pos = t < b0 ? expSweep(t, w0, w1, 1, 99849) : expSweep(t, b0, b1, 99849, 176456);
  const checks = [
    { label: "all 10 digits", at: 32 }, { label: "all 100 pairs", at: 606 },
    { label: "all 1,000 triples", at: 8555 }, { label: "all 10,000 four-digit PINs", at: 99849 },
  ];

  // B6: binary field scroll to "Hi" at bit 18,025
  const hiRow = Math.floor((18025 - 1) / 64);
  const g0 = c("L038", "word") - 0.3, g1 = c("L038", "quickly");
  const drift = (tt: number) => 1 + Math.max(0, tt - (a37 - 2)) * 51;
  const target = (hiRow - 6) * 64 + 1;
  const fbin = (tt: number) => (tt < g0 ? drift(tt) : drift(g0) + smooth((tt - g0) / (g1 - g0)) * (target - drift(g0)));

  // log axis for the phone-number beat
  const LX = (e: number) => 220 + (e / 15) * 1480;

  return (
    <Window t0={start} t1={end}>
      <Title t0={start + 0.3}>Does π contain everything?</Title>
      <SubHeadings items={[
        { text: "Never ending isn't enough", t0: a30, t1: a31 - 0.2 },
        { text: "Is π normal?", t0: a31, t1: a33 - 0.2 },
        { text: "Watching it fill in", t0: a33, t1: a37 - 2.2 },
        { text: "In ones and zeros", t0: a37 - 2.0, t1: a41 - 3.7 },
        { text: "The library with no catalogue", t0: a41 - 3.5, t1: a43 - 0.2 },
        { text: "Open any page", t0: a43 },
      ]} />

      {/* B1 L029: real strings scroll past */}
      <Window t0={a29 - 0.3} t1={a30 - 0.1}>
        <DigitField digits={PI_DIGITS} first={f1} cols={60} rows={16} x={170} y={300} size={26} dimOthers={0.35} marks={[
          { pos: 2054, len: 4, color: M.amber, label: "1947 · digit 2,054", t0: tAt(2054), t1: tAt(2054) + 1.6 },
          { pos: 3118, len: 4, color: M.cyan, label: "2026 · digit 3,118", t0: c("L029", "maybe") - 0.6 },
          { pos: 3495, len: 4, color: M.coral, label: "0314 · digit 3,495", below: true, t0: c("L029", "everything") },
        ]} />
      </Window>

      {/* B2 L030: forever, never repeating, and no 7 */}
      <Window t0={a30 - 0.1} t1={a31 - 0.1}>
        <EndlessDecimal x={200} y={470} head="0." tail={(i) => NO_SEVEN[i]} t0={c("L030", "number") - 0.2} rate={10} size={60} />
        <Label x={200} y={620} t0={c("L030", "forever")} size={40} color={M.cyan}>never ends  ✓</Label>
        <Label x={200} y={690} t0={c("L030", "repeat")} size={40} color={M.cyan}>never repeats  ✓</Label>
        <Label x={200} y={760} t0={c("L030", "contain")} size={40} color={M.coral}>contains a 7?  ✗</Label>
        <Tex tex="7" x={1380} y={700} t0={c("L030", "single") - 0.2} size={260} anchor="middle" color={M.dim} />
        <DrawLine x1={1280} y1={590} x2={1480} y2={820} t0={c("L030", "seven") + 0.1} t1={c("L030", "seven") + 0.4} color={M.coral} width={12} sparks={false} />
      </Window>

      {/* B3 L031: normal = every digit (and string) equally often; unproved */}
      <Window t0={a31 - 0.1} t1={a32 - 0.1}>
        <KeyPoint x={960} y={360} t0={c("L031", "normal")} size={90}>normal</KeyPoint>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((dg) => {
          const n = DIGIT_COUNTS[dg];
          const h = (n / 20199) * 260 * smooth((t - c("L031", "equally") - dg * 0.05) / 0.6);
          return (
            <g key={dg}>
              <rect x={560 + dg * 82} y={760 - h} width={56} height={h} fill={M.cyan} opacity={0.8} />
              <Label x={588 + dg * 82} y={805} t0={c("L031", "Every")} size={30} anchor="middle" color={M.dim} mono>{String(dg)}</Label>
            </g>
          );
        })}
        <Label x={960} y={460} t0={c("L031", "equally")} size={28} anchor="middle" color={M.dim}>each digit's share of the first 200,000 digits</Label>
        <g opacity={clamp01((t - c("L031", "Nobody")) / 0.25)} transform={`rotate(-8 1560 620) scale(1)`}>
          <rect x={1400} y={570} width={320} height={96} rx={10} fill="none" stroke={M.coral} strokeWidth={6} />
          <text x={1560} y={636} textAnchor="middle" fontFamily={MFONT.serif} fontSize={48} fill={M.coral}>not proved</text>
        </g>
        <Label x={960} y={890} t0={c("L031", "appears")} size={28} anchor="middle" color={M.dim}>Proven normal, for comparison: 0.123456789101112… (Champernowne, 1933)</Label>
      </Window>

      {/* B4 L032: evidence, a fair ten-sided die */}
      <Window t0={a32 - 0.1} t1={a33 - 0.1}>
        <Die x={640} y={600} r={190} t0={a32 + 0.1} />
        <Label x={1060} y={520} t0={c("L032", "Trillions")} size={40} color={M.white}>Statistical tests on trillions of digits</Label>
        <Label x={1060} y={580} t0={c("L032", "tested") + 0.3} size={34} color={M.cyan}>nothing strange so far</Label>
      </Window>

      {/* B5 L033-L035: watch it fill in */}
      <Window t0={a33 - 0.1} t1={a36 - 0.1}>
        <PinGrid x={180} y={300} pos={pos} t0={a33} />
        <Label x={180} y={940 - 20} t0={a33 + 0.2} size={24} color={M.dim}>every PIN 0000–9999, lit when π first shows it</Label>
        <text x={900} y={380} fontFamily={MFONT.mono} fontSize={30} fill={M.dim} opacity={clamp01((t - a33) / 0.3)}>reading π · digit</text>
        <text x={1210} y={380} fontFamily={MFONT.mono} fontSize={56} fill={M.white} opacity={clamp01((t - a33) / 0.3)}>{fmt(pos)}</text>
        {checks.map((ck, i) => {
          const done = pos >= ck.at;
          return (
            <g key={ck.label} opacity={clamp01((t - a33 - 0.2 - i * 0.1) / 0.3)}>
              <text x={900} y={480 + i * 70} fontFamily={MFONT.serif} fontSize={38} fill={done ? M.amber : "#555"}>{done ? "✓" : "·"}  {ck.label}</text>
              <text x={1760} y={480 + i * 70} textAnchor="end" fontFamily={MFONT.mono} fontSize={30} fill={done ? M.amber : "#444"}>{done ? `by ${fmt(ck.at)}` : ""}</text>
            </g>
          );
        })}
        <Label x={900} y={790} t0={c("L035", "contains")} size={38} color={M.cyan}>314159 again</Label>
        <Label x={1760} y={790} t0={b1} size={30} anchor="end" color={M.cyan} mono>at 176,451</Label>
        <Label x={900} y={860} t0={c("L035", "come")} size={26} color={M.dim}>(and 0123456789 first appears at digit 17,387,594,880)</Label>
      </Window>

      {/* B5b L036: phone number on a log scale */}
      <Window t0={a36 - 0.1} t1={a37 - 2.2}>
        <DrawLine x1={LX(0)} y1={640} x2={LX(15)} y2={640} t0={a36} t1={a36 + 0.6} color={M.dim} width={3} sparks={false} />
        {[0, 5, 10, 15].map((e, i) => (
          <g key={e}>
            <line x1={LX(e)} y1={626} x2={LX(e)} y2={654} stroke={M.dim} strokeWidth={2} opacity={clamp01((t - a36 - 0.2 * i) / 0.3)} />
            <Label x={LX(e)} y={700} t0={a36 + 0.2 * i} size={26} anchor="middle" color="#777" mono>{["1", "100 thousand", "10 billion", "1,000 trillion"][i]}</Label>
          </g>
        ))}
        <Label x={LX(0)} y={760} t0={a36 + 0.4} size={24} color="#666">digit position (each step = ×10)</Label>
        <Dot x={LX(5)} y={640} t0={a36 + 0.5} color={M.cyan} r={12} />
        <Label x={LX(5)} y={580} t0={a36 + 0.5} size={30} anchor="middle" color={M.cyan}>every PIN</Label>
        <Dot x={LX(10)} y={640} t0={c("L036", "ten-billionth")} color={M.amber} r={14} />
        <Label x={LX(10)} y={580} t0={c("L036", "ten-billionth")} size={30} anchor="middle" color={M.amber}>your phone number</Label>
        <rect x={LX(0)} y={668} width={(LX(Math.log10(3.14e14)) - LX(0)) * smooth((t - c("L036", "computed")) / 1.0)} height={8} fill={M.coral} opacity={0.85} />
        <Label x={LX(Math.log10(3.14e14))} y={500} t0={c("L036", "trillion")} size={30} anchor="middle" color={M.coral}>computed so far</Label>
        <DrawLine x1={LX(Math.log10(3.14e14))} y1={516} x2={LX(Math.log10(3.14e14))} y2={664} t0={c("L036", "trillion")} t1={c("L036", "trillion") + 0.3} color={M.coral} width={3} sparks={false} silent />
        <Label x={LX(10)} y={850} t0={c("L036", "certainly")} size={44} anchor="middle" color={M.amber}>✓</Label>
      </Window>

      {/* B6 L037-L038: binary, "Hi" at bit 18,025, a photo's size */}
      <Window t0={a37 - 1.9} t1={a39 - 0.1}>
        <Label x={170} y={268} t0={a37 - 1.8} size={30} color={M.dim} mono>π in binary = 11.</Label>
        <DigitField digits={PI_BINARY} first={fbin} cols={64} rows={14} x={170} y={320} size={24} color="#777" dimOthers={0.3} marks={[
          { pos: 18025, len: 16, color: M.amber, label: "“Hi”", t0: g1 - 0.1 },
        ]} />
        <Label x={1240} y={360} t0={g1} size={34} color={M.amber} mono>01001000 01101001</Label>
        <Label x={1240} y={410} t0={g1 + 0.2} size={30} color={M.amber}>“Hi”, from bit 18,025</Label>
        <Label x={1240} y={540} t0={c("L038", "photo")} size={36} color={M.white}>one 1 MB photo</Label>
        <Label x={1240} y={590} t0={c("L038", "millions")} size={36} color={M.cyan} mono>= 8,388,608 bits</Label>
        {[0, 1, 2, 3, 4, 5, 6].map((k) => {
          const h = 3 * Math.pow(2, k);
          return <rect key={k} x={1240 + k * 70} y={880 - h} width={44} height={h} fill={M.coral} opacity={0.85 * clamp01((t - c("L038", "doubles") - k * 0.12) / 0.2)} />;
        })}
        <Label x={1240} y={690} t0={c("L038", "extra")} size={28} color={M.coral}>+1 bit = ×2 the search</Label>
      </Window>

      {/* B6b L039: how long the address is */}
      <Window t0={a39 - 0.1} t1={a40 - 0.1}>
        <rect x={200} y={430} width={80 * smooth((t - a39 - 0.3) / 0.4)} height={24} fill={M.amber} />
        <Label x={200} y={410} t0={a39 + 0.2} size={32} color={M.amber}>atoms in the observable universe: an 80-digit number</Label>
        <rect x={200} y={640} width={1720 * smooth((t - c("L039", "two")) / 1.2)} height={24} fill={M.cyan} />
        <Label x={200} y={620} t0={c("L039", "two")} size={32} color={M.cyan}>where one photo starts: a 2,525,223-digit number</Label>
        <Label x={1840} y={730} t0={c("L039", "long") - 0.4} size={30} anchor="end" color={M.dim}>at this scale, 1,300 screens wide →</Label>
        <Label x={200} y={560 - 30} t0={a39 + 0.6} size={24} color="#666">1 pixel = 1 digit</Label>
      </Window>

      {/* B6c L040: the address is as big as the photo */}
      <Window t0={a40 - 0.1} t1={E("L040") + 0.3}>
        <DrawPath d={polygonPath([[380, 480], [780, 480], [780, 760], [380, 760]])} t0={c("L040", "where")} t1={c("L040", "look") + 0.2} color={M.cyan} width={5} sparks={false} />
        <Label x={580} y={635} t0={c("L040", "look")} size={40} anchor="middle" color={M.cyan}>where to look</Label>
        <Label x={580} y={690} t0={c("L040", "space")} size={30} anchor="middle" color={M.dim} mono>≈ 1 MB</Label>
        <Tex tex="=" x={960} y={620} t0={c("L040", "as")} size={110} anchor="middle" />
        <DrawPath d={polygonPath([[1140, 480], [1540, 480], [1540, 760], [1140, 760]])} t0={c("L040", "photo")} t1={c("L040", "itself") + 0.2} color={M.amber} width={5} sparks={false} />
        <Label x={1340} y={635} t0={c("L040", "photo")} size={40} anchor="middle" color={M.amber}>the photo</Label>
        <Label x={1340} y={690} t0={c("L040", "itself")} size={30} anchor="middle" color={M.dim} mono>1 MB</Label>
      </Window>

      {/* B7 pause + L041-L042: the endless library, then an empty search box */}
      <Window t0={a41 - 3.5} t1={c("L042", "Which") + 0.2} fade={0.9}>
        <Library t0={a41 - 3.5} glow={[
          { t: c("L041", "photo") - 0.1, tag: "a photo" }, { t: c("L041", "song") - 0.1, tag: "a song" },
          { t: c("L041", "film") - 0.1, tag: "a film, one frame wrong" }, { t: c("L041", "life") - 0.1, tag: "your life" },
        ]} />
      </Window>
      <Window t0={c("L042", "Which")} t1={a43 - 0.1}>
        <rect x={560} y={540} width={800} height={110} rx={55} fill="none" stroke={M.dim} strokeWidth={4} opacity={clamp01((t - c("L042", "Which")) / 0.4)} />
        <text x={630} y={612} fontFamily={MFONT.serif} fontSize={44} fill="#666" opacity={clamp01((t - c("L042", "Which")) / 0.4)}>find in π:</text>
        <text x={850} y={612} fontFamily={MFONT.mono} fontSize={48} fill={M.white} opacity={Math.floor(t * 2.2) % 2 ? 1 : 0}>▍</text>
        <Label x={960} y={760} t0={c("L042", "nothing")} size={32} anchor="middle" color={M.dim}>0 results you could ever reach</Label>
      </Window>

      {/* B8 L043-L044: BBP, jump to a far-off hex digit */}
      <Window t0={a43 - 0.1} t1={end}>
        <Label x={200} y={330} t0={c("L043", "nineteen")} size={34} color={M.amber}>1995 · the BBP formula</Label>
        <Tex tex={String.raw`\pi=\sum_{k=0}^{\infty}\frac{1}{16^{k}}\left(\frac{4}{8k+1}-\frac{2}{8k+4}-\frac{1}{8k+5}-\frac{1}{8k+6}\right)`} x={1290} y={330} t0={c("L043", "ninety-five")} size={44} anchor="middle" />
        <Label x={200} y={520} t0={c("L043", "sixteen") - 0.3} size={46} mono>π = 3.243F6A8885A3…</Label>
        <Label x={200} y={570} t0={c("L043", "sixteen")} size={24} color={M.dim}>(base 16)</Label>
        <DrawPath d="M760 540 C 980 380, 1220 420, 1330 600" t0={c("L043", "jump")} t1={c("L043", "far-off")} color={M.amber} width={5} />
        <Label x={1330} y={660} t0={c("L043", "digit")} size={30} anchor="middle" color={M.dim}>hex digit 1,000,000 onward</Label>
        <Label x={1330} y={730} t0={c("L043", "digit") + 0.3} size={54} anchor="middle" color={M.amber} mono>26C65E52…</Label>
        <Label x={1330} y={790} t0={c("L043", "without")} size={28} anchor="middle" color={M.dim}>none of the 999,999 before it needed</Label>
        {/* open book on any page */}
        <Window t0={a44 - 0.1} t1={end}>
          <DrawPath d="M560 880 L560 640 Q 600 610 700 612 Q 790 614 820 640 Q 850 614 940 612 Q 1040 610 1080 640 L1080 880" t0={a44} t1={c("L044", "page")} color={M.white} width={4} sparks={false} />
          <DrawLine x1={820} y1={640} x2={820} y2={880} t0={c("L044", "book")} t1={c("L044", "page")} color={M.white} width={3} sparks={false} silent />
          {[0, 1, 2, 3, 4].map((k) => <Label key={k} x={590} y={680 + k * 38} t0={c("L044", "any") + k * 0.06} size={22} color="#777" mono>{PI_DIGITS.slice(500 + k * 14, 514 + k * 14)}</Label>)}
          <Label x={950} y={780} t0={c("L044", "which")} size={110} anchor="middle" color={M.amber}>?</Label>
        </Window>
      </Window>
    </Window>
  );
};
