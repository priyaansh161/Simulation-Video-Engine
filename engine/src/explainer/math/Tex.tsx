import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
// MathJax (owner approved 2026-12-07): TeX → pure SVG glyph paths, so formulas can write themselves.
import { mathjax } from "mathjax-full/js/mathjax.js";
import { TeX } from "mathjax-full/js/input/tex.js";
import { SVG } from "mathjax-full/js/output/svg.js";
import { liteAdaptor } from "mathjax-full/js/adaptors/liteAdaptor.js";
import { RegisterHTMLHandler } from "mathjax-full/js/handlers/html.js";
import { AllPackages } from "mathjax-full/js/input/tex/AllPackages.js";
import { M, clamp01 } from "./mathTheme";
import { SfxAt, useMathSounds } from "./Sound";

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);
const doc = mathjax.document("", { InputJax: new TeX({ packages: AllPackages }), OutputJax: new SVG({ fontCache: "none" }) });

type TexSvg = { inner: string; vb: [number, number, number, number]; paths: number };
const cache = new Map<string, TexSvg>();

/** TeX string → inner SVG markup in MathJax units (1000 per em) + its viewBox. */
export const texToSvg = (tex: string): TexSvg => {
  const hit = cache.get(tex);
  if (hit) return hit;
  const node = doc.convert(tex, { display: true });
  const html = adaptor.outerHTML(node);
  const svg = html.slice(html.indexOf("<svg"), html.lastIndexOf("</svg>") + 6);
  const vbm = /viewBox="([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/.exec(svg)!;
  const inner = svg.slice(svg.indexOf(">") + 1, svg.lastIndexOf("</svg>"));
  const res = { inner, vb: [+vbm[1], +vbm[2], +vbm[3], +vbm[4]] as TexSvg["vb"], paths: (inner.match(/<(path|rect)\b/g) || []).length };
  cache.set(tex, res);
  return res;
};

/**
 * A formula that writes itself between t0 and t1, Manim-style: each glyph's outline traces in turn,
 * then fills. `size` = font size in px (height of one em). Anchored at (x, y) = left/centre/right of the
 * formula's baseline row centre. Fades out at `out` if given. Plays the kit's draw sound while writing.
 */
export const Tex: React.FC<{
  tex: string; x: number; y: number; t0: number; t1?: number; out?: number; size?: number; color?: string;
  anchor?: "start" | "middle" | "end"; silent?: boolean;
}> = ({ tex, x, y, t0, t1, out, size = 72, color = M.white, anchor = "start", silent }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const snd = useMathSounds();
  const { inner, vb, paths } = useMemo(() => texToSvg(tex), [tex]);
  const end = t1 ?? t0 + Math.min(2.5, 0.35 + paths * 0.12);
  const sfx = silent ? null : <SfxAt src={snd.draw} t0={t0} dur={(end - t0) * 0.8} volume={snd.drawVolume ?? 0.25} loop />;
  if (t < t0) return sfx;
  const fade = out === undefined ? 1 : 1 - clamp01((t - out) / 0.4);
  if (fade <= 0) return null;
  const p = clamp01((t - t0) / (end - t0));
  // glyph i draws during its own slice (slices overlap a little so writing feels continuous)
  let i = 0;
  const styled = inner.replace(/<(path|rect)\b/g, (m) => {
    const a = (i / paths) * 0.7, b = a + 0.3 + 0.7 / paths; i++;
    const q = clamp01((p - a) / (b - a));
    const fillO = clamp01((q - 0.55) / 0.45);
    return `${m} pathLength="1" stroke="${color}" stroke-width="22" stroke-dasharray="1" stroke-dashoffset="${(1 - q).toFixed(3)}" fill-opacity="${fillO.toFixed(3)}" stroke-opacity="${(q > 0 ? 1 - fillO * 0.6 : 0).toFixed(3)}"`;
  }).replace(/currentColor/g, color);
  const k = size / 1000;
  const w = vb[2] * k, dx = anchor === "middle" ? -w / 2 : anchor === "end" ? -w : 0;
  const cy = vb[1] + vb[3] / 2;
  return (
    <g opacity={fade}>
      {sfx}
      <g transform={`translate(${x + dx} ${y}) scale(${k}) translate(${-vb[0]} ${-cy})`} fill={color} dangerouslySetInnerHTML={{ __html: styled }} />
    </g>
  );
};
