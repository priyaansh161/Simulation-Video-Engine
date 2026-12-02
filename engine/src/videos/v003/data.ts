// SHARED VERIFIED TIMELINE, STRICT PLATEAU-SYNCED PHYSICS CURVES & WORD TRACKS FOR AWKWARD SCALE 03:
// "What If a Coin-Sized Black Hole Appeared on Your Street? (1 Coin to the Solar System)"
import { sequencePaced, type PacedShot, type LinePlacement } from "../../lib/pacing";
import type { VoiceTrack } from "../../lib/voice";
import manifest from "../../../public/voice/v003/manifest.json";

import L001 from "../../../public/voice/v003/L001.words.json";
import L002 from "../../../public/voice/v003/L002.words.json";
import L003 from "../../../public/voice/v003/L003.words.json";
import L004 from "../../../public/voice/v003/L004.words.json";
import L005 from "../../../public/voice/v003/L005.words.json";
import L006 from "../../../public/voice/v003/L006.words.json";
import L007 from "../../../public/voice/v003/L007.words.json";
import L008 from "../../../public/voice/v003/L008.words.json";
import L009 from "../../../public/voice/v003/L009.words.json";
import L010 from "../../../public/voice/v003/L010.words.json";
import L011 from "../../../public/voice/v003/L011.words.json";
import L012 from "../../../public/voice/v003/L012.words.json";
import L013 from "../../../public/voice/v003/L013.words.json";
import L014 from "../../../public/voice/v003/L014.words.json";
import L015 from "../../../public/voice/v003/L015.words.json";
import L016 from "../../../public/voice/v003/L016.words.json";
import L017 from "../../../public/voice/v003/L017.words.json";
import L018 from "../../../public/voice/v003/L018.words.json";
import L019 from "../../../public/voice/v003/L019.words.json";
import L020 from "../../../public/voice/v003/L020.words.json";
import L021 from "../../../public/voice/v003/L021.words.json";
import L022 from "../../../public/voice/v003/L022.words.json";
import L023 from "../../../public/voice/v003/L023.words.json";
import L024 from "../../../public/voice/v003/L024.words.json";
import L025 from "../../../public/voice/v003/L025.words.json";
import L026 from "../../../public/voice/v003/L026.words.json";

export const VO_TRACKS: Record<string, VoiceTrack> = {
  L001, L002, L003, L004, L005, L006, L007, L008, L009, L010,
  L011, L012, L013, L014, L015, L016, L017, L018, L019, L020,
  L021, L022, L023, L024, L025, L026,
};

const durMap = new Map<string, number>(manifest.map((m) => [m.id, m.duration]));
export const lineDur = (id: string) => durMap.get(id) ?? VO_TRACKS[id]?.duration ?? 5;

export const ACT1_SEQ = sequencePaced([
  { key: "cold_orbit",   lines: ["L001"], lead: 0.22, tail: 0.18 },
  { key: "cold_dive",    lines: ["L002"], lead: 0.14, tail: 0.20 },
  { key: "paradox",      lines: ["L003"], lead: 0.14, tail: 0.18 },
  { key: "s01_coins",    lines: ["L004"], lead: 0.14, tail: 0.18 },
  { key: "s02_bins",     lines: ["L005"], lead: 0.14, tail: 0.18 },
  { key: "s03_sign",     lines: ["L006"], lead: 0.14, tail: 0.18 },
  { key: "s04_lamp",     lines: ["L007"], lead: 0.14, tail: 0.18 },
  { key: "s05_autos",    lines: ["L008"], lead: 0.14, tail: 0.24 },
], lineDur);

