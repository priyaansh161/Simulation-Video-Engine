import { measureText } from "./TextFit";
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { M, MFONT, clamp01 } from "./mathTheme";

/** Fades in (with a small rise) at t0; fades out at t1 if given. */
export const Label: React.FC<{
  x: number; y: number; t0: number; t1?: number; size?: number; color?: string;
  anchor?: "start" | "middle" | "end"; mono?: boolean; children: React.ReactNode;
}> = ({ x, y, t0, t1, size = 48, color = M.white, anchor = "start", mono, children }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const o = clamp01((t - t0) / 0.4) * (t1 ? 1 - clamp01((t - t1) / 0.3) : 1);
  if (o <= 0) return null;
  const rise = (1 - clamp01((t - t0) / 0.4)) * 12;
  return <text x={x} y={y + rise} fill={color} fontSize={size} textAnchor={anchor} fontFamily={mono ? MFONT.mono : MFONT.serif} opacity={o}>{children}</text>;
};

/** Big title, top-left, inside the safe area. */
export const Title: React.FC<{ t0?: number; children: React.ReactNode }> = ({ t0 = 0.1, children }) => (
  <Label x={120} y={102} t0={t0} size={78}>{children}</Label>
);

/** Subheadings that swap in place: [{text, t0, t1?}]. The last one may omit t1 to stay. */
export const SubHeadings: React.FC<{ items: { text: string; t0: number; t1?: number }[] }> = ({ items }) => (
  <>{items.map((it, i) => <Label key={i} x={120} y={174} t0={it.t0} t1={it.t1} size={45} color={M.dim}>{it.text}</Label>)}</>
);

/** The main point of a beat: held on screen while the narrator says it, with a drawn underline. */
export const KeyPoint: React.FC<{ x: number; y: number; t0: number; t1?: number; size?: number; color?: string; anchor?: "start" | "middle"; children: string }> = ({ x, y, t0, t1, size = 84, color = M.amber, anchor = "middle", children }) => {
  const w = measureText(children, size, MFONT.serif); // measured, never guessed
  const x1 = anchor === "middle" ? x - w / 2 : x;
  return (
    <>
      <Label x={x} y={y} t0={t0} t1={t1} size={size} color={color} anchor={anchor}>{children}</Label>
      <UnderlineIn x1={x1} x2={x1 + w} y={y + 22} t0={t0 + 0.3} t1={t0 + 0.9} color={color} fadeAt={t1} />
    </>
  );
};

const UnderlineIn: React.FC<{ x1: number; x2: number; y: number; t0: number; t1: number; color: string; fadeAt?: number }> = ({ x1, x2, y, t0, t1, color, fadeAt }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const p = clamp01((t - t0) / (t1 - t0));
  if (p <= 0) return null;
  const o = fadeAt ? 1 - clamp01((t - fadeAt) / 0.3) : 1;
  return <line x1={x1} y1={y} x2={x1 + (x2 - x1) * p} y2={y} stroke={color} strokeWidth={6} strokeLinecap="round" opacity={o} />;
};
