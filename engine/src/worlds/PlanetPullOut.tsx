// PLANET PULL-OUT (engine v5.0, owner 2026-12-07): one continuous camera move from street level to the whole planet,
// no cuts. Built for disasters that go global (black hole, tornado): the camera rises while the calamity eats the
// downtown, the city, the farmland, the rainforest, the mountains, the desert, then the coast, the country, the planet.
//
// Real geography, flat low-poly look. The city sits at (lat, lon) (default: Mumbai side of the Western Ghats), and
// everything around it is painted from Natural Earth India-view data (official Indian boundaries, `world_ind.json`):
//   region tier  (0 to 160 km)   curved mesh with real relief: city sprawl, farmland patchwork, roads + towns,
//                                rivers, rainforest on the western slopes, the Ghats ridge, the dry plateau, an arid
//                                belt to the north, beaches and the Arabian Sea (coast = the real coastline)
//   country tier (to 2600 km)    curved patch: real coast, latitude/noise biomes; no borders drawn (seen from above,
//                                there are none: just land and water)
//   globe tier                   the whole Earth (procEarthTexture, official boundaries), clouds, atmosphere limb, stars
// Plus 3D buildings for the city, rainforest canopy, blocky cloud deck, and a camera-centred sky that thins to black.
//
// Frame: city origin at (0,0,0), +y up, x east, -z north. Planet centre (0, -R, 0). Lengths in metres.
// `consume` paints the calamity onto every tier: kind "void" (black hole: ground gone, glowing rim) or "storm"
// (tornado: scoured ground, dark debris band). r = surface distance from the origin.
// Use `pullOutCam(alt)` for the camera and `altAt(t, keys)` for a smooth log-scale altitude curve.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { random } from "remotion";
import { geoAzimuthalEquidistant, geoEquirectangular, geoPath } from "d3-geo";
import type { FeatureCollection, Geometry } from "geojson";
import world from "../data/world_ind.json";
import { fbm, procCloudTexture } from "../three/planetTextures";
import { faceLatLon } from "../three/SpaceKit";

type V3 = [number, number, number];
export const EARTH_R = 6371000;
const R = EARTH_R;
const countries = world as unknown as FeatureCollection<Geometry, { name: string; a3: string }>;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const k = clamp01(x); return k * k * (3 - 2 * k); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const mixHex = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), clamp01(k)).getHexString()}`;

// =====================================================================================================
// SKY PRESETS (engine v5.0): one setting moves sky, horizon, sun, fill and fog together. lerpSky(a, b, k).
// =====================================================================================================
export type SkyPreset = { top: string; horizon: string; fog: string; sun: string; sunInt: number; hemiSky: string; hemiGround: string; hemiInt: number };
export const SKY_PRESETS: Record<"noon" | "golden" | "sunrise" | "storm" | "night" | "eerie", SkyPreset> = {
  noon: { top: "#3a87d6", horizon: "#cfe6f6", fog: "#c8e2f4", sun: "#fff3d1", sunInt: 2.4, hemiSky: "#bfe0ff", hemiGround: "#47783b", hemiInt: 1.25 },
  golden: { top: "#4a78b8", horizon: "#ffc98a", fog: "#f2c79a", sun: "#ffb46a", sunInt: 2.1, hemiSky: "#ffd9b0", hemiGround: "#5a6a3a", hemiInt: 1.0 },
  sunrise: { top: "#5d7fb8", horizon: "#ffb3a0", fog: "#f0c0b4", sun: "#ff9a6a", sunInt: 1.7, hemiSky: "#ffc9c0", hemiGround: "#4a5a3a", hemiInt: 0.9 },
  storm: { top: "#1d2a3d", horizon: "#5e6d7e", fog: "#556475", sun: "#c5d4e6", sunInt: 1.2, hemiSky: "#768a9e", hemiGround: "#3a4a35", hemiInt: 0.95 },
  night: { top: "#040814", horizon: "#0b1426", fog: "#0a1222", sun: "#9db4ff", sunInt: 0.45, hemiSky: "#3a4a7a", hemiGround: "#141a14", hemiInt: 0.4 },
  eerie: { top: "#2a1838", horizon: "#c86a3a", fog: "#7a4a3a", sun: "#ff8c42", sunInt: 1.3, hemiSky: "#a07a9a", hemiGround: "#3a2a20", hemiInt: 0.8 },
};
export const lerpSky = (a: SkyPreset, b: SkyPreset, k: number): SkyPreset => ({
  top: mixHex(a.top, b.top, k), horizon: mixHex(a.horizon, b.horizon, k), fog: mixHex(a.fog, b.fog, k), sun: mixHex(a.sun, b.sun, k),
  sunInt: lerp(a.sunInt, b.sunInt, k), hemiSky: mixHex(a.hemiSky, b.hemiSky, k), hemiGround: mixHex(a.hemiGround, b.hemiGround, k), hemiInt: lerp(a.hemiInt, b.hemiInt, k),
});

// =====================================================================================================
// CAMERA: altitude curve + rig
// =====================================================================================================
/** Smooth altitude through keys [t, alt] (log-interpolated, eased per segment). */
export function altAt(t: number, keys: [number, number][]) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const [t0, a0] = keys[i - 1], [t1, a1] = keys[i], k = smooth((t - t0) / (t1 - t0));
    return Math.exp(lerp(Math.log(a0), Math.log(a1), k));
  }
  return keys[keys.length - 1][1];
}
/** Camera for altitude `alt`: oblique and low near the ground, tilting to straight down as it rises. heading = rad
 *  (0 = camera south of the target looking north). Returns pos/look/near/far for AimedCamera. */
export function pullOutCam(alt: number, opts: { heading?: number; elevLow?: number; elevHigh?: number; look?: V3; fov?: number } = {}) {
  const { heading = 0, elevLow = 0.38, elevHigh = 1.45, look = [0, 0, 0], fov = 55 } = opts;
  const k = smooth((Math.log10(Math.max(alt, 1)) - 2.2) / 3.4), elev = lerp(elevLow, elevHigh, k);
  const horiz = alt / Math.tan(elev);
  const target: V3 = [look[0] * (1 - k), look[1] * (1 - k), look[2] * (1 - k)];
  const pos: V3 = [target[0] + Math.sin(heading) * horiz, alt, target[2] + Math.cos(heading) * horiz];
  const d = Math.hypot(alt, horiz);
  return { pos, look: target, near: Math.max(0.05, d * 0.0015), far: Math.max(5000, Math.min(d * 600, d + 2.2 * R)), fov, alt, dist: d };
}

// =====================================================================================================
// CALAMITY SHADER CHUNK: shared uniforms, injected into every tier material
// =====================================================================================================
export const CONSUME = { r: { value: 0 }, kind: { value: 0 }, rim: { value: 300 }, t: { value: 0 } }; // kind 0 none, 1 void, 2 storm
const consumeMats = new Map<string, THREE.Material>();
function withConsume<M extends THREE.MeshStandardMaterial | THREE.MeshLambertMaterial>(m: M, key: string, see = false): M {
  if (consumeMats.has(key)) return consumeMats.get(key) as M;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uCR = CONSUME.r; sh.uniforms.uCK = CONSUME.kind; sh.uniforms.uCW = CONSUME.rim; sh.uniforms.uCT = CONSUME.t;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vCWp;")
      .replace("#include <project_vertex>", "#include <project_vertex>\n  vec4 cwp = vec4(transformed, 1.0);\n  #ifdef USE_INSTANCING\n  cwp = instanceMatrix * cwp;\n  #endif\n  vCWp = (modelMatrix * cwp).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vCWp; uniform float uCR; uniform float uCK; uniform float uCW; uniform float uCT;
float cHash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`)
      .replace("#include <dithering_fragment>", `#include <dithering_fragment>
  if (uCK > 0.5) {
    float sd = atan(length(vCWp.xz), vCWp.y + ${R.toFixed(1)}) * ${R.toFixed(1)};
    float e = sd - uCR;
    if (uCK < 1.5) {
      if (e < 0.0) { ${see ? "discard;" : "gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return;"} }
      float g = exp(-e / uCW);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0, 0.55, 0.18) * 1.6, g * 0.9);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0, 0.95, 0.85) * 2.0, exp(-e / (uCW * 0.18)) * 0.8);
    } else {
      float a = atan(vCWp.z, vCWp.x), sw = cHash(floor(vec2(a * 18.0 + sd / (uCW * 4.0) - uCT * 0.6, sd / (uCW * 2.0))));
      if (e < 0.0) gl_FragColor.rgb = mix(vec3(0.24, 0.21, 0.19), vec3(0.36, 0.31, 0.26), sw) * (0.8 + 0.2 * gl_FragColor.g);
      else gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.30, 0.26, 0.22), exp(-e / uCW) * 0.85);
    }
  }`);
  };
  m.customProgramCacheKey = () => `consume-${key}`;
  consumeMats.set(key, m);
  return m;
}

