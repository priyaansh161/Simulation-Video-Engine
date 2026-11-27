// Video 001, Act 1 timeline: every beat's start, its narration placement and the jump physics.
// All times are in seconds from the start of Act 1. Change pacing here, not inside scenes.
import { at, endOf, type VoiceTrack } from "../../lib/voice";
import L004 from "../../../public/voice/v001/L004.words.json";
import L005 from "../../../public/voice/v001/L005.words.json";
import L006 from "../../../public/voice/v001/L006.words.json";
import L007 from "../../../public/voice/v001/L007.words.json";
import L008 from "../../../public/voice/v001/L008.words.json";
import L009 from "../../../public/voice/v001/L009.words.json";
import L010 from "../../../public/voice/v001/L010.words.json";
import L011 from "../../../public/voice/v001/L011.words.json";
import L012 from "../../../public/voice/v001/L012.words.json";
import L013 from "../../../public/voice/v001/L013.words.json";
import L014 from "../../../public/voice/v001/L014.words.json";
import L015 from "../../../public/voice/v001/L015.words.json";

export const VO: Record<string, VoiceTrack> = { L004, L005, L006, L007, L008, L009, L010, L011, L012, L013, L014, L015 };
export const G = 9.81;
export const heightOf = (n: number) => 0.5 * Math.pow(2, n - 1);
export const takeoffSpeed = (n: number) => Math.sqrt(2 * G * heightOf(n));
export const flightTime = (n: number) => (2 * takeoffSpeed(n)) / G;

export type Line = { id: string; start: number };
export type JumpBeat = {
  kind: "jump";
  n: number;
  start: number; // beat start
  takeoff: number; // absolute time of leaving the ground
  land: number; // absolute time of touching down
  end: number;
  speed: number; // playback compression of the air time (1 = real time)
  compare?: string; // what this jump is compared with
};
export type IntroBeat = { kind: "intro"; start: number; end: number };
export type Beat = JumpBeat | IntroBeat;

const PRE = 0.8; // crouch before take-off
const LAND = 1.1; // landing recovery

const lines: Line[] = [];
const beats: Beat[] = [];
let t = 0;

// ── Intro: the rules, Remy on the plaza ──
{
  const s = t;
  lines.push({ id: "L004", start: s + 1.2 });
  const l5 = s + 1.2 + L004.duration + 0.7;
  lines.push({ id: "L005", start: l5 });
  t = l5 + L005.duration + 0.8;
  beats.push({ kind: "intro", start: s, end: t });
}

/** A narrated jump: the line starts at the beat; take-off happens right after `afterWord` is spoken. */
function narratedJump(n: number, lineId: string, afterWord: string, opts: { follow?: { id: string; gap: number }; compare?: string; speed?: number; tail?: number } = {}) {
  const s = t;
  lines.push({ id: lineId, start: s + 0.3 });
  const takeoff = Math.max(s + PRE, s + 0.3 + endOf(VO[lineId], afterWord) + 0.15);
  const speed = opts.speed ?? 1;
  const land = takeoff + flightTime(n) / speed;
  let end = Math.max(land + LAND, s + 0.3 + VO[lineId].duration) + (opts.tail ?? 0.8);
  if (opts.follow) {
    const fs = Math.max(land + 0.25, s + 0.3 + VO[lineId].duration + opts.follow.gap);
    lines.push({ id: opts.follow.id, start: fs });
    end = Math.max(end, fs + VO[opts.follow.id].duration + 0.9);
  }
  beats.push({ kind: "jump", n, start: s, takeoff, land, end, speed, compare: opts.compare });
  t = end;
}
/** A silent jump between narrated ones (music only). */
function silentJump(n: number, speed = 1, compare?: string) {
  const s = t, takeoff = s + PRE, land = takeoff + flightTime(n) / speed, end = land + LAND + 0.3;
  beats.push({ kind: "jump", n, start: s, takeoff, land, end, speed, compare });
  t = end;
}

// ── Jumps ──
{ // Jump 1: "Jump one." … hop … "Half a metre… pigeon is not impressed."
  const s = t;
  lines.push({ id: "L006", start: s + 0.2 });
  const takeoff = s + 0.2 + L006.duration + 0.35;
  const land = takeoff + flightTime(1);
  lines.push({ id: "L007", start: land + 0.4 });
  const end = land + 0.4 + L007.duration + 0.9;
  beats.push({ kind: "jump", n: 1, start: s, takeoff, land, end, speed: 1, compare: "pigeon" });
  t = end;
}
silentJump(2, 1, "pigeon");
narratedJump(3, "L008", "metres", { compare: "car" });
narratedJump(4, "L009", "metres", { compare: "bus" });
silentJump(5, 1, "house");
silentJump(6, 1, "house");
narratedJump(7, "L010", "metres", { compare: "office" });
silentJump(8, 1.6);
narratedJump(9, "L011", "metres", { compare: "qutub" });
silentJump(10, 3);
narratedJump(11, "L012", "metres", { compare: "eiffel", tail: 0.4 });
{ // Jump 12: line during ascent, the doubling explainer during the hang, the landing line on impact
  const n = 12, s = t;
  lines.push({ id: "L013", start: s + 0.3 });
  const takeoff = s + 0.3 + endOf(L013, "kilometre") + 0.2;
  const land = takeoff + flightTime(n);
  lines.push({ id: "L014", start: takeoff + 7.5 });
  lines.push({ id: "L015", start: land + 0.35 });
  const end = land + 0.35 + L015.duration + 1.4;
  beats.push({ kind: "jump", n, start: s, takeoff, land, end, speed: 1, compare: "burj" });
  t = end;
}

export const ACT1 = { beats, lines, duration: t };
export const EXPLAINER = { start: lines.find((l) => l.id === "L014")!.start, word: (w: string) => lines.find((l) => l.id === "L014")!.start + at(L014, w) };
export const RULE_TIMES = {
  one: lines[0].start + at(L004, "One"),
  two: lines[0].start + at(L004, "Two"),
  three: lines[1].start + at(L005, "Three"),
};

/** The beat active at time t, plus local info. */
export function beatAt(time: number): Beat {
  return beats.find((b) => time >= b.start && time < b.end) ?? beats[beats.length - 1];
}
