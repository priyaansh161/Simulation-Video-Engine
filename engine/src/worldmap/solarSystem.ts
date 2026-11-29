// Solar system data (real NASA numbers) + scaling helpers for the painted-ball planets. Distances can be compressed for readability.
export type PlanetKind = "mercury" | "venus" | "earth" | "moon" | "mars" | "jupiter" | "saturn" | "uranus" | "neptune" | "sun";
export type PlanetData = { radiusKm: number; aAU: number; periodDays: number; tiltDeg: number; spinHours: number; moonOf?: PlanetKind };
export const AU_KM = 149_597_870.7;
export const SOLAR: Record<PlanetKind, PlanetData> = {
  sun:     { radiusKm: 695_700, aAU: 0, periodDays: 0, tiltDeg: 7.25, spinHours: 609 },
  mercury: { radiusKm: 2_439.7, aAU: 0.387, periodDays: 87.97, tiltDeg: 0.03, spinHours: 1407.6 },
  venus:   { radiusKm: 6_051.8, aAU: 0.723, periodDays: 224.7, tiltDeg: 177.4, spinHours: 5832.5 },
  earth:   { radiusKm: 6_371, aAU: 1.0, periodDays: 365.25, tiltDeg: 23.44, spinHours: 23.93 },
  moon:    { radiusKm: 1_737.4, aAU: 0.00257, periodDays: 27.32, tiltDeg: 6.7, spinHours: 655.7, moonOf: "earth" },
  mars:    { radiusKm: 3_389.5, aAU: 1.524, periodDays: 687, tiltDeg: 25.2, spinHours: 24.6 },
  jupiter: { radiusKm: 69_911, aAU: 5.203, periodDays: 4_332.6, tiltDeg: 3.1, spinHours: 9.93 },
  saturn:  { radiusKm: 58_232, aAU: 9.537, periodDays: 10_759, tiltDeg: 26.7, spinHours: 10.7 },
  uranus:  { radiusKm: 25_362, aAU: 19.19, periodDays: 30_687, tiltDeg: 97.8, spinHours: 17.2 },
  neptune: { radiusKm: 24_622, aAU: 30.07, periodDays: 60_190, tiltDeg: 28.3, spinHours: 16.1 },
};
export const PLANET_ORDER: PlanetKind[] = ["mercury", "venus", "earth", "mars", "jupiter", "saturn", "uranus", "neptune"];

export type ScaleOpts = {
  unitsPerAU?: number;      // scene units per AU (default 400)
  sizeScale?: number;       // multiplies real radii relative to distance (1 = true scale, tiny: planets are ~1/200 AU)
  compress?: number;        // 0 = true distances, 1 = compressed (orbit spacing ~ AU^(1-0.5*compress)) so Neptune stays on screen
};
export function orbitRadius(kind: PlanetKind, o: ScaleOpts = {}) {
  const u = o.unitsPerAU ?? 400, c = o.compress ?? 0, a = SOLAR[kind].aAU;
  return a === 0 ? 0 : u * Math.pow(a, 1 - 0.5 * c);
}
/** Ball radius in scene units: real radius in AU * unitsPerAU * sizeScale (the Sun is shrunk by sunShrink so it does not swallow Mercury). */
export function ballRadius(kind: PlanetKind, o: ScaleOpts = {}, sunShrink = 0.2) {
  const u = o.unitsPerAU ?? 400, s = o.sizeScale ?? 1;
  return (SOLAR[kind].radiusKm / AU_KM) * u * s * (kind === "sun" ? sunShrink : 1);
}
/** Position on a circular flat orbit at day `tDays` (phase offset in radians). Counter-clockwise seen from +y. */
export function orbitPos(kind: PlanetKind, tDays: number, o: ScaleOpts = {}, phase = 0): [number, number, number] {
  const d = SOLAR[kind], r = orbitRadius(kind, o);
  if (!d.periodDays) return [0, 0, 0];
  const an = phase + (tDays / d.periodDays) * Math.PI * 2;
  return [Math.cos(an) * r, 0, -Math.sin(an) * r];
}
export const spinAt = (kind: PlanetKind, tSeconds: number, speedUp = 1) => (tSeconds * speedUp * Math.PI * 2) / (SOLAR[kind].spinHours * 3600);
