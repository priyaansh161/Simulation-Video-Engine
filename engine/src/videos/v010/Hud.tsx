// V010 CLEAN BORDERLESS MINIMAL HUD (Engine v5.4 DIRECTION_GITA §4):
// Displays every metric the owner asked for (Punch #, Joules energy + TNT, Fist Speed, Blast Radius,
// Public Property Damage — zero casualties!) using crisp drop-shadow MinimalHud typography so 96% of the frame stays cinema.
import React from "react";
import { MinimalHud } from "../../kit/MinimalHud";
import numbersData from "../../../../videos/awkward-scale-10-ten-x-punch/numbers.json";

export type PunchRecord = (typeof numbersData.punches)[number];

export const PUNCHES: PunchRecord[] = numbersData.punches;

export function getPunch(n: number): PunchRecord {
  const idx = Math.max(0, Math.min(PUNCHES.length - 1, Math.round(n) - 1));
  return PUNCHES[idx];
}

export const V010Hud: React.FC<{
  /** Active punch number 1..32 (0 = pre-punch baseline). */
  punchNum: number;
  /** Optional milestone callout tag accent line (top-right). */
  accent?: string;
  accentColor?: string;
  opacity?: number;
}> = ({ punchNum, accent, accentColor = "#7fe9ff", opacity = 1 }) => {
  // v2 re-cut (owner): ONE line, top-left only. Big numbers live in the world (billboards, phones, watch).
  if (opacity <= 0.01 || punchNum <= 0) return null;
  const p = getPunch(punchNum);
  void accent; void accentColor;
  return (
    <MinimalHud
      primary={`PUNCH ${p.punch} · ${p.energy_si}`}
      corner="top-left"
      opacity={opacity}
    />
  );
};
