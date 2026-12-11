// ENGINE v5.5 RACE HUD (benchmark study 2026-12-11). Three cards that turn a climbing number into a race:
//  - Leaderboard: rivals join as they appear, YOU climbs past them (right column, under the big metric card).
//  - RivalCard: name / top speed / year / one line, pops in when the rival pulls up (left, in the tag zone y >= 560).
//  - YardstickCard: one familiar trip whose time keeps shrinking, with a small route sketch (left, under the big card).
// Layout follows README "HUD safe area": big MetricHud cards top-left/top-right, these at y 210-560 or the tag zone,
// nothing in the bottom 150 px. Numbers come from lib/race.ts.
import React from "react";
import { interpolate } from "remotion";
import { C, FONT, glow } from "../theme";
import type { BoardRow, Rival } from "../lib/race";
import { formatDuration, msToKmh, msToMph, tripSeconds, YARDSTICKS, type YardstickId } from "../lib/race";

const card: React.CSSProperties = { background: "rgba(6,18,40,0.66)", border: `2px solid ${C.cyan}44`, borderRadius: 16, backdropFilter: "blur(6px)", boxShadow: `0 0 30px ${C.cyan}1a` };
const lab: React.CSSProperties = { fontFamily: FONT.body, fontWeight: 700, fontSize: 14, letterSpacing: 3, color: C.textDim, opacity: 0.85 };

export type SpeedUnit = "mph" | "kmh";
export const speedText = (ms: number, unit: SpeedUnit) => {
  const v = unit === "mph" ? msToMph(ms) : msToKmh(ms);
  return v.toLocaleString("en-US", { maximumFractionDigits: v < 100 ? 1 : 0 });
};

/** Pop-in envelope (0..1) for a card shown from `at` for `dur` seconds. */
export const cardIn = (t: number, at: number, dur: number) =>
  Math.min(interpolate(t, [at, at + 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(t, [at + dur - 0.4, at + dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

export const Leaderboard: React.FC<{ rows: BoardRow[]; unit?: SpeedUnit; top?: number; right?: number; title?: string }> = ({ rows, unit = "mph", top = 210, right = 50, title = "FASTEST THINGS EVER BUILT" }) => (
  <div style={{ ...card, position: "absolute", top, right, width: 420, padding: "12px 16px" }}>
    <div style={{ ...lab, marginBottom: 8 }}>{title}</div>
    {rows.map((r, i) => (
      <div key={r.id} style={{ display: "flex", alignItems: "baseline", gap: 10, padding: "5px 8px", borderRadius: 8, marginTop: 2,
        background: r.you ? `${C.cyan}2a` : "transparent", border: r.you ? `1px solid ${C.cyan}88` : "1px solid transparent" }}>
        <span style={{ fontFamily: FONT.mono, fontSize: 16, color: C.textDim, width: 22 }}>{i + 1}</span>
        <span style={{ fontFamily: r.you ? FONT.title : FONT.body, fontWeight: 700, fontSize: r.you ? 22 : 19, color: r.you ? C.cyanCore : r.caught ? `${C.textDim}aa` : C.text, flex: 1,
          textDecoration: r.caught ? "line-through" : "none", textShadow: r.you ? glow(C.cyan, 0.5) : "none", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.name}</span>
        <span style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: r.you ? 22 : 18, color: r.you ? C.cyanCore : C.text, fontVariantNumeric: "tabular-nums" }}>{speedText(r.speed, unit)}</span>
        <span style={{ fontFamily: FONT.body, fontSize: 13, color: C.cyan, width: 34 }}>{unit}</span>
      </div>
    ))}
  </div>
);

export const RivalCard: React.FC<{ rival: Rival; t: number; at: number; dur?: number; unit?: SpeedUnit; left?: number; top?: number }> = ({ rival, t, at, dur = 5, unit = "mph", left = 50, top = 600 }) => {
  const k = cardIn(t, at, dur);
  if (k <= 0) return null;
  return (
    <div style={{ ...card, position: "absolute", left, top, width: 470, padding: "14px 20px", opacity: k, transform: `translateY(${(1 - k) * 24}px) scale(${0.96 + 0.04 * k})`, transformOrigin: "left bottom" }}>
      <div style={{ ...lab, color: C.pink }}>NOW RACING YOU</div>
      <div style={{ fontFamily: FONT.title, fontSize: 32, color: C.text, marginTop: 4, lineHeight: 1.05 }}>{rival.name}</div>
      <div style={{ display: "flex", gap: 26, marginTop: 10 }}>
        <div><div style={lab}>TOP SPEED</div><div style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: 30, color: C.cyanCore }}>{speedText(rival.speed, unit)} <span style={{ fontSize: 16, color: C.cyan }}>{unit}</span></div></div>
        {rival.year && <div><div style={lab}>YEAR</div><div style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: 30, color: C.text }}>{rival.year}</div></div>}
      </div>
      {rival.note && <div style={{ fontFamily: FONT.body, fontSize: 18, color: C.textDim, marginTop: 8 }}>{rival.note}</div>}
    </div>
  );
};

