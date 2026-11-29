// Voice cue timeline for awkward-scale-03 (maps all 41 **VO:** lines from SCRIPT.md onto the 510 s clock).
// When ElevenLabs narration is generated (`python scripts/narrate.py videos/awkward-scale-03-gravity-to-sun/SCRIPT.md v003 --final`),
// set HAS_VOICE_FILES = true and paste/import exact durations from engine/public/voice/v003/manifest.json.
import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";

export const HAS_VOICE_FILES = true;

export type VoCue = {
  id: string;
  at: number;     // master video timestamp (seconds)
  dur: number;    // seconds (updated from manifest.json once narrate.py runs)
  caption: string; // concise on-screen caption above the bottom 150 px safe area
};

export const VO_CUES: VoCue[] = [
  { id: "L001", at: 1.0, dur: 10.9, caption: "Earth: air hotter than Venus, frozen abyss, and a ring that used to be the Moon." },
  { id: "L002", at: 12.4, dur: 6.2, caption: "Earth's gravity matches the Sun — 27.94 g." },
  { id: "L003", at: 19.1, dur: 3.1, caption: "Seven minutes ago, it was a quiet Tuesday morning." },
  { id: "L004", at: 22.7, dur: 4.9, caption: "Welcome to Awkward Scale." },
  { id: "L005", at: 28.1, dur: 4.8, caption: "Through Fred's eyes. Three rules for today's experiment." },
  { id: "L006", at: 33.4, dur: 7.7, caption: "Rule 1: +0.25 g every 4 seconds — 108 ticks up to 274 m/s²." },
  { id: "L007", at: 41.6, dur: 6.8, caption: "Rule 2: Fred is invincible and can lift off for a better view." },
  { id: "L008", at: 48.9, dur: 3.1, caption: "Rule 3: Everything else is real physics." },
  { id: "L009", at: 52.4, dur: 1.8, caption: "1.00 g. Clock starts… now." },
  { id: "L010", at: 54.8, dur: 7.3, caption: "Tick 1: 1.25 g. Barely felt in your knees — look up." },
  { id: "L011", at: 62.5, dur: 5.8, caption: "ISS & LEO satellites drop into the atmosphere at 1.025 g." },
  { id: "L012", at: 68.8, dur: 8.3, caption: "1.50 g: 75 kg feels like 112 kg. Birds struggle, though thicker air helps." },
  { id: "L013", at: 77.6, dur: 8.2, caption: "2.00 g: Neighbors drop to their knees. Pigeons settle onto the asphalt." },
  { id: "L014", at: 87.0, dur: 7.2, caption: "2.50 g: Jupiter gravity. Car suspensions slam; GPS satellites plunge." },
  { id: "L015", at: 94.7, dur: 3.5, caption: "3.00 g: 75 kg = 225 kg. Everyone pinned flat. Tree limbs snap." },
  { id: "L016", at: 98.7, dur: 9.0, caption: "4.00 g: Geostationary satellites fall. Air pressure = 30 m underwater." },
  { id: "L017", at: 108.2, dur: 5.9, caption: "Blood is too heavy to pump to the brain. Vision goes black." },
  { id: "L018", at: 114.6, dur: 6.4, caption: "5.00 g: 375 kg on a chest. Residential roofs cave in." },
  { id: "L019", at: 121.5, dur: 5.2, caption: "Compressing the sky heats air past 180°C like a giant bicycle pump." },
  { id: "L020", at: 127.2, dur: 7.3, caption: "6 g: lifting an arm is real effort. Fred floats on." },
  { id: "L021", at: 135.0, dur: 8.5, caption: "6–7 g: Fred lifts off to check the biggest thing on Earth: the ocean." },
  { id: "L022", at: 144.0, dur: 6.7, caption: "Behind Fred: a flat carpet of rubble." },
  { id: "L023", at: 152.0, dur: 11.1, caption: "7.5 g: Waves slam flatter yet race ~3× faster. Rain falls at the usual speed." },
  { id: "L024", at: 163.6, dur: 9.8, caption: "Archimedes' twist: g cancels out — ships float until hull loads exceed what steel can take." },
  { id: "L025", at: 173.9, dur: 7.1, caption: "The hull groans: eight times its own weight." },
  { id: "L026", at: 181.4, dur: 5.6, caption: "The coastline waits for the sea to shrink." },
  { id: "L027", at: 187.5, dur: 7.6, caption: "9.5 g: Seawater compresses — global sea level drops over 200 m." },
  { id: "L028", at: 195.7, dur: 6.3, caption: "Water is hard to squeeze, but not impossible." },
  { id: "L029", at: 202.5, dur: 9.6, caption: "10 g: 750 kg on your chest. Mariana Trench hits 1.10 GPa." },
  { id: "L030", at: 212.6, dur: 10.3, caption: "If the deep stays cold, the trench floor freezes into Ice VI while crushed air hits 283°C." },
  { id: "L031", at: 223.3, dur: 7.2, caption: "11–12 g: Skyscrapers fold into their footprints. Only ants could move." },
  { id: "L032", at: 231.0, dur: 8.4, caption: "Only insects could still walk: small bodies cope better." },
  { id: "L033", at: 239.9, dur: 13.7, caption: "12.5 g: Max mountain height drops under 800 m. The Himalayas slump." },
  { id: "L034", at: 254.1, dur: 6.1, caption: "Hot rock under the mountains starts to flow." },
  { id: "L035", at: 260.7, dur: 9.0, caption: "14.5 g: The air piles into a thin layer. Black sky within a few km." },
  { id: "L036", at: 270.1, dur: 3.7, caption: "Earth now packs the mass of Uranus — 14.5 Earths in one rock." },
  { id: "L037", at: 274.4, dur: 7.3, caption: "14 Earths of rock in one ball: your weight is over a tonne." },
  { id: "L038", at: 282.2, dur: 4.8, caption: "Pressure climbs; every continent is pressed flatter." },
  { id: "L039", at: 287.4, dur: 6.8, caption: "Low orbit: a glowing orange furnace, cracked with red seams." },
  { id: "L040", at: 294.8, dur: 5.6, caption: "15… 16… 17 Earths of mass in one world." },
  { id: "L041", at: 300.8, dur: 3.6, caption: "Each tick adds a quarter of Earth's mass." },
  { id: "L042", at: 304.9, dur: 12.5, caption: "17.25 g: Past Neptune's mass. Escape speed 46 km/s — no rocket can leave." },
  { id: "L043", at: 317.9, dur: 6.6, caption: "Next to be rewritten: our nearest neighbour, the Moon." },
  { id: "L044", at: 325.0, dur: 15.8, caption: "18.5 g: Earth's Hill sphere expands ~20× in volume, vacuuming asteroids." },
  { id: "L045", at: 341.2, dur: 7.3, caption: "Harmless asteroids are caught and curve toward Earth." },
  { id: "L046", at: 349.0, dur: 19.5, caption: "20 g: Moon's 1 km/s orbit fails — plunge to < 10,000 km. Doom sealed near 6 g." },
  { id: "L047", at: 369.0, dur: 10.0, caption: "Falling from 384,400 km takes ~22 hours. Fast-forwarding the fall…" },
  { id: "L048", at: 379.5, dur: 11.3, caption: "53,000 km: Moon crosses Earth's Roche limit. Tidal forces win." },
  { id: "L049", at: 391.4, dur: 14.5, caption: "The Moon shreds into billions of chunks — wrapping Earth in Saturn-like rings." },
  { id: "L050", at: 406.4, dur: 7.8, caption: "The ring forms: billions of fragments spreading into a disc." },
  { id: "L051", at: 414.7, dur: 5.1, caption: "Earth wears Saturn's look, and keeps getting heavier." },
  { id: "L052", at: 420.3, dur: 6.8, caption: "24 g: A 24-Earth-mass heavyweight prowling the inner Solar System." },
  { id: "L053", at: 427.6, dur: 13.4, caption: "Venus & Mars feel 25–27× stronger kicks — warping into long-term chaos." },
  { id: "L054", at: 441.4, dur: 12.8, caption: "The Sun barely flinches — 28 Earths is still 0.0084% of the Sun's mass." },
  { id: "L055", at: 454.7, dur: 7.0, caption: "Inside the ringed ball, the core is squeezed harder than ever." },
  { id: "L056", at: 462.2, dur: 15.0, caption: "59 km/s escape · 473°C sky · clocks -0.62 s/year." },
  { id: "L057", at: 477.7, dur: 5.2, caption: "Almost there: two ticks left." },
  { id: "L058", at: 483.4, dur: 7.6, caption: "Tick 108: 274 m/s². Earth's gravity officially matches the Sun." },
  { id: "L059", at: 491.5, dur: 6.6, caption: "108 ticks. Four seconds each. A quiet street turned into a ringed furnace." },
  { id: "L060", at: 498.6, dur: 4.4, caption: "Suddenly, 9.8 m/s² feels pretty generous." },
];

