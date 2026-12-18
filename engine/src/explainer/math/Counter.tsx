import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { M, MFONT, clamp01, easeOut } from "./mathTheme";

/** Types a string out between t0 and t1 (digits of pi, equations). Blinking caret while typing. */
export const DigitStream: React.FC<{ x: number; y: number; text: string; t0: number; t1: number; size?: number; color?: string }> = ({ x, y, text, t0, t1, size = 100, color = M.white }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  if (t < t0) return null;
  const p = clamp01((t - t0) / (t1 - t0));
  const n = Math.floor(p * text.length);
  const caret = p < 1 && Math.floor(t * 4) % 2 === 0 ? "▍" : "";
  return <text x={x} y={y} fill={color} fontSize={size} fontFamily={MFONT.mono} xmlSpace="preserve">{text.slice(0, n)}{caret}</text>;
};

/** Counts a number from `from` to `to` with a small settle. */
export const NumberCounter: React.FC<{ x: number; y: number; from: number; to: number; decimals?: number; t0: number; t1: number; size?: number; color?: string; anchor?: "start" | "middle" | "end"; suffix?: string }> = ({ x, y, from, to, decimals = 2, t0, t1, size = 80, color = M.white, anchor = "start", suffix = "" }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  if (t < t0) return null;
  const p = easeOut((t - t0) / (t1 - t0));
  const settle = t > t1 && t < t1 + 0.25 ? 1 + 0.08 * Math.sin(((t - t1) / 0.25) * Math.PI) : 1;
  return (
    <text x={x} y={y} fill={color} fontSize={size * settle} textAnchor={anchor} fontFamily={MFONT.mono}>{(from + (to - from) * p).toFixed(decimals)}{suffix}</text>
  );
};
