// Awkward Scale v4 world-map test compositions (zone stills + perf). Standalone root; no edits to engine/src/Root.tsx.
import React from "react";
import { Composition } from "remotion";
import { WorldMap } from "../../worldmap/WorldMap";
import { coastZone, downtownZone, cityZone, landZone, farmlandZone, desertZone, rainforestZone, mountainsZone, neighbourhoodZone, suburbZone } from "../../worldmap/zones";
import type { Key } from "../../worldmap/path";
import { FLY } from "./route";
import { PhysicsImpacts, usePhysics } from "../../physics/Physics";
import { solidBodies, solidSurfaces, tornadoPlan } from "../../worldmap/solids";
import { TornadoVisual } from "../../worldmap/TornadoVisual";
import type { SceneDef } from "../../physics/sim";

// One key per second; still at frame 30*i shows view i.
const VIEWS: Key[] = [
  { t: 0, pos: [3, 1.7, 80], look: [3, 3, 0] },
  { t: 1, pos: [3, 6, -10], look: [-24, 4, -38] },
  { t: 2, pos: [0, 25, -300], look: [0, 5, -600] },
  { t: 3, pos: [0, 12, -880], look: [0, 5, -1050] },
  { t: 4, pos: [30, 8, -1100], look: [0, 3, -1000] },
  { t: 5, pos: [380, 40, -900], look: [500, 30, -1000] },
  { t: 6, pos: [0, 150, -100], look: [0, 0, -400] },
  { t: 7, pos: [0, 12, -1600], look: [0, 2, -1000] },
  { t: 8, pos: [-1400, 14, 170], look: [-1400, 60, -550] },
  { t: 9, pos: [-1250, 90, 100], look: [-1450, 80, -450] },
  { t: 10, pos: [-1400, 400, 300], look: [-1400, 60, -550] },
  { t: 11, pos: [-640, 30, -250], look: [-640, 0, -450] },
  { t: 12, pos: [-640, 120, -250], look: [-640, 0, -450] },
  { t: 13, pos: [-640, 120, -250], look: [-640, 0, -450] },
  { t: 14, pos: [1500, 6, 20], look: [1500, 15, -250] },
  { t: 15, pos: [1380, 40, -80], look: [1560, 10, -300] },
  { t: 16, pos: [1500, 300, 250], look: [1500, 0, -250] },
  { t: 17, pos: [1500, 300, 250], look: [1500, 0, -250] },
  { t: 18, pos: [-700, 10, 880], look: [-700, 14, 600] },
  { t: 19, pos: [-560, 60, 760], look: [-760, 10, 560] },
  { t: 20, pos: [-700, 320, 950], look: [-700, 0, 600] },
  { t: 21, pos: [-700, 320, 950], look: [-700, 0, 600] },
];
const ZONES = () => [landZone(), neighbourhoodZone(), suburbZone(), coastZone(), downtownZone(), cityZone(), mountainsZone(), farmlandZone(), desertZone(), rainforestZone()];
const ZoneTest: React.FC = () => <WorldMap keys={VIEWS} zones={ZONES()} />;

const OVERVIEW: Key[] = [{ t: 0, pos: [200, 3900, -230], look: [200, 0, -232], fov: 58 }, { t: 1, pos: [200, 3900, -230], look: [200, 0, -232], fov: 58 }];
const CITY: Key[] = [{ t: 0, pos: [480, 30, -330], look: [480, 20, -600], fov: 62 }, { t: 1, pos: [300, 200, -300], look: [480, 0, -600], fov: 62 }, { t: 2, pos: [300, 200, -300], look: [480, 0, -600], fov: 62 }];
const CityView: React.FC = () => <WorldMap keys={CITY} zones={ZONES()} />;
const FRINGE: Key[] = [{ t: 0, pos: [1000, 14, 420], look: [1800, 8, 450], fov: 66 }, { t: 1, pos: [1500, 40, 430], look: [2300, 10, 450], fov: 66 }, { t: 2, pos: [2000, 14, 440], look: [2800, 12, 450], fov: 66 }, { t: 3, pos: [2000, 14, 440], look: [2800, 12, 450], fov: 66 }];
const FringeView: React.FC = () => <WorldMap keys={FRINGE} zones={ZONES()} />;
const HOUSES: Key[] = [{ t: 0, pos: [1000, 10, -420], look: [940, 5, -470], fov: 70 }, { t: 1, pos: [1000, 10, -420], look: [940, 5, -470], fov: 70 }];
const HousesView: React.FC = () => <WorldMap keys={HOUSES} zones={ZONES()} />;
const RING: Key[] = [{ t: 0, pos: [-120, 40, -420], look: [480, 10, -600], fov: 66 }, { t: 1, pos: [900, 25, -300], look: [480, 20, -600], fov: 66 }, { t: 2, pos: [900, 25, -300], look: [480, 20, -600], fov: 66 }];
const RingView: React.FC = () => <WorldMap keys={RING} zones={ZONES()} />;
const FlyThrough: React.FC = () => <WorldMap keys={FLY} zones={ZONES()} />;
const MapOverview: React.FC = () => <WorldMap keys={OVERVIEW} zones={ZONES()} />;

