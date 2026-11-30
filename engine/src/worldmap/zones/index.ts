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
import { City } from "./City";
import { CityRing } from "./CityRing";
import { Mountains } from "./Mountains";
import { Farmland } from "./Farmland";
import { Desert } from "./Desert";
import { Rainforest } from "./Rainforest";

export { heroHouseCollapse, HERO_HOUSE } from "./Neighbourhood";
export { downtownCollapse, TOWERS } from "./Downtown";
export { SEA, SHORE_Z } from "./Coast";

/** Video 03 / shared map layout (metres, forward = -z). Other videos may place zones elsewhere. */
export { MAP, FOOTPRINTS, LAND, inFootprint } from "./layout";
import { MAP } from "./layout";
import { Countryside } from "./Countryside";

// Neighbourhood is authored in absolute map coords (street at x 3, z +90..-170), so its group origin is the map origin.
// The land zone = ground plane + Countryside filler (fields, groves, farms, hamlets, ponds, roads) so nothing between zones is bare.
const LandAndCountryside: React.FC<{ t: number; center: V3 }> = (p) => React.createElement(React.Fragment, null, React.createElement(Land, p), React.createElement(Countryside));
export const landZone = (): ZoneDef => ({ id: "land", center: [0, 0, 0], radius: 100000, margin: 0, Component: LandAndCountryside });
export const neighbourhoodZone = (opts: NeighbourhoodOpts = {}): ZoneDef => ({ id: "neighbourhood", center: [0, 0, 0], radius: 260, margin: 700, Component: (p) => React.createElement(Neighbourhood, { ...p, opts }) });
export const suburbZone = (): ZoneDef => ({ id: "suburb", center: MAP.suburb, radius: 380, margin: 900, Component: SuburbStrip });
export const coastZone = (k?: (t: number) => number): ZoneDef => ({ id: "coast", center: MAP.coast, radius: 260, margin: 1200, Component: (p) => React.createElement(Coast, { ...p, k }) });
export const downtownZone = (collapseAt?: number): ZoneDef => ({ id: "downtown", center: MAP.downtown, radius: 260, margin: 1200, Component: (p) => React.createElement(Downtown, { ...p, collapseAt }) });
export const mountainsZone = (): ZoneDef => ({ id: "mountains", center: MAP.mountains, radius: 900, margin: 2200, Component: Mountains });
export const farmlandZone = (): ZoneDef => ({ id: "farmland", center: MAP.farmland, radius: 340, margin: 1500, Component: Farmland });
export const desertZone = (): ZoneDef => ({ id: "desert", center: MAP.desert, radius: 950, margin: 2200, Component: Desert });
export const rainforestZone = (): ZoneDef => ({ id: "rainforest", center: MAP.rainforest, radius: 560, margin: 1800, Component: Rainforest });
const CityAndRing: React.FC<{ t: number; center: V3 }> = (p) => React.createElement(React.Fragment, null, React.createElement(City, p), React.createElement(CityRing));
export const cityZone = (): ZoneDef => ({ id: "city", center: MAP.downtown, radius: 850, margin: 2000, Component: CityAndRing });
