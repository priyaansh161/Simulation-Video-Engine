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
  },
});

/** Start of a section's first line. */
export const sec = (key: string) => vt.section(key)[0].start;

/** Act 1 = script §0-3; it ends after the winter's held beat. */
export const ACT1_END = vt.end("L014") + 3.6;

export const SFX = {
  pen: staticFile("sfx/v006_pen.mp3"),
  pop: staticFile("sfx/v006_pop.mp3"),
  thump: staticFile("sfx/v006_thump.mp3"),
  sting: staticFile("sfx/outro_sting.mp3"),
};
