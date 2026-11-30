// TornadoRise: ONE tornado at ONE spot whose power keeps climbing from a harmless whirl to record strength (about 135 m/s), growing wider as it goes.
import { tornadoPlan } from "../../worldmap/solids";
import type { SceneDef } from "../../physics/sim";
import type { Key } from "../../worldmap/path";

export const RISE_POS = { x: 780, z: -440 }; // on the edge of the city: ring houses on one side, downtown blocks on the other
export const RISE_DURATION = 48;
// peak wind (m/s) over time: EF0 at 8 s, EF1 14 s, EF2 20 s, EF3 26 s, EF4 32 s, EF5 38 s, record-class 135 m/s at 48 s
export const RISE_STRENGTH = [{ t: 0, v: 0 }, { t: 4, v: 20 }, { t: 8, v: 33 }, { t: 14, v: 44 }, { t: 20, v: 55 }, { t: 26, v: 67 }, { t: 32, v: 82 }, { t: 38, v: 100 }, { t: 48, v: 135 }];
export const RISE_CORE = [{ t: 0, v: 8 }, { t: 8, v: 14 }, { t: 20, v: 24 }, { t: 32, v: 38 }, { t: 48, v: 60 }]; // radius of maximum wind (m)
export const RISE_PLAN = tornadoPlan([{ t: 0, x: RISE_POS.x, z: RISE_POS.z }, { t: RISE_DURATION, x: RISE_POS.x, z: RISE_POS.z }], 135, 60, { strength: RISE_STRENGTH, coreKeys: RISE_CORE, budget: { structures: 900, cars: 200, trees: 300, debris: 1100 } });
export const RISE_DEF: SceneDef = { key: "tornado-rise-v1", duration: RISE_DURATION + 4, ground: { top: 0, radius: 20000 }, bodies: RISE_PLAN.bodies, fields: [RISE_PLAN.field] };
export const RISE_KEYS: Key[] = [{ t: 0, pos: [780, 30, -300], look: [780, 26, -440] }, { t: 24, pos: [790, 38, -285], look: [780, 34, -440] }, { t: 52, pos: [800, 55, -250], look: [780, 45, -440] }];
