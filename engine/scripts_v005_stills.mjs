// Render check stills of V005-Full at given composition seconds: node scripts_v005_stills.mjs <outDir> <t1> <t2> ...
import path from "path";
import fs from "fs";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
const [outDir, ...ts] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(process.cwd(), "src", "index.ts"), onProgress: () => {} });
const browser = await openBrowser("chrome", { chromiumOptions: { gl: "angle" } });
try {
  const composition = await selectComposition({ serveUrl, id: "V005-Full", puppeteerInstance: browser });
  for (const t of ts) {
    await renderStill({ composition, serveUrl, output: path.join(outDir, `t${String(t).padStart(6, "0")}.png`), frame: Math.round(+t * 30), scale: +(process.env.SCALE ?? 0.5),
      puppeteerInstance: browser, timeoutInMilliseconds: 240000, chromiumOptions: { gl: "angle" } });
    console.log("ok", t);
  }
} finally { await browser.close({ silent: true }); }
