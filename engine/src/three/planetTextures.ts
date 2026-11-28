// Procedural planet textures (equirectangular CanvasTextures). Deterministic; no downloads.
// Earth is drawn from Natural Earth India-view data (official Indian boundaries), so India is always correct.
import * as THREE from "three";
import { geoEquirectangular, geoPath } from "d3-geo";
import type { FeatureCollection, Geometry } from "geojson";
import world from "../data/world_ind.json";
import { continueRender, delayRender, staticFile } from "remotion";

const countries = world as unknown as FeatureCollection<Geometry, { name: string; a3: string }>;

// ── tiny deterministic value noise ──
function hash(x: number, y: number, s: number) { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
function vnoise(x: number, y: number, s: number) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x: number, y: number, s = 1, oct = 5) { let f = 0, a = 0.5, fr = 1; for (let i = 0; i < oct; i++) { f += a * vnoise(x * fr, y * fr, s + i); fr *= 2; a *= 0.5; } return f; }

function canvas(w: number, h: number) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
function toTex(c: HTMLCanvasElement) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function noisePaint(w: number, h: number, fn: (u: number, v: number) => [number, number, number]) {
  const c = canvas(w, h), g = c.getContext("2d")!, img = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [r, gg, b] = fn(x / w, y / h); const i = (y * w + x) * 4; img.data[i] = r; img.data[i + 1] = gg; img.data[i + 2] = b; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0); return c;
}

const cache: Record<string, THREE.Texture> = {};
const once = (k: string, f: () => THREE.Texture) => (cache[k] ??= f());

/** Earth: oceans, land (from Natural Earth India-view), optional highlighted country (ISO numeric id). */
export const procEarthTexture = (highlight?: string) => once(`earth-${highlight ?? ""}`, () => {
  const W = 4096, H = 2048, c = canvas(W, H), g = c.getContext("2d")!;
  const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, "#0d3a6e"); grd.addColorStop(0.5, "#1564a8"); grd.addColorStop(1, "#0d3a6e");
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  const proj = geoEquirectangular().scale(W / (2 * Math.PI)).translate([W / 2, H / 2]);
  const path = geoPath(proj, g);
  for (const f of countries.features) {
    g.beginPath(); path(f);
    g.fillStyle = f.properties.a3 === "ATA" ? "#e9f1f6" : highlight && String((f as any).id) === highlight ? "#f3a4d8" : "#5d8c55";
    g.fill();
    g.strokeStyle = highlight && String((f as any).id) === highlight ? "#ffffff" : "rgba(30,60,30,0.35)"; g.lineWidth = highlight && String((f as any).id) === highlight ? 4 : 1; g.stroke();
  }
  // deserts/arid tint and ice caps
  g.globalCompositeOperation = "source-atop";
  const img = g.getImageData(0, 0, W, H);
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
    const i = (y * W + x) * 4; if (img.data[i + 2] > img.data[i + 1]) continue; // ocean (bluer than green)
    const lat = 90 - (y / H) * 180, n = fbm(x / 180, y / 180, 7, 4);
    if (img.data[i] > 200 && img.data[i + 2] > 180) continue; // highlight/ice
    const arid = Math.abs(lat) > 15 && Math.abs(lat) < 35 ? 0.55 : 0.15;
    if (n < arid) for (const k of [0, 1]) for (const m of [0, 1]) { const j = ((y + k) * W + x + m) * 4; img.data[j] = 176; img.data[j + 1] = 152; img.data[j + 2] = 106; }
  }
  g.putImageData(img, 0, 0);
  g.globalCompositeOperation = "source-over";
  g.fillStyle = "rgba(240,248,255,0.95)"; g.fillRect(0, 0, W, H * 0.035); g.fillRect(0, H * 0.94, W, H * 0.06);
  return toTex(c);
});

