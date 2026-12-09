// Render V010-FredTest (6.0 s = 180 frames @ 720p, ANGLE GPU, JPEG) -> MP4 + 4x3 Contact Sheet
import path from "path";
import fs from "fs";
import { execFileSync } from "child_process";
import { bundle } from "@remotion/bundler";
import { renderFrames, selectComposition } from "@remotion/renderer";

const outRoot = path.resolve(process.cwd(), "..", "videos", "awkward-scale-10-ten-x-punch", "previews");
const framesDir = path.join(process.cwd(), "out", "v010_fredtest_frames");
fs.mkdirSync(outRoot, { recursive: true });
fs.mkdirSync(framesDir, { recursive: true });

const CHROMIUM_OPTS = { gl: "angle" };
console.log("[1/3] Bundling V010-FredTest...");
const serveUrl = await bundle({ entryPoint: path.join(process.cwd(), "src", "index.ts"), onProgress: () => {} });
const comp = await selectComposition({ serveUrl, id: "V010-FredTest", chromiumOptions: CHROMIUM_OPTS });

console.log(`[2/3] Rendering ${comp.durationInFrames} frames at 720p (scale=0.6667, ANGLE GPU, concurrency=3)...`);
await renderFrames({
  composition: comp,
  serveUrl,
  outputDir: framesDir,
  imageFormat: "jpeg",
  jpegQuality: 88,
  scale: 1280 / 1920,
  concurrency: 3,
  chromiumOptions: CHROMIUM_OPTS,
  onStart: () => {},
  onFrameUpdate: (n) => {
    if (n % 45 === 0 || n === comp.durationInFrames) console.log(`  rendered ${n}/${comp.durationInFrames}`);
  },
});

console.log("[3/3] Encoding MP4 + 4x3 hero contact sheet via system ffmpeg...");
const mp4Path = path.join(outRoot, "fred_test_v2.mp4");
execFileSync(
  "ffmpeg",
  [
    "-y",
    "-framerate",
    "30",
    "-i",
    path.join(framesDir, "element-%03d.jpeg"),
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    "18",
    mp4Path,
  ],
  { stdio: "inherit" },
);

// Build 4x3 contact sheet hitting exact hero frames:
//   f=8 (boxing guard), f=25 (haymaker windup), f=32 (Tier 1 bus impact frame!), f=36 (Mach cone + shockwave + bus flying!),
//   f=44 (wraps shredded + bus airborne), f=62 (fighting own mutinous arm!), f=82 (panic sprint!), f=94 (sprint glance back!),
//   f=112 (Tier 4 sakuga frame 0!), f=113 (Tier 4 sakuga frame 1!), f=120 (fusion shockwave dome!), f=152 (Newton 3rd law recoil flight!)
const HERO_FRAMES = [8, 25, 32, 36, 44, 62, 82, 94, 112, 113, 120, 152];
const selectExpr = HERO_FRAMES.map((f) => `eq(n,${f})`).join("+");
const sheetPath = path.join(outRoot, "fred_test_v2_sheet.jpg");
execFileSync(
  "ffmpeg",
  [
    "-y",
    "-i",
    mp4Path,
    "-vf",
    `select='${selectExpr}',scale=480:-1,tile=4x3`,
    "-frames:v",
    "1",
    "-q:v",
    "3",
    sheetPath,
  ],
  { stdio: "inherit" },
);

console.log("DONE:");
console.log("  MP4:  ", mp4Path);
console.log("  Sheet:", sheetPath);