// =====================================================================================================
// GEOGRAPHY: land mask (real coast) + the zone function shared by textures, relief, buildings and trees
// =====================================================================================================
type Geo = { lat: number; lon: number };
const masks = new Map<string, { data: Uint8ClampedArray; N: number; E: number }>();
/** Land mask canvas (azimuthal equidistant around the city, north up), E = half-extent in metres. */
function landMask(g: Geo, E: number, N: number) {
  const key = `${g.lat},${g.lon},${E},${N}`;
  if (!masks.has(key)) {
    const c = document.createElement("canvas"); c.width = c.height = N; const ctx = c.getContext("2d", { willReadFrequently: true })!;
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, N, N);
    const proj = geoAzimuthalEquidistant().rotate([-g.lon, -g.lat]).clipAngle(Math.min(170, ((E / R) * 180) / Math.PI * 1.6)).scale((N / 2) / (E / R)).translate([N / 2, N / 2]);
    const path = geoPath(proj, ctx); ctx.fillStyle = "#fff";
    for (const f of countries.features) { ctx.beginPath(); path(f); ctx.fill(); }
    masks.set(key, { data: ctx.getImageData(0, 0, N, N).data, N, E });
  }
  return masks.get(key)!;
}
const isLand = (m: { data: Uint8ClampedArray; N: number; E: number }, east: number, north: number) => {
  const px = Math.floor((east / (2 * m.E) + 0.5) * m.N), py = Math.floor((0.5 - north / (2 * m.E)) * m.N);
  if (px < 0 || py < 0 || px >= m.N || py >= m.N) return false;
  return m.data[(py * m.N + px) * 4] > 127;
};

export const REGION_E = 160000; // region tier half-extent (m)
const COUNTRY_E = 2600000;      // country tier half-extent (m)
type Zone = "sea" | "beach" | "city" | "farm" | "forest" | "ridge" | "plateau" | "arid" | "river";
const ridgeX = (north: number) => 42000 + 7000 * Math.sin(north / 45000) + (fbm(north / 30000, 3.1, 21, 3) - 0.5) * 12000;
const riverN = (east: number) => -22000 + 9000 * Math.sin(east / 26000) + (fbm(east / 15000, 7.3, 22, 3) - 0.5) * 6000;
const cityR = (east: number, north: number) => 9500 * (0.75 + 0.5 * fbm(Math.atan2(north, east) * 1.3 + 9, 1.7, 23, 3));
function zoneAt(m: ReturnType<typeof landMask>, east: number, north: number): { z: Zone; h: number } {
  const wob = (fbm(east / 2500, north / 2500, 31, 3) - 0.5) * 900;
  if (!isLand(m, east + wob, north - wob)) return { z: "sea", h: -3 };
  const beach = !isLand(m, east + wob - 700, north - wob) || !isLand(m, east + wob, north - wob + 700) || !isLand(m, east + wob, north - wob - 700);
  const rx = ridgeX(north), e = east - rx;
  const hills = (fbm(east / 6000, north / 6000, 24, 4) - 0.5) * 120;
  const ridge = Math.exp(-((e / 9000) ** 2)) * (850 + 650 * fbm(north / 9000, east / 20000, 25, 4)) * (0.75 + 0.5 * fbm(east / 3000, north / 3000, 26, 3));
  const plateau = smooth((e + 3000) / 14000) * 560;
  const h = Math.max(0, ridge + plateau + hills * smooth(Math.hypot(east, north) / 15000));
  const r = Math.hypot(east, north);
  if (r < cityR(east, north)) return { z: beach ? "beach" : "city", h: 0 };
  if (beach && h < 40) return { z: "beach", h: 2 };
  if (Math.abs(north - riverN(east)) < 260 + Math.max(0, -e) * 0.004 && e < -4000) return { z: "river", h: Math.max(0, h - 8) };
  if (Math.abs(e) < 7000 && ridge > 420) return { z: "ridge", h };
  if (e > 7000) return { z: north > 70000 + fbm(east / 20000, 1, 27, 3) * 40000 ? "arid" : "plateau", h };
  if (e > -19000) return { z: "forest", h };
  if (north > 55000 + (fbm(east / 15000, 2, 28, 3) - 0.5) * 30000) return { z: "arid", h };
  return { z: "farm", h };
}
const FARM = ["#7fb24d", "#9cc15a", "#c9b76a", "#6f9a3e", "#b5c46a", "#d6c27a", "#8a7a4a"];
function zoneColor(z: Zone, east: number, north: number, h: number): [number, number, number] {
  const n = fbm(east / 1800, north / 1800, 41, 3);
  const c = (hex: string, k = 0.12) => { const col = new THREE.Color(hex).multiplyScalar(1 - k / 2 + n * k), o = { r: 0, g: 0, b: 0 }; col.getRGB(o, THREE.SRGBColorSpace); return [o.r * 255, o.g * 255, o.b * 255] as [number, number, number]; };
  switch (z) {
    case "sea": { const d = clamp01(fbm(east / 30000, north / 30000, 42, 3)); return c(mixHex("#2b7fc4", "#16528e", d), 0.08); }
    case "beach": return c("#e2cf9a", 0.1);
    case "river": return c("#3f8fc4", 0.06);
    case "city": {
      const gx = ((Math.floor(east) % 240) + 240) % 240;
      const gz = ((Math.floor(north) % 240) + 240) % 240;
      // Crisp dark asphalt street grid on clean sunlit urban concrete (zero ugly lime-green blotches!)
      if (gx < 34 || gz < 34) return c("#3b414c", 0.04);
      const cell = random(`cb${Math.floor(east / 240)},${Math.floor(north / 240)}`);
      return c(["#8b8f96", "#969289", "#818690", "#9c978d"][Math.floor(cell * 4)], 0.05);
    }
    case "farm": return c(FARM[Math.floor(random(`fm${Math.floor(east / 1400)},${Math.floor(north / 1000)}`) * FARM.length)], 0.1);
    case "forest": return c(n > 0.55 ? "#3f8a35" : "#357a2f", 0.22);
    case "ridge": return c(h > 1150 ? "#8a8a7a" : h > 900 ? "#4f6a3a" : "#2f5a2a", 0.2);
    case "plateau": return c(n > 0.5 ? "#a49a62" : "#8f9a58", 0.2);
    case "arid": return c(n > 0.5 ? "#d8b878" : "#c9a466", 0.15);
  }
}

