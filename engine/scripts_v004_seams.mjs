import path from "path";
import fs from "fs";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";

const ROOT = path.resolve(process.cwd(), "..");
const OUT_DIR = path.join(ROOT, "videos", "awkward-scale-04-gojo-vs-minato", "seams");
fs.mkdirSync(OUT_DIR, { recursive: true });

const FPS = 30;
const LAST = 96 * FPS - 1; // frame 2879 (exact end of 96s Act)

const FRAMES = [
  // 4x2 Seam Continuity Grid (End of Act N vs Start of Act N+1)
  { comp: "V004-Act1", frame: LAST, id: "S1_end",   label: "SEAM 1->2 · Act 1 End (01:36.0)" },
  { comp: "V004-Act2", frame: 0,    id: "S2_start", label: "SEAM 1->2 · Act 2 Start (01:36.0)" },
  { comp: "V004-Act2", frame: LAST, id: "S2_end",   label: "SEAM 2->3 · Act 2 End (03:12.0)" },
  { comp: "V004-Act3", frame: 0,    id: "S3_start", label: "SEAM 2->3 · Act 3 Start (03:12.0)" },
  { comp: "V004-Act3", frame: LAST, id: "S3_end",   label: "SEAM 3->4 · Act 3 End (04:48.0)" },
  { comp: "V004-Act4", frame: 0,    id: "S4_start", label: "SEAM 3->4 · Act 4 Start (04:48.0)" },
  { comp: "V004-Act4", frame: LAST, id: "S4_end",   label: "SEAM 4->5 · Act 4 End (06:24.0)" },
  { comp: "V004-Act5", frame: 0,    id: "S5_start", label: "SEAM 4->5 · Act 5 Start (06:24.0)" },
  // 4 Polish + Single-Take Glide checks
  { comp: "V004-Act1", frame: Math.round(28.1 * FPS), id: "P1_glide", label: "Mid-Glide Dual-Fighter (00:28.1)" },
  { comp: "V004-Act4", frame: Math.round(22.0 * FPS), id: "P2_tbb",   label: "Polished TBB Launch (05:10.0)" },
  { comp: "V004-Act4", frame: Math.round(88.0 * FPS), id: "P3_rim",   label: "Polished Minato Cloud Rim (06:16.0)" },
  { comp: "V004-Act5", frame: Math.round(25.0 * FPS), id: "P4_sign",  label: "Polished Domain Sign (06:49.0)" },
];

const serveUrl = await bundle({ entryPoint: path.join(process.cwd(), "src", "index.ts"), onProgress: () => {} });
const browser = await openBrowser("chrome");
const cache = new Map();

try {
  for (let i = 0; i < FRAMES.length; i++) {
    const f = FRAMES[i];
    if (!cache.has(f.comp)) {
      cache.set(f.comp, await selectComposition({ serveUrl, id: f.comp, puppeteerInstance: browser }));
    }
    await renderStill({
      composition: cache.get(f.comp),
      serveUrl,
      output: path.join(OUT_DIR, `${f.id}.png`),
      frame: f.frame,
      scale: 0.45,
      puppeteerInstance: browser,
      timeoutInMilliseconds: 120000,
    });
    console.log(`  [${i + 1}/${FRAMES.length}] ${f.id} ${f.label}`);
  }
} finally {
  await browser.close({ silent: true });
}
fs.writeFileSync(path.join(OUT_DIR, "frames.json"), JSON.stringify(FRAMES, null, 2));
console.log("[OK] Seam & polish verification frames complete.");
