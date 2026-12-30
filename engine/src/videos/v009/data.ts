// AWKWARD SCALE 09: What If Gravity Turned Off for 60 Seconds?
// Single source of truth for timeline, voice tracks (Brandon), exact physics interpolation from numbers.json,
// continuous Mumbai sky/lighting/mist curves, and pixel-locked Part 4 <-> Part 5 seams.
import { sequencePaced, type PacedShot, type LinePlacement } from "../../lib/pacing";
import type { VoiceTrack } from "../../lib/voice";
import { lerpSky, pullOutCam, SKY_PRESETS, type SkyPreset } from "../../worlds/PlanetPullOut";
import manifest from "../../../public/voice/v009/manifest.json";

import L001 from "../../../public/voice/v009/L001.words.json";
import L002 from "../../../public/voice/v009/L002.words.json";
import L003 from "../../../public/voice/v009/L003.words.json";
import L004 from "../../../public/voice/v009/L004.words.json";
import L005 from "../../../public/voice/v009/L005.words.json";
import L006 from "../../../public/voice/v009/L006.words.json";
import L007 from "../../../public/voice/v009/L007.words.json";
import L008 from "../../../public/voice/v009/L008.words.json";
import L009 from "../../../public/voice/v009/L009.words.json";
import L010 from "../../../public/voice/v009/L010.words.json";
import L011 from "../../../public/voice/v009/L011.words.json";
import L012 from "../../../public/voice/v009/L012.words.json";
import L013 from "../../../public/voice/v009/L013.words.json";
import L014 from "../../../public/voice/v009/L014.words.json";
import L015 from "../../../public/voice/v009/L015.words.json";
import L016 from "../../../public/voice/v009/L016.words.json";
import L017 from "../../../public/voice/v009/L017.words.json";
import L018 from "../../../public/voice/v009/L018.words.json";
import L019 from "../../../public/voice/v009/L019.words.json";
import L020 from "../../../public/voice/v009/L020.words.json";
import L021 from "../../../public/voice/v009/L021.words.json";
import L022 from "../../../public/voice/v009/L022.words.json";
import L023 from "../../../public/voice/v009/L023.words.json";
import L024 from "../../../public/voice/v009/L024.words.json";
import L025 from "../../../public/voice/v009/L025.words.json";
import L026 from "../../../public/voice/v009/L026.words.json";
import L027 from "../../../public/voice/v009/L027.words.json";
import L028 from "../../../public/voice/v009/L028.words.json";
import L029 from "../../../public/voice/v009/L029.words.json";
import L030 from "../../../public/voice/v009/L030.words.json";
import L031 from "../../../public/voice/v009/L031.words.json";
import L032 from "../../../public/voice/v009/L032.words.json";
import L033 from "../../../public/voice/v009/L033.words.json";
import L034 from "../../../public/voice/v009/L034.words.json";
import L035 from "../../../public/voice/v009/L035.words.json";
import L036 from "../../../public/voice/v009/L036.words.json";
import L037 from "../../../public/voice/v009/L037.words.json";
import L038 from "../../../public/voice/v009/L038.words.json";
import L039 from "../../../public/voice/v009/L039.words.json";
import L040 from "../../../public/voice/v009/L040.words.json";
import L041 from "../../../public/voice/v009/L041.words.json";
import L042 from "../../../public/voice/v009/L042.words.json";
import L043 from "../../../public/voice/v009/L043.words.json";
import L044 from "../../../public/voice/v009/L044.words.json";
import L045 from "../../../public/voice/v009/L045.words.json";
import L046 from "../../../public/voice/v009/L046.words.json";
import L047 from "../../../public/voice/v009/L047.words.json";
import L048 from "../../../public/voice/v009/L048.words.json";
import L049 from "../../../public/voice/v009/L049.words.json";

export const VO_TRACKS: Record<string, VoiceTrack> = {
  L001, L002, L003, L004, L005, L006, L007, L008, L009, L010,
  L011, L012, L013, L014, L015, L016, L017, L018, L019, L020,
  L021, L022, L023, L024, L025, L026, L027, L028, L029, L030,
  L031, L032, L033, L034, L035, L036, L037, L038, L039, L040,
  L041, L042, L043, L044, L045, L046, L047, L048, L049,
};

