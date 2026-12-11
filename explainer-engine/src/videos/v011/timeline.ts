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
    // Act 3
    L037: 2.4, // Act 2 holds 2.2 s after L036; language starts after the wipe
    L042: 1.0, // case file slam
    L045: 1.0, // case file slam
    L047: 0.6, // a beat before the lie
    L052: 1.0, // case file slam
    L054: 1.0, // case file slam
    L056: 1.0, // case file slam
    L057: 0.9, // silence after "blackmail"
    L058: 1.0, // case file slam, tone flips to comic
    L060: 1.6, // Act 3's "for now" hold ends before Act 4 speaks
    L064: 0.8, // chart becomes a corridor
    L066: 4.0, // doors slam faster and faster (set piece)
    L069: 1.0, // pull out to the whole ribbon
    L072: 3.0, // the next door creaks half open
  },
});

/** Start of a section's first line. */
export const sec = (key: string) => vt.section(key)[0].start;

/** Act 1 = script §0-3; it ends after the winter's held beat. */
export const ACT1_END = vt.end("L014") + 3.6;

/** Act 2 = script §4-7. */
export const ACT2_START = ACT1_END;
export const ACT2_END = vt.end("L036") + 2.2;

/** Act 3 = script §8-10. */
export const ACT3_START = ACT2_END;
export const ACT3_END = vt.end("L059") + 2.5;

/** Act 4 = script §11-13, then the end card and the channel outro. */
export const ACT4_START = ACT3_END;
/** One end slide only: the logo outro carries the tagline and Up Next. */
export const OUTRO_T = vt.end("L072") + 2.5;
export const CARD_T = OUTRO_T;
export const OUTRO_LEN = 8;
export const VIDEO_END = OUTRO_T + OUTRO_LEN;
export const TAGLINE = "Simulations where reality gets pushed until it gets awkward.";
export const UP_NEXT = "The AI race Elon is quietly winning";

/** Windows where the music bed dips out (designed silences). */
export const MUSIC_DIPS: [number, number][] = [
  [vt.cue("L017", "never") - 0.05, vt.cue("L017", "won", 1, "end")],
  [vt.at("L019") - 1.0, vt.cue("L019", "closes", 1, "end") + 0.6],
  [vt.at("L025") - 3.2, vt.at("L025") + 0.4],
  [vt.at("L047") - 0.6, vt.at("L047") + 0.3],
  [vt.at("L057") - 0.9, vt.at("L057") + 0.3],
  [vt.at("L072") - 3.0, vt.at("L072") + 0.2], // the creak, alone
];

export const SFX = {
  // ElevenLabs, generated for this video 2026-12-11
  pen: staticFile("sfx/v011_pen.mp3"),
  pop: staticFile("sfx/v011_pop.mp3"),
  thump: staticFile("sfx/v011_door_slam.mp3"),
  slap: staticFile("sfx/v011_case_slap.mp3"),
  stamp: staticFile("sfx/v011_stamp.mp3"),
  lock: staticFile("sfx/v011_lock_click.mp3"),
  whoosh: staticFile("sfx/v011_whoosh.mp3"),
  creak: staticFile("sfx/v011_creak.mp3"),
  tick: staticFile("sfx/v011_tick.mp3"),
  shimmer: staticFile("sfx/v011_shimmer.mp3"),
  sting: staticFile("sfx/outro_sting.mp3"),
};
