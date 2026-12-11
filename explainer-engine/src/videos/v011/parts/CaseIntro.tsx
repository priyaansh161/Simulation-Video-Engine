import React from "react";
import { clamp01, easeOut, useT, lerp, CaseCard } from "../../../math";

/** A case file slams in at centre (backdrop dims), holds, then shrinks to a corner badge so the story can play. */
export const CaseIntro: React.FC<{ t0: number; hold?: number; year: string; title: string; icon: React.ReactNode; accent: string; sh: string; stamp?: string; stampAt?: number; corner?: [number, number] }> = ({ t0, hold = 1.5, year, title, icon, accent, sh, stamp, stampAt, corner = [300, 230] }) => {
  const t = useT();
  if (t < t0) return null;
  const m = easeOut((t - (t0 + hold)) / 0.6);
  const x = lerp(960, corner[0], m), y = lerp(500, corner[1], m), s = lerp(1.45, 0.5, m);
  return (
    <g>
      <rect width={1920} height={1080} fill="#000" opacity={0.45 * clamp01((t - t0) / 0.15) * (1 - m)} />
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <CaseCard x={0} y={0} t0={t0} rot={-3} year={year} title={title} icon={icon} accent={accent} sh={sh} stamp={stamp} stampAt={stampAt ?? 99999} />
      </g>
    </g>
  );
};
