// World layout v2 (compact, contiguous): zone positions + footprints on the shared map (metres, forward = -z, land z +1500 .. -940).
// The spine (neighbourhood -> suburb -> coast) runs down x=0; the city is its east neighbour; farmland + mountains lie west, rainforest
// south-west, desert south-east. Gaps between zones are filled by the Countryside layer (see Countryside.tsx), never bare grass.
import type { V3 } from "../path";

export const MAP = {
  neighbourhood: [0, 0, -40] as V3,
  suburb: [0, 0, -480] as V3,
  coast: [0, 0, -1000] as V3,
  downtown: [480, 0, -600] as V3,
  farmland: [-640, 0, -450] as V3,
  mountains: [-1600, 0, -150] as V3,   // blob centre is (x, z - 280) in world coords (see Mountains CZ)
  rainforest: [-400, 0, 520] as V3,
  desert: [900, 0, 380] as V3,
};

export type Foot = { kind: "circle"; x: number; z: number; r: number } | { kind: "rect"; x0: number; x1: number; z0: number; z1: number };
/** Where zones already supply content (the Countryside filler skips these). Generous: includes blob fringes. */
export const FOOTPRINTS: Foot[] = [
  { kind: "rect", x0: -420, x1: 140, z0: -880, z1: 110 },                 // neighbourhood + suburb strip (+ west fields)
  { kind: "rect", x0: -380, x1: 380, z0: -1100, z1: -880 },               // coast + harbour band
  { kind: "circle", x: 480, z: -600, r: 400 },                            // city
  { kind: "circle", x: -640, z: -450, r: 370 },                           // farmland
  { kind: "circle", x: -1600, z: -430, r: 700 },                          // mountains (blob)
  { kind: "circle", x: -400, z: 520, r: 390 },                            // rainforest
  { kind: "circle", x: 900, z: 380, r: 560 },                             // desert
];
export const inFootprint = (x: number, z: number, pad = 0) =>
  FOOTPRINTS.some((f) => (f.kind === "circle" ? Math.hypot(x - f.x, z - f.z) < f.r + pad : x > f.x0 - pad && x < f.x1 + pad && z > f.z0 - pad && z < f.z1 + pad));

export const LAND = { x0: -2800, x1: 2800, z0: -940, z1: 1500 };
