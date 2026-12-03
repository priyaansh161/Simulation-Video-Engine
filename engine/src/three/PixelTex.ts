// PIXEL TEXTURES (engine v5): crisp, nearest-filtered canvas textures in the Minecraft spirit.
// Signs, labels, menu boards, planks, bricks, checks. Low resolution on purpose so they read as "blocky detail",
// never as photos. Every result is cached by its arguments, so calling these inside render is cheap.
import * as THREE from "three";
import { random } from "remotion";

const cache = new Map<string, THREE.Texture>();
const mats = new Map<string, THREE.MeshStandardMaterial>();

function make(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, smooth = false) {
  if (!cache.has(key)) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d")!; g.imageSmoothingEnabled = false;
    draw(g, w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = smooth ? THREE.LinearFilter : THREE.NearestFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8;
    cache.set(key, t);
  }
  return cache.get(key)!;
}
/** A repeating copy of a cached texture (own repeat, shared pixels). */
export function tiled(t: THREE.Texture, rx: number, ry: number) {
  const key = `tiled|${t.uuid}|${rx}|${ry}`;
  if (!cache.has(key)) {
    const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rx, ry); c.needsUpdate = true; cache.set(key, c);
  }
  return cache.get(key)!;
}
/** A flat-shaded standard material using a texture (cached). */
export function texMat(t: THREE.Texture, key: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) {
  if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, metalness: 0, flatShading: true, ...extra }));
  return mats.get(key)!;
}

const FONT = '"Segoe UI Black", "Segoe UI", "Nirmala UI", system-ui, sans-serif';
const DEV = '"Nirmala UI", "Mangal", "Segoe UI", sans-serif';

/** Shop / stall name board: optional Devanagari line on top, latin name below, border + bevel shading. */
export function signTex(text: string, opts: { bg?: string; fg?: string; hindi?: string; border?: string; w?: number; h?: number; stripe?: string } = {}) {
  const { bg = "#f4d35e", fg = "#b3261e", hindi, border = "#1f2630", w = 512, h = 128, stripe } = opts;
  return make(`sign|${text}|${bg}|${fg}|${hindi}|${border}|${w}|${h}|${stripe}`, w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (stripe) { g.fillStyle = stripe; g.fillRect(0, h * 0.8, w, h * 0.2); }
    g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(0, 0, w, h * 0.12);
    g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(0, h * 0.9, w, h * 0.1);
    g.strokeStyle = border; g.lineWidth = Math.max(4, h * 0.06); g.strokeRect(2, 2, w - 4, h - 4);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    if (hindi) {
      g.font = `bold ${Math.round(h * 0.32)}px ${DEV}`; g.fillText(hindi, w / 2, h * 0.3);
      g.font = `900 ${Math.round(h * 0.3)}px ${FONT}`; fit(g, text, w * 0.9); g.fillText(text, w / 2, h * 0.68);
    } else {
      g.font = `900 ${Math.round(h * 0.5)}px ${FONT}`; fit(g, text, w * 0.9); g.fillText(text, w / 2, h * 0.52);
    }
  }, true);
}
function fit(g: CanvasRenderingContext2D, text: string, maxW: number) {
  let size = parseInt(g.font.match(/(\d+)px/)?.[1] ?? "40", 10);
  while (g.measureText(text).width > maxW && size > 8) { size -= 2; g.font = g.font.replace(/\d+px/, `${size}px`); }
}

/** Multi-line board (menu, timetable): lines of text on a dark board with chalk-ish colours. */
export function boardTex(lines: string[], opts: { bg?: string; fg?: string; accent?: string; w?: number; h?: number; title?: string } = {}) {
  const { bg = "#23392f", fg = "#f4efe0", accent = "#f4d35e", w = 256, h = 320, title } = opts;
  return make(`board|${lines.join("/")}|${bg}|${fg}|${title}|${w}|${h}`, w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#8a5a3a"; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12);
    let y = 34;
    if (title) { g.fillStyle = accent; g.font = `900 30px ${FONT}`; g.textAlign = "center"; g.fillText(title, w / 2, y + 4); y += 44; }
    g.textAlign = "left"; g.font = `bold 22px ${FONT}`;
    for (const l of lines) {
      const [a, b] = l.split("|");
      g.fillStyle = fg; g.fillText(a, 22, y);
      if (b) { g.fillStyle = accent; g.textAlign = "right"; g.fillText(b, w - 22, y); g.textAlign = "left"; }
      y += (h - 60) / Math.max(6, lines.length + 1);
    }
  }, true);
}

/** Small product label / packet face: colour block + short word + a stripe. */
export function labelTex(word: string, bg: string, fg = "#ffffff", band = "#1f2630") {
  return make(`label|${word}|${bg}|${fg}|${band}`, 64, 64, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = band; g.fillRect(0, h * 0.68, w, h * 0.14);
    g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(4, 4, w - 8, 6);
    g.fillStyle = fg; g.font = `900 15px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, word, w - 6); g.fillText(word, w / 2, h * 0.4);
  });
}

/** Wooden planks (vertical or horizontal), Minecraft-style: banded tones, dark seams, a few knots. */
export function plankTex(base = "#9a6a43", seed = "pl", vertical = true) {
  return make(`plank|${base}|${seed}|${vertical}`, 32, 32, (g, w, h) => {
    const c = new THREE.Color(base);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const board = Math.floor((vertical ? x : y) / 8), along = vertical ? y : x;
      const k = 0.86 + random(`${seed}b${board}`) * 0.2 + (random(`${seed}${x},${y}`) - 0.5) * 0.08 + Math.sin(along * 0.7 + board) * 0.03;
      const seam = (vertical ? x : y) % 8 === 0;
      const cc = c.clone().multiplyScalar(seam ? 0.55 : k);
      g.fillStyle = `#${cc.getHexString()}`; g.fillRect(x, y, 1, 1);
    }
    for (let i = 0; i < 3; i++) { g.fillStyle = `#${c.clone().multiplyScalar(0.6).getHexString()}`; g.fillRect(Math.floor(random(`${seed}kx${i}`) * w), Math.floor(random(`${seed}ky${i}`) * h), 2, 2); }
  });
}