/** Highways (bearing in degrees, wiggle seed) radiating from the city, with towns along them. */
const ROADS = [{ b: 2, s: 1 }, { b: 38, s: 2 }, { b: 78, s: 3 }, { b: 118, s: 4 }, { b: 168, s: 5 }, { b: 205, s: 6 }];
const roadPt = (b: number, s: number, d: number): [number, number] => {
  const a = (b * Math.PI) / 180 + (fbm(d / 40000, s, 50, 3) - 0.5) * 0.5;
  return [Math.sin(a) * d, Math.cos(a) * d];
};

const regionTex = new Map<string, THREE.CanvasTexture>();
/** Region texture: per-pixel zones + roads + towns (azimuthal around the city, north up, +-REGION_E). */
function regionTexture(g: Geo, N = 2048) {
  const key = `${g.lat},${g.lon},${N}`;
  if (!regionTex.has(key)) {
    const m = landMask(g, REGION_E * 1.1, 2048);
    const c = document.createElement("canvas"); c.width = c.height = N; const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(N, N), px2m = (2 * REGION_E) / N;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const east = (x + 0.5) * px2m - REGION_E, north = REGION_E - (y + 0.5) * px2m, z = zoneAt(m, east, north), col = zoneColor(z.z, east, north, z.h);
      const i = (y * N + x) * 4; img.data[i] = col[0]; img.data[i + 1] = col[1]; img.data[i + 2] = col[2]; img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    const P = (e: number, n: number): [number, number] => [(e + REGION_E) / px2m, (REGION_E - n) / px2m];
    // highways + towns (skip stretches over the sea)
    ctx.lineCap = "round";
    for (const r of ROADS) {
      ctx.strokeStyle = "#6e6a64"; ctx.lineWidth = Math.max(1.2, 90 / px2m); ctx.beginPath(); let pen = false;
      for (let d = 2000; d < REGION_E * 1.4; d += 600) {
        const [e, n] = roadPt(r.b, r.s, d), land = isLand(m, e, n);
        if (land && !pen) { ctx.moveTo(...P(e, n)); pen = true; } else if (land) ctx.lineTo(...P(e, n)); else pen = false;
      }
      ctx.stroke();
      for (let d = 22000 + r.s * 3000; d < REGION_E * 1.4; d += 26000 + r.s * 1500) {
        const [e, n] = roadPt(r.b, r.s, d); if (!isLand(m, e, n)) continue;
        const rad = (900 + random(`tw${r.s}${d}`) * 1400) / px2m;
        ctx.fillStyle = "#b3aca0"; ctx.beginPath(); ctx.arc(...P(e, n), rad, 0, 7); ctx.fill();
        ctx.fillStyle = "#9b958b"; for (let k = 0; k < 14; k++) { const a = random(`tp${r.s}${d}${k}`) * 7, q = random(`tq${r.s}${d}${k}`) * rad; ctx.fillRect(P(e, n)[0] + Math.cos(a) * q, P(e, n)[1] + Math.sin(a) * q, 1.2, 1.2); }
      }
    }
    // city grid hint: arterial roads inside the city
    ctx.strokeStyle = "rgba(90,88,84,0.8)"; ctx.lineWidth = 1;
    for (let k = -8; k <= 8; k++) for (let q = -9000; q < 9000; q += 300) {
      if (zoneAt(m, k * 1100, q).z === "city" && zoneAt(m, k * 1100, q + 300).z === "city") { ctx.beginPath(); ctx.moveTo(...P(k * 1100, q)); ctx.lineTo(...P(k * 1100, q + 300)); ctx.stroke(); }
      if (zoneAt(m, q, k * 1100).z === "city" && zoneAt(m, q + 300, k * 1100).z === "city") { ctx.beginPath(); ctx.moveTo(...P(q, k * 1100)); ctx.lineTo(...P(q + 300, k * 1100)); ctx.stroke(); }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true; regionTex.set(key, t);
  }
  return regionTex.get(key)!;
}

const countryTex = new Map<string, THREE.CanvasTexture>();
/** Country texture: real coast, soft biomes by latitude + noise, the region texture pasted at the centre. */
function countryTexture(g: Geo, N = 2048) {
  const key = `${g.lat},${g.lon},${N}`;
  if (!countryTex.has(key)) {
    const m = landMask(g, COUNTRY_E, N);
    const c = document.createElement("canvas"); c.width = c.height = N; const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(N, N), px2m = (2 * COUNTRY_E) / N;
    const proj = geoAzimuthalEquidistant().rotate([-g.lon, -g.lat]).scale((N / 2) / (COUNTRY_E / R)).translate([N / 2, N / 2]);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = (y * N + x) * 4, land = m.data[i] > 127, east = (x + 0.5) * px2m - COUNTRY_E, north = COUNTRY_E - (y + 0.5) * px2m;
      const n = fbm(x / 60, y / 60, 61, 4), n2 = fbm(x / 14, y / 14, 62, 3);
      let col: THREE.Color;
      if (!land) col = new THREE.Color("#1d6fb5").lerp(new THREE.Color("#0f3f78"), clamp01(fbm(x / 200, y / 200, 63, 3) * 1.4 - 0.2));
      else {
        const ll = proj.invert!([x + 0.5, y + 0.5]), lat = ll ? ll[1] : g.lat, lon = ll ? ll[0] : g.lon;
        const thar = Math.exp(-(((lat - 27) / 3.5) ** 2) - (((lon - 71.5) / 4.5) ** 2));
        const arid = clamp01((Math.abs(lat) > 15 && Math.abs(lat) < 35 ? 0.35 : 0.1) + thar * 0.9 + (n - 0.5) * 0.8);
        const high = clamp01((lat - 30) / 4) * clamp01(1 - Math.abs(lon - 82) / 14); // Himalaya band
        col = new THREE.Color("#5d8c55").lerp(new THREE.Color("#3f6f38"), n2 * 0.6).lerp(new THREE.Color("#c2a66e"), smooth(arid * 1.3 - 0.35));
        if (high > 0) col.lerp(new THREE.Color(lat > 31 ? "#eef3f6" : "#7a7a6e"), smooth(high * (0.5 + n2)));
      }
      void east; void north;
      const o = { r: 0, g: 0, b: 0 }; col.getRGB(o, THREE.SRGBColorSpace); // canvas is sRGB; THREE.Color holds linear
      img.data[i] = o.r * 255; img.data[i + 1] = o.g * 255; img.data[i + 2] = o.b * 255; img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    const reg = regionTexture(g), s = (2 * REGION_E) / px2m, tmp = document.createElement("canvas"); tmp.width = tmp.height = Math.ceil(s);
    const tc = tmp.getContext("2d")!; tc.drawImage(reg.image as HTMLCanvasElement, 0, 0, s, s);
    const grad = tc.createRadialGradient(s / 2, s / 2, s * 0.3, s / 2, s / 2, s / 2); grad.addColorStop(0, "rgba(0,0,0,1)"); grad.addColorStop(1, "rgba(0,0,0,0)");
    tc.globalCompositeOperation = "destination-in"; tc.fillStyle = grad; tc.fillRect(0, 0, s, s);
    ctx.drawImage(tmp, N / 2 - s / 2, N / 2 - s / 2, s, s);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; countryTex.set(key, t);
  }
  return countryTex.get(key)!;
}

// =====================================================================================================
// MESHES
// =====================================================================================================
/** Polar patch on the sphere: rings log-spaced from r0 to r1, uv = azimuthal equidistant over +-E. */
function patchGeometry(r0: number, r1: number, rings: number, segs: number, E: number, height?: (east: number, north: number) => number, drop = 0) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const radii = [0, ...Array.from({ length: rings }, (_, j) => r0 * Math.pow(r1 / r0, j / (rings - 1)))];
  radii.forEach((rho) => {
    for (let i = 0; i < segs; i++) {
      const b = (i / segs) * Math.PI * 2, east = rho * Math.sin(b), north = rho * Math.cos(b), a = rho / R;
      const hh = (height ? height(east, north) : 0) - drop, rr = R + hh;
      const s = Math.sin(a), dy = -2 * R * Math.sin(a / 2) ** 2 + hh * Math.cos(a);
      pos.push(rr * s * Math.sin(b), dy, -rr * s * Math.cos(b));
      uv.push(0.5 + east / (2 * E), 0.5 + north / (2 * E));
    }
  });
  for (let j = 0; j < radii.length - 1; j++) for (let i = 0; i < segs; i++) {
    const a = j * segs + i, b = j * segs + ((i + 1) % segs), c = a + segs, d = b + segs;
    idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
const surfY = (east: number, north: number, h = 0) => { const a = Math.hypot(east, north) / R; return -2 * R * Math.sin(a / 2) ** 2 + h; };

let edgeAlpha: THREE.CanvasTexture | null = null;
/** Radial alpha: solid to 82% of the patch radius, feathered to 0 at the rim, so the region melts into the country map. */
function regionEdgeAlpha() {
  if (!edgeAlpha) {
    const N = 256, c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d")!;
    const gr = x.createRadialGradient(N / 2, N / 2, N * 0.41, N / 2, N / 2, N * 0.5); gr.addColorStop(0, "#fff"); gr.addColorStop(1, "#000");
    x.fillStyle = gr; x.fillRect(0, 0, N, N); edgeAlpha = new THREE.CanvasTexture(c);
  }
  return edgeAlpha;
}
const Region: React.FC<{ g: Geo; inner: number; sink: number; opacity: number }> = ({ g, inner, sink, opacity }) => {
  const geo = useMemo(() => { const m = landMask(g, REGION_E * 1.1, 2048); return patchGeometry(inner, REGION_E, 150, 320, REGION_E, (e, n) => { const r = Math.hypot(e, n); return r < sink ? -0.9 : zoneAt(m, e, n).h; }); }, [g, inner, sink]);
  const mat = useMemo(() => withConsume(new THREE.MeshStandardMaterial({ map: regionTexture(g), alphaMap: regionEdgeAlpha(), transparent: true, roughness: 1, flatShading: true }), `region${g.lat}${g.lon}`), [g]);
  mat.opacity = opacity;
  if ((globalThis as any).__pullDebug) return <mesh geometry={geo}><meshBasicMaterial map={regionTexture(g)} /></mesh>;
  return <mesh geometry={geo} material={mat} receiveShadow renderOrder={1} />;
};
const Country: React.FC<{ g: Geo; opacity: number }> = ({ g, opacity }) => {
  const geo = useMemo(() => patchGeometry(REGION_E * 0.6, COUNTRY_E, 70, 256, COUNTRY_E, undefined, 120), []);
  const mat = useMemo(() => withConsume(new THREE.MeshStandardMaterial({ map: countryTexture(g), alphaMap: regionEdgeAlpha(), transparent: true, roughness: 1 }), `country${g.lat}${g.lon}`), [g]);
  mat.opacity = opacity;
  return <mesh geometry={geo} material={mat} />;
};
let pullGlobe: THREE.CanvasTexture | null = null;
/** Globe texture for the pull-out: same official boundaries as procEarthTexture, but biomes blend softly
 *  (arid belts, Sahara/Arabia/Thar, Himalaya, ice) so no blocky desert bands show from orbit. */
function pullGlobeTexture() {
  if (pullGlobe) return pullGlobe;
  const W = 2048, H = 1024, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d")!;
  x.fillStyle = "#ff00ff"; x.fillRect(0, 0, W, H);
  const proj = geoEquirectangular().scale(W / (2 * Math.PI)).translate([W / 2, H / 2]), path = geoPath(proj, x);
  x.fillStyle = "#00ff00"; for (const f of (world as unknown as FeatureCollection<Geometry>).features) { x.beginPath(); path(f); x.fill(); }
  x.strokeStyle = "rgba(0,0,0,1)"; x.lineWidth = 1; for (const f of (world as unknown as FeatureCollection<Geometry>).features) { x.beginPath(); path(f); x.stroke(); }
  const img = x.getImageData(0, 0, W, H), o = { r: 0, g: 0, b: 0 };
  const sea0 = new THREE.Color("#1d6fb5"), sea1 = new THREE.Color("#0f3f78"), g0 = new THREE.Color("#5d8c55"), g1 = new THREE.Color("#3f6f38"), sand = new THREE.Color("#c2a66e"), rock = new THREE.Color("#7a7a6e"), ice = new THREE.Color("#eef3f6"), col = new THREE.Color();
  const blob = (lat: number, lon: number, la: number, lo: number, sa: number, so: number) => Math.exp(-(((lat - la) / sa) ** 2) - (((lon - lo) / so) ** 2));
  for (let y = 0; y < H; y++) for (let px = 0; px < W; px++) {
    const i = (y * W + px) * 4, lat = 90 - ((y + 0.5) / H) * 180, lon = ((px + 0.5) / W) * 360 - 180;
    const sea = img.data[i] > 200 && img.data[i + 1] < 60, border = img.data[i] < 40 && img.data[i + 1] < 40;
    if (sea) col.copy(sea0).lerp(sea1, clamp01(fbm(px / 100, y / 100, 63, 3) * 1.4 - 0.2));
    else {
      const n = fbm(px / 30, y / 30, 61, 4), n2 = fbm(px / 7, y / 7, 62, 3), al = Math.abs(lat);
      const belt = Math.exp(-(((al - 24) / 8) ** 2)) * 0.45;
      const dry = belt + blob(lat, lon, 23, 12, 9, 22) + blob(lat, lon, 23, 47, 8, 10) + blob(lat, lon, 27, 71.5, 3.5, 4.5) * 0.9 + blob(lat, lon, -25, 133, 9, 14) * 0.8 + blob(lat, lon, 42, 100, 5, 18) * 0.7;
      const arid = clamp01(dry + (n - 0.5) * 0.8);
      col.copy(g0).lerp(g1, n2 * 0.6).lerp(sand, smooth(arid * 1.3 - 0.35));
      const high = clamp01((lat - 29) / 3) * clamp01(1 - Math.abs(lon - 84) / 12) * clamp01((36 - lat) / 3);
      if (high > 0) col.lerp(lat > 31 ? ice : rock, smooth(high * (0.5 + n2)));
      if (al > 62) col.lerp(ice, smooth((al - 62) / 10 + (n - 0.5) * 0.5));
      if (border) col.multiplyScalar(0.8);
    }
    col.getRGB(o, THREE.SRGBColorSpace); img.data[i] = o.r * 255; img.data[i + 1] = o.g * 255; img.data[i + 2] = o.b * 255; img.data[i + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  pullGlobe = new THREE.CanvasTexture(c); pullGlobe.colorSpace = THREE.SRGBColorSpace; pullGlobe.anisotropy = 4;
  return pullGlobe;
}
const Globe: React.FC<{ g: Geo; clouds: number; atmo: number }> = ({ g, clouds, atmo }) => {
  const quat = useMemo(() => {
    const q = faceLatLon(g.lat, g.lon);
    const n = new THREE.Vector3(0, 1, 0).applyQuaternion(q), a = Math.atan2(n.x, -n.z);
    const best = [a, -a].map((s) => { const q2 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), s).multiply(q); const v = new THREE.Vector3(0, 1, 0).applyQuaternion(q2); return { q2, err: Math.abs(v.x) + Math.max(0, v.z) }; }).sort((x, y) => x.err - y.err)[0];
    return best.q2;
  }, [g]);
  const mat = useMemo(() => withConsume(new THREE.MeshStandardMaterial({ map: pullGlobeTexture(), roughness: 1 }), "globe"), []);
  const cloudMat = useMemo(() => withConsume(new THREE.MeshLambertMaterial({ map: procCloudTexture(), transparent: true, depthWrite: false, opacity: 1 }), "globeClouds", true), []);
  cloudMat.opacity = clouds;
  return (
    <group position={[0, -R, 0]}>
      <group quaternion={quat}>
        <mesh material={mat}><sphereGeometry args={[R - 2500, 192, 128]} /></mesh>
        {clouds > 0.01 && <mesh material={cloudMat} rotation={[0, 0.9, 0]}><sphereGeometry args={[R + 9000, 128, 96]} /></mesh>}
      </group>
      {atmo > 0.01 && <>
        <mesh><sphereGeometry args={[R * 1.012, 96, 64]} /><meshBasicMaterial color="#7cc0ff" transparent opacity={0.28 * atmo} side={THREE.BackSide} depthWrite={false} /></mesh>
        <mesh><sphereGeometry args={[R * 1.035, 96, 64]} /><meshBasicMaterial color="#4f9dff" transparent opacity={0.1 * atmo} side={THREE.BackSide} depthWrite={false} /></mesh>
      </>}
    </group>
  );
};

const BUILD_PAL = ["#d9c7a8", "#c9855f", "#8fb3d1", "#e8e1d4", "#b86b5a", "#9bb8a0", "#e0b36a", "#a8a3b8", "#cfd6dd", "#f2efe6"];

/** Procedural crisp multi-storey window facade texture for PlanetPullOut city sprawl (eliminates blank untextured cubes!). */
let sprawlWinTex: THREE.CanvasTexture | null = null;
function getSprawlWinTex(): THREE.CanvasTexture {
  if (sprawlWinTex) return sprawlWinTex;
  const W = 256, H = 512;
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#e6e2da";
  ctx.fillRect(0, 0, W, H);
  // Subtle concrete floor spandrel lines + dense crisp blue-charcoal windows
  const cols = 8, rows = 18;
  const cw = W / cols, rh = H / rows;
  for (let r = 0; r < rows; r++) {
    ctx.fillStyle = "rgba(0,0,0,0.10)";
    ctx.fillRect(0, r * rh, W, 3);
    for (let col = 0; col < cols; col++) {
      const lit = ((r * 7 + col * 13) % 11) === 0;
      ctx.fillStyle = lit ? "#ffe8a8" : ((r + col) % 3 === 0 ? "#28435c" : "#1d3145");
      ctx.fillRect(col * cw + 5, r * rh + 6, cw - 10, rh - 10);
      // Thin upper sky reflection glint on window pane
      ctx.fillStyle = "rgba(180,225,255,0.22)";
      ctx.fillRect(col * cw + 6, r * rh + 7, cw - 12, 3);
    }
  }
  sprawlWinTex = new THREE.CanvasTexture(c);
  sprawlWinTex.colorSpace = THREE.SRGBColorSpace;
  sprawlWinTex.anisotropy = 8;
  return sprawlWinTex;
}

/** Procedural detailed concrete rooftop texture (parapet border + elevator core + water tank silhouettes). */
let sprawlRoofTex: THREE.CanvasTexture | null = null;
function getSprawlRoofTex(): THREE.CanvasTexture {
  if (sprawlRoofTex) return sprawlRoofTex;
  const N = 128;
  const c = document.createElement("canvas"); c.width = N; c.height = N;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#c8c5be";
  ctx.fillRect(0, 0, N, N);
  ctx.fillStyle = "#7a7f87";
  ctx.fillRect(8, 8, N - 16, N - 16);
  // Rooftop mechanical room & black Sintex water tanks
  ctx.fillStyle = "#545963";
  ctx.fillRect(24, 24, 34, 28);
  ctx.fillStyle = "#1d2229";
  ctx.fillRect(78, 30, 14, 14);
  ctx.fillRect(78, 50, 14, 14);
  ctx.fillStyle = "#9aa0a8";
  ctx.fillRect(28, 76, 42, 18);
  sprawlRoofTex = new THREE.CanvasTexture(c);
  sprawlRoofTex.colorSpace = THREE.SRGBColorSpace;
  return sprawlRoofTex;
}

/** Windowed City Sprawl + Real 3D Arterial & Cross-Street Asphalt Road Network across Mumbai! */
const Sprawl: React.FC<{ g: Geo; inner: number }> = ({ g, inner }) => {
  const { bldgs, roads, stripes } = useMemo(() => {
    const m = landMask(g, REGION_E * 1.1, 2048), P = 96;
    const out: THREE.Matrix4[] = [], cols: string[] = [];
    const roadMats: THREE.Matrix4[] = [], stripeMats: THREE.Matrix4[] = [];
    const qId = new THREE.Quaternion();

    for (let i = -105; i <= 105; i++) for (let j = -105; j <= 105; j++) {
      const cx = i * P, cn = j * P, r0 = Math.hypot(cx, cn);
      if (r0 < inner || zoneAt(m, cx, cn).z !== "city") continue;
      const isAveX = (Math.abs(i) + 2) % 5 === 0;
      const isAveZ = (Math.abs(j) + 2) % 5 === 0;

      // Real 3D dark asphalt avenues & cross-streets right between organized city blocks!
      if (isAveX || isAveZ) {
        const yRoad = surfY(cx, cn) + 0.35;
        if (isAveX) {
          roadMats.push(new THREE.Matrix4().compose(new THREE.Vector3(cx, yRoad, -cn), qId, new THREE.Vector3(44, 0.7, P + 2)));
          if (!isAveZ) stripeMats.push(new THREE.Matrix4().compose(new THREE.Vector3(cx, yRoad + 0.42, -cn), qId, new THREE.Vector3(2.2, 0.15, P * 0.62)));
        }
        if (isAveZ) {
          roadMats.push(new THREE.Matrix4().compose(new THREE.Vector3(cx, yRoad, -cn), qId, new THREE.Vector3(P + 2, 0.7, 44)));
          if (!isAveX) stripeMats.push(new THREE.Matrix4().compose(new THREE.Vector3(cx, yRoad + 0.42, -cn), qId, new THREE.Vector3(P * 0.62, 0.15, 2.2)));
        }
        continue;
      }

      // Secondary local streets framing every city block cleanly (dark narrow asphalt strip along +E & +N edge)
      if ((i + j) % 2 === 0 && r0 < 7800) {
        const yLoc = surfY(cx + P * 0.5, cn) + 0.25;
        roadMats.push(new THREE.Matrix4().compose(new THREE.Vector3(cx + P * 0.5, yLoc, -cn), qId, new THREE.Vector3(16, 0.5, P)));
        roadMats.push(new THREE.Matrix4().compose(new THREE.Vector3(cx, yLoc, -(cn + P * 0.5)), qId, new THREE.Vector3(P, 0.5, 16)));
      }

      if (random(`se${i},${j}`) > 0.94) continue;
      const e = cx + (random(`sx${i},${j}`) - 0.5) * 6, n = cn + (random(`sz${i},${j}`) - 0.5) * 6, r = Math.hypot(e, n);
      const core = Math.max(0, 1 - r / 6500), h = 14 + random(`sh${i},${j}`) ** 2.0 * (45 + core * 165) + core * 28;
      const w = 38 + random(`sw${i},${j}`) * 26, d = 38 + random(`sd${i},${j}`) * 26;
      out.push(new THREE.Matrix4().compose(new THREE.Vector3(e, surfY(e, n) + h / 2 - 0.5, -n), qId, new THREE.Vector3(w, h, d)));
      cols.push(BUILD_PAL[Math.floor(random(`sc${i},${j}`) * BUILD_PAL.length)]);
    }

    const sideMat = withConsume(new THREE.MeshStandardMaterial({ map: getSprawlWinTex(), roughness: 0.78, flatShading: true }), "sprawlWinSide");
    const topMat = withConsume(new THREE.MeshStandardMaterial({ map: getSprawlRoofTex(), roughness: 0.92, flatShading: true }), "sprawlWinTop");
    const bMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), [sideMat, sideMat, topMat, topMat, sideMat, sideMat], out.length);
    const c = new THREE.Color(); out.forEach((x, k) => { bMesh.setMatrixAt(k, x); bMesh.setColorAt(k, c.set(cols[k]).offsetHSL(0, 0, (random(`sl${k}`) - 0.5) * 0.08)); });
    bMesh.frustumCulled = false; bMesh.castShadow = false; bMesh.receiveShadow = true;

    const rMat = withConsume(new THREE.MeshStandardMaterial({ color: "#323842", roughness: 0.92 }), "sprawlRoads");
    const rMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), rMat, Math.max(1, roadMats.length));
    roadMats.forEach((x, k) => rMesh.setMatrixAt(k, x));
    rMesh.count = roadMats.length; rMesh.frustumCulled = false; rMesh.receiveShadow = true;

    const sMat = withConsume(new THREE.MeshLambertMaterial({ color: "#e8c454", emissive: "#b89630", emissiveIntensity: 0.25 }), "sprawlRoadStripes");
    const sMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), sMat, Math.max(1, stripeMats.length));
    stripeMats.forEach((x, k) => sMesh.setMatrixAt(k, x));
    sMesh.count = stripeMats.length; sMesh.frustumCulled = false;

    return { bldgs: bMesh, roads: rMesh, stripes: sMesh };
  }, [g, inner]);
  return (
    <group>
      <primitive object={roads} />
      <primitive object={stripes} />
      <primitive object={bldgs} />
    </group>
  );
};