/** Soft cloud layer (alpha) for a slightly larger sphere around Earth. */
export const procCloudTexture = () => once("clouds", () => {
  const W = 2048, H = 1024, c = canvas(W, H), g = c.getContext("2d")!, img = g.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = fbm(x / 90, y / 70, 11, 5), a = Math.max(0, (n - 0.52) * 3.2);
    const i = (y * W + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; img.data[i + 3] = Math.min(255, a * 255);
  }
  g.putImageData(img, 0, 0); const t = toTex(c); return t;
});

export const procMoonTexture = () => once("moon", () => {
  const c = noisePaint(1024, 512, (u, v) => { const n = fbm(u * 18, v * 9, 3), m = fbm(u * 5, v * 2.5, 4); const k = 110 + n * 70 - (m < 0.42 ? 45 : 0); return [k, k, k * 1.02]; });
  const g = c.getContext("2d")!;
  for (let i = 0; i < 260; i++) { const x = hash(i, 1, 9) * 1024, y = 40 + hash(i, 2, 9) * 432, r = 2 + Math.pow(hash(i, 3, 9), 3) * 30;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.strokeStyle = "rgba(220,220,220,0.35)"; g.lineWidth = Math.max(1, r / 6); g.stroke();
    g.beginPath(); g.arc(x + r * 0.15, y + r * 0.15, r * 0.8, 0, Math.PI * 2); g.fillStyle = "rgba(40,40,40,0.25)"; g.fill(); }
  return toTex(c);
});

export const procMarsTexture = () => once("mars", () => toTex(noisePaint(1024, 512, (u, v) => {
  const n = fbm(u * 10, v * 5, 21), d = fbm(u * 4, v * 2, 22);
  if (v < 0.05 || v > 0.95) return [235, 230, 225];
  return [175 + n * 60 - (d < 0.4 ? 55 : 0), 82 + n * 30 - (d < 0.4 ? 30 : 0), 45 + n * 20];
})));

export const procJupiterTexture = () => once("jupiter", () => {
  const c = noisePaint(1024, 512, (u, v) => {
    const w = fbm(u * 6, v * 40, 31, 4) * 0.08, b = Math.sin((v + w) * Math.PI * 18);
    const base: [number, number, number] = b > 0.2 ? [222, 205, 180] : b > -0.3 ? [196, 150, 110] : [160, 110, 80];
    const n = fbm(u * 20, v * 60, 32, 3) * 25; return [base[0] + n, base[1] + n, base[2] + n];
  });
  const g = c.getContext("2d")!; // the Great Red Spot
  g.save(); g.translate(700, 330); g.scale(1, 0.55); g.beginPath(); g.arc(0, 0, 46, 0, Math.PI * 2); g.fillStyle = "#c0603e"; g.fill();
  g.beginPath(); g.arc(0, 0, 30, 0, Math.PI * 2); g.fillStyle = "#d77a52"; g.fill(); g.restore();
  return toTex(c);
});

export const procSaturnTexture = () => once("saturn", () => toTex(noisePaint(1024, 512, (u, v) => {
  const b = Math.sin(v * Math.PI * 14 + fbm(u * 4, v * 30, 41) * 0.6); const k = b > 0 ? 1 : 0.88;
  return [226 * k, 200 * k, 150 * k];
})));

export const procRingTexture = () => once("ring", () => {
  const c = canvas(1024, 8), g = c.getContext("2d")!;
  for (let x = 0; x < 1024; x++) { const u = x / 1024, gap = u > 0.62 && u < 0.67 ? 0.1 : 1, a = (0.35 + fbm(u * 60, 0, 51, 3) * 0.6) * gap; g.fillStyle = `rgba(222,200,160,${a.toFixed(3)})`; g.fillRect(x, 0, 1, 8); }
  return toTex(c);
});

export const procEuropaTexture = () => once("europa", () => {
  const c = noisePaint(1024, 512, (u, v) => { const n = fbm(u * 12, v * 6, 61); return [228 + n * 20, 220 + n * 18, 205 + n * 15]; });
  const g = c.getContext("2d")!; g.strokeStyle = "rgba(150,90,60,0.55)"; g.lineWidth = 2;
  for (let i = 0; i < 70; i++) { g.beginPath(); let x = hash(i, 1, 66) * 1024, y = hash(i, 2, 66) * 512; g.moveTo(x, y);
    for (let k = 0; k < 8; k++) { x += (hash(i, k + 3, 66) - 0.3) * 120; y += (hash(i, k + 13, 66) - 0.5) * 40; g.lineTo(x, y); } g.stroke(); }
  return toTex(c);
});

