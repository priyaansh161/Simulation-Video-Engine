import { makeVoiceTimeline, VoiceLine } from "../../math";
import voice from "./data/voice.json";

// Video 06 clock. Every visual keys off vt.cue(line, word) so narration and visuals never drift.
// pauses = extra silence BEFORE a line (set pieces get their 2-5 s here).
export const vt = makeVoiceTimeline(voice as VoiceLine[], {
  start: 0.9,
  gap: 0.35,
  sectionGap: 1.4,
  pauses: { L003: 0.6, L015: 2.0, L017: 3.0, L018: 1.6, L028: 1.5, L037: 2.0, L041: 3.5, L048: 1.5, L051: 3.0 },
});

const firstOf = (sec: string) => vt.section(sec)[0].start;
const SECS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
/** Window of a part on the clock: from just before its first line to just before the next part's. */
export const partWindow = (sec: string): [number, number] => {
  const i = SECS.indexOf(sec);
  const a = i === 0 ? 0 : firstOf(sec) - 0.9;
  const b = i + 1 < SECS.length ? firstOf(SECS[i + 1]) - 0.9 : vt.total + 4;
  return [a, b];
};
/** Ending: 3.4 s held beat after the last line, 4.5 s tagline + Up Next card, then the channel outro (5 s). */
export const CARD_T = vt.end("L052") + 3.4;
export const OUTRO_T = CARD_T + 4.5;
export const OUTRO_LEN = 5;
export const UP_NEXT = "Another simulation, pushed until it gets awkward";
export const VIDEO_SECONDS = Math.ceil(OUTRO_T + OUTRO_LEN);
