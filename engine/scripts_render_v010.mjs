// Full 1080p GPU-accelerated Remotion renderer for Awkward Scale 10 (all 5 Acts)
// Uses ANGLE GPU + JPEG + concurrency=3 (avoids SwiftShader CPU fallback!)
import path from "path";
import fs from "fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const ONLY = process.argv.slice(2);
const ALL_ACTS = [
  { id: "V010-Act1", out: "out/v010_act1.mp4" },
  { id: "V010-Act2", out: "out/v010_act2.mp4" },
  { id: "V010-Act3", out: "out/v010_act3.mp4" },
  { id: "V010-Act4", out: "out/v010_act4.mp4" },
  { id: "V010-Act5", out: "out/v010_act5.mp4" },
];
const ACTS = ONLY.length ? ALL_ACTS.filter((a) => ONLY.includes(a.id)) : ALL_ACTS;

const CHROMIUM_OPTS = { gl: "angle" };
fs.mkdirSync(path.join(process.cwd(), "out"), { recursive: true });

console.log("[1/2] Bundling Remotion v010 once for 1080p render (GPU ANGLE + JPEG)...");
const serveUrl = await bundle({
  entryPoint: path.join(process.cwd(), "src", "index.ts"),
  onProgress: () => {},
});

for (let i = 0; i < ACTS.length; i++) {
  const act = ACTS[i];
  const t0 = Date.now();
  const composition = await selectComposition({ serveUrl, id: act.id, chromiumOptions: CHROMIUM_OPTS });
  console.log(`\n[RENDER ${i + 1}/${ACTS.length}] ${act.id} (${composition.durationInFrames} frames, ${(composition.durationInFrames / 30).toFixed(1)}s) -> ${act.out}`);
  let lastPct = -10;
  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    imageFormat: "jpeg",
    jpegQuality: 90,
    chromiumOptions: CHROMIUM_OPTS,
    outputLocation: path.join(process.cwd(), act.out),
    concurrency: 3,
    timeoutInMilliseconds: 180000,
    onProgress: ({ progress }) => {
      const pct = Math.floor(progress * 100);
      if (pct >= lastPct + 20) {
        lastPct = pct;
        console.log(`  ${act.id}: ${pct}% (${Math.round((Date.now() - t0) / 1000)}s)`);
      }
    },
  });
  console.log(`[OK] ${act.id} finished in ${Math.round((Date.now() - t0) / 1000)}s`);
}
console.log("\n[2/2] ALL REQUESTED V010 ACTS RENDERED AT 1080p!");
