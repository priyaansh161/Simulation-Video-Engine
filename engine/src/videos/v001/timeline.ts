// Video 001, Act 1 timeline: Remy CLIMBS. Each jump rises h_n above its launch platform and lands on the next one.
// All times in seconds from the start of Act 1. Change pacing here, not in the scene.
import { RIG } from "../../three/Actor";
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

/** Platforms Remy stands on, in order. top = standing height (m). Positions are in the 3D scene. */
export type Platform = { key: string; pos: [number, number, number]; label?: string };
export const PLATFORMS: Platform[] = [
  { key: "ground", pos: [0, 0, 0] },
  { key: "stool", pos: [0.9, 0.45, -1.4] },
  { key: "planter", pos: [2.2, 0.9, -3.4] },
  { key: "car", pos: [4.2, 1.4, -6.5], label: "PARKED CAR · 1.4 m" },
  { key: "bus", pos: [2.0, 3.2, -15], label: "CITY BUS · 3.2 m" },
  { key: "house", pos: [-6, 8, -28], label: "TWO-STOREY HOUSE · 8 m" },
  { key: "apartment", pos: [-14, 20, -50], label: "APARTMENT BLOCK · 20 m" },
  { key: "office", pos: [-3, 32, -82], label: "10 FLOORS UP · 32 m" },
  { key: "tower", pos: [12, 90, -130], label: "TOWER · 90 m" },
  { key: "qutub", pos: [-26, 72.5, -205], label: "QUTUB MINAR · 72.5 m" },
  { key: "skyscraper", pos: [36, 300, -290], label: "SKYSCRAPER · 300 m" },
  { key: "eiffel", pos: [-62, 330, -445], label: "EIFFEL TOWER · 330 m" },
  { key: "burj", pos: [72, 828, -700], label: "BURJ KHALIFA · 828 m" },
];

/** Real flight time from platform n-1 to platform n for jump n. */
export function flightTime(n: number) {
  const v0 = takeoffSpeed(n), y0 = PLATFORMS[n - 1].pos[1], y1 = PLATFORMS[n].pos[1];
  return (v0 + Math.sqrt(v0 * v0 - 2 * G * (y1 - y0))) / G;
}

// Jump animation (remy_jump_a.fbx, measured): crouch 0→0.50 s, airborne 0.50→1.07 s (apex pose 0.73), landing 1.07→1.70 s.
// Per-rig timings. The mannequin numbers are PLACEHOLDERS (copied from Remy): measure them with `remotion still ClipInfo` after the swap.
export const CLIP_BY_RIG = {
  remy: { takeoff: 0.5, apex: 0.73, touchdown: 1.07, settled: 1.7 },
  mannequin: { takeoff: 0.5, apex: 0.73, touchdown: 1.07, settled: 1.7 },
};
export const CLIP = CLIP_BY_RIG[RIG];
const PRE = CLIP.takeoff; // crouch plays at real speed
const LANDING = CLIP.settled - CLIP.touchdown;
const MAX_SILENT_AIR = 2.6; // silent stretches never longer than this on screen (fast-forward beyond, labelled)

export type Line = { id: string; start: number };
export type JumpBeat = { kind: "jump"; n: number; start: number; takeoff: number; land: number; end: number; speed: number; airReal: number };
export type IntroBeat = { kind: "intro"; start: number; end: number };
export type Beat = JumpBeat | IntroBeat;

const lines: Line[] = [];
const beats: Beat[] = [];
let t = 0;

{ // Intro: the rules
  const s = t;
  lines.push({ id: "L004", start: s + 1.2 });
  const l5 = s + 1.2 + L004.duration + 0.7;
  lines.push({ id: "L005", start: l5 });
  t = l5 + L005.duration + 0.6;
  beats.push({ kind: "intro", start: s, end: t });
}

function push(n: number, s: number, takeoff: number, screenAir: number, end?: number) {
  const airReal = flightTime(n);
  const speed = Math.max(1, airReal / screenAir);
  const land = takeoff + airReal / speed;
  const e = Math.max(end ?? 0, land + LANDING + 0.15);
  beats.push({ kind: "jump", n, start: s, takeoff, land, end: e, speed, airReal });
  t = e;
}
/** Narrated jump: take-off right after `afterWord`; air time is real unless the line is much shorter. */
function narrated(n: number, id: string, afterWord: string, gapAfter = 0.5) {
  const s = t;
  lines.push({ id, start: s + 0.15 });
  const takeoff = Math.max(s + PRE, s + 0.15 + endOf(VO[id], afterWord) + 0.1);
  const lineEnd = s + 0.15 + VO[id].duration;
  const screenAir = Math.max(Math.min(flightTime(n), MAX_SILENT_AIR), lineEnd - takeoff + gapAfter - LANDING);
  push(n, s, takeoff, screenAir, lineEnd + gapAfter);
}
function silent(n: number) { const s = t; push(n, s, s + PRE, MAX_SILENT_AIR); }

{ // Jump 1: "Jump one." … hop onto the stool … "Half a metre. … not impressed."
  const s = t;
  lines.push({ id: "L006", start: s + 0.15 });
  const takeoff = s + 0.15 + L006.duration + 0.15;
  const land = takeoff + flightTime(1);
  lines.push({ id: "L007", start: land + 0.35 });
  beats.push({ kind: "jump", n: 1, start: s, takeoff, land, end: land + 0.35 + L007.duration + 0.4, speed: 1, airReal: flightTime(1) });
  t = land + 0.35 + L007.duration + 0.4;
}
silent(2);
narrated(3, "L008", "metres");
narrated(4, "L009", "metres");
silent(5);
silent(6);
narrated(7, "L010", "metres");
silent(8);
narrated(9, "L011", "metres");
silent(10);
narrated(11, "L012", "metres", 0.3);
{ // Jump 12: line on the way up, doubling explainer during the hang (real time), landing line on the Burj spire
  const n = 12, s = t;
  lines.push({ id: "L013", start: s + 0.15 });
  const takeoff = s + 0.15 + endOf(L013, "kilometre") + 0.1;
  const land = takeoff + flightTime(n);
  lines.push({ id: "L014", start: takeoff + 6.5 });
  lines.push({ id: "L015", start: land + 0.3 });
  const end = land + 0.3 + L015.duration + 1.0;
  beats.push({ kind: "jump", n, start: s, takeoff, land, end, speed: 1, airReal: flightTime(n) });
  t = end;
}

export const ACT1 = { beats, lines, duration: t };
const l14 = lines.find((l) => l.id === "L014")!.start;
export const EXPLAINER = { start: l14, word: (w: string) => l14 + at(L014, w) };
export const RULE_TIMES = {
  one: lines[0].start + at(L004, "One"),
  two: lines[0].start + at(L004, "Two"),
  three: lines[1].start + at(L005, "Three"),
};
export function beatAt(time: number): Beat {
  return beats.find((b) => time >= b.start && time < b.end) ?? beats[beats.length - 1];
}