/** Coastal Ships, Ferries & Fishing Boats dotting the Arabian Sea off the Mumbai coastline during PlanetPullOut! */
const HarborBoats: React.FC<{ g: Geo }> = ({ g }) => {
  const { hulls, wakes } = useMemo(() => {
    const m = landMask(g, REGION_E * 1.1, 2048);
    const hullMats: THREE.Matrix4[] = [], wakeMats: THREE.Matrix4[] = [], cols: string[] = [];
    const boatCols = ["#d6453a", "#eef4f8", "#2878b5", "#e69f28", "#2d8a56", "#1e2a38"];
    for (let i = 0; i < 600 && hullMats.length < 52; i++) {
      const a = random(`hba${i}`) * Math.PI * 2;
      const d = 1200 + random(`hbd${i}`) * 15000;
      const e = Math.cos(a) * d, n = Math.sin(a) * d;
      if (zoneAt(m, e, n).z !== "sea") continue;
      const big = i % 3 === 0;
      const len = big ? 130 + random(`hbl${i}`) * 110 : 42 + random(`hbl${i}`) * 48;
      const beam = big ? 26 + random(`hbw${i}`) * 14 : 14 + random(`hbw${i}`) * 10;
      const yaw = random(`hby${i}`) * Math.PI * 2;
      const y = surfY(e, n) + 4;
      hullMats.push(new THREE.Matrix4().compose(new THREE.Vector3(e, y, -n), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)), new THREE.Vector3(beam, big ? 16 : 9, len)));
      // Subtle white foaming wake trailing behind each vessel!
      const wx = e - Math.sin(yaw) * (len * 0.85), wz = -n - Math.cos(yaw) * (len * 0.85);
      wakeMats.push(new THREE.Matrix4().compose(new THREE.Vector3(wx, y - 3.2, wz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)), new THREE.Vector3(beam * 0.9, 1.2, len * 1.2)));
      cols.push(boatCols[hullMats.length % boatCols.length]);
    }
    const imH = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.7, flatShading: true }), hullMats.length);
    const imW = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: "#d9f3ff", transparent: true, opacity: 0.65 }), wakeMats.length);
    const c = new THREE.Color();
    hullMats.forEach((M, k) => { imH.setMatrixAt(k, M); imH.setColorAt(k, c.set(cols[k])); });
    wakeMats.forEach((M, k) => { imW.setMatrixAt(k, M); });
    imH.frustumCulled = false; imW.frustumCulled = false;
    return { hulls: imH, wakes: imW };
  }, [g]);
  return (
    <>
      <primitive object={hulls} />
      <primitive object={wakes} />
    </>
  );
};
/** Rainforest canopy clumps on the western slopes and the ridge. */
const Canopy: React.FC<{ g: Geo }> = ({ g }) => {
  const im = useMemo(() => {
    const m = landMask(g, REGION_E * 1.1, 2048), out: THREE.Matrix4[] = [], cols: string[] = [];
    for (let k = 0; out.length < 9000 && k < 40000; k++) {
      const n = (random(`cn${k}`) - 0.5) * 2 * 130000, e = ridgeX(n) - 26000 + random(`ce${k}`) * 34000, z = zoneAt(m, e, n);
      if (z.z !== "forest" && z.z !== "ridge") continue;
      const s = 70 + random(`cs${k}`) * 110;
      out.push(new THREE.Matrix4().compose(new THREE.Vector3(e, surfY(e, n, z.h) + s * 0.25, -n), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, random(`cr${k}`) * 6, 0)), new THREE.Vector3(s, s * 0.55, s)));
      cols.push(["#2f7a32", "#3f8f3a", "#24622a", "#4f9a3a"][k % 4]);
    }
    const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), withConsume(new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), "canopy"), out.length);
    const c = new THREE.Color(); out.forEach((x, k) => { mesh.setMatrixAt(k, x); mesh.setColorAt(k, c.set(cols[k])); });
    mesh.frustumCulled = false; return mesh;
  }, [g]);
  return <primitive object={im} />;
};
/** Blocky cloud deck at 2-3.5 km over the region. */
const CloudDeck: React.FC<{ opacity: number; vt: number }> = ({ opacity, vt }) => {
  const { mesh, mat } = useMemo(() => {
    const mat = withConsume(new THREE.MeshLambertMaterial({ color: "#ffffff", emissive: "#cfdbe6", emissiveIntensity: 0.45, flatShading: true, transparent: true, depthWrite: false }), "deck", true);
    const C = 70, P = 6, mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, C * P), M = new THREE.Matrix4();
    for (let i = 0; i < C; i++) {
      const e0 = (random(`de${i}`) - 0.5) * 2 * 140000, n0 = (random(`dn${i}`) - 0.5) * 2 * 140000, far = Math.hypot(e0, n0) < 8000;
      const S = 2500 + random(`ds${i}`) * 4500, y0 = 2400 + random(`dy${i}`) * 900, rot = random(`dr${i}`) * 3;
      for (let k = 0; k < P; k++) {
        const e = e0 + (random(`dk${i}${k}`) - 0.5) * S * 1.4, nn = n0 + (random(`dl${i}${k}`) - 0.5) * S, w = S * (0.4 + random(`dw${i}${k}`) * 0.6), d = S * (0.3 + random(`dd${i}${k}`) * 0.5);
        if (far) M.makeScale(0, 0, 0); else M.compose(new THREE.Vector3(e, surfY(e, nn) + y0 + k * 40, -nn), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rot, 0)), new THREE.Vector3(w, 260 + k * 30, d));
        mesh.setMatrixAt(i * P + k, M);
      }
    }
    mesh.frustumCulled = false; mesh.renderOrder = 2; return { mesh, mat };
  }, []);
  mat.opacity = opacity;
  return opacity > 0.01 ? <primitive object={mesh} position={[vt * 6, 0, 0]} /> : null;
};

