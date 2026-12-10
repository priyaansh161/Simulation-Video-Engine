// AWKWARD SCALE 10: What If Every Punch Got 10x Stronger? (100 J to Planet Killer)
// Single source of truth for all 50 Brandon voice tracks, 5-Act paced timeline with active 5.5-8.0 s
// NPC/visual spectacle stretches (DIRECTION_GITA §6), and pixel-locked Act seams!
import { sequencePaced, type PacedShot, type LinePlacement } from "../../lib/pacing";
import type { VoiceTrack } from "../../lib/voice";
import { pullOutCam, SKY_PRESETS, lerpSky, type SkyPreset } from "../../worlds/PlanetPullOut";
import manifest from "../../../public/voice/v010/manifest.json";

import L001 from "../../../public/voice/v010/L001.words.json";
import N001 from "../../../public/voice/v010/N001.words.json";
import N002 from "../../../public/voice/v010/N002.words.json";
import N003 from "../../../public/voice/v010/N003.words.json";
import L002 from "../../../public/voice/v010/L002.words.json";
import L003 from "../../../public/voice/v010/L003.words.json";
import L004 from "../../../public/voice/v010/L004.words.json";
import L005 from "../../../public/voice/v010/L005.words.json";
import L006 from "../../../public/voice/v010/L006.words.json";
import L007 from "../../../public/voice/v010/L007.words.json";
import L008 from "../../../public/voice/v010/L008.words.json";
import L009 from "../../../public/voice/v010/L009.words.json";
import L010 from "../../../public/voice/v010/L010.words.json";
import L011 from "../../../public/voice/v010/L011.words.json";
import L012 from "../../../public/voice/v010/L012.words.json";
import L013 from "../../../public/voice/v010/L013.words.json";
import L014 from "../../../public/voice/v010/L014.words.json";
import L015 from "../../../public/voice/v010/L015.words.json";
import L016 from "../../../public/voice/v010/L016.words.json";
import L017 from "../../../public/voice/v010/L017.words.json";
import L018 from "../../../public/voice/v010/L018.words.json";
import L019 from "../../../public/voice/v010/L019.words.json";
import L020 from "../../../public/voice/v010/L020.words.json";
import L021 from "../../../public/voice/v010/L021.words.json";
import L022 from "../../../public/voice/v010/L022.words.json";
import L023 from "../../../public/voice/v010/L023.words.json";
import L024 from "../../../public/voice/v010/L024.words.json";
import L025 from "../../../public/voice/v010/L025.words.json";
import L026 from "../../../public/voice/v010/L026.words.json";
import L027 from "../../../public/voice/v010/L027.words.json";
import L028 from "../../../public/voice/v010/L028.words.json";
import L029 from "../../../public/voice/v010/L029.words.json";
import L030 from "../../../public/voice/v010/L030.words.json";
import L031 from "../../../public/voice/v010/L031.words.json";
import L032 from "../../../public/voice/v010/L032.words.json";
import L033 from "../../../public/voice/v010/L033.words.json";
import L034 from "../../../public/voice/v010/L034.words.json";
import L035 from "../../../public/voice/v010/L035.words.json";
import L036 from "../../../public/voice/v010/L036.words.json";
import L037 from "../../../public/voice/v010/L037.words.json";
import L038 from "../../../public/voice/v010/L038.words.json";
import L039 from "../../../public/voice/v010/L039.words.json";
import L040 from "../../../public/voice/v010/L040.words.json";
import L041 from "../../../public/voice/v010/L041.words.json";
import L042 from "../../../public/voice/v010/L042.words.json";
import L043 from "../../../public/voice/v010/L043.words.json";
import L044 from "../../../public/voice/v010/L044.words.json";
import L045 from "../../../public/voice/v010/L045.words.json";
import L046 from "../../../public/voice/v010/L046.words.json";
import L047 from "../../../public/voice/v010/L047.words.json";
import L048 from "../../../public/voice/v010/L048.words.json";
import L049 from "../../../public/voice/v010/L049.words.json";
import L050 from "../../../public/voice/v010/L050.words.json";

export const VO_TRACKS: Record<string, VoiceTrack> = {
  L001, L002, L003, L004, L005, L006, L007, L008, L009, L010,
  L011, L012, L013, L014, L015, L016, L017, L018, L019, L020,
  L021, L022, L023, L024, L025, L026, L027, L028, L029, L030,
  L031, L032, L033, L034, L035, L036, L037, L038, L039, L040,
  L041, L042, L043, L044, L045, L046, L047, L048, L049, L050,
  N001, N002, N003,
};

/**
 * v2 re-cut: seconds cut from the START of a paid line (clean word boundary).
 * L010 drops "Your friend drops his bag and stumbles back." and starts at "Then".
 */
export const VO_TRIM: Record<string, number> = { L010: 2.90 };

