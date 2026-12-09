// Fast single-bundle visual QC & seam checker for Episode 10 (V010-Act1..Act5, GPU ANGLE, scale=0.45, JPEG)
// Renders 24 hero stills across all 5 Acts + 8 exact seam stills -> stitches 2x 4x3 hero sheets + 4x2 seam grid!
import path from "path";
import fs from "fs";
import { execFileSync } from "child_process";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";

const outDir = path.join(process.cwd(), "out", "v010_check");
const previewDir = path.resolve(process.cwd(), "..", "videos", "awkward-scale-10-ten-x-punch", "previews");
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(previewDir, { recursive: true });

const CHROMIUM_OPTS = { gl: "angle" };
console.log("[1/4] Bundling Remotion v010...");
const serveUrl = await bundle({ entryPoint: path.join(process.cwd(), "src", "index.ts"), onProgress: () => {} });
const browser = await openBrowser("chrome", { chromiumOptions: CHROMIUM_OPTS });

// 24 hero frames (12 for Acts 1-2, 12 for Acts 3-5) + exact 0.0 / 1.0 Act seams!
const PLAN = [
  // Act 1: hook bag breach + title card, gym partner waving goodbye, Punch #3 breach, fighting arm insert, sprinting onto street (seam!)
  { id: "V010-Act1", fracs: [0.16, 0.24, 0.48, 0.74, 0.90, 0.999] },
  // Act 2: start seam, friend waving by tree, Punch #4 tree snap, PoliceCruiser + Sergeant, Punch #5 lamppost/wraps, Punch #7 BEST bus & recoil!
  { id: "V010-Act2", fracs: [0.0, 0.04, 0.14, 0.34, 0.44, 0.78, 0.94, 0.999] },
  // Act 3: Downtown Times Square skycam, Punch #8 corner bldg + shutters + drone crash, top-down PerimeterRing, Punch #9 skyscraper, Marine Drive seawall, Arabian Sea crown, 1800 m seam!
  { id: "V010-Act3", fracs: [0.0, 0.05, 0.28, 0.39, 0.56, 0.78, 0.90, 0.999] },
  // Act 4: 1800 m seam, Hiroshima/Ghats, Punch #16 Relativistic Fusion + Fred, Punch #18 India magma fissures, Punch #23 Chicxulub plume, 18500 km seam!
  { id: "V010-Act4", fracs: [0.0, 0.16, 0.44, 0.66, 0.90, 0.999] },
  // Act 5: 18500 km seam, Punch #26-27 Ocean boil steam veil, Punch #31 Magma split, Punch #32 Earth shatter debris ring, Quiet sunlit gym callback, Outro!
  { id: "V010-Act5", fracs: [0.0, 0.26, 0.48, 0.64, 0.88, 0.97] },
];

const files = {};
try {
  console.log("[2/4] Rendering 34 hero + seam stills across Acts 1-5...");
  let totalSec = 0;
  for (const p of PLAN) {
    const comp = await selectComposition({ serveUrl, id: p.id, puppeteerInstance: browser, chromiumOptions: CHROMIUM_OPTS });
    const durS = comp.durationInFrames / comp.fps;
    totalSec += durS;
    console.log(`  ${p.id}: ${comp.durationInFrames} frames (${durS.toFixed(2)}s)`);
    files[p.id] = [];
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
      files[p.id].push(outPath);
    }
  }
  console.log(`  TOTAL EPISODE RUNTIME: ${(totalSec / 60).toFixed(2)} min (${totalSec.toFixed(1)}s)`);

  console.log("[3/4] Stitching 4x3 hero contact sheets + 4x2 seam grid...");
  const stitch = (list, cols, rows, outName) => {
    const inputs = list.flatMap((fp) => ["-i", fp]);
    const filter =
      list.map((_, i) => `[${i}:v]scale=480:270[v${i}]`).join(";") +
      `;${list.map((_, i) => `[v${i}]`).join("")}xstack=inputs=${list.length}:layout=` +
      list
        .map((_, i) => `${(i % cols) * 480}_${Math.floor(i / cols) * 270}`)
        .join("|") +
      `[out]`;
    execFileSync(
      "ffmpeg",
      ["-y", "-v", "error", ...inputs, "-filter_complex", filter, "-map", "[out]", "-q:v", "3", path.join(previewDir, outName)],
      { stdio: "inherit" },
    );
  };

  // Sheet 1: Acts 1 & 2 (12 frames: 5 from Act 1 + 7 from Act 2)
  stitch(
    [
      files["V010-Act1"][0], files["V010-Act1"][1], files["V010-Act1"][2], files["V010-Act1"][3],
      files["V010-Act1"][4], files["V010-Act2"][1], files["V010-Act2"][2], files["V010-Act2"][3],
      files["V010-Act2"][4], files["V010-Act2"][5], files["V010-Act2"][6], files["V010-Act3"][1],
    ],
    4,
    3,
    "sheet_acts1_2.jpg",
  );

  // Sheet 2: Acts 3, 4 & 5 (12 frames)
  stitch(
    [
      files["V010-Act3"][2], files["V010-Act3"][3], files["V010-Act3"][4], files["V010-Act3"][5],
      files["V010-Act3"][6], files["V010-Act4"][1], files["V010-Act4"][2], files["V010-Act4"][3],
      files["V010-Act4"][4], files["V010-Act5"][1], files["V010-Act5"][3], files["V010-Act5"][4],
    ],
    4,
    3,
    "sheet_acts3_5.jpg",
  );

  // Seam Grid (4x2): exact last frame of Act N above/beside frame 0 of Act N+1!
  stitch(
    [
      files["V010-Act1"][5], files["V010-Act2"][0], files["V010-Act2"][7], files["V010-Act3"][0],
      files["V010-Act3"][7], files["V010-Act4"][0], files["V010-Act4"][5], files["V010-Act5"][0],
    ],
    4,
    2,
    "sheet_seams_4x2.jpg",
  );

  console.log("[4/4] DONE ->", previewDir);
} finally {
  await browser.close({ silent: true });
}
