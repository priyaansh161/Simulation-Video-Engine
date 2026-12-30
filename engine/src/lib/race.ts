// ENGINE v5.5 RACE KIT: the maths for "escalation" videos (a hero who keeps getting faster / bigger).
// Lesson from the 2026-12-11 benchmark study (videos/02-Running-at-99.99-of-Light-Speed-Breaks-Time/BENCHMARK_INTENSITY.md):
// a number that doubles is not a story; a RACE is. Every rung needs a named rival that passes the hero, then gets caught,
// a yardstick that keeps shrinking, and a damage ladder the viewer can see. This file is pure maths (no React):
//   - makeTrack(): hero speed curve -> story distance, screen distance (compressed), and "when did he pass here?"
//   - raceEvents(): each rival enters beside the hero, pulls ahead while faster, and is caught when the gap closes.
//   - leaderboard(): who is on the board at time t, sorted by speed, with YOU inserted.
//   - tripTime() + YARDSTICKS: "New York to LA takes ..." cards.
//   - air physics: drag power, dynamic pressure, stagnation temperature, everyday power units (kg TNT / s, Hiroshima / s).
// Everything is deterministic and pure, so Remotion render tabs agree frame for frame.

export const RHO_AIR = 1.225;            // kg/m^3, sea level
export const T_AIR = 288.15;             // K, sea level standard
export const C_SOUND = 343;              // m/s at about 20 C (matches units.ts SPEED_OF_SOUND_KMH)
export const C_LIGHT = 299_792_458;      // m/s
export const P_ATM = 101_325;            // Pa
export const TNT_J_PER_KG = 4.184e6;
export const HIROSHIMA_J = 6.3e13;       // about 15 kt TNT (estimate commonly used, 13-18 kt range)
/** Runner frontal drag area Cd*A (m^2): Cd about 1.0 x frontal area about 0.6 m^2 for an upright adult. */
export const RUNNER_CDA = 0.6;

export const kmhToMs = (kmh: number) => kmh / 3.6;
export const msToKmh = (ms: number) => ms * 3.6;
export const mphToMs = (mph: number) => mph * 0.44704;
export const msToMph = (ms: number) => ms / 0.44704;

// ---------------------------------------------------------------------------------------------------------------------
// Air physics (all SI). Sources: standard aerodynamics. Q = 1/2 rho v^2; P = Q * CdA * v; T0 = T (1 + (g-1)/2 M^2).
// ---------------------------------------------------------------------------------------------------------------------
export const mach = (v: number) => v / C_SOUND;
/** Dynamic pressure (Pa): the push of the air on every square metre facing it. */
export const dynamicPressure = (v: number) => 0.5 * RHO_AIR * v * v;
/** Force of the air on the runner's body (N). Divide by 9.81 for "kilograms of push". */
export const dragForce = (v: number, cda = RUNNER_CDA) => dynamicPressure(v) * cda;
/** Power poured into the air (W) = energy per second the runner dumps into the street around him. */
export const dragPower = (v: number, cda = RUNNER_CDA) => dragForce(v, cda) * v;
/** Air temperature at the runner's face (K). Ideal-gas stagnation temperature up to 2,000 K; above that real air
 *  splits apart and soaks up energy, so it is softened (orbital speed -> about 8,800 K, close to measured re-entry shock
 *  layers of 7,000-11,000 K). Label it "about" on screen. */
export const stagnationTempK = (v: number) => {
  const ti = T_AIR * (1 + 0.2 * mach(v) * mach(v));
  return ti <= 2000 ? ti : 2000 + (ti - 2000) / (1 + (ti - 2000) / 9000);
};
/** Footfalls per second: a sprinter takes about 4.5 steps/s at 12 m/s with a 2.6 m stride; stride stays near 2.6 m. */
export const stepsPerSecond = (v: number) => Math.max(1.6, v / 2.6);

/** Power in the unit a viewer can feel. Ladder: watts -> kilowatts -> kg of TNT per second -> tonnes of TNT per second
 *  -> Hiroshima bombs per second. The unit change itself is a "new level" beat: say it on the word. */
