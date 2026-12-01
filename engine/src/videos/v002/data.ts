// SHARED VERIFIED TIMELINE, CONTINUOUS PHYSICS CURVES & WORD TRACKS FOR AWKWARD SCALE 02:
// "What If a Tornado Never Stopped Growing?" (5 modular Acts, seamless continuous progression, zero dead air).
import { sequencePaced, type PacedShot, type LinePlacement } from "../../lib/pacing";
import type { VoiceTrack } from "../../lib/voice";
import manifest from "../../../public/voice/v002/manifest.json";

import L001 from "../../../public/voice/v002/L001.words.json";
import L002 from "../../../public/voice/v002/L002.words.json";
import L003 from "../../../public/voice/v002/L003.words.json";
import L004 from "../../../public/voice/v002/L004.words.json";
import L005 from "../../../public/voice/v002/L005.words.json";
import L006 from "../../../public/voice/v002/L006.words.json";
import L007 from "../../../public/voice/v002/L007.words.json";
import L008 from "../../../public/voice/v002/L008.words.json";
import L009 from "../../../public/voice/v002/L009.words.json";
import L010 from "../../../public/voice/v002/L010.words.json";
import L011 from "../../../public/voice/v002/L011.words.json";
import L012 from "../../../public/voice/v002/L012.words.json";
import L013 from "../../../public/voice/v002/L013.words.json";
import L014 from "../../../public/voice/v002/L014.words.json";
import L015 from "../../../public/voice/v002/L015.words.json";
import L016 from "../../../public/voice/v002/L016.words.json";
import L017 from "../../../public/voice/v002/L017.words.json";
import L018 from "../../../public/voice/v002/L018.words.json";
import L019 from "../../../public/voice/v002/L019.words.json";
import L020 from "../../../public/voice/v002/L020.words.json";
import L021 from "../../../public/voice/v002/L021.words.json";
import L022 from "../../../public/voice/v002/L022.words.json";
import L023 from "../../../public/voice/v002/L023.words.json";
import L024 from "../../../public/voice/v002/L024.words.json";
import L025 from "../../../public/voice/v002/L025.words.json";

export const VO_TRACKS: Record<string, VoiceTrack> = {
  L001, L002, L003, L004, L005, L006, L007, L008, L009, L010,
  L011, L012, L013, L014, L015, L016, L017, L018, L019, L020,
  L021, L022, L023, L024, L025,
};

const durMap = new Map<string, number>(manifest.map((m) => [m.id, m.duration]));
export const lineDur = (id: string) => durMap.get(id) ?? VO_TRACKS[id]?.duration ?? 5;

export type ActId = "act1" | "act2" | "act3" | "act4" | "act5";

// Build tight zero-dead-air timelines for each of the 5 modular Acts (Cold Open lives cleanly at start of Act 1).
export const ACT1_SEQ = sequencePaced([
  { key: "cold_orbit", lines: ["L001"], lead: 0.25, tail: 0.2 },
  { key: "cold_dive", lines: ["L002"], lead: 0.14, tail: 0.16 },
  { key: "cold_land", lines: ["L003"], lead: 0.14, tail: 0.22 },
  { key: "ef00_rules", lines: ["L004"], lead: 0.16, tail: 0.18 },
  { key: "ef04_bins", lines: ["L005"], lead: 0.14, tail: 0.18 },
  { key: "ef08_sign", lines: ["L006"], lead: 0.14, tail: 0.18 },
  { key: "ef12_roofs", lines: ["L007"], lead: 0.14, tail: 0.18 },
  { key: "ef16_lamp", lines: ["L008"], lead: 0.14, tail: 0.18 },
  { key: "ef20_cars", lines: ["L009"], lead: 0.14, tail: 0.25 },
], lineDur);

export const ACT2_SEQ = sequencePaced([
  { key: "ef25_walls", lines: ["L010"], lead: 0.14, tail: 0.18 },
  { key: "ef30_buses", lines: ["L011"], lead: 0.14, tail: 0.18 },
  { key: "ef36_towers", lines: ["L012"], lead: 0.14, tail: 0.18 },
  { key: "ef42_plinths", lines: ["L013"], lead: 0.14, tail: 0.18 },
  { key: "ef50_record", lines: ["L014"], lead: 0.14, tail: 0.25 },
], lineDur);