export const procTitanTexture = () => once("titan", () => toTex(noisePaint(1024, 512, (u, v) => { const n = fbm(u * 6, v * 3, 71); return [205 + n * 30, 140 + n * 25, 60 + n * 15]; })));

/** Generic rocky/icy ground texture for standing on a world (tiles). */
export const groundTexture = (key: string, base: [number, number, number], vary = 40) => once(`ground-${key}`, () => {
  const c = noisePaint(512, 512, (u, v) => { const n = fbm(u * 16, v * 16, key.length * 13, 5); return [base[0] + (n - 0.5) * vary * 2, base[1] + (n - 0.5) * vary * 2, base[2] + (n - 0.5) * vary * 2]; });
  const t = toTex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(40, 40); return t;
});

// ---- v2: REAL imagery (public/planets/*, credits in public/planets/CREDITS.md). Procedural versions above are kept as `proc*` fallbacks. ----
function loadImg(file: string, then: (img: HTMLImageElement) => void) {
  const h = delayRender(`planet ${file}`, { timeoutInMilliseconds: 120000 });
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => { then(img); requestAnimationFrame(() => requestAnimationFrame(() => { (window as any).__r3fAdvance?.(performance.now()); continueRender(h); })); };
  img.onerror = () => continueRender(h);
  img.src = staticFile(file);
}
function realTex(key: string, file: string, bump = false) {
  return once(key, () => {
    const t = new THREE.Texture(); t.colorSpace = bump ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 8;
    loadImg(file, (img) => { t.image = img; t.needsUpdate = true; });
    return t;
  });
}
export const moonTexture = () => realTex("r-moon", "planets/moon.jpg");
export const moonBump = () => realTex("r-moon-bump", "planets/moon.jpg", true);
export const marsTexture = () => realTex("r-mars", "planets/mars.jpg");
export const marsBump = () => realTex("r-mars-bump", "planets/mars.jpg", true);
export const jupiterTexture = () => realTex("r-jup", "planets/jupiter.jpg");
export const saturnTexture = () => realTex("r-sat", "planets/saturn.jpg");
export const europaTexture = () => realTex("r-eur", "planets/europa.jpg");
export const titanTexture = () => realTex("r-titan", "planets/titan.jpg");
export const ringTexture = () => realTex("r-ring", "planets/saturn_ring.png");
export const cloudTexture = () => realTex("r-clouds", "planets/earth_clouds.jpg");
/** Earth day map (NASA / Solar System Scope) + India drawn with its OFFICIAL boundary (world_ind.json) as a thin outline; optional highlighted country (ISO numeric id). */
export const earthTexture = (highlight?: string) => once(`r-earth-${highlight ?? ""}`, () => {
  const W = 4096, H = 2048, c = canvas(W, H), g = c.getContext("2d")!;
  g.fillStyle = "#14507f"; g.fillRect(0, 0, W, H);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const proj = geoEquirectangular().scale(W / (2 * Math.PI)).translate([W / 2, H / 2]);
  const path = geoPath(proj, g);
  loadImg("planets/earth_day.jpg", (img) => {
    g.drawImage(img, 0, 0, W, H);
    for (const f of countries.features) {
      const isH = highlight && String((f as any).id) === highlight, isIN = f.properties.a3 === "IND";
      if (isH) { g.beginPath(); path(f); g.fillStyle = "rgba(243,164,216,0.45)"; g.fill(); }
      if (isH || isIN) { g.beginPath(); path(f); g.lineWidth = 3; g.strokeStyle = "rgba(255,255,255,0.85)"; g.stroke(); }
    }
    t.needsUpdate = true;
  });
  return t;
});
