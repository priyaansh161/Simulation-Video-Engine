import path from "path";
import fs from "fs";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";

const ROOT = path.resolve(process.cwd(), "..");
const OUT_DIR = path.join(ROOT, "videos", "awkward-scale-04-gojo-vs-minato", "previews");
fs.mkdirSync(OUT_DIR, { recursive: true });

const FPS = 30;
const SHOTS = [
  // Act 1 (0:00 - 1:36)
  { comp: "V004-Act1", t: 3.0,  globalT: "00:03", id: "A1_01", label: "Cold Open: Purple vs TBB (Gojo POV)" },
  { comp: "V004-Act1", t: 10.0, globalT: "00:10", id: "A1_02", label: "Street Standoff (Minato POV)" },
  { comp: "V004-Act1", t: 22.0, globalT: "00:22", id: "A1_03", label: "Kunai Field Scatter (Minato POV)" },
  { comp: "V004-Act1", t: 34.0, globalT: "00:34", id: "A1_04", label: "Kunai Frozen on Infinity (Gojo POV)" },
  { comp: "V004-Act1", t: 57.0, globalT: "00:57", id: "A1_05", label: "Rasengan vs Infinity (Gojo POV)" },
  { comp: "V004-Act1", t: 88.0, globalT: "01:28", id: "A1_06", label: "Lapse: Blue Implosion (Gojo POV)" },

  // Act 2 (1:36 - 3:12)
  { comp: "V004-Act2", t: 8.8,  globalT: "01:45", id: "A2_01", label: "Rooftop Blink Escape (Minato POV)" },
  { comp: "V004-Act2", t: 23.0, globalT: "01:59", id: "A2_02", label: "Reversal: Red Charge (Gojo POV)" },
  { comp: "V004-Act2", t: 36.5, globalT: "02:13", id: "A2_03", label: "Guiding Thunder Swallows Red (Minato POV)" },
  { comp: "V004-Act2", t: 53.0, globalT: "02:29", id: "A2_04", label: "Warped Red Sky Blast (Minato POV)" },
  { comp: "V004-Act2", t: 68.5, globalT: "02:45", id: "A2_05", label: "Blindfold Off - Six Eyes (Gojo POV)" },
  { comp: "V004-Act2", t: 83.2, globalT: "02:59", id: "A2_06", label: "Gojo Rooftop Blitz (Minato POV)" },

  // Act 3 (3:12 - 4:48)
  { comp: "V004-Act3", t: 8.0,  globalT: "03:20", id: "A3_01", label: "Twin Blue Kunai Purge (Gojo POV)" },
  { comp: "V004-Act3", t: 35.0, globalT: "03:47", id: "A3_02", label: "KCM 480% Overdrive (Minato POV)" },
  { comp: "V004-Act3", t: 46.0, globalT: "03:58", id: "A3_03", label: "Mach 14 Golden Canyon Blitz (Minato POV)" },
  { comp: "V004-Act3", t: 58.0, globalT: "04:10", id: "A3_04", label: "KCM Odama Blitz Pushes Gojo (Gojo POV)" },
  { comp: "V004-Act3", t: 80.0, globalT: "04:32", id: "A3_05", label: "Tailed Beast Bomb Charge (Minato POV)" },
  { comp: "V004-Act3", t: 92.0, globalT: "04:44", id: "A3_06", label: "Blue + Red Merge Setup (Gojo POV)" },

  // Act 4 (4:48 - 6:24)
  { comp: "V004-Act4", t: 8.5,  globalT: "04:57", id: "A4_01", label: "Hollow Purple Ignition (Gojo POV)" },
  { comp: "V004-Act4", t: 22.0, globalT: "05:10", id: "A4_02", label: "Firing Tailed Beast Bomb (Minato POV)" },
  { comp: "V004-Act4", t: 35.0, globalT: "05:23", id: "A4_03", label: "Thermal Meltdown Clash (Gojo POV)" },
  { comp: "V004-Act4", t: 54.0, globalT: "05:42", id: "A4_04", label: "Plasma Deadlock Inferno (Minato POV)" },
  { comp: "V004-Act4", t: 69.0, globalT: "05:57", id: "A4_05", label: "Purple Erasing Towers (Minato POV)" },
  { comp: "V004-Act4", t: 88.0, globalT: "06:16", id: "A4_06", label: "I Am The Strongest (Gojo POV)" },

  // Act 5 (6:24 - 8:00)
  { comp: "V004-Act5", t: 10.0, globalT: "06:34", id: "A5_01", label: "6-Kunai Final Gambit (Minato POV)" },
  { comp: "V004-Act5", t: 25.0, globalT: "06:49", id: "A5_02", label: "Domain Expansion Sign (Gojo POV)" },
  { comp: "V004-Act5", t: 40.0, globalT: "07:04", id: "A5_03", label: "Unlimited Void Freeze (Minato POV)" },
  { comp: "V004-Act5", t: 57.0, globalT: "07:21", id: "A5_04", label: "0.2s Controlled Release (Gojo POV)" },
  { comp: "V004-Act5", t: 70.0, globalT: "07:34", id: "A5_05", label: "Ruined Town Aftermath (Minato POV)" },
  { comp: "V004-Act5", t: 84.0, globalT: "07:48", id: "A5_06", label: "Simulation Verdict Matrix (Wide)" },
];

console.log("[1/3] Bundling Remotion project once...");
const serveUrl = await bundle({
  entryPoint: path.join(process.cwd(), "src", "index.ts"),
  onProgress: () => {},
});

console.log("[2/3] Launching shared Chromium browser...");
const browser = await openBrowser("chrome");

const compCache = new Map();
try {
  for (let i = 0; i < SHOTS.length; i++) {
    const s = SHOTS[i];
    if (!compCache.has(s.comp)) {
      compCache.set(s.comp, await selectComposition({ serveUrl, id: s.comp, puppeteerInstance: browser }));
    }
    const composition = compCache.get(s.comp);
    const outPath = path.join(OUT_DIR, `${s.id}.png`);
    await renderStill({
      composition,
      serveUrl,
      output: outPath,
      frame: Math.round(s.t * FPS),
      scale: 0.5,
      puppeteerInstance: browser,
      timeoutInMilliseconds: 120000,
    });
    console.log(`  [${i + 1}/${SHOTS.length}] ${s.id} (${s.globalT}) ${s.label}`);
  }
} finally {
  await browser.close({ silent: true });
}

fs.writeFileSync(path.join(OUT_DIR, "shots.json"), JSON.stringify(SHOTS, null, 2));
console.log("[3/3] Done! All 30 preview stills saved.");