/** Sketch of a trip: two dots and an arc that fills as the card appears; laps around a circle for "around the Earth". */
const RouteSketch: React.FC<{ id: YardstickId; k: number }> = ({ id, k }) => {
  if (id === "aroundEarth") {
    const a = k * Math.PI * 2 - Math.PI / 2;
    return (
      <svg width={120} height={120} viewBox="0 0 120 120">
        <circle cx={60} cy={60} r={46} fill={`${C.bgMid}`} stroke={`${C.cyan}66`} strokeWidth={2} />
        <path d={`M 60 14 A 46 46 0 ${k > 0.5 ? 1 : 0} 1 ${60 + 46 * Math.cos(a)} ${60 + 46 * Math.sin(a)}`} fill="none" stroke={C.danger} strokeWidth={4} strokeLinecap="round" />
      </svg>
    );
  }
  const L = 170, arc = `M 10 70 Q ${10 + L / 2} ${10} ${10 + L} 70`;
  return (
    <svg width={190} height={90} viewBox="0 0 190 90">
      <path d={arc} fill="none" stroke={`${C.cyan}55`} strokeWidth={3} strokeDasharray="6 6" />
      <path d={arc} fill="none" stroke={C.danger} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={`${k} 1`} />
      <circle cx={10} cy={70} r={6} fill={C.text} /><circle cx={10 + L} cy={70} r={6} fill={C.text} />
    </svg>
  );
};

export const YardstickCard: React.FC<{ id: YardstickId; speedMs: number; t: number; at: number; dur?: number; left?: number; top?: number }> = ({ id, speedMs, t, at, dur = 4.5, left = 50, top = 210 }) => {
  const k = cardIn(t, at, dur);
  if (k <= 0) return null;
  const y = YARDSTICKS[id];
  const d = formatDuration(tripSeconds(y.m, speedMs));
  const draw = interpolate(t, [at, at + 1.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ ...card, position: "absolute", left, top, width: 430, padding: "14px 20px", opacity: k, display: "flex", gap: 14, alignItems: "center" }}>
      <RouteSketch id={id} k={draw} />
      <div>
        <div style={lab}>AT THIS SPEED</div>
        <div style={{ fontFamily: FONT.body, fontWeight: 700, fontSize: 19, color: C.textDim, marginTop: 2 }}>{y.label}</div>
        <div style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: 46, color: C.text, lineHeight: 1.05, textShadow: glow(C.cyan, 0.5) }}>
          {d.value} <span style={{ fontFamily: FONT.title, fontSize: 22, color: C.danger }}>{d.unit}</span>
        </div>
      </div>
    </div>
  );
};

/** One-line wake caption ("Windows burst") in the tag zone, for the moment a new damage stage first appears. */
export const StageTag: React.FC<{ text: string; t: number; at: number; dur?: number; left?: number; top?: number }> = ({ text, t, at, dur = 3, left = 50, top = 560 }) => {
  const k = cardIn(t, at, dur);
  if (k <= 0 || !text) return null;
  return (
    <div style={{ position: "absolute", left, top, opacity: k, padding: "6px 14px", borderRadius: 999, background: `${C.danger}cc`, fontFamily: FONT.title, fontSize: 20, color: "#fff", letterSpacing: 1 }}>
      {"> "}{text.toUpperCase()}
    </div>
  );
};

/** Several StageTags at once: tags whose windows overlap stack downwards instead of printing over each other. */
export const StageTags: React.FC<{ tags: { at: number; text: string }[]; t: number; dur?: number; left?: number; top?: number; gap?: number }> = ({ tags, t, dur = 3, left = 50, top = 530, gap = 44 }) => {
  const sorted = [...tags].sort((a, b) => a.at - b.at);
  const rowOf: number[] = [];
  sorted.forEach((tg, i) => {
    const busy = new Set(sorted.slice(0, i).map((p, j) => (tg.at < p.at + dur ? rowOf[j] : -1)));
    let r = 0; while (busy.has(r)) r++;
    rowOf.push(r);
  });
  return <>{sorted.map((tg, i) => <StageTag key={tg.text + tg.at} text={tg.text} t={t} at={tg.at} dur={dur} left={left} top={top - rowOf[i] * gap} />)}</>;
};
