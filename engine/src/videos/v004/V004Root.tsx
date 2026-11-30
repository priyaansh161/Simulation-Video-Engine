// Awkward Scale v4 world-map test compositions (zone stills + perf). Standalone root; no edits to engine/src/Root.tsx.
import React from "react";
import { Composition } from "remotion";
import { WorldMap } from "../../worldmap/WorldMap";
import { coastZone, downtownZone, cityZone, landZone, farmlandZone, desertZone, rainforestZone, mountainsZone, neighbourhoodZone, suburbZone } from "../../worldmap/zones";
import type { Key } from "../../worldmap/path";
import { FLY } from "./route";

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
const RING: Key[] = [{ t: 0, pos: [-120, 40, -420], look: [480, 10, -600], fov: 66 }, { t: 1, pos: [900, 25, -300], look: [480, 20, -600], fov: 66 }, { t: 2, pos: [900, 25, -300], look: [480, 20, -600], fov: 66 }];
const RingView: React.FC = () => <WorldMap keys={RING} zones={ZONES()} />;
const FlyThrough: React.FC = () => <WorldMap keys={FLY} zones={ZONES()} />;
const MapOverview: React.FC = () => <WorldMap keys={OVERVIEW} zones={ZONES()} />;

export const V004Root: React.FC = () => (
  <><Composition id="FlyThrough" component={FlyThrough} durationInFrames={2700} fps={30} width={1920} height={1080} />
  <Composition id="FringeView" component={FringeView} durationInFrames={91} fps={30} width={1920} height={1080} />
  <Composition id="RingView" component={RingView} durationInFrames={61} fps={30} width={1920} height={1080} />
  <Composition id="CityView" component={CityView} durationInFrames={61} fps={30} width={1920} height={1080} />
  <Composition id="MapOverview" component={MapOverview} durationInFrames={31} fps={30} width={1920} height={1080} />
  <Composition id="ZoneTest" component={ZoneTest} durationInFrames={661} fps={30} width={1920} height={1080} /></>
);
