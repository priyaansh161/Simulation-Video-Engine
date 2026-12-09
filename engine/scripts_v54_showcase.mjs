// Render V54-WorldShowcase (fixed billboard + integrated downtown plaza) + V54-TimesSquare (3 modes) from ONE bundle!
import path from "path";
import fs from "fs";
import { execFileSync } from "child_process";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const outDir = path.join(process.cwd(), "out", "v54_showcase");
fs.mkdirSync(outDir, { recursive: true });

const CHROMIUM_OPTS = { gl: "angle" };
console.log("[1/4] Bundling Engine v5.4...");
const serveUrl = await bundle({ entryPoint: path.join(process.cwd(), "src", "index.ts"), onProgress: () => {} });

console.log("[2/4] Rendering fixed V54-WorldShowcase stills (01_wide_canyon & 03_npc_response)...");
const compW = await selectComposition({ serveUrl, id: "V54-WorldShowcase", chromiumOptions: CHROMIUM_OPTS });
for (const s of [
  { frame: 30,  name: "01_wide_canyon.jpg" },
  { frame: 150, name: "03_npc_response.jpg" },
]) {
  await renderStill({
    composition: compW,
    serveUrl,
    frame: s.frame,
    output: path.join(outDir, s.name),
    imageFormat: "jpeg",
    jpegQuality: 90,
    scale: 1280 / 1920,
    chromiumOptions: CHROMIUM_OPTS,
  });
  console.log("  rendered", s.name);
}

// Re-stitch 3x2 main showcase sheet with the fixed stills
execFileSync(
  "ffmpeg",
  [
    "-y",
    "-i", path.join(outDir, "01_wide_canyon.jpg"),
    "-i", path.join(outDir, "02_insert_meter.jpg"),
    "-i", path.join(outDir, "03_npc_response.jpg"),
    "-i", path.join(outDir, "04_reverse_drone.jpg"),
    "-i", path.join(outDir, "05_top_down.jpg"),
    "-i", path.join(outDir, "06_volumetric_fire.jpg"),
    "-filter_complex",
    "[0:v]scale=640:360[a];[1:v]scale=640:360[b];[2:v]scale=640:360[c];[3:v]scale=640:360[d];[4:v]scale=640:360[e];[5:v]scale=640:360[f];[a][b][c]hstack=inputs=3[r1];[d][e][f]hstack=inputs=3[r2];[r1][r2]vstack=inputs=2",
    "-frames:v", "1",
    "-q:v", "3",
    path.join(outDir, "v54_showcase_sheet.jpg"),
  ],
  { stdio: "ignore" },
);

console.log("[3/4] Rendering 3 V54-TimesSquare stills (Sunlit Day, Alert Override, Twilight Neon)...");
const compTS = await selectComposition({ serveUrl, id: "V54-TimesSquare", chromiumOptions: CHROMIUM_OPTS });
for (const s of [
  { frame: 30,  name: "ts_01_day.jpg" },
  { frame: 90,  name: "ts_02_alert.jpg" },
  { frame: 150, name: "ts_03_twilight.jpg" },
]) {
  await renderStill({
    composition: compTS,
    serveUrl,
    frame: s.frame,
    output: path.join(outDir, s.name),
    imageFormat: "jpeg",
    jpegQuality: 90,
    scale: 1280 / 1920,
    chromiumOptions: CHROMIUM_OPTS,
  });
  console.log("  rendered", s.name);
}

console.log("[4/4] Stitching Times Square 3-up sheet...");
const tsSheet = path.join(outDir, "times_square_sheet.jpg");
execFileSync(
  "ffmpeg",
  [
    "-y",
    "-i", path.join(outDir, "ts_01_day.jpg"),
    "-i", path.join(outDir, "ts_02_alert.jpg"),
    "-i", path.join(outDir, "ts_03_twilight.jpg"),
    "-filter_complex",
    "[0:v]scale=640:360[a];[1:v]scale=640:360[b];[2:v]scale=640:360[c];[a][b][c]hstack=inputs=3",
    "-frames:v", "1",
    "-q:v", "3",
    tsSheet,
  ],
  { stdio: "ignore" },
);

console.log("DONE:", tsSheet);
process.exit(0);
