// AWKWARD SCALE 08 (Tornado Remake on Engine v4.9-5.0):
// Reuses exact v002 narration audio & word timings (L001..L025, zero ElevenLabs credits).
// ZERO-CUT CONTINUOUS ARCHITECTURE:
//   - All 5 Parts share one global timeline (ACT_START), one continuous sky/storm/heat progression,
//     one shared Rapier street-to-downtown simulation across Part 1 -> Part 2, and exact pullOutCam seams
//     across Part 2 -> Part 3 -> Part 4 -> Part 5!
//   - Includes 4.2 s intentional silent spectacle pause on the biggest pull-out climb (end of Part 4: 3,800 km -> 22,000 km).
import { sequencePaced, type PacedShot, type LinePlacement } from "../../lib/pacing";
import type { VoiceTrack } from "../../lib/voice";
import { lerpSky, pullOutCam, SKY_PRESETS, type SkyPreset } from "../../worlds/PlanetPullOut";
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

export const ACT1_SEQ = sequencePaced([
  { key: "cold_orbit", lines: ["L001"], lead: 0.25, tail: 0.20 },
  { key: "cold_dive",  lines: ["L002"], lead: 0.14, tail: 0.16 },
  { key: "cold_land",  lines: ["L003"], lead: 0.14, tail: 0.22 },
  { key: "ef00_rules", lines: ["L004"], lead: 0.16, tail: 0.18 },
  { key: "ef04_bins",  lines: ["L005"], lead: 0.14, tail: 0.18 },
  { key: "ef08_sign",  lines: ["L006"], lead: 0.14, tail: 0.18 },
  { key: "ef12_roofs", lines: ["L007"], lead: 0.14, tail: 0.18 },
  { key: "ef16_lamp",  lines: ["L008"], lead: 0.14, tail: 0.18 },
  { key: "ef20_cars",  lines: ["L009"], lead: 0.14, tail: 0.25 },
], lineDur);

export const ACT2_SEQ = sequencePaced([
  { key: "ef25_walls",   lines: ["L010"], lead: 0.14, tail: 0.18 },
  { key: "ef30_buses",   lines: ["L011"], lead: 0.14, tail: 0.18 },
  { key: "ef36_towers",  lines: ["L012"], lead: 0.14, tail: 0.18 },
  { key: "ef42_plinths", lines: ["L013"], lead: 0.14, tail: 0.18 },
  { key: "ef50_record",  lines: ["L014"], lead: 0.14, tail: 0.25 },
], lineDur);

export const ACT3_SEQ = sequencePaced([
  { key: "ef55_elreno",  lines: ["L015"], lead: 0.14, tail: 0.18 },
  { key: "ef60_vacuum",  lines: ["L016"], lead: 0.14, tail: 0.18 },
  { key: "ef65_skyline", lines: ["L017"], lead: 0.14, tail: 0.18 },
  { key: "ef70_mach1",   lines: ["L018"], lead: 0.14, tail: 0.25 },
], lineDur);

// Part 4 includes the 4.2 s silent spectacle breathing room at the climax of PlanetPullOut (3,800 km -> 22,000 km whole globe!)
export const ACT4_SEQ = sequencePaced([
  { key: "ef75_neptune",   lines: ["L019"], lead: 0.14, tail: 0.18 },
  { key: "ef80_venus",     lines: ["L020"], lead: 0.14, tail: 0.18 },
  { key: "ef86_continent", lines: ["L021"], lead: 0.14, tail: 0.18 },
  { key: "ef92_karman",    lines: ["L022"], lead: 0.14, tail: 4.45 },
], lineDur);

export const ACT5_SEQ = sequencePaced([
  { key: "ef96_redspot", lines: ["L023"], lead: 0.14, tail: 0.18 },
  { key: "ef100_escape", lines: ["L024"], lead: 0.14, tail: 0.45 },
  { key: "callback",     lines: ["L025"], lead: 0.35, tail: 0.80 },
], lineDur);

// Global offsets for seamless multi-act continuity
export const ACT1_START = 0;
export const ACT2_START = ACT1_START + ACT1_SEQ.duration;
export const ACT3_START = ACT2_START + ACT2_SEQ.duration;
export const ACT4_START = ACT3_START + ACT3_SEQ.duration;
export const ACT5_START = ACT4_START + ACT4_SEQ.duration;

// Exact pixel-locked camera & altitude seam constants across all Parts
export const SEAM_1_2_POS: [number, number, number] = [-7.5, 10.5, 38.0];
export const SEAM_1_2_LOOK: [number, number, number] = [0.2, 9.2, -16.0];
export const SEAM_1_2_FOV = 54;

export const SEAM_2_3_ALT = 125;
export const SEAM_2_3_LOOK: [number, number, number] = [0, 0, -24];
export const SEAM_2_3_CAM = pullOutCam(SEAM_2_3_ALT, { look: SEAM_2_3_LOOK });

export const SEAM_3_4_ALT = 2_400;
export const SEAM_3_4_CAM = pullOutCam(SEAM_3_4_ALT, { look: SEAM_2_3_LOOK });

export const SEAM_4_5_ALT = 22_000_000;
export const SEAM_4_5_CAM = pullOutCam(SEAM_4_5_ALT, { look: SEAM_2_3_LOOK });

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

/** Exponential (log-space) interpolation for quantities spanning many orders of magnitude. */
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

