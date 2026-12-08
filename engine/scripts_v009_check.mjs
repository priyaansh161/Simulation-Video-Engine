// Fast single-bundle visual QC & seam checker for V009 (GPU ANGLE, scale=0.45, JPEG)
// Renders 30 hero stills across all 5 Acts + exact seam pairs into engine/out/v009_check/
import path from "path";
import fs from "fs";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";

const outDir = path.join(process.cwd(), "out", "v009_check");
fs.mkdirSync(outDir, { recursive: true });

const CHROMIUM_OPTS = { gl: "angle" };
console.log("[1/3] Bundling Remotion v009...");
const serveUrl = await bundle({ entryPoint: path.join(process.cwd(), "src", "index.ts"), onProgress: () => {} });
const browser = await openBrowser("chrome", { chromiumOptions: CHROMIUM_OPTS });

// Exact hero frames hitting EVERY GTA V character reveal (3D bodies + outfits + satellite glides + Flight AS-409 window dive)
// PLUS exact 0.0 / 1.0 seam pairs across all 5 Acts!
const PLAN = [
  { id: "V009-Act1", fracs: [0.02, 0.06, 0.09, 0.22, 0.54, 0.68, 0.991, 1.0] },        // 0.991 = 3D Fred pull-out! 1.0 = Mumbai 150km seam!
  { id: "V009-Act2", fracs: [0.0, 0.005, 0.020, 0.28, 0.445, 0.462, 0.72, 0.988, 1.0] }, // 0.020 = 3D Ruby arrive! 0.445 = India glide! 0.462 = 3D Prince arrive!
  { id: "V009-Act3", fracs: [0.0, 0.015, 0.26, 0.545, 0.578, 0.78, 0.988, 1.0] },      // 0.015 = Exterior Flight AS-409! 0.578 = 3D Kabir arrive!
  { id: "V009-Act4", fracs: [0.0, 0.024, 0.14, 0.42, 0.72, 1.0] },                     // 0.024 = 3D Fred plunge beside Antilia! 1.0 = 18,500 km Earth seam!
  { id: "V009-Act5", fracs: [0.0, 0.016, 0.18, 0.35, 0.51, 0.65, 0.85, 0.97] },        // 0.0 = 18,500 km Earth seam! 0.016 = 3D Fred orbital dive! 0.51 = Prince ship splash!
];

try {
  console.log("[2/3] Rendering hero contact frames & exact Act seams...");
  for (const p of PLAN) {
    const comp = await selectComposition({ serveUrl, id: p.id, puppeteerInstance: browser, chromiumOptions: CHROMIUM_OPTS });
    const durS = (comp.durationInFrames / comp.fps).toFixed(2);
    console.log(`  ${p.id}: ${comp.durationInFrames} frames (${durS}s)`);
    for (let i = 0; i < p.fracs.length; i++) {
      const f = Math.min(comp.durationInFrames - 1, Math.max(0, Math.round(p.fracs[i] * (comp.durationInFrames - 1))));
      const outPath = path.join(outDir, `${p.id}_${String(i).padStart(2, "0")}_f${String(f).padStart(4, "0")}.jpg`);
      await renderStill({
        composition: comp,
        serveUrl,
        output: outPath,
        frame: f,
        scale: 0.45,
        imageFormat: "jpeg",
        jpegQuality: 86,
        puppeteerInstance: browser,
        timeoutInMilliseconds: 180000,
        chromiumOptions: CHROMIUM_OPTS,
      });
    }
    console.log(`  [OK] ${p.id} (${p.fracs.length} stills)`);
  }
  console.log("[3/3] Done ->", outDir);
} finally {
  await browser.close({ silent: true });
}
