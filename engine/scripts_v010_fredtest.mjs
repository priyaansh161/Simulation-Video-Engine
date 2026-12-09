// Render V010-FredTest v3 (Engine v5.4 Directed Showcase: 8.0 s = 240 frames @ 720p, ANGLE GPU, JPEG)
// Encodes universal yuv420p bt709 +faststart MP4 + 4x3 hero contact sheet.
import path from "path";
import fs from "fs";
import { execFileSync } from "child_process";
import { bundle } from "@remotion/bundler";
import { renderFrames, selectComposition } from "@remotion/renderer";

const outRoot = path.resolve(process.cwd(), "..", "videos", "awkward-scale-10-ten-x-punch", "previews");
const framesDir = path.join(process.cwd(), "out", "v010_fredtest_v3_frames");
fs.mkdirSync(outRoot, { recursive: true });
fs.mkdirSync(framesDir, { recursive: true });

const CHROMIUM_OPTS = { gl: "angle" };
console.log("[1/3] Bundling V010-FredTest (Engine v5.4)...");
const serveUrl = await bundle({ entryPoint: path.join(process.cwd(), "src", "index.ts"), onProgress: () => {} });
const comp = await selectComposition({ serveUrl, id: "V010-FredTest", chromiumOptions: CHROMIUM_OPTS });

console.log(`[2/3] Rendering ${comp.durationInFrames} frames at 720p (ANGLE GPU, concurrency=3)...`);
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
    if (n % 60 === 0 || n === comp.durationInFrames) console.log(`  rendered ${n}/${comp.durationInFrames}`);
  },
});

console.log("[3/3] Encoding universal yuv420p MP4 + 4x3 hero contact sheet...");
const mp4Path = path.join(outRoot, "fred_test_v3_v54.mp4");
execFileSync(
  "ffmpeg",
  [
    "-y",
    "-v",
    "error",
    "-framerate",
    "30",
    "-i",
    path.join(framesDir, "element-%03d.jpeg"),
    "-vf",
    "scale=in_range=full:out_range=tv,format=yuv420p",
    "-c:v",
    "libx264",
    "-profile:v",
    "main",
    "-level",
    "4.0",
    "-pix_fmt",
    "yuv420p",
    "-color_range",
    "tv",
    "-colorspace",
    "bt709",
    "-color_primaries",
    "bt709",
    "-color_trc",
    "bt709",
    "-movflags",
    "+faststart",
    "-crf",
    "18",
    mp4Path,
  ],
  { stdio: "inherit" },
);

// 12 hero frames covering every v5.4 upgrade & owner fix:
//   f=10 (sunlit CinematicCity + BEST bus + PoliceCruiser + crowd), f=28 (haymaker windup),
//   f=36 (Tier 1 bus impact frame!), f=42 (NEW cone-free glassy shockwave + volumetric FBM dust + flying bus!),
//   f=52 (billowing FBM dust & soaring bus), f=78 (macro insert: fighting arm + focusBlur!),
//   f=112 (lateral dolly: panic sprint!), f=128 (sprint glance + drone!),
//   f=150 (Tier 4 sakuga frame 0!), f=151 (Tier 4 sakuga frame 1!),
//   f=166 (RadiantBlastDome + VolumetricSmokeColumn + Times Square ALERT!), f=208 (recoil flight down sunlit skyscraper canyon — ZERO floating slabs!)
const HERO_FRAMES = [10, 28, 36, 42, 52, 78, 112, 128, 150, 151, 166, 208];
const selectExpr = HERO_FRAMES.map((f) => `eq(n,${f})`).join("+");
const sheetPath = path.join(outRoot, "fred_test_v3_v54_sheet.jpg");
execFileSync(
  "ffmpeg",
  [
    "-y",
    "-v",
    "error",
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
