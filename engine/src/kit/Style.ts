// Art-style layer (engine v2): ONE look applied to every object, whoever made the model.
// Models/characters call `restyle(root, look)`; scenes read `ENV[look]` for background, fog and lights.
import * as THREE from "three";

export type Look = "flat" | "clay" | "blueprint";

export const ENV: Record<Look, { bg: string; fog: string; ground: string; ambient: number; sun: number; sunColor: string; hemiSky: string; hemiGround: string }> = {
  flat: { bg: "#8cc4ee", fog: "#cfe6f6", ground: "#3f9a3a", ambient: 1.25, sun: 2.2, sunColor: "#fff1d0", hemiSky: "#bfe0ff", hemiGround: "#4a8a3a" },
  clay: { bg: "#efe3d3", fog: "#efe3d3", ground: "#d8c3a8", ambient: 0.9, sun: 1.5, sunColor: "#ffe9cf", hemiSky: "#fff6ea", hemiGround: "#c9b49a" },
  blueprint: { bg: "#06142c", fog: "#06142c", ground: "#0a1f40", ambient: 1.0, sun: 0.4, sunColor: "#7fe9ff", hemiSky: "#7fe9ff", hemiGround: "#0a1f40" },
};

const PALETTE = ["#e8574c", "#f2a33a", "#f4d35e", "#7fb87a", "#4aa38c", "#4f8fd6", "#8e7cc3", "#e9eef2", "#9aa7b4", "#4a5563", "#c98a5e"].map((h) => new THREE.Color(h));
const avgCache = new Map<string, THREE.Color>();
function avgColor(m: THREE.MeshStandardMaterial): THREE.Color {
  const base = m.color ? m.color.clone() : new THREE.Color("#999");
  const img = m.map?.image as CanvasImageSource | undefined;
  if (!img) return base;
  const key = m.map!.uuid;
  if (!avgCache.has(key)) {
    try {
      const c = document.createElement("canvas"); c.width = c.height = 8;
      const g = c.getContext("2d")!; g.drawImage(img, 0, 0, 8, 8);
      const d = g.getImageData(0, 0, 8, 8).data; let r = 0, gg = 0, b = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) continue; r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; }
      avgCache.set(key, new THREE.Color().setRGB(r / n / 255, gg / n / 255, b / n / 255, THREE.SRGBColorSpace));
    } catch { avgCache.set(key, new THREE.Color("#999")); }
  }
  return avgCache.get(key)!.clone().multiply(base);
}
const nearest = (c: THREE.Color, mix: number) => { let best = PALETTE[0], bd = 1e9; for (const p of PALETTE) { const d = (p.r - c.r) ** 2 + (p.g - c.g) ** 2 + (p.b - c.b) ** 2; if (d < bd) { bd = d; best = p; } } return c.clone().lerp(best, mix); };

/** Replace every material under `root` with the chosen look (clones; the cached source is untouched). */
/** Flat look colour: keep the hue, push saturation, quantise lightness into a few bands (the "toy" look). */
function flatColor(c: THREE.Color) {
  const hsl = { h: 0, s: 0, l: 0 }; c.getHSL(hsl);
  const bands = [0.36, 0.48, 0.6, 0.73, 0.86];
  let l = bands[0]; for (const b of bands) if (Math.abs(b - hsl.l) < Math.abs(l - hsl.l)) l = b;
  const sat = hsl.s < 0.1 ? hsl.s : Math.min(0.85, hsl.s * 1.4 + 0.12);
  return new THREE.Color().setHSL(hsl.h, sat, l);
}

export function restyle(root: THREE.Object3D, look: Look, mannequin = false) {
  const edges: [THREE.Mesh, THREE.LineSegments][] = [];
  root.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    const mats = (Array.isArray(m.material) ? m.material : [m.material]) as THREE.MeshStandardMaterial[];
    const out = mats.map((mt) => {
      const col = mannequin ? new THREE.Color(look === "clay" ? "#dcb894" : look === "flat" ? "#cdb29b" : "#0d2a55") : avgColor(mt);
      if (look === "flat") return new THREE.MeshStandardMaterial({ color: mannequin ? col : flatColor(col), flatShading: true, roughness: 0.85, metalness: 0, transparent: mt.transparent && !!mt.map, alphaTest: mt.alphaTest, side: THREE.DoubleSide });
      if (look === "clay") return new THREE.MeshStandardMaterial({ color: mannequin ? col : col.clone().lerp(new THREE.Color("#d9b48f"), 0.45).multiplyScalar(0.95), roughness: 1, metalness: 0, side: THREE.DoubleSide });
      return new THREE.MeshStandardMaterial({ color: new THREE.Color("#0a1f40"), emissive: new THREE.Color(mannequin ? "#1b6fa8" : "#0b2f66"), emissiveIntensity: mannequin ? 0.9 : 0.5, roughness: 1, side: THREE.DoubleSide });
    });
    m.material = out.length === 1 ? out[0] : out;
    m.castShadow = true; m.receiveShadow = true;
    if (look === "blueprint" && !(m as THREE.SkinnedMesh).isSkinnedMesh) {
      const ls = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 28), new THREE.LineBasicMaterial({ color: "#7fe9ff", transparent: true, opacity: 0.9 }));
      edges.push([m, ls]);
    }
  });
  edges.forEach(([m, ls]) => m.add(ls));
}
