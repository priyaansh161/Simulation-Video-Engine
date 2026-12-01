// SHARED RETENTION-FIRST SHOT & NARRATION PACING (engine v4):
// Replaces loose 2–4 s shot/sentence gaps with snappy YouTube documentary timing
// (default lead 0.12 s, intra-shot gap 0.18 s, tail 0.16 s -> ~0.28 s breath between shots)
// and includes `deadAirGaps()` to catch any silent stretch > 0.85 s before rendering.

export const PACING_DEFAULTS = {
  lead: 0.12,
  gap: 0.18,
  tail: 0.16,
  maxAllowedGap: 0.85,
} as const;

export type PacedShotDef<K extends string = string> = {
  key: K;
  /** Narration line IDs played in order inside this shot. */
  lines?: string[];
  /** Seconds before the first line (default 0.12 s). */
  lead?: number;
  /** Seconds between lines in this shot (default 0.18 s). */
  gap?: number;
  /** Seconds after the last line (default 0.16 s). */
  tail?: number;
  /** Optional minimum shot duration (keep close to speech length so visuals never stall in dead air). */
  min?: number;
};

export type LinePlacement = { id: string; start: number; end: number };
export type PacedShot<K extends string = string> = PacedShotDef<K> & {
  start: number;
  dur: number;
  lineStarts: LinePlacement[];
};

export type DeadAirGap = { from: number; to: number; gap: number; afterId?: string; beforeId?: string };

/**
 * Lay out shots end-to-end with tight, high-retention narration timing.
 * Pass `lineDur` from your video's voice manifest (already trimmed by `scripts/tighten_voice.py`).
 */
export function sequencePaced<K extends string>(
  defs: PacedShotDef<K>[],
  lineDur: (id: string) => number,
  startAt = 0,
) {
  let t = startAt;
  const shots: PacedShot<K>[] = defs.map((d) => {
    const lead = d.lead ?? PACING_DEFAULTS.lead;
    const gap = d.gap ?? PACING_DEFAULTS.gap;
    const tail = d.tail ?? PACING_DEFAULTS.tail;
    let c = t + lead;
    const lineStarts: LinePlacement[] = (d.lines ?? []).map((id, i) => {
      if (i > 0) c += gap;
      const start = c;
      const end = start + lineDur(id);
      c = end;
      return { id, start, end };
    });
    const dur = Math.max(d.min ?? 0, c - t + tail);
    const shot: PacedShot<K> = { ...d, start: t, dur, lineStarts };
    t += dur;
    return shot;
  });
  const lines = shots.flatMap((s) => s.lineStarts);
  return {
    shots,
    duration: t - startAt,
    lines,
    deadAir: deadAirGaps(lines, startAt, t),
  };
}

/** Returns every unvoiced gap longer than `maxGap` (default 0.85 s) so 2–4 s pauses can never ship unnoticed. */
export function deadAirGaps(
  lines: LinePlacement[],
  startAt = 0,
  endAt?: number,
  maxGap = PACING_DEFAULTS.maxAllowedGap,
): DeadAirGap[] {
  const sorted = [...lines].sort((a, b) => a.start - b.start);
  const out: DeadAirGap[] = [];
  let prevEnd = startAt;
  let prevId: string | undefined;
  for (const l of sorted) {
    const g = l.start - prevEnd;
    if (g > maxGap) out.push({ from: prevEnd, to: l.start, gap: Number(g.toFixed(2)), afterId: prevId, beforeId: l.id });
    if (l.end > prevEnd) {
      prevEnd = l.end;
      prevId = l.id;
    }
  }
  if (endAt !== undefined && endAt - prevEnd > maxGap) {
    out.push({ from: prevEnd, to: endAt, gap: Number((endAt - prevEnd).toFixed(2)), afterId: prevId });
  }
  return out;
}

export function shotAtPaced<K extends string>(shots: PacedShot<K>[], t: number): PacedShot<K> {
  return shots.find((s) => t >= s.start && t < s.start + s.dur) ?? shots[shots.length - 1];
}

export const isSpeaking = (lines: LinePlacement[]) => (t: number) =>
  lines.some((l) => t >= l.start && t < l.end);