const durMap = new Map<string, number>(manifest.map((m) => [m.id, m.duration]));
export const lineDur = (id: string) => durMap.get(id) ?? VO_TRACKS[id]?.duration ?? 5;

// ---- MODULAR 5-PART TIMELINE (GTA V Zero-Cut Sky-Swoops + 4 intentional 3.5-4.5 s silent spectacle pauses!) ----
export const ACT1_SEQ = sequencePaced([
  { key: "hook_mumbai",  lines: ["L001"], lead: 0.25, tail: 0.25 },
  { key: "hook_global",  lines: ["L002"], lead: 0.15, tail: 0.25 },
  { key: "hook_snap",    lines: ["L003"], lead: 0.15, tail: 0.35 },
  { key: "rewind",       lines: ["L004"], lead: 0.18, tail: 0.20 },
  { key: "tapri_intro",  lines: ["L005"], lead: 0.16, tail: 0.18 },
  { key: "core_rule",    lines: ["L006", "L007"], lead: 0.16, tail: 0.25 },
  { key: "zero_trigger", lines: ["L008"], lead: 0.18, tail: 0.40 },
  { key: "slowmo_ball",  lines: ["L009"], lead: 0.16, tail: 0.18 },
  // ★ SILENT SPECTACLE PAUSE #1 (3.6 s tail after L010 for wobbling chai & finger poke droplets!)
  { key: "slowmo_chai",  lines: ["L010"], lead: 0.16, tail: 3.65 },
  { key: "sneakers_up",  lines: ["L011"], lead: 0.14, tail: 0.16 },
  { key: "spin_myth",    lines: ["L012", "L013"], lead: 0.14, tail: 0.18 },
  { key: "anchored",     lines: ["L014"], lead: 0.14, tail: 0.18 },
  // Tail = 1.65 s for GTA V departure swoop out of Fred's body -> 150 km satellite seam!
  { key: "air_expand",   lines: ["L015", "L016"], lead: 0.14, tail: 1.65 },
], lineDur);

export const ACT2_SEQ = sequencePaced([
  // Lead = 1.65 s for GTA V satellite glide Mumbai -> Western Ghats -> plunge into Ruby's body!
  { key: "ghats_intro",  lines: ["L017"], lead: 1.65, tail: 0.16 },
  { key: "ghats_horiz",  lines: ["L018"], lead: 0.14, tail: 0.16 },
  // Tail 1.25 + Lead 1.45 = 2.70 s continuous GTA V swoop Ruby -> Prince!
  { key: "ghats_globes", lines: ["L019"], lead: 0.14, tail: 1.25 },
  { key: "ship_intro",   lines: ["L020"], lead: 1.45, tail: 0.16 },
  { key: "ship_spring",  lines: ["L021", "L022"], lead: 0.14, tail: 0.18 },
  // ★ SILENT SPECTACLE PAUSE #2 (3.2 s airborne ship spectacle + 1.5 s GTA V departure out of Prince -> 150 km seam!)
  { key: "ship_drift",   lines: ["L023"], lead: 0.14, tail: 4.70 },
], lineDur);

export const ACT3_SEQ = sequencePaced([
  // Lead = 1.65 s for GTA V satellite glide Arabian Sea -> exterior Flight AS-409 -> dive through Window 14A into Maya!
  { key: "jet_intro",    lines: ["L024", "L025"], lead: 1.65, tail: 0.16 },
  { key: "jet_lift",     lines: ["L026", "L027"], lead: 0.14, tail: 0.16 },
  { key: "jet_climb",    lines: ["L028"], lead: 0.14, tail: 0.16 },
  // Tail 1.35 + Lead 1.45 = 2.80 s continuous GTA V swoop Maya (out Window 14A) -> Kabir (Thar Desert)!
  { key: "jet_flameout", lines: ["L029"], lead: 0.14, tail: 1.35 },
  { key: "desert_intro", lines: ["L030", "L031"], lead: 1.45, tail: 0.16 },
  // Tail = 1.65 s for GTA V departure out of Kabir -> 150 km satellite seam!
  { key: "desert_peak",  lines: ["L032", "L033"], lead: 0.14, tail: 1.65 },
], lineDur);

