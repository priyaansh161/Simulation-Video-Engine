// Narration timeline for math-lane videos: places each voice line on the video clock and lets visuals
// key off spoken words, e.g. cue("L027", "nines"). Re-timing narration then never breaks sync.
// Data comes from `python scripts/math_data.py <vid>` (src/videos/<vid>/data/voice.json).

export type VoiceLine = { id: string; section: string; mood: string; text: string; dur: number; words: [string, number, number][] };
export type PlacedLine = VoiceLine & { start: number; end: number };

export type VoiceTimeline = {
  lines: PlacedLine[];
  /** start (s) of a line on the video clock */
  at: (id: string) => number;
  /** end (s) of a line */
  end: (id: string) => number;
  /** time (s) a word is spoken. `n` = which occurrence (1 = first); edge "end" = when it finishes */
  cue: (id: string, word: string, n?: number, edge?: "start" | "end") => number;
  /** lines that belong to one section, e.g. section("7") */
  section: (key: string) => PlacedLine[];
  total: number;
};

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");

/**
 * Lay lines end to end. `gap` = default pause between lines; `pauses` adds extra time BEFORE a line
 * (silent set pieces, section changes): { L004: 1.2 }. `start` = when the first line begins.
 */
export const makeVoiceTimeline = (
  data: VoiceLine[],
  opts: { start?: number; gap?: number; sectionGap?: number; pauses?: Record<string, number> } = {},
): VoiceTimeline => {
  const { start = 0.5, gap = 0.35, sectionGap = 1.2, pauses = {} } = opts;
  let t = start;
  const lines: PlacedLine[] = data.map((ln, i) => {
    if (i > 0) t += data[i - 1].section !== ln.section ? sectionGap : gap;
    t += pauses[ln.id] ?? 0;
    const placed = { ...ln, start: t, end: t + ln.dur };
    t += ln.dur;
    return placed;
  });
  const byId = new Map(lines.map((l) => [l.id, l]));
  const get = (id: string) => {
    const l = byId.get(id);
    if (!l) throw new Error(`voice line ${id} not found`);
    return l;
  };
  return {
    lines,
    at: (id) => get(id).start,
    end: (id) => get(id).end,
    cue: (id, word, n = 1, edge = "start") => {
      const l = get(id);
      const hits = l.words.filter((w) => norm(w[0]) === norm(word));
      const w = hits[n - 1];
      if (!w) throw new Error(`word "${word}" #${n} not in ${id}: ${l.text}`);
      return l.start + (edge === "start" ? w[1] : w[2]);
    },
    section: (key) => lines.filter((l) => l.section === key),
    total: t,
  };
};