// ---------------------------------------------------------------- camera-centred sky + stars
const skyMat = new THREE.ShaderMaterial({
  uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, dip: { value: 0 }, dens: { value: 1 }, sunDir: { value: new THREE.Vector3(-0.45, 0.6, 0.55).normalize() }, sun: { value: new THREE.Color("#fff3d1") } },
  vertexShader: "varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `uniform vec3 top; uniform vec3 hor; uniform float dip; uniform float dens; uniform vec3 sunDir; uniform vec3 sun; varying vec3 vD;
    void main(){
      vec3 d = normalize(vD); float e = asin(clamp(d.y, -1.0, 1.0)) + dip;
      vec3 sky = mix(hor, top, smoothstep(0.0, 0.9, e));
      float band = exp(-max(e, 0.0) / mix(0.02, 0.9, dens));
      vec3 col = mix(vec3(0.0), sky, clamp(dens * 1.2, 0.0, 1.0)) + hor * band * (1.0 - dens) * 0.9;
      if (e < 0.0) col = mix(col, vec3(0.0), smoothstep(0.0, 0.04, -e) * (1.0 - dens));
      float s = max(dot(d, normalize(sunDir)), 0.0);
      col += sun * (smoothstep(0.99955, 0.99975, s) * 3.0 + pow(s, 28.0) * 0.2 * dens);
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
});
const starGeo = (() => {
  const n = 2600, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = random(`st${i}`) * 2 - 1, a = random(`sa${i}`) * Math.PI * 2, s = Math.sqrt(1 - u * u); p.set([s * Math.cos(a), u, s * Math.sin(a)], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); return g;
})();
const starMat = new THREE.PointsMaterial({ color: "#ffffff", size: 1.6, sizeAttenuation: false, depthWrite: false, depthTest: false, fog: false });
const SkyShell: React.FC<{ cam: V3; alt: number; preset: SkyPreset; far: number }> = ({ cam, alt, preset, far }) => {
  const dens = Math.exp(-alt / 9000) * (1 - smooth((alt - 25000) / 60000)) + 0.0;
  skyMat.uniforms.top.value.set(preset.top); skyMat.uniforms.hor.value.set(preset.horizon); skyMat.uniforms.sun.value.set(preset.sun);
  skyMat.uniforms.dip.value = Math.acos(R / (R + Math.max(0, alt))); skyMat.uniforms.dens.value = clamp01(dens);
  const starK = smooth((alt - 30000) / 90000); starMat.color.setScalar(starK);
  const s = far * 0.5;
  return (
    <group position={cam}>
      <mesh material={skyMat} renderOrder={-10} frustumCulled={false} scale={s}><sphereGeometry args={[1, 32, 16]} /></mesh>
      {starK > 0.01 && <points geometry={starGeo} material={starMat} renderOrder={-9} frustumCulled={false} scale={s * 0.95} />}
    </group>
  );
};

