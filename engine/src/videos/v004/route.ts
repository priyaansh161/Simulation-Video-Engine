// Sample route over the whole map (street -> flight over suburb -> coast -> downtown -> inland to the mountains). Used by map:check.
import { coastZone, downtownZone, cityZone, desertZone, rainforestZone, farmlandZone, landZone, mountainsZone, neighbourhoodZone, suburbZone } from "../../worldmap/zones";
import type { Key } from "../../worldmap/path";

export const ROUTE: Key[] = [
  { t: 0, pos: [3, 1.7, 80], look: [3, 3, 0] },
  { t: 20, pos: [3, 1.7, -40], look: [3, 3, -120] },
  { t: 30, pos: [3, 150, -140], look: [0, 20, -400] },
  { t: 40, pos: [0, 150, -600], look: [0, 10, -900] },
  { t: 50, pos: [0, 12, -950], look: [0, 6, -1100] },
  { t: 60, pos: [380, 14, -950], look: [500, 20, -1000] },
  { t: 75, pos: [-400, 60, -600], look: [-1000, 40, -400] },
  { t: 90, pos: [-1400, 30, 150], look: [-1400, 60, -300] },
];
export const ZONES = () => [landZone(), neighbourhoodZone(), suburbZone(), coastZone(), downtownZone(), cityZone(), mountainsZone(), farmlandZone(), desertZone(), rainforestZone()];