export const V004Root: React.FC = () => (
  <><Composition id="HousesView" component={HousesView} durationInFrames={31} fps={30} width={1920} height={1080} />
  <SolidsDemoComp /><TornadoDemoComp />
  <Composition id="FlyThrough" component={FlyThrough} durationInFrames={2700} fps={30} width={1920} height={1080} />
  <Composition id="FringeView" component={FringeView} durationInFrames={91} fps={30} width={1920} height={1080} />
  <Composition id="RingView" component={RingView} durationInFrames={61} fps={30} width={1920} height={1080} />
  <Composition id="CityView" component={CityView} durationInFrames={61} fps={30} width={1920} height={1080} />
  <Composition id="MapOverview" component={MapOverview} durationInFrames={31} fps={30} width={1920} height={1080} />
  <Composition id="ZoneTest" component={ZoneTest} durationInFrames={661} fps={30} width={1920} height={1080} /></>
);

// SolidsDemo: a blast at the city edge removes the static scenery as the shockwave passes and turns the buildings into real Rapier bodies.
const BLAST = { x: 480, z: -430, r: 260, at: 1 };
const DEMO_DEF: SceneDef = { key: "solids-demo-v1", duration: 5, ground: { top: 0, radius: 20000 }, surfaces: solidSurfaces(BLAST.x, BLAST.z, 60, 60), bodies: solidBodies(BLAST.x, BLAST.z, BLAST.r, BLAST.at, { maxBodies: 300 }) };
const DEMO_KEYS: Key[] = [{ t: 0, pos: [480, 110, -130], look: [480, 20, -440] }, { t: 5, pos: [480, 90, -150], look: [480, 20, -440] }];
const SolidsDemo: React.FC = () => {
  const sim = usePhysics(DEMO_DEF);
  return <WorldMap keys={DEMO_KEYS} zones={ZONES()} destroy={[BLAST]}>{(_cam, t) => (sim ? <PhysicsImpacts sim={sim} t={t} /> : null)}</WorldMap>;
};
export const SolidsDemoComp: React.FC = () => <Composition id="SolidsDemo" component={SolidsDemo} durationInFrames={151} fps={30} width={1920} height={1080} />;

// TornadoDemo: a vortex crosses the residential ring; houses, trees and cars near its path lift off as real bodies in the swirl.
const TPATH = [{ t: 0.5, x: 1050, z: -400 }, { t: 10.5, x: 830, z: -500 }]; // about 24 m/s forward speed (real tornadoes: 10-30 m/s)
const TVMAX = 105, TCORE = 40; // EF5 (peak wind 105 m/s), radius of maximum wind 40 m
const TPLAN = tornadoPlan(TPATH, TVMAX, TCORE);
const tornadoCentre = (t: number): [number, number] => { const P = TPATH, u = Math.max(0, Math.min(1, (t - P[0].t) / (P[1].t - P[0].t))); return [P[0].x + (P[1].x - P[0].x) * u, P[0].z + (P[1].z - P[0].z) * u]; };
const TORNADO_DEF: SceneDef = { key: "tornado-demo-v3", duration: 12, ground: { top: 0, radius: 20000 }, bodies: TPLAN.bodies, fields: [TPLAN.field] };
const TKEYS: Key[] = [{ t: 0, pos: [960, 50, -250], look: [990, 25, -400] }, { t: 6, pos: [930, 55, -260], look: [940, 25, -450] }, { t: 12, pos: [900, 60, -280], look: [830, 20, -500] }];
const TornadoDemo: React.FC = () => {
  const sim = usePhysics(TORNADO_DEF);
  return <WorldMap keys={TKEYS} zones={ZONES()} destroy={TPLAN.destroy}>{(_c, t) => (<>{sim ? <PhysicsImpacts sim={sim} t={t} /> : null}{t > 0.2 && t < 12 ? <TornadoVisual x={tornadoCentre(t)[0]} z={tornadoCentre(t)[1]} t={t} core={TCORE} /> : null}</>)}</WorldMap>;
};
export const TornadoDemoComp: React.FC = () => <Composition id="TornadoDemo" component={TornadoDemo} durationInFrames={361} fps={30} width={1920} height={1080} />;
