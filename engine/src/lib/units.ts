// Real-physics helpers. Every number on screen should come through here.

export const SPEED_OF_SOUND_KMH = 1235; // sea level, ~20 °C (343 m/s)
export const SPEED_OF_LIGHT_KMH = 1_079_252_848.8; // 299,792,458 m/s
export const TNT_JOULES_PER_KG = 4.184e6;

const fmt = (n: number, digits = 1) =>
  n.toLocaleString("en-US", { maximumFractionDigits: digits, minimumFractionDigits: n < 10 ? digits : 0 });

/** Speed in km/h → the most readable unit (km/h, Mach, % of light). */
export function speedLabel(kmh: number): { value: string; unit: string; sub?: string } {
  if (kmh < SPEED_OF_SOUND_KMH) return { value: fmt(kmh, kmh < 100 ? 1 : 0), unit: "km/h" };
  if (kmh < SPEED_OF_LIGHT_KMH * 0.001)
    return { value: fmt(kmh / SPEED_OF_SOUND_KMH, 1), unit: "MACH", sub: `${fmt(kmh, 0)} km/h` };
  return { value: fmt((kmh / SPEED_OF_LIGHT_KMH) * 100, 6), unit: "% LIGHT" };
}

/** Energy in joules → J, kJ, MJ, tons/kilotons/megatons of TNT. */
export function energyLabel(j: number): { value: string; unit: string } {
  const tnt = j / (TNT_JOULES_PER_KG * 1000); // tonnes of TNT
  if (j < 1e3) return { value: fmt(j, 0), unit: "J" };
  if (j < 1e6) return { value: fmt(j / 1e3, 1), unit: "kJ" };
  if (tnt < 1) return { value: fmt(j / 1e6, 1), unit: "MJ" };
  if (tnt < 1e3) return { value: fmt(tnt, 1), unit: "TONS TNT" };
  if (tnt < 1e6) return { value: fmt(tnt / 1e3, 1), unit: "KILOTONS" };
  return { value: fmt(tnt / 1e6, 1), unit: "MEGATONS" };
}

/** Distance in metres → m, km, Earth circumferences, AU, light-years. */
export function distanceLabel(m: number): { value: string; unit: string } {
  if (m < 1e3) return { value: fmt(m, 1), unit: "m" };
  if (m < 4.0075e7) return { value: fmt(m / 1e3, 1), unit: "km" };
  if (m < 1.496e11) return { value: fmt(m / 4.0075e7, 2), unit: "× EARTH'S CIRCUMFERENCE" };
  if (m < 9.461e15) return { value: fmt(m / 1.496e11, 2), unit: "AU" };
  return { value: fmt(m / 9.461e15, 3), unit: "LIGHT-YEARS" };
}

/** Lorentz factor: how much slower time runs for something moving at v (km/h). */
export function lorentz(kmh: number) {
  const b = kmh / SPEED_OF_LIGHT_KMH;
  return 1 / Math.sqrt(1 - b * b);
}

export const bigNumber = (n: number) => Math.round(n).toLocaleString("en-US");

/** Piecewise-linear lookup: map t through [[t0,v0],[t1,v1],...], clamped at both ends. */
export function piecewise(t: number, pts: [number, number][]) {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (t <= pts[i][0]) {
      const [t0, v0] = pts[i - 1];
      const [t1, v1] = pts[i];
      return v0 + ((t - t0) / (t1 - t0)) * (v1 - v0);
    }
  }
  return pts[pts.length - 1][1];
}