export const ACT2_SEQ = sequencePaced([
  { key: "s06_houses",   lines: ["L009"], lead: 0.14, tail: 0.18 },
  { key: "s07_buses",    lines: ["L010"], lead: 0.14, tail: 0.18 },
  { key: "s08_facade",   lines: ["L011"], lead: 0.14, tail: 0.18 },
  { key: "s09_plinths",  lines: ["L012"], lead: 0.14, tail: 0.18 },
  { key: "s10_everest",  lines: ["L013"], lead: 0.14, tail: 0.24 },
], lineDur);

export const ACT3_SEQ = sequencePaced([
  { key: "s11_crust",    lines: ["L014"], lead: 0.14, tail: 0.18 },
  { key: "s12_clouds",   lines: ["L015"], lead: 0.14, tail: 0.18 },
  { key: "s13_oceans",   lines: ["L016"], lead: 0.14, tail: 0.18 },
  { key: "s14_moonmass", lines: ["L017"], lead: 0.14, tail: 0.18 },
  { key: "s15_plates",   lines: ["L018"], lead: 0.14, tail: 0.24 },
], lineDur);

export const ACT4_SEQ = sequencePaced([
  { key: "s16_roche",    lines: ["L019"], lead: 0.14, tail: 0.18 },
  { key: "s17_coin22",   lines: ["L020"], lead: 0.14, tail: 0.18 },
  { key: "s18_jupiter",  lines: ["L021"], lead: 0.14, tail: 0.24 },
], lineDur);