/** Keeps scene fog matched to altitude (thins out as the camera climbs, gone above ~60 km). */
const FogRig: React.FC<{ alt: number; color: string }> = ({ alt, color }) => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    const far = alt > 60000 ? 1e12 : Math.max(900, alt * 30 + 600);
    if (!scene.fog) scene.fog = new THREE.Fog(color, far * 0.12, far);
    const f = scene.fog as THREE.Fog; f.color.set(color); f.near = far * (alt > 60000 ? 1 : 0.12); f.far = far;
    scene.background = null;
  });
  return null;
};

// =====================================================================================================
// THE WHOLE THING
// =====================================================================================================
export type PullOutProps = {
  alt: number; cam: V3; far: number;          // from pullOutCam
  vt: number;                                 // video seconds (clouds drift)
  lat?: number; lon?: number;                 // city location (default: Mumbai, ~9 km from the sea)
  inner?: number;                             // radius kept clear for the video's own detailed world (m)
  sky?: SkyPreset;                            // colour preset (lerpSky for transitions)
  consume?: { r: number; kind: "void" | "storm"; rim?: number };
  lights?: boolean;                           // own sun + fill (leave off when the detailed world brings its own)
  sprawl?: boolean;
  sink?: number;                              // region ground sits 0.9 m low inside this radius (under the detailed world's own ground)
};
/** Global storm seen from above: a hurricane-style spiral of flat, posterised cloud bands on a shell
 *  7 km up, centred on the city and sized by CONSUME.r (eye ~6% of r, arms out to ~1.35 r). */
