// Fast 540p (scale=0.5) full-motion 30fps preview renderer for Episode 10 Act-by-Act owner review!
// Usage: node scripts_preview_v010.mjs V010-Act1 V010-Act2
import path from "path";
import fs from "fs";
import { execFileSync } from "child_process";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const IDS = process.argv.slice(2);
if (!IDS.length) {
  console.error("Usage: node scripts_preview_v010.mjs V010-Act1 [V010-Act2 ...]");
  process.exit(1);
}

const previewDir = path.resolve(process.cwd(), "..", "videos", "awkward-scale-10-ten-x-punch", "previews");
fs.mkdirSync(previewDir, { recursive: true });

const CHROMIUM_OPTS = { gl: "angle" };
console.log(`[1/2] Bundling Remotion v010 for fast 540p motion preview (${IDS.join(", ")})...`);
const serveUrl = await bundle({
  entryPoint: path.join(process.cwd(), "src", "index.ts"),
  onProgress: () => {},
});

const outFiles = [];
for (let i = 0; i < IDS.length; i++) {
  const id = IDS[i];
  const t0 = Date.now();
  const composition = await selectComposition({ serveUrl, id, chromiumOptions: CHROMIUM_OPTS });
  const slug = id.toLowerCase().replace(/[^a-z0-9]+/g, "_");
  const outPath = path.join(previewDir, `preview_${slug}_540p.mp4`);
  outFiles.push(outPath);
  console.log(`\n[PREVIEW ${i + 1}/${IDS.length}] ${id} (${composition.durationInFrames} frames, ${(composition.durationInFrames / 30).toFixed(1)}s) -> ${outPath}`);
  let lastPct = -20;
  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    scale: 0.5,
    imageFormat: "jpeg",
    jpegQuality: 78,
    chromiumOptions: CHROMIUM_OPTS,
    outputLocation: outPath,
    concurrency: 3,
    timeoutInMilliseconds: 180000,
    onProgress: ({ progress }) => {
      const pct = Math.floor(progress * 100);
      if (pct >= lastPct + 25) {
        lastPct = pct;
        console.log(`  ${id}: ${pct}% (${Math.round((Date.now() - t0) / 1000)}s)`);
      }
    },
  });
  console.log(`[OK] ${id} 540p preview finished in ${Math.round((Date.now() - t0) / 1000)}s`);
}

if (outFiles.length > 1) {
  const joinedName = `preview_${IDS.map((x) => x.replace("V010-", "").toLowerCase()).join("_")}_540p.mp4`;
  const joinedPath = path.join(previewDir, joinedName);
  const listPath = path.join(previewDir, "_concat.txt");
  fs.writeFileSync(listPath, outFiles.map((f) => `file '${f.replace(/\\/g, "/")}'`).join("\n") + "\n", "utf-8");
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", listPath, "-c", "copy", "-movflags", "+faststart", joinedPath]);
  fs.unlinkSync(listPath);
  console.log(`\n[2/2] JOINED PREVIEW READY -> ${joinedPath}`);
} else {
  console.log(`\n[2/2] PREVIEW READY -> ${outFiles[0]}`);
}
