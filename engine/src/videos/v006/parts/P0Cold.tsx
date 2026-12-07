import React from "react";
import { DigitField, Label, Tex, M, MFONT, clamp01 } from "../../../math";
import { PI_DIGITS } from "../data/piDigits";
import { vt } from "../timeline";
import { useT, Window } from "../common";

// 0. Cold open (~10 s): digits race, everything stops, one line hangs; pi writes itself.
const COLS = 48, ROWS = 13, HANG_ROW = 6;
export const P0Cold: React.FC<{ end: number }> = ({ end }) => {
  const t = useT();
  const stop = vt.at("L002") - 0.15;
  // scroll position (in rows): accelerates, then brakes hard to a stop
  const rowsAt = (x: number) => 0.8 * x + 1.6 * x * x;
  const sStop = rowsAt(stop);
  const rows = t < stop ? rowsAt(t) : sStop + 0.6 * (1 - Math.exp(-(t - stop) * 8));
  const first = 1 + Math.round(rows * COLS * 100) / 100;
  const finalTop = Math.floor(sStop + 0.6); // row index at top once stopped
  const hangStart = (finalTop + HANG_ROW) * COLS + 1;
  const phone = hangStart + 9, photo = hangStart + 26;
  const piT = vt.cue("L003", "pi") - 0.35;
  const shown = Math.min(PI_DIGITS.length, Math.floor((first - 1) + COLS * ROWS));
  return (
    <Window t0={0} t1={end}>
      <Window t0={0} t1={piT + 0.3} fade={0.4}>
        <DigitField digits={PI_DIGITS} first={t < stop ? first : 1 + (finalTop) * COLS} cols={COLS} rows={ROWS} x={160} y={330} size={36}
          color={M.dim} dimOthers={0.1}
          marks={[
            { pos: phone, len: 10, color: M.amber, label: "your phone number?", t0: vt.cue("L002", "phone") },
            { pos: photo, len: 20, color: M.coral, label: "a photo of your face?", below: true, t0: vt.cue("L002", "photo") },
            { pos: hangStart, len: COLS, color: M.white, t0: stop + 0.25 },
          ]} />
        <Label x={160} y={140} t0={0.2} size={30} color={M.dim} mono>DIGITS SHOWN</Label>
        <text x={160} y={196} fill={M.white} fontSize={48} fontFamily={MFONT.mono} opacity={clamp01(t / 0.4)}>{shown.toLocaleString("en-US")}</text>
      </Window>
      <Tex tex={String.raw`\pi`} x={960} y={430} t0={piT} t1={piT + 0.9} size={420} anchor="middle" />
      <Label x={960} y={760} t0={piT + 0.7} size={64} anchor="middle" mono color={M.dim}>3.14159265358979323846…</Label>
    </Window>
  );
};