import { CAPTIONS } from "./captions";
export function captionAt(tVideo: number): string | null {
  const c = CAPTIONS.find((v) => tVideo >= v[0] && tVideo < v[1]);
  return c ? c[2] : null;
}

export function isVoiceActive(tVideo: number): boolean {
  return VO_CUES.some((v) => tVideo >= v.at && tVideo <= v.at + v.dur);
}

/** Renders the ElevenLabs VO lines inside an Act whose master timeline starts at `actStartS`. */
export const ActVoice: React.FC<{ actStartS: number; actDurS: number }> = ({ actStartS, actDurS }) => {
  const { fps } = useVideoConfig();
  if (!HAS_VOICE_FILES) return null;
  // every line that overlaps this act; lines that began in the previous act resume mid-file (startFrom)
  const mine = VO_CUES.filter((v) => v.at < actStartS + actDurS && v.at + v.dur > actStartS);
  return (
    <>
      {mine.map((v) => {
        const rel = v.at - actStartS;
        const skip = rel < 0 ? Math.round(-rel * fps) : 0;
        return (
          <Sequence key={v.id} from={Math.max(0, Math.round(rel * fps))} durationInFrames={Math.max(1, Math.round((v.dur + 0.3) * fps) - skip)} layout="none">
            <Audio src={staticFile(`voice/v003/${v.id}.mp3`)} volume={1} startFrom={skip} />
          </Sequence>
        );
      })}
    </>
  );
};
