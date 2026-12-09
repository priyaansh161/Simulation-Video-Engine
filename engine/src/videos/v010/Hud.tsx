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
  if (opacity <= 0.01) return null;

  if (punchNum <= 0) {
    return (
      <>
        <MinimalHud
          primary="PUNCH #0 · READY"
          secondary="RULE: ×10 ENERGY EVERY PUNCH"
          corner="top-left"
          scrim
          opacity={opacity}
        />
        <MinimalHud
          primary="0 J · BASELINE"
          secondary="PUBLIC DAMAGE $0"
          corner="top-right"
          scrim
          opacity={opacity}
        />
      </>
    );
  }

  const p = getPunch(punchNum);
  const expSup = p.energy_sci.replace("10^", "10^");
  const isDanger = punchNum >= 7;

  return (
    <>
      <MinimalHud
        primary={`PUNCH #${p.punch} · ${p.energy_si}`}
        secondary={`${expSup} · ${p.tnt.toUpperCase()}`}
        accent={p.tag}
        accentColor={isDanger ? "#ff7a90" : "#7fe9ff"}
        corner="top-left"
        scrim
        opacity={opacity}
      />
      <MinimalHud
        primary={`${p.speed.display.toUpperCase()} · ${p.blast_radius_display.toUpperCase()}`}
        secondary={`PUBLIC DAMAGE ${p.public_damage}`}
        accent={accent}
        accentColor={accentColor}
        corner="top-right"
        scrim
        opacity={opacity}
      />
    </>
  );
};