let vortexMat: THREE.ShaderMaterial | null = null;
function stormVortexMat() {
  if (!vortexMat) vortexMat = new THREE.ShaderMaterial({
    uniforms: { uR: CONSUME.r, uT: CONSUME.t, uO: { value: 1 }, uRad: { value: R } },
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform float uR; uniform float uT; uniform float uO; uniform float uRad; varying vec3 vD;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      float fb(vec2 p){ float v=0., a=.5; for(int i=0;i<4;i++){ v+=a*vn(p); p*=2.03; a*=.5; } return v; }
      void main(){
        vec3 d = normalize(vD);
        float rr = atan(length(d.xz), d.y) * uRad / max(uR, 1.0);
        if (rr > 1.4) discard;
        float th = atan(-d.z, d.x);
        float phi = th + log(max(rr, 0.03)) * 3.2 - uT * 0.35;
        vec2 q = vec2(cos(phi), sin(phi)) * (2.0 + rr * 5.0);
        float arms = 0.5 + 0.5 * sin(phi * 2.0);
        float n = fb(q + vec2(uT * 0.05, 0.0));
        float dens = arms * 0.55 + n * 0.75 - 0.25 + (1.0 - smoothstep(0.1, 0.45, rr)) * 0.45; // solid wall round the eye
        dens *= smoothstep(0.045, 0.09, rr);           // clear eye
        dens *= 1.0 - smoothstep(0.85, 1.4, rr);        // ragged outer edge
        dens = floor(clamp(dens, 0.0, 1.0) * 4.0 + 0.5) / 4.0; // flat low-poly bands
        if (dens < 0.01) discard;
        vec3 col = mix(vec3(0.42,0.46,0.52), vec3(0.95,0.96,0.98), dens);
        col = mix(col, vec3(0.28,0.30,0.35), (1.0 - smoothstep(0.08, 0.2, rr)) * 0.5); // dark eyewall
        gl_FragColor = vec4(col, min(1.0, dens * 1.15) * uO);
        #include <colorspace_fragment>
      }`,
  });
  return vortexMat;
}
/** The vortex shell. Opacity fades in as the storm outgrows the city (r 1.5 -> 6 km). */
export const StormVortex: React.FC<{ r: number }> = ({ r }) => {
  const mat = stormVortexMat();
  mat.uniforms.uO.value = smooth((r - 1500) / 4500);
  if (mat.uniforms.uO.value < 0.01) return null;
  return <mesh position={[0, -R, 0]} material={mat} renderOrder={2}><sphereGeometry args={[R + 7000, 384, 256]} /></mesh>;
};

export const PlanetPullOut: React.FC<PullOutProps> = ({ alt, cam, far, vt, lat = 19.12, lon = 72.89, inner = 300, sky = SKY_PRESETS.noon, consume, lights = false, sprawl = true, sink = 2300 }) => {
  const g = useMemo(() => ({ lat, lon }), [lat, lon]);
  CONSUME.r.value = consume?.r ?? 0; CONSUME.kind.value = consume ? (consume.kind === "void" ? 1 : 2) : 0; CONSUME.rim.value = consume?.rim ?? Math.max(120, (consume?.r ?? 0) * 0.06); CONSUME.t.value = vt;
  const showRegion = alt < 600000, showCountry = alt > 3000 && alt < 5300000;
  return (
    <>
      <FogRig alt={alt} color={sky.fog} />
      <SkyShell cam={cam} alt={alt} preset={sky} far={far} />
      {consume?.kind === "storm" && <StormVortex r={consume.r} />}
      {lights && <>
        <hemisphereLight args={[sky.hemiSky, sky.hemiGround, sky.hemiInt]} />
        <directionalLight position={[-0.45 * 1e7, 0.6 * 1e7, 0.55 * 1e7]} intensity={Math.max(1.8, sky.sunInt)} color={mixHex(sky.sun, "#fff3d1", 0.5)} />
        <ambientLight intensity={0.35} />
      </>}
      {showRegion && <Region g={g} inner={inner} sink={sink} opacity={1 - smooth((alt - 220000) / 380000)} />}
      {showRegion && sprawl && <Sprawl g={g} inner={inner} />}
      {showRegion && sprawl && alt < 40000 && <HarborBoats g={g} />}
      {showRegion && alt < 200000 && <Canopy g={g} />}
      {showCountry && <Country g={g} opacity={1 - smooth((alt - 1800000) / 3500000)} />}
      <Globe g={g} clouds={smooth((alt - 150000) / 600000)} atmo={smooth((alt - 80000) / 400000)} />
      <CloudDeck opacity={0.6 * smooth((alt - 4000) / 4000) * (1 - smooth((alt - 60000) / 200000))} vt={vt} />
    </>
  );
};
