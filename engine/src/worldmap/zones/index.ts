// Zone kit (engine v4): reusable, parameterised world-map zones. A video picks the zones it needs and places them on the shared map.
// Each factory returns a ZoneDef for <WorldMap zones=[...]/>; physics hooks (heroHouseCollapse, downtownCollapse) return bodies +
// impacts that the video adds to its own SceneDef, then draws with PhysicsImpacts. Built so far: land, neighbourhood, suburb strip,
// coast + harbour, downtown. Still to build when a video needs them: mountains, desert, rainforest, farmland.
import React from "react";
import type { ZoneDef, } from "../WorldMap";
import type { V3 } from "../path";
import { Neighbourhood, type NeighbourhoodOpts } from "./Neighbourhood";
import { SuburbStrip } from "./Suburb";
import { Coast, Land } from "./Coast";
import { Downtown } from "./Downtown";
import { Mountains } from "./Mountains";
import { Farmland } from "./Farmland";
import { Desert } from "./Desert";
import { Rainforest } from "./Rainforest";

export { heroHouseCollapse, HERO_HOUSE } from "./Neighbourhood";
export { downtownCollapse, TOWERS } from "./Downtown";
export { SEA, SHORE_Z } from "./Coast";

/** Video 03 / shared map layout (metres, forward = -z). Other videos may place zones elsewhere. */
export const MAP = {
  neighbourhood: [0, 0, -40] as V3,   // street z +90 .. -170 (zone content is authored in map coordinates around the origin)
  suburb: [0, 0, -480] as V3,
  coast: [0, 0, -1000] as V3,
  downtown: [500, 0, -1000] as V3,
  mountains: [-1400, 0, -150] as V3,
  farmland: [-640, 0, -450] as V3,
  desert: [1500, 0, -250] as V3,
  rainforest: [-700, 0, 600] as V3,
};

// Neighbourhood is authored in absolute map coords (street at x 3, z +90..-170), so its group origin is the map origin.
export const landZone = (): ZoneDef => ({ id: "land", center: [0, 0, 0], radius: 100000, margin: 0, Component: Land });
export const neighbourhoodZone = (opts: NeighbourhoodOpts = {}): ZoneDef => ({ id: "neighbourhood", center: [0, 0, 0], radius: 260, margin: 700, Component: (p) => React.createElement(Neighbourhood, { ...p, opts }) });
export const suburbZone = (): ZoneDef => ({ id: "suburb", center: MAP.suburb, radius: 380, margin: 900, Component: SuburbStrip });
export const coastZone = (k?: (t: number) => number): ZoneDef => ({ id: "coast", center: MAP.coast, radius: 260, margin: 1200, Component: (p) => React.createElement(Coast, { ...p, k }) });
export const downtownZone = (collapseAt?: number): ZoneDef => ({ id: "downtown", center: MAP.downtown, radius: 260, margin: 1200, Component: (p) => React.createElement(Downtown, { ...p, collapseAt }) });
export const mountainsZone = (): ZoneDef => ({ id: "mountains", center: MAP.mountains, radius: 520, margin: 1500, Component: Mountains });
export const farmlandZone = (): ZoneDef => ({ id: "farmland", center: MAP.farmland, radius: 320, margin: 1000, Component: Farmland });
export const desertZone = (): ZoneDef => ({ id: "desert", center: MAP.desert, radius: 560, margin: 1500, Component: Desert });
export const rainforestZone = (): ZoneDef => ({ id: "rainforest", center: MAP.rainforest, radius: 400, margin: 1300, Component: Rainforest });
