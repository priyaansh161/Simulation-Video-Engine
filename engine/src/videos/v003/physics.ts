// Exact physics math for awkward-scale-03: mirrors videos/awkward-scale-03-gravity-to-sun/numbers.py.
// Rule: Earth's surface gravity starts at 1.00 g (9.80665 m/s^2) at tVideo = 55 s and climbs +0.25 g every 4 s
// in a strict arithmetic progression (108 ticks = 432 s -> 28.00 g at tVideo = 487 s = 8:07).
// Sun's photosphere gravity = 274.0 m/s^2 (27.94 g), crossed at tVideo = 486.0 s (8:06).

export const G_CONST = 6.6743e-11;
export const G0 = 9.80665;
export const M_EARTH = 5.9722e24;
export const R_EARTH = 6.371e6;
export const RHO_EARTH = 5514;
export const M_SUN = 1.98847e30;
export const G_SUN = 274.0;
export const G_SUN_RATIO = G_SUN / G0; // 27.9402 g
export const RHO_MOON = 3344;
export const D_MOON = 384_400e3;
export const AU = 1.495978707e11;
export const C_LIGHT = 299_792_458;

export const HUMAN_MASS = 75;
export const T0_K = 288.15;
export const GAMMA_AIR = 1.4;
export const H0_ATM = 8500;
export const RHO_WATER = 1025;
export const K_WATER = 2.2e9;
export const MARIANA_D = 10_984;
export const MEAN_OCEAN_D = 3_688;

export const STEP_G = 0.25;
export const TICK_S = 4.0;
export const SIM_START_S = 55.0; // 0:55
export const MAX_TICKS = 108;
export const SIM_END_S = SIM_START_S + MAX_TICKS * TICK_S; // 487 s = 8:07
export const TOTAL_S = 510; // 8:30

// Act boundaries (seconds on the 510 s master timeline)
export const ACTS = {
  act0: { from: 0, dur: 55 },   // 0:00–0:55 Cold Open (28 s) + Rules (27 s)
  act1: { from: 55, dur: 96 },  // 0:55–2:31 Neighborhood Breaks (1.00 -> 7.00 g)
  act2: { from: 151, dur: 80 }, // 2:31–3:51 Stylized Ocean & Skyline (7.00 -> 12.00 g)
  act3: { from: 231, dur: 96 }, // 3:51–5:27 Earth Crushes Itself (12.00 -> 18.00 g)
  act4: { from: 327, dur: 96 }, // 5:27–7:03 The Moon Falls (18.00 -> 24.00 g)
  act5: { from: 423, dur: 87 }, // 7:03–8:30 Sun Gravity, Solar System, Callback & 5 s Outro
} as const;

/** Stepped arithmetic-progression gravity multiplier k(tVideo) on the 4 s tick clock. */
export function kStepped(tVideo: number): number {
  if (tVideo < 22) return G_SUN_RATIO; // Cold open climax preview
  if (tVideo < SIM_START_S) return 1.0;
  if (tVideo >= 498) return 1.0; // Quiet callback on street
  const ticks = Math.min(MAX_TICKS, Math.floor((tVideo - SIM_START_S) / TICK_S));
  return 1.0 + ticks * STEP_G;
}

/** Smoothly interpolated gravity multiplier for continuous visual animation (e.g., bending, compression). */
export function kSmooth(tVideo: number): number {
  if (tVideo < 22) return G_SUN_RATIO;
  if (tVideo < SIM_START_S) return 1.0;
  if (tVideo >= 498) return 1.0;
  const u = Math.min(MAX_TICKS, Math.max(0, (tVideo - SIM_START_S) / TICK_S));
  return 1.0 + u * STEP_G;
}

/** Current tick index (0..108) during simulation, or -1 outside. */
export function tickIndex(tVideo: number): number {
  if (tVideo < SIM_START_S || tVideo > SIM_END_S + 0.5) return -1;
  return Math.min(MAX_TICKS, Math.floor((tVideo - SIM_START_S) / TICK_S));
}

/** 0..1 flash pulse right after a 4 s tick hits (decays in 0.6 s). */
export function tickPulse(tVideo: number): number {
  if (tVideo < SIM_START_S + TICK_S || tVideo > SIM_END_S + 0.8) return 0;
  const dt = (tVideo - SIM_START_S) % TICK_S;
  return dt < 0.6 ? Math.exp(-dt * 6) : 0;
}

export const escapeVelKms = (k: number) => Math.sqrt((2 * G_CONST * k * M_EARTH) / R_EARTH) / 1000;
export const scaleHeightM = (k: number) => H0_ATM / k;
export const adiabaticTempC = (k: number) => T0_K * Math.pow(k, (GAMMA_AIR - 1) / GAMMA_AIR) - 273.15;
export const marianaGpa = (k: number) => (RHO_WATER * (k * G0) * MARIANA_D) / 1e9;
export const oceanDropM = (k: number) => {
  const kp = 7.0;
  const dp = 0.5 * RHO_WATER * ((k - 1) * G0) * MEAN_OCEAN_D;
  return (MEAN_OCEAN_D * Math.log(1 + (kp * dp) / K_WATER)) / kp;
};
export const moonPerigeeKm = (k: number) => D_MOON / (2 * k - 1) / 1000;
export const rocheFluidKm = (k: number) => 2.44 * (R_EARTH / 1000) * Math.pow((k * RHO_EARTH) / RHO_MOON, 1 / 3);
export const hillSphereMkm = (k: number) => (AU * Math.pow((k * M_EARTH) / (3 * M_SUN), 1 / 3)) / 1e9;
export const maxMountainM = (k: number) => 10_000 / k;
export const gravTimeDilationSPerYr = (k: number) => ((G_CONST * k * M_EARTH) / (R_EARTH * C_LIGHT * C_LIGHT)) * 365.25 * 86400;

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smoothstep = (x: number) => {
  const u = clamp(x);
  return u * u * (3 - 2 * u);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