for (const [id, cut] of Object.entries(VO_TRIM)) {
  const tr = VO_TRACKS[id];
  VO_TRACKS[id] = {
    duration: tr.duration - cut,
    words: tr.words.filter((w) => w.start >= cut).map((w) => ({ ...w, start: w.start - cut, end: w.end - cut })),
  };
}

const durMap = new Map<string, number>(manifest.map((m) => [m.id, m.duration]));
export const lineDur = (id: string) => (durMap.get(id) ?? VO_TRACKS[id]?.duration ?? 5) - (VO_TRIM[id] ?? 0);

// ---- MODULAR 5-ACT TIMELINE (Active 5.5-8.0 s visual & NPC stretches — DIRECTION_GITA §6!) ----
export const ACT1_SEQ = sequencePaced(
  [
    // v2 HOOK: 3-step visual rule demo (flash-forward), each punch a tighter contact insert.
    { key: "hook_1",      lines: ["L001"], lead: 0.60, tail: 0.30 },
    { key: "hook_2",      lines: ["L002"], lead: 0.15, tail: 0.30 },
    // Wall breach + 6 s outside title stretch (dust over the street).
    { key: "hook_3",      lines: ["L003"], lead: 0.15, tail: 6.00 },
    // v2: L004 plays over a REWIND back to the quiet gym; L005 over a tight insert of the wrapped fists.
    { key: "rewind",      lines: ["L004"], lead: 0.30, tail: 0.30 },
    { key: "rules",       lines: ["L005"], lead: 0.15, tail: 0.45 },
    { key: "gym_p1",      lines: ["L006"], lead: 0.20, tail: 0.45 },
    { key: "gym_p2",      lines: ["L007"], lead: 0.20, tail: 0.35 },
    { key: "gym_test",    lines: ["L008"], lead: 0.20, tail: 0.25 },
    { key: "gym_p3",      lines: ["L009"], lead: 0.20, tail: 0.50 },
    // Active NPC & involuntary arm beat: friend drops duffle, Fred fights his arm & sprints out onto Mumbai avenue!
    { key: "gym_escape",  lines: ["L010"], lead: 0.20, tail: 2.80 },
  ],
  lineDur,
);

export const ACT2_SEQ = sequencePaced(
  [
    // Street friend waving hello by chai stall -> Punch #4 tree snaps clean in half!
    { key: "friend_wave", lines: ["L011"], lead: 0.30, tail: 0.25 },
    { key: "p4_tree",     lines: ["L012", "L013"], lead: 0.20, tail: 4.80 },
    // Police cruiser arrives + Sergeant steps out -> Punch #5 Mach 2.4 lamppost & wraps shred!
    { key: "police_stop", lines: ["L014"], lead: 0.20, tail: 0.30 },
    { key: "p5_lamp",     lines: ["L015", "L016"], lead: 0.20, tail: 5.20 },
    // Drone drops overhead -> Punch #6 flips sedan!
    { key: "p6_sedan",    lines: ["L017", "L018"], lead: 0.20, tail: 1.60 },
    // Punch #7 BEST Red Bus (Tier 1 Impact Frame!) + Newton's 3rd Law Recoil Launch over rooftops!
    { key: "p7_setup",    lines: ["L019"], lead: 0.20, tail: 0.25 },
    { key: "p7_bus",      lines: ["L020", "L021"], lead: 0.20, tail: 6.40 },
  ],
  lineDur,
);

export const ACT3_SEQ = sequencePaced(
  [
    // Downtown arrival + Times Square Plaza billboards flipping to LIVE SKYCAM!
    { key: "dt_arrive",   lines: ["L022", "L023"], lead: 0.25, tail: 0.35 },
    // Punch #8 Corner Building shatters + shoppers sprint indoors + metallic shutters slam + drone crashes + top-down PerimeterRing!
    { key: "p8_bldg",     lines: ["L024"], lead: 0.20, tail: 3.00 },
    // Punch #9 28-Story Skyscraper -> recoil flight across South Mumbai to Marine Drive Seawall!
    { key: "p9_tower",    lines: ["L025", "L026"], lead: 0.20, tail: 1.40 },
    // Punch #10 Marine Drive Seawall (2x MOAB) -> skips Fred over Arabian Sea!
    { key: "p10_seawall", lines: ["L027", "L028"], lead: 0.20, tail: 1.20 },
    // Punches #11 & #12 Arabian Sea glowing crown splash -> unbroken skyward recoil climb to 1,800 m seam!
    { key: "p11_12_sea",  lines: ["L029"], lead: 0.20, tail: 6.80 },
  ],
  lineDur,
);

