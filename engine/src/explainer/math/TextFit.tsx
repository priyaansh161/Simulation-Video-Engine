import React from "react";

// Text that always fits its container (owner, 2026-12-13: text kept spilling out of stamps, stickers, cards
// and circles in v012 and v013, because widths were guessed from the character count).
// RULE: never size a box, clip or circle from `text.length * k`. Measure the real text with measureText(),
// or draw it with <FitText> inside the box, which wraps and shrinks it until it fits with padding.

let ctx: CanvasRenderingContext2D | null = null;
const cache = new Map<string, number>();

/** Real rendered width (px) of `text` in this font, measured in the browser (canvas). */
export const measureText = (text: string, size: number, family: string, weight: string | number = "normal") => {
  const font = `${weight} ${size}px ${family}`;
  const key = `${font}|${text}`;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  if (!ctx && typeof document !== "undefined") ctx = document.createElement("canvas").getContext("2d");
  // Fallback (no DOM): a deliberately generous estimate, so boxes come out too big rather than too small.
  const w = ctx ? ((ctx.font = font), ctx.measureText(text).width) : text.length * size * 0.68;
  cache.set(key, w);
  return w;
};

/** Greedy word wrap to maxW. "|" forces a line break. */
export const wrapLines = (text: string, maxW: number, size: number, family: string, weight: string | number = "normal") => {
  const out: string[] = [];
  for (const para of text.split("|")) {
    let line = "";
    for (const word of para.trim().split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (!line || measureText(next, size, family, weight) <= maxW) line = next;
      else { out.push(line); line = word; }
    }
    out.push(line);
  }
  return out;
};

export type Fit = { size: number; lines: string[]; lineH: number; width: number; height: number; fits: boolean };

/** Largest size <= maxSize (down to minSize) at which the wrapped text fits inside w x h. */
export const fitText = (text: string, w: number, h: number, family: string, opts: { maxSize?: number; minSize?: number; weight?: string | number; lineHeight?: number } = {}): Fit => {
  const { maxSize = 48, minSize = 12, weight = "normal", lineHeight = 1.18 } = opts;
  let size = maxSize;
  for (; size >= minSize; size -= 1) {
    const lines = wrapLines(text, w, size, family, weight);
    const width = Math.max(...lines.map((l) => measureText(l, size, family, weight)));
    const height = lines.length * size * lineHeight;
    if (width <= w && height <= h) return { size, lines, lineH: size * lineHeight, width, height, fits: true };
  }
  const lines = wrapLines(text, w, minSize, family, weight);
  const width = Math.max(...lines.map((l) => measureText(l, minSize, family, weight)));
  // Loud in the render log: a text that cannot fit is a layout bug, not something to hide.
  console.warn(`[FitText] does not fit ${Math.round(w)}x${Math.round(h)} even at ${minSize}px: "${text}"`);
  return { size: minSize, lines, lineH: minSize * lineHeight, width, height: lines.length * minSize * lineHeight, fits: false };
};

/** Text drawn inside the box (x, y, w, h): wrapped, shrunk to fit, aligned. `reveal` 0..1 clips it left to right
 * (handwriting) line by line. The box is the INNER area: pass the container minus its padding. */
export const FitText: React.FC<{
  x: number; y: number; w: number; h: number; text: string; family: string; color: string;
  maxSize?: number; minSize?: number; weight?: string | number; align?: "start" | "middle" | "end"; valign?: "top" | "middle" | "bottom";
  lineHeight?: number; reveal?: number; spacing?: number;
}> = ({ x, y, w, h, text, family, color, maxSize, minSize, weight = "normal", align = "start", valign = "middle", lineHeight, reveal = 1, spacing }) => {
  const id = React.useId().replace(/:/g, "");
  const f = fitText(text, w, h, family, { maxSize, minSize, weight, lineHeight });
  const top = valign === "top" ? y : valign === "bottom" ? y + h - f.height : y + (h - f.height) / 2;
  const ax = align === "start" ? x : align === "middle" ? x + w / 2 : x + w;
  const total = f.lines.length;
  return (
    <g>
      {f.lines.map((l, i) => {
        const lw = measureText(l, f.size, family, weight);
        const lx = align === "start" ? ax : align === "middle" ? ax - lw / 2 : ax - lw;
        const pr = Math.max(0, Math.min(1, reveal * total - i));
        if (pr <= 0) return null;
        const baseline = top + i * f.lineH + f.size * 0.86;
        return (
          <g key={i}>
            {pr < 1 ? <clipPath id={`ft${id}${i}`}><rect x={lx - 4} y={baseline - f.size * 1.1} width={(lw + 8) * pr} height={f.size * 1.5} /></clipPath> : null}
            <text x={ax} y={baseline} fontSize={f.size} fontFamily={family} fontWeight={weight} fill={color} textAnchor={align} letterSpacing={spacing} clipPath={pr < 1 ? `url(#ft${id}${i})` : undefined}>{l}</text>
          </g>
        );
      })}
    </g>
  );
};
