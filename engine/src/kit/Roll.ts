// ROLLING NUMBERS (engine v4.7, idea from brand/INSPIRATION_LEMO_OPUSCAR.md): a value scrambles through random digits,
// then each digit locks in from left to right, finishing on the real number. Use it on the spoken word:
//   value: (t) => rolled(fmt(x(t)), t, at(voice, "nine", 1))
// Only digits scramble; dots, commas, units and signs stay put, so with a monospace font (FONT.mono + tabular-nums)
// the width never jitters. Deterministic (seeded per frame), so render tabs agree.
import { random } from "remotion";

const FPS_STEP = 30; // new random digits every 1/30 s

/**
 * @param text  the final, formatted value ("1.75", "12,400")
 * @param t     current time (s)
 * @param at    when the roll starts (s), e.g. the moment the narrator says the number
 * @param dur   how long until the last digit locks (s)
 * @param seed  vary it when two values roll at the same moment so they scramble differently
 * Before `at` the final text is returned unchanged; pass `hideBefore` to show dashes instead.
 */
export function rolled(text: string, t: number, at: number, dur = 0.6, seed = "roll", hideBefore = false): string {
  if (t >= at + dur) return text;
  if (t < at) return hideBefore ? text.replace(/\d/g, "–") : text;
  const digits = [...text].map((ch, i) => (/\d/.test(ch) ? i : -1)).filter((i) => i >= 0);
  const k = (t - at) / dur; // 0..1
  const tick = Math.floor(t * FPS_STEP);
  const chars = [...text];
  digits.forEach((idx, n) => {
    const lockAt = (n + 1) / (digits.length + 0.5); // left digits lock first
    if (k < lockAt) chars[idx] = String(Math.floor(random(`${seed}-${tick}-${n}`) * 10));
  });
  return chars.join("");
}

/** Same as rolled() but re-rolls at every listed moment (a value that updates several times on cue). */
export function rolledAt(text: string, t: number, ats: number[], dur = 0.6, seed = "roll"): string {
  const last = ats.filter((a) => a <= t).pop();
  return last === undefined ? text : rolled(text, t, last, dur, `${seed}-${last}`);
}