export const ACT4_SEQ = sequencePaced([
  // Lead = 1.65 s for GTA V satellite glide Thar Desert -> Mumbai -> plunge into Fred beside Antilia!
  { key: "mumbai_antilia",   lines: ["L034"], lead: 1.65, tail: 0.18 },
  // ★ SILENT SPECTACLE PAUSE #3 (4.5 s tail after L035 for unbroken Mumbai landmarks -> curved India PlanetPullOut!)
  { key: "mumbai_pullout",   lines: ["L035"], lead: 0.14, tail: 4.55 },
  { key: "orbit_pressure",   lines: ["L036"], lead: 0.14, tail: 0.18 },
  { key: "orbit_tangent",    lines: ["L037"], lead: 0.14, tail: 0.18 },
  // Ends pixel-locked at 18,500 km whole Earth orbit -> Act 5 orbital dive!
  { key: "orbit_core_caveat",lines: ["L038"], lead: 0.14, tail: 0.45 },
], lineDur);

export const ACT5_SEQ = sequencePaced([
  // Lead = 2.15 s for EPIC GTA V ORBITAL DIVE from 18,500 km -> India -> Antilia -> Fred hovering at 54.5 m!
  { key: "mumbai_hover56", lines: ["L039"], lead: 2.15, tail: 0.16 },
  { key: "countdown",      lines: ["L040"], lead: 0.12, tail: 0.14 },
  { key: "snap_trigger",   lines: ["L041"], lead: 0.08, tail: 0.14 },
  // ★ SILENT SPECTACLE PAUSE #4 (3.6 s tail after L042 for Mumbai 118 km/h drop & Minecraft-grade impacts!)
  { key: "mumbai_crash",   lines: ["L042"], lead: 0.10, tail: 3.65 },
  { key: "global_bill",    lines: ["L043"], lead: 0.14, tail: 0.90 },
  { key: "ghats_crash",    lines: ["L044"], lead: 1.05, tail: 0.90 },
  { key: "ship_crash",     lines: ["L045"], lead: 1.05, tail: 0.90 },
  { key: "desert_crash",   lines: ["L046"], lead: 1.05, tail: 0.90 },
  { key: "reflection",     lines: ["L047"], lead: 0.25, tail: 0.90 },
  { key: "sunny_callback", lines: ["L048"], lead: 1.05, tail: 0.25 },
  { key: "tagline",        lines: ["L049"], lead: 0.18, tail: 1.00 },
], lineDur);

export const ACT1_START = 0;
export const ACT2_START = ACT1_START + ACT1_SEQ.duration;
export const ACT3_START = ACT2_START + ACT2_SEQ.duration;
export const ACT4_START = ACT3_START + ACT3_SEQ.duration;
export const ACT5_START = ACT4_START + ACT4_SEQ.duration;

// ---- EXACT PHYSICS TABLES FROM videos/09-Turn-Off-Gravity-for-60-Seconds/numbers.json ----
// 1D Compressible Euler atmosphere samples [simT_s, value]
const SEA_PRESSURE_KPA: [number, number][] = [
  [0, 101.3], [2, 93.5], [5, 83.4], [10, 69.6], [15, 58.7],
  [20, 50.1], [25, 43.2], [30, 37.6], [34.1, 33.7], [40, 29.2],
  [45, 25.9], [50, 23.2], [55, 20.9], [60, 18.9],
];
const SEA_EQ_ALT_M: [number, number][] = [
  [0, 0], [2, 676], [5, 1643], [10, 3173], [15, 4600],
  [20, 5935], [25, 7180], [30, 8360], [34.1, 8848], [40, 10490],
  [45, 11494], [50, 12440], [55, 13320], [60, 14154],
];
const DRY_TEMP_C: [number, number][] = [
  [0, 28.0], [2, 22.8], [5, 14.3], [10, 0.8], [15, -11.5],
  [20, -22.7], [30, -41.9], [40, -57.5], [45, -64.8], [55, -76.8], [60, -82.6],
];
const CRUISE_VUP_KMH: [number, number][] = [
  [0, 0], [5, 176.4], [10, 352.7], [15, 528.9], [20, 704.8],
  [25, 748.0], [30, 761.0], [31.4, 745.0], [35, 690.0], [45, 635.2], [60, 541.6],
];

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