/** Hold each milestone plateau cleanly while the narrator quotes it so HUD never drifts ahead of voice. */
export function buildPlateauKeys(
  segments: { start: number; end: number; val: number }[],
  rampSec = 0.85,
): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (i === 0) {
      out.push([seg.start, seg.val]);
      out.push([seg.end, seg.val]);
    } else {
      const arrive = Math.min(seg.end - 0.1, seg.start + rampSec);
      out.push([arrive, seg.val]);
      out.push([seg.end, seg.val]);
    }
  }
  return out;
}

/** Continuous linear-feel sky preset across the ENTIRE video (sunny noon -> overcast -> storm -> space). Zero sudden pops! */
export function stormSkyAt(storm: number): SkyPreset {
  const s = Math.max(0, Math.min(1, storm));
  return lerpSky(SKY_PRESETS.noon, SKY_PRESETS.storm, s);
}

// Shared continuous street-to-downtown vortex trajectory spanning Part 1 + Part 2 seamlessly!
const S1_EF00 = shotOf(ACT1_SEQ.shots, "ef00_rules");
const S1_EF04 = shotOf(ACT1_SEQ.shots, "ef04_bins");
const S1_EF08 = shotOf(ACT1_SEQ.shots, "ef08_sign");
const S1_EF12 = shotOf(ACT1_SEQ.shots, "ef12_roofs");
const S1_EF16 = shotOf(ACT1_SEQ.shots, "ef16_lamp");
const S1_EF20 = shotOf(ACT1_SEQ.shots, "ef20_cars");

const S2_EF25 = shotOf(ACT2_SEQ.shots, "ef25_walls");
const S2_EF30 = shotOf(ACT2_SEQ.shots, "ef30_buses");
const S2_EF36 = shotOf(ACT2_SEQ.shots, "ef36_towers");
const S2_EF42 = shotOf(ACT2_SEQ.shots, "ef42_plinths");
const S2_EF50 = shotOf(ACT2_SEQ.shots, "ef50_record");

export const T_SIM_START = S1_EF00.start;
export const STREET_SIM_DURATION = Math.ceil(ACT1_SEQ.duration + ACT2_SEQ.duration - T_SIM_START + 2);

const st1 = (s: { start: number }) => Math.max(0, s.start - T_SIM_START);
const st2 = (s: { start: number }) => Math.max(0, ACT2_START + s.start - T_SIM_START);
const stEnd = STREET_SIM_DURATION;

const SHARED_VX: [number, number][] = [
  [0, 1.4], [st1(S1_EF04), -1.0], [st1(S1_EF08), 1.4], [st1(S1_EF12), -1.5], [st1(S1_EF16), 1.1], [st1(S1_EF20), -0.8],
  [st2(S2_EF25), 0.2], [st2(S2_EF30), 1.8], [st2(S2_EF36), -2.0], [st2(S2_EF42), 2.2], [st2(S2_EF50), -1.0], [stEnd, 0.0],
];
const SHARED_VZ: [number, number][] = [
  [0, -78], [st1(S1_EF04), -58], [st1(S1_EF08), -40], [st1(S1_EF12), -26], [st1(S1_EF16), -20], [st1(S1_EF20), -16],
  [st2(S2_EF25), -16], [st2(S2_EF30), -22], [st2(S2_EF36), -46], [st2(S2_EF42), -56], [st2(S2_EF50), -34], [stEnd, -24],
];
const SHARED_VR: [number, number][] = [
  [0, 2.4], [st1(S1_EF04), 3.7], [st1(S1_EF08), 5.3], [st1(S1_EF12), 7.2], [st1(S1_EF16), 9.0], [st1(S1_EF20), 10.8],
  [st2(S2_EF25), 12.4], [st2(S2_EF30), 15.8], [st2(S2_EF36), 20.5], [st2(S2_EF42), 26.5], [st2(S2_EF50), 33.5], [stEnd, 40.0],
];
const SHARED_VW: [number, number][] = [
  [0, 26], [st1(S1_EF04), 38], [st1(S1_EF08), 52], [st1(S1_EF12), 66], [st1(S1_EF16), 78], [st1(S1_EF20), 92],
  [st2(S2_EF25), 102], [st2(S2_EF30), 124], [st2(S2_EF36), 152], [st2(S2_EF42), 184], [st2(S2_EF50), 222], [stEnd, 250],
];
const SHARED_VH: [number, number][] = [
  [0, 74], [st1(S1_EF08), 86], [st1(S1_EF16), 102], [st2(S2_EF25), 120],
  [st2(S2_EF36), 160], [st2(S2_EF50), 210], [stEnd, 240],
];

export const sharedVortexCenter = (simT: number): [number, number] => [sampleKeys(SHARED_VX, simT), sampleKeys(SHARED_VZ, simT)];
export const sharedVortexRadius = (simT: number) => sampleKeys(SHARED_VR, simT);
export const sharedVortexWind = (simT: number) => sampleKeys(SHARED_VW, simT);
export const sharedVortexHeight = (simT: number) => sampleKeys(SHARED_VH, simT);

export type TornadoMetricsSnapshot = {
  ef: number;
  windKmh: number;
  mach: number;
  widthM: number;
  pCoreHpa: number;
  tempC: number;
  richter: number;
  damageUsd: number;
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
