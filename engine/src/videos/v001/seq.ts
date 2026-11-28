// Shot sequencing for acts 2–5: shots are laid end to end; each shot's length comes from its narration.
import manifest from "../../../public/voice/v001/manifest.json";

const DUR: Record<string, number> = Object.fromEntries((manifest as { id: string; duration: number }[]).map((m) => [m.id, m.duration]));
export const lineDur = (id: string) => DUR[id] ?? 0;

export type ShotDef<K extends string = string> = {
  key: K;
  lines?: string[]; // narration lines played in order inside the shot
  lead?: number; // seconds before the first line
  gap?: number; // seconds between lines
  tail?: number; // seconds after the last line
  min?: number; // minimum shot length
};
export type Shot<K extends string = string> = ShotDef<K> & { start: number; dur: number; lineStarts: { id: string; start: number }[] };

export function sequence<K extends string>(defs: ShotDef<K>[], startAt = 0) {
  let t = startAt;
  const shots: Shot<K>[] = defs.map((d) => {
    const lead = d.lead ?? 0.6, gap = d.gap ?? 0.5, tail = d.tail ?? 0.8;
    let c = t + lead;
    const lineStarts = (d.lines ?? []).map((id, i) => { if (i > 0) c += gap; const s = c; c += lineDur(id); return { id, start: s }; });
    const dur = Math.max(d.min ?? 0, c - t + tail);
    const shot = { ...d, start: t, dur, lineStarts };
    t += dur;
    return shot;
  });
  return { shots, duration: t - startAt, lines: shots.flatMap((s) => s.lineStarts) };
}

export function shotAt<K extends string>(shots: Shot<K>[], t: number) {
  return shots.find((s) => t >= s.start && t < s.start + s.dur) ?? shots[shots.length - 1];
}

/** true while any of the given narration lines is speaking (music ducks under it). */
export const speaking = (starts: { id: string; start: number }[]) => (t: number) => starts.some((l) => t >= l.start && t < l.start + lineDur(l.id));