export const ACT4_SEQ = sequencePaced(
  [
    // Seamless PlanetPullOut climb from 1,800 m -> 18,500 km over official India coastlines!
    { key: "p13_climb",   lines: ["L030", "N001"], lead: 0.30, tail: 0.80, gap: 0.6 }, // N001 = NEW-1 "Mumbai is a grey smudge now..."
    { key: "p13_hiro",    lines: ["L031"], lead: 0.20, tail: 0.80 },
    { key: "p14_15_ghat", lines: ["L032"], lead: 0.20, tail: 0.90 },
    // Mid-video twist: Punch #16 Relativistic Atmospheric Fusion (69.1% c) + auto-exposure!
    { key: "p16_twist",   lines: ["L033"], lead: 0.25, tail: 2.00 }, // two seconds of near silence (script)
    { key: "p16_fusion",  lines: ["L034"], lead: 0.00, tail: 5.50 },
    // Punch #17 4.8x Tsar Bomba -> kicks Fred into orbit!
    { key: "p17_tsar",    lines: ["L035"], lead: 0.20, tail: 1.10 },
    // Punches #18-#22 Indian tectonic fissures -> stratosphere -> cloud-stripping global shock ring!
    { key: "p18_quake",   lines: ["L036"], lead: 0.20, tail: 0.80 },
    { key: "p19_20_zj",   lines: ["L037"], lead: 0.20, tail: 0.80 },
    { key: "p21_22_ring", lines: ["L038"], lead: 0.20, tail: 0.90 },
    // Punch #23 2.4x Chicxulub dinosaur-killer -> 6.5 s orbital spectacle stretch settling at 18,500 km!
    { key: "p23_chicx",   lines: ["L039"], lead: 0.20, tail: 6.50 },
  ],
  lineDur,
);

export const ACT5_SEQ = sequencePaced(
  [
    // Floating at 18,500 -> 26,000 km in deep space before Earth!
    { key: "rel_intro",   lines: ["L040"], lead: 0.35, tail: 0.45 },
    { key: "p24_25",      lines: ["L041"], lead: 0.20, tail: 0.65 },
    { key: "p26_27_boil", lines: ["L042", "L043"], lead: 0.20, tail: 1.10 },
    { key: "p28_30_mag",  lines: ["L044"], lead: 0.20, tail: 0.90 },
    { key: "p31_split",   lines: ["L045"], lead: 0.20, tail: 1.20 },
    // Punch #32 Planet Killer (1,000 QJ) -> 7.6 s silent cosmic shatter spectacle!
    { key: "p32_earth",   lines: ["L046"], lead: 0.25, tail: 7.60 },
    { key: "recap",       lines: ["L047", "N002"], lead: 0.25, tail: 0.80, gap: 0.7 }, // N002 = NEW-2 "Thirty-two punches. That's all it took."
    { key: "rewind_line", lines: ["L048"], lead: 0.20, tail: 2.60 },
    // Quiet sunlit gym callback: intact bag, friend waves goodbye calmly, Fred unwraps hands & leaves!
    { key: "callback",    lines: ["L049", "N003"], lead: 0.40, tail: 1.60, gap: 0.8 }, // N003 = NEW-3 "Gently."
    { key: "tagline",     lines: ["L050"], lead: 0.25, tail: 0.55 },
  ],
  lineDur,
);

export const ACT_STARTS = {
  act1: 0,
  act2: ACT1_SEQ.duration,
  act3: ACT1_SEQ.duration + ACT2_SEQ.duration,
  act4: ACT1_SEQ.duration + ACT2_SEQ.duration + ACT3_SEQ.duration,
  act5: ACT1_SEQ.duration + ACT2_SEQ.duration + ACT3_SEQ.duration + ACT4_SEQ.duration,
};

export function shotOf(shots: PacedShot[], key: string): PacedShot {
  const s = shots.find((x) => x.key === key);
  if (!s) throw new Error(`Missing v010 shot: ${key}`);
  return s;
}

export function linePlacement(lines: LinePlacement[], id: string): LinePlacement {
  const l = lines.find((x) => x.id === id);
  if (!l) throw new Error(`Missing v010 line: ${id}`);
  return l;
}

/** Shared pixel-locked Act 3 -> Act 4 altitude seam (1,800 m over Mumbai Harbor!) & Act 4 -> Act 5 orbital seam (18,500 km!). */
export const SEAM_3_4_ALT = 1800;
export const SEAM_4_5_ALT = 18_500_000;
export const SEAM_HEADING = 0.28;

export function pullOutCamSeam(altM: number) {
  return pullOutCam(altM, { heading: SEAM_HEADING });
}

export function orbitalSkyAt(altM: number, heat = 0): SkyPreset {
  const u = Math.max(0, Math.min(1, (Math.log10(Math.max(100, altM)) - 3.0) / 3.4));
  const base = lerpSky(SKY_PRESETS.noon, SKY_PRESETS.night, u);
  return heat > 0.01 ? lerpSky(base, SKY_PRESETS.eerie, Math.min(0.65, heat)) : base;
}
