// Full 1080p render of AWKWARD SCALE 05 (V005-Full). GPU ANGLE + JPEG, concurrency 3 (Gita). Music is mixed afterwards (ffmpeg).
import path from "path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
const CHROMIUM_OPTS = { gl: "angle" };
const out = process.argv[2] ?? "out/v005_full_raw.mp4";
const serveUrl = await bundle({ entryPoint: path.join(process.cwd(), "src", "index.ts"), onProgress: () => {} });
const composition = await selectComposition({ serveUrl, id: "V005-Full", chromiumOptions: CHROMIUM_OPTS });
const t0 = Date.now(); let last = -5;
await renderMedia({
  composition, serveUrl, codec: "h264", imageFormat: "jpeg", jpegQuality: 92, chromiumOptions: CHROMIUM_OPTS,
  outputLocation: path.join(process.cwd(), out), concurrency: 3, timeoutInMilliseconds: 240000, audioBitrate: "320k",
  onProgress: ({ progress }) => { const p = Math.floor(progress * 100); if (p >= last + 5) { last = p; console.log(`${p}% ${Math.round((Date.now() - t0) / 1000)}s`); } },
});
console.log(`[OK] ${out} in ${Math.round((Date.now() - t0) / 1000)}s`);