export function everydayPower(watts: number): { value: string; unit: string; rung: number } {
  const f = (n: number, d = 1) => n.toLocaleString("en-US", { maximumFractionDigits: n < 10 ? d : 0, minimumFractionDigits: n < 10 ? d : 0 });
  const kgTnt = watts / TNT_J_PER_KG;
  if (watts < 1e3) return { value: f(watts, 0), unit: "watts", rung: 0 };
  if (kgTnt < 0.1) return { value: f(watts / 1e3), unit: "kilowatts", rung: 1 };
  if (kgTnt < 1000) return { value: f(kgTnt), unit: "kg of TNT every second", rung: 2 };
  if (watts < HIROSHIMA_J * 0.5) return { value: f(kgTnt / 1000), unit: "tonnes of TNT every second", rung: 3 };
  return { value: f(watts / HIROSHIMA_J), unit: "Hiroshima bombs every second", rung: 4 };
}

// ---------------------------------------------------------------------------------------------------------------------
// Track: story speed vs screen speed. The benchmark never shows true speed on screen (at 430,000 mph the street would be
// a smear). Story speed drives the HUD, the physics and the damage; screen speed is compressed so the camera can stay
// with the hero in a readable world. Keep the compression monotonic so "faster" always LOOKS faster.
// ---------------------------------------------------------------------------------------------------------------------
export type ScreenMap = (vStory: number) => number;
/** Default compression: true speed up to 10 m/s, then a slow power curve (100 m/s -> 22, 1 km/s -> 50, 100 km/s -> 250). */
export const defaultScreenMap: ScreenMap = (v) => (v <= 10 ? v : 10 * Math.pow(v / 10, 0.35));

export type Track = {
  duration: number;
  /** Story speed (m/s) at time t. */
  v: (t: number) => number;
  /** Story distance (m) covered since t = 0. */
  storyX: (t: number) => number;
  /** Screen distance (world units) since t = 0: place the hero at -screenX(t) along the avenue. */
  screenX: (t: number) => number;
  /** First time the hero reaches screen distance s (inverse of screenX); Infinity if never. */
  passTime: (s: number) => number;
};

/** Bake a hero speed curve (story m/s as a function of time) into a track. `dt` = bake step (default 1/120 s). */
export function makeTrack(speedMs: (t: number) => number, duration: number, opts?: { screen?: ScreenMap; dt?: number }): Track {
  const screen = opts?.screen ?? defaultScreenMap;
  const dt = opts?.dt ?? 1 / 120;
  const n = Math.ceil(duration / dt) + 1;
  const sx = new Float64Array(n), ss = new Float64Array(n);
  for (let i = 1; i < n; i++) {
    const tm = (i - 0.5) * dt;
    const v = Math.max(0, speedMs(tm));
    sx[i] = sx[i - 1] + v * dt;
    ss[i] = ss[i - 1] + screen(v) * dt;
  }
  const sample = (arr: Float64Array, t: number) => {
    const f = Math.max(0, Math.min(n - 1, t / dt));
    const i = Math.floor(f), u = f - i;
    return i >= n - 1 ? arr[n - 1] : arr[i] * (1 - u) + arr[i + 1] * u;
  };
  const passTime = (s: number) => {
    if (s <= 0) return 0;
    if (s > ss[n - 1]) return Infinity;
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ss[m] < s) lo = m; else hi = m; }
    const span = ss[hi] - ss[lo];
    return (lo + (span > 0 ? (s - ss[lo]) / span : 0)) * dt;
  };
  return { duration, v: (t) => Math.max(0, speedMs(t)), storyX: (t) => sample(sx, t), screenX: (t) => sample(ss, t), passTime };
}

/** Speed curve helpers (story m/s). `doubling(v0, every)` = the classic "twice as fast every N seconds". */
export const doubling = (v0: number, every: number) => (t: number) => v0 * Math.pow(2, t / every);
/** Smooth log-space ramp through keys [[t, m/s], ...] (constant before the first / after the last key). */
export function logRamp(keys: [number, number][]) {
  return (t: number) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
      if (t <= t1) {
        const u = (t - t0) / (t1 - t0), e = u * u * (3 - 2 * u);
        return Math.exp(Math.log(v0) + (Math.log(v1) - Math.log(v0)) * e);
      }
    }
    return keys[keys.length - 1][1];
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// Rivals. Model: a rival appears level with the hero at `enter` and holds its record speed. gap(t) = integral of
// (v_rival - v_hero) dt since enter, in STORY metres. It pulls ahead while it is faster; the hero catches it when the gap
// returns to 0. For framing, use screenGap() (compressed) so the rival stays in shot.
// ---------------------------------------------------------------------------------------------------------------------
export type Rival = {
  id: string;
  name: string;
  /** Record / cruise speed in m/s (use mphToMs / kmhToMs on the sourced figure). */
  speed: number;
  year?: number;
  /** One short line for the card: why this one matters ("Fastest road car, first past 300 mph"). */
  note?: string;
  /** What to draw: picks a RivalModel in three/RaceKit.tsx. */
  kind?: RivalKind;
  /** Where the figure comes from (goes in the video description). */
  source?: string;
};
export type RivalKind = "walker" | "bicycle" | "motorbike" | "car" | "supercar" | "train" | "helicopter" | "airliner" | "jet" | "rocket" | "probe" | "bullet";

