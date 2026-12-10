// Quick still checker: one bundle, many frames, 480p PNGs + a contact sheet.
// Usage: node scripts_stills_v010.mjs V010-Act1 <outDir> 30 135 930 ...
import path from "path";
import fs from "fs";
import { execFileSync } from "child_process";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const [id, outDir, ...frames] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(process.cwd(), "src", "index.ts"), onProgress: () => {} });
const composition = await selectComposition({ serveUrl, id, chromiumOptions: { gl: "angle" } });
const files = [];
for (const f of frames.map(Number)) {
  const output = path.join(outDir, `${id}_${String(f).padStart(5, "0")}.png`);
  await renderStill({ composition, serveUrl, frame: f, output, scale: 0.25, chromiumOptions: { gl: "angle" } });
  files.push(output);
  console.log("still", f);
}
const cols = Math.min(4, files.length);
const rows = Math.ceil(files.length / cols);
const sheet = path.join(outDir, `${id}_sheet.jpg`);
execFileSync("ffmpeg", ["-v", "error", "-y", ...files.flatMap((f) => ["-i", f]),
  "-filter_complex", `${files.map((_, i) => `[${i}:v]`).join("")}xstack=inputs=${files.length}:layout=${files
    .map((_, i) => `${(i % cols) * 480}_${Math.floor(i / cols) * 270}`)
    .join("|")}:fill=black`, sheet]);
console.log("sheet", sheet, rows);
