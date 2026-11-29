// ONE altitude -> look helper (engine v4, ENGINE_V4.md section 4). Every ramp is a smooth function of altitude (metres above the
// ground), so a climb from the street to orbit never has a sudden blue-to-black cut. Reused by every video; descent uses it too.
//   0-3 km   light-blue sky, haze, flat horizon
//   10-20 km sky deepens to dark blue, haze thins, horizon starts to curve
//   20-80 km thin bright blue-white limb band hugs the horizon, black above it, stars fade in (never on/off)
//   80 km+   black with stars, round planet below, limb glow remains
import * as THREE from "three";

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const c1 = new THREE.Color(), c2 = new THREE.Color();
const mix = (a: string, b: string, k: number) => "#" + c1.set(a).lerp(c2.set(b), clamp(k)).getHexString();

export const R_PLANET = 6.371e6; // real Earth radius (m): horizon drop at distance d is d*d/(2R), so curvature appears by itself with height

export type Atmo = {
  alt: number;
  top: string;       // zenith colour
  horizon: string;   // haze / fog colour at the horizon
  fogNear: number; fogFar: number;
  stars: number;     // 0..1 opacity of the star layer
  curvature: number; // 0 flat .. 1 fully round (use curveDrop to bend far ground / swap to the sphere under haze)
  limb: number;      // 0..1 strength of the blue-white limb band at the horizon
  limbColor: string; // blue-white, shifts to orange with `heat`
  ambient: number;   // hemisphere light intensity (sky fill fades with the air)
  density: number;   // relative air density exp(-alt/8500)
};

/** Smooth sky/fog/stars/curvature/limb for altitude `alt` (m). `heat` 0..1 adds the orange glow of a heated planet to the limb and haze. */
export function atmosphere(alt: number, heat = 0): Atmo {
  const a = Math.max(0, alt);
  const dark = smooth((a - 8000) / 14000);          // light blue -> dark blue by ~22 km
  const black = smooth((a - 20000) / 62000);        // dark blue -> black by ~82 km
  let top = mix(mix("#3f8fe0", "#16427f", dark), "#010205", black);
  let horizon = mix(mix("#d9efff", "#8fbbe8", dark), "#0a1428", smooth((a - 45000) / 45000));
  const limb = smooth((a - 9000) / 20000) * (1 - 0.15 * smooth((a - 150000) / 200000));
  let limbColor = mix("#cfe9ff", "#7fc4ff", smooth((a - 20000) / 60000));
  if (heat > 0) { horizon = mix(horizon, "#ff9a4a", heat * 0.55); limbColor = mix(limbColor, "#ff8a3a", heat); top = mix(top, "#2a0e08", heat * 0.35 * black); }
  return {
    alt: a, top, horizon,
    fogNear: lerp(60, 4000, smooth(a / 6000)), fogFar: lerp(16000, 500000, smooth(a / 45000)),
    stars: smooth((a - 18000) / 72000), curvature: smooth((a - 9000) / 90000), limb, limbColor,
    ambient: lerp(1.1, 0.5, black), density: Math.exp(-a / 8500),
  };
}

/** How far the ground drops at horizontal distance d (m) when the camera is at altitude alt (visual curvature). */
export const curveDrop = (d: number, alt: number) => (alt < 2000 ? 0 : (d * d) / (2 * R_PLANET)) * 1;

/** Distance (m) to the true horizon at altitude alt: sqrt(2 R h). Use it to place the planet swap under haze. */
export const horizonDistance = (alt: number) => Math.sqrt(2 * R_PLANET * Math.max(1, alt));