export const ACT3_SEQ = sequencePaced([
  { key: "ef55_elreno", lines: ["L015"], lead: 0.14, tail: 0.18 },
  { key: "ef60_vacuum", lines: ["L016"], lead: 0.14, tail: 0.18 },
  { key: "ef65_skyline", lines: ["L017"], lead: 0.14, tail: 0.18 },
  { key: "ef70_mach1", lines: ["L018"], lead: 0.14, tail: 0.25 },
], lineDur);

export const ACT4_SEQ = sequencePaced([
  { key: "ef75_neptune", lines: ["L019"], lead: 0.14, tail: 0.18 },
  { key: "ef80_venus", lines: ["L020"], lead: 0.14, tail: 0.18 },
  { key: "ef86_continent", lines: ["L021"], lead: 0.14, tail: 0.18 },
  { key: "ef92_karman", lines: ["L022"], lead: 0.14, tail: 0.25 },
], lineDur);

export const ACT5_SEQ = sequencePaced([
  { key: "ef96_redspot", lines: ["L023"], lead: 0.14, tail: 0.18 },
  { key: "ef100_escape", lines: ["L024"], lead: 0.14, tail: 0.45 },
  { key: "callback", lines: ["L025"], lead: 0.35, tail: 0.8 },
], lineDur);

export function shotOf<K extends string>(shots: PacedShot<K>[], key: K): PacedShot<K> {
  const s = shots.find((x) => x.key === key);
  if (!s) throw new Error(`Missing shot ${key}`);
  return s;
}

export function linePlacement(lines: LinePlacement[], id: string): LinePlacement {
  const l = lines.find((x) => x.id === id);
  if (!l) throw new Error(`Missing line ${id}`);
  return l;
}

/** Smooth cubic Hermite interpolation on a [time, value] keyframe table. */
export function sampleKeys(keys: [number, number][], t: number): number {
  if (t <= keys[0][0]) return keys[0][1];
  const last = keys[keys.length - 1];
  if (t >= last[0]) return last[1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t >= t0 && t <= t1) {
      const u = (t - t0) / Math.max(1e-5, t1 - t0);
      const s = u * u * (3 - 2 * u);
      return v0 + (v1 - v0) * s;
    }
  }
  return last[1];
}

/** Exponential (log-space) interpolation for quantities spanning many orders of magnitude (damage, width, wind). */
export function sampleLogKeys(keys: [number, number][], t: number): number {
  if (t <= keys[0][0]) return keys[0][1];
  const last = keys[keys.length - 1];
  if (t >= last[0]) return last[1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t >= t0 && t <= t1) {
      const u = (t - t0) / Math.max(1e-5, t1 - t0);
      const s = u * u * (3 - 2 * u);
      if (v0 <= 0 || v1 <= 0) return v0 + (v1 - v0) * s;
      return Math.exp(Math.log(v0) * (1 - s) + Math.log(v1) * s);
    }
  }
  return last[1];
}

export type TornadoMetricsSnapshot = {
  ef: number;
  windKmh: number;
  mach: number;
  widthM: number;
  pCoreHpa: number;
  tempC: number;
  richter: number;
  damageUsd: number;
  /** Whether we're past Mach 1 so HUD right-col #3 switches from Core Pressure to Core Temp. */
  showTemp?: boolean;
};

export function fmtUsd(v: number): string {
  if (v < 100) return "$0";
  if (v >= 1e12) return `$${(v / 1e12).toFixed(v >= 10e12 ? 0 : 1)}T`;
  if (v >= 1e9) return `$${(v / 1e9).toFixed(v >= 10e9 ? 0 : 1)}B`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(v >= 10e6 ? 0 : 1)}M`;
  if (v >= 1e3) return `$${(v / 1e3).toFixed(v >= 100e3 ? 0 : 1)}K`;
  return `$${Math.round(v)}`;
}

export function fmtWidth(m: number): { val: string; unit: string } {
  if (m >= 1000) return { val: (m / 1000).toFixed(m >= 100000 ? 0 : 1), unit: "km" };
  return { val: Math.round(m).toLocaleString("en-US"), unit: "m" };
}

export function fmtWind(kmh: number): { val: string; unit: string } {
  const ms = kmh / 3.6;
  const mach = ms / 343;
  if (ms >= 5000) return { val: (ms / 1000).toFixed(1), unit: "km/s" };
  if (mach >= 1.0) return { val: mach.toFixed(mach >= 10 ? 1 : 2), unit: "MACH" };
  return { val: Math.round(kmh).toLocaleString("en-US"), unit: "km/h" };
}