export type RaceEvent = { rival: Rival; enter: number; maxLead: number; maxLeadT: number; caught: number };

/** When does each rival enter, how far ahead does it get, and when is it caught? `enter` defaults to the moment the hero
 *  reaches 60% of the rival's speed, so it clearly pulls away before he reels it in (the benchmark's beat). */
export function raceEvents(track: Track, rivals: (Rival & { enter?: number })[], dt = 1 / 60): RaceEvent[] {
  return rivals.map((r) => {
    let enter = r.enter;
    if (enter === undefined) {
      enter = track.duration;
      for (let t = 0; t <= track.duration; t += dt) if (track.v(t) >= 0.6 * r.speed) { enter = t; break; }
    }
    let gap = 0, maxLead = 0, maxLeadT = enter, caught = Infinity;
    for (let t = enter; t <= track.duration; t += dt) {
      gap += (r.speed - track.v(t)) * dt;
      if (gap > maxLead) { maxLead = gap; maxLeadT = t; }
      if (t > enter + dt * 2 && gap <= 0) { caught = t; break; }
    }
    return { rival: r, enter, maxLead, maxLeadT, caught };
  });
}

/** Story gap (m) of a rival ahead of the hero at time t (negative = behind). */
export function rivalGap(track: Track, ev: RaceEvent, t: number, dt = 1 / 60): number {
  if (t < ev.enter) return 0;
  let gap = 0;
  for (let s = ev.enter; s < t; s += dt) gap += (ev.rival.speed - track.v(s)) * dt;
  return gap;
}
/** Screen gap for framing a two-shot: sign kept, size squashed so the rival never leaves a `window` m window.
 *  `soft` = story metres that map to about 76% of the window (smaller = rival reads further ahead on screen). */
export const screenGap = (storyGap: number, window = 30, soft = 60) => window * Math.tanh(storyGap / soft);

export type BoardRow = { id: string; name: string; speed: number; you?: boolean; caught?: boolean };
/** Leaderboard at time t: every rival that has entered, plus YOU at your current speed, fastest first. */
export function leaderboard(track: Track, events: RaceEvent[], t: number, max = 7): BoardRow[] {
  const rows: BoardRow[] = events.filter((e) => t >= e.enter).map((e) => ({ id: e.rival.id, name: e.rival.name, speed: e.rival.speed, caught: t >= e.caught }));
  rows.push({ id: "you", name: "YOU", speed: track.v(t), you: true });
  rows.sort((a, b) => b.speed - a.speed);
  const youAt = rows.findIndex((r) => r.you);
  const start = Math.max(0, Math.min(rows.length - max, youAt - 1));
  return rows.slice(start, start + max);
}

// ---------------------------------------------------------------------------------------------------------------------
// Yardsticks: one familiar trip whose time keeps shrinking. Great-circle distances (m).
// ---------------------------------------------------------------------------------------------------------------------
export const YARDSTICKS = {
  nycToLa: { label: "New York → Los Angeles", m: 3.94e6 },
  nycToLondon: { label: "New York → London", m: 5.57e6 },
  mumbaiToDelhi: { label: "Mumbai → Delhi", m: 1.15e6 },
  delhiToLondon: { label: "Delhi → London", m: 6.71e6 },
  manhattan: { label: "The length of Manhattan", m: 2.16e4 },
  aroundEarth: { label: "Around the Earth", m: 4.0075e7 },
  toMoon: { label: "To the Moon", m: 3.844e8 },
  toSun: { label: "To the Sun", m: 1.496e11 },
} as const;
export type YardstickId = keyof typeof YARDSTICKS;