export function sampleLinear(keys: [number, number][], t: number): number {
  if (t <= keys[0][0]) return keys[0][1];
  const last = keys[keys.length - 1];
  if (t >= last[0]) return last[1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t >= t0 && t <= t1) {
      const u = (t - t0) / Math.max(1e-5, t1 - t0);
      return v0 + (v1 - v0) * u;
    }
  }
  return last[1];
}

export const seaPressureAt = (simT: number) => sampleLinear(SEA_PRESSURE_KPA, Math.max(0, Math.min(60, simT)));
export const seaEqAltAt = (simT: number) => sampleLinear(SEA_EQ_ALT_M, Math.max(0, Math.min(60, simT)));
export const dryTempAt = (simT: number) => sampleLinear(DRY_TEMP_C, Math.max(0, Math.min(60, simT)));
export const cruiseVupKmhAt = (simT: number) => sampleLinear(CRUISE_VUP_KMH, Math.max(0, Math.min(60, simT)));

/** Exact centrifugal lift height h(t) = 0.5 * a_r * t^2 by location (numbers.json). */
export const mumbaiLiftM = (simT: number) => 0.5 * 0.03026 * Math.max(0, simT) ** 2;
export const desertLiftM = (simT: number) => 0.5 * 0.02694 * Math.max(0, simT) ** 2;

/** Continuous sky progression as Earth's atmosphere thins from 101.3 kPa -> 18.9 kPa! */
const ICY_HAZE: SkyPreset = {
  top: "#28589c",
  horizon: "#d8eaf5",
  fog: "#cde0ed",
  sun: "#fff8e8",
  sunInt: 2.0,
  hemiSky: "#cfe8ff",
  hemiGround: "#657d8a",
  hemiInt: 1.15,
};
const THIN_INDIGO: SkyPreset = {
  top: "#0a1638",
  horizon: "#4a6c9e",
  fog: "#385278",
  sun: "#e6f2ff",
  sunInt: 1.5,
  hemiSky: "#6f92c4",
  hemiGround: "#28364a",
  hemiInt: 0.78,
};

export function atmosphereSkyAt(simT: number): SkyPreset {
  if (simT <= 0) return SKY_PRESETS.noon;
  if (simT <= 24) return lerpSky(SKY_PRESETS.noon, ICY_HAZE, simT / 24);
  if (simT <= 60) return lerpSky(ICY_HAZE, THIN_INDIGO, (simT - 24) / 36);
  // After T=60s snap-back, atmosphere rushes back over 10 s
  return lerpSky(THIN_INDIGO, SKY_PRESETS.noon, Math.min(1, (simT - 60) / 10));
}

export type GravityHudSnapshot = {
  simT: number;               // -5..60..72 simulation seconds
  gravity: number;            // 9.81 or 0.00
  feedLabel: string;          // e.g. "FRED-01 · MUMBAI STREET · 19.08°N"
  badge?: string;             // e.g. "SLOW MOTION · 0.25×" or "GRAVITY RESTORED"
  pressureKpa: number;
  eqAltM: number;
  liftM: number;
  extraLabel: string;
  extraVal: string;
  extraUnit?: string;
  extraSub: string;
  extraHot?: boolean;
};

// Shared satellite-glide HUD snapshot so Act 1->2, 2->3, and 3->4 seams are 100% pixel-identical (3D + HUD)!
export function satelliteSeamSnap(
  simT: number,
  feedLabel: string,
  routeSub: string,
  liftM: number
): GravityHudSnapshot {
  return {
    simT,
    gravity: 0.0,
    feedLabel,
    pressureKpa: seaPressureAt(simT),
    eqAltM: seaEqAltAt(simT),
    liftM,
    extraLabel: "CAMERA ALTITUDE",
    extraVal: "150",
    extraUnit: "km",
    extraSub: routeSub,
    extraHot: false,
  };
}

// Shared PlanetPullOut look origin for Mumbai
export const MUMBAI_PULLOUT_LOOK: [number, number, number] = [0, 0, -24];
export const PULLOUT_START_ALT = 65;
export const PULLOUT_ORBIT_ALT = 18_500_000;
export const PULLOUT_ORBIT_CAM = pullOutCam(PULLOUT_ORBIT_ALT, { look: MUMBAI_PULLOUT_LOOK });