export const ACT5_SEQ = sequencePaced([
  { key: "s19_sun",      lines: ["L022"], lead: 0.14, tail: 0.18 },
  { key: "s20_sunwide",  lines: ["L023"], lead: 0.14, tail: 0.18 },
  { key: "s21_60au",     lines: ["L024"], lead: 0.14, tail: 0.45 },
  { key: "callback",     lines: ["L025", "L026"], lead: 0.32, gap: 0.24, tail: 0.55 },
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

/**
 * STRICT HUD-TO-NARRATION PLATEAU BUILDER (Binding Rule #5):
 * Holds each milestone value flat across the entire shot while the narrator quotes that figure,
 * ramping smoothly to the next milestone ONLY as the next line begins!
 */
export function buildPlateauKeys(
  segments: { start: number; end: number; val: number }[],
  rampSec = 0.9,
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

export type BlackHoleMetricsSnapshot = {
  massKg: number;
  dsMeters: number;
  gPull: number;
  gaugeLabel: string;
  damageUsd: number;
  richter: number;
  tempC: number;
  /** 0..1 progress along the 5-Act scale bar (1 Coin -> Solar System). */
  scaleProgress: number;
  /** Optional Hawking note shown under ACCRETION TEMP during Act 1. */
  hawkingNote?: string;
};

const AU = 1.495978707e11;
const M_EARTH = 5.9722e24;
const M_SUN = 1.9885e30;

export function fmtHorizon(m: number): { val: string; unit: string } {
  if (m >= AU * 0.1) return { val: (m / AU).toFixed(m >= 10 * AU ? 1 : 2), unit: "AU" };
  if (m >= 1e9) return { val: `${(m / 1e9).toFixed(2)}M`, unit: "km" };
  if (m >= 1e6) return { val: Math.round(m / 1e3).toLocaleString("en-US"), unit: "km" };
  if (m >= 1000) return { val: (m / 1000).toFixed(2), unit: "km" };
  if (m >= 1) return { val: m.toFixed(2), unit: "m" };
  if (m >= 1e-3) return { val: (m * 1e3).toFixed(m >= 0.01 ? 1 : 2), unit: "mm" };
  if (m >= 1e-6) return { val: (m * 1e6).toFixed(1), unit: "μm" };
  if (m >= 1e-9) return { val: (m * 1e9).toFixed(1), unit: "nm" };
  if (m >= 1e-12) return { val: (m * 1e12).toFixed(2), unit: "pm" };
  if (m < 1e-20) return { val: "0", unit: "m" };
  return { val: (m * 1e15).toFixed(2), unit: "fm" };
}

export function fmtMass(kg: number): { val: string; unit: string; sub: string } {
  if (kg <= 0.01) return { val: "5.0", unit: "g", sub: "ORDINARY INDIAN COIN" };
  if (kg >= M_SUN * 1e6) return { val: `${(kg / M_SUN / 1e9).toFixed(2)}B`, unit: "M☉", sub: "> 300× SAGITTARIUS A*" };
  if (kg >= M_SUN * 100) return { val: `${Math.round(kg / M_SUN / 1e3).toLocaleString("en-US")}K`, unit: "M☉", sub: "SUN-DIAMETER HORIZON" };
  if (kg >= M_SUN * 0.5) return { val: (kg / M_SUN).toFixed(2), unit: "M☉", sub: "333,000 EARTH MASSES" };
  if (kg >= M_EARTH * 0.5) return { val: (kg / M_EARTH).toFixed(2), unit: "M⊕", sub: kg >= M_EARTH * 100 ? "1 JUPITER MASS (318 M⊕)" : kg >= M_EARTH * 1.2 ? "= 1 INDIAN ₹1 COIN (22 mm)" : "1.0 EARTH MASS (17.7 mm)" };
  if (kg >= 1e21) return { val: (kg / 1e21).toFixed(kg >= 1e22 ? 0 : 1), unit: "×10²¹ kg", sub: kg >= 7e22 ? "≈ 1 MOON MASS (0.22 mm)" : "PLANETARY CRUST SCALE" };
  if (kg >= 1e18) return { val: (kg / 1e18).toFixed(1), unit: "×10¹⁸ kg", sub: kg >= 4.5e18 ? "≈ MOUNT EVEREST MASS" : "DOWNTOWN CORE MASS" };
  if (kg >= 1e15) return { val: (kg / 1e15).toFixed(kg >= 1e16 ? 0 : 1), unit: "×10¹⁵ kg", sub: "QUADRILLION KG SCALE" };
  return { val: (kg / 1e12).toFixed(kg >= 1e13 ? 0 : 1), unit: "×10¹² kg", sub: "TRILLION KG PRIMORDIAL SEED" };
}

export function fmtG(g: number): { val: string; unit: string } {
  if (g >= 1e12) return { val: `${(g / 1e12).toFixed(1)}T`, unit: "G" };
  if (g >= 1e9) return { val: `${(g / 1e9).toFixed(1)}B`, unit: "G" };
  if (g >= 1e6) return { val: `${(g / 1e6).toFixed(1)}M`, unit: "G" };
  if (g >= 1e3) return { val: `${(g / 1e3).toFixed(1)}K`, unit: "G" };
  if (g < 0.01 && g > 0) return { val: g.toFixed(4), unit: "G" };
  return { val: g >= 100 ? Math.round(g).toLocaleString("en-US") : g.toFixed(1), unit: "G" };
}

export function fmtTemp(c: number): { val: string; unit: string } {
  if (c >= 1e9) return { val: `${(c / 1e9).toFixed(2)}B`, unit: "°C" };
  if (c >= 1e6) return { val: `${(c / 1e6).toFixed(1)}M`, unit: "°C" };
  if (c >= 1e4) return { val: `${Math.round(c / 1e3).toLocaleString("en-US")}K`, unit: "°C" };
  return { val: Math.round(c).toLocaleString("en-US"), unit: "°C" };
}

export function fmtUsd(v: number): string {
  if (v < 100) return "$0";
  if (v >= 1e12) return `$${(v / 1e12).toFixed(v >= 10e12 ? 0 : 1)}T`;
  if (v >= 1e9) return `$${(v / 1e9).toFixed(v >= 10e9 ? 0 : 1)}B`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(v >= 10e6 ? 0 : 1)}M`;
  if (v >= 1e3) return `$${(v / 1e3).toFixed(v >= 100e3 ? 0 : 1)}K`;
  return `$${Math.round(v)}`;
}