/** Brick / plaster wall. */
export function brickTex(base = "#b86b5a", mortar = "#d8cbb8", seed = "br") {
  return make(`brick|${base}|${mortar}|${seed}`, 32, 32, (g, w, h) => {
    g.fillStyle = mortar; g.fillRect(0, 0, w, h);
    const c = new THREE.Color(base);
    for (let row = 0; row < 8; row++) for (let col = -1; col < 4; col++) {
      const x = col * 8 + (row % 2) * 4, k = 0.85 + random(`${seed}${row}${col}`) * 0.25;
      g.fillStyle = `#${c.clone().multiplyScalar(k).getHexString()}`; g.fillRect(x + 1, row * 4 + 1, 7, 3);
    }
  });
}

/** Checked cloth (towel, gamcha, lungi). */
export function checkTex(a = "#d33b2c", b = "#f4efe6", c = "#2b4570") {
  return make(`check|${a}|${b}|${c}`, 16, 16, (g) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const v = (Math.floor(x / 4) + Math.floor(y / 4)) % 2, line = x % 8 === 0 || y % 8 === 0;
      g.fillStyle = line ? c : v ? a : b; g.fillRect(x, y, 1, 1);
    }
  });
}

/** Paving tile with grain speckle and an optional crack. */
export function tileTex(base: string, seed: string, crack = false) {
  return make(`tile|${base}|${seed}|${crack}`, 32, 32, (g, w, h) => {
    const c = new THREE.Color(base);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = 0.92 + (random(`${seed}${x}.${y}`) - 0.5) * 0.12;
      g.fillStyle = `#${c.clone().multiplyScalar(k).getHexString()}`; g.fillRect(x, y, 1, 1);
    }
    g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(0, 0, w, 1); g.fillRect(0, 0, 1, h);
    g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(0, h - 1, w, 1); g.fillRect(w - 1, 0, 1, h);
    if (crack) {
      g.fillStyle = "rgba(40,30,20,0.75)"; let x = Math.floor(random(seed + "cx") * w), y = 0;
      while (y < h) { g.fillRect(x, y, 1, 1); y++; x += Math.round((random(`${seed}c${y}`) - 0.5) * 2.4); x = Math.max(0, Math.min(w - 1, x)); }
    }
  });
}

/** Poster: bold colour fields + a big word (cinema / political / ad style, all made-up). */
export function posterTex(word: string, a: string, b: string, seed = "p") {
  return make(`poster|${word}|${a}|${b}|${seed}`, 64, 96, (g, w, h) => {
    g.fillStyle = a; g.fillRect(0, 0, w, h);
    g.fillStyle = b; g.beginPath(); g.arc(w * (0.3 + random(seed) * 0.4), h * 0.38, w * 0.28, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(0, h * 0.72, w, h * 0.28);
    g.fillStyle = "#fff"; g.font = `900 13px ${FONT}`; g.textAlign = "center"; fit(g, word, w - 6); g.fillText(word, w / 2, h * 0.86);
  });
}

/** Awning stripes (vertical bands, two colours) with a scalloped dark lower edge. */
export function stripeTex(a: string, b: string) {
  return make(`stripe|${a}|${b}`, 32, 16, (g, w, h) => {
    for (let x = 0; x < w; x++) { g.fillStyle = Math.floor(x / 4) % 2 ? a : b; g.fillRect(x, 0, 1, h); }
    g.fillStyle = "rgba(0,0,0,0.25)"; for (let x = 0; x < w; x += 4) g.fillRect(x, h - 2, 2, 2);
    g.fillStyle = "rgba(255,255,255,0.15)"; g.fillRect(0, 0, w, 2);
  });
}

/** Rolling shutter: horizontal ribs, a little rust, a padlock handle. */
export function shutterTex(base = "#8d969e", seed = "sh") {
  return make(`shutter|${base}|${seed}`, 32, 32, (g, w, h) => {
    const c = new THREE.Color(base);
    for (let y = 0; y < h; y++) {
      const k = y % 3 === 0 ? 0.7 : y % 3 === 1 ? 1.08 : 0.95;
      for (let x = 0; x < w; x++) {
        const rust = random(`${seed}${x}.${y}`) > 0.965;
        g.fillStyle = rust ? "#8a5a3a" : `#${c.clone().multiplyScalar(k + (random(`${seed}n${x}${y}`) - 0.5) * 0.05).getHexString()}`; g.fillRect(x, y, 1, 1);
      }
    }
    g.fillStyle = "#3d4756"; g.fillRect(w / 2 - 2, h - 4, 4, 2);
  });
}

/** Glass window with frame + reflection streak (bus/train/shop). */
export function windowTex(glass = "#2f4f6b", frame = "#d9dde2") {
  return make(`win|${glass}|${frame}`, 16, 16, (g, w, h) => {
    g.fillStyle = frame; g.fillRect(0, 0, w, h);
    g.fillStyle = glass; g.fillRect(1, 1, w - 2, h - 2);
    g.fillStyle = "rgba(255,255,255,0.28)"; for (let i = 0; i < 6; i++) g.fillRect(3 + i, 10 - i, 2, 1);
  });
}

/** Vertical sky gradient for the dome. */
export function skyTex(top: string, mid: string, horizon: string) {
  return make(`sky|${top}|${mid}|${horizon}`, 4, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, horizon);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, true);
}