export const tripSeconds = (distanceM: number, speedMs: number) => (speedMs > 0 ? distanceM / speedMs : Infinity);
/** Readable duration: "11 months", "3.5 days", "67 minutes", "21 seconds". */
export function formatDuration(s: number): { value: string; unit: string } {
  const f = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: n < 10 ? 1 : 0 });
  if (!isFinite(s)) return { value: "∞", unit: "" };
  if (s < 1) return { value: f(s * 1000), unit: "milliseconds" };
  if (s < 90) return { value: f(s), unit: "seconds" };
  if (s < 5400) return { value: f(s / 60), unit: "minutes" };
  if (s < 172800) return { value: f(s / 3600), unit: "hours" };
  if (s < 86400 * 60) return { value: f(s / 86400), unit: "days" };
  if (s < 86400 * 730) return { value: f(s / (86400 * 30.44)), unit: "months" };
  return { value: f(s / (86400 * 365.25)), unit: "years" };
}

// ---------------------------------------------------------------------------------------------------------------------
// Ready-made rival ladder (sourced record speeds). Pick a subset per video; never reuse the same order twice.
// ---------------------------------------------------------------------------------------------------------------------
export const RIVALS: Record<string, Rival> = {
  walker: { id: "walker", name: "A commuter", speed: 1.4, kind: "walker", note: "Average walking pace", source: "Typical adult walking speed ~1.4 m/s" },
  bolt: { id: "bolt", name: "Usain Bolt", speed: 12.4, year: 2009, kind: "walker", note: "Fastest human sprint ever measured", source: "Berlin 2009 split, ~44.7 km/h" },
  cheetah: { id: "cheetah", name: "Cheetah", speed: 29, kind: "walker", note: "Fastest land animal", source: "Sharp 1997, ~29 m/s" },
  bicycleRecord: { id: "bicycleRecord", name: "Paced bicycle record", speed: mphToMs(183.9), year: 2018, kind: "bicycle", note: "Denise Mueller-Korenek, behind a dragster", source: "Bonneville 2018, 183.932 mph" },
  ninjaH2R: { id: "ninjaH2R", name: "Kawasaki Ninja H2R", speed: kmhToMs(400), year: 2016, kind: "motorbike", note: "400 km/h on a closed bridge", source: "Kenan Sofuoglu, Osman Gazi Bridge 2016" },
  chiron: { id: "chiron", name: "Bugatti Chiron Super Sport 300+", speed: mphToMs(304.77), year: 2019, kind: "supercar", note: "First road car past 300 mph", source: "Ehra-Lessien 2019, 304.773 mph" },
  maglev: { id: "maglev", name: "L0 Maglev", speed: kmhToMs(603), year: 2015, kind: "train", note: "Fastest train ever, it floats on magnets", source: "JR Central 2015, 603 km/h" },
  boeing747: { id: "boeing747", name: "Boeing 747", speed: kmhToMs(907), kind: "airliner", note: "Normal cruise, 400 tonnes fully loaded", source: "Mach 0.85 cruise" },
  thrustSSC: { id: "thrustSSC", name: "ThrustSSC", speed: kmhToMs(1228), year: 1997, kind: "car", note: "Only car ever to break the sound barrier", source: "Black Rock Desert 1997, 1,228 km/h" },
  concorde: { id: "concorde", name: "Concorde", speed: kmhToMs(2179), year: 1976, kind: "jet", note: "New York to London in under 3 hours", source: "Mach 2.04 cruise" },
  sr71: { id: "sr71", name: "SR-71 Blackbird", speed: kmhToMs(3529.6), year: 1976, kind: "jet", note: "Fastest air-breathing crewed plane", source: "Absolute speed record 1976, 3,529.6 km/h" },
  x15: { id: "x15", name: "X-15", speed: kmhToMs(7274), year: 1967, kind: "rocket", note: "Fastest crewed plane ever, Mach 6.7", source: "Pete Knight 1967, 7,274 km/h" },
  orbit: { id: "orbit", name: "Space Station", speed: 7660, kind: "rocket", note: "Orbital speed: falling around the Earth", source: "ISS ~7.66 km/s" },
  apollo10: { id: "apollo10", name: "Apollo 10", speed: 11082, year: 1969, kind: "probe", note: "Fastest humans have ever travelled", source: "Re-entry 1969, 39,897 km/h" },
  newHorizons: { id: "newHorizons", name: "New Horizons", speed: 16260, year: 2006, kind: "probe", note: "Fastest launch from Earth", source: "Launch 2006, 16.26 km/s" },
  parker: { id: "parker", name: "Parker Solar Probe", speed: 191_700, year: 2024, kind: "probe", note: "Fastest object ever built", source: "Perihelion 24 Dec 2024, 191.7 km/s" },
};
