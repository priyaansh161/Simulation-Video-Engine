import path from "path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const ACTS = [
  { id: "V004-Act1", out: "out/v004_act1.mp4" },
  { id: "V004-Act2", out: "out/v004_act2.mp4" },
  { id: "V004-Act3", out: "out/v004_act3.mp4" },
  { id: "V004-Act4", out: "out/v004_act4.mp4" },
  { id: "V004-Act5", out: "out/v004_act5.mp4" },
];

// Explicit GPU ANGLE + JPEG (matching remotion.config.ts — programmatic renderMedia skips config file!)
const CHROMIUM_OPTS = { gl: "angle" };

console.log("[1/2] Bundling Remotion v004 once for all 5 1080p Acts (GPU ANGLE + JPEG)...");
const serveUrl = await bundle({
  entryPoint: path.join(process.cwd(), "src", "index.ts"),
  onProgress: () => {},
});

for (let i = 0; i < ACTS.length; i++) {
  const act = ACTS[i];
  const t0 = Date.now();
  console.log(`\n[RENDER ${i + 1}/5] ${act.id} -> ${act.out} (1080p, 30fps, GPU ANGLE, concurrency=3)...`);
  const composition = await selectComposition({ serveUrl, id: act.id, chromiumOptions: CHROMIUM_OPTS });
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
    timeoutInMilliseconds: 120000,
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
console.log("\n[2/2] ALL 5 ACTS RENDERED AT FULL 1080p!");
