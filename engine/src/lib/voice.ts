// Voice sync: look up when a word is spoken so visuals can land exactly on it.
export type Word = { w: string; start: number; end: number };
export type VoiceTrack = { duration: number; words: Word[] };

/** Time (seconds) when the n-th occurrence (0-based) of `word` starts. Throws if missing, so typos fail loudly. */
export function at(track: VoiceTrack, word: string, occurrence = 0): number {
  const target = word.toLowerCase();
  let seen = 0;
  for (const w of track.words) {
    if (w.w.toLowerCase().replace(/[^\w'’%.-]/g, "") === target) {
      if (seen === occurrence) return w.start;
      seen++;
    }
  }
  throw new Error(`Word "${word}" (#${occurrence}) not found in voice track`);
}

export const endOf = (track: VoiceTrack, word: string, occurrence = 0) => {
  const s = at(track, word, occurrence);
  return track.words.find((w) => w.start === s)!.end;
};
