import { staticFile } from "remotion";
import { makeVoiceTimeline, VoiceLine } from "../../math";
import voice from "./data/voice.json";

// Video 11 clock. Every visual keys off vt.cue(line, word) so narration and visuals never drift.
// pauses = extra silence BEFORE a line (set pieces get their seconds here).
export const vt = makeVoiceTimeline(voice as VoiceLine[], {
  start: 0.6,
  gap: 0.35,
  sectionGap: 1.2,
  pauses: {
    L003: 0.9, // case file 3 glimpse
    L004: 2.6, // the line rockets up, icons pop
    L005: 1.6, // tape rewind to 1950 + sepia wipe
    L008: 0.8, // calendar pages flip through the years
    L010: 0.4,
    L013: 0.4,
    // Act 2 (director pass): designed silences
    L015: 3.0, // Act 1 holds 3.6 s after L014; chess starts after the wipe
    L019: 1.0, // silence before the door locks
    L020: 0.4,
    L023: 0.4,
    L025: 3.0, // lights dim, Move 37 lands in silence
    L028: 1.6, // the GO door slam breathes before AlphaZero
    L029: 1.0, // case file slam
    L031: 0.6,
    L032: 3.0, // the boat burns in circles, no voice
    L034: 0.8,
  },
});

/** Start of a section's first line. */
export const sec = (key: string) => vt.section(key)[0].start;

/** Act 1 = script §0-3; it ends after the winter's held beat. */
export const ACT1_END = vt.end("L014") + 3.6;

/** Act 2 = script §4-7. */
export const ACT2_START = ACT1_END;
export const ACT2_END = vt.end("L036") + 2.2;

/** Windows where the music bed dips out (designed silences). */
export const MUSIC_DIPS: [number, number][] = [
  [vt.cue("L017", "never") - 0.05, vt.cue("L017", "won", 1, "end")],
  [vt.at("L019") - 1.0, vt.cue("L019", "closes", 1, "end") + 0.6],
  [vt.at("L025") - 3.2, vt.at("L025") + 0.4],
];

export const SFX = {
  pen: staticFile("sfx/v006_pen.mp3"),
  pop: staticFile("sfx/v006_pop.mp3"),
  thump: staticFile("sfx/v006_thump.mp3"),
  sting: staticFile("sfx/outro_sting.mp3"),
};
