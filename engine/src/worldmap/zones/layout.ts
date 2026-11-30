// World layout v3 (owner sketch, 2026-11-30): metres, forward = -z. Land x -3000..3400, z +1500 .. -940 (shore).
// City in the middle with a residential ring around it; desert fills the east and fades in through a wide sand fringe; mountains top-left;
// rainforest bottom-middle-left; farmland south-west and wherever nothing else claims the ground. The spine (neighbourhood -> suburb
// -> coast) still runs down x = 0. Biome FRINGES (BIOMES) are painted by the Countryside layer so every biome fades in gradually.
import type { V3 } from "../path";

export const MAP = {
  neighbourhood: [0, 0, -40] as V3,
  suburb: [0, 0, -480] as V3,
  coast: [0, 0, -1000] as V3,
  downtown: [480, 0, -600] as V3,       // city centre; the residential ring (CityRing) wraps it out to r ~ 820
  desert: [2400, 0, 450] as V3,
  mountains: [-1900, 0, 240] as V3,     // zone centre; the blob (CZ) is centred at z - 280 = -40 in world coords (Mountains.tsx)
  rainforest: [-480, 0, 770] as V3,
  farmland: [-1500, 0, 1130] as V3,
};

export type Foot = { kind: "circle"; x: number; z: number; r: number } | { kind: "rect"; x0: number; x1: number; z0: number; z1: number };
/** Where zones already supply their own ground and props (the Countryside filler skips these). Generous: includes blob fringes. */
export const FOOTPRINTS: Foot[] = [
  { kind: "rect", x0: -200, x1: 140, z0: -880, z1: 110 },                 // neighbourhood + suburb strip (+ west fields)
  { kind: "rect", x0: -380, x1: 380, z0: -1100, z1: -880 },               // coast + harbour band
  { kind: "circle", x: 480, z: -600, r: 640 },                            // city + residential ring
  { kind: "circle", x: 2400, z: 450, r: 760 },                            // desert core
  { kind: "circle", x: -1900, z: -40, r: 690 },                          // mountains (blob centre = zone centre + CZ)
  { kind: "circle", x: -480, z: 770, r: 420 },                            // rainforest core
  { kind: "circle", x: -1500, z: 1130, r: 300 },                          // farmland (grid zone)
];
export const inFootprint = (x: number, z: number, pad = 0) =>
  FOOTPRINTS.some((f) => (f.kind === "circle" ? Math.hypot(x - f.x, z - f.z) < f.r + pad : x > f.x0 - pad && x < f.x1 + pad && z > f.z0 - pad && z < f.z1 + pad));

/** Biome fringes: influence is 1 at `core`, fading to 0 at `fringe` (metres from the centre). Used by the Countryside filler. */
export type Biome = { id: "desert" | "mountains" | "rainforest"; x: number; z: number; core: number; fringe: number };
export const BIOMES: Biome[] = [
  { id: "desert", x: 2400, z: 450, core: 930, fringe: 2100 },
  { id: "mountains", x: -1900, z: -40, core: 880, fringe: 1500 },
  { id: "rainforest", x: -480, z: 770, core: 560, fringe: 1100 },
];
export const biomeWeight = (b: Biome, x: number, z: number) => Math.max(0, Math.min(1, 1 - (Math.hypot(x - b.x, z - b.z) - b.core) / (b.fringe - b.core)));

export const LAND = { x0: -3000, x1: 3400, z0: -940, z1: 1500 };
